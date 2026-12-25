/*
 * Textos dos programas do site PT2VHF: nome, descrição, recursos,
 * equipamentos suportados e requisitos.
 *
 * Versões, datas e arquivos NÃO ficam aqui: vêm de /updates.json, que é
 * a única fonte de versões (lida também pelos próprios programas para
 * verificar atualizações). Veja o README.
 *
 *   - id:           chave do programa em updates.json (prog, prop, mesh, aprs, sat, sdr, qsl)
 *   - description:  texto ou lista de parágrafos
 *   - features:     recursos principais
 *   - supported:    rádios e equipamentos suportados (opcional)
 *   - requirements: sistema operacional, cabos e interfaces (opcional)
 */
window.PT2VHF_PRODUCTS = [
  {
    id: "prog",
    summary: "Programe, faça backup e gerencie memórias e configurações de rádios Kenwood e Icom.",
    cardSummary: "Ferramenta de configuração de memórias e menus de rádios em ambiente simples e fácil.",
    name: "PT2VHF Prog Tool",
    tagline: "Kenwood TS-2000 e Icom ID-51A Plus2 / ID-880H",
    description: [
      "O PT2VHF Prog Tool é um aplicativo para computador que programa rádios pela porta serial. Na tela inicial você escolhe o fabricante: em Kenwood aparece o TS-2000; em ICOM, o ID-51A Plus2 e o ID-880H.",
      "É para quem quer ler, editar e gravar as memórias e as configurações desses rádios no computador, com backup em arquivo, em vez de programar canal por canal no painel.",
      "No TS-2000 a programação é feita em tempo real pelo CAT: o programa lê e grava as memórias 000-299 e os itens de menu, pode gravar só o que você alterou e confere a gravação com uma releitura. Uma janela de display simula o LCD do rádio, com frequência, S-meter e indicadores atualizados cerca de 5 vezes por segundo.",
      "Os Icom ID-51A Plus2 e ID-880H são programados por clonagem: o programa lê a memória inteira do rádio, você edita os canais no computador e grava a imagem de volta. Tudo o que o programa não edita volta para o rádio exatamente como veio, e os arquivos .icf são os mesmos do software da Icom e do CHIRP.",
      "Os formatos Icom foram conferidos contra o código do CHIRP, mas ainda não houve teste com rádios reais: salve um backup .icf antes da primeira gravação. O programa é software livre, sob a licença GPLv3."
    ],
    features: [
      "TS-2000: memórias 000-299 com frequência, split, modo, shift/offset, tom/CTCSS/DCS, passo, grupo, lockout e nome",
      "TS-2000: menus com descrições e listas de valores, e varredura EX000-EX099 que mostra os menus aceitos sem gravar nada",
      "Leitura e gravação de tudo, só memórias, só menus, só os itens selecionados ou só os alterados, com verificação",
      "Display em tempo real: frequência em 7 segmentos, S-meter (PO na TX), VFO B, RIT/XIT, SPLIT, temas e tela cheia",
      "Icom: frequência, duplex/offset, modo (FM, NFM, AM, NAM, DV), tom/DTCS, passo, skip, bancos A-Z e nomes",
      "Campos D-STAR: UR, RPT1, RPT2, código digital e, no ID-51, o silenciador DSQL/CSQL",
      "Arquivos: projeto .ts2k, CSV para planilhas e .icf (CS-51PLUS2, CS-80/880 e CHIRP)",
      "Porta SIMULADOR para testar sem rádio e log CAT para diagnóstico"
    ],
    supported: [
      { name: "Kenwood TS-2000", detail: "Programação em tempo real via CAT (serial)" },
      { name: "Icom ID-51A Plus2", detail: "Clonagem, com arquivos .icf do CS-51PLUS2 e do CHIRP" },
      { name: "Icom ID-880H", detail: "Clonagem, com arquivos .icf do CS-80/880 e do CHIRP" }
    ],
    requirements: [
      "Windows 10/11 de 64 bits: instalador ou versão portátil, sem precisar instalar Python",
      "Linux: pacote .deb para Ubuntu 22.04+, Debian 12+ e Mint 21+ (usa python3-tk e python3-serial); outras distribuições e macOS pelo .tar.gz, com Python 3.10+ e Tkinter",
      "TS-2000: cabo serial direto (não null-modem) DB-9 ou adaptador USB-serial FTDI/Prolific, na mesma taxa do menu 56 do rádio (padrão 9600, 8N1) e com controle de fluxo RTS/CTS",
      "ID-51A Plus2 / ID-880H: cabo de clonagem/dados do rádio (por exemplo, o OPC-2218LU no ID-51) e o rádio em modo de clonagem",
      "Driver do cabo USB-serial do fabricante (FTDI, Prolific, Silicon Labs ou o do cabo Icom)"
    ],
    icon: "prog"
  },
  {
    id: "aprs-android",
    summary: "Cliente APRS no celular: mapa, mensagens, beacon, tracker em segundo plano e TNC por Bluetooth.",
    cardSummary: "Versão Android do APRS Client, com tracker SmartBeaconing e rádio/TNC por Bluetooth.",
    name: "PT2VHF APRS Client for Android",
    tagline: "APRS no Android 8 ou superior · APRS-IS e RF por Bluetooth, TCP, USB ou áudio",
    description: [
      "Versão para celular do PT2VHF APRS Client. Conecta ao APRS-IS com o servidor que você escolher, calcula o passcode a partir do indicativo e mostra estações e enlaces RF no mapa.",
      "Com um rádio ou TNC KISS pareado por Bluetooth, transmite e recebe por RF. O modo tracker envia a sua posição com SmartBeaconing mesmo com a tela desligada."
    ],
    features: [
        "Escuta APRS com RTL-SDR (só recepção): dongle no celular por USB-OTG, com o app gratuito \"SDR driver\", ou servidor rtl_tcp na rede; frequência APRS padrão do país onde você está (145,570 no Brasil), com troca manual",
        "Compatível com LoRa APRS: trackers, iGates e digipeaters LoRa APRS com TNC KISS por Bluetooth (LE ou clássico) se conectam ao app para enviar e receber posições e mensagens",
        "Notificações por tipo (mensagens pessoais, boletins, CQ, ACK, digi e alertas), cada uma com som próprio, e \"Desistir do ACK e reenviar\" em um toque",
        "iGate (RF ↔ APRS-IS) e digipeater inteligente no próprio celular, ligados pelo TNC (opcionais, desligados por padrão)",
        "TNC KISS por Bluetooth LE (Mobilinkd TNC4, PicoAPRS, trackers LoRa APRS) e, no modo áudio, PTT por RTS/DTR ou CAT (Kenwood, Yaesu, Icom CI-V) por adaptador USB-serial",
        "Ficha da estação com o rádio/aplicativo usado (tabela aprs-deviceid), status Mic-E, PHG, frequência anunciada e caminho; estações Mic-E aparecem no mapa",
        "E-mails e sites no comentário viram links; sons de confirmação (ack) e de pacote repetido pelo digipeater",
        "Janela \"Qual SSID usar?\" com as recomendações de WB4APR, aba Sobre e Salvar sempre visível nas Configurações",
        "Mensagens enviadas sem acentos por padrão, para rádios e clientes que só mostram ASCII",
      "Ficha da estação em tela cheia: recepção nas últimas 24 h (iGates, último salto, RF × APRS-IS), outros SSIDs, caminho do pacote salto a salto, gráficos de clima e telemetria APRS e pacotes brutos",
      "Lista de estações ordenada em um toque por Tipo, Nome, Distância ou Recentes (tocar de novo inverte); ícones do mapa maiores e nítidos, com tamanho Pequeno/Médio/Grande",
      "Mensagens privadas priorizam APRS-IS verificado, com fallback RF; envio interrompido fica marcado com Reenviar; exclusão segura de mensagens e estações",
      "APRS-IS com lista de servidores (padrão soam.aprs2.net) ou servidor próprio, passcode automático e filtro editável (padrão r/4000); as estações do seu indicativo chegam mesmo sem posição",
      "Reconexão automática ao trocar entre Wi-Fi e dados móveis",
      "Mapa OpenStreetMap com estações e enlaces RF comprovados (internet, DMR e D-STAR não contam como RF)",
      "Mensagens: conversas, canal geral (CQ) e boletins, com ACK, novas tentativas e notificações",
      "Botão Enviar beacon e modo tracker com SmartBeaconing em segundo plano",
      "TNC KISS por Bluetooth (Mobilinkd, BTECH UV-Pro, Radtel RT-950 Pro, ICOM ID-5200, Anytone 890 e similares) com monitor ao vivo",
      "Símbolos APRS convencionais nas tabelas primária e alternativa, inclusive overlays; disponíveis offline dentro do app",
      "Restauração da visualização anterior do mapa, preservando centro e zoom, com ação Minha localização",
      "Filtro combinado de estações por indicativo, tipo, fonte APRS-IS/RF, período de recepção e distância",
      "Ordenação ascendente ou descendente por indicativo, tipo, primeira/última recepção e distância, com histórico local",
      "Confirmação de saída, com opção de manter ou interromper o tracker; versão instalada em Configurações → Sobre",
      "Perfis Base, Móvel, Portátil e Somente recepção, com troca rápida no Rastreador",
      "TNC KISS também por TCP na rede local (Dire Wolf e similares), além do Bluetooth",
      "Histórico de mensagens em banco local com retenção configurável; responder com citação, mensagem direta, filtros e busca de indicativo",
      "Meus enlaces RF, recordes de alcance e camada de cobertura no mapa; trilha e painel da estação seguida",
      "Tracklog com cor, espessura, opacidade e retenção configuráveis, separado em trechos por sessão (sem reta entre um dia e outro) e exportável em GPX",
      "Privacidade com ambiguidade de posição, altitude e frequência de voz opcionais e alertas de estações favoritas",
      "API opcional para integração com outros apps, protegida por permissão",
      "Modem AFSK 1200 pelo áudio do celular (cabo, placa de som USB ou Bluetooth), com PTT por VOX ou interface",
      "TNC KISS por USB-OTG: CDC-ACM (Mobilinkd, NinoTNC, rádios com USB), FTDI e CP210x",
      "Aba Logs com todos os pacotes RX/TX, filtros por tipo, detalhes e exportação TXT/CSV",
      "Objetos e itens APRS criados pelo mapa, posição fixa e rotas GPX com distância restante",
      "Modo carro, widget na tela inicial, economia de bateria e backup das configurações",
      "Apagar dados seletivamente: estações por tipo, tracklog, histórico RF, mensagens, logs, objetos e rotas",
      "Atualização automática pela Google Play: ao abrir, o app avisa da versão nova, baixa em segundo plano e pede para reiniciar; reenvio de mensagens visível e configurável"
    ],
    supported: [
      {
        "name": "TNC KISS Bluetooth",
        "detail": "Mobilinkd, BTECH UV-Pro, Radtel RT-950 Pro, ICOM ID-5200 e similares (SPP). Anytone 890 (firmware 1.05): app em Bluetooth e rádio em \"Bluetooth TNC mode\", com APRS ligado e decodificando, GPS travado e o mesmo SSID no rádio e no app"
      },
      {
        "name": "APRS-IS",
        "detail": "Rede aprs2.net ou servidor próprio"
      },
      {
        "name": "TNC KISS TCP",
        "detail": "Dire Wolf ou TNC na rede local"
      },
      {
        "name": "Modem de áudio AFSK 1200",
        "detail": "Celular como TNC, com cabo, placa de som USB ou Bluetooth; PTT por VOX ou interface. Serve para HTs sem TNC"
      },
      {
        "name": "TNC KISS USB-OTG",
        "detail": "CDC-ACM (Mobilinkd, NinoTNC, rádios com USB), FTDI e CP210x"
      }
    ],
    requirements: [
      "Android 8.0 ou superior",
      "Permissões de localização (beacon/tracker), notificações, Bluetooth (TNC), microfone (modem de áudio) e USB (TNC USB-OTG)"
    ],
    icon: "android"
  },
  {
    id: "prop",
    summary: "Analise propagação HF, 6 m, 2 m e 70 cm com dados reais e mapas de calor por região.",
    cardSummary: "Análise de propagação para HF/VHF em tempo real, a partir da sua estação.",
    name: "PT2VHF Prop Tool",
    tagline: "PSK Reporter, WSPR, RBN, NOAA, VOACAP e MUF em uma só análise",
    description: [
      "O PT2VHF Prop Tool mostra evidências de propagação de sua região a partir de recepções observadas e condições de clima espacial. Diferencia observação, medição e estimativa para evitar interpretações equivocadas.",
      "Informe seu indicativo, coordenadas ou Grid Maidenhead e selecione as bandas de interesse. O mapa de calor mostra a concentração geográfica de evidências, e a análise destaca quais bandas têm melhores condições no momento.",
      "Suporta 14 bandas, de 160 m a 70 cm, incluindo 11 m. Consulte a origem dos dados e a confiança associada a cada avaliação. O sistema não garante contatos bidirecionais e não substitui a medição física da estação."
    ],
    features: [
      "Mapa de calor regional com zoom, gradiente de densidade e mapas base offline",
      "PSK Reporter, WSPR.live e Reverse Beacon Network como fontes observacionais independentes",
      "NOAA SWPC: Kp, F10.7, Bz, vento solar e raios X",
      "VOACAP HF local e referências foF2/MUF de ionossondas",
      "Bandas agora, bar-graphs de qualidade, confiança e destaque das condições mais favoráveis",
      "Filtros independentes de fonte e de janela de observação (15, 30 ou 60 minutos)",
      "Destinos geolocalizados, azimute e distância a partir da estação",
      "Assistente local, histórico de tráfego, temas e seis idiomas",
      "Windows 10/11 x64: instalador e portátil com atualização segura via pt2vhf.com"
    ],
    requirements: [
      "Windows 10 ou 11 de 64 bits",
      "Conexão à internet para consultar fontes de propagação e clima espacial",
      "Executável instalado ou portátil; sem necessidade de instalar Node.js ou Python",
      "VOACAP local requer instalação/configuração do motor externo quando utilizado"
    ],
    icon: "prop"
  },
  {
    "id": "mesh",
    "summary": "Analise nós Meshtastic e MeshCore, enlaces RF, mensagens, tráfego e telemetria.",
    "cardSummary": "Converse com outras pessoas e analise como as redes estão se comportando: enlaces RF, tráfego, telemetria etc. Compatível com Meshtastic e MeshCore.",
    "name": "PT2VHF Mesh Analyzer",
    "tagline": "Entenda o que acontece na sua rede mesh — do rádio ao mapa",
    "videos": [
      {"id": "Pxrysh7hVQg", "start": 2, "title": "PT2VHF Mesh Analyzer | See What Your Meshtastic & MeshCore Network Really Hears (Free)"},
      {"id": "CGh45gIpDag", "title": "Meshtastic x MeshCore em emergências: qual funciona quando tudo cai?"}
    ],
    "description": [
      "O PT2VHF Mesh Analyzer é um aplicativo independente de monitoramento e análise de redes mesh. Ele reúne dados de rádios Meshtastic e integrações MeshCore em um banco SQLite próprio, sem depender do MeshMonitor.",
      "Conecte seu rádio por USB/serial, Bluetooth LE ou Wi-Fi/TCP; use MQTT para monitoramento somente de recepção. Veja no mapa os nós, a atividade de rádio e os enlaces observados, distinguindo evidências de RF direto de caminhos inferidos.",
      "Além de observar a rede, o aplicativo oferece mensagens, consultas aos nós, traceroute, telemetria, automações e relatórios em Windows, Linux e macOS."
    ],
    "features": [
      "Conexões USB/serial, Bluetooth LE e Wi-Fi/TCP; MQTT somente para recepção",
      "Mapa de nós, enlaces RF, topologia, relevo e camadas meteorológicas",
      "Nós com nomes, favoritos, RSSI, SNR e histórico de atividade",
      "Mensagens em canais e privadas, com indicadores conforme os retornos do rádio",
      "Traceroute, Ping, Node Info, posição e telemetria, individualmente ou em lote",
      "Estatísticas, análise de tráfego, exportações e relatórios PDF",
      "Automações periódicas para consultas e diagnóstico da malha",
      "Recursos Meshtastic e MeshCore com configurações por conexão",
      "Banco SQLite independente, backup e atualização pelo site oficial",
      "Temas de interface e seleção de idioma"
    ],
    "icon": "mesh"
  },
  {
    id: "aprs",
    summary: "Monitore estações, mensagens e rotas APRS por RF e APRS-IS.",
    cardSummary: "Cliente de APRS com conexão pela internet e por rádio/TNC.",
    name: "PT2VHF APRS Client",
    tagline: "APRS no mapa, via RF ou internet",
    description:
      "Veja estações, objetos e mensagens APRS em tempo real. Conecte-se a um TNC/KISS ou ao APRS-IS, envie beacons e troque mensagens.",
    features: [
      "Mapas OSM/satélite, radar meteorológico, relevo e trilhas",
      "APRS-IS e TNC KISS por serial ou TCP, beacons por RF e Internet",
      "Topologia: estações, digipeaters, iGates e enlaces RF históricos",
      "Mensagens privadas e CQ, ACK/REJ e automações de resposta",
      "Estatísticas, relatórios PDF e exportações geográficas",
      "Interface multilíngue, web local/LAN e atualização segura por pt2vhf.com"
    ],
    icon: "aprs"
  },
  {
    id: "sat",
    summary: "Rastreie satélites amadores, preveja passagens e controle o TS-2000 via CAT.",
    cardSummary: "Rastreamento de satélites e da ISS com controle do rádio via CAT/Serial. Para Windows, Linux, macOS e Android.",
    name: "PT2VHF Sat Tool",
    tagline: "Satélites amadores, passagens e CAT para o Kenwood TS-2000",
    description: [
      "Acompanhe satélites de radioamador com mapa orbital, dados TLE/OMM, previsões de passagens e frequências para operar os modos disponíveis.",
      "Integração CAT com o Kenwood TS-2000 para compensação Doppler em recepção e transmissão. O acompanhamento automático requer conexão serial e validação com o equipamento real."
    ],
    features: [
      "Mapa orbital, posições, satélites favoritos e calendário de passagens AOS/TCA/LOS",
      "Perfis de frequência e transponder de satélites amadores",
      "Controle CAT do Kenwood TS-2000 e acompanhamento Doppler",
      "Estação configurável por coordenadas e Grid Locator Maidenhead",
      "Diagnóstico de frequências previstas e leituras reais do rádio",
      "Atualização de dados orbitais e frequências",
      "Auto CAT contínuo: FA/FB enviados e confirmados por leitura do rádio, sem acionar PTT",
      "Elementos orbitais CelesTrak (OMM/TLE) e transponders SatNOGS, com mapa offline",
      "Instalador e portátil EXE com atualização segura via pt2vhf.com (tamanho e SHA-256 verificados)",
      "RTL-SDR embutido para RX: detecção automática, Doppler em tempo real, FM/SSB/CW, áudio, waterfall e gravação das passagens",
      "Yaesu FT-817/818/857/897 e Hamlib rigctld para RX/TX; telemetria por AFSK 1200, SoundModem (KISS), satnogs-decoders e envio ao SatNOGS",
      "RTL-SDR plug and play (driver/permissões instalados pelo programa), CAT autodetectado, qualidade da passagem em estrelas e popup com informações do satélite"
    ],
    supported: [
      { name: "Kenwood TS-2000", detail: "Controle CAT pela porta serial" },
      { name: "Satélites de radioamador", detail: "Catálogo orbital e frequências de operação" }
    ],
    requirements: [
      "Windows 10 (1809+) ou 11 x64, Linux x64 (Ubuntu 22.04+ ou equivalente) ou macOS 14+ Apple Silicon",
      "Para CAT: cabo serial e configuração compatível com o TS-2000",
      "Ajustes automáticos devem ser validados no rádio físico antes do uso operacional"
    ],
    icon: "sat"
  },
  {
    id: "sdr",
    summary: "Receptor SDR com LCD interativo, scanner, APRS, ADS-B, AIS e sondas meteorológicas; exportação de rastros e diagnóstico RS41.",
    cardSummary: "Receptor SDR com LCD, seleção de bandas, scanner, APRS e painéis de tráfego e sondas meteorológicas.",
    name: "PT2VHF SDR Tool",
    tagline: "RTL-SDR, rtl_tcp e SoapySDR · NFM, WFM, AM, SSB e CW · scanner e APRS",
    description: [
      "O PT2VHF SDR Tool transforma um RTL-SDR (ou outro receptor SDR) num rádio de escuta completo no computador. A interface imita o painel de um rádio, com display LCD de 7 segmentos, S-meter, VFO A/B e teclas de memória, e traz um waterfall no estilo KiwiSDR para ver a banda inteira de uma vez.",
      "Para quem gosta de escutar, vem com memórias prontas (marítimo, PX, rádio comunicador, aviação, satélites e modos digitais) e um scanner que varre faixas inteiras pelo espectro, descobre as frequências ativas da sua região e pode gravar cada transmissão automaticamente.",
      "Também decodifica APRS (posição, Mic-E, telemetria e estações meteorológicas), DTMF e CTCSS, e traz um assistente que acerta a sintonia de fonias SSB pelos harmônicos da voz, identifica o modo do sinal e ajusta o filtro sozinho. Dá para voltar no tempo e reouvir os últimos segundos da faixa e ouvir vários canais ao mesmo tempo."
    ],
    features: [
      "v0.13.0: display LCD com tamanho manual ajustável de 50% a 150% e persistência da última escala escolhida, sem deformar os indicadores",
      "v0.13.0: teclas de banda incompatíveis com o SDR atual ocultadas e grade de até cinco colunas reorganizada automaticamente",
      "v0.13.0: abas Decodificação e Ferramentas reorganizadas; transcrição com popup destacado exibindo apenas texto",
      "v0.12.0: IA neural RNNoise para remover ruído da voz em NFM/AM/SSB, com controle da intensidade e processamento em segundo plano; não altera IQ/APRS/DTMF",
      "v0.12.0: Sinal fraco combina NB, NR e AGC com RNNoise quando disponível; pode ser desligado sem perder as configurações anteriores",
      "v0.12.0: transcrição de áudio ao vivo e de gravações com faster-whisper/CTranslate2 locais, seleção de idioma e modelo tiny/base/small, histórico de frequência/modo/indicativos e exportação CSV",
      "v0.12.0: download do modelo Whisper somente quando solicitado pelo operador; depois a transcrição funciona offline e o áudio nunca sai do computador",
      "v0.11.0: LCD totalmente redimensionável sem cortes, botões de bandas em 5 colunas à direita da frequência, acima do S-meter",
      "v0.11.0: S-meter sem sete barras fixas; somente apresenta leitura quando houver amostras IQ recentes, com barras proporcionais e dBFS/dBm no tooltip",
      "v0.11.0: RS41 com frequência central do IQ corrigida para 0 Hz e máscara do demodulador FSK de -5 a +5 kHz; depende de fsk_demod/rs41mod e ainda requer teste RF real",
      "v0.10.0: ADS-B, AIS e Sondas Meteorológicas em abas próprias; APRS/DTMF/CTCSS no Scanner e iGate RX retirado da interface",
      "v0.10.0: teclas de seleção de bandas integradas ao LCD, preservando modos, temas e avisos de faixa do receptor",
      "v0.10.0: diagnóstico de RS41 com contadores de IQ, quadros com/sem GPS, erros dos decodificadores e captura de IQ de 20 s; requer fsk_demod e rs41mod externos, sem homologação RF real",
      "v0.10.0: mapas OSM com rastros e exportação GPX/KML/CSV; ADS-B e AIS são alimentados por decodificadores externos",
      "Display LCD de rádio: frequência em 7 segmentos, S-meter, VFO A/B, sintonia pela roda do mouse em cada dígito e 5 temas",
      "Waterfall e espectro no estilo KiwiSDR: clique para sintonizar, passband arrastável, zoom, níveis automáticos e paletas",
      "Modos NFM, WFM, AM, USB, LSB, CW, DSB e RAW, com AGC, squelch, noise blanker, redução de ruído, notch e equalizador de 8 bandas",
      "Memórias com categorias, plano de bandas, importação e exportação no CSV do CHIRP e teclas de favoritos",
      "Memórias prontas: marítimo VHF, PX (40 canais), FRS/PMR446, aviação, ISS e satélites, FT8/FT4/WSPR e sinais horários",
      "Scanner por espectro: varre faixas inteiras, descobre frequências ativas, para e escuta, com canal prioritário e bloqueio de frequências",
      "Gravação automática de cada transmissão, além de gravação de áudio e IQ (compatível com SDR# e SDR++)",
      "Decodificação APRS/AX.25 1200 bd com distância e azimute, DTMF e CTCSS com tom squelch",
      "Fontes: RTL-SDR (Bias-T e amostragem direta para HF), rtl_tcp em rede, SoapySDR, arquivos IQ e simulador para testar sem hardware",
      "Assistente de sintonia: auto-sintonia SSB pelos harmônicos da voz, detecção automática de modo e banda lateral e filtro ajustado à largura do sinal",
      "Voltar no tempo (reouvir os últimos 10–60 s de qualquer frequência da faixa) e até 4 receptores extras ao mesmo tempo",
      "Transcrição local opcional das transmissões gravadas e atualização automática segura por www.pt2vhf.com (tamanho e SHA-256 verificados)",
      "Modo AUTO, auto-sintonia ao selecionar uma transmissão, teclas ◀ ▶ para a transmissão vizinha e modos clicáveis no display",
      "Interface em três níveis (Essencial, Intermediário, Avançado), gravação VOX com pré-gravação e interface web local/LAN com display, waterfall, APRS e áudio no navegador",
      "RTL-SDR robusto: reconexão automática, aviso de faixa sem suporte, driver RTL-SDR Blog (V4) e preparo do driver WinUSB pelo próprio programa",
      "Abas superiores no padrão PT2VHF, com cabeçalho de versão/atualização, Ligar/Desligar e relógio UTC; reconecta o receptor ao abrir e modo apresentação (F11) em tela cheia"
    ],
    supported: [
      { name: "RTL-SDR", detail: "Dongles R820T/R828D, incluindo RTL-SDR Blog V3 (HF por amostragem direta) e V4/V4L (HF pelo conversor interno)" },
      { name: "rtl_tcp", detail: "Receptor RTL-SDR remoto pela rede" },
      { name: "SoapySDR", detail: "Airspy, HackRF, SDRplay, LimeSDR e outros (com o SoapySDR instalado)" },
      { name: "Arquivos IQ", detail: "Gravações WAV I/Q do SDR#, do SDR++ e do próprio programa" }
    ],
    requirements: [
      "Para transcrever: baixe pelo programa um modelo Whisper (tiny/base/small) uma única vez com Internet; o reconhecimento posterior é local e não envia áudio",
      "IA RNNoise incluída no instalador Windows, otimizada para voz, não para música, dados ou CW",
      "Windows 10/11 de 64 bits: instalador ou versão portátil; download contado pelo site oficial",
      "Decodificadores RS41 (fsk_demod e rs41mod) e AIS (AIS-catcher) já vêm embarcados no Windows, Linux e macOS",
      "RTL-SDR com driver WinUSB (o instalador e o menu Ajuda → Preparar RTL-SDR instalam; o Zadig também serve)",
      "Antena adequada à faixa; para HF, RTL-SDR com amostragem direta ou upconverter",
      "Linux x86_64: pacote .deb (Ubuntu 22.04+ / Mint 21+) ou .tgz; macOS 13+ Apple Silicon (M1 ou superior) em .dmg, sem assinatura da Apple: na primeira abertura, clique com o botão direito no app e escolha Abrir"
    ],
    icon: "sdr"
  },
  {
    id: "qsl",
    summary: "Gerencie seus contatos de radioamador: log completo, confirmações QSL, diplomas, sincronização com QRZ.com, LoTW, eQSL e Club Log, estatísticas e relatórios.",
    cardSummary: "Gerenciador de contatos e confirmações QSL, com sincronização, diplomas e estatísticas.",
    name: "PT2VHF QSL Manager",
    tagline: "Seu log no computador, sincronizado com QRZ.com, LoTW, eQSL e Club Log",
    description: [
      "O PT2VHF QSL Manager guarda todo o seu log de radioamador num banco local, no seu computador. Importe arquivos ADIF, ADX, Cabrillo, EDI e CSV ou baixe direto do QRZ.com, LoTW, eQSL e Club Log: contatos repetidos são ignorados e as confirmações QSL são atualizadas.",
      "Insira, edite e apague contatos, envie e sincronize o log com cada plataforma (o LoTW pelo TQSL da ARRL) e acompanhe o que já foi enviado e confirmado. Logs de várias estações convivem no mesmo banco.",
      "Clique num indicativo, país ou quadrícula para ver tudo o que você fez com ele, inclusive a foto e os dados da estação no QRZ.com. A aba QSL mostra confirmações, diplomas (DXCC, WAZ, WAS, WPX, VUCC, IOTA) e o que falta confirmar.",
      "Estatísticas completas, propagação ao longo dos meses, saúde do log, relatórios em PDF e backup completo com restauração."
    ],
    features: [
      "Contatos: inserir, editar e apagar, com país, DXCC e zonas completados automaticamente",
      "Importação de ADIF, ADX, Cabrillo, EDI e CSV com progresso, sem duplicar contatos",
      "Plataformas: baixar, enviar e sincronizar com QRZ.com, LoTW (via TQSL), eQSL e Club Log, a partir de 1980",
      "Status de QSL (papel, LoTW, eQSL), diplomas e lista do que falta confirmar",
      "Fichas de indicativos, países e quadrículas, com foto e dados do QRZ.com/HamQTH",
      "20 estatísticas detalhadas, propagação, comparação de períodos, concursos e saúde do log",
      "Gráficos interativos, filtros recolhidos, painéis salvos e relatórios em PDF",
      "Backup completo (.qslbackup) com senhas opcionais protegidas, restauração e backup automático",
      "Atualização automática pelo site oficial e interface em português, inglês e espanhol"
    ],
    requirements: [
      "Windows 10/11 de 64 bits: instalador ou versão portátil",
      "Linux e macOS: temporariamente fora desta versão; voltam nas próximas",
      "Envio ao LoTW: TQSL da ARRL instalado, com certificado e Station Location configurados",
      "Internet só para as plataformas, os dados das estações e as atualizações em www.pt2vhf.com"
    ],
    icon: "qsl"
  }
];
