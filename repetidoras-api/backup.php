<?php
/**
 * Backup do banco do PT2VHF Repetidoras (todas as tabelas, estrutura e dados), em SQL compactado.
 *
 * Só roda pela linha de comando do servidor (pela web responde 404):
 *   php domains/pt2vhf.com/public_html/repetidoras-api/backup.php
 * O workflow .github/workflows/backup-repetidoras.yml roda todo dia por SSH.
 *
 * Grava em ../pt2vhf-private-data/backups/ (fora do public_html, nunca servido pela web; baixar por FTP/SFTP):
 *   repetidoras-AAAA-MM-DD-HHMM.sql.gz  — mantém os REP_BACKUP_MANTER mais novos e apaga os mais antigos.
 * O arquivo tem os dados pessoais da Anatel (anatel_radioamador): fica só nessa pasta privada.
 * Restaurar: gunzip e importar no phpMyAdmin (ou mysql < arquivo.sql).
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/_lib.php';

const REP_BACKUP_MANTER = 14;

$dir = pt2vhf_mail_private_dir() . '/backups';
if (!is_dir($dir) && !mkdir($dir, 0700, true)) {
    fwrite(STDERR, "Não consegui criar $dir\n");
    exit(1);
}
$nome = 'repetidoras-' . gmdate('Y-m-d-Hi') . '.sql.gz';
$tmp = "$dir/.$nome.tmp";
$gz = gzopen($tmp, 'wb6');
if ($gz === false) {
    fwrite(STDERR, "Não consegui gravar $tmp\n");
    exit(1);
}

$pdo = rep_db();
$pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, false);
$pdo->exec('SET SESSION TRANSACTION ISOLATION LEVEL REPEATABLE READ');
$pdo->exec('START TRANSACTION WITH CONSISTENT SNAPSHOT');

$banco = $pdo->query('SELECT DATABASE()')->fetchColumn();
gzwrite($gz, "-- Backup do banco $banco (PT2VHF Repetidoras), " . gmdate('Y-m-d H:i:s') . " UTC\n"
    . "SET NAMES utf8mb4;\nSET time_zone = '+00:00';\nSET FOREIGN_KEY_CHECKS = 0;\n"
    . "SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';\n\n");

$tabelas = $pdo->query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")->fetchAll(PDO::FETCH_NUM);
$total = 0;
foreach ($tabelas as [$t]) {
    $q = '`' . str_replace('`', '``', $t) . '`';
    $ddl = $pdo->query("SHOW CREATE TABLE $q")->fetch(PDO::FETCH_NUM)[1];
    gzwrite($gz, "DROP TABLE IF EXISTS $q;\n$ddl;\n\n");
    $st = $pdo->query("SELECT * FROM $q");
    $lote = array();
    $n = 0;
    while (($linha = $st->fetch(PDO::FETCH_NUM)) !== false) {
        $lote[] = '(' . implode(',', array_map(fn($v) => $v === null ? 'NULL' : $pdo->quote((string)$v), $linha)) . ')';
        $n++;
        if (count($lote) >= 500) {
            gzwrite($gz, "INSERT INTO $q VALUES\n" . implode(",\n", $lote) . ";\n");
            $lote = array();
        }
    }
    if ($lote) gzwrite($gz, "INSERT INTO $q VALUES\n" . implode(",\n", $lote) . ";\n");
    $st->closeCursor();
    gzwrite($gz, "\n");
    echo "$t: $n linhas\n";
    $total += $n;
}
$pdo->exec('COMMIT');
gzwrite($gz, "SET FOREIGN_KEY_CHECKS = 1;\n-- fim do backup\n");
gzclose($gz);
chmod($tmp, 0600);
rename($tmp, "$dir/$nome");

// Mantém só os mais novos.
$todos = glob("$dir/repetidoras-*.sql.gz") ?: array();
rsort($todos);
foreach (array_slice($todos, REP_BACKUP_MANTER) as $velho) unlink($velho);

printf("Backup: %s/%s (%d tabelas, %d linhas, %.1f MB). Guardados: %d\n",
    $dir, $nome, count($tabelas), $total, filesize("$dir/$nome") / 1048576, min(count($todos), REP_BACKUP_MANTER));
