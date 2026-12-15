<?php
/**
 * POST pedir_codigo.php {indicativo, email} → {"ok": true, "expira_em_min": 15}
 * Visitante ("Não sou radioamador"): {email, visitante: true}, sem indicativo; a conta é guardada como VIS-xxxxxxxx.
 * Indicativo novo precisa constar na lista de radioamadores da Anatel (indicativos_anatel): senão 400 indicativo_invalido.
 * Envia por e-mail um código de 6 dígitos (o banco guarda só o SHA-256). Se o indicativo já tem e-mail confirmado,
 * o código só vai para esse mesmo e-mail. Limites: 3 códigos por indicativo e 10 por IP a cada hora.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$in = rep_entrada();
$visitante = ($in['visitante'] ?? false) === true;
$email = strtolower(trim((string)($in['email'] ?? '')));
if ($email === '' || strlen($email) > 150 || !filter_var($email, FILTER_VALIDATE_EMAIL)) rep_erro(400, 'email', 'E-mail inválido.');
$call = $visitante ? rep_visitante_chave($email) : rep_indicativo($in['indicativo'] ?? null);
if ($call === null) rep_erro(400, 'indicativo', 'Indicativo inválido.');
$db = rep_db();

if ($call === REP_REVISOR) { // revisão do Google Play: código fixo, sem e-mail (ver REP_REVISOR em _lib.php)
    $db->prepare('INSERT INTO codigos_email (indicativo, email, codigo_hash, expira_em, ip) VALUES (?, ?, ?, NOW() + INTERVAL ' . REP_CODIGO_VALIDADE_MIN . ' MINUTE, ?)')
       ->execute(array($call, REP_REVISOR_EMAIL, REP_REVISOR_CODIGO_HASH, rep_ip_chave()));
    rep_resposta(200, array('ok' => true, 'expira_em_min' => REP_CODIGO_VALIDADE_MIN));
}

$st = $db->prepare('SELECT email, email_confirmado_em, bloqueado FROM usuarios WHERE indicativo = ?');
$st->execute(array($call));
$u = $st->fetch();
if (!$u && !$visitante && !rep_indicativo_anatel($call)) {
    rep_erro(400, 'indicativo_invalido', 'Indicativo não encontrado na lista de radioamadores da Anatel. Confira o indicativo ou entre como "Não sou radioamador".');
}
if ($u && (int)$u['bloqueado'] === 1) rep_erro(403, 'bloqueado', 'Indicativo bloqueado. Fale com PT2VHF.');
if ($u && $u['email_confirmado_em'] !== null && strtolower((string)$u['email']) !== $email) {
    rep_erro(409, 'email_diferente', 'Este indicativo já está ligado a outro e-mail. Use o mesmo e-mail ou fale com PT2VHF.');
}
$ip = rep_ip_chave();
$st = $db->prepare('SELECT COUNT(*) FROM codigos_email WHERE indicativo = ? AND criado_em > NOW() - INTERVAL 1 HOUR');
$st->execute(array($call));
if ((int)$st->fetchColumn() >= REP_CODIGOS_POR_HORA_INDICATIVO) rep_erro(429, 'limite', 'Muitos códigos pedidos. Espere uma hora.');
$st = $db->prepare('SELECT COUNT(*) FROM codigos_email WHERE email = ? AND criado_em > NOW() - INTERVAL 1 HOUR');
$st->execute(array($email));
if ((int)$st->fetchColumn() >= REP_CODIGOS_POR_HORA_EMAIL) rep_erro(429, 'limite', 'Muitos códigos pedidos para este e-mail. Espere uma hora.');
$st = $db->prepare('SELECT COUNT(*) FROM codigos_email WHERE ip = ? AND criado_em > NOW() - INTERVAL 1 HOUR');
$st->execute(array($ip));
if ((int)$st->fetchColumn() >= REP_CODIGOS_POR_HORA_IP) rep_erro(429, 'limite', 'Muitos códigos pedidos. Espere uma hora.');

$codigo = sprintf('%06d', random_int(0, 999999));
$db->prepare('INSERT INTO codigos_email (indicativo, email, codigo_hash, expira_em, ip) VALUES (?, ?, ?, NOW() + INTERVAL ' . REP_CODIGO_VALIDADE_MIN . ' MINUTE, ?)')
   ->execute(array($call, $email, hash('sha256', $call . ':' . $codigo), $ip));
$body = ($visitante ? "Olá,\n\n" : "Olá $call,\n\n") . "Seu código para entrar no PT2VHF Repetidoras é:\n\n    $codigo\n\n"
    . 'Ele vale por ' . REP_CODIGO_VALIDADE_MIN . " minutos. Se não foi você que pediu, ignore esta mensagem.\n\n"
    . "73,\nPT2VHF\nhttps://www.pt2vhf.com/repetidoras\n";
$err = null;
if (!pt2vhf_send_mail($email, "PT2VHF Repetidoras: código $codigo", $body, '', '', $err)) {
    error_log('repetidoras api: e-mail do código: ' . (string)$err);
    rep_erro(502, 'email_envio', 'Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.');
}
rep_resposta(200, array('ok' => true, 'expira_em_min' => REP_CODIGO_VALIDADE_MIN));
