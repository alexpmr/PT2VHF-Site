<?php
/**
 * POST confirmar_codigo.php {indicativo, codigo} → {"token": "<64 hex>", "indicativo": "...", "papel": "usuario|moderador|admin"}
 * Confere o último código válido do indicativo (até 5 tentativas). Cria ou atualiza o usuário com o e-mail confirmado
 * e devolve um token novo (o banco guarda só o SHA-256; um login novo desconecta o aparelho anterior).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$in = rep_entrada();
$call = rep_indicativo($in['indicativo'] ?? null);
$codigo = trim((string)($in['codigo'] ?? ''));
if ($call === null || !preg_match('/^\d{6}$/D', $codigo)) rep_erro(400, 'codigo', 'Indicativo ou código inválido.');
$db = rep_db();
$db->beginTransaction();
$st = $db->prepare('SELECT * FROM codigos_email WHERE indicativo = ? AND usado_em IS NULL AND expira_em > NOW() ORDER BY id DESC LIMIT 1 FOR UPDATE');
$st->execute(array($call));
$c = $st->fetch();
if (!$c || (int)$c['tentativas'] >= REP_CODIGO_TENTATIVAS) { $db->rollBack(); rep_erro(400, 'codigo_expirado', 'Código expirado. Peça um novo.'); }
if (!hash_equals($c['codigo_hash'], hash('sha256', $call . ':' . $codigo))) {
    $db->prepare('UPDATE codigos_email SET tentativas = tentativas + 1 WHERE id = ?')->execute(array($c['id']));
    $db->commit();
    rep_erro(400, 'codigo_errado', 'Código errado.');
}
$token = bin2hex(random_bytes(32));
$db->prepare('UPDATE codigos_email SET usado_em = NOW() WHERE id = ?')->execute(array($c['id']));
$db->prepare('INSERT INTO usuarios (indicativo, email, email_confirmado_em, token_hash, ultimo_acesso) VALUES (?, ?, NOW(), ?, NOW())
              ON DUPLICATE KEY UPDATE email = VALUES(email), email_confirmado_em = NOW(), token_hash = VALUES(token_hash), ultimo_acesso = NOW()')
   ->execute(array($call, $c['email'], hash('sha256', $token)));
$st = $db->prepare('SELECT papel FROM usuarios WHERE indicativo = ?');
$st->execute(array($call));
$papel = (string)$st->fetchColumn();
$db->commit();
rep_resposta(200, array('token' => $token, 'indicativo' => $call, 'papel' => $papel));
