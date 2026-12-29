<?php
/**
 * PT2VHF Mesh Mapper — base da cobertura recebida pelo app Android (meshmapper_upload.php e meshmapper_data.php).
 * PHP >= 7.4 com pdo_sqlite. Não é servido diretamente (.htaccess devolve 404).
 *
 * Privacidade: o banco guarda só totais por célula de 0,001° (~110 m) e dia (hora solar do lugar), sem trajeto, posição exata, identificador do
 * aparelho nem IP. Para o mesmo aparelho não pesar mais por ficar parado (e para um reenvio não contar de novo), cada
 * instalação conta no máximo 1 vez por célula, dia, configuração do rádio e tipo: fica só um HMAC dessa combinação, por 32 dias.
 * Para o contador de colaboradores da página fica outro HMAC, só do código da instalação, sem data nem lugar e sem prazo.
 * Para saber se os envios chegam há uma contagem por dia UTC, versão do app e resultado (tabela outcome), sem lugar, IP nem instalação.
 * Banco e segredo ficam em ../pt2vhf-private-data (fora do public_html, preservado nos deploys).
 *
 * Abuso: o envio é anônimo e não há segredo no app, porque tudo o que vai no APK pode ser extraído. O que limita dados
 * falsos são os tetos por dia abaixo (o app guarda e reenvia o que passar deles) e a contagem única por célula e dia.
 * Se mesmo assim entrar lixo:
 *   parar:    criar o arquivo vazio meshmapper-parado na pasta de dados (o app recebe 503 e guarda as medições);
 *   desfazer: com o envio parado, trocar meshmapper.sqlite por uma cópia meshmapper-AAAAMMDD.sqlite, feita no primeiro
 *             envio de cada dia UTC, antes de gravar. Ficam as 7 mais novas.
 */
declare(strict_types=1);
require_once __DIR__ . '/mail_lib.php'; // pt2vhf_mail_private_dir()

const MESHMAPPER_CELLS_PER_DEG = 1000;
const MESHMAPPER_MAX_BODY = 65536;
const MESHMAPPER_MAX_SAMPLES = 200;
const MESHMAPPER_MAX_AGE = 30 * 86400;   // amostra mais velha que isso é recusada (fila offline do app)
const MESHMAPPER_MAX_FUTURE = 600;
const MESHMAPPER_MAX_ACC = 100;          // precisão do GPS, em metros
const MESHMAPPER_SEEN_DAYS = 32;         // maior que MESHMAPPER_MAX_AGE, senão um reenvio antigo contaria de novo
const MESHMAPPER_IP_PER_DAY = 2000;      // pedidos por IP e dia; folgado porque a rede móvel divide o mesmo IP
const MESHMAPPER_IP_INSTALLS = 100;      // instalações diferentes por IP e dia: trocar o install_id não escapa do limite
const MESHMAPPER_INSTALL_PER_DAY = 5000; // amostras aceitas por instalação e dia (cerca de 550 km de cobertura contínua)
const MESHMAPPER_TOTAL_PER_DAY = 200000; // amostras aceitas de todos por dia: protege o disco
const MESHMAPPER_BACKUPS = 7;
const MESHMAPPER_NOISE_MAX_SNR = 5.0;    // acima disso o SNR do rádio satura e diz pouco sobre o ruído (igual ao app)
const MESHMAPPER_OUTCOME_DAYS = 90;
const MESHMAPPER_OUTCOME_ROWS = 300;      // linhas da contagem por dia: versão inventada não enche o banco
// Configurações do rádio (ModemPreset do Meshtastic) aceitas; outro nome vira OTHER, para ninguém escrever no mapa.
const MESHMAPPER_PRESETS = array('LONG_FAST', 'LONG_SLOW', 'VERY_LONG_SLOW', 'MEDIUM_SLOW', 'MEDIUM_FAST', 'SHORT_SLOW', 'SHORT_FAST',
    'LONG_MODERATE', 'SHORT_TURBO', 'LONG_TURBO', 'LITE_FAST', 'LITE_SLOW', 'NARROW_FAST', 'NARROW_SLOW',
    'TINY_FAST', 'TINY_SLOW', 'MEDIUM_TURBO', 'CUSTOM');
// O que a amostra diz: ouviu a rede (não se sabe como, direto de quem transmitiu, repetido por RF) ou não ouviu nada.
// BACK: a rede ouviu o rádio ali, porque alguém repetiu o sinal de teste dele. É uma linha a mais, ao lado da recepção dessa
// repetição, que já conta como REPEATED: por isso BACK fica fora de tudo o que soma recepções.
const MESHMAPPER_HEARD = 0, MESHMAPPER_DIRECT = 1, MESHMAPPER_REPEATED = 2, MESHMAPPER_SILENT = 3, MESHMAPPER_BACK = 4;
// Faixas do mapa de calor, na mesma escala do app: até 5 passagens confirmadas, cada uma pesando pela margem do SNR médio sobre o
// menor que o LoRa decodifica (-7,5 dB no SF7, 2,5 dB a menos a cada passo).
const MESHMAPPER_HEAT_PASSES = 5;
const MESHMAPPER_HEAT_BANDS = array(.25, .55, .85); // onde começam as faixas 2, 3 e 4
const MESHMAPPER_SF = array('LONG_SLOW' => 12, 'VERY_LONG_SLOW' => 12, 'MEDIUM_SLOW' => 10, 'LITE_SLOW' => 10, 'MEDIUM_FAST' => 9,
    'MEDIUM_TURBO' => 9, 'LITE_FAST' => 9, 'SHORT_SLOW' => 8, 'NARROW_SLOW' => 8, 'TINY_SLOW' => 8, 'SHORT_FAST' => 7, 'SHORT_TURBO' => 7,
    'NARROW_FAST' => 7, 'TINY_FAST' => 7); // as outras usam SF11
const MESHMAPPER_MAX_CELLS = 8000;       // células por resposta do mapa

function meshmapper_json(int $code, array $payload, string $cache = 'no-store'): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: ' . $cache);
    header('X-Content-Type-Options: nosniff');
    header('X-Robots-Tag: noindex');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function meshmapper_file(): string {
    return pt2vhf_mail_private_dir() . '/meshmapper.sqlite';
}

function meshmapper_db(): PDO {
    $dir = pt2vhf_mail_private_dir();
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('pasta de dados');
    $file = meshmapper_file();
    $db = new PDO('sqlite:' . $file, null, null, array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ));
    @chmod($file, 0600);
    // y e x são o índice da célula a partir de -90/-180, sempre positivos, para agrupar com divisão inteira.
    // app = versão do app que enviou (0.4), porque o que conta como cobertura pode mudar entre versões
    $db->exec('CREATE TABLE IF NOT EXISTS cover (y INTEGER NOT NULL, x INTEGER NOT NULL, day INTEGER NOT NULL, app TEXT NOT NULL,
        preset TEXT NOT NULL, kind INTEGER NOT NULL, n INTEGER NOT NULL, rssi_sum REAL NOT NULL, snr_sum REAL NOT NULL,
        noise_sum REAL NOT NULL DEFAULT 0, noise_n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (y, x, day, app, preset, kind)) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS seen (h BLOB PRIMARY KEY, day INTEGER NOT NULL) WITHOUT ROWID');
    $db->exec('CREATE INDEX IF NOT EXISTS seen_day ON seen (day)');
    $db->exec('CREATE TABLE IF NOT EXISTS quota (h BLOB PRIMARY KEY, day INTEGER NOT NULL, n INTEGER NOT NULL) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS contributor (h BLOB PRIMARY KEY) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS outcome (day INTEGER NOT NULL, app TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, app, what)) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS secret (id INTEGER PRIMARY KEY CHECK (id = 1), k TEXT NOT NULL)');
    meshmapper_migrate($db);
    meshmapper_migrate_sender($db);
    meshmapper_migrate_noise($db);
    return $db;
}

/** Em 25/12/2026 o contador de colaboradores deixou de valer só por 30 dias: a tabela sender, com o último dia, vira contributor, sem data. */
function meshmapper_migrate_sender(PDO $db): void {
    $old = "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'sender'";
    if (!(int)$db->query($old)->fetchColumn()) return;
    $db->exec('BEGIN IMMEDIATE');
    try {
        if ((int)$db->query($old)->fetchColumn()) {
            $db->exec('INSERT OR IGNORE INTO contributor (h) SELECT h FROM sender');
            $db->exec('DROP TABLE sender');
        }
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        try { $db->exec('ROLLBACK'); } catch (Throwable $ignored) {}
        throw $e;
    }
}

/** O ruído estimado entrou depois: o que já estava no banco fica sem estimativa, porque os totais não permitem calcular. */
function meshmapper_migrate_noise(PDO $db): void {
    $has = "SELECT COUNT(*) FROM pragma_table_info('cover') WHERE name = 'noise_n'";
    if ((int)$db->query($has)->fetchColumn()) return;
    $db->exec('BEGIN IMMEDIATE');
    try {
        if (!(int)$db->query($has)->fetchColumn()) {
            $db->exec('ALTER TABLE cover ADD COLUMN noise_sum REAL NOT NULL DEFAULT 0');
            $db->exec('ALTER TABLE cover ADD COLUMN noise_n INTEGER NOT NULL DEFAULT 0');
        }
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        try { $db->exec('ROLLBACK'); } catch (Throwable $ignored) {}
        throw $e;
    }
}

/** Ruído estimado sob um pacote, em dBm, ou null se ele era forte demais para dizer: o RSSI é o pacote mais o ruído, e o SNR compara os dois. */
function meshmapper_noise(float $rssi, float $snr): ?float {
    return $snr > MESHMAPPER_NOISE_MAX_SNR ? null : $rssi - 10 * log10(1 + 10 ** ($snr / 10));
}

/** Até 25/12/2026 o banco tinha um total por célula, sem o dia (tabela cells): ele vai para o dia da última recepção. */
function meshmapper_migrate(PDO $db): void {
    $old = "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name = 'cells'";
    if (!(int)$db->query($old)->fetchColumn()) return;
    $db->exec('BEGIN IMMEDIATE');
    try {
        if ((int)$db->query($old)->fetchColumn()) { // outro pedido pode ter migrado enquanto este esperava a trava
            $db->exec('INSERT INTO cover (y, x, day, app, preset, kind, n, rssi_sum, snr_sum)
                SELECT y, x, (last + CAST(ROUND((x / ' . MESHMAPPER_CELLS_PER_DEG . '.0 - 180) / 15) AS INTEGER) * 3600) / 86400, \'\', \'\', 0, n, rssi_sum, snr_sum
                FROM cells WHERE n > 0');
            $db->exec('DROP TABLE cells');
        }
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        try { $db->exec('ROLLBACK'); } catch (Throwable $ignored) {}
        throw $e;
    }
}

function meshmapper_secret(PDO $db): string {
    $db->prepare('INSERT OR IGNORE INTO secret (id, k) VALUES (1, ?)')->execute(array(bin2hex(random_bytes(32))));
    return (string)$db->query('SELECT k FROM secret WHERE id = 1')->fetchColumn();
}

/** Número JSON finito dentro da faixa, ou null (texto, booleano e ausente não valem). */
function meshmapper_num($v, float $min, float $max): ?float {
    if (!is_int($v) && !is_float($v)) return null;
    $f = (float)$v;
    return is_finite($f) && $f >= $min && $f <= $max ? $f : null;
}

/** Apps que também gravam neste banco, além do Mesh Mapper: o rótulo da versão leva o prefixo (android:0.1). */
const MESHMAPPER_CLIENTS = array('mesh-android' => 'android:', 'mesh-pc' => 'pc:');

/** Versão do app só até o segundo número (0.4), ou vazio; com o prefixo do app quando não é o Mesh Mapper. */
function meshmapper_app($version, $client = null): string {
    if (!is_string($version) || !preg_match('/^\d{1,3}\.\d{1,3}(?=\.|$)/D', $version, $m)) return '';
    return (is_string($client) ? (MESHMAPPER_CLIENTS[$client] ?? '') : '') . $m[0];
}

/** Soma ao dia o que aconteceu com um envio: [resultado => quantos]. Versão nova demais para o teto do dia entra sem versão. */
function meshmapper_count(PDO $db, string $app, array $what, int $now): void {
    $day = intdiv($now, 86400);
    $db->prepare('DELETE FROM outcome WHERE day <= ?')->execute(array($day - MESHMAPPER_OUTCOME_DAYS));
    $rows = $db->prepare('SELECT COUNT(*) FROM outcome WHERE day = ?');
    $rows->execute(array($day));
    if ((int)$rows->fetchColumn() >= MESHMAPPER_OUTCOME_ROWS) $app = '';
    $rows->closeCursor();
    $new = $db->prepare('INSERT OR IGNORE INTO outcome (day, app, what, n) VALUES (?, ?, ?, 0)');
    $add = $db->prepare('UPDATE outcome SET n = n + ? WHERE day = ? AND app = ? AND what = ?');
    foreach (array_filter($what) as $k => $n) {
        $new->execute(array($day, $app, $k));
        $add->execute(array($n, $day, $app, $k));
    }
}

/** Conta um envio recusado inteiro. Se não der para contar, a resposta ao app continua a mesma. */
function meshmapper_refused(string $why, string $app = ''): void {
    try {
        meshmapper_count(meshmapper_db(), $app, array("refused_$why" => 1), time());
    } catch (Throwable $e) {
        error_log('meshmapper contagem: ' . $e->getMessage());
    }
}

/** Contagem dos envios, do dia mais novo para o mais antigo: [[dia, versão, resultado, quantos]]. */
function meshmapper_outcomes(PDO $db): array {
    return array_map(static fn(array $r): array => array(gmdate('Y-m-d', $r['day'] * 86400), $r['app'], $r['what'], (int)$r['n']),
        $db->query('SELECT day, app, what, n FROM outcome ORDER BY day DESC, app, what')->fetchAll());
}

/** Amostra validada: [dia, y, x, rssi, snr, configuração, tipo], ou null, com o motivo em $why. O dia é o do lugar (hora solar, pela longitude), não o UTC. */
function meshmapper_sample($s, int $now, ?string &$why = null): ?array {
    $why = 'format';
    if (!is_array($s)) return null;
    $t = meshmapper_num($s['t'] ?? null, $now - MESHMAPPER_MAX_AGE, $now + MESHMAPPER_MAX_FUTURE);
    $lat = meshmapper_num($s['lat'] ?? null, -90, 89.9999);
    $lon = meshmapper_num($s['lon'] ?? null, -180, 179.9999);
    $acc = meshmapper_num($s['acc'] ?? null, 0, MESHMAPPER_MAX_ACC);
    $silent = ($s['silent'] ?? null) === true;
    $rssi = $silent ? 0.0 : meshmapper_num($s['rssi'] ?? null, -160, -1);
    $snr = $silent ? 0.0 : meshmapper_num($s['snr'] ?? null, -40, 40);
    $preset = is_string($s['preset'] ?? null) ? $s['preset'] : '';
    if ($preset !== '' && !in_array($preset, MESHMAPPER_PRESETS, true)) $preset = 'OTHER';
    $hops = $s['hops'] ?? null;
    $kind = $silent ? MESHMAPPER_SILENT : (!is_int($hops) || $hops < 0 ? MESHMAPPER_HEARD : ($hops === 0 ? MESHMAPPER_DIRECT : MESHMAPPER_REPEATED));
    $why = $t === null ? 'time' : ($lat === null || $lon === null || (abs($lat) < 0.01 && abs($lon) < 0.01) ? 'place' // 0,0 = GPS sem posição
        : ($acc === null ? 'accuracy' : ($rssi === null || $snr === null ? 'signal' : null)));
    if ($why !== null) return null;
    return array(intdiv(min((int)$t, $now) + (int)round($lon / 15) * 3600, 86400), (int)floor(($lat + 90) * MESHMAPPER_CELLS_PER_DEG),
        (int)floor(($lon + 180) * MESHMAPPER_CELLS_PER_DEG), $rssi, $snr, $preset, $kind);
}

/** Rede de quem envia: em IPv6 vale o /64, porque cada assinante tem endereços de sobra dentro dele. */
function meshmapper_net(string $ip): string {
    $b = @inet_pton($ip);
    if ($b === false) return $ip;
    if (strlen($b) === 16 && substr($b, 0, 12) === "\0\0\0\0\0\0\0\0\0\0\xff\xff") $b = substr($b, 12); // IPv4 mapeado
    return bin2hex(strlen($b) === 16 ? substr($b, 0, 8) : $b);
}

/** Cópia do banco antes da primeira gravação do dia. Chamar com a trava de escrita na mão: o arquivo está parado. */
function meshmapper_backup(int $now): void {
    $base = substr(meshmapper_file(), 0, -7);
    $copy = $base . '-' . gmdate('Ymd', $now) . '.sqlite';
    if (is_file($copy)) return;
    if (!@copy(meshmapper_file(), $copy . '.tmp') || !@chmod($copy . '.tmp', 0600) || !@rename($copy . '.tmp', $copy)) {
        error_log('meshmapper: sem cópia do dia');
        return;
    }
    $all = glob($base . '-[0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9].sqlite') ?: array();
    sort($all);
    foreach (array_slice($all, 0, -MESHMAPPER_BACKUPS) as $old) @unlink($old);
}

/** Grava o lote inteiro. Devolve accepted/duplicate/rejected, ou null, sem gravar nada, se passou de um limite do dia. */
function meshmapper_store(PDO $db, string $install, string $version, array $samples, string $ip, int $now, ?string $client = null): ?array {
    $app = meshmapper_app($version, $client);
    $r = array('accepted' => 0, 'duplicate' => 0, 'rejected' => 0);
    $count = array('uploads' => 1);
    $db->exec('BEGIN IMMEDIATE'); // pega a trava de escrita já aqui: lotes simultâneos esperam em vez de falhar
    try {
        meshmapper_backup($now);
        $secret = meshmapper_secret($db);
        $day = intdiv($now, 86400);
        $db->prepare('DELETE FROM quota WHERE day < ?')->execute(array($day));
        $db->prepare('DELETE FROM seen WHERE day < ?')->execute(array($day - MESHMAPPER_SEEN_DAYS));
        $key = static fn(string $what): string => substr(hash_hmac('sha256', $what, $secret), 0, 32);
        $get = $db->prepare('SELECT n FROM quota WHERE h = ?');
        $put = $db->prepare('INSERT OR REPLACE INTO quota (h, day, n) VALUES (?, ?, ?)');
        /** Soma ao contador do dia; false se passou do limite. */
        $spend = static function (string $what, int $add, int $max) use ($get, $put, $key, $day): bool {
            $h = $key("$day|$what");
            $get->execute(array($h));
            $n = (int)$get->fetchColumn() + $add;
            $get->closeCursor();
            if ($n > $max) return false;
            $put->execute(array($h, $day, $n));
            return true;
        };
        $net = meshmapper_net($ip);
        $get->execute(array($key("$day|par|$net|$install")));
        $known = $get->fetchColumn() !== false;
        $get->closeCursor();
        if (!$spend("ip|$net", 1, MESHMAPPER_IP_PER_DAY)
            || (!$known && (!$spend("instalacoes|$net", 1, MESHMAPPER_IP_INSTALLS) || !$spend("par|$net|$install", 1, 1)))) {
            $db->exec('ROLLBACK');
            return null;
        }

        $seen = $db->prepare('INSERT OR IGNORE INTO seen (h, day) VALUES (?, ?)');
        $new = $db->prepare('INSERT OR IGNORE INTO cover (y, x, day, app, preset, kind, n, rssi_sum, snr_sum) VALUES (?, ?, ?, ?, ?, ?, 0, 0, 0)');
        $add = $db->prepare('UPDATE cover SET n = n + 1, rssi_sum = rssi_sum + ?, snr_sum = snr_sum + ?, noise_sum = noise_sum + ?, noise_n = noise_n + ? WHERE y = ? AND x = ? AND day = ? AND app = ? AND preset = ? AND kind = ?');
        foreach ($samples as $raw) {
            $s = meshmapper_sample($raw, $now, $why);
            if ($s === null) { $r['rejected']++; $count["rejected_$why"] = ($count["rejected_$why"] ?? 0) + 1; continue; }
            [$d, $y, $x, $rssi, $snr, $preset, $kind] = $s;
            $noise = $kind === MESHMAPPER_SILENT ? null : meshmapper_noise($rssi, $snr);
            $fresh = false;
            // "a rede me ouviu" conta à parte: vale mesmo se a recepção repetida dessa área já tinha entrado no dia
            foreach ($kind === MESHMAPPER_REPEATED && ($raw['heard_back'] ?? null) === true ? array($kind, MESHMAPPER_BACK) : array($kind) as $k) {
                $seen->execute(array($key("seen|$install|$y|$x|$d|$preset|$k"), $d));
                if ($seen->rowCount() === 0) continue;
                $new->execute(array($y, $x, $d, $app, $preset, $k));
                $add->execute(array($rssi, $snr, $noise ?? 0, $noise === null ? 0 : 1, $y, $x, $d, $app, $preset, $k));
                $fresh = true;
            }
            $r[$fresh ? 'accepted' : 'duplicate']++;
        }
        if (!$spend("aceitas|$install", $r['accepted'], MESHMAPPER_INSTALL_PER_DAY)
            || !$spend('aceitas', $r['accepted'], MESHMAPPER_TOTAL_PER_DAY)) {
            $db->exec('ROLLBACK');
            return null;
        }
        // repetida também vale: só é repetida porque esta mesma instalação já teve essa medição aceita
        if ($r['accepted'] + $r['duplicate'] > 0) $db->prepare('INSERT OR IGNORE INTO contributor (h) VALUES (?)')->execute(array($key("colaborador|$install")));
        meshmapper_count($db, $app, $count + array('accepted' => $r['accepted'], 'duplicate' => $r['duplicate']), $now);
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        try { $db->exec('ROLLBACK'); } catch (Throwable $ignored) {}
        throw $e;
    }
    return $r;
}

/** Lado da célula do mapa no zoom, em células de base: cerca de 12 px na tela, até a célula mínima. */
function meshmapper_step(int $zoom): int {
    return 1 << max(0, 14 - max(3, min(19, $zoom)));
}

/** Filtro do mapa: [primeiro dia, último dia, configuração do rádio ou null, tipo ou null], ou null se algum valor é inválido. */
function meshmapper_filter(array $get): ?array {
    $from = meshmapper_day($get['from'] ?? null, 0);
    $to = meshmapper_day($get['to'] ?? null, 1 << 30);
    $preset = $get['preset'] ?? null;
    $kinds = array('direct' => MESHMAPPER_DIRECT, 'repeated' => MESHMAPPER_REPEATED);
    $kind = $get['signal'] ?? null;
    if ($from === null || $to === null || $from > $to || ($preset !== null && $preset !== 'OTHER' && !in_array($preset, MESHMAPPER_PRESETS, true))
        || ($kind !== null && (!is_string($kind) || !isset($kinds[$kind])))) return null;
    return array($from, $to, $preset, $kind === null ? null : $kinds[$kind]);
}

/** Condição SQL do período e da configuração, e a do que conta como recepção no filtro. Só entram números e nomes da lista. */
function meshmapper_where(array $f): array {
    return array("day BETWEEN $f[0] AND $f[1]" . ($f[2] === null ? '' : " AND preset = '$f[2]'"),
        $f[3] === null ? 'kind < ' . MESHMAPPER_SILENT : "kind = $f[3]");
}

/**
 * Células da área dentro do filtro: "heard" [lat, lon, rssi médio, snr médio, ruído estimado médio ou null] e "silent" [lat, lon], onde o app ficou sem
 * ouvir nada e ninguém ouviu a rede no período; "back" [lat, lon] repete as de "heard" em que a rede também ouviu o rádio. O mapa mostra só a cobertura da rede: a contagem e a data de cada célula
 * não saem daqui, porque dariam pista de quantos aparelhos passaram ali e quando. "heat", na ordem de "heard", diz só a faixa: ver meshmapper_heat.
 */
function meshmapper_cells(PDO $db, float $w, float $s, float $e, float $n, int $zoom, array $filter): array {
    $k = MESHMAPPER_CELLS_PER_DEG;
    $step = meshmapper_step($zoom);
    $lo = static fn(float $v, int $off): int => intdiv((int)floor(($v + $off) * $k), $step) * $step;
    $hi = static fn(float $v, int $off): int => (intdiv((int)floor(($v + $off) * $k), $step) + 1) * $step - 1;
    [$where, $heard] = meshmapper_where($filter);
    $silent = MESHMAPPER_SILENT;
    $back = MESHMAPPER_BACK;
    $q = $db->prepare("SELECT y / $step AS gy, x / $step AS gx, SUM(CASE WHEN $heard THEN rssi_sum ELSE 0 END) AS r,
            SUM(CASE WHEN $heard THEN snr_sum ELSE 0 END) AS q, SUM(CASE WHEN $heard THEN n ELSE 0 END) AS hits,
            SUM(CASE WHEN $heard THEN noise_sum ELSE 0 END) AS ns, SUM(CASE WHEN $heard THEN noise_n ELSE 0 END) AS nn, SUM(CASE WHEN kind < $silent THEN n ELSE 0 END) AS heard,
            MAX(kind = $back) AS back
        FROM cover WHERE y BETWEEN ? AND ? AND x BETWEEN ? AND ? AND $where GROUP BY gy, gx HAVING hits > 0 OR heard = 0
        ORDER BY hits DESC LIMIT " . (MESHMAPPER_MAX_CELLS + 1));
    $box = array($lo($s, 90), $hi($n, 90), $lo($w, 180), $hi($e, 180));
    foreach ($box as $i => $v) $q->bindValue($i + 1, $v, PDO::PARAM_INT);
    $q->execute();
    $heat = meshmapper_heat($db, $box, $step, $filter);
    $out = array('heard' => array(), 'heat' => array(), 'silent' => array(), 'back' => array());
    foreach ($q as $c) {
        $at = array(round(($c['gy'] + .5) * $step / $k - 90, 5), round(($c['gx'] + .5) * $step / $k - 180, 5));
        if ($c['hits'] > 0) {
            $out['heard'][] = array_merge($at, array(round($c['r'] / $c['hits'], 1), round($c['q'] / $c['hits'], 1),
                $c['nn'] > 0 ? round($c['ns'] / $c['nn'], 1) : null));
            $out['heat'][] = $heat[$c['gy'] . ',' . $c['gx']] ?? 1;
            if ($c['back']) $out['back'][] = $at;
        } else $out['silent'][] = $at;
    }
    return $out;
}

/**
 * Faixa de 1 a 4 de cada grupo de células, por "gy,gx": quantas vezes a cobertura foi confirmada e com que sinal. Vale a melhor célula do grupo.
 * Cada instalação conta uma vez por dia em cada tipo de sinal, e ouvir a mesma passagem direto e repetido é uma vez só. Ignora os dias
 * do filtro de propósito: comparar a faixa de um dia com a de outro diria quando passaram ali.
 */
function meshmapper_heat(PDO $db, array $box, int $step, array $filter): array {
    [$where, $heard] = meshmapper_where(array(0, 99999, $filter[2], $filter[3]));
    $limit = 'CASE preset';
    foreach (MESHMAPPER_SF as $preset => $sf) $limit .= " WHEN '$preset' THEN " . (-7.5 - 2.5 * ($sf - 7));
    $limit .= ' ELSE -17.5 END';
    $most = MESHMAPPER_HEAT_PASSES;
    $q = $db->prepare("SELECT gy, gx, MAX(heat) AS heat FROM (
            SELECT y / $step AS gy, x / $step AS gx, SUM(n * good) / SUM(n) * MIN(SUM(n), $most) / $most AS heat FROM (
                SELECT y, x, MAX(n) AS n, CASE WHEN MAX(margin) >= 12 THEN 1.0 WHEN MAX(margin) >= 5 THEN .65 ELSE .3 END AS good FROM (
                    SELECT y, x, day, app, preset, n, snr_sum / n - ($limit) AS margin FROM cover
                    WHERE y BETWEEN ? AND ? AND x BETWEEN ? AND ? AND $where AND $heard)
                GROUP BY y, x, day, app, preset)
            GROUP BY y, x)
        GROUP BY gy, gx");
    foreach ($box as $i => $v) $q->bindValue($i + 1, $v, PDO::PARAM_INT);
    $q->execute();
    $out = array();
    foreach ($q as $c) $out[$c['gy'] . ',' . $c['gx']] = 1 + count(array_filter(MESHMAPPER_HEAT_BANDS, static fn(float $from): bool => $c['heat'] >= $from));
    return $out;
}

/**
 * Totais do filtro e a área com cobertura, para o mapa abrir mostrando toda ela. "silent" soma os registros de nada ouvido;
 * "back" soma os de "a rede ouviu o rádio"; "presets", "hops" e "noise" dizem que filtros têm dados, em qualquer período. "contributors" é o total de instalações que já tiveram
 * alguma medição aceita, no mapa todo (no mínimo 1 se há medições, porque as primeiras chegaram antes de o contador existir): não muda com o filtro nem com a área, senão apontaria quem mediu cada lugar.
 */
function meshmapper_totals(PDO $db, array $filter): array {
    [$where, $heard] = meshmapper_where($filter);
    $t = $db->query("SELECT COUNT(*) AS cells, SUM(n) AS samples, MAX(day) AS last
        FROM (SELECT y, x, SUM(n) AS n, MAX(day) AS day FROM cover WHERE $where AND $heard GROUP BY y, x)")->fetch();
    $b = $db->query("SELECT MIN(y) AS y0, MAX(y) AS y1, MIN(x) AS x0, MAX(x) AS x1 FROM cover WHERE $where AND $heard")->fetch();
    $silent = (int)$db->query("SELECT SUM(n) FROM cover WHERE $where AND kind = " . MESHMAPPER_SILENT)->fetchColumn();
    $k = MESHMAPPER_CELLS_PER_DEG;
    $some = (int)$t['cells'] > 0;
    return array('cells' => (int)$t['cells'], 'samples' => (int)$t['samples'], 'last' => $some ? gmdate('Y-m-d', (int)$t['last'] * 86400) : null,
        'bounds' => $b['y0'] !== null ? array(round($b['x0'] / $k - 180, 3), round($b['y0'] / $k - 90, 3), round(($b['x1'] + 1) / $k - 180, 3), round(($b['y1'] + 1) / $k - 90, 3)) : null,
        'silent' => $silent,
        'back' => (int)$db->query("SELECT SUM(n) FROM cover WHERE $where AND kind = " . MESHMAPPER_BACK)->fetchColumn(),
        'contributors' => (int)$db->query('SELECT MAX((SELECT COUNT(*) FROM contributor), EXISTS (SELECT 1 FROM cover))')->fetchColumn(),
        'presets' => $db->query("SELECT DISTINCT preset FROM cover WHERE preset <> '' ORDER BY preset")->fetchAll(PDO::FETCH_COLUMN),
        'noise' => (bool)$db->query('SELECT EXISTS (SELECT 1 FROM cover WHERE noise_n > 0)')->fetchColumn(),
        'hops' => (bool)$db->query('SELECT EXISTS (SELECT 1 FROM cover WHERE kind IN (' . MESHMAPPER_DIRECT . ', ' . MESHMAPPER_REPEATED . '))')->fetchColumn());
}

/** Dia AAAA-MM-DD como número de dias desde 1970; $default se ausente, null se inválido. */
function meshmapper_day($v, int $default): ?int {
    if ($v === null || $v === '') return $default;
    if (!is_string($v) || !preg_match('/^(\d{4})-(\d\d)-(\d\d)$/D', $v, $m) || !checkdate((int)$m[2], (int)$m[3], (int)$m[1])) return null;
    return (int)floor(gmmktime(0, 0, 0, (int)$m[2], (int)$m[3], (int)$m[1]) / 86400);
}
