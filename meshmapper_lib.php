<?php
/**
 * PT2VHF Meshtastic Mapper — base da cobertura recebida pelo app Android (meshmapper_upload.php e meshmapper_data.php).
 * PHP >= 7.4 com pdo_sqlite. Não é servido diretamente (.htaccess devolve 404).
 *
 * Privacidade: o banco guarda só totais por célula de 0,001° (~110 m), sem trajeto, posição exata, identificador do
 * aparelho nem IP. Para o mesmo aparelho não pesar mais por ficar parado (e para um reenvio não contar de novo), cada
 * instalação conta no máximo 1 vez por célula e hora: fica gravado só um HMAC de instalação+célula+hora, por 32 dias.
 * Banco e segredo ficam em ../pt2vhf-private-data (fora do public_html, preservado nos deploys).
 */
declare(strict_types=1);
require_once __DIR__ . '/mail_lib.php'; // pt2vhf_mail_private_dir()

const MESHMAPPER_CELLS_PER_DEG = 1000;
const MESHMAPPER_MAX_BODY = 65536;
const MESHMAPPER_MAX_SAMPLES = 200;
const MESHMAPPER_MAX_AGE = 30 * 86400;   // amostra mais velha que isso é recusada (fila offline do app)
const MESHMAPPER_MAX_FUTURE = 600;
const MESHMAPPER_MAX_ACC = 100;          // precisão do GPS, em metros
const MESHMAPPER_SEEN_HOURS = 32 * 24;   // maior que MESHMAPPER_MAX_AGE, senão um reenvio antigo contaria de novo
const MESHMAPPER_IP_PER_DAY = 2000;      // pedidos por IP e dia; folgado porque a rede móvel divide o mesmo IP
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

function meshmapper_db(): PDO {
    $dir = pt2vhf_mail_private_dir();
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('pasta de dados');
    $file = $dir . '/meshmapper.sqlite';
    $db = new PDO('sqlite:' . $file, null, null, array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ));
    @chmod($file, 0600);
    // y e x são o índice da célula a partir de -90/-180, sempre positivos, para agrupar com divisão inteira.
    $db->exec('CREATE TABLE IF NOT EXISTS cells (y INTEGER NOT NULL, x INTEGER NOT NULL, n INTEGER NOT NULL,
        rssi_sum REAL NOT NULL, snr_sum REAL NOT NULL, last INTEGER NOT NULL, PRIMARY KEY (y, x)) WITHOUT ROWID');
    $db->exec('CREATE TABLE IF NOT EXISTS seen (h BLOB PRIMARY KEY, hour INTEGER NOT NULL) WITHOUT ROWID');
    $db->exec('CREATE INDEX IF NOT EXISTS seen_hour ON seen (hour)');
    $db->exec('CREATE TABLE IF NOT EXISTS ip_day (h BLOB PRIMARY KEY, day INTEGER NOT NULL, n INTEGER NOT NULL) WITHOUT ROWID');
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

/** Amostra validada: [hora, y, x, rssi, snr, t], ou null. */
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
    return array(intdiv((int)$t, 3600), (int)floor(($lat + 90) * MESHMAPPER_CELLS_PER_DEG),
        (int)floor(($lon + 180) * MESHMAPPER_CELLS_PER_DEG), $rssi, $snr, min((int)$t, $now));
}

/** Grava o lote. Devolve accepted/duplicate/rejected, ou null se o IP passou do limite do dia. */
function meshmapper_store(PDO $db, string $install, array $samples, string $ip, int $now): ?array {
    $r = array('accepted' => 0, 'duplicate' => 0, 'rejected' => 0);
    $db->exec('BEGIN IMMEDIATE'); // pega a trava de escrita já aqui: lotes simultâneos esperam em vez de falhar
    try {
        $secret = meshmapper_secret($db);
        $day = intdiv($now, 86400);
        $db->prepare('DELETE FROM ip_day WHERE day < ?')->execute(array($day));
        $db->prepare('DELETE FROM seen WHERE hour < ?')->execute(array(intdiv($now, 3600) - MESHMAPPER_SEEN_HOURS));
        $h = substr(hash_hmac('sha256', "ip|$day|$ip", $secret), 0, 32);
        $q = $db->prepare('SELECT n FROM ip_day WHERE h = ?');
        $q->execute(array($h));
        $used = (int)$q->fetchColumn();
        if ($used >= MESHMAPPER_IP_PER_DAY) { $db->exec('ROLLBACK'); return null; }
        $db->prepare('INSERT OR REPLACE INTO ip_day (h, day, n) VALUES (?, ?, ?)')->execute(array($h, $day, $used + 1));

        $seen = $db->prepare('INSERT OR IGNORE INTO seen (h, hour) VALUES (?, ?)');
        $new = $db->prepare('INSERT OR IGNORE INTO cells (y, x, n, rssi_sum, snr_sum, last) VALUES (?, ?, 0, 0, 0, 0)');
        // o PDO envia parâmetros como texto, que o MAX() do SQLite sempre considera maior que um número
        $add = $db->prepare('UPDATE cells SET n = n + 1, rssi_sum = rssi_sum + ?, snr_sum = snr_sum + ?, last = MAX(last, CAST(? AS INTEGER)) WHERE y = ? AND x = ?');
        foreach ($samples as $raw) {
            $s = meshmapper_sample($raw, $now);
            if ($s === null) { $r['rejected']++; continue; }
            [$hour, $y, $x, $rssi, $snr, $t] = $s;
            $seen->execute(array(substr(hash_hmac('sha256', "seen|$install|$y|$x|$hour", $secret), 0, 32), $hour));
            if ($seen->rowCount() === 0) { $r['duplicate']++; continue; }
            $new->execute(array($y, $x));
            $add->execute(array($rssi, $snr, $t, $y, $x));
            $r['accepted']++;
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

/** Células da área: [lat, lon, rssi médio, snr médio, contagem, dia UTC AAAA-MM-DD da última recepção]. */
function meshmapper_cells(PDO $db, float $w, float $s, float $e, float $n, int $zoom): array {
    $k = MESHMAPPER_CELLS_PER_DEG;
    $step = meshmapper_step($zoom);
    $lo = static fn(float $v, int $off): int => intdiv((int)floor(($v + $off) * $k), $step) * $step;
    $hi = static fn(float $v, int $off): int => (intdiv((int)floor(($v + $off) * $k), $step) + 1) * $step - 1;
    $q = $db->prepare("SELECT y / $step AS gy, x / $step AS gx, SUM(rssi_sum) AS r, SUM(snr_sum) AS q, SUM(n) AS n, MAX(last) AS last
        FROM cells WHERE y BETWEEN ? AND ? AND x BETWEEN ? AND ? GROUP BY gy, gx ORDER BY n DESC LIMIT " . (MESHMAPPER_MAX_CELLS + 1));
    foreach (array($lo($s, 90), $hi($n, 90), $lo($w, 180), $hi($e, 180)) as $i => $v) $q->bindValue($i + 1, $v, PDO::PARAM_INT);
    $q->execute();
    $out = array();
    foreach ($q as $c) {
        $out[] = array(round(($c['gy'] + .5) * $step / $k - 90, 5), round(($c['gx'] + .5) * $step / $k - 180, 5),
            round($c['r'] / $c['n'], 1), round($c['q'] / $c['n'], 1), (int)$c['n'], gmdate('Y-m-d', (int)$c['last']));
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
