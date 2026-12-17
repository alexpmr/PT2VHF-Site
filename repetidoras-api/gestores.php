<?php
/**
 * Gestores da base (aba Administração da página /repetidoras, pedido do Alex, 17/12/2026). Só o admin (PT2VHF).
 * "Gestor" = papel 'moderador' em usuarios: decide sozinho as sugestões (confirmar.php) e aplica as próprias na hora
 * (sugerir.php).
 *   GET gestores.php (Authorization: Bearer de admin) → {"gestores": [{indicativo, papel, ultimo_acesso}]}
 *   POST gestores.php {indicativo, gestor: true|false} → {"indicativo", "papel"}. Cria o usuário se ainda não existir
 *   (o indicativo precisa estar na lista da Anatel, 400 "indicativo_invalido"). Nunca muda um admin (409 "admin")
 *   nem um visitante (400 "visitante").
 * Quem não é admin: 403 "admin".
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
$metodo = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST' ? 'POST' : 'GET';
rep_metodo($metodo);
$u = rep_usuario();
if ((string)($u['papel'] ?? '') !== 'admin') rep_erro(403, 'admin', 'Disponível só para o administrador.');
$db = rep_db();
$data = static function ($v) { return $v === null ? null : str_replace(' ', 'T', (string)$v) . 'Z'; };

if ($metodo === 'POST') {
    $in = rep_entrada();
    $call = rep_indicativo($in['indicativo'] ?? null);
    if ($call === null) rep_erro(400, 'indicativo', 'Indicativo inválido.');
    if (!array_key_exists('gestor', $in)) rep_erro(400, 'gestor', 'Informe gestor: true ou false.');
    $gestor = rep_valor('satelite', $in['gestor']) === '1';
    $st = $db->prepare('SELECT papel FROM usuarios WHERE indicativo = ?');
    $st->execute(array($call));
    $papel = $st->fetchColumn();
    if ($papel === 'admin') rep_erro(409, 'admin', 'Este indicativo é administrador; o papel dele não muda por aqui.');
    if ($papel === 'visitante') rep_erro(400, 'visitante', 'Conta de visitante não pode ser gestora.');
    if ($papel === false) {
        if (!$gestor) rep_resposta(200, array('indicativo' => $call, 'papel' => 'usuario'));
        if (!rep_indicativo_anatel($call)) rep_erro(400, 'indicativo_invalido', 'Indicativo não encontrado na lista da Anatel.');
        $db->prepare("INSERT INTO usuarios (indicativo, papel) VALUES (?, 'moderador')")->execute(array($call));
    } else {
        $db->prepare('UPDATE usuarios SET papel = ? WHERE indicativo = ?')->execute(array($gestor ? 'moderador' : 'usuario', $call));
    }
    rep_resposta(200, array('indicativo' => $call, 'papel' => $gestor ? 'moderador' : 'usuario'));
}

$out = array();
foreach ($db->query("SELECT indicativo, papel, ultimo_acesso FROM usuarios WHERE papel IN ('moderador', 'admin') ORDER BY papel = 'admin' DESC, indicativo") as $g) {
    $out[] = array('indicativo' => $g['indicativo'], 'papel' => $g['papel'], 'ultimo_acesso' => $data($g['ultimo_acesso']));
}
rep_resposta(200, array('gestores' => $out));
