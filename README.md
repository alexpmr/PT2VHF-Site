# PT2VHF Site

Site oficial de [www.pt2vhf.com](https://www.pt2vhf.com): divulgação e downloads do
**PT2VHF Prog Tool**, **PT2VHF Prop Tool**, **PT2VHF Mesh Analyzer**, **PT2VHF APRS Client**, **PT2VHF SAT Tool** e **PT2VHF QSL Analyzer**.

É um site estático (HTML, CSS e JavaScript puro, sem etapa de build). O repositório fica em
`github.com/alexpmr/PT2VHF-Site` e a integração Git da Hostinger publica cada push na branch `main`
(veja [Hospedagem na Hostinger](#hospedagem-na-hostinger-atual)).

## Estrutura

```
index.html               Página principal (visão geral, uma seção por programa, instalação, sobre, contato)
updates.json             Versões e arquivos de cada programa  ← única fonte de versões (contrato abaixo)
404.html                 Página de erro
assets/css/style.css     Estilos (tema claro e escuro automáticos)
assets/js/products.js    Textos de cada programa (descrição, recursos, equipamentos, requisitos)
assets/js/main.js        Lê updates.json e monta a visão geral e a seção de cada programa
assets/img/              Favicon e imagem de compartilhamento
downloads/<pasta>/        Arquivos de cada versão (prog-tool, prop-tool, mesh-analyzer, aprs-client, sat-tool, sdr-tool, qsl-analyzer)
api/                     Configuração assinada da tela "Apoie o projeto" dos programas (docs/support-api.md)
support.html               Página "Apoie o projeto" (PT2VHF Support no navegador; docs/support/README.md)
assets/js/support*.js    Módulo de contribuições (assinatura Ed25519, chave Pix) e a tela; QR Code Pix em assets/img/pix-qr.webp
CNAME                    Domínio personalizado (www.pt2vhf.com)
(deploy)                 Integração Git da Hostinger: cada push na main é publicado
```

## updates.json: contrato de versões

`https://www.pt2vhf.com/updates.json` é a **única fonte de versões e arquivos**. O site lê esse
arquivo para montar as tabelas de download, e os programas o consultam para verificar se há
atualização (eles não consultam o GitLab nem o GitHub). Os nomes dos campos são um contrato com os
programas: **não renomeie nem remova campos**. Campos novos podem ser acrescentados.

```json
{
  "schema": 1,
  "updated": "2026-10-26",
  "products": {
    "prog": {
      "name": "PT2VHF Prog Tool",
      "version": "1.2.0",
      "date": "2026-10-25",
      "page": "https://www.pt2vhf.com/#prog",
      "notes": "Resumo curto das novidades, em texto puro.",
      "files": [
        {
          "category": "windows-installer",
          "label": "Windows — Instalador",
          "name": "PT2VHFProgTool-1.2.0-instalador.exe",
          "url": "https://www.pt2vhf.com/downloads/prog-tool/PT2VHFProgTool-1.2.0-instalador.exe",
          "size": 8887706,
          "sha256": "8cd72249be49808296bbf48e5f6c5fa5f10c2baab85bc67d5a1288055bface6b",
          "detail": "Windows 10/11 64 bits (recomendado)"
        }
      ]
    },
    "prop": { "name": "PT2VHF Prop Tool", "version": null, "page": "https://www.pt2vhf.com/#prop", "files": [] },
    "mesh": { "name": "PT2VHF Mesh Analyzer", "version": null, "page": "https://www.pt2vhf.com/#mesh", "files": [] },
    "aprs": { "name": "PT2VHF APRS Client", "version": null, "page": "https://www.pt2vhf.com/#aprs", "files": [] }
  }
}
```

| Campo | Regra |
|---|---|
| `schema` | Versão do formato. Hoje `1`. |
| `updated` | Data da última alteração do arquivo (`AAAA-MM-DD`). |
| `products.<id>` | Chaves fixas: `prog`, `prop`, `mesh`, `aprs`, `sat`, `sdr`, `qsl` (as mesmas de `products.js`). |
| `version` | Versão publicada (`"1.2.0"`), ou `null` se ainda não há versão. Com `null`, o site mostra **Em breve**. |
| `date` | Data de lançamento (`AAAA-MM-DD`). |
| `page` | Página do programa no site. |
| `notes` | Resumo curto das novidades, em texto puro (sem Markdown nem HTML). |
| `files[].category` | Um destes valores, nesta ordem: `windows-installer`, `windows-portable`, `linux-deb`, `linux-targz`, `macos`, `source`, `checksums`. Use só as categorias que têm arquivo. |
| `files[].label` | Nome da categoria para leitura humana (`Windows — Instalador`, `Windows — Portátil`, `Linux — .deb (Debian/Ubuntu)`, `Linux — .tar.gz`, `macOS`, `Código-fonte`, `Somas de verificação`). |
| `files[].name` | Nome do arquivo. |
| `files[].url` | URL **absoluta**: `https://www.pt2vhf.com/downloads/<pasta>/<arquivo>`. |
| `files[].size` | Tamanho em **bytes** (inteiro). O site converte para "8,5 MB". |
| `files[].sha256` | SHA-256 em **minúsculas**. |
| `files[].detail` | Opcional: detalhe mostrado na tabela (sistemas suportados etc.). |

O servidor entrega o arquivo com `Content-Type: application/json; charset=utf-8`,
`Cache-Control: no-cache` e `Access-Control-Allow-Origin: *` (configurado no `.htaccess`).

Pastas de download: `prog` → `downloads/prog-tool/`, `prop` → `downloads/prop-tool/`,
`mesh` → `downloads/mesh-analyzer/`, `aprs` → `downloads/aprs-client/`.

## Regra de distribuição e exceção controlada do SDR

Como regra geral, os binários anunciados em `updates.json` são servidos de `downloads/<pasta>/`
**na Hostinger**, com download no domínio oficial (HTTP 200, contado pelo `download.php`). Desde
14/12/2026 eles **não ficam no Git**: o deploy baixa cada instalador da GitHub Release `v<versão>` do app,
confere tamanho e SHA-256 com o `updates.json` e envia por rsync (veja [docs/downloads-releases.md](docs/downloads-releases.md)).
O CI (`repo-hygiene.yml`) recusa PR com instalador, parte `.partNN` ou arquivo acima de 10 MiB.
**Exceção explícita:** para o produto `sdr`, quando o arquivo possui
`delivery: "github-release"`, o `download.php?product=sdr&file=<nome>` valida o nome, a
versão, o tamanho e o SHA-256 registrados no manifesto e responde com redirecionamento
HTTP 302 exclusivamente para a release correspondente do repositório
`alexpmr/PT2VHF-SDR-Tool` no GitHub. O cliente OTA v0.13.1 restringe a cadeia de
redirecionamentos (site → release oficial → CDN GitHub) e verifica tamanho e SHA-256
**antes** de instalar. Não presumir que um pacote esteja disponível apenas porque
seus metadados foram publicados: testar os downloads públicos após o deploy.
Os demais produtos conservam suas próprias regras de distribuição.

Versões antigas guardadas em partes de 48 MiB com `.parts.json` continuam funcionando (o PHP remonta o
arquivo, com Range); o arquivo inteiro baixado da Release tem precedência. Não gere partes novas:
para o Prop Tool, baixe os dois EXEs da Release e rode
`python3 scripts/sync_prop_manifest.py --version X.Y.Z --source <pasta> --apply`.

> **Cache:** ao alterar qualquer arquivo em `assets/js/` ou `assets/css/`, troque a marca
> `?v=AAAAMMDD-descricao` em **todas** as páginas `.html` (ex.: `sed -i 's/?v=ANTIGA/?v=NOVA/g' *.html`).
> Sem isso, navegadores e o cache da Hostinger continuam entregando a versão antiga (JS fica em cache por 1 h).

## Publicar uma nova versão de um programa

1. Atualize o repositório: `git pull --rebase origin main`.
2. Confira que a GitHub Release `v<versão>` do app tem os instaladores com os **mesmos nomes** que irão
   para o `updates.json`. **Não copie os instaladores para `downloads/`**: o deploy os baixa da Release
   (o CI recusa binários no PR). Só arquivos de texto pequenos (ex.: `SHA256SUMS.txt`) podem ir para lá.
   Prog Tool e CW Decoder ainda não têm Release: até terem, ficam como exceção documentada.
3. Baixe os arquivos da Release numa pasta fora do repositório, confira os hashes e anote tamanho e
   SHA-256 de cada arquivo (os scripts `sync_*`/`publish_*` fazem isso e gravam o `updates.json`):
   ```bash
   cd /tmp/release
   sha256sum -c --ignore-missing SHA256SUMS.txt
   for f in *; do echo "$f $(stat -c %s "$f") $(sha256sum "$f" | cut -d' ' -f1)"; done
   ```
4. Edite `updates.json`: no programa, troque `version`, `date`, `notes` e a lista `files`
   (`category`, `label`, `name`, `url` absoluta, `size` em bytes, `sha256` em minúsculas, `detail`).
   Atualize também `updated` no topo.
5. Valide o JSON: `python3 -m json.tool updates.json > /dev/null && echo ok`.
6. Se a descrição ou os recursos do programa mudaram, edite `assets/js/products.js`
   (só textos; versões e arquivos não ficam lá).
7. Teste localmente (veja abaixo) e confira a tabela do programa.
8. Faça commit e envie: `git pull --rebase origin main && git push origin main`. Outras sessões
   também publicam neste repositório, por isso sempre faça `pull --rebase` antes do push e nunca
   use `push --force` na `main`.
9. O workflow `deploy-hostinger.yml` baixa os instaladores novos da Release e publica por rsync. Confira o
   log do workflow e teste `https://www.pt2vhf.com/updates.json` e um download.

## Configuração inicial (uma única vez)

1. Crie o repositório `PT2VHF-Site` no GitHub e envie este conteúdo:
   ```bash
   git remote add origin https://github.com/<usuario>/PT2VHF-Site.git
   git push -u origin main
   ```
2. Em **Settings → Pages**, em *Source*, escolha **GitHub Actions**.
3. Ainda em **Settings → Pages**, confirme o domínio personalizado `www.pt2vhf.com`
   e marque **Enforce HTTPS** quando o certificado ficar pronto.
4. No painel DNS do domínio `pt2vhf.com`, crie:

   | Tipo  | Nome | Valor                    |
   |-------|------|--------------------------|
   | CNAME | www  | `<usuario>.github.io`    |
   | A     | @    | `185.199.108.153`        |
   | A     | @    | `185.199.109.153`        |
   | A     | @    | `185.199.110.153`        |
   | A     | @    | `185.199.111.153`        |

   Os registros `A` fazem `pt2vhf.com` (sem www) redirecionar para `www.pt2vhf.com`.

## Hospedagem na Hostinger (atual)

O site está conectado ao repositório `alexpmr/PT2VHF-Site` do GitHub pela função **Git** do hPanel
(Sites → pt2vhf.com → Avançado → GIT), com implantação automática da branch `main` em `public_html`
(confirmado em 28/10/2026: o push publicou o Prog Tool 1.3.1 em `update.php?product=prog`).
Basta fazer push na `main` para atualizar o site. Os passos abaixo servem para atualização manual.

1. No hPanel, abra **Arquivos → Gerenciador de Arquivos** e entre em `public_html`.
2. Envie o `pt2vhf-public_html.zip` e use **Extrair** dentro de `public_html`.
   O `.htaccess` incluído força HTTPS e `www`, usa a página 404 e faz os instaladores baixarem como arquivo.
3. Envie cada instalador para a pasta correspondente em `public_html/downloads/`
   (`prog-tool`, `prop-tool`, `mesh-analyzer`, `aprs-client`) e atualize o `updates.json`
   como descrito em [Publicar uma nova versão](#publicar-uma-nova-versão-de-um-programa).
4. Em **Segurança → SSL**, confirme que o certificado do domínio está ativo.

Para gerar o pacote: `git archive --format=zip -o pt2vhf-public_html.zip HEAD -- index.html 404.html .htaccess robots.txt sitemap.xml updates.json assets downloads`

## Alternativa: GitLab Pages

O repositório também publica no GitLab Pages pelo arquivo `.gitlab-ci.yml` (o `CNAME` e o workflow do GitHub são ignorados lá).

1. Crie o projeto `PT2VHF-Site` no GitLab (visibilidade **Public**) e envie o conteúdo:
   ```bash
   git remote add gitlab https://gitlab.com/<usuario>/PT2VHF-Site.git
   git push -u gitlab main
   ```
2. Aguarde o pipeline terminar em **Build → Pipelines**. O site fica em `https://<usuario>.gitlab.io/PT2VHF-Site/`.
3. Em **Deploy → Pages → New Domain**, adicione `www.pt2vhf.com` e deixe o certificado automático (Let's Encrypt) ativado.
4. No DNS de `pt2vhf.com`, crie os registros que o GitLab mostrar. Normalmente são:

   | Tipo  | Nome                              | Valor                                 |
   |-------|-----------------------------------|---------------------------------------|
   | CNAME | www                               | `<usuario>.gitlab.io`                 |
   | TXT   | _gitlab-pages-verification-code.www | código exibido pelo GitLab          |

5. De volta em **Deploy → Pages**, clique em **Verify** no domínio.

Quando a conta do GitHub voltar, basta adicionar o remote `origin` e seguir a configuração inicial acima. Os dois podem coexistir, mas o DNS deve apontar para apenas um deles.

## Testar localmente

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```

## PT2VHF Support — página "Apoie o projeto" (03/12/2026)

- Nova página **`/support`** com contribuição voluntária por Pix (QR Code Pix estático e beneficiário esperado),
  Buy Me a Coffee e GitHub Sponsors, conforme a configuração assinada publicada em `api/` (hoje: Pix e Buy Me a Coffee).
  Desenho da tela igual ao da v0.7.1 do Mesh Analyzer: marca Pix, faixa Verde Pix, sem valores, QR Code nem Pix Copia
  e Cola (retirados na v0.7.1 por decisão do mantenedor).
- Botão **"♥ Apoie o projeto"** no menu de todas as páginas e convite na página Sobre, nos sete idiomas.
- Porte do módulo do PT2VHF Mesh Analyzer v0.7.1, com o mesmo contrato e a mesma chave pública; a assinatura é
  conferida pela Web Crypto do navegador. Sem coleta de dados, rastreamento ou analytics na página.
- Testes: `node --test scripts/test_support_pix.cjs scripts/test_support_core.cjs` e `node scripts/test_support_ui.cjs`
  (Playwright); CI em `.github/workflows/support-tests.yml`. Detalhes, diferenças e riscos:
  [`docs/support/README.md`](docs/support/README.md).

## Catálogo de cinco programas (26/10/2026)

O site exibe **prog, prop, mesh, aprs e sat**. Além dos campos já existentes
em `updates.json`, são aceitos metadados informativos opcionais:
`developmentVersion` (versão presente no código, **não publicada**),
`releaseStatus` (situação da distribuição), `ciUrl` e `ciLabel`
(link de diagnóstico de CI que pode exigir autenticação GitLab).

**Regra de segurança para atualizadores:** enquanto não existir instalador
público permanente e verificado para o programa, `version` permanece `null`
e `files` permanece `[]`. Não colocar URLs efêmeras de artefatos CI em
`files`: elas expiram após 14 dias e podem exigir autenticação.

Estado verificado em 26/10/2026:
- Prog v1.2.0: arquivos presentes no diretório de downloads do site.
- APRS: código v1.14.58; CI Windows e Linux concluídos, artefatos internos.
- Prop: código v0.2.21; pacote Windows gerado, mas teste de instalação falhou.
- SAT: código v1.3.13 conforme README; build Windows travou na importação do Qt WebEngine.
- Mesh Analyzer: repositório/instalador ainda não localizado na conta GitLab conectada.

O catálogo pode apresentar informações sobre o CI, mas esses links não são
substitutos de instaladores públicos homologados.

## URLs próprias dos projetos (26/10/2026)

As cinco páginas possuem URLs estáveis: `/aprs`, `/prop`, `/mesh`,
`/sat`, `/sdr` e `/prog`. Cada rota tem um documento estático em sua respectiva
raiz (`aprs.html`, `prop.html`, `mesh.html`, `sat.html`, `sdr.html`, `prog.html`).
O Apache/LiteSpeed da Hostinger realiza reescrita interna pelas regras
do arquivo `.htaccess`. O GitLab Pages recebe os arquivos HTML no artefato.

`index.html` mantém o catálogo e links entre os projetos. Os dados das
versões e downloads continuam em **`/updates.json`** (esquema 1, sem
quebrar os atualizadores); `products.<id>.page` aponta para cada nova rota.
O arquivo JavaScript compartilhado seleciona o conteúdo da página com
`body[data-program]` e resolve downloads a partir da raiz do domínio.

Favoritos antigos `/#aprs`, `/#prop`, `/#mesh`, `/#sat` e `/#prog`
são encaminhados para as novas páginas pelo navegador.

**Teste local:** `python -m http.server` não interpreta `.htaccess`;
abra `/prop.html` etc. Os endereços sem extensão são servidos pela Hostinger.

## Apresentação simplificada dos downloads (26/10/2026)

A interface pública de cada projeto **não exibe** links para baixar código-fonte,
arquivos de somas de verificação ou a coluna SHA-256. Apenas as categorias de
instalação e execução são exibidas: Windows instalador, Windows portátil, Linux
.deb, Linux .tar.gz e macOS.

O contrato `updates.json` **não foi alterado**: os campos `sha256`, além dos
registros internos `source` e `checksums`, são preservados para compatibilidade
com atualizadores e verificadores de integridade. Os arquivos de origem não
foram excluídos do repositório nem da hospedagem por esta alteração.

**Atenção à licença GPLv3 do Prog Tool:** distribuir binários requer disponibilizar
o código-fonte correspondente por um meio que cumpra os termos da licença.
Esta alteração remove a apresentação desses links no catálogo; não altera
as obrigações de licenciamento e deve-se manter uma oferta de código conforme a GPLv3.

## Menu de idioma suspenso, como no APRS Client (26/10/2026)

O controle replica a arquitetura do APRS Client: um único botão
`languageQuickCurrent` com a bandeira e o nome do idioma corrente, seta
indicativa e menu vertical `languageQuickMenu` com as opções identificadas
por bandeira e idioma, seleção realçada e rolagem quando necessário.

São oferecidos os 7 idiomas efetivamente traduzidos no site: português
(Brasil), inglês (bandeira britânica do APRS Client), espanhol, francês,
alemão, italiano e chinês simplificado. As opções são tecláveis:
Enter/Space, seta para cima/baixo, Home/End e Escape; o menu fecha por
clique fora ou escolha e preserva idioma em `?lang=` e localStorage.

As bandeiras SVG são as do repositório PT2VHF APRS Client. O seletor
aparece na página principal e nas cinco páginas de produtos.

## 26/10/2026 — correção do controle de idioma (APRS Client)

O seletor de idioma é um **menu suspenso como no APRS Client**, não uma
faixa de bandeiras. O componente foi movido para `header-controls` e agora
fica independente do menu `site-nav`, inclusive nos celulares.

A folha específica `assets/css/aprs-language-menu.css` contém a
adaptação dos estilos originais `language-quick-*` do APRS Client. O
HTML define `width="18"` e `height="12"` em todas as bandeiras, e o
CSS impõe também as dimensões, evitando o SVG gigante mesmo se algum
estilo global estiver desatualizado.

Os seis HTMLs referenciam o CSS principal, o CSS do controle e o
JavaScript com parâmetros de versão para **invalidar cache** (a Hostinger
configura cache de 1 dia para CSS e 1 hora para JS). Isso corrige o
descompasso entre HTML atualizado e estilos antigos que desfigurava o
menu, sem modificar as traduções e a lógica de idioma já existentes.


## Atualizacao interna a partir do site (26/10/2026)

Endpoint publico: https://www.pt2vhf.com/update.php?product=mesh

A API do proprio site consulta somente o catalogo local de atualizacoes
e oferece metadados verificaveis para os pacotes fisicamente publicados.
O Mesh Analyzer ainda precisa ser adaptado no codigo-fonte para consumir
este endpoint: ver docs/mesh-site-updater.md. Sem pacote validado, a
resposta e status=unpublished; nao inventar versao nem artefato.

## Publicar o QSL Analyzer

O GitHub Actions do repositório `alexpmr/QSL-Analyzer` gera, a cada push na `main`, a release `vX.Y.Z`
com os pacotes de Windows (instalador e portátil), Linux (AppImage, .deb, .tar.gz) e macOS (.dmg arm64 e
x64), além do `SHA256SUMS.txt`. Para publicar no site:

```bash
gh release download vX.Y.Z --repo alexpmr/QSL-Analyzer --dir /tmp/qsl-release
python3 scripts/sync_qsl_release.py --version X.Y.Z --source /tmp/qsl-release --notes "Resumo da versão" --apply
php scripts/test_qsl_download.php
```

O script confere o SHA-256 de cada pacote, divide os arquivos em partes menores que 100 MiB em
`downloads/qsl-analyzer/` (o `download.php` remonta o arquivo, aceita Range e conta uma vez por download,
inclusive o OTA) e atualiza o produto `qsl` do `updates.json`. O app consulta
`https://www.pt2vhf.com/update.php?product=qsl&platform=<plataforma>` e mostra o aviso de versão nova.

## PT2VHF SDR Tool (`sdr`)

O workflow `.github/workflows/build.yml` do repositório
`alexpmr/PT2VHF-SDR-Tool` compila Windows x64 Setup/Portable, testa Linux/Qt,
instalação e OTA Setup/Portable e publica a release `vX.Y.Z` com
`SHA256SUMS.txt` somente após aprovação. Não integrar a branch experimental
IQ/ONNX para releases estáveis sem homologação independente.

Para a **v0.13.1**, o workflow versionado do site é
`.github/workflows/publish-sdr-v0131.yml` (commit de origem fixado em
`a44bd7a67422c91a0202b47526126d05eab7fb3b`). Ele usa
`scripts/publish_sdr_remote_release.py` para conferir release, tamanhos,
hashes e `SHA256SUMS.txt`, atualizando **somente os metadados SDR** de
`updates.json`, com `delivery: "github-release"`. Não requer incluir
instaladores de 100–200 MiB no repositório do site. O fluxo anterior
`.github/workflows/publish-sdr-v013.yml` está fixado na v0.13.0 e **não**
deve ser reutilizado para publicar a v0.13.1 sem alteração explícita.

Após a publicação do Git, é **obrigatório verificar a implantação efetiva**
na Hostinger. Executar `python3 scripts/verify_sdr_live.py 0.13.1 --wait`
em ambiente com acesso HTTPS; o teste verifica `/sdr`, `updates.json`,
`update.php?product=sdr` e downloads completos de Setup/Portable com SHA-256.
Se o GitHub mostrar v0.13.1 e a Hostinger ainda servir v0.13.0, verificar
**hPanel → Sites → pt2vhf.com → Avançado → Git**, a branch `main`,
o diretório `public_html` e os logs da implantação; **não anunciar a
distribuição como concluída** até o teste público passar.

Para releases anteriores que usem partes hospedadas no próprio site, o
script legado `scripts/publish_sdr_release.py` permanece disponível,
mas não deve sobrescrever a estratégia de distribuição da v0.13.1.
