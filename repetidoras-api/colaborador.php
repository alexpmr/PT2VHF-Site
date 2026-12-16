<?php
/**
 * GET colaborador.php?indicativo=PT2ABC → cartão de um colaborador do ranking da página www.pt2vhf.com/repetidoras
 * (pedido do Alex, 16/12/2026: ao passar o mouse no indicativo, mostrar indicativo, classe, nome, cidade, UF e
 * desde quando está na Anatel):
 * {"indicativo", "nome", "classe", "cidade", "uf", "desde", "ultimo_licenciamento", "situacao", "validade",
 *  "fonte": "Anatel", "atualizado_em"}  (campos da Anatel null quando o indicativo não está nos dados abertos)
 *
 * Só responde para os indicativos que estão no ranking público (os REP_ESTAT_COLABORADORES primeiros): qualquer outro
 * é 404 "fora_do_ranking", para não virar consulta aberta de nomes. Os dados são buscados só quando o popup abre;
 * nada disso vai no HTML nem no estatisticas.php. Limite de REP_COLAB_HORA consultas por IP por hora (429 "limite").
 * Nunca devolve CPF/CNPJ nem Fistel. "desde" = primeiro licenciamento mais antigo das estações pessoais do indicativo.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';

const REP_COLAB_HORA = 60;

rep_metodo('GET');
$call = rep_indicativo($_GET['indicativo'] ?? '');
if ($call === null) rep_erro(400, 'indicativo', 'Informe um indicativo válido, como PT2ABC.');
$db = rep_db();

// Só quem aparece no ranking (o mesmo do estatisticas.php; usa a cópia de 10 minutos se houver).
$guardado = @json_decode((string)@file_get_contents(pt2vhf_mail_private_dir() . '/repetidoras-estatisticas.json'), true);
$ranking = is_array($guardado) && (int)($guardado['_t'] ?? 0) > time() - 600 && isset($guardado['colaboradores'])
    ? $guardado['colaboradores'] : array_slice(rep_colaboradores($db), 0, REP_ESTAT_COLABORADORES);
if (!in_array($call, array_column($ranking, 'indicativo'), true)) {
    rep_erro(404, 'fora_do_ranking', 'Só os colaboradores que aparecem na página têm cartão.');
}

// Limite por IP (chave do IP com HMAC do dia, como no pedir_codigo), na mesma tabela do callbook do app.
$chave = '~' . substr(rep_ip_chave(), 0, 11);
$st = $db->prepare('SELECT COUNT(*) FROM consultas_indicativo WHERE conta = ? AND criado_em > NOW() - INTERVAL 1 HOUR');
$st->execute(array($chave));
if ((int)$st->fetchColumn() >= REP_COLAB_HORA) rep_erro(429, 'limite', 'Muitas consultas. Tente de novo daqui a pouco.');
$db->prepare('INSERT INTO consultas_indicativo (conta, consultado) VALUES (?, ?)')->execute(array($chave, $call));

$st = $db->prepare("SELECT nome_entidade, coer, municipio_estacao, uf_estacao, uf_entidade, primeiro_licenciamento,
    ultimo_licenciamento, validade, status_validade, atualizado_em FROM anatel_radioamador
    WHERE indicativo = ? AND COALESCE(tipo_estacao, '') NOT LIKE '%epetidor%'
    ORDER BY status_validade = 'Ativa' DESC, validade DESC");
$st->execute(array($call));
$linhas = $st->fetchAll();
$lugar = static function ($v) { $v = trim((string)$v); return $v === '' || $v === 'N/A' || $v === 'N/I' ? null : $v; };
$saida = array('indicativo' => $call, 'nome' => null, 'classe' => null, 'cidade' => null, 'uf' => null, 'desde' => null,
    'ultimo_licenciamento' => null, 'situacao' => null, 'validade' => null, 'fonte' => 'Anatel', 'atualizado_em' => null);
if ($linhas) {
    $p = $linhas[0];
    $classe = null;
    $desde = null;
    $ultimo = null;
    foreach ($linhas as $l) {
        $c = strtoupper(substr(trim((string)$l['coer']), -1));
        if (in_array($c, array('A', 'B', 'C'), true) && ($classe === null || $c < $classe)) $classe = $c; // A é a melhor
        if ($l['primeiro_licenciamento'] && ($desde === null || $l['primeiro_licenciamento'] < $desde)) $desde = $l['primeiro_licenciamento'];
        if ($l['ultimo_licenciamento'] && ($ultimo === null || $l['ultimo_licenciamento'] > $ultimo)) $ultimo = $l['ultimo_licenciamento'];
    }
    $saida = array('indicativo' => $call, 'nome' => $lugar($p['nome_entidade']), 'classe' => $classe,
        'cidade' => $lugar($p['municipio_estacao']), 'uf' => $lugar($p['uf_estacao']) ?? $lugar($p['uf_entidade']),
        'desde' => $desde, 'ultimo_licenciamento' => $ultimo, 'situacao' => $p['status_validade'],
        'validade' => $p['validade'], 'fonte' => 'Anatel', 'atualizado_em' => $p['atualizado_em']);
}
rep_resposta(200, $saida);
