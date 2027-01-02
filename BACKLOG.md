# Backlog — site www.pt2vhf.com

## Pendentes

### IMPLEMENTADO, AGUARDANDO MERGE (28/12/2026) — /meshmapper: mapa de calor pela cobertura confirmada

- **Feito:** `heat` em `meshmapper_data.php` (faixas em `meshmapper_heat`), cores, legenda e textos nos 14 idiomas, e as duas
  políticas. O servidor ainda devolve `silent`, para as versões do app até a 0.4.0; a página não mostra mais.
- **Pedido do Alex (27/12/2026):** "O mapa no mesh mapper também poderia ter este tipo de mapa de calor. Acho que o vermelho
  seria mais cobertura, mais casos onde foi confirmado, e verde menos. Vermelho mais denso de cobertura com bom sinal."
  O modelo é o mapa do cliente APRS para PC: manchas largas e contínuas.
- Mesma escala do Mesh Analyzer para Android (`BACKLOG.md` de lá): verde, amarelo, laranja e vermelho, conforme as
  passagens confirmadas e a qualidade média do sinal. "Nada ouvido" sai do
  mapa e da legenda (Alex, 27/12/2026: "essa cinza não precisa ser mostrado"); o servidor continua recebendo. Hoje a cor é só o SNR médio, de amarelo
  a vinho.
- **Os dados já bastam, o envio do app não muda.** A tabela `cover` guarda `n` por área, dia, versão, configuração e tipo, e
  cada instalação conta uma vez por dia em cada combinação: o carro parado não soma. Ao calcular, a mesma passagem ouvida
  direto e repetida não pode contar duas vezes; "a rede ouviu o rádio" (BACK) também não soma.
- **O que muda é a resposta do servidor.** `meshmapper_data.php` não devolve a contagem de propósito, porque daria pista de
  quantos aparelhos passaram ali e quando. Proposta: devolver só uma faixa de 1 a 4, nunca o número, calculada sobre todo o
  período, mesmo com filtro de dias. Campo novo, à parte de `cells`, para as versões antigas do app continuarem lendo.
- **Política de privacidade:** nenhum dado novo é coletado, mas os textos dizem que o mapa mostra só o sinal e o ruído
  médios e se a rede ouviu algum rádio. Acrescentar a faixa em `privacidade-meshanalyzer.html` e em
  `privacidade-meshmapper.html`, antes ou junto da mudança do mapa.
- Rever também a legenda, os textos em todos os idiomas e a visão de ruído, que mantém as cores próprias.

### IMPLEMENTADO, AGUARDANDO MERGE (26/12/2026) — /meshmapper: só o mapa e o aviso de migração para o Mesh Analyzer

- **Pedidos do Alex (26/12/2026):** avisar na página que a função migrou para o cliente Android do Mesh Analyzer, com link;
  "deixe só o mapa para que possa ser consultado, sem as opções de cadastro no antigo app"; incluir no teste do Mesh
  Analyzer quem se cadastrou no Mesh Mapper e avisar essas pessoas por e-mail.
- **Só depois** que a próxima versão do Mesh Analyzer para Android (a que vier após a 0.1.1) estiver no Google Play. O merge
  publica o site.

### BACKLOG (18/12/2026) — /repetidoras, Administração: mais filtros (responsável, tipo etc.)

- **Pedido do Alex (18/12/2026):** "administração de repetidoras, inclua pesquisa pelo nome do responsável, por modo,
  por tipo, etc.."
- Plano: no `admin_lista.php` e nos filtros da aba Administração, incluir:
  - responsável (trecho do nome ou indicativo);
  - tipo (repetidora ou hotspot);
  - banda (10 m, 6 m, 2 m, 1,25 m, 70 cm, 33 cm, 23 cm);
  - frequência (trecho, ex. 147.3);
  - Fistel;
  - subtom (com ou sem, ou um tom).

  O modo já existe e segue, agora com todas as opções.

### BACKLOG (18/12/2026) — /repetidoras, Administração: UF em lista e campos com a largura mínima

- **Pedido do Alex (18/12/2026):** "Site, edição de repetidora, UF deve ser um menu pulldown com todas as UF, com 2
  caracteres de tamanho. Está livre e grande. Reveja todos os outros campos para deixar com a menor largura sem cortar
  nada."
- Plano: no editor da aba Administração, UF vira um select com as 27 UFs, estreito (2 caracteres). Os outros campos
  ganham largura conforme o conteúdo: indicativo, RPT1 e RPT2 com uns 9 caracteres; frequências com 8; tons, potência e
  altura curtos; latitude e longitude com 10. Cidade, Contato e Observação continuam largos. A grade deixa de ter
  colunas iguais e passa a ser fluida.

### IMPLEMENTADO, AGUARDANDO MERGE (17/12/2026) — /repetidoras, Administração: frequência com 3 casas e shift só o que a banda permite

- **Pedido do Alex (17/12/2026):** "Ajuste para que sempre apareça a frequência completa, com 3 casas decimais. Neste
  exemplo, ficou 147.18 e não 180. Deixe o offset do shift de acordo com a banda, por exemplo 600 em 144mhz. Permita só
  o que banda permitir, -600, simplex, +600. Se escolher um shift fora das regras da anatel, faça um alarme que não bate
  com a regulamentação." (exemplo: PP7TT, escuta 147,180, editor mostrava 147.18)
- Plano: no editor da aba Administração, Escuta e Transmite sempre com 3 casas decimais (147.180, também ao preencher
  automaticamente). O select Shift mostra só as opções da banda da escuta (2 m: −600 kHz, simplex, +600 kHz; 70 cm:
  −5 MHz, simplex; etc., pela tabela do Ato Anatel 926/2024). Se o shift escolhido não bater com a subfaixa da escuta,
  mostrar um alerta "não bate com a regulamentação da Anatel" (sem bloquear o envio).
- **Pedido do Alex (17/12/2026), na mesma tela:** "coloque o shift entre as 2 frequências. No registro da repetidora,
  inclua um campo para informar o indicativo do radioamador responsável, não obrigatório."
- Plano: coluna "Shift" (ex.: +600 kHz, −5 MHz, simplex) entre Escuta e Transmite na lista da Administração, e no editor
  o campo Shift entre as duas frequências. Campo opcional "Indicativo do responsável" na repetidora: coluna nova
  `responsavel` (migração + `scripts/fixtures/repetidoras-esquema.sql`, combinado com a thread do banco), aceito em
  `sugerir.php`/`incluir.php` (formato de indicativo, vazio permitido), devolvido em `rep_formato` e editável na
  Administração (e no app quando houver versão nova).
- **Pedido do Alex (17/12/2026):** "backlog: Adicione um campo Responsável, antes do contato (e-mail ou telefone)."
  O campo do indicativo do responsável se chama "Responsável" e fica logo antes de "Contato" no editor.

### IMPLEMENTADO, AGUARDANDO MERGE (17/12/2026) — repetidoras-api: e-mail a quem sugeriu com o resultado do crivo
- Pedido do Alex: "quando a admin acatar alguma correção, envie um e-mail com o que foi feito pelo radioamador que
  indicou, com o resultado do crivo."
- Plano: quando um gestor (moderador ou admin) decide uma sugestão (`confirmar.php`, e as decisões da aba
  Administração) de ajuste, inclusão ou remoção feita por outro radioamador, enviar e-mail ao autor
  (`usuarios.email`) com a repetidora, o que ele pediu (campo, valor antigo e novo) e o resultado (aceita ou
  rejeitada, e quem decidiu). Usar `mail_lib.php`; nada a visitante, conta TEST* ou quando o próprio gestor é o autor;
  falha de envio não desfaz a decisão.

### BACKLOG (17/12/2026) — /repetidoras: aba "Recursos" (aba padrão)

- **Pedido do Alex (17/12/2026):** "Crie uma aba Recursos e mova para lá tudo que for relacionado aos recursos do app.
  Será o padrão assim que abrir a página de repetidoras."
- Plano: aba `#aba-recursos` / `#painel-recursos` (link `/repetidoras#recursos`), primeira e selecionada ao abrir a
  página sem hash; recebe as seções de recursos e funcionamento do app.

### BACKLOG (17/12/2026) — /repetidoras: aba "Download"

- **Pedido do Alex (17/12/2026):** "crie uma aba Download e mova a parte do formulário de testador e relacionados para lá."
- Plano: aba `#aba-download` / `#painel-download` (link `/repetidoras#download`) com o formulário de testador
  (`#testadores`), as instruções de instalação pelo Google Play e o resultado do cadastro (`?testers=...#testadores`
  continua abrindo esta aba).

### BACKLOG (17/12/2026) — /repetidoras: aba "Administração" (gestores da base)

- **Pedido do Alex (17/12/2026):** "aba gerenciamento, troque para Administração. Nela, crie uma forma de login para
  eu cadastrar algumas pessoas que terão mais poderes de gestão na base. Uma vez logado, irá mostrar toda a base de
  repetidoras, com filtros por indicativo, estado, cidade, modo, status e poderão atuar diretamente. Quando alguém
  sugere uma alteração de conteúdo pelo app, os registros ficam com um flag para que possa ser aceita ou rejeitada
  ação pelos administradores. O que reflete em tempo real pelo app, quando alguém informa alteração de subtone, está
  ativa ou desligada. Todo o resto precisa passar pelo crivo dos administradores."
- **Onde:** `repetidoras.html` (aba `#painel-gerenciamento` vira "Administração", link `#administracao`) e
  `repetidoras-api/` (papel de gestor em `usuarios`, cadastrado só pelo admin PT2VHF; login indicativo + código como
  o log reservado; lista completa com filtros indicativo/UF/cidade/modo/situação e edição direta; fila de sugestões
  com aceitar/rejeitar).
- **Regra de aprovação:** valem na hora, sem crivo, só subtom e situação (no ar/desligada). Toda outra alteração ou
  inclusão vinda do app fica marcada como pendente até um administrador aceitar ou rejeitar (hoje há 2 confirmações
  ou aprovação do Alex: mudar em `confirmar.php`/`sugerir.php`, combinar com a thread do banco).
- **Cuidados:** a lista completa só com login de gestor; nunca abrir um jeito de dump da base para o público.
- Não implementar até o pedido de versão nova. O nome da aba já foi trocado no PR #127 (ainda não publicado).

### BACKLOG (17/12/2026) — /repetidoras: aba "Registros"

- **Pedido do Alex (17/12/2026):** "Aba Registros, movendo a parte de registros de ações que aconteceram na base,
  para dentro dela."
- **Onde:** `repetidoras.html`. As abas (Estatísticas, Gerenciamento, Relatórios e exportação para rádios) ficam em
  `#painel` (`.rp-abas`, `role=tablist`). Criar a aba "Registros" (`#aba-registros`/`#painel-registros`, link
  `/repetidoras#registros`) e mover para dentro dela a seção `#changelog` ("Registro de alterações da base"),
  incluindo a parte reservada do administrador (`#admin-log`).
- Não implementar até o pedido de versão nova.

### FEITO (16/12/2026) — repetidoras-api: campo "endereço" pelas coordenadas (OSM)

- **Pedido do Alex (16/12/2026):** "incluir um campo endereço na repetidora, baseado nas coordenadas, consultando no
  OSM. Não irá substituir a cidade e estado mas dará uma noção mais precisa de onde ela está."
- **Ideia:** coluna `endereco` em `repetidoras` (banco do alexpmr/repetidoras), preenchida por geocodificação reversa
  do Nominatim (OpenStreetMap) a partir de `lat`/`lon`, e devolvida em `lista.php` (campo `endereco`, `null` quando não
  houver). Cidade e UF continuam como estão.
- **Cuidados:** respeitar a política do Nominatim (no máximo 1 consulta por segundo, User-Agent identificando o
  PT2VHF, sem consulta em massa repetida); mostrar a atribuição "© OpenStreetMap" onde o endereço aparecer; gravar o
  resultado no banco uma vez (e de novo só quando a posição mudar), nunca consultar a cada exibição; não gerar
  endereço para as repetidoras com posição aproximada no centro da cidade (fonte "posição aproximada"), que dariam
  um endereço falso.
- Lado do app: a thread do app registra a exibição no BACKLOG.md do alexpmr/repetidoras.
- **Feito:** `repetidoras-api/enderecos.php` + workflow `enderecos-repetidoras.yml` (diário, 03:30 BRT); campo
  `endereco` em todo objeto repetidora (docs/repetidoras-api.md).

### FEITO (16/12/2026) — repetidoras-api: quem incluiu não afere nem confirma (contraprova)

- **Regra de negócio do Alex (16/12/2026):** "Quem inseriu não afere, para ter uma contra-prova."
- **Hoje:** `confirmar.php` já recusa (403 `propria`) quem tenta confirmar a própria sugestão ou inclusão
  (`historico.indicativo`). `verificar.php` **não** impede quem incluiu (`repetidoras.criado_por`) de aferir
  "no ar/fora do ar" a própria repetidora.
- **A fazer:** `verificar.php` responde 403 (ex. `erro: "propria"`, "Quem incluiu a repetidora não pode aferi-la;
  peça a outro colega.") quando `criado_por` = indicativo do token; manter o bloqueio em `confirmar.php`; incluir
  em `docs/repetidoras-api.md` e em `scripts/test_repetidoras_api.php`. Repetidoras de carga (`criado_por` NULL)
  seguem aferíveis por todos. Lado do app: item 25 do BACKLOG.md do alexpmr/repetidoras.
- **Feito:** `verificar.php` e `confirmar.php` respondem `403 autor` a quem incluiu (`criado_por`), também nas
  sugestões de outros sobre aquela repetidora; `lista.php`/`pendentes.php` trazem `incluida_por`.

### IMPLEMENTADO, AGUARDANDO MERGE (16/12/2026) — /repetidoras: changelog geral da base, em formato de log

- **Pedido do Alex (16/12/2026):** "implemente uma parte no site para o changelog de tudo que foi feito, tanto de
  triagem quanto de alterações pelo app, quanto de importações.. como um log..".
- **O que mostrar:** uma lista cronológica (mais novo primeiro) de tudo o que mudou na base de repetidoras, de
  todas as origens: decisões da triagem (inclusões, remoções, correções aprovadas pelo Alex ou por confirmações),
  alterações vindas do app (aferições "no ar/fora do ar", sugestões de correção, inclusões, confirmações) e
  importações das fontes (planilha/Anatel, dstar.com.br, LABRE-DF, CHIRP etc.). Cada linha: data/hora (BRT),
  origem, repetidora (indicativo + frequência + cidade/UF), o que mudou (antes → depois quando houver) e quem fez
  (indicativo; importação = nome da fonte).
- **Onde:** nova seção ou página em `/repetidoras` (ex. `#changelog` ou `/repetidoras-changelog`), com paginação
  ou "carregar mais" e filtros simples (origem, UF). Fonte dos dados: um endpoint novo em `repetidoras-api/`
  (ex. `changelog.php`) que junta `historico` e `verificacoes` (o `historico.php?num=` do PR #102 já faz isso por
  repetidora) e um registro das importações/triagem, que hoje não fica no banco: gravar cada carga e cada decisão
  da triagem numa tabela própria (ex. `changelog_importacoes`) a partir dos scripts de carga.
- **Cuidados:** nunca expor nome, CPF, Fistel ou outro dado pessoal da Anatel; e-mail e IP também não. Não pode
  virar um jeito de fazer dump da base (paginação com limite, cache como no `estatisticas.php`). Contas TEST* e
  visitantes fora do log.

### IMPLEMENTADO, AGUARDANDO MERGE (15/12/2026) — /repetidoras: ranking de colaboradores só com "Verificações"

- **Pedido do Alex (15/12/2026):** tirar a coluna "Aferições LABRE" da tabela de colaboradores (#colaboradores),
  somar esses números na coluna "Verificações" e deixar só ela. Correção do Alex logo depois: ordenar pelo **total**.
- **Onde:** `repetidoras.html` (tabela e cabeçalho) e `repetidoras-api/estatisticas.php` (`colaboradores`: somar
  `afericoes` em `verificacoes`; manter "Contribuições" e "Total" e seguir ordenando por `total`, como hoje). Ajustar o passo 7 de `scripts/test_repetidoras_api.php`, que hoje separa aferição LABRE e verificação.

### IMPLEMENTADO, AGUARDANDO MERGE (15/12/2026) — /repetidoras: "Por classe" dos radioamadores em pizza

- **Pedido do Alex (15/12/2026, com print da seção):** trocar o gráfico "Por classe" de "Radioamadores ativos no
  Brasil" (hoje barras) por um gráfico de pizza, mostrando os números absolutos e o percentual de cada classe.
- **Onde:** `repetidoras.html`, bloco `#radioamadores-graficos` (dados em `radioamadores.por_classe` de
  `repetidoras-api/estatisticas.php`, PR #108). "Por estado" continua em barras.
- **Cuidados:** legenda ou rótulo direto com classe, quantidade e %; cores distintas e acessíveis (não só cor:
  rótulo ao lado de cada fatia); dica ao passar o mouse; "Não informada" (1) pode ir junto ou sumir se < 0,1%.
- **Complemento do Alex (15/12/2026):** outro gráfico cruzando estado e classe, para ver os estados com mais
  radioamadores de Classe A, de B e de C. Precisa de `por_uf_classe` (contagem por UF e classe) no
  `estatisticas.php`, só agregado. Sugestão: barras empilhadas por estado (A/B/C, valor e % no tooltip) ou três
  rankings "Top estados" por classe; com 27 UFs, ordenar pelo total e permitir ver por classe.

### IMPLEMENTADO, AGUARDANDO MERGE (15/12/2026) — Sat Tool for Android: indicativo e e-mail do usuário

- **Pedido do Alex:** o app pede indicativo e e-mail no primeiro uso e manda os dois ao site, "como fizemos nos demais".
- **Indicativo (público):** `update.php?product=sat-android&call=PY2XYZ`, mesmo contrato do SAT Tool, APRS e
  Repetidoras: `sat-android` em `PT2VHF_STATION_PRODUCTS` (lista em `stations.php?product=sat-android`) e em
  `PT2VHF_INSTALLS_PRODUCTS` (instalações ativas). Enquanto o produto não estiver no `updates.json` (distribuição só
  pelo Play), o `update.php` responde 404 depois de registrar; o app ignora a resposta.
- **E-mail (privado):** `POST register.php` (`product`, `call`, `email`, `lang`) grava em
  `pt2vhf-private-data/users.json` uma entrada por indicativo (e-mail, idioma, datas). Nunca é publicado; sem IP
  (limite por HMAC diário, 10 por IP/dia, 500/dia). Ler no hPanel > Gerenciador de arquivos.
- Teste em `scripts/test_register_sat_android.php` (no php-lint.yml). Seção de estações na página
  `/sat-tool-android` fica para depois, se o Alex quiser.

### PUBLICADO (24/12/2026, APRS Client 2.0.11) — Windows 7 fora do site de vez

- **Pedido do Alex (24/12/2026):** "inclua remoção da versão win7 no site e na geração. Acho que pode ter só para
  windows 10/11, mac e linux."
- **Downloads:** saem de `updates.json` (`files` e `plannedFiles`) as duas linhas Win7 e os dois arquivos
  `downloads/aprs-client/*Win7_Legacy*_v2.0.10.exe`; sai dos 13 locales o texto "Descontinuado: a 2.0.10…".
- **Publicação:** `scripts/publish_aprs_release.py` não mantém mais nada do Win7 (sem `WIN7_FROZEN`).
- **OTA:** desde a v1.14.25 o Win7 Legacy procura só o próprio pacote, pelo nome exato
  (`…Win7_Legacy…_v<versão>.exe`). Sem esse pacote no manifesto, ele mostra "sem pacote compatível" e nunca
  baixa o build do Windows 10/11. Quem está no Win7 continua usando a versão que tem.
- **Contadores:** `win7-setup-x64` e `win7-portable-x64` continuam aceitos no `download.php`, para o histórico
  não sumir da estatística.

### SUBSTITUÍDO PELO ITEM ACIMA (04/12/2026) — Windows 7 Legacy descontinuado no APRS Client

- **Pedido do Alex (04/12/2026):** descontinuar o Win7 Legacy. A **2.0.10** é a última versão para Windows 7 SP1 x64.
- **Downloads:** as duas linhas Win7 de /aprs continuam, sempre na 2.0.10, com o texto "Descontinuado: a 2.0.10 é a
  última versão para Windows 7" nos 14 idiomas. O comparativo de /aprs não cita mais o Windows 7.
- **Publicação:** `scripts/publish_aprs_release.py` não procura mais arquivos Win7; mantém os dois da 2.0.10 no
  manifesto (conferidos por tamanho e SHA-256) e nunca os apaga na limpeza de versões antigas.
- **OTA:** o app escolhe o pacote pelo nome exato da versão nova, então um Win7 na 2.0.10 só vê "sem instalador
  compatível" e nunca recebe o build do Windows 10/11. Os outros pacotes não mudam.
- **Contadores:** `win7-setup-x64` e `win7-portable-x64` continuam aceitos no `download.php` (histórico preservado).
- App: PR #207 do PT2VHF-APRS-Client tira o build Win7 dos workflows.

### PUBLICADO (08/12/2026, PR #81) — Tirar o WhatsApp do site

- **Pedido do Alex:** "tire meu whatsapp de todo o site. Deixe só o formulário e o e-mail."
- **Escopo:** cartão do WhatsApp em /contato (e a descrição da página), frase "Fale comigo pelo WhatsApp…" dos passos
  do Google Play em /android, /sonde e /speed, e as traduções em todos os idiomas. Os contatos passam a ser o
  formulário de /contato e o e-mail.
- **Feito:** cartão e descrição de /contato sem WhatsApp (cartão do e-mail centralizado); "Fale comigo pelo
  formulário de contato ou pelo e-mail" em /android, /sonde e /speed, nos 14 idiomas; teste que impede WhatsApp nas
  páginas e nas traduções. Fica de fora: o filtro de robôs de `visits_lib.php` (só reconhece a prévia de links do
  WhatsApp para não contar como visita; não mostra nada).

### IMPLEMENTADO, AGUARDANDO PUBLICAÇÃO (03/12/2026) — Site em 14 idiomas: polonês, malaio, húngaro, turco, tcheco, indonésio e tailandês

- **Pedido do Alex:** traduzir o site inteiro para os idiomas dos países que mais visitam o site e ainda não têm
  idioma próprio, com as bandeiras. Países já atendidos pelos idiomas atuais: Brasil e Portugal (pt), Estados Unidos e
  Canadá (en), México, Espanha e Argentina (es), Luxemburgo (fr/de), Alemanha e Áustria (de), Itália (it).
- **Novos:** Polski (bandeira da Polônia), Bahasa Melayu (Malásia), Magyar (Hungria), Türkçe (Turquia), Čeština
  (Tchéquia), Bahasa Indonesia (Indonésia) e ไทย (Tailândia).
- **Como:** todos os blocos de tradução dos scripts (menus, páginas dos programas, changelogs, comparativos, Android,
  Apoie o projeto), um arquivo de idioma novo em `assets/js/locales/`, a política de privacidade do APRS Client, o
  seletor de idioma de todas as páginas, `enviar-contato.php` e `testers.php`. Traduções feitas a partir do inglês.
- **Testes:** menu com 14 idiomas e bandeiras em todas as páginas, arquivos de idioma carregados, listas de idiomas nos
  testes de navegação, Mesh e Apoie o projeto; páginas abertas no Chromium nos 7 idiomas novos, sem erro de script.
- **Selo do Google Play:** o selo no idioma novo é buscado no Google; se não existir, volta para o selo em inglês.
- **Fora deste item (já hoje só em português, inclusive para quem escolhe inglês):** boa parte de /sonde, /cw, o
  passo a passo do Google Play em /speed e o texto em português de /privacidade-sonde.

### IMPLEMENTADO, AGUARDANDO PUBLICAÇÃO (03/12/2026) — /support: QR Code Pix estático no lugar da marca e da chave

- **Pedidos do Alex:** (1) tirar o recurso de copiar a chave Pix junto com o campo e pôr a chave ao lado de "Chave Pix";
  (2) em seguida, tirar a marca Pix e a informação da chave e pôr a imagem enviada por ele (marca Pix, QR Code e chave).
- **Feito:** saíram o campo, o botão **Copiar chave Pix**, a mensagem de cópia e o código de cópia (7 idiomas), e a
  marca `pix-marca.png`. Entrou `assets/img/pix-qr.webp` (a imagem enviada, sem alteração), com 300 px. O QR Code foi
  lido: BR Code estático, sem valor, CRC válido, chave igual à da configuração assinada, nome "ALEX PMR", cidade
  "BRASILIA". A imagem só aparece quando a chave assinada é a do QR Code; senão a página mostra a chave em texto.
  O título "Chave Pix: <chave>" fica para leitores de tela; texto alternativo "QR Code Pix" nos 7 idiomas. Novo teste
  trava a imagem (SHA-256) e o conteúdo do QR Code; testes de interface atualizados; versões de cache trocadas.
- **A conferir pelo Alex:** o nome no QR Code é "ALEX PMR" e a página mostra "Beneficiário esperado: Alex Rodrigues"
  (da configuração assinada). O banco mostra o titular real da conta; se o nome esperado for outro, é preciso assinar
  uma configuração nova. Ler o QR Code com o aplicativo do banco e conferir o beneficiário antes de divulgar.
- **Ainda vale:** origem/licença da marca Pix (issue 249 do Mesh Analyzer), agora para a marca que está na imagem.

### PUBLICADO (03/12/2026) — Apoie o projeto: item do menu ao lado de Contato e endereço /support

- **Pedido do Alex:** a página de contribuição fica no menu superior, ao lado de Contato, no mesmo nível, e aparece no
  idioma selecionado — o item do menu e a página inteira. Endereço sugerido: `https://www.pt2vhf.com/support`.
- **Feito:** o item "♥ Apoie o projeto" deixou de ser um botão com borda e cor próprias: tem o mesmo estilo dos outros
  itens (e o mesmo destaque de página atual), logo depois de Contato, em todas as páginas. Em telas de 761 a 900 px os
  itens ficam um pouco mais juntos em vez de esconder "Início". A página passou para `/support` (`support.html`);
  `/apoie` leva para `/support` (301). O idioma escolhido em qualquer página vale para o menu e para a página inteira.
- **Testes:** `scripts/test_site_navigation.cjs` (posição depois de Contato, rota, redirecionamento) e
  `scripts/test_support_ui.cjs` (mesmo estilo dos itens do menu; idioma escolhido em /contato vale para /support, sem
  texto em português, em 6 idiomas). O menu cabe numa linha de 761 a 1440 px nos 7 idiomas.
- **Pedido seguinte (03/12/2026):** ícone de coração antes da opção do menu. Feito: coração vermelho (o mesmo do título
  da página) desenhado pelo CSS antes do texto, em todas as páginas e idiomas; o texto traduzido não repete o símbolo e
  leitores de tela leem só o texto. Testado em `scripts/test_site_navigation.cjs` e `scripts/test_support_ui.cjs`.
- **Publicado (03/12/2026):** PR alexpmr/PT2VHF-Site#68, squash `507d500` na `main`. Conferido no endereço público
  depois da implantação na Hostinger (cerca de 5 min): `/support` responde 200 com CSP, `X-Frame-Options: DENY`,
  `Referrer-Policy: no-referrer` e `nosniff`; `/apoie` e `/support.html` redirecionam (301) para `/support`;
  `support.js`, `support-ui.js`, `style.css`, `contact-data.js` e `api/support.json(.sig)` no ar idênticos ao
  repositório; a marca Pix é recomprimida pela CDN da Hostinger sem perda (pixels idênticos, SHA-256 do arquivo
  diferente); menu com "Apoie o projeto" logo depois de Contato em /, /sobre, /contato, /mesh e /speed. No Chromium,
  com a rede real e a chave de produção: chave Pix, beneficiário e Buy Me a Coffee exibidos, GitHub Sponsors oculto,
  marca com 180 px, coração no menu, troca para inglês, sem erros no console.
- **Pendências que só o Alex pode fazer:** copiar a chave pela página, colar no aplicativo do banco e conferir o
  beneficiário; conferir a origem da imagem da marca Pix (issue 249 do Mesh Analyzer) e a necessidade de licença;
  renovar a configuração assinada antes de 02/03/2027.

### PUBLICADO (03/12/2026) — PT2VHF Support no site: alinhar /support à tela da v0.7.1 do Mesh Analyzer

Pedido do mantenedor: a tela "Apoie o projeto" deve seguir o desenho e o contrato da **tag v0.7.1** do
PT2VHF Mesh Analyzer (o rascunho do PR alexpmr/PT2VHF-Site#68 segue a v0.7.0). Mesma configuração assinada
(`/api/support.json` + `.sig`), mesma chave `c166fd0e203c8a4c`; nada novo.

Critérios de aceite:
- Pix mostra só a **chave Pix** (da configuração assinada, nunca fixa no código), em letra monoespaçada e fácil de
  selecionar, com um único botão **Copiar chave Pix**, "Beneficiário esperado: NOME — CIDADE" e o aviso sempre visível
  "Antes de confirmar o Pix, confira o nome e os dados do beneficiário apresentados pelo seu banco.".
- Sem valores sugeridos, campo de valor, "Gerar Pix", QR Code, Pix Copia e Cola nem "Salvar QR Code"; o gerador de
  BR Code/QR e a biblioteca de QR Code saem do site. `suggested_amounts` continua validado (esquema fechado).
- Copiar usa a chave em memória, não o texto da tela; depois: "Chave Pix copiada. Cole no aplicativo do seu banco,
  na opção Pix.". A chave não aparece em logs.
- Marca Pix completa (imagem `supportPixMark` da v0.7.1, sem alteração), acima de "Chave Pix", 180 px, fundo branco
  nos temas claro e escuro, sozinha na linha; faixa lateral Verde Pix (#77B6A8) no bloco.
- Introdução em duas frases (a primeira em destaque); "Outras formas de contribuir" com Buy Me a Coffee e GitHub
  Sponsors lado a lado (ícone, nome, descrição, servidor de destino); rodapé "Obrigado pelo apoio! 73 de PT2VHF" +
  www.pt2vhf.com.
- 7 idiomas do site; tema claro, escuro e celular sem rolagem horizontal.
- Testes portados da referência (núcleo + interface em navegador real com chave descartável); lista de chaves
  confiáveis = exatamente a de produção e revogadas vazia; CI verde; documentação; PR em rascunho, sem publicar.
- Pendências a relatar: origem da imagem da marca Pix não conferida contra o arquivo do Banco Central (issue 249 do
  Mesh Analyzer); necessidade de licença da marca para quem só recebe doações não confirmada em fonte oficial.
- **Implementado (03/12/2026):** mesma branch e mesmo PR rascunho (#68). Núcleo: a situação devolve a chave Pix só
  depois da validação; gerador de BR Code/QR e biblioteca qrcode-generator removidos. Página: desenho da v0.7.1, marca
  Pix em `assets/img/pix-marca.png` (bytes iguais aos da referência). Testes: `scripts/test_support_pix.cjs`,
  `scripts/test_support_core.cjs`, `scripts/test_support_ui.cjs` (portado de `scripts/test_ui_v0700.cjs` da v0.7.1).
  **Não publicado:** merge na `main` só com pedido explícito.
- **Pendência que só o Alex pode fazer:** depois da publicação, copiar a chave Pix pela página, colar no aplicativo do
  banco e conferir o nome do beneficiário antes de confirmar.

### PUBLICADO (03/12/2026) — PT2VHF Support no site: página "Apoie o projeto" (/support)

- **Pedido do Alex:** levar ao site a tela "Apoie o projeto" (Pix, Buy Me a Coffee, GitHub Sponsors), portando o módulo do
  PT2VHF Mesh Analyzer v0.7.0 (`mesh_analyzer/support/`, tag `v0.7.0`) para a tecnologia do site (HTML + JavaScript no
  navegador), com o mesmo contrato, a mesma configuração (`/api/support.json` + `.sig`) e a mesma chave pública
  (`key_id` `c166fd0e203c8a4c`). Sem chave nova, configuração nova, endereço novo ou formato novo.
- **Branch:** `feature/pt2vhf-support-site`. Entrega em PR rascunho, **sem merge e sem deploy** até pedido explícito.
- **Critérios de aceite:**
  1. Botão "♥ Apoie o projeto" visível no cabeçalho de todas as páginas e cartão na página Sobre; página `/support`.
  2. Nada é consultado até a pessoa abrir `/support`; a consulta roda em segundo plano e nenhuma outra função do site
     depende dela.
  3. Download de `support.json` (até 16 KiB) e `support.json.sig` (até 1 KiB) só por HTTPS de `www.pt2vhf.com`, 8 s de
     tempo limite, sem seguir redirecionamento, sem cookies e sem identificador.
  4. Assinatura Ed25519 conferida pela Web Crypto API do navegador sobre os bytes recebidos, antes de ler o JSON;
     algoritmo fixo; chaves confiáveis = exatamente a chave de produção; revogadas = lista vazia (teste obrigatório).
  5. JSON estrito, esquema fechado, validade (`expires_at`, `issued_at` até 4 h à frente, até 366 dias) e versão
     (rollback e replay recusados), iguais à referência.
  6. Cache e estado no navegador gravados de forma atômica; falha de rede usa cache revalidado de até 24 h; falha de
     segurança desabilita, apaga o cache e bloqueia até nova validação; nova consulta após 1 h; recuo de 60 s até 1 h;
     sem chave embutida, nada de rede.
  7. Endereços por comparação exata (GitHub Sponsors, Buy Me a Coffee, site), conferidos de novo no clique, abertos em
     aba nova do navegador, com o nome do servidor ao lado.
  8. *(Substituído pelo item da v0.7.1 acima: a tela mostra só a chave Pix.)* Pix Copia e Cola e QR Code gerados no navegador, idênticos caractere por caractere à referência
     (`tests/test_support_pix.py`), valores em decimal exato, sugeridos, digitado de R$ 1,00 a R$ 10.000,00 e valor
     livre; aviso do beneficiário sempre visível; cópia a partir do código em memória; nada sai do aparelho.
  9. Textos nos 7 idiomas do site; dado recebido entra só como texto puro.
  10. Sem fallback sem assinatura, sem criptografia própria, sem coleta de dados nem estatística na página `/support`.
  11. Testes portados da referência (assinatura, JSON, esquema, validade, versão, cache, URLs, BR Code, logs) e teste
      de interface no Chromium; suíte inteira do site rodada; CI do PR verde.
  12. Documentação (`docs/support/`), README e backlog atualizados; relatório com o que não foi validado.
- **Implementado (03/12/2026):** branch `feature/pt2vhf-support-site`, PR rascunho #68. Critérios 1 a 12 atendidos
  com testes (`scripts/test_support_pix.cjs`, `scripts/test_support_core.cjs`, `scripts/test_support_ui.cjs`); a
  página foi aberta no Chromium com os bytes reais de `api/` e a chave de produção, mostrando Pix e Buy Me a Coffee.
  Detalhes e riscos: `docs/support/README.md`. **Não publicado:** merge na `main` só com pedido explícito.
- **Pendência:** substituída pela do item da v0.7.1 acima (colar a chave Pix no aplicativo do banco).

### FEITO (02/12/2026) — PT2VHF Support: configuração assinada publicada em /api/

- **Pedido do Alex:** preparar o site para a tela "Apoie o projeto" (Pix, Buy Me a Coffee, GitHub Sponsors), que será
  adotada pelo Mesh Analyzer (v0.7.0, branch `feature/pt2vhf-support`) e depois pelos outros programas.
- **Feito:** pasta `api/` com `.htaccess` (sem listagem, `application/json`, `no-cache`, `nosniff`, sem redirecionamento)
  e `.gitattributes` (`* -text`, para o Git não converter fim de linha de arquivo assinado); procedimento em
  `docs/support-api.md`.
- **Publicado (PR #64):** `api/support.json` e `api/support.json.sig`, versão 1, assinados pelo mantenedor com a chave de
  produção (`key_id` `c166fd0e203c8a4c`). Conferido no ar em 02/12/2026: 200 sem redirecionamento, cabeçalhos corretos,
  mesmos SHA-256 dos arquivos assinados e assinatura válida.
- **Mesh Analyzer v0.7.0 publicado em 02/12/2026** (traz a chave pública).
- **Mesh Analyzer v0.7.6 publicado em 06/12/2026:** seletor de idioma no cabeçalho, com bandeira e nome, e seis idiomas novos: alemão, francês, italiano, polonês, malaio e turco (issue 1 do Mesh Analyzer). Traduções feitas com IA, sem revisão de falante nativo. Não validado no aplicativo instalado.
- **Mesh Analyzer v0.7.5 publicado em 04/12/2026:** botão Apresentação (tela cheia) na barra do mapa (issue 256 do Mesh Analyzer); correção do erro "Token de segurança inválido" ao dar um apelido (issue 262); só a gravação de firmware adia a atualização automática (issue 261); botão Apoie o projeto visível no acesso pela rede, abrindo a página de apoio do site (issue 258). Nada disso foi validado no aplicativo instalado.
- **Mesh Analyzer v0.7.4 publicado em 04/12/2026:** o menu Ver do mapa separa Enlaces RF e Enlaces MQTT e a legenda mostra as duas linhas (issue 260 do Mesh Analyzer); a atualização automática no Windows instala assim que o rádio fica livre e o `update.log` registra cada busca por versão e cada etapa (issue 252 do Mesh Analyzer, que segue aberta: falta confirmar em uma atualização real e explicar a demora para perceber a versão nova).
- **Mesh Analyzer v0.7.3 publicado em 03/12/2026:** a tela de apoio mostra um cartão Pix com a marca, o QR Code e a chave (issue 254 do Mesh Analyzer). O QR Code é gerado pelo aplicativo a partir da configuração assinada, que não mudou. Falta ler o QR Code no aplicativo de um banco.
- **Mesh Analyzer v0.7.2 publicado em 03/12/2026:** no Windows, a atualização automática baixa e instala a versão nova assim que a encontra, sem clique em "Nova Versão" (issue 252 do Mesh Analyzer). Falta a validação no aplicativo instalado, na atualização para a versão seguinte.
- **Mesh Analyzer v0.7.1 publicado em 02/12/2026:** a tela de apoio passou a mostrar a marca Pix e a chave Pix com o botão de copiar; saíram os valores, o "Gerar Pix" e o QR Code. A configuração assinada não mudou.
- **Falta:** conferir a tela num programa instalado; levar o
  módulo aos outros programas; **renovar a configuração antes de 02/03/2027**, quando ela vence.

### PENDENTE (29/11/2026) — HEAD e Range pelos links /downloads/ dos pacotes em partes contam como download na Hostinger

- **Visto na publicação do CW Decoder 0.1.0-beta.4:** em `https://www.pt2vhf.com/downloads/cw-decoder/<exe>` (reescrito para o
  `download.php` pelo `.htaccess`), um `HEAD` e um `GET` com `Range: bytes=10-19` aumentaram o contador `cw/win-setup-x64`
  em +1 cada. O mesmo `Range` direto em `download.php?product=cw&file=...` **não** contou (+0), e o teste local
  `scripts/test_cw_download.php` (PHP embutido, sem LiteSpeed) também dá +0 para HEAD/Range. Indica que o LiteSpeed da
  Hostinger entrega o pedido reescrito ao PHP como GET completo e aplica o Range depois.
- **Impacto:** retomadas de download e gerenciadores de download inflam o contador. O OTA do app (um único GET) conta
  certo. Provavelmente vale também para Prop/Sat/SDR/QSL (mesma regra), não verificado para não alterar os contadores deles.
- **Contador do CW:** os primeiros 6 downloads registrados em 29/11/2026 são da verificação da publicação (1 GET completo,
  HEADs e Ranges); não foram zerados.


## Concluídos

### RESOLVIDO (29/11/2026) — PT2VHF CW Decoder 0.1.0-beta.4 no site (Windows)

- Produto `cw` em `update.php`/`download.php`/`prop_parts.php`/`installs_lib.php`, rota `/cw` (`cw.html`), menu e sitemap.
- Instalador em 3 partes < 100 MiB em `downloads/cw-decoder/`; `updates.json` com 121544221 bytes e SHA-256
  `25fcc4c07433c815315668424cba4488475bedc312293bf4415f3762df510efc` (Actions run 46278144514, app commit e31dbf2).
- Verificado no ar: `/cw` 200, `update.php?product=cw&platform=windows-x64&kind=installer` available, download real com
  SHA-256 igual, partes avulsas 403. Teste `scripts/test_cw_download.php` no workflow PHP lint.

### RESOLVIDO (26/11/2026) — Contadores de usuários do Sonde Finder e política própria

- **Pedido do Alex:** usuários totais e dos últimos 2 dias na página /sonde.
- **Feito:** `sonde_installs_lib.php` / `sonde_activity.php` / `sonde_stats.php` no mesmo esquema do Speed Alert
  (só HMAC do identificador aleatório da instalação, segredo e dados em `pt2vhf-private-data`, retenção de 400
  dias, no máximo 1 atualização/hora por instalação). Seção "Usuários" no /sonde com `totalUnique` e `active48`,
  em 7 idiomas. Política de privacidade própria em `/privacidade-sonde` (pt + en), usada na Play Console.

### RESOLVIDO (01/01/2027) — /sdr: novidades do SDR Tool para Android 0.12.1-alpha

- **Feito:** a lista de `#testadores` passou para a 0.12.1-alpha, com a correção do SSTV RX, nos 14 idiomas.

### RESOLVIDO (25/12/2026) — /sdr: novidades do SDR Tool para Android 0.12.0-alpha

- **Feito:** a lista de `#testadores` passou para a 0.12.0-alpha, com o replay IQ completo, nos 14 idiomas.

### RESOLVIDO (25/12/2026) — /sdr: novidades do SDR Tool para Android 0.11.0-alpha

- **Feito:** a lista de `#testadores` passou para a 0.11.0-alpha, com o modo AUTO, nos 14 idiomas.

### RESOLVIDO (25/12/2026) — /sdr: novidades do SDR Tool para Android 0.10.0-alpha

- **Regra do Alex:** cada versão nova do app Android atualiza também as novidades do site.
- **Feito:** a lista de `#testadores` passou para a 0.10.0-alpha, com a data da versão, nos 14 idiomas. Inclui o scanner da 0.9.0, que não chegou ao Google Play.

### RESOLVIDO (24/12/2026) — /sdr: novidades do SDR Tool para Android 0.8.0-alpha

- **Regra do Alex:** cada versão nova do app Android atualiza também as novidades do site.
- **Feito:** a lista de `#testadores` passou para a 0.8.0-alpha, nos 14 idiomas.

### RESOLVIDO (22/12/2026) — /sdr: novidades do SDR Tool para Android 0.7.0-alpha

- **Pedido do Alex (22/12/2026):** "atualize o site", junto com cada versão nova do app Android.
- **Feito:** a lista de novidades de `#testadores` passou para a 0.7.0-alpha, nos 14 idiomas, com a versão já ativa no
  teste fechado do Google Play. A frase `newsWhen` foi removida.

### RESOLVIDO (22/12/2026) — /sdr: novidades do SDR Tool para Android 0.6.2-alpha

- **Pedido do Alex (22/12/2026):** "atualize o site", junto com a versão nova do app Android.
- **Feito:** em `#testadores`, lista de novidades da 0.6.2-alpha e uso do microfone sem dongle, nos 14 idiomas
  (`sdr-android-i18n.js`). O texto diz que a versão chega pelo Google Play assim que for liberada; tirar essa frase
  (`newsWhen`) quando ela estiver ativa no teste fechado.

### RESOLVIDO (28/12/2026) — /sdr: testador e download no Play, como no /sat

- **Pedido do Alex (28/12/2026):** "coloque na página o formulário para ser testador e baixar no play, como fizemos no
  sat."
- **Feito:** barra de seções logo abaixo do topo (Computador, Downloads, Android: seja testador), Passo 1 (formulário,
  já existente) e Passo 2 (entrar no teste e instalar) com botão para o teste no Google Play, nos 14 idiomas
  (`sdr-android-i18n.js`). O botão só funciona para quem já está na lista de testadores; a página avisa isso.

### RESOLVIDO (22/12/2026) — /sdr: inscrição de testadores do SDR Tool para Android

- **Pedido do Alex (22/12/2026):** "crie o formulário de cadastro no site" e "quero que você adicione manualmente a cada
  inscrição e responda com as instruções de ser testador e baixar pelo play".
- **Feito:** seção `#testadores` em `sdr.html`, nos 14 idiomas (`sdr-android-i18n.js`), com `testers.php`
  `product=sdr-android` (lista `testers-sdr-android.csv`, aviso `[Testador · SDR Tool for Android]`). O inscrito não
  recebe e-mail automático: as instruções seguem pelo Gmail depois da inclusão na lista da Play Console.

### RESOLVIDO (26/11/2026) — Página /sonde e inscrição de testadores do Sonde Finder

- **Pedido do Alex:** página do PT2VHF Sonde Finder com o mesmo formulário de testadores do APRS Android, enviando
  só o e-mail.
- **Feito:** `sonde.html` (rota `/sonde`) no layout do `/speed`: apresentação, recursos com a bússola ilustrativa,
  crédito do SondeHub/OpenStreetMap/OpenFreeMap e a seção do Google Play com o formulário (só e-mail). Textos em 7
  idiomas (`page-i18n.js` + chaves `data-gp-i18n`). `testers.php` com `product=sonde` (lista
  `testers-sonde.csv`, aviso ao Alex `[Testador · Sonde Finder]`); como o app ainda não está na Play Console, o
  inscrito recebe só a confirmação de recebimento (`'instructions' => false`); as instruções do Play seguem quando o
  e-mail for incluído no teste. `testers_export.php?app=sonde`. Sonde Finder no menu Projetos e no `sitemap.xml`.
- **Sem APK no site** (pedido do Alex, 26/11/2026): o Sonde Finder é distribuído só pelo Google Play, como o
  Speed Alert; a página não oferece download. `update.php`/`download.php`/`installs_lib.php` já reconhecem o
  produto `sonde` (sem entrada no `updates.json`), para a futura contagem de usuários pela verificação de versão.
- **Pendente do lado do Google Play:** criar o app `com.pt2vhf.sondefinder` na Play Console, configurar o teste
  fechado e subir o primeiro AAB assinado; depois trocar `'instructions' => false` para mandar as instruções na
  inscrição. Galeria com as telas do mapa e da bússola (capturas da v1.7.0) adicionada em seguida.

### RESOLVIDO (24/11/2026) — Página /speed no layout do site, sem APK, sem iOS e sem GitHub

- **Pedido do Alex:** no /speed, tirar o conteúdo de iOS (avisar "em breve"), tirar o download do APK, usar o formulário
  de testadores como no APRS Android, menu superior e layout como nas outras páginas; tirar menções ao GitHub do site.
- **Feito:** `speed.html` refeito com o cabeçalho, menu, seletor de idioma e rodapé do site: apresentação, recursos
  (velocímetro ilustrativo e crédito do OpenStreetMap), seção do Google Play com o formulário de testadores, iPhone "em
  breve" e instalações por país. Textos em 7 idiomas por `page-i18n.js` (retraduz ao trocar o idioma) e
  `android-play-i18n.js` (que agora mantém o pacote de cada app no selo). `/speed-ios` removida, com redirecionamento
  301 para `/speed#ios`. Speed Alert no menu Projetos de todas as páginas. Changelog do Prop Tool sem GitHub.
  `scripts/publish_speed_site.py` e `scripts/sync_speed_stable_release.py` só atualizam o `updates.json` (OTA de
  quem já tem o APK), sem procurar o botão de download.

### RESOLVIDO (24/11/2026) — Inscrição de testadores do Speed Alert, igual à do APRS Android

- **Pedido do Alex:** quem quiser testar o Speed Alert (`com.pt2vhf.speedalert`, já em teste fechado no Google Play)
  se inscreve pelo site, como no APRS Android; o Alex acompanha por e-mail.
- **Feito:** `testers.php` atende os dois apps (`product=aprs-android|speed`, lista própria `testers-<app>.csv`);
  cada inscrição manda ao Alex um e-mail `[Testador · Speed Alert] email — INDICATIVO` (ou `· APRS Client`) e ao
  inscrito as instruções com os links do Play do app certo. Seção "Quero testar no Google Play" no `/speed`, nos 7
  idiomas (`page-i18n.js`). `testers_export.php?app=speed` lista os pendentes de cada app.
- **Limite:** o Google não permite incluir e-mails avulsos na lista de testadores por API; a inclusão na Play Console
  continua manual ou por uma tarefa agendada do Claude Desktop com o Claude no Chrome, no computador do Alex.

### RESOLVIDO (24/11/2026) — Campo de produto no formulário de contato e e-mail mais enxuto

- **Pedido do Alex:** escolher o produto do comentário: Cliente APRS para PC, Cliente APRS para Android/iOS, Prop Tool,
  SDR Tool, QSL Manager, Mesh Analyzer e Outros. No e-mail, tirar "Idioma da página", "Data (UTC)" e o rótulo "Mensagem".
- **Feito:** lista obrigatória ao lado do indicativo, traduzida nos 7 idiomas; o servidor só aceita os valores da lista
  (`PT2VHF_CONTACT_PRODUCTS`) e põe o produto no assunto (`[Site PT2VHF · Prop Tool] Assunto — PY2XYZ`) e no corpo.
  O corpo agora traz nome, e-mail, indicativo, produto e assunto, seguidos do texto do visitante.

### RESOLVIDO (24/11/2026) — Campo opcional de indicativo no formulário de contato

- **Pedido do Alex:** campo "Indicativo de radioamador", opcional, no formulário de `/contato`.
- **Feito:** campo ao lado do assunto (abaixo dele no celular), em maiúsculas, traduzido nos 7 idiomas (`formCallsign`).
  O `enviar-contato.php` valida só quando informado (letras, números, `/` e SSID opcional, com ao menos um número,
  até 20 caracteres) e põe o indicativo no assunto (`[Site PT2VHF] Assunto — PY2XYZ`) e no corpo do e-mail.
  Teste em `scripts/test_contact.php`.

### RESOLVIDO (24/11/2026) — Formulário de contato: a Hostinger não envia e-mail pelo PHP

- **Relato:** depois da publicação do formulário em `/contato`, o envio real falhou para o Alex e para o teste
  automático. Diagnóstico em produção: `mail()` do PHP retorna falha com e sem remetente de envelope (`-f`), resposta
  `{"status":"erro","stage":"mail-failed"}` às 01:22 UTC. Nenhum e-mail do site (nem os avisos do `testers.php`)
  aparece no Gmail do Alex nos últimos 30 dias, então o `mail()` provavelmente nunca funcionou nesta hospedagem.
- **Contorno no ar:** a mensagem fica guardada em `../pt2vhf-private-data/contact-messages.jsonl` (fora do site) e o
  visitante vê "Mensagem recebida"; o `/stats` mostra só a quantidade guardada. Falha de servidor tem texto próprio.
- **Escolha do Alex (24/11/2026): SMTP autenticado pela caixa alex@pt2vhf.com** (smtp.hostinger.com, 465, SSL/TLS),
  remetente sempre `alex@pt2vhf.com`, destino `alexpmr@gmail.com`, Reply-To = e-mail do visitante.
- **Feito:** `mail_lib.php` lê `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`,
  `SMTP_FROM_NAME` e `CONTACT_RECIPIENT` das variáveis de ambiente ou, na falta delas (hospedagem compartilhada),
  de `../pt2vhf-private-data/smtp.env` (fora do site; modelo sem senha em `.env.example`; `.gitignore` e `.htaccess`
  protegem). `enviar-contato.php` valida os 4 campos obrigatórios com tamanho máximo, remove HTML/scripts, tem
  armadilha anti-robô, recusa envio em menos de 3 s, limita por IP sem gravar IP e registra falhas só no log do
  servidor. O formulário envia sem recarregar, limpa só após envio confirmado e mantém os campos em caso de erro.
  Testes: `scripts/test_contact.php` e `scripts/test_mail_lib.php`.
- **Verificado em produção (24/11/2026):** o Alex criou o `smtp.env`; o `/stats` reconheceu smtp.hostinger.com:465 (SSL)
  e o teste chegou ao Gmail com remetente alex@pt2vhf.com, junto com 2 mensagens guardadas. A terceira foi recusada por
  logins SMTP seguidos; o reenvio passou a esperar 2 s entre os envios (commits `08735cb` e `1b7d224`).
- **Troca a pedido do Alex (24/11/2026):** o `smtp.env` passou a usar o SMTP do Gmail (smtp.gmail.com:465, conta
  alexpmr@gmail.com com senha de app), para as notificações chegarem como "Site PT2VHF" <alexpmr@gmail.com>.
  Teste do `/stats` conferido na caixa de entrada. Nenhuma mudança de código; a caixa alex@pt2vhf.com deixou de ser
  usada pelo site.

### RESOLVIDO (24/11/2026) — Site no idioma do navegador e todas as páginas nos 7 idiomas

- **Pedido do Alex:** o site deve abrir sempre no idioma do sistema/navegador do visitante, e todas as páginas devem ter
  tradução nos 7 idiomas (pt, en, es, fr, de, it, zh). Os aplicativos não foram alterados.
- **Idioma:** `main.js` e `page-i18n.js` usam o primeiro idioma da lista do navegador que o site tem (sem nenhum,
  inglês). O seletor muda o idioma só na aba (sessionStorage); `?lang` e a escolha antiga salva não prendem mais o idioma.
- **Traduções novas:** QSL Manager em fr/de/it/zh (textos, legendas e changelog), requisitos do Prop Tool, equipamentos
  do APRS Android, observações e rótulos dos arquivos do `updates.json` (`fileText` nos arquivos de idioma, com `{v}`
  no lugar da versão), faixas de tópicos das páginas de produto (`staticText`), `/privacidade` completa em 7 idiomas
  (um bloco por idioma) e `/speed`, `/speed-ios` e `/404` via `assets/js/page-i18n.js`, sem mudar a marcação que os
  scripts de publicação do Speed reescrevem.
- **Ao publicar versão nova:** observação nova de arquivo no `updates.json` precisa da tradução em `fileText` dos
  6 idiomas; sem ela, aparece em português.

### RESOLVIDO (24/11/2026) — Formulário de contato por e-mail em /contato

- **Origem:** a IA da Hostinger criou o formulário (commits `c8eb0e9` e `93604b7`), mas o `contato.html` dela
  trocava a página inteira: sumiam o menu de projetos, o seletor de 7 idiomas, o WhatsApp, a lista "Ao relatar um
  problema" e a contagem do `/stats`. O `enviar-contato.php` não tinha limite de envios e mandava o assunto sem
  codificação UTF-8.
- **Feito (escolha do Alex):** página anterior restaurada, com o formulário "Ou escreva por aqui" entre os canais e a
  lista de ajuda, no visual do site e traduzido nos 7 idiomas (`contact-data.js`). `enviar-contato.php` no padrão do
  `testers.php`: assunto e nome em UTF-8, envelope `nao-responda@pt2vhf.com`, Reply-To de quem escreveu, armadilha
  anti-robô, limite de 5 mensagens por IP e 60 por dia (HMAC com chave diária, sem gravar IP), nada mais é gravado.
  Respostas: `/contato?contato=ok|erro|limite#formulario`.
- Testes: `scripts/test_contact.php` (sendmail falso) e `scripts/test_site_navigation.cjs` (expressão das rotas
  atualizada para a rota `privacidade`).

### RESOLVIDO (23/11/2026) — Página de estatísticas de visitas em /stats

- **Pedido do Alex:** página www.pt2vhf.com/stats com estatísticas de quem visita o site, só para ele, sem link no
  site e, a pedido, sem senha.
- **Coleta:** `assets/js/visit.js` em todas as páginas envia um beacon para `visit.php` com o caminho, o domínio de
  origem externo, o idioma e o fuso do navegador. Sem cookies e sem serviços de terceiros. Visitante único por dia =
  HMAC de (IP + User-Agent) com chave do dia, descartada na virada (mesmo esquema do `installs_lib.php`); IP e
  User-Agent não são gravados, só as categorias. Robôs, navegadores automatizados, origens externas e o cookie
  `pt2vhf_nostats=1` (botão "Não contar este navegador" no painel) não contam.
- **Dados:** `../pt2vhf-private-data/visits-AAAA-MM.json` (totais diários) e `visits-state.json` (chave do dia).
- **Painel `stats.php` (`/stats`):** períodos de hoje a 1 ano; visitantes, páginas vistas, gráfico diário, páginas,
  entrada, origem, país, fuso, idioma, dispositivo, navegador, sistema e
  horário (Brasília); downloads acumulados e instalações ativas. `noindex`, fora do sitemap e do robots.
- Política de privacidade com o aviso das estatísticas do site. Teste em `scripts/test_visits.php`.
- **País (pedido do Alex, 23/11/2026):** estimado pelo IP na hora da visita com a base local DB-IP Lite (CC BY 4.0),
  em `geo/country-ipv4.bin` e `geo/country-ipv6.bin` (busca binária em `pt2vhf_geo_country`, bloqueados por
  `.htaccess`). O IP continua sem ser gravado nem enviado a terceiros. Atualizar a base: `npm pack
  @ip-location-db/dbip-country` e `scripts/build_country_db.py` (versão em `geo/VERSION`). O painel mostra bandeira
  e nome em português, com o link "IP Geolocation by DB-IP" exigido pela licença.

### RESOLVIDO (APRS Client v2.0.2, 14/11/2026) — Contagem aproximada de instalações ativas

- **Verificado em produção (23/11/2026):** `installs.php?product=aprs` responde HTTP 200.

- **Pedido do Alex (aprovado em 13/11/2026):** contar as instalações ativas, inclusive versões antigas que não mandam
  indicativo, sem guardar IP nem indicativo.
- **Entregue:** `installs_lib.php`, chamado pelo `update.php` em toda consulta de todos os produtos. Cada consulta vira
  um hash HMAC de (IP + User-Agent) com chave aleatória do dia; chave e hashes somem na virada do dia UTC e fica só o
  total diário (400 dias), em `../pt2vhf-private-data/installs.json`. A resposta do `update.php` não muda.
  Resumo público em `installs.php?product=<produto>` (hoje, média dos 7 dias completos, maior dia, 30 dias); a
  seção de estações de `/aprs`, `/android` e `/sat` mostra "Cerca de N instalações ativas por dia". É aproximado:
  instalações atrás do mesmo IP contam como uma. Teste em `scripts/test_installs.php`.
- **APRS Client v2.0.2 só Windows:** `scripts/publish_aprs_release.py --only windows` publica os binários Windows da
  versão nova e mantém Linux/macOS da 2.0.1 no manifesto (campo `version` por arquivo). No Linux/macOS o app vê a
  2.0.2 anunciada sem pacote compatível e não oferece atualização.

### RESOLVIDO (APRS Client v2.0.0, 13/11/2026) — Estações do APRS Client e comparação de recursos em /aprs

- **Verificado em produção (23/11/2026):** `stations.php?product=aprs` responde HTTP 200.

- **Estações por país:** produto `aprs` no registro (`stations_lib.php`), seção no fim de `/aprs` igual à de `/android`
  (ranking com bandeira e indicativos de cada país). Substitui o PR #25, que tinha conflito com o registro do Android.
  O app envia `update.php?product=aprs&call=...` a partir da v2.0.0. Teste em `scripts/test_stations.php`.
- **Comparação de recursos (backlog 12/11/2026):** WinAPRS × APRS World × PT2VHF APRS Client, no mesmo formato da
  tabela do Android (`assets/js/compare-data-aprs.js`). Valores sem fonte ficam como "Não confirmado".
- **Changelog corrigido:** as notas 1.15.2–1.15.9 do APRS Client tinham entrado nos blocos do QSL (pt/en/es) e do Sat
  (fr/de/it/zh) em `changelog-data.js`; voltaram para o APRS, com a 2.0.0 no topo.

### RESOLVIDO (verificado em 23/11/2026) — Estações que usam o APRS Client for Android (indicativos por país) (13/11/2026)

- **Verificado em produção (23/11/2026):** `stations.php?product=aprs-android` responde HTTP 200 (85 estações) e a seção de estações aparece em `/android`.

- **Pedido do Alex:** o mesmo registro do SAT Tool para o app Android (produto `aprs-android`, item #84 do
  PT2VHF-APRS-Android): ranking de países e indicativos de cada país no fim da página `/aprs-android`, com bandeira em
  imagem no lugar da sigla, em todos os idiomas.
- **Contrato com o app:** `update.php?product=aprs-android&call=PY2XYZ`, só o indicativo (sem SSID, posição ou
  locator); resposta do `update.php` idêntica com ou sem `call`.
- **Feito no PR:** `aprs-android` em `PT2VHF_STATION_PRODUCTS` (mesmo arquivo, mesmas regras: DXCC, sem IP, 10 novos por
  IP por dia somando os produtos, registro permanente), seção em `android.html`, cache busting e teste em
  `scripts/test_stations.php`. Publicar só com aprovação do Alex.

### RESOLVIDO (verificado em 23/11/2026) — Estações que usam o SAT Tool (indicativos por país) (13/11/2026)

- **Verificado em produção (23/11/2026):** `stations.php?product=sat` responde HTTP 200 (3 estações) e a seção aparece em `/sat`.

- **Pedido do Alex:** ao consultar versão nova, o app envia o indicativo da estação; o site mostra, no fim da
  página `/sat`, um ranking de países e a lista de indicativos de cada país (estilo APRS World).
- **Contrato com o app (v1.8.0, PR #34 do PT2VHF-Sat-Tool):** `update.php?product=sat&call=PY2XYZ`, só o
  indicativo, URL-encoded. A resposta do `update.php` não muda; falha no registro é silenciosa.
- **Implementado no PR:** `stations_lib.php` (validação, país por prefixo DXCC, uma gravação por indicativo
  por dia, sem guardar IP, limite de 10 indicativos novos por IP/dia e 300/dia no total), `stations.php`
  (resumo público; registros permanentes, sem expiração, a pedido do Alex), `stations_prefixes.php` gerado por `scripts/build_station_prefixes.py`
  a partir do dxcc.json (k0swe/dxcc-json, Apache-2.0), seção "Estações usando o SAT Tool" em `sat.html`
  e teste `scripts/test_stations.php`. Dados em `../pt2vhf-private-data/stations.json`.
- **Depois do merge:** verificar em produção `stations.php?product=sat` (HTTP 200) e a seção na página `/sat`;
  ela só aparece quando o endpoint responde e lista estações a partir da 1.8.0 do app.

### RESOLVIDO (verificado em 23/11/2026) — Banner PT2VHF em inglês (10/11/2026)

- **Verificado em produção (23/11/2026):** a home referencia `pt2vhf-hero-banner-en.svg` e a imagem responde HTTP 200.

- **Solicitação:** retirar o carro e a pessoa, reduzir a altura do banner e retirar a assinatura "por Alex, PT2VHF"; usar títulos em inglês.
- **Código pronto na branch `main`:** novo `assets/img/pt2vhf-hero-banner-en.svg` (2000 × 520), página `index.html` apontando para a arte, e teste do site atualizado.
- **Commits:** `0d4a76214c9b62ed1cf136ffc7577998914f8b69` (arte), `0bf2b74904706f805ddaebd2e3bbf9b9db12e387` (index), `6633f05b93621e38aeac86071a859081d3426651` (teste).
- **Verificação em produção:** após os commits, `https://www.pt2vhf.com/` ainda referenciava `pt2vhf-hero-banner.webp`; a nova URL `/assets/img/pt2vhf-hero-banner-en.svg` retornava HTTP 404. Confirmado novamente com parâmetros de cache-busting. **Não considerar publicado em produção.**
- **Próxima ação:** conferir o status de Auto-deployment, o commit atual e o log de deploy em **Hostinger hPanel → Sites → pt2vhf.com → Avançado → Git**; se necessário, clicar **Redeploy** da `main`. Depois validar a imagem no navegador desktop e celular, sem cache, e a URL direta com HTTP 200.

### RESOLVIDO (verificado em 23/11/2026) — APRS Android v0.1.10 Beta QA (08/11/2026)

- **Verificado em produção (23/11/2026):** superado. O site público anuncia o APRS Android 1.4 (18/11/2026) em `updates.json` e `update.php?product=aprs-android`.

- **Repositório do site atualizado:** commit `84efc53bc992fdda8341fcca331408e50cfc2201` e ajustes posteriores.
- APK Android assinado, 7.992.699 bytes, SHA-256 `0a656898f98b354ff460c962089ccabb46ab63e76d15c78adaa9f6f905b8ac07`;
  armazenado em 12 segmentos Git, reconstruídos no `download.php` pelo suporte `prop_parts.php`.
  `counterKey=android-apk` preservado; `.htaccess` impede acessar segmentos diretamente.
- `updates.json` da branch `main` anuncia **0.1.10 QA beta**, com link oficial, tamanho e SHA-256;
  página Android, catálogo e changelog de cinco versões ajustados.
- **Bloqueio observado:** o workflow do repositório `PT2VHF-Site` falhou **antes de iniciar o runner**
  nas execuções `42541710070` e `42541891213` (assim como runs anteriores do site);
  importação via GitHub App foi usada como alternativa e o commit do site foi concluído.
- **Verificação pública após o push:** `https://www.pt2vhf.com/updates.json` e
  `update.php?product=aprs-android` ainda retornaram **0.1.9**, a página não exibiu o aviso de QA.
  A implantação **na Hostinger não está confirmada**.
- **Próxima ação:** no hPanel Hostinger, implantar a branch `main` do repositório
  `alexpmr/PT2VHF-Site` e validar: a página `/aprs-android`, `updates.json`, `update.php`,
  HEAD do APK (`Content-Length: 7992699`) e checksum SHA-256 de um download real.
  Não declarar entrega pública sem esta verificação.
- O APK é **QA beta**, não homologado por RF/APRS-IS; backlog funcional continua aberto.

### RESOLVIDO (verificado em 23/11/2026) — Site não atualizou depois da publicação do QSL Analyzer 0.1.0 (29/10/2026)

- **Verificado em produção (23/11/2026):** `/qsl` responde HTTP 200 (PT2VHF QSL Manager) e `update.php?product=qsl` anuncia a 0.6.0; a implantação da Hostinger está funcionando.

- **Relato:** depois dos pushes de 29/10/2026 (commits `1008fc4` a `39002a1`), a página `/qsl` e o
  `update.php?product=qsl` não aparecem em www.pt2vhf.com.
- **Hipótese:** a implantação Git da Hostinger falhou ou não foi disparada; esses pushes acrescentaram
  ~780 MB de pacotes (repositório com ~2,1 GB), o que pode estourar tempo ou espaço da hospedagem.
- **Conferir no hPanel:** Sites → pt2vhf.com → Avançado → GIT → log da última implantação; clicar em
  Implantar. Se o erro for de tamanho, publicar menos pacotes por versão (ex.: sem portátil Windows e
  sem .tar.gz Linux) ou mover os binários grandes para fora do histórico do Git.

### RESOLVIDO (07/11/2026) — PT2VHF SDR Tool 0.5.0 no ar e funcionando

- Publicado na `main` (commits `43da66d`…`6075010`) a partir da Release `v0.5.0` (run 42397078694, SHA-256
  conferidos). A verificação automática pelo GitHub Actions recebeu HTTP 429 da Hostinger (run 42398177173); o
  mantenedor confirmou em 07/11/2026 que a versão ficou boa e está funcionando.
- Supera a pendência da 0.4.1 (que não abria o RTL-SDR): a 0.5.0 traz a correção.

### RESOLVIDO (07/11/2026) — PT2VHF SDR Tool 0.4.0 no ar

- Verificado no endereço público pelo workflow `verify-site` do `alexpmr/PT2VHF-SDR-Tool` (run 42387645413):
  `update.php?product=sdr` anuncia a 0.4.0 com instalador e portátil, `/sdr` e `updates.json` atualizados, e os dois
  `.exe` baixados de www.pt2vhf.com conferem tamanho e SHA-256 (download com Range, sem inflar os contadores).
- A tentativa anterior também mostrou a 0.3.0 no ar antes da implantação da 0.4.0 (publicação da 0.3.0 confirmada).

### RESOLVIDO (29/10/2026) — PT2VHF QSL Manager 0.4.0 no site (Windows)

- Novo nome PT2VHF QSL Manager (antes QSL Analyzer) no menu de projetos, página `/qsl` (mesma URL), catálogo e
  textos em 7 idiomas; produto `qsl` mantido no `updates.json`, `update.php` e contadores (histórico preservado).
- Pacotes 0.4.0 com o nome de arquivo anterior, para o OTA da 0.3.0 instalar a versão nova.
- `scripts/test_qsl_download.php` confere no catálogo real que todo arquivo do `qsl` tem `counterKey` aceito,
  URL oficial e partes publicadas, e que downloads pelo site e pelo OTA (nomes antigo e novo) contam uma vez.

### RESOLVIDO (29/10/2026) — QSL Analyzer 0.3.0 no site (Windows); screenshots e changelog no fim da página

- `updates.json` com a 0.3.0 (instalador e portátil Windows); atualização automática (OTA) no app.
- Página `/qsl`: textos revisados, galeria de screenshots e changelog (0.1.0 a 0.3.0) no fim da página,
  depois dos downloads.

### RESOLVIDO (29/10/2026) — QSL Analyzer 0.2.0 no site (Windows) e screenshots reais

- `updates.json` com a 0.2.0 (instalador e portátil Windows); pacotes 0.1.0 de Linux/macOS removidos
  enquanto essas plataformas não são geradas (uma versão por produto no catálogo).
- Galeria da página `/qsl` com as 10 capturas enviadas pelo mantenedor (log real), legendas em pt/en/es.
- `scripts/sync_qsl_release.py --platforms windows` publica só as plataformas geradas.

### RESOLVIDO (29/10/2026) — Publicar o PT2VHF QSL Analyzer com versões para Windows, Linux e macOS

- Página `/qsl`, menu de projetos em todas as páginas, catálogo da home ("Seis projetos"), sitemap,
  textos em 7 idiomas (pt, en, es; fr/de/it/zh com o texto em inglês) e galeria com capturas reais.
- `downloads/qsl-analyzer/`: os 7 pacotes (instalador e portátil Windows, AppImage, .deb, .tar.gz e .dmg
  arm64/x64) ficam em partes < 100 MiB e o `download.php` remonta cada arquivo com HTTP 200 e Range;
  todo download conta uma vez (site e OTA), HEAD/Range não contam, partes avulsas não são servidas.
- `update.php?product=qsl` anuncia a versão por plataforma; o app mostra o aviso do site oficial a cada
  abertura e, em seguida, o aviso de versão nova.
- `scripts/sync_qsl_release.py` publica uma release (SHA-256 conferido); `scripts/test_qsl_download.php`
  cobre contagem, remontagem e `update.php`.

### RESOLVIDO (29/10/2026) — Contadores: todo download conta — manual e OTA, em todos os projetos

- **Relato (backlog):** parece que os contadores do site não sobem quando a atualização é feita
  internamente (OTA). Regra do mantenedor: atualização OTA conta **uma única vez por download**.
- **Conferir produto a produto** (como cada atualizador baixa e o que o `download.php` faz):
  - **APRS:** o arquivo baixado com User-Agent `PT2VHF-APRS-Client*` é entregue **sem contar**; a contagem
    depende do `POST action=count` que o cliente envia depois de validar o SHA-256 (`updater.py`). Se o
    POST falha, não é enviado em alguma plataforma (Win7 Legacy, Linux, macOS) ou vai com categoria fora de
    `$allowed`, a atualização some do contador. Ver também se versões antigas do cliente enviam o POST.
  - **Mesh / Sat / Prog:** o `POST` de contagem é ignorado (HTTP 204) e a contagem depende do GET do arquivo
    passar pelo `download.php` (rewrite no `.htaccess`). Confirmar que o atualizador usa a URL do
    `updates.json` sem cair num redirecionamento/caminho que escape do rewrite.
  - **Prog Tool:** **não há rewrite** de `downloads/prog-tool/` para o `download.php` no `.htaccess` e os
    arquivos do `updates.json` não têm `counterKey` — o OTA do Prog (e talvez o download direto) não conta.
  - **Prop / Sat:** rewrite do `.exe` remontado pelas partes; conferir que o OTA baixa esse `.exe` (e não
    as partes ou `parts.json`, que não contam).
- **Decisão do mantenedor (29/10/2026): tudo conta como download, em todos os projetos** (APRS, Mesh,
  Prop, Prog, Sat e os que vierem): download **manual** pelo site e atualização **por dentro da aplicação**
  (OTA), em todas as plataformas e tipos de pacote (instalador, portátil, AppImage, .deb, .tar.gz, .dmg,
  Win7 Legacy). Cada download conta **uma vez** — sem somar duas vezes o GET e o POST do mesmo download, e
  sem contar HEAD/Range/retomadas. Todos os arquivos de `downloads/<pasta>/` passam pelo `download.php` e
  todos os itens do `updates.json` têm `counterKey`; nenhum produto fica de fora (hoje o Prog Tool fica).
  Mesma regra vale para versões antigas dos apps já instaladas.
- **Teste:** para cada produto, simular o download do atualizador (mesmo User-Agent e fluxo do app) contra
  `php -S` e verificar +1 exatamente uma vez; ampliar `scripts/test_download_counter.php` para todos os
  produtos e plataformas. Registrar no log do servidor (sem dados pessoais) produto/categoria/origem OTA.
- **Resolvido:** `download.php` conta todo download no GET do arquivo, inclusive o do atualizador do APRS
  (antes só o POST posterior contava e, se falhasse, a atualização sumia do contador); o POST de contagem
  das versões antigas é ignorado (204) para não contar duas vezes; retomadas (Range) e HEAD não contam;
  categorias `win7-*` aceitas; `ota` no `mode=stats` mostra quantos downloads vieram dos atualizadores.
  Prog Tool já passava pelo `download.php` (rewrite existente) — a observação acima estava errada.


- **Sat Tool — captura de tela real na página `/sat`** (registrado e concluído em 28/10/2026)
  - Imagem: `docs/backlog/sat-operacao-v1.3.15.png` (aba Operação da v1.3.15, recortada).
  - Publicar em `assets/screenshots/sat/` (WebP + original), adicionar em `PT2VHF_GALLERIES.sat`
    (`assets/js/gallery.js`) como `type:"screenshot"`, antes do logo, com legenda nos 7 idiomas
    (`captionId` novo nos `assets/js/locales/*.js`).
  - Feito: `operacao-v1.3.15.webp` + `original/operacao-v1.3.15.png`, primeiro item da galeria
    `sat` (`captionId` `satOperation` nos 7 idiomas); cache `?v=20261028-satshot`.

- **Tabelas de download de todos os programas — coluna com a data de release** (registrado e concluído em 28/10/2026)
  - Roadmap do mantenedor: "Em todos os projetos, tabela de downloads, incluir uma coluna com a
    data de release".
  - Fonte da data: `products.<id>.date` do `updates.json` (já existe; `AAAA-MM-DD`). Formatar
    conforme o idioma da página e incluir o rótulo da coluna nos 7 idiomas
    (`assets/js/locales/*.js`); a montagem da tabela fica em `assets/js/main.js`.
  - Feito: coluna "Lançamento" (`catDate`) nas duas tabelas de `main.js`, com a data do arquivo
    ou da versão; Prog Tool passou a ser contado só pelo servidor (sem contagem dupla).
