# PT2VHF Support no site — página `/apoie`

Contribuição voluntária ao projeto (Pix, Buy Me a Coffee, GitHub Sponsors) na página
`https://www.pt2vhf.com/apoie`. É o porte, para JavaScript no navegador, do módulo `mesh_analyzer/support/` do
**PT2VHF Mesh Analyzer v0.7.0** (tag `v0.7.0`), com o **mesmo contrato**: a mesma configuração assinada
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
este módulo**. Uma falha dele só faz a página `/apoie` mostrar "Contribuições temporariamente indisponíveis. As demais
funcionalidades permanecem operacionais."

## Arquivos

| Arquivo | Papel |
|---|---|
| `apoie.html` | A página. Só ela carrega o módulo. Não carrega `visit.js` nem fontes externas. |
| `assets/js/support.js` | Núcleo, porte de `mesh_analyzer/support/*.py`: âncoras fixas (`trust`), erros, Pix (BR Code e QR), JSON estrito e esquema, endereços, assinatura (Web Crypto), download, armazenamento e serviço. |
| `assets/js/support-ui.js` | A tela: textos nos 7 idiomas do site, valores, QR Code em `<canvas>`, copiar, salvar PNG, links. Tudo que vem da configuração entra como texto (`textContent`). |
| `assets/js/vendor/qrcode-generator-2.0.4.js` | Gerador de QR Code (MIT), copiado sem alteração; origem, integridade e motivo em [`assets/js/vendor/README.md`](../../assets/js/vendor/README.md). |
| `docs/support/support.example.json` | Exemplo da configuração (igual ao da referência; todos os meios desabilitados). |
| `.htaccess` | Rota `/apoie` e, só para `apoie.html`, CSP restritiva, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`. |
| Menu de todas as páginas | Botão "♥ Apoie o projeto" (`.site-nav-support`), traduzido por `contact-data.js` + `main.js`. Também há um convite na página Sobre. |

## Bibliotecas e por quê

- **Ed25519: Web Crypto do navegador** (`crypto.subtle.importKey("raw", …, {name: "Ed25519"})` e `verify`). É a
  biblioteca da própria plataforma; não há criptografia escrita aqui. Suporte a Ed25519 na Web Crypto (dados de
  compatibilidade do MDN): Chrome e Edge 137+, Firefox 129+, Safari 17+. **Navegador sem suporte:** o módulo detecta,
  não acessa a rede e mostra contribuições indisponíveis (motivo `unsupported`); o resto do site segue normal. Web
  Crypto só existe em contexto seguro (HTTPS), que é o caso do site.
- **QR Code: qrcode-generator 2.0.4** (Kazuhiko Arase, MIT), servida de `www.pt2vhf.com`, sem CDN. O codificador
  usado pela referência (ReportLab) é um porte desta mesma biblioteca; para o exemplo do Banco Central as matrizes são
  idênticas (teste). Nenhum serviço externo de QR Code.
- **Valores:** centavos em `BigInt`, nunca ponto flutuante; exibição por `Intl.NumberFormat` a partir do texto decimal.
- Nenhuma outra dependência. Os testes usam o Playwright do ambiente e, no CI, `playwright@1.63.0` instalado na hora.

## Diferenças em relação ao Mesh Analyzer

| Tema | Mesh Analyzer (Python) | Site (navegador) |
|---|---|---|
| Onde roda | backend local + janela; rotas `/api/support/*` só locais | tudo no navegador de quem visita; não há rota de servidor nova (o site só entrega os dois arquivos estáticos) |
| Assinatura | biblioteca `cryptography` | Web Crypto do navegador |
| TLS | contexto TLS do app, TLS ≥ 1.2, cadeia e nome conferidos | feito pelo navegador (o site só é servido em HTTPS); `fetch` com `redirect: "error"`, `credentials: "omit"`, `cache: "no-store"`, `referrerPolicy: "no-referrer"`, tempo limite de 8 s e teto de tamanho na leitura |
| Identificação | `User-Agent: PT2VHF-Mesh-Analyzer/<versão>` | o navegador manda o próprio `User-Agent`; nenhum cabeçalho ou identificador é acrescentado |
| Cache e estado | `support.json`, `.sig` e `state.json` na pasta do perfil, gravação atômica por arquivo temporário | duas entradas no `localStorage` do site: `pt2vhf-support-cache` (config + assinatura num único registro, troca atômica) e `pt2vhf-support-state`; sem armazenamento (modo privado), tudo funciona só em memória durante a visita |
| JSON estrito | `json.loads` com ganchos | analisador próprio mínimo (o `JSON.parse` aceita duplicadas, flutuante e `null`); mesmas regras e limites, objetos sem protótipo |
| Abrir links | o backend abre no navegador padrão do sistema | nova aba (`noopener,noreferrer`), endereço conferido de novo no clique, nome do servidor ao lado do link |
| Salvar QR | diálogo do app | download `PT2VHF-Pix-QRCode.png` gerado no navegador |
| Motivos na situação | `ok`, `loading`, `offline`, `blocked`, `expired`, `disabled`, `unconfigured` | os mesmos e mais `unsupported` (navegador sem Ed25519) |
| Logs | log do app | console do navegador, só códigos de motivo (nunca chave Pix, código Pix, valor ou dados pessoais) |

## Fluxo

1. Nada é buscado até a pessoa abrir `/apoie`. A situação aparece na hora ("Verificando os meios de contribuição...") e
   a busca roda em segundo plano.
2. Baixa `support.json` (até 16 KiB) e `support.json.sig` (até 1 KiB) só de `https://www.pt2vhf.com/api/`.
3. Confere a assinatura Ed25519 sobre os bytes recebidos **antes** de ler o JSON: `key_id` na lista embutida e não
   revogado; algoritmo fixo no código.
4. JSON estrito, esquema fechado, validade (vencida, emitida mais de 4 h no futuro ou com mais de 366 dias: recusada),
   versão (menor que a máxima aceita: recusada; igual com outro conteúdo: recusada).
5. Só então grava cache e estado e habilita os meios.
6. Falha de rede: usa o cache se ele passar de novo por tudo e tiver até 24 h (nunca além de `expires_at`). Falha de
   segurança: desabilita, apaga o cache e bloqueia até a próxima validação bem-sucedida. Nova consulta com cache válido
   só depois de 1 h; após falha, espera de 60 s dobrando até 1 h.
7. Pix: BR Code e QR gerados no navegador; valores sugeridos, digitado de R$ 1,00 a R$ 10.000,00 ou valor livre.
   Aviso fixo: "Antes de confirmar o Pix, confira o nome e os dados do beneficiário apresentados pelo seu banco." Copiar
   usa o código em memória, não o campo. Nada é enviado, gravado ou acompanhado; copiar não é pagar.

Não existe opção, parâmetro de URL, preferência, variável ou modo de depuração que desligue a verificação ou aceite
configuração sem assinatura (há teste que procura isso no código). O construtor de `SupportService` aceita âncoras e
dependências injetadas só para os testes, como o da referência; a página usa os padrões embutidos.

## Testes

| Comando | O que cobre |
|---|---|
| `node --test scripts/test_support_pix.cjs` | BR Code idêntico, caractere por caractere, aos 78 vetores gerados pela referência (`scripts/support_reference_vectors.py`), CRC, chaves, valores, QR Code igual ao da referência, integridade da biblioteca copiada |
| `node --test scripts/test_support_core.cjs` | âncoras exatas (só a chave de produção, revogadas vazia); assinatura ausente, trocada, de outra chave, revogada, com um byte alterado; algoritmo diferente; JSON não estrito; campo desconhecido; vencida/futura; rollback e replay; cache revalidado e apagado quando adulterado; redirecionamento; cada endereço proibido; logs sem dados sensíveis; o que fica no navegador; nenhuma chave privada versionada; nenhum desvio da verificação; `api/` só com os dois arquivos |
| `node scripts/test_support_ui.cjs` | página real no Chromium (no CI também Firefox e WebKit), com os mesmos cabeçalhos do `.htaccess` (CSP): configuração assinada por chave descartável; byte alterado, outra chave, sem assinatura, redirecionamento e campo desconhecido → indisponível; **bytes reais de `api/` com a chave de produção** → Pix e Buy Me a Coffee; QR desenhado igual à matriz; copiar da memória; PNG; nova aba sem `opener`; sete idiomas; celular; outras páginas não consultam |
| `node scripts/test_site_navigation.cjs` | botão no menu de todas as páginas, rota, sitemap, traduções, só `/apoie` carrega o módulo |

Chaves usadas nos testes: só descartáveis, geradas na hora e nunca gravadas (marcadas TEST-ONLY). Nenhum teste faz
pagamento. CI: `.github/workflows/support-tests.yml` (só testa; não publica nem usa segredos).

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
