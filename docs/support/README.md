# PT2VHF Support no site — página `/support`

Contribuição voluntária ao projeto (Pix, Buy Me a Coffee, GitHub Sponsors) na página
`https://www.pt2vhf.com/support`. É o porte, para JavaScript no navegador, do módulo `mesh_analyzer/support/` do
**PT2VHF Mesh Analyzer v0.7.1** (tag `v0.7.1`), com o **mesmo contrato**: a mesma configuração assinada
(`/api/support.json` + `/api/support.json.sig`), a mesma chave pública Ed25519 (`key_id` `c166fd0e203c8a4c`), o mesmo
formato, os mesmos limites e as mesmas regras. Nenhuma chave, configuração, endereço ou formato novo.

A documentação completa do contrato, do modelo de ameaças, da gestão da chave, da publicação e da resposta a incidentes
está no repositório do Mesh Analyzer, em `docs/support/` (`ARCHITECTURE.md`, `SECURITY.md`, `THREAT_MODEL.md`,
`KEY_MANAGEMENT.md`, `DEPLOYMENT.md`, `INCIDENT_RESPONSE.md`, `TEST_PLAN.md`, `support.schema.json`). Este documento
descreve só o que é próprio do site e as diferenças. A publicação da configuração assinada neste repositório está em
[`docs/support-api.md`](../support-api.md).

## Regras do produto

Os aplicativos PT2VHF e o site são 100% gratuitos, sem publicidade, sem assinatura obrigatória e sem limitação de
funcionalidade. Nada no site muda para quem contribui ou deixa de contribuir: **nenhuma outra página ou função consulta
este módulo**. Uma falha dele só faz a página `/support` mostrar "Contribuições temporariamente indisponíveis. As demais
funcionalidades permanecem operacionais."

## A tela (desenho da v0.7.1, com o QR Code estático do mantenedor desde 03/12/2026)

1. Introdução em duas frases: em destaque, "Todos os aplicativos PT2VHF são 100% gratuitos, sem publicidade, assinaturas
   obrigatórias ou limitações de funcionalidades."; abaixo, mais discreta, "Sua contribuição voluntária ajuda a manter a
   infraestrutura, os equipamentos de teste e o desenvolvimento de novas funcionalidades."
2. Bloco do Pix, com faixa lateral Verde Pix (#77B6A8), nesta ordem: a imagem do QR Code Pix
   estático (marca Pix, QR Code e a chave escrita; ver abaixo), com 300 px de largura (menos em tela estreita); o título
   "Chave Pix: <chave>" fica só para leitores de tela; "Beneficiário esperado:
   NOME — CIDADE"; o aviso "Antes de confirmar o Pix, confira o nome e os dados do beneficiário apresentados pelo seu
   banco." (sempre visível).
3. "Outras formas de contribuir": Buy Me a Coffee e GitHub Sponsors lado a lado, cada um com ícone, nome, descrição e o
   servidor de destino.
4. Rodapé "Obrigado pelo apoio! 73 de PT2VHF" e o link `https://www.pt2vhf.com`.

Não há valores sugeridos, campo de valor, "Gerar Pix", QR Code gerado no navegador, Pix Copia e Cola, "Salvar QR Code"
nem botão de copiar (o botão saiu em 03/12/2026, a pedido do mantenedor). O gerador de BR Code e a biblioteca de QR Code saíram do
site. O campo `suggested_amounts` continua no arquivo e continua validado (o esquema é fechado), mas a tela não o usa.

A chave Pix vem da configuração assinada. O QR Code estático só aparece (e a imagem só é baixada) quando a chave
assinada é exatamente a chave gravada nele (`QR.key` em `support-ui.js`); se não for, a página mostra "Chave Pix:
<chave>" em texto, sem QR Code. O site não pede senha, token, código de autenticação nem dados de
cartão, não acompanha pagamentos e nunca diz que um pagamento foi confirmado.

### QR Code Pix estático

Imagem fornecida pelo mantenedor em 03/12/2026, copiada sem alteração para `assets/img/pix-qr.webp` (WebP 1122×1402,
SHA-256 `b1efdfc610073f7d434fece541792add1118e5bf58f400fab1499c08912c4fdb`). Contém a marca Pix, o QR Code e a chave
escrita. O QR Code foi lido com o OpenCV (dois detectores, mesmo resultado) e é um BR Code estático, sem valor, com CRC
válido, chave igual à de `api/support.json`, nome "ALEX PMR" e cidade "BRASILIA". `scripts/test_support_pix.cjs`
confere o SHA-256 da imagem, o CRC e os campos desse conteúdo e que a chave dele é a mesma da configuração assinada e
de `support-ui.js`. Trocar a chave exige gerar uma imagem nova, ler o QR Code de novo e atualizar esse teste.

A marca Pix antiga (`pix-marca.png`) saiu: a imagem nova já traz a marca.

**Pendências:** a origem da imagem ainda não foi conferida contra o arquivo original do Banco Central (issue 249 do
Mesh Analyzer); e não ficou confirmado em fonte oficial se quem só recebe doações precisa de licença para usar a marca.

## Arquivos

| Arquivo | Papel |
|---|---|
| `support.html` | A página. Só ela carrega o módulo. Não carrega `visit.js` nem fontes externas. |
| `assets/js/support.js` | Núcleo, porte de `mesh_analyzer/support/*.py`: âncoras fixas (`trust`), erros, conferência dos dados do Pix (chave com CPF/CNPJ, beneficiário, valores), JSON estrito e esquema, endereços, assinatura (Web Crypto), download, armazenamento e serviço. |
| `assets/js/support-ui.js` | A tela: textos nos 7 idiomas do site, chave Pix ao lado do título, links. Tudo que vem da configuração entra como texto (`textContent`). |
| `assets/img/pix-qr.webp` | QR Code Pix estático (ver acima). |
| `docs/support/support.example.json` | Exemplo da configuração (igual ao da referência; todos os meios desabilitados). |
| `.htaccess` | Rota `/support` (e `/apoie` → `/support`, 301) e, só para `support.html`, CSP restritiva, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`. |
| Menu de todas as páginas | Item "♥ Apoie o projeto" (`.site-nav-support`), logo depois de Contato, com o mesmo estilo dos outros itens,, traduzido por `contact-data.js` + `main.js`. Também há um convite na página Sobre. O site não tem página de Ajuda. |

## Bibliotecas e por quê

- **Ed25519: Web Crypto do navegador** (`crypto.subtle.importKey("raw", …, {name: "Ed25519"})` e `verify`). É a
  biblioteca da própria plataforma; não há criptografia escrita aqui. Suporte a Ed25519 na Web Crypto (dados de
  compatibilidade do MDN): Chrome e Edge 137+, Firefox 129+, Safari 17+. **Navegador sem suporte:** o módulo detecta,
  não acessa a rede e mostra contribuições indisponíveis (motivo `unsupported`); o resto do site segue normal. Web
  Crypto só existe em contexto seguro (HTTPS), que é o caso do site.
- **Valores:** centavos em `BigInt`, nunca ponto flutuante.
- Nenhuma outra dependência. Os testes usam o Playwright do ambiente e, no CI, `playwright@1.63.0` instalado na hora.

## Diferenças em relação ao Mesh Analyzer

| Tema | Mesh Analyzer (Python) | Site (navegador) |
|---|---|---|
| Onde roda | backend local + janela; rotas `/api/support/*` só locais | tudo no navegador de quem visita; não há rota de servidor nova (o site só entrega os dois arquivos estáticos) |
| Tela | janela modal aberta pelo botão | página própria `/support` aberta pelo botão do menu |
| Assinatura | biblioteca `cryptography` | Web Crypto do navegador |
| TLS | contexto TLS do app, TLS ≥ 1.2, cadeia e nome conferidos | feito pelo navegador (o site só é servido em HTTPS); `fetch` com `redirect: "error"`, `credentials: "omit"`, `cache: "no-store"`, `referrerPolicy: "no-referrer"`, tempo limite de 8 s e teto de tamanho na leitura |
| Identificação | `User-Agent: PT2VHF-Mesh-Analyzer/<versão>` | o navegador manda o próprio `User-Agent` (o JavaScript não pode trocá-lo); nenhum cabeçalho ou identificador é acrescentado |
| Cache e estado | `support.json`, `.sig` e `state.json` na pasta do perfil, gravação atômica por arquivo temporário | duas entradas no `localStorage` do site: `pt2vhf-support-cache` (config + assinatura num único registro, troca atômica) e `pt2vhf-support-state`; sem armazenamento (modo privado), tudo funciona só em memória durante a visita |
| JSON estrito | `json.loads` com ganchos | analisador próprio mínimo (o `JSON.parse` aceita duplicadas, flutuante e `null`); mesmas regras e limites, objetos sem protótipo |
| Gerador de Pix | o código de BR Code e QR Code continua no módulo (rota `/api/support/pix`), sem uso pela tela | não foi portado: o site não gera Pix Copia e Cola nem QR Code |
| Abrir links | o backend abre no navegador padrão do sistema | nova aba (`noopener,noreferrer`), endereço conferido de novo no clique, nome do servidor ao lado do link |
| Motivos na situação | `ok`, `loading`, `offline`, `blocked`, `expired`, `disabled`, `unconfigured` | os mesmos e mais `unsupported` (navegador sem Ed25519) |
| Acesso remoto | tela e rotas só na janela local | não se aplica: o site é público e não tem rotas de apoio |
| Logs | log do app | console do navegador, só códigos de motivo (nunca chave Pix ou dados pessoais) |

## Fluxo

1. Nada é buscado até a pessoa abrir `/support`. A situação aparece na hora ("Verificando os meios de contribuição...") e
   a busca roda em segundo plano.
2. Baixa `support.json` (até 16 KiB) e `support.json.sig` (até 1 KiB) só de `https://www.pt2vhf.com/api/`.
3. Confere a assinatura Ed25519 sobre os bytes recebidos **antes** de ler o JSON: `key_id` na lista embutida e não
   revogado; algoritmo fixo no código.
4. JSON estrito, esquema fechado, validade (vencida, emitida mais de 4 h no futuro ou com mais de 366 dias: recusada),
   versão (menor que a máxima aceita: recusada; igual com outro conteúdo: recusada).
5. Só então grava cache e estado e habilita os meios; a chave Pix só chega à tela depois de tudo isso.
6. Falha de rede: usa o cache se ele passar de novo por tudo e tiver até 24 h (nunca além de `expires_at`). Falha de
   segurança: desabilita, apaga o cache e bloqueia até a próxima validação bem-sucedida. Nova consulta com cache válido
   só depois de 1 h; após falha, espera de 60 s dobrando até 1 h.

Não existe opção, parâmetro de URL, preferência, variável ou modo de depuração que desligue a verificação ou aceite
configuração sem assinatura (há teste que procura isso no código). O construtor de `SupportService` aceita âncoras e
dependências injetadas só para os testes, como o da referência; a página usa os padrões embutidos.

## Testes

| Comando | O que cobre |
|---|---|
| `node --test scripts/test_support_pix.cjs` | chave Pix (tipos, dígitos verificadores de CPF e CNPJ, tamanho), nome e cidade do beneficiário, valores sugeridos; ausência do gerador de Pix Copia e Cola e QR Code |
| `node --test scripts/test_support_core.cjs` | âncoras exatas (só a chave de produção, revogadas vazia); assinatura ausente, trocada, de outra chave, revogada, com um byte alterado; algoritmo diferente; JSON não estrito; campo desconhecido; vencida/futura; rollback e replay; cache revalidado e apagado quando adulterado; redirecionamento; cada endereço proibido; a situação só leva a chave Pix com configuração válida e Pix ligado; logs sem dados sensíveis; o que fica no navegador; nenhuma chave privada versionada; nenhum desvio da verificação; `api/` só com os dois arquivos |
| `node scripts/test_support_ui.cjs` | página real no Chromium (no CI também Firefox e WebKit), com os mesmos cabeçalhos do `.htaccess` (CSP): configuração assinada por chave descartável; desenho da tela (sem campo nem botão, faixa Verde Pix, introdução em duas frases, links lado a lado); chave de teste ≠ chave do QR Code → sem QR Code e sem baixar a imagem; console sem a chave; sete idiomas; tema claro e escuro; celular; byte alterado, outra chave, sem assinatura, redirecionamento e campo desconhecido → indisponível; **bytes reais de `api/` com a chave de produção** → QR Code Pix (300 px, também no celular) e Buy Me a Coffee; outras páginas não consultam |
| `node scripts/test_site_navigation.cjs` | botão no menu de todas as páginas, rota, sitemap, traduções, só `/support` carrega o módulo, sem sobra de QR Code |

Chaves usadas nos testes: só descartáveis, geradas na hora e nunca gravadas (marcadas TEST-ONLY). Nenhum teste faz
pagamento. CI: `.github/workflows/support-tests.yml` (só testa; não publica nem usa segredos). No WebKit o Playwright
não simula resposta de redirecionamento: esse caso roda no Chromium, no Firefox e no teste do núcleo.

## Riscos que continuam existindo

- Navegador novo (sem cache nem estado) aceita qualquer configuração assinada ainda válida, mesmo antiga: a proteção
  contra retrocesso só vale depois da primeira visita, e some se a pessoa limpar os dados do site.
- Relógio errado no aparelho muda o resultado da validade (vencida ou "do futuro").
- Revogar a chave só tem efeito com nova versão do `support.js` publicada no site.
- **Quem controla o site controla o JavaScript e a chave embutida nele**: as páginas não são assinadas
  separadamente, então quem conseguir alterar o site (Hostinger ou o repositório) pode distribuir um módulo adulterado.
  A assinatura protege contra troca só dos arquivos de `api/`, não contra troca do próprio site.
- A configuração publicada vence em **02/03/2027**; depois disso a página (e os programas) mostram "Contribuições
  temporariamente indisponíveis" até o mantenedor publicar uma nova, assinada.
- O banco do pagador é a última conferência: por isso o aviso para conferir o nome do beneficiário fica sempre visível.
