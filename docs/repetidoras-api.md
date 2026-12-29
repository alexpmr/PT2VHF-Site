# API do PT2VHF Repetidoras

Base: `https://www.pt2vhf.com/repetidoras-api/`. Respostas em JSON (UTF-8), datas em UTC no formato
`AAAA-MM-DDTHH:MM:SS.mmmZ`. Erro: HTTP 4xx/5xx com `{"erro": "<código>", "mensagem": "<texto para o usuário>"}`.
Os pedidos POST aceitam JSON (`Content-Type: application/json`) ou formulário.

O banco é o MySQL `u425340634_repetidoras` da Hostinger, com o esquema de `alexpmr/repetidoras` (`banco/esquema.sql`).
O registro do indicativo de quem usa o app é à parte: `update.php?product=repetidoras&call=INDICATIVO`, como nos
outros apps (lista em `stations.php?product=repetidoras`).

## Configuração no servidor (uma vez)

No Gerenciador de arquivos do hPanel, crie `pt2vhf-private-data/repetidoras-db.env` na pasta **acima** do
`public_html` (a mesma do `smtp.env`). A senha nunca vai para o repositório.

```
DB_HOST=localhost
DB_NAME=u425340634_repetidoras
DB_USER=u425340634_repetidoras
DB_PASSWORD=<senha do usuário do banco>
```

O e-mail do código usa o mesmo SMTP do site (`smtp.env`).

## Repetidora

Mesmo formato do `repetidoras.json` do app, mais os campos da base colaborativa:

```json
{"num": 123, "indicativo": "PT2AAA", "rx": 146.71, "tx": 147.31, "satelite": false,
 "potencia": 50.0, "altura": 30.0, "altitude": 1100.0, "lat": -15.793889, "lon": -47.882778,
 "cidade": "Brasília", "uf": "DF", "modo": "FM", "tom": 88.5, "tom_rx": null, "dcs": null, "obs": null,
 "situacao": "no_ar", "verificada_em": "2026-12-14T18:00:00Z", "removida": false,
 "atualizado_em": "2026-12-14T18:00:00.123Z", "licenca_validade": "2036-11-22", "licenciada_em": "2016-11-22",
 "afericoes": [{"indicativo": "PT2VHF", "resultado": "no_ar", "em": "2026-12-14T00:00:00Z"}], "incluida_por": null,
 "endereco": "Estrada da Serra, Zona Rural"}
```

`rx`/`tx` são do ponto de vista da estação (Anatel): o radioamador **escuta em `tx`** e **transmite em `rx`**.
`num` é o id numérico da repetidora no banco, estável, usado nos pedidos. `situacao`: `desconhecida`, `no_ar`,
`fora_do_ar` ou `desativada`. `removida: true` = apagar do app.

Itens 18 a 20 do backlog (15/12/2026):
- `licenca_validade` / `licenciada_em`: validade e data do primeiro licenciamento da estação tipo Repetidora de mesmo
  indicativo e UF nos dados abertos da Anatel (preferindo a que lista a frequência de saída); `null` quando não casou.
  O app marca vencida se `licenca_validade` < hoje e "nova" se `licenciada_em` tem até 7 dias. Vêm de
  `banco/anatel_licencas.sql` (repositório `alexpmr/repetidoras`), que roda na carga diária e na semanal da Anatel; quando o
  valor muda, o `atualizado_em` avança e a mudança chega no incremental.
- `afericoes`: a mais recente de cada indicativo nos últimos 90 dias, até 20, da mais nova para a mais antiga. O app
  calcula o selo de confiança (maioria nos últimos 30 dias, empate pela mais recente). Toda aferição em `verificar.php`
  avança o `atualizado_em`.
- `incluida_por` (item 25 do app, 16/12/2026): indicativo de quem incluiu a repetidora pelo app (`incluir.php`), ou
  `null` nas que vieram das fontes (Anatel, LABRE-DF, dstar). O app esconde aferir/confirmar para o autor.
- `endereco` (item 26 do app, 16/12/2026): endereço pelas coordenadas, da geocodificação reversa do OpenStreetMap
  (Nominatim), sem cidade, UF, CEP e país (ex.: "Serra da Piedade, Estrada da Serra, Zona Rural"); `null` enquanto
  não houver, sem resultado no OSM ou quando a posição é aproximada (centro da cidade ou grid). Não substitui
  `cidade`/`uf`. Onde aparecer, mostrar a atribuição "© OpenStreetMap". Veja "Endereços" abaixo.
- `modo`: `FM` (também quando vazio), `D-STAR`, `DMR`, `C4FM` ou `APRS`. O APRS entrou em 17/12/2026, a pedido do
  Alex, para os digipeaters, que serão carregados depois. A API grava esses nomes sempre com a mesma grafia ("aprs"
  vira `APRS`, "dstar" vira `D-STAR`). As estatísticas por modo contam cada um.
- Itens 35 a 37 (17/12/2026): `tipo` (`"repetidora"`, padrão, ou `"hotspot"` = pequeno alcance, de qualquer modo);
  `rpt1` e `rpt2` do D-STAR (8 caracteres: indicativo completado com espaços e o módulo no 8º, ex. `"PT2AAA B"`,
  `"PT2AAA G"`; `null` quando não informados); `contato` (e-mail ou telefone do responsável, até 120) e `contato_obs`
  (observação livre, até 500). **Contato é dado pessoal**: só vem nas respostas com login (Bearer); `pendentes.php`
  sem Bearer e `changelog.php` nunca o mostram.
- `responsavel` (17/12/2026, pedido do Alex): responsável pela repetidora, texto até 200 (`null` quando não
  informado). Desde 18/12/2026 (pedido do Alex) vem preenchido com o nome completo do titular na Anatel (estação de
  mesmo indicativo); um indicativo digitado sai na grafia normal. `fistel` (18/12/2026): Fistel do titular na Anatel,
  só dígitos, `null` sem estação na Anatel; somente leitura (`sugerir.php` responde 400). CPF/CNPJ nunca saem. Os dois
  seguem a regra do contato (só com login). O preenchimento é `banco/anatel_responsavel.sql` do alexpmr/repetidoras,
  que roda nas cargas e vale também para inativas e removidas.

## Leitura

- `GET lista.php` → `{"agora": "...", "repetidoras": [...]}` com todas.
- `GET lista.php?desde=<agora da última resposta>` → só as alteradas depois (sincronização incremental). O app guarda
  o `agora` de cada resposta e manda na próxima.
- **Só com login** (decisão do Alex, 15/12/2026): `lista.php` exige o `User-Agent` `PT2VHF-Repetidoras/<versão>`
  (senão 403 `{"erro":"app"}`) e `Authorization: Bearer <token>` do `confirmar_codigo.php` (401 `token`; 403
  `bloqueado` para indicativo bloqueado). Limites por conta: 3 downloads completos (sem `desde`, ou `desde` com mais de
  45 dias) em 24 h e 1 incremental a cada 5 minutos; acima, 429 `{"erro":"limite"}` (o app segue com a cópia local).
  Cada download completo fica em `../pt2vhf-private-data/repetidoras-downloads.jsonl` (indicativo, data, IP). Para
  bloquear alguém: `UPDATE usuarios SET bloqueado = 1 WHERE indicativo = '...'` no phpMyAdmin. Um usuário logado ainda
  consegue copiar a base (o app precisa dela inteira); o limite garante que isso só aconteça com indicativo e e-mail
  confirmados, e registrado.
- `POST consulta.php` (público, sem login; aba Consulta da página, pedido do Alex de 23/12/2026) → `{total_base, total,
  pagina, paginas, por_pagina: 50, tem_novas, itens}`. Corpo JSON, tudo opcional: `{texto, bandas: [], modos: [],
  situacoes: [no_ar|desligada|nao_verificada], tipo: todos|repetidoras|hotspots, uf, lat, lon, raio, novas, favoritas:
  [num], so_favoritas, pagina}`. Filtro, ordem, selo e estrelas seguem o app (`core/Filtro.kt` e `core/Confianca.kt`):
  mudou lá, mude aqui. Nunca traz responsável, contato, Fistel nem o indicativo de quem aferiu ou incluiu; hotspot vai
  com a posição arredondada (cerca de 1 km) e sem endereço. Contra cópia da base: por IP (IPv6 por /64), 300 pedidos por
  hora e 600 repetidoras diferentes por dia (429 `limite`), contados em `../pt2vhf-private-data/repetidoras-consulta/`
  (um arquivo por IP e dia, com chave anônima; apagado depois de 2 dias). Não impede quem trocar de IP.
- `GET estatisticas.php` → só números agregados, para a página do site (sem login e sem as repetidoras):
  `{total, aferidas, nunca_aferidas, atualizado_em, por_banda, por_modo, por_uf: [{rotulo, n}], situacao: {no_ar,
  fora_do_ar, desconhecida}, colaboradores: [{indicativo, verificacoes, contribuicoes, total}], radioamadores: {total,
  atualizado_em, por_uf, por_classe, por_uf_classe: [{uf, a, b, c, n}]} | null}` (20 colaboradores, em ordem de total).
  Verificações = todas as `verificacoes`, inclusive as aferições da LABRE-DF (comentario `LABRE-DF`; somadas a pedido
  do Alex, 15/12/2026); contribuições = `historico` aplicado. Radioamadores: contagens de `anatel_radioamador` por
  indicativo pessoal com licença ativa (nunca nome, CPF ou Fistel).
  `afericao_por_uf: [{uf, n, no_ar, fora_do_ar, sem, bandas: [{banda, n, no_ar, fora_do_ar}], ultima, aferidores,
  aferidas: [{indicativo, tx, cidade, situacao, quando}]}]`: situação de cada repetidora ativa por estado, com os
  detalhes da dica do gráfico (bandas, última aferição, quantos aferidores e as repetidoras aferidas).
  Guardado por 10 minutos em `../pt2vhf-private-data/repetidoras-estatisticas.json`.
- `GET changelog.php?pagina=1[&origem=app|importacao]` → o registro público de alterações da base, para a seção
  `#changelog` da página: `{pagina, paginas, por_pagina, total, itens: [...]}`, do mais novo para o mais antigo, só os
  500 eventos mais recentes, 50 por página (página acima da última vira a última), 10 minutos de cache em
  `../pt2vhf-private-data/repetidoras-changelog-*.json`. Item: `{quando, origem, tipo, indicativo, repetidora: {num,
  indicativo, tx, cidade, uf}, resultado, campo, valor_antigo, valor_novo, comentario, estado, fonte, n, itens}`.
  `origem` `app`: cada verificação (`tipo` verificacao) e cada inclusão/ajuste/remoção/restauração com indicativo.
  `origem` `importacao`: o `historico` sem indicativo (cargas, correções pela Anatel, decisões da triagem) agrupado por
  comentário (`fonte`), ação e dia, com até 30 exemplos em `itens`; e as aferições da LABRE-DF por dia (`tipo` afericao,
  com `aferidores`). Para a triagem aparecer como tal, grave o `historico` da carga com um comentário que cite a triagem
  (ex.: "triagem do Alex: ..."). Sem e-mail, IP, posição de quem aferiu nem dados da Anatel; TEST* e VIS-* ficam fora.
- `GET historico.php?num=123` (User-Agent do app + Bearer) → `{"historico": [{tipo, criado_em, indicativo, resultado,
  tom_usado, historico_id, campo, valor_antigo, valor_novo, comentario, estado}]}`: o changelog da repetidora, do mais
  novo para o mais antigo, até 50 itens. `tipo`: `verificacao` (com `resultado` no_ar/fora_do_ar; aferição da LABRE-DF
  vem com `comentario` "LABRE-DF" e o indicativo do aferidor), `sugestao` (ajuste), `inclusao`, `remocao`,
  `restauracao`. `estado`: aplicada, pendente ou rejeitada. A carga inicial do sistema não aparece.
- `GET callbook.php?indicativo=PT2ABC` (User-Agent do app + Bearer; item 21) → `{indicativo, nome, cidade, uf, classe,
  situacao, validade, estacoes: [{tipo, cidade, uf, situacao, validade}], fonte: "Anatel", atualizado_em}`: consulta de
  radioamador por indicativo exato nos dados abertos da Anatel (tabela `anatel_radioamador`). Nunca devolve CPF/CNPJ nem
  Fistel. O app mostra "Fonte: Anatel"; não há pedido de retirada porque os dados já são públicos (decisão do Alex,
  15/12/2026). Visitante: 403 `radioamador`; indicativo inválido: 400 `indicativo`; não achado: 404 `nao_encontrado`;
  mais de 100 consultas da conta em 24 h: 429 `limite` (contadas em `consultas_indicativo`, inclusive as não achadas).
  `cidade`/`uf` e `situacao`/`validade` vêm da estação Fixa quando houver; `situacao` pode ser `null` (a Anatel não informa).
- `GET log_admin.php?pagina=1[&tipo=radioamador_novo|radioamador_baixa]` (Bearer de **admin**; serve à página
  /repetidoras logada e ao app; sem token `401 token`, outra conta `403 admin`) → `{pagina, paginas, por_pagina: 100,
  total, atualizado_em, itens: [{quando, tipo, indicativo, classe, nome, cidade, uf, detalhe, fonte: "Anatel"}]}`, do
  mais novo para o mais antigo. Parte reservada do log, **só para o Alex** (16/12/2026): radioamadores (indicativos
  pessoais) que entraram ou saíram dos dados abertos da Anatel entre uma carga semanal e a seguinte (tabela
  `radioamadores_eventos`, gravada pelo `scripts/anatel_navegador.js` do alexpmr/repetidoras), com o nome do titular.
  Fora do changelog público; nunca CPF, Fistel ou e-mail. `no-store`, `noindex`.
- `GET novatos.php` (User-Agent do app + Bearer; visitante também lê) → `{mes, rodada, total, indicativos: [...], fonte}`:
  boas-vindas do app aos novos radioamadores do mês (29/12/2026, item 63 do backlog do app). Indicativos que apareceram
  na Anatel nas cargas do mês corrente (`radioamadores_eventos`), acumulados a cada carga; `rodada` é a data da última
  carga com novatos (`null` sem nenhum). Fora quem só trocou ou acrescentou indicativo e pessoa jurídica. Só o
  indicativo: nome, cidade e classe continuam só no `log_admin.php`. Cache de 10 minutos.
- `GET pendentes.php[?num=123]` → `{"pendentes": [{historico_id, num, acao, campo, valor_antigo, valor_novo,
  indicativo, comentario, criado_em, sim, nao, repetidora}]}`: sugestões aguardando decisão. Só os gestores (`moderador`, `admin`) veem todas;
  com login, cada um vê só as suas; sem login, lista vazia (Alex, 17/12/2026). Em
  `acao: "inclusao"`, `repetidora` é o registro completo da nova (mesmo formato da lista, com `lat`, `lon`, `rx`, `tx`,
  `removida: true` até ser aprovada) e `indicativo` é quem incluiu. Com Bearer, traz também o contato do responsável
  (`contato`, `contato_obs`, e os valores de sugestões desses campos); sem Bearer eles não vêm.

- `GET colaborador.php?indicativo=PT2ABC` (público, sem login): cartão do colaborador que a página mostra ao passar
  o mouse (ou tocar) no indicativo do ranking. Só responde para os indicativos que estão no ranking público
  (`colaboradores` do `estatisticas.php`); qualquer outro é 404 `fora_do_ranking`. Devolve `{indicativo, nome, classe,
  cidade, uf, desde, ultimo_licenciamento, situacao, validade, fonte: "Anatel", atualizado_em}` dos dados abertos da
  Anatel (`desde` = primeiro licenciamento mais antigo das estações pessoais; campos `null` quando o indicativo não está
  na Anatel). Nunca CPF nem Fistel. 60 consultas por IP por hora (429 `limite`, contadas em `consultas_indicativo` com
  conta `~` + chave do IP). O nome não vai no HTML nem no `estatisticas.php` (decisão do Alex, 16/12/2026: nome visível
  a quem passar o mouse, sem login).

## Login: indicativo + código por e-mail

1. `POST pedir_codigo.php {indicativo, email}` → `{"ok": true, "expira_em_min": 15}`. Envia um código de 6 dígitos.
   Se o indicativo já tem e-mail confirmado, só aceita o mesmo e-mail (`409 email_diferente`). Limites: 3 códigos por
   indicativo, 3 por e-mail e 5 por IP por hora (`429 limite`).
2. `POST confirmar_codigo.php {indicativo, codigo}` → `{"token": "<64 hex>", "indicativo": "...", "papel": "usuario"}`.
   Até 5 tentativas por código (`codigo_errado`, `codigo_expirado`). O token não expira. Cada aparelho tem o seu (tabela `tokens`, criada pela API se faltar), até 5 por indicativo: o sexto login desconecta o aparelho mais antigo.

**Conta de demonstração (revisão do Google Play):** indicativo `TEST1`, qualquer e-mail, código fixo informado só
nas instruções de acesso da Play Console (no código fica só o SHA-256, `REP_REVISOR_CODIGO_HASH`). Não envia e-mail,
só lê (verificar, sugerir, incluir e confirmar respondem `403 demonstracao`) e não aparece nas listas públicas.

**Indicativo real (item 16):** um indicativo que ainda não tem conta precisa constar na tabela `indicativos_anatel`
(radioamadores dos dados abertos da Anatel, carregada pelo `banco/indicativos_anatel.sql` do repo do app); senão
`pedir_codigo` responde `400 {"erro":"indicativo_invalido"}`. Quem já tem conta (TEST1, aferidores da LABRE) passa.
Os indicativos novos entram todo dia às 04:00 de Brasília (`repetidoras-api/indicativos.php`, workflow
`indicativos-anatel.yml`), assim que a Anatel os publica nos dados abertos; as baixas saem na carga completa.

**Visitante, "Não sou radioamador" (item 17):** `pedir_codigo.php {email, visitante: true}` e
`confirmar_codigo.php {email, codigo, visitante: true}` → `{"token", "papel": "visitante"}`, sem indicativo. A conta
fica em `usuarios` como `VIS-` + 8 hex do SHA-256 do e-mail em minúsculas, com os mesmos limites de códigos e de
`lista.php` (contados por essa chave, ou seja, por e-mail). Lê `lista.php` e `historico.php`; verificar, sugerir,
incluir e confirmar respondem `403 {"erro":"radioamador"}`. Visitantes não entram nas estatísticas.

Nos pedidos abaixo, mande `Authorization: Bearer <token>` (`401 token` = entrar de novo).

## Contribuições (com login)

- `POST verificar.php {num, resultado: "no_ar"|"fora_do_ar", tom_usado?, comentario?, lat?, lon?}` →
  `{"ok": true, "repetidora": {...}}`. Vale na hora. Um relato por repetidora e indicativo a cada 10 minutos.
- **Contraprova (regra do Alex, 16/12/2026): quem inseriu não afere.** Quem incluiu a repetidora pelo app
  (`incluida_por` na lista) recebe `403 {"erro":"autor","mensagem":"..."}` em `verificar.php` e em `confirmar.php`
  (a inclusão e qualquer outra sugestão pendente daquela repetidora). As que vieram das fontes (`incluida_por: null`)
  seguem aferíveis por todos.
- `POST sugerir.php {num, campo, valor, comentario?}` → `{"historico": {...}, "repetidora": {...}}`. Campos: `tom`,
  `tom_rx`, `modo`, `dcs`, `obs`, `rx`, `tx`, `lat`, `lon`, `cidade`, `uf`, `potencia`, `altura`, `altitude`,
  `satelite`, `indicativo`, `tipo`, `rpt1`, `rpt2`, `responsavel`, `contato`, `contato_obs`. Para pedir a remoção: `{num, remover: true, comentario?}`.
- `POST incluir.php {indicativo, rx, tx, lat, lon, uf, cidade?, satelite?, potencia?, altura?, altitude?, modo?, tom?,
  tom_rx?, dcs?, obs?, tipo?, rpt1?, rpt2?, responsavel?, contato?, contato_obs?, comentario?}` → a repetidora nova nasce com `removida: true` e aparece para todos quando aprovada. Se já existe uma com o mesmo indicativo, frequências, UF e cidade, responde `409 existe`.
- `POST confirmar.php {historico_id, concorda: true|false}` → `{"historico": {..., "sim", "nao"}, "repetidora": {...}}`.

Moderação (regra do Alex, 17/12/2026): vale **na hora** a aferição no ar/desligada (`verificar.php`) e a sugestão de
subtom (`tom`, `tom_rx`) de qualquer radioamador. **Todo o resto** (outros campos, inclusão, remoção) fica `pendente`
até um administrador (`papel` `moderador` ou `admin` na tabela `usuarios`) aceitar (`aplicada`) ou rejeitar
(`rejeitada`) em `confirmar.php`. O "concorda/discorda" dos demais radioamadores fica registrado (`sim`, `nao`) como
apoio à decisão, mas não aplica nem rejeita. Quem sugeriu não confirma a própria. O que um administrador sugere vale
na hora. Toda mudança aplicada
atualiza `atualizado_em`, então chega aos apps na próxima sincronização incremental.

O que está pendente não aparece para os outros usuários (pedido do Alex, 17/12/2026). Fica fora do `pendentes.php`
(menos para gestores e para o autor), do `historico.php` e do `changelog.php` público até ser decidido. A inclusão
pendente já ficava `removida` até a aprovação. Cada sugestão ou inclusão que fica pendente manda um e-mail
(`rep_avisar_gestores()`) a cada gestor com e-mail cadastrado, menos ao autor. O e-mail diz o que foi pedido e traz o
link da aba Administração. No `admin_lista.php`, `pendentes=1` também mostra as inclusões pendentes.
Quem colabora recebe na hora um e-mail de agradecimento com a ficha completa da repetidora (`rep_ficha()`, sem o
contato do responsável), pedido do Alex de 18/12/2026: "recebemos sua sugestão" (`rep_avisar_recebida()`, em
`sugerir.php` e `incluir.php`; diz se espera o crivo ou se já vale, como o subtom) e "aferição registrada"
(`rep_avisar_afericao()`, em `verificar.php`, no ar ou desligada). O e-mail do resultado do crivo também traz a ficha.
Gestores, visitantes e contas TEST* não recebem esses avisos.

Quando um gestor aceita ou rejeita em `confirmar.php` a sugestão ou inclusão de outro radioamador, o autor recebe
um e-mail com o que pediu, o resultado e quem decidiu (`rep_avisar_autor()`, pedido do Alex de 17/12/2026). Visitantes
e contas TEST* não recebem, e uma falha no envio só vai para o log.

## Administração (gestores da base)

Aba Administração da página /repetidoras (pedido do Alex, 17/12/2026). "Gestor" é o papel `moderador` de `usuarios`:
decide sozinho as sugestões (`confirmar.php`) e as próprias sugestões dele valem na hora (`sugerir.php`).

- `GET admin_lista.php` (Bearer de moderador ou admin; 403 `gestor`): a base com filtros `indicativo` (começo),
  `uf`, `cidade` (trecho), `modo` (`FM`, `D-STAR`, `DMR`, `C4FM` ou `APRS`), `situacao` (`no_ar`, `fora_do_ar`, `desconhecida`,
  `desativada`), `pendentes=1`, `fora_padrao=1` (só as de frequência fora do padrão), `removidas=1` (inclui as apagadas) ou `removidas=so` (só as apagadas) e `pagina`. 50 por página, sem opção de "tudo" (não serve de dump).
  Resposta `{total, pagina, paginas, por_pagina, papel, itens}`; cada item é a repetidora completa (com contato) e
  `pendentes` (sugestões aguardando, com `sim` e `nao`). Não exige o User-Agent do app.
- `?fora_padrao=1` em `admin_lista.php`: só as de frequência fora do padrão (`fora_padrao` em fora, simplex, invertida
  ou deslocamento). Antes de contar, `admin_lista.php` verifica as ainda não verificadas (`rep_marcar_fora_padrao`).
- `POST fora_padrao.php {num, comentario?}` (gestor): "está certa assim"; `fora_padrao` vira `descartada` (o motivo
  fica) e a decisão vai para o `historico` (campo `fora_padrao`). 409 `sem_marca` se não estiver marcada.
- `GET gestores.php` (Bearer de admin; 403 `admin`): `{gestores: [{indicativo, papel, ultimo_acesso}]}`.
- `POST gestores.php {indicativo, gestor: true|false}` (admin): troca o papel entre `usuario` e `moderador`. Cria o
  usuário se não existir (precisa estar em `indicativos_anatel`, 400 `indicativo_invalido`). Não muda admin (409
  `admin`) nem visitante (400 `visitante`).

**Frequência fora do padrão** (pedido do Alex, 17/12/2026), para os gestores triarem (corrigir ou apagar). Toda
repetidora traz `fora_padrao`: `{categoria, motivo}` ou `null`. O critério é o do Ato Anatel 926/2024, Tabelas XIII a XIX:
a saída (`tx`) tem de cair numa subfaixa "Saídas de Repetidoras" e a entrada (`rx`) na "Entradas de Repetidoras"
correspondente (`rep_fora_padrao()` no `_lib.php`). As categorias são:
- `fora`: alguma das duas está fora dessas subfaixas;
- `simplex`: a mesma frequência na entrada e na saída (não se aplica a `tipo` hotspot nem a modo APRS, o digipeater);
- `invertida`: trocando entrada e saída, fica certa;
- `deslocamento`: as duas caem nas subfaixas, mas o par foge do padrão da subfaixa (por exemplo 70 cm sem −5 MHz)
  ou está em outra banda (crossband).

A marca fica nas colunas `fora_padrao` e `fora_padrao_motivo`. `fora_padrao` vale `NULL` (ainda não verificada),
`ok`, `descartada` (o gestor disse que está certa) ou a categoria. `rep_marcar_fora_padrao()` verifica as `NULL`:
roda em `rep_aplicar` e em `admin_lista.php`, e assim pega também as que entram pela sincronização. Quando `tx`, `rx`
ou `tipo` mudam, a marca volta para `NULL` e é refeita.

## Teste

`scripts/test_repetidoras_api.php` roda todo o fluxo contra um MariaDB de teste (job `repetidoras-api` do workflow
de PHP).

## Endereços (OpenStreetMap)

`repetidoras-api/enderecos.php` (só linha de comando; pela web 404) cria, se faltarem, as colunas `endereco` e
`endereco_pos` em `repetidoras` e consulta o Nominatim (`nominatim.openstreetmap.org/reverse`, User-Agent do PT2VHF,
no máximo 1 consulta por segundo) para as repetidoras ativas sem endereço ou cuja posição mudou desde a consulta.
Pula as de posição aproximada (observação "Posição aproximada", gravada pela carga). O resultado fica no banco: o
app nunca consulta o OSM. Endereço novo ou mudado avança o `atualizado_em`. O workflow `enderecos-repetidoras.yml`
roda todo dia às 03:30 de Brasília por SSH (e pode ser disparado à mão). Posição corrigida por um usuário
(`sugerir.php` aplicado) tira a nota de posição aproximada, e o endereço é refeito na rodada seguinte.

## Backup do banco

`repetidoras-api/backup.php` grava um backup completo (estrutura e dados de todas as tabelas, numa transação
consistente) em `../pt2vhf-private-data/backups/repetidoras-AAAA-MM-DD-HHMM.sql.gz`, fora do `public_html`.
Mantém os 14 mais novos. Só roda pela linha de comando; pela web responde 404 (e o `.htaccess` também bloqueia).
O workflow `backup-repetidoras.yml` roda todo dia às 03:00 de Brasília por SSH (e pode ser disparado à mão).
Baixar por FTP ou SFTP em `domains/pt2vhf.com/pt2vhf-private-data/backups/`. O arquivo tem os dados pessoais da
Anatel: não publicar nem anexar em lugar público. Restaurar: `gunzip` e importar no phpMyAdmin.
