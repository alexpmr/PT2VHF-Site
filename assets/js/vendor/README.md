# Bibliotecas de terceiros copiadas para o site

Arquivos copiados **sem nenhuma alteração** dos pacotes oficiais. O site não usa CDN para eles: são servidos de
`www.pt2vhf.com`, como o resto do site.

## qrcode-generator 2.0.4

- **Uso:** desenhar no navegador o QR Code do Pix da página `/apoie` (PT2VHF Support). O conteúdo do QR Code (o
  Pix Copia e Cola) é montado por `assets/js/support.js`; a biblioteca só converte o texto em módulos claros e escuros.
  Nenhum dado sai do navegador.
- **Autor e licença:** Kazuhiko Arase, licença MIT (aviso de copyright e licença no início do arquivo).
- **Origem:** pacote npm `qrcode-generator@2.0.4`, <https://registry.npmjs.org/qrcode-generator/-/qrcode-generator-2.0.4.tgz>,
  repositório <https://github.com/kazuhikoarase/qrcode-generator>. Versão publicada em 2025.
- **Integridade do pacote (npm):** `sha512-mZSiP6RnbHl4xL2Ap5HfkjLnmxfKcPWpWe/c+5XxCuetEenqmNFf1FH/ftXPCtFG5/TDobjsjz6sSNL0Sr8Z9g==`
  (conferida contra o registro do npm em 03/12/2026).
- **Arquivo:** `qrcode-generator-2.0.4.js` = `package/dist/qrcode.js` do pacote, SHA-256
  `79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c`. O teste `scripts/test_support_pix.cjs` confere esse
  SHA-256, para nenhuma alteração passar despercebida.
- **Por que esta:** o codificador de QR Code do ReportLab, usado pela implementação de referência (PT2VHF Mesh Analyzer
  v0.7.0), é um porte desta mesma biblioteca. Para o exemplo do Banco Central, as duas produzem a mesma matriz (teste
  `QR Code igual ao do codificador da referência`). Não faz acesso à rede, não usa `eval` e não mexe na página.
