# PT2VHF Support — configuração assinada em /api/

Os programas PT2VHF que têm a tela **Apoie o projeto** leem daqui os meios de contribuição
(Pix, Buy Me a Coffee, GitHub Sponsors). A configuração é **uma só para todos os programas**.

| Arquivo | Endereço |
|---|---|
| `api/support.json` | `https://www.pt2vhf.com/api/support.json` |
| `api/support.json.sig` | `https://www.pt2vhf.com/api/support.json.sig` |

O site apenas entrega os dois arquivos. Quem decide se a configuração vale é o programa, que
confere a assinatura Ed25519 com a chave pública embutida nele antes de ler o conteúdo. Uma
configuração sem assinatura válida é recusada, mesmo que a hospedagem seja adulterada.

## Situação (02/12/2026)

- **Configuração versão 1 publicada em 02/12/2026** (PR #64), válida até 02/03/2027: Pix e Buy Me
  a Coffee habilitados; GitHub Sponsors desabilitado. Renovar antes do vencimento: depois dele
  os programas mostram "Contribuições temporariamente indisponíveis".
- Assinada com a chave de produção do mantenedor (`key_id` `c166fd0e203c8a4c`), criada e
  guardada por ele, fora do GitHub e fora da Hostinger.
- Só os programas que trazem essa chave pública consultam estes endereços: o Mesh Analyzer a
  partir da v0.7.0, publicada em 02/12/2026.
- A página `/support` do próprio site (03/12/2026, branch `feature/pt2vhf-support-site`) também lê estes
  dois arquivos, no navegador de quem a abre, com a mesma chave pública: `docs/support/README.md`.

## Regras desta pasta

1. **Só os dois arquivos assinados.** Nunca colocar aqui a chave privada, rascunhos da
   configuração, cópias (`.bak`, `-novo`) ou qualquer outro arquivo: o repositório inteiro vai
   para `public_html`.
2. **Não alterar os bytes.** Não abrir e salvar o `support.json` depois de assinado, não
   reformatar, não editar pelo painel da Hostinger nem pelo editor do GitHub. O
   `api/.gitattributes` (`* -text`) impede o Git de converter o fim de linha.
3. **Os dois arquivos sempre no mesmo commit.** Um par que não combina é recusado pelos
   programas, que deixam de mostrar as contribuições até a próxima tentativa.
4. **Resposta 200 direta.** Os programas recusam redirecionamento. Não criar `RewriteRule` nem
   `Redirect` para `/api/`. O endereço usado é sempre `https://www.pt2vhf.com/...`, que a regra
   de HTTPS e `www` da raiz não redireciona.
5. **Sem contador.** Estes arquivos não passam pelo `download.php` nem registram acesso: a
   tela de apoio não coleta dados de quem a abre.

## Como publicar ou trocar a configuração

A assinatura é feita fora deste repositório, com a ferramenta do Mesh Analyzer
(`tools/pt2vhf_support_signer.py`; ver `docs/support/KEY_MANAGEMENT.md` e
`docs/support/DEPLOYMENT.md` naquele repositório).

1. Na máquina de confiança: `validate`, `sign` e `verify` com a ferramenta.
2. Copiar `support.json` e `support.json.sig` para a pasta `api/` deste repositório.
3. Conferir que o Git guardou os bytes sem conversão (as duas linhas devem trazer `-text`):

   ```bash
   git add api/support.json api/support.json.sig
   git ls-files --eol api/
   ```

4. Conferir a assinatura a partir do que foi para o Git, e não do arquivo de origem:

   ```bash
   git show :api/support.json > conferir.json
   git show :api/support.json.sig > conferir.sig
   python3 tools/pt2vhf_support_signer.py verify conferir.json conferir.sig
   ```

5. Um único commit com os dois arquivos. O push na `main` publica na Hostinger.
6. Conferir no ar, baixando de volta:

   ```bash
   curl -fsS -o no-ar.json https://www.pt2vhf.com/api/support.json
   curl -fsS -o no-ar.sig  https://www.pt2vhf.com/api/support.json.sig
   python3 tools/pt2vhf_support_signer.py verify no-ar.json no-ar.sig
   curl -sI https://www.pt2vhf.com/api/support.json
   ```

   Esperado: `verify` aprova; resposta `200` sem `Location`; `Content-Type: application/json`;
   `Cache-Control: no-cache`; `X-Content-Type-Options: nosniff`.
7. Abrir a tela **Apoie o projeto** em um programa, gerar um Pix e conferir o nome do
   beneficiário no aplicativo do banco.

Para desabilitar as contribuições, publicar do mesmo modo uma configuração assinada com versão
maior e `"enabled": false`. Apagar os arquivos também interrompe, mas não impede que um par
antigo seja republicado.

## Validação

- Conferido no ar em 02/12/2026, só leitura: `/api/support.json`, `/api/support.json.sig` e
  `/api/` respondem 404; `/.htaccess` responde 403; `updates.json` (mesmo padrão de cabeçalhos
  usado aqui) responde `application/json; charset=utf-8` e `Cache-Control: no-cache`.
- Conferido no clone: com o `api/.gitattributes`, um arquivo com fim de linha do Windows entra
  no Git sem conversão; sem ele, o Git converte.
- **Primeira publicação, conferida no ar em 02/12/2026 (21:46 UTC):** os dois endereços respondem
  `200` sem redirecionamento, com `Content-Type: application/json; charset=utf-8`,
  `Cache-Control: no-cache` e `X-Content-Type-Options: nosniff`. Os arquivos baixados têm os
  mesmos SHA-256 dos assinados (`support.json` `05c19efa…c93276`, `support.json.sig`
  `c011f1e3…31f82c`) e a assinatura Ed25519 confere, pela ferramenta do projeto e pelo OpenSSL.
  `https://pt2vhf.com/api/support.json` (sem `www`) responde 301; os programas usam o endereço
  com `www`.
- **Não validado:** a tela "Apoie o projeto" de um programa instalado lendo esta configuração, e
  colar a chave Pix no aplicativo de um banco e conferir o beneficiário.
