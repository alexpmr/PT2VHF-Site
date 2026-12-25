<?php
/**
 * PT2VHF Mesh Mapper — base da cobertura recebida pelo app Android (meshmapper_upload.php e meshmapper_data.php).
 * PHP >= 7.4 com pdo_sqlite. Não é servido diretamente (.htaccess devolve 404).
 *
 * Privacidade: o banco guarda só totais por célula de 0,001° (~110 m), sem trajeto, posição exata, identificador do
 * aparelho nem IP. Para o mesmo aparelho não pesar mais por ficar parado (e para um reenvio não contar de novo), cada
 * instalação conta no máximo 1 vez por célula e dia UTC: fica gravado só um HMAC de instalação+célula+dia, por 32 dias.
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
    $db->exec('CREATE TABLE IF NOT EXISTS cells (y INTEGER NOT NULL, x INTEGER NOT NULL, n INTEGER NOT NULL,
        rssi_sum REAL NOT NULL, snr_sum REAL NOT NULL, last INTEGER NOT NULL, PRIMARY KEY (y, x)) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS seen (h BLOB PRIMARY KEY, day INTEGER NOT NULL) WITHOUT ROWID');
    $db->exec('CREATE INDEX IF NOT EXISTS seen_day ON seen (day)');
    $db->exec('CREATE TABLE IF NOT EXISTS quota (h BLOB PRIMARY KEY, day INTEGER NOT NULL, n INTEGER NOT NULL) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS secret (id INTEGER PRIMARY KEY CHECK (id = 1), k TEXT NOT NULL)');
    return $db;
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

/** Amostra validada: [dia, y, x, rssi, snr, t], ou null. */
function meshmapper_sample($s, int $now): ?array {
    if (!is_array($s)) return null;
    $t = meshmapper_num($s['t'] ?? null, $now - MESHMAPPER_MAX_AGE, $now + MESHMAPPER_MAX_FUTURE);
    $lat = meshmapper_num($s['lat'] ?? null, -90, 89.9999);
    $lon = meshmapper_num($s['lon'] ?? null, -180, 179.9999);
    $acc = meshmapper_num($s['acc'] ?? null, 0, MESHMAPPER_MAX_ACC);
    $rssi = meshmapper_num($s['rssi'] ?? null, -160, -1);
    $snr = meshmapper_num($s['snr'] ?? null, -40, 40);
    if ($t === null || $lat === null || $lon === null || $acc === null || $rssi === null || $snr === null) return null;
    if (abs($lat) < 0.01 && abs($lon) < 0.01) return null; // 0,0 = GPS sem posição
    return array(intdiv((int)$t, 86400), (int)floor(($lat + 90) * MESHMAPPER_CELLS_PER_DEG),
        (int)floor(($lon + 180) * MESHMAPPER_CELLS_PER_DEG), $rssi, $snr, min((int)$t, $now));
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
function meshmapper_store(PDO $db, string $install, array $samples, string $ip, int $now): ?array {
    $r = array('accepted' => 0, 'duplicate' => 0, 'rejected' => 0);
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
        $new = $db->prepare('INSERT OR IGNORE INTO cells (y, x, n, rssi_sum, snr_sum, last) VALUES (?, ?, 0, 0, 0, 0)');
        // o PDO envia parâmetros como texto, que o MAX() do SQLite sempre considera maior que um número
        $add = $db->prepare('UPDATE cells SET n = n + 1, rssi_sum = rssi_sum + ?, snr_sum = snr_sum + ?, last = MAX(last, CAST(? AS INTEGER)) WHERE y = ? AND x = ?');
        foreach ($samples as $raw) {
            $s = meshmapper_sample($raw, $now);
            if ($s === null) { $r['rejected']++; continue; }
            [$d, $y, $x, $rssi, $snr, $t] = $s;
            $seen->execute(array($key("seen|$install|$y|$x|$d"), $d));
            if ($seen->rowCount() === 0) { $r['duplicate']++; continue; }
            $new->execute(array($y, $x));
            $add->execute(array($rssi, $snr, $t, $y, $x));
            $r['accepted']++;
        }
        if (!$spend("aceitas|$install", $r['accepted'], MESHMAPPER_INSTALL_PER_DAY)
            || !$spend('aceitas', $r['accepted'], MESHMAPPER_TOTAL_PER_DAY)) {
            $db->exec('ROLLBACK');
            return null;
        }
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

/**
 * Células da área: [lat, lon, rssi médio, snr médio]. O mapa mostra só a cobertura da rede: a contagem e a data de cada
 * célula não saem daqui, porque dariam pista de quantos aparelhos passaram ali e quando.
 */
function meshmapper_cells(PDO $db, float $w, float $s, float $e, float $n, int $zoom): array {
    $k = MESHMAPPER_CELLS_PER_DEG;
    $step = meshmapper_step($zoom);
    $lo = static fn(float $v, int $off): int => intdiv((int)floor(($v + $off) * $k), $step) * $step;
    $hi = static fn(float $v, int $off): int => (intdiv((int)floor(($v + $off) * $k), $step) + 1) * $step - 1;
    $q = $db->prepare("SELECT y / $step AS gy, x / $step AS gx, SUM(rssi_sum) AS r, SUM(snr_sum) AS q, SUM(n) AS n
        FROM cells WHERE y BETWEEN ? AND ? AND x BETWEEN ? AND ? GROUP BY gy, gx ORDER BY n DESC LIMIT " . (MESHMAPPER_MAX_CELLS + 1));
    foreach (array($lo($s, 90), $hi($n, 90), $lo($w, 180), $hi($e, 180)) as $i => $v) $q->bindValue($i + 1, $v, PDO::PARAM_INT);
    $q->execute();
    $out = array();
    foreach ($q as $c) {
        $out[] = array(round(($c['gy'] + .5) * $step / $k - 90, 5), round(($c['gx'] + .5) * $step / $k - 180, 5),
            round($c['r'] / $c['n'], 1), round($c['q'] / $c['n'], 1));
    }
    return $out;
}

/** Totais e a área com dados, para abrir o mapa já enquadrado. */
function meshmapper_totals(PDO $db): array {
    $t = $db->query('SELECT COUNT(*) AS cells, SUM(n) AS samples, MAX(last) AS last, MIN(y) AS y0, MAX(y) AS y1, MIN(x) AS x0, MAX(x) AS x1 FROM cells')->fetch();
    $k = MESHMAPPER_CELLS_PER_DEG;
    $some = (int)$t['cells'] > 0;
    return array('cells' => (int)$t['cells'], 'samples' => (int)$t['samples'], 'last' => $some ? gmdate('Y-m-d', (int)$t['last']) : null,
        'bounds' => $some ? array(round($t['x0'] / $k - 180, 3), round($t['y0'] / $k - 90, 3), round(($t['x1'] + 1) / $k - 180, 3), round(($t['y1'] + 1) / $k - 90, 3)) : null);
}
