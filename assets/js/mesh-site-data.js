/* Recursos e galeria Mesh Analyzer, em 7 idiomas. */
window.PT2VHF_MESH_SITE = {
  "pt": {
    "summary": "Analise nós Meshtastic e MeshCore, enlaces RF, mensagens, tráfego e telemetria.",
    "tagline": "Entenda sua rede mesh, do rádio ao mapa",
    "description": [
      "PT2VHF Mesh Analyzer é um aplicativo independente para monitorar e analisar redes mesh. Mantém um banco de dados SQLite próprio para reunir informações de rádios Meshtastic e integrações MeshCore, sem depender do MeshMonitor.",
      "Conecte um rádio por USB/serial, Bluetooth LE ou Wi-Fi/TCP. MQTT pode ser usado para recepção de dados. O mapa permite observar nós, atividade e enlaces de rádio, diferenciando comunicação RF comprovada de rotas inferidas.",
      "Além do monitoramento, dispõe de mensagens, consultas a nós, Ping, Traceroute, telemetria, automações, estatísticas e relatórios para Windows, Linux e macOS."
    ],
    "features": [
      "Conexões USB/serial, Bluetooth LE e Wi-Fi/TCP; MQTT somente para recepção",
      "Mapa de nós, enlaces RF, topologia, relevo e camadas meteorológicas",
      "Lista de nós, favoritos, RSSI, SNR e última atividade",
      "Mensagens privadas e de canais com indicadores conforme os retornos do rádio",
      "Node Info, posição, telemetria, Ping e Traceroute, individualmente ou em lote",
      "Histórico de tráfego, estatísticas, exportação e relatórios PDF",
      "Automações periódicas para consultas e diagnóstico da rede",
      "Recursos Meshtastic e MeshCore com perfis por conexão",
      "Banco SQLite próprio, backup, diagnóstico e atualizações pelo site oficial",
      "Mapa interativo: localização geográfica, marcadores de nós, enlaces RF observados e filtros de visualização para estudar cobertura e conectividade.",
      "Mensagens: canal primário, canais adicionais, conversas privadas, pesquisa histórica, filtros e indicação temporal de envio e recebimento.",
      "Inventário de nós: apelido, nome longo e curto, função, hardware, saltos, bateria, tensão, distância, SNR e horários das últimas interações e posições.",
      "Gerenciamento de conexões: múltiplos perfis USB/Serial, Wi-Fi/TCP, BLE e MQTT com ativação, desativação e descoberta automática quando compatível.",
      "Ranking RF: pares com comunicação direta, distâncias compatíveis, observações registradas, SNR e diagnóstico de elegibilidade.",
      "Estatísticas de chat: total de mensagens, nós participantes e ranking de interações no canal primário.",
      "Filtros de estatísticas: visão geral, rede, RF, routing, tráfego, consultas, chat, energia, repetidores, topologia e MeshCore.",
      "Relatórios e exportação: geração de PDF e CSV para documentação das análises de rede."
    ],
    "historyTitle": "Changelog — últimas 5 versões",
    "videoText": {"play":"Assistir ao vídeo","note":"Os vídeos só são carregados do YouTube quando você clica.","open":"Abrir no YouTube"},
    "signing": {"label":"Assinatura de código (Windows):","status":"Em implantação: as versões atuais ainda não são assinadas.","policy":"Política de assinatura de código"},
    "historyIntro": "Novidades e correções documentadas no changelog oficial do projeto.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Mensagens que não se perdem e planejamento conferido pela malha",
        "changes": [
          "A mensagem fica gravada ao enviar, espera o rádio conectar e continua sendo reenviada por até 72 horas, mesmo que você feche o programa. As que o rádio guardou são recebidas ao conectar.",
          "Texto longo sai dividido em blocos numerados. Dá para reagir com emoji também no MeshCore.",
          "Configurações prontas para o rádio, precisão da posição por canal, ping, Guardar e encaminhar, room servers e administração de repetidores MeshCore.",
          "No mapa, pacotes andando pelas linhas, todo o período por padrão e um desenho do rádio junto ao modelo do nó.",
          "No planejamento, a previsão é comparada com os enlaces que a sua rede já ouviu, o melhor ponto é escolhido pela cobertura e os PDFs mostram as ruas."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Atualização automática mais confiável no Windows",
        "changes": [
          "O botão do cabeçalho mostra cada etapa, e um atualizador separado confere o pacote antes de instalar. Se falhar, a próxima abertura mostra o motivo.",
          "Abrir o programa de novo traz para a frente a janela já aberta."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Conversão automática de emoticons",
        "changes": [
          "Em canais e conversas privadas, :) vira 🙂 e :( vira 🙁 enquanto você digita. O contador acompanha os bytes do texto convertido."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Idioma no cabeçalho e seis idiomas novos",
        "changes": [
          "Novo botão de idioma no canto superior direito, com bandeira e nome, como no PT2VHF APRS Client. No acesso pela rede, cada visitante escolhe o seu idioma.",
          "Seis idiomas novos: alemão, francês, italiano, polonês, malaio e turco, além de português, inglês e espanhol. A interface inteira está traduzida."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Botão Apresentação, atualização com prioridade e correção do apelido",
        "changes": [
          "Mapa: novo botão Apresentação, entre Enquadrar e Atualizar, deixa o aplicativo em tela cheia, como o F11 do navegador. Funciona na janela do aplicativo e no acesso pela rede. Para sair, tecle Esc ou clique no mesmo botão.",
          "Corrigido o erro \"Token de segurança inválido\" ao dar um apelido quando a página tinha ficado aberta enquanto o aplicativo reiniciava.",
          "Windows: só a gravação de firmware adia a atualização automática. Consultas ao rádio, Mesh Gateway e análise de cobertura não seguram mais a instalação.",
          "O botão Apoie o projeto aparece também no acesso pela rede, mesmo sem senha, e abre a página oficial de apoio."
        ]
      }
    ],
    "captions": {
      "map": "Mapa da malha — nós, enlaces RF e topologia visualizados sobre Brasília e região",
      "messages": "Mensagens — canal primário, conversas privadas, pesquisa e confirmações",
      "nodes": "Nós — apelidos, modelos, saltos, bateria, distância, SNR e atividade",
      "connections": "Conexões — perfis de rádios USB/Serial, Wi-Fi/TCP e descoberta automática",
      "rf": "Estatísticas — ranking de enlaces RF e critérios de elegibilidade",
      "chat": "Estatísticas — chat, mensagens e ranking de interações"
    },
    "galleryIntro": "Capturas reais da versão 0.6.58 em funcionamento, mostrando operações e análises da malha."
  },
  "en": {
    "summary": "Analyze Meshtastic and MeshCore nodes, RF links, traffic, messages and telemetry.",
    "tagline": "Understand your mesh network, from radio to map",
    "description": [
      "PT2VHF Mesh Analyzer is a standalone mesh-network monitoring and analysis application. It uses its own SQLite database for data collected from Meshtastic radios and MeshCore integrations, independently of MeshMonitor.",
      "Connect a radio via USB/serial, Bluetooth LE or Wi-Fi/TCP. MQTT supports receive-only monitoring. See nodes, activity and observed radio links on the map, distinguishing confirmed RF observations from inferred routes.",
      "Additional features include messages, node queries, Ping, Traceroute, telemetry, automation, statistics and reports on Windows, Linux and macOS."
    ],
    "features": [
      "USB/serial, Bluetooth LE and Wi-Fi/TCP; receive-only MQTT",
      "Node maps, RF links, network topology, terrain and weather overlays",
      "Node lists, favorites, RSSI, SNR and last activity",
      "Channel and private messages with radio-dependent delivery indicators",
      "Node Info, position, telemetry, Ping and Traceroute, individually or in batches",
      "Traffic history, statistics, data exports and PDF reports",
      "Scheduled automations for queries and network diagnostics",
      "Meshtastic and MeshCore features with per-connection profiles",
      "Independent SQLite database, backups, diagnostics and official-site updates",
      "Interactive map: node locations, observed RF links and display filters for coverage and network-connectivity analysis.",
      "Messages: primary and secondary channels, private conversations, history search, filters and relative time labels.",
      "Node inventory: nickname, long and short names, role, hardware, hops, battery, voltage, distance, SNR, last interaction and last position.",
      "Connection management: multiple USB/Serial, Wi-Fi/TCP, BLE and MQTT profiles with connect/disconnect and automatic discovery where supported.",
      "RF ranking: directly observed links, compatible distances, recorded observations, SNR and eligibility diagnostics.",
      "Chat analytics: message totals, participating nodes and most active nodes on the primary channel.",
      "Statistics panels: overview, network, RF, routing, traffic, queries, chat, energy, repeaters, topology and MeshCore.",
      "Reports and exports: PDF and CSV output for documenting network analysis."
    ],
    "historyTitle": "Changelog — last 5 versions",
    "videoText": {"play":"Watch the video","note":"Videos load from YouTube only when you click.","open":"Open on YouTube"},
    "signing": {"label":"Code signing (Windows):","status":"Being set up: current releases are not signed yet.","policy":"Code signing policy"},
    "historyIntro": "Updates and fixes documented in the official project changelog.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Messages that do not get lost, and planning checked against the mesh",
        "changes": [
          "A message is saved when you send it, waits for the radio to connect and keeps being resent for up to 72 hours, even if you close the program. Messages held by the radio are received on connection.",
          "Long text is split into numbered parts. Emoji reactions now work on MeshCore too.",
          "Ready-made radio setups, position precision per channel, ping, Store & Forward, room servers and MeshCore repeater administration.",
          "On the map, packets move along the lines, the whole period is shown by default and a drawing of the radio appears next to the node model.",
          "In planning, the forecast is compared with links your network has already heard, the best site is chosen by coverage and the PDFs show streets."
        ]
      },
      {
        "version": "0.7.8",
        "title": "More reliable automatic updates on Windows",
        "changes": [
          "The header button shows each step, and a separate updater checks the package before installing. If it fails, the next start shows why.",
          "Opening the program again brings the existing window to the front."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Automatic emoticon conversion",
        "changes": [
          "In channels and direct messages, :) becomes 🙂 and :( becomes 🙁 as you type. The counter shows the byte count of the converted text."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Language in the header and six new languages",
        "changes": [
          "New language button in the top right corner, with flag and name, as in the PT2VHF APRS Client. Over network access, each visitor picks their own language.",
          "Six new languages: German, French, Italian, Polish, Malay and Turkish, besides Portuguese, English and Spanish. The whole interface is translated."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Presentation button, updates take priority and nickname fix",
        "changes": [
          "Map: the new Presentation button, between Fit and Refresh, puts the app in full screen, like F11 in a browser. It works in the app window and over network access. Press Esc or click the same button to exit.",
          "Fixed the \"Token de segurança inválido\" (invalid security token) error when setting a nickname on a page left open while the app restarted.",
          "Windows: only firmware flashing delays the automatic update. Radio queries, the Mesh Gateway and coverage analysis no longer hold the installation.",
          "The Support the project button now also appears over network access, even without the password, and opens the official support page."
        ]
      }
    ],
    "captions": {
      "map": "Mesh map — nodes, RF links and topology around Brasília",
      "messages": "Messages — primary channel, private conversations, search and acknowledgments",
      "nodes": "Nodes — nicknames, hardware, hops, battery, distance, SNR and activity",
      "connections": "Connections — USB/Serial and Wi-Fi/TCP radio profiles and automatic discovery",
      "rf": "Statistics — RF-link ranking and eligibility criteria",
      "chat": "Statistics — chat messages and interaction rankings"
    },
    "galleryIntro": "Real screenshots of version 0.6.58 in use, showing mesh operations and network analysis."
  },
  "es": {
    "summary": "Analice nodos Meshtastic y MeshCore, enlaces RF, tráfico, mensajes y telemetría.",
    "tagline": "Comprenda su red mesh, de la radio al mapa",
    "description": [
      "PT2VHF Mesh Analyzer es una aplicación independiente para supervisar y analizar redes mesh. Almacena datos de radios Meshtastic e integraciones MeshCore en su propia base SQLite, sin depender de MeshMonitor.",
      "Conecte una radio por USB/serie, Bluetooth LE o Wi-Fi/TCP; MQTT permite supervisión solo de recepción. El mapa muestra nodos, actividad y enlaces observados, distinguiendo enlaces RF comprobados de rutas inferidas.",
      "También ofrece mensajes, consultas de nodos, Ping, Traceroute, telemetría, automatizaciones, estadísticas e informes en Windows, Linux y macOS."
    ],
    "features": [
      "USB/serie, Bluetooth LE y Wi-Fi/TCP; MQTT solo para recepción",
      "Mapa de nodos, enlaces RF, topología, relieve y meteorología",
      "Lista de nodos, favoritos, RSSI, SNR y última actividad",
      "Mensajes de canal y privados con indicadores según la radio",
      "Node Info, posición, telemetría, Ping y Traceroute individuales o en lote",
      "Historial de tráfico, estadísticas, exportaciones e informes PDF",
      "Automatizaciones periódicas para consultas y diagnósticos",
      "Funciones Meshtastic y MeshCore con perfiles por conexión",
      "Base SQLite independiente, copias de seguridad y actualizaciones oficiales",
      "Mapa interactivo: ubicaciones de nodos, enlaces RF observados y filtros para analizar cobertura y conectividad.",
      "Mensajes: canal primario y otros canales, conversaciones privadas, búsqueda histórica, filtros y marcas de tiempo relativas.",
      "Inventario de nodos: apodo, nombres largo y corto, función, hardware, saltos, batería, tensión, distancia, SNR, última interacción y posición.",
      "Gestión de conexiones: varios perfiles USB/serie, Wi-Fi/TCP, BLE y MQTT, con conexión, desconexión y búsqueda automática compatible.",
      "Ranking RF: enlaces directos observados, distancias compatibles, registros, SNR y diagnóstico de elegibilidad.",
      "Estadísticas de chat: número de mensajes, nodos participantes y ranking de actividad en el canal primario.",
      "Paneles de estadísticas: resumen, red, RF, rutas, tráfico, consultas, chat, energía, repetidores, topología y MeshCore.",
      "Informes y exportación: salida PDF y CSV para documentar el análisis de la red."
    ],
    "historyTitle": "Changelog — últimas 5 versiones",
    "videoText": {"play":"Ver el vídeo","note":"Los vídeos solo se cargan desde YouTube cuando hace clic.","open":"Abrir en YouTube"},
    "signing": {"label":"Firma de código (Windows):","status":"En implantación: las versiones actuales todavía no están firmadas.","policy":"Política de firma de código"},
    "historyIntro": "Novedades y correcciones del registro oficial del proyecto.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Mensajes que no se pierden y planificación comprobada con la malla",
        "changes": [
          "El mensaje se guarda al enviarlo, espera a que la radio se conecte y se sigue reenviando hasta 72 horas, aunque cierre el programa. Los que guardó la radio se reciben al conectar.",
          "El texto largo se divide en partes numeradas. También se puede reaccionar con emoji en MeshCore.",
          "Configuraciones listas para la radio, precisión de la posición por canal, ping, Store & Forward, room servers y administración de repetidores MeshCore.",
          "En el mapa, los paquetes se mueven por las líneas, se muestra todo el período por defecto y aparece un dibujo de la radio junto al modelo del nodo.",
          "En la planificación, la previsión se compara con los enlaces que su red ya escuchó, el mejor punto se elige por la cobertura y los PDF muestran las calles."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Actualización automática más fiable en Windows",
        "changes": [
          "El botón del encabezado muestra cada etapa y un actualizador separado comprueba el paquete antes de instalar. Si falla, el siguiente inicio muestra el motivo.",
          "Abrir el programa de nuevo trae al frente la ventana ya abierta."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Conversión automática de emoticonos",
        "changes": [
          "En canales y mensajes privados, :) se convierte en 🙂 y :( en 🙁 al escribir. El contador muestra los bytes del texto convertido."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Idioma en la cabecera y seis idiomas nuevos",
        "changes": [
          "Nuevo botón de idioma en la esquina superior derecha, con bandera y nombre, como en el PT2VHF APRS Client. En el acceso por la red, cada visitante elige su idioma.",
          "Seis idiomas nuevos: alemán, francés, italiano, polaco, malayo y turco, además de portugués, inglés y español. Toda la interfaz está traducida."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Botón Presentación, actualización con prioridad y corrección del apodo",
        "changes": [
          "Mapa: el nuevo botón Presentación, entre Encuadrar y Actualizar, pone la aplicación en pantalla completa, como F11 en el navegador. Funciona en la ventana de la aplicación y en el acceso por la red. Para salir, pulse Esc o el mismo botón.",
          "Corregido el error \"Token de segurança inválido\" (token de seguridad no válido) al poner un apodo cuando la página había quedado abierta mientras la aplicación se reiniciaba.",
          "Windows: solo la grabación de firmware aplaza la actualización automática. Las consultas a la radio, el Mesh Gateway y el análisis de cobertura ya no retienen la instalación.",
          "El botón Apoya el proyecto aparece también en el acceso por la red, incluso sin contraseña, y abre la página oficial de apoyo."
        ]
      }
    ],
    "captions": {
      "map": "Mapa mesh — nodos, enlaces RF y topología en Brasília",
      "messages": "Mensajes — canal primario, mensajes privados, búsqueda y confirmaciones",
      "nodes": "Nodos — apodos, hardware, saltos, batería, distancia, SNR y actividad",
      "connections": "Conexiones — perfiles USB/serie y Wi-Fi/TCP y búsqueda automática",
      "rf": "Estadísticas — clasificación RF y criterios de elegibilidad",
      "chat": "Estadísticas — mensajes de chat y actividad"
    },
    "galleryIntro": "Capturas reales de la versión 0.6.58 en funcionamiento."
  },
  "fr": {
    "summary": "Analysez les nœuds Meshtastic et MeshCore, liaisons RF, trafic, messages et télémétrie.",
    "tagline": "Comprenez votre réseau maillé, de la radio à la carte",
    "description": [
      "PT2VHF Mesh Analyzer est une application autonome de surveillance et d’analyse des réseaux maillés. Elle stocke les données Meshtastic et MeshCore dans sa propre base SQLite, indépendamment de MeshMonitor.",
      "Connectez une radio par USB/série, Bluetooth LE ou Wi-Fi/TCP. MQTT fonctionne en réception uniquement. La carte montre les nœuds, l’activité et les liaisons observées, en séparant les observations RF avérées des routes estimées.",
      "Elle comprend aussi messagerie, requêtes de nœuds, Ping, Traceroute, télémétrie, automatisations, statistiques et rapports sur Windows, Linux et macOS."
    ],
    "features": [
      "USB/série, Bluetooth LE et Wi-Fi/TCP ; MQTT en réception uniquement",
      "Carte des nœuds, liaisons RF, topologie, relief et météo",
      "Liste des nœuds, favoris, RSSI, SNR et activité récente",
      "Messages privés et de canal avec indicateurs selon la radio",
      "Node Info, position, télémétrie, Ping et Traceroute, seuls ou en lots",
      "Historique du trafic, statistiques, exports et rapports PDF",
      "Automatisations périodiques pour les diagnostics",
      "Fonctions Meshtastic et MeshCore avec profils par connexion",
      "Base SQLite indépendante, sauvegardes et mises à jour officielles",
      "Carte interactive : positions des nœuds, liaisons RF observées et filtres pour analyser couverture et connectivité.",
      "Messagerie : canal principal et autres canaux, messages privés, recherche dans l'historique, filtres et dates relatives.",
      "Inventaire : surnoms, noms long et court, rôle, matériel, sauts, batterie, tension, distance, SNR et derniers échanges/positions.",
      "Connexions : plusieurs profils USB/série, Wi-Fi/TCP, BLE et MQTT, avec activation et détection automatique lorsqu'elle est disponible.",
      "Classement RF : liaisons directes, distances compatibles, observations, SNR et diagnostic d'éligibilité.",
      "Statistiques des messages : volume, participants et nœuds les plus actifs sur le canal principal.",
      "Statistiques : résumé, réseau, RF, routage, trafic, requêtes, chat, énergie, répéteurs, topologie et MeshCore.",
      "Rapports : exports PDF et CSV pour documenter l'analyse du réseau."
    ],
    "historyTitle": "Changelog — 5 dernières versions",
    "videoText": {"play":"Regarder la vidéo","note":"Les vidéos ne sont chargées depuis YouTube que lorsque vous cliquez.","open":"Ouvrir sur YouTube"},
    "signing": {"label":"Signature de code (Windows) :","status":"En cours de mise en place : les versions actuelles ne sont pas encore signées.","policy":"Politique de signature de code"},
    "historyIntro": "Améliorations et correctifs consignés dans le changelog officiel.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Des messages qui ne se perdent plus et une planification vérifiée par le réseau",
        "changes": [
          "Le message est enregistré à l'envoi, attend la connexion de la radio et continue d'être renvoyé pendant 72 heures au plus, même si vous fermez le programme. Ceux que la radio a gardés sont reçus à la connexion.",
          "Un texte long est découpé en parties numérotées. Les réactions par emoji fonctionnent aussi sur MeshCore.",
          "Réglages radio prêts à l'emploi, précision de la position par canal, ping, Store & Forward, room servers et administration des répéteurs MeshCore.",
          "Sur la carte, les paquets se déplacent le long des lignes, toute la période est affichée par défaut et un dessin de la radio accompagne le modèle du nœud.",
          "En planification, la prévision est comparée aux liaisons déjà entendues par votre réseau, le meilleur site est choisi selon la couverture et les PDF montrent les rues."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Mise à jour automatique plus fiable sous Windows",
        "changes": [
          "Le bouton de l'en-tête montre chaque étape et un programme séparé vérifie le paquet avant l'installation. En cas d'échec, le démarrage suivant en indique la raison.",
          "Rouvrir le programme ramène au premier plan la fenêtre déjà ouverte."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Conversion automatique des émoticônes",
        "changes": [
          "Dans les canaux et les messages privés, :) devient 🙂 et :( devient 🙁 pendant la saisie. Le compteur indique la taille en octets du texte converti."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Langue dans l’en-tête et six nouvelles langues",
        "changes": [
          "Nouveau bouton de langue en haut à droite, avec drapeau et nom, comme dans le PT2VHF APRS Client. Dans l’accès par le réseau, chaque visiteur choisit sa langue.",
          "Six nouvelles langues : allemand, français, italien, polonais, malais et turc, en plus du portugais, de l’anglais et de l’espagnol. Toute l’interface est traduite."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Bouton Présentation, mise à jour prioritaire et correction du surnom",
        "changes": [
          "Carte : le nouveau bouton Présentation, entre Cadrer et Actualiser, met l’application en plein écran, comme F11 dans le navigateur. Il fonctionne dans la fenêtre de l’application et dans l’accès par le réseau. Pour quitter, appuyez sur Échap ou sur le même bouton.",
          "Correction de l’erreur « Token de segurança inválido » (jeton de sécurité non valide) lors de l’attribution d’un surnom quand la page était restée ouverte pendant le redémarrage de l’application.",
          "Windows : seule l’écriture du firmware reporte la mise à jour automatique. Les requêtes radio, le Mesh Gateway et l’analyse de couverture ne retiennent plus l’installation.",
          "Le bouton Soutenir le projet apparaît aussi dans l’accès par le réseau, même sans mot de passe, et ouvre la page officielle de soutien."
        ]
      }
    ],
    "captions": {
      "map": "Carte mesh — nœuds, liaisons RF et topologie près de Brasília",
      "messages": "Messages — canal principal, messages privés, recherche et confirmations",
      "nodes": "Nœuds — surnoms, matériel, sauts, batterie, distance, SNR et activité",
      "connections": "Connexions — profils USB/série et Wi-Fi/TCP et découverte automatique",
      "rf": "Statistiques — classement des liaisons RF et critères d'éligibilité",
      "chat": "Statistiques — messages et interactions"
    }
  },
  "de": {
    "summary": "Meshtastic- und MeshCore-Knoten, RF-Verbindungen, Verkehr, Nachrichten und Telemetrie analysieren.",
    "tagline": "Verstehen Sie Ihr Mesh-Netz, vom Funkgerät bis zur Karte",
    "description": [
      "PT2VHF Mesh Analyzer überwacht und analysiert Mesh-Netze eigenständig. Die Anwendung speichert Daten von Meshtastic-Funkgeräten und MeshCore-Integrationen in einer eigenen SQLite-Datenbank, unabhängig von MeshMonitor.",
      "Funkgeräte können über USB/seriell, Bluetooth LE oder Wi-Fi/TCP verbunden werden; MQTT ist nur für den Empfang vorgesehen. Die Karte unterscheidet bestätigte RF-Beobachtungen von abgeleiteten Routen.",
      "Außerdem unterstützt das Programm Nachrichten, Knotenabfragen, Ping, Traceroute, Telemetrie, Automatisierungen, Statistiken und Berichte unter Windows, Linux und macOS."
    ],
    "features": [
      "USB/seriell, Bluetooth LE und Wi-Fi/TCP; MQTT nur zum Empfang",
      "Knotenkarte, RF-Strecken, Topologie, Gelände und Wetter",
      "Knotenlisten, Favoriten, RSSI, SNR und letzte Aktivität",
      "Kanal- und Privatnachrichten mit geräteabhängiger Zustellanzeige",
      "Node Info, Position, Telemetrie, Ping und Traceroute, einzeln oder gesammelt",
      "Verkehrsverlauf, Statistiken, Export und PDF-Berichte",
      "Zeitgesteuerte Netzwerkabfragen und Diagnose",
      "Meshtastic- und MeshCore-Funktionen mit Verbindungsprofilen",
      "Eigene SQLite-Datenbank, Sicherung und offizielle Updates",
      "Interaktive Karte: Knotenpositionen, beobachtete RF-Verbindungen und Filter zur Analyse von Abdeckung und Konnektivität.",
      "Nachrichten: primäre und weitere Kanäle, Privatnachrichten, Verlaufssuche, Filter und relative Zeitangaben.",
      "Knoteninventar: Spitzname, Kurz-/Langname, Rolle, Hardware, Hops, Akku, Spannung, Entfernung, SNR, letzte Aktivität und Position.",
      "Verbindungen: mehrere USB/seriell-, Wi-Fi/TCP-, BLE- und MQTT-Profile sowie automatische Erkennung, soweit unterstützt.",
      "RF-Rangliste: direkt beobachtete Verbindungen, plausible Entfernungen, Beobachtungen, SNR und Diagnose.",
      "Chatstatistik: Nachrichtenanzahl, beteiligte Knoten und häufigste Interaktionen auf dem Primärkanal.",
      "Statistikbereiche: Übersicht, Netz, RF, Routing, Verkehr, Anfragen, Chat, Energie, Repeater, Topologie und MeshCore.",
      "Berichte: PDF- und CSV-Export zur Dokumentation der Netzanalyse."
    ],
    "historyTitle": "Changelog — letzte 5 Versionen",
    "videoText": {"play":"Video ansehen","note":"Videos werden erst beim Klicken von YouTube geladen.","open":"Auf YouTube öffnen"},
    "signing": {"label":"Codesignierung (Windows):","status":"Wird eingerichtet: Die aktuellen Versionen sind noch nicht signiert.","policy":"Richtlinie zur Codesignierung"},
    "historyIntro": "Änderungen und Fehlerbehebungen aus dem offiziellen Changelog.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Nachrichten gehen nicht verloren, Planung am Netz überprüft",
        "changes": [
          "Eine Nachricht wird beim Senden gespeichert, wartet auf die Verbindung zum Funkgerät und wird bis zu 72 Stunden erneut gesendet, auch wenn Sie das Programm schließen. Vom Funkgerät gespeicherte Nachrichten werden beim Verbinden empfangen.",
          "Lange Texte werden in nummerierte Teile aufgeteilt. Emoji-Reaktionen funktionieren jetzt auch mit MeshCore.",
          "Fertige Funkgeräte-Einstellungen, Positionsgenauigkeit je Kanal, Ping, Store & Forward, Room-Server und Verwaltung von MeshCore-Repeatern.",
          "Auf der Karte bewegen sich Pakete entlang der Linien, standardmäßig wird der gesamte Zeitraum gezeigt, und neben dem Knotenmodell erscheint eine Zeichnung des Geräts.",
          "Bei der Planung wird die Vorhersage mit bereits gehörten Verbindungen Ihres Netzes verglichen, der beste Standort nach Abdeckung gewählt, und die PDFs zeigen Straßen."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Zuverlässigere automatische Updates unter Windows",
        "changes": [
          "Die Schaltfläche in der Kopfzeile zeigt jeden Schritt, und ein separates Programm prüft das Paket vor der Installation. Schlägt sie fehl, nennt der nächste Start den Grund.",
          "Erneutes Öffnen holt das bereits geöffnete Fenster nach vorn."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Automatische Umwandlung von Emoticons",
        "changes": [
          "In Kanälen und privaten Nachrichten wird :) beim Tippen zu 🙂 und :( zu 🙁. Der Zähler zeigt die Bytezahl des umgewandelten Textes an."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Sprache in der Kopfzeile und sechs neue Sprachen",
        "changes": [
          "Neue Sprachschaltfläche oben rechts, mit Flagge und Namen, wie im PT2VHF APRS Client. Beim Netzwerkzugriff wählt jeder Besucher seine eigene Sprache.",
          "Sechs neue Sprachen: Deutsch, Französisch, Italienisch, Polnisch, Malaiisch und Türkisch, zusätzlich zu Portugiesisch, Englisch und Spanisch. Die gesamte Oberfläche ist übersetzt."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Präsentations-Schaltfläche, Update mit Vorrang und Korrektur beim Spitznamen",
        "changes": [
          "Karte: Die neue Schaltfläche „Präsentation“ zwischen „Einpassen“ und „Aktualisieren“ schaltet die App in den Vollbildmodus, wie F11 im Browser. Sie funktioniert im App-Fenster und beim Zugriff über das Netzwerk. Zum Beenden Esc drücken oder dieselbe Schaltfläche anklicken.",
          "Behoben: Fehler „Token de segurança inválido“ (ungültiges Sicherheitstoken) beim Vergeben eines Spitznamens, wenn die Seite während eines Neustarts der App geöffnet geblieben war.",
          "Windows: Nur das Flashen der Firmware verschiebt das automatische Update. Funkabfragen, das Mesh Gateway und die Abdeckungsanalyse halten die Installation nicht mehr auf.",
          "Die Schaltfläche „Projekt unterstützen“ erscheint jetzt auch beim Zugriff über das Netzwerk, auch ohne Passwort, und öffnet die offizielle Unterstützungsseite."
        ]
      }
    ],
    "captions": {
      "map": "Mesh-Karte — Knoten, RF-Verbindungen und Topologie um Brasília",
      "messages": "Nachrichten — Hauptkanal, Privatnachrichten, Suche und Bestätigungen",
      "nodes": "Knoten — Spitznamen, Hardware, Hops, Akku, Entfernung, SNR und Aktivität",
      "connections": "Verbindungen — USB/seriell, Wi-Fi/TCP und automatische Erkennung",
      "rf": "Statistik — RF-Verbindungsrangliste und Eignungskriterien",
      "chat": "Statistik — Nachrichten und Interaktionen"
    }
  },
  "it": {
    "summary": "Analizza nodi Meshtastic e MeshCore, collegamenti RF, traffico, messaggi e telemetria.",
    "tagline": "Comprendi la rete mesh, dalla radio alla mappa",
    "description": [
      "PT2VHF Mesh Analyzer è un'applicazione indipendente per monitorare e analizzare reti mesh. Salva i dati Meshtastic e MeshCore in un proprio database SQLite, senza dipendere da MeshMonitor.",
      "Collega una radio tramite USB/seriale, Bluetooth LE o Wi-Fi/TCP. MQTT permette il monitoraggio in sola ricezione. La mappa distingue i collegamenti RF osservati dai percorsi dedotti.",
      "Offre inoltre messaggi, interrogazioni dei nodi, Ping, Traceroute, telemetria, automazioni, statistiche e report per Windows, Linux e macOS."
    ],
    "features": [
      "USB/seriale, Bluetooth LE e Wi-Fi/TCP; MQTT solo ricezione",
      "Mappa nodi, collegamenti RF, topologia, rilievo e meteo",
      "Elenco nodi, preferiti, RSSI, SNR e ultima attività",
      "Messaggi privati e di canale con indicatori basati sulla radio",
      "Node Info, posizione, telemetria, Ping e Traceroute singoli o in gruppo",
      "Cronologia traffico, statistiche, esportazioni e report PDF",
      "Automazioni periodiche per query e diagnostica",
      "Funzioni Meshtastic e MeshCore con profili per connessione",
      "Database SQLite autonomo, backup e aggiornamenti ufficiali",
      "Mappa interattiva: posizioni dei nodi, collegamenti RF osservati e filtri per analizzare copertura e connettività.",
      "Messaggi: canale primario e secondari, conversazioni private, ricerca, filtri e orari relativi.",
      "Inventario nodi: soprannome, nome lungo/breve, ruolo, hardware, salti, batteria, tensione, distanza, SNR e ultime attività/posizioni.",
      "Connessioni: più profili USB/seriale, Wi-Fi/TCP, BLE e MQTT, con rilevamento automatico quando supportato.",
      "Classifica RF: collegamenti diretti osservati, distanze compatibili, osservazioni, SNR e diagnostica.",
      "Statistiche chat: messaggi totali, nodi partecipanti e maggiori interazioni sul canale primario.",
      "Statistiche: panoramica, rete, RF, routing, traffico, richieste, chat, energia, ripetitori, topologia e MeshCore.",
      "Report: esportazione PDF e CSV per documentare l'analisi della rete."
    ],
    "historyTitle": "Changelog — ultime 5 versioni",
    "videoText": {"play":"Guarda il video","note":"I video vengono caricati da YouTube solo quando fai clic.","open":"Apri su YouTube"},
    "signing": {"label":"Firma del codice (Windows):","status":"In fase di attivazione: le versioni attuali non sono ancora firmate.","policy":"Politica di firma del codice"},
    "historyIntro": "Novità e correzioni del changelog ufficiale.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Messaggi che non si perdono e pianificazione verificata dalla rete",
        "changes": [
          "Il messaggio viene salvato all'invio, attende la connessione della radio e continua a essere rinviato per un massimo di 72 ore, anche se chiudi il programma. Quelli conservati dalla radio arrivano alla connessione.",
          "Il testo lungo viene diviso in parti numerate. Le reazioni con emoji funzionano anche su MeshCore.",
          "Configurazioni radio pronte, precisione della posizione per canale, ping, Store & Forward, room server e amministrazione dei ripetitori MeshCore.",
          "Sulla mappa i pacchetti si muovono lungo le linee, l'intero periodo è mostrato per impostazione predefinita e un disegno della radio accompagna il modello del nodo.",
          "Nella pianificazione la previsione è confrontata con i collegamenti già ascoltati dalla rete, il punto migliore è scelto in base alla copertura e i PDF mostrano le strade."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Aggiornamento automatico più affidabile su Windows",
        "changes": [
          "Il pulsante nell'intestazione mostra ogni fase e un programma separato verifica il pacchetto prima di installarlo. In caso di errore, l'avvio successivo ne mostra il motivo.",
          "Riaprire il programma porta in primo piano la finestra già aperta."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Conversione automatica delle emoticon",
        "changes": [
          "Nei canali e nei messaggi privati, :) diventa 🙂 e :( diventa 🙁 durante la digitazione. Il contatore indica i byte del testo convertito."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Lingua nell’intestazione e sei nuove lingue",
        "changes": [
          "Nuovo pulsante della lingua in alto a destra, con bandiera e nome, come nel PT2VHF APRS Client. Nell’accesso via rete, ogni visitatore sceglie la propria lingua.",
          "Sei nuove lingue: tedesco, francese, italiano, polacco, malese e turco, oltre a portoghese, inglese e spagnolo. L’intera interfaccia è tradotta."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Pulsante Presentazione, aggiornamento con priorità e correzione del soprannome",
        "changes": [
          "Mappa: il nuovo pulsante Presentazione, tra Inquadra e Aggiorna, mette l’app a schermo intero, come F11 nel browser. Funziona nella finestra dell’app e nell’accesso dalla rete. Per uscire, premi Esc o lo stesso pulsante.",
          "Corretto l’errore \"Token de segurança inválido\" (token di sicurezza non valido) quando si assegnava un soprannome con la pagina rimasta aperta durante il riavvio dell’app.",
          "Windows: solo la scrittura del firmware rinvia l’aggiornamento automatico. Le richieste alla radio, il Mesh Gateway e l’analisi di copertura non trattengono più l’installazione.",
          "Il pulsante Sostieni il progetto compare anche nell’accesso dalla rete, anche senza password, e apre la pagina ufficiale di sostegno."
        ]
      }
    ],
    "captions": {
      "map": "Mappa mesh — nodi, collegamenti RF e topologia a Brasília",
      "messages": "Messaggi — canale primario, privati, ricerca e conferme",
      "nodes": "Nodi — soprannomi, hardware, salti, batteria, distanza, SNR e attività",
      "connections": "Connessioni — USB/seriale, Wi-Fi/TCP e rilevamento automatico",
      "rf": "Statistiche — classifica dei collegamenti RF e criteri",
      "chat": "Statistiche — messaggi e interazioni"
    }
  },
  "zh": {
    "summary": "分析 Meshtastic 与 MeshCore 节点、RF 链路、流量、消息和遥测。",
    "tagline": "从无线电设备到地图，了解您的 Mesh 网络",
    "description": [
      "PT2VHF Mesh Analyzer 是独立的 Mesh 网络监控与分析软件。它将 Meshtastic 无线电和 MeshCore 集成数据保存到自己的 SQLite 数据库，不依赖 MeshMonitor。",
      "可通过 USB/串口、低功耗蓝牙或 Wi-Fi/TCP 连接无线电设备；MQTT 仅用于接收监控。地图可区分直接观测到的 RF 链路与推测的路径。",
      "软件还提供消息、节点查询、Ping、Traceroute、遥测、自动化、统计和报告，适用于 Windows、Linux 与 macOS。"
    ],
    "features": [
      "USB/串口、BLE、Wi-Fi/TCP；MQTT 仅接收",
      "节点地图、RF 链路、网络拓扑、地形和气象图层",
      "节点列表、收藏、RSSI、SNR 和最近活动时间",
      "频道与私聊消息，按设备反馈显示送达状态",
      "单个或批量 Node Info、位置、遥测、Ping 与 Traceroute",
      "流量历史、统计、导出和 PDF 报告",
      "周期性网络查询与诊断自动任务",
      "Meshtastic 和 MeshCore 功能，按连接保存配置",
      "独立 SQLite 数据库、备份与官方网站更新",
      "交互地图：展示节点位置、实际观测的射频链路，并通过过滤器分析覆盖范围和连通性。",
      "消息：主频道和其他频道、私聊、历史搜索、过滤器及相对时间显示。",
      "节点清单：昵称、长短名称、角色、硬件、跳数、电池、电压、距离、SNR、最后活动和位置。",
      "连接管理：USB/串口、Wi-Fi/TCP、BLE 和 MQTT 多配置文件，支持相应的自动发现功能。",
      "RF 排名：直接观测到的链路、有效距离、观测次数、SNR 和链路资格诊断。",
      "聊天统计：消息总数、参与节点及主频道互动排名。",
      "统计面板：概览、网络、RF、路由、流量、查询、聊天、能源、中继、拓扑和 MeshCore。",
      "报表：导出 PDF 与 CSV 以记录网络分析结果。"
    ],
    "historyTitle": "更新日志 — 最近 5 个版本",
    "videoText": {"play":"观看视频","note":"只有在您点击后才会从 YouTube 加载视频。","open":"在 YouTube 上打开"},
    "signing": {"label":"代码签名（Windows）：","status":"正在配置中：当前版本尚未签名。","policy":"代码签名政策"},
    "historyIntro": "根据项目官方更新日志整理的功能与修复。",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "消息不再丢失，规划结果与实际网络对照",
        "changes": [
          "消息在发送时即被保存，会等待电台连接，并在最长 72 小时内持续重发，即使关闭程序也不受影响。电台中保存的消息会在连接时接收。",
          "长文本会拆分为带编号的多段。MeshCore 也支持表情回应。",
          "提供现成的电台配置、按信道设置位置精度、Ping、存储转发、room server 以及 MeshCore 中继管理。",
          "地图上数据包沿线路移动，默认显示全部时段，节点型号旁显示电台图示。",
          "规划时将预测与网络实际收到的链路进行对比，按覆盖范围选择最佳地点，PDF 中显示街道。"
        ]
      },
      {
        "version": "0.7.8",
        "title": "Windows 自动更新更可靠",
        "changes": [
          "标题栏按钮显示每个步骤，独立的更新程序会在安装前校验安装包。如果失败，下次启动时会显示原因。",
          "再次打开程序时，会将已打开的窗口置于最前。"
        ]
      },
      {
        "version": "0.7.7",
        "title": "自动将表情符号转换为 emoji",
        "changes": [
          "在频道和私聊中，输入 :) 会自动变成 🙂，输入 :( 会自动变成 🙁。计数器显示转换后文本的字节数。"
        ]
      },
      {
        "version": "0.7.6",
        "title": "页眉语言切换与六种新语言",
        "changes": [
          "右上角新增语言按钮，带国旗和名称，与 PT2VHF APRS Client 相同。通过网络访问时，每位访客可选择自己的语言。",
          "新增六种语言：德语、法语、意大利语、波兰语、马来语和土耳其语，另有葡萄牙语、英语和西班牙语。整个界面均已翻译。"
        ]
      },
      {
        "version": "0.7.5",
        "title": "演示按钮、更新优先和昵称错误修复",
        "changes": [
          "地图：在“适应范围”和“刷新”之间新增“演示”按钮，可让应用全屏显示，类似浏览器的 F11。在应用窗口和通过网络访问时都可使用。按 Esc 或再次点击该按钮即可退出。",
          "修复：应用重启期间页面一直开着时，设置昵称会出现“Token de segurança inválido”（安全令牌无效）错误。",
          "Windows：只有固件写入会推迟自动更新。电台查询、Mesh Gateway 和覆盖分析不再阻止安装。",
          "“支持本项目”按钮现在在通过网络访问时也会显示（无需密码），并打开官方支持页面。"
        ]
      }
    ],
    "captions": {
      "map": "Mesh 地图 — Brasília 地区的节点、RF 链路与拓扑",
      "messages": "消息 — 主频道、私聊、搜索与确认状态",
      "nodes": "节点 — 昵称、硬件、跳数、电池、距离、SNR 与活动",
      "connections": "连接 — USB/串口、Wi-Fi/TCP 和自动发现",
      "rf": "统计 — RF 链路排名与资格评估",
      "chat": "统计 — 聊天消息与互动排行"
    }
  },
  "pl": {
    "summary": "Analizuj węzły Meshtastic i MeshCore, łącza RF, ruch, wiadomości i telemetrię.",
    "tagline": "Zrozum swoją sieć mesh, od radia po mapę",
    "description": [
      "PT2VHF Mesh Analyzer to samodzielna aplikacja do monitorowania i analizy sieci mesh. Korzysta z własnej bazy SQLite dla danych zebranych z radiotelefonów Meshtastic i integracji MeshCore, niezależnie od MeshMonitor.",
      "Podłącz radio przez USB/port szeregowy, Bluetooth LE lub Wi-Fi/TCP. MQTT umożliwia monitorowanie tylko w trybie odbioru. Zobacz węzły, aktywność i zaobserwowane łącza radiowe na mapie, z rozróżnieniem potwierdzonych obserwacji RF od tras wywnioskowanych.",
      "Dodatkowe funkcje to wiadomości, zapytania do węzłów, Ping, Traceroute, telemetria, automatyzacja, statystyki i raporty w Windows, Linuksie i macOS."
    ],
    "features": [
      "USB/port szeregowy, Bluetooth LE i Wi-Fi/TCP; MQTT tylko do odbioru",
      "Mapy węzłów, łącza RF, topologia sieci, nakładki terenu i pogody",
      "Listy węzłów, ulubione, RSSI, SNR i ostatnia aktywność",
      "Wiadomości na kanałach i prywatne, ze wskaźnikami doręczenia zależnymi od radia",
      "Node Info, pozycja, telemetria, Ping i Traceroute, pojedynczo lub grupowo",
      "Historia ruchu, statystyki, eksport danych i raporty PDF",
      "Zaplanowane automatyzacje zapytań i diagnostyki sieci",
      "Funkcje Meshtastic i MeshCore z profilami dla każdego połączenia",
      "Niezależna baza SQLite, kopie zapasowe, diagnostyka i aktualizacje z oficjalnej strony",
      "Interaktywna mapa: położenie węzłów, zaobserwowane łącza RF i filtry wyświetlania do analizy pokrycia i łączności sieci.",
      "Wiadomości: kanały główny i dodatkowe, prywatne rozmowy, wyszukiwanie w historii, filtry i względne oznaczenia czasu.",
      "Spis węzłów: pseudonim, długa i krótka nazwa, rola, sprzęt, skoki, bateria, napięcie, odległość, SNR, ostatnia interakcja i ostatnia pozycja.",
      "Zarządzanie połączeniami: wiele profili USB/Serial, Wi-Fi/TCP, BLE i MQTT z łączeniem/rozłączaniem i automatycznym wykrywaniem tam, gdzie jest obsługiwane.",
      "Ranking RF: bezpośrednio zaobserwowane łącza, zgodne odległości, zarejestrowane obserwacje, SNR i diagnostyka kwalifikacji.",
      "Analiza czatu: łączna liczba wiadomości, uczestniczące węzły i najaktywniejsze węzły na kanale głównym.",
      "Panele statystyk: przegląd, sieć, RF, routing, ruch, zapytania, czat, energia, przemienniki, topologia i MeshCore.",
      "Raporty i eksport: wyniki w PDF i CSV do dokumentowania analizy sieci."
    ],
    "historyTitle": "Historia zmian — ostatnie 5 wersji",
    "videoText": {"play":"Obejrzyj film","note":"Filmy są ładowane z YouTube dopiero po kliknięciu.","open":"Otwórz w YouTube"},
    "signing": {"label":"Podpisywanie kodu (Windows):","status":"W trakcie wdrażania: obecne wersje nie są jeszcze podpisane.","policy":"Zasady podpisywania kodu"},
    "historyIntro": "Aktualizacje i poprawki opisane w oficjalnej historii zmian projektu.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Wiadomości, które nie giną, i planowanie sprawdzone w sieci",
        "changes": [
          "Wiadomość jest zapisywana przy wysyłaniu, czeka na połączenie z radiem i jest ponawiana do 72 godzin, nawet po zamknięciu programu. Wiadomości przechowane w radiu są odbierane po połączeniu.",
          "Długi tekst jest dzielony na numerowane części. Reakcje emoji działają także w MeshCore.",
          "Gotowe ustawienia radia, dokładność pozycji dla kanału, ping, Store & Forward, serwery room i administracja przemiennikami MeshCore.",
          "Na mapie pakiety poruszają się wzdłuż linii, domyślnie widoczny jest cały okres, a obok modelu węzła pojawia się rysunek radia.",
          "W planowaniu prognoza jest porównywana z łączami już usłyszanymi przez sieć, najlepsze miejsce wybiera się według zasięgu, a pliki PDF pokazują ulice."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Pewniejsze automatyczne aktualizacje w Windows",
        "changes": [
          "Przycisk w nagłówku pokazuje każdy etap, a osobny program sprawdza pakiet przed instalacją. W razie błędu następne uruchomienie poda przyczynę.",
          "Ponowne otwarcie programu przywołuje już otwarte okno."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Automatyczna zamiana emotikonów",
        "changes": [
          "W kanałach i wiadomościach prywatnych wpisanie :) daje 🙂, a wpisanie :( daje 🙁. Licznik pokazuje liczbę bajtów po zamianie."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Język w nagłówku i sześć nowych języków",
        "changes": [
          "Nowy przycisk języka w prawym górnym rogu, z flagą i nazwą, jak w PT2VHF APRS Client. Przy dostępie przez sieć każdy odwiedzający wybiera własny język.",
          "Sześć nowych języków: niemiecki, francuski, włoski, polski, malajski i turecki, oprócz portugalskiego, angielskiego i hiszpańskiego. Cały interfejs jest przetłumaczony."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Przycisk Prezentacja, aktualizacja z priorytetem i poprawka pseudonimu",
        "changes": [
          "Mapa: nowy przycisk Prezentacja, między Dopasuj a Odśwież, przełącza aplikację na pełny ekran, jak F11 w przeglądarce. Działa w oknie aplikacji i przy dostępie przez sieć. Aby wyjść, naciśnij Esc lub ten sam przycisk.",
          "Naprawiono błąd „Token de segurança inválido” (nieprawidłowy token bezpieczeństwa) przy nadawaniu pseudonimu, gdy strona pozostała otwarta podczas ponownego uruchamiania aplikacji.",
          "Windows: tylko wgrywanie firmware’u odracza automatyczną aktualizację. Zapytania do radia, Mesh Gateway i analiza zasięgu nie wstrzymują już instalacji.",
          "Przycisk Wesprzyj projekt jest widoczny także przy dostępie przez sieć, nawet bez hasła, i otwiera oficjalną stronę wsparcia."
        ]
      }
    ],
    "captions": {
      "map": "Mapa mesh — węzły, łącza RF i topologia w okolicy Brasílii",
      "messages": "Wiadomości — kanał główny, prywatne rozmowy, wyszukiwanie i potwierdzenia",
      "nodes": "Węzły — pseudonimy, sprzęt, skoki, bateria, odległość, SNR i aktywność",
      "connections": "Połączenia — profile radia USB/Serial i Wi-Fi/TCP oraz automatyczne wykrywanie",
      "rf": "Statystyki — ranking łączy RF i kryteria kwalifikacji",
      "chat": "Statystyki — wiadomości czatu i rankingi interakcji"
    },
    "galleryIntro": "Prawdziwe zrzuty ekranu wersji 0.6.58 w użyciu, pokazujące działanie sieci mesh i analizę sieci."
  },
  "ms": {
    "summary": "Analisis nod Meshtastic dan MeshCore, pautan RF, trafik, mesej dan telemetri.",
    "tagline": "Fahami rangkaian mesh anda, dari radio hingga ke peta",
    "description": [
      "PT2VHF Mesh Analyzer ialah aplikasi pemantauan dan analisis rangkaian mesh yang berdiri sendiri. Ia menggunakan pangkalan data SQLite sendiri untuk data yang dikumpul daripada radio Meshtastic dan integrasi MeshCore, secara bebas daripada MeshMonitor.",
      "Sambungkan radio melalui USB/siri, Bluetooth LE atau Wi-Fi/TCP. MQTT menyokong pemantauan terima sahaja. Lihat nod, aktiviti dan pautan radio yang diperhatikan pada peta, dengan membezakan pemerhatian RF yang disahkan daripada laluan yang disimpulkan.",
      "Ciri tambahan termasuk mesej, pertanyaan nod, Ping, Traceroute, telemetri, automasi, statistik dan laporan pada Windows, Linux dan macOS."
    ],
    "features": [
      "USB/siri, Bluetooth LE dan Wi-Fi/TCP; MQTT terima sahaja",
      "Peta nod, pautan RF, topologi rangkaian, lapisan rupa bumi dan cuaca",
      "Senarai nod, kegemaran, RSSI, SNR dan aktiviti terakhir",
      "Mesej saluran dan peribadi dengan penunjuk penghantaran bergantung pada radio",
      "Node Info, kedudukan, telemetri, Ping dan Traceroute, secara individu atau berkelompok",
      "Sejarah trafik, statistik, eksport data dan laporan PDF",
      "Automasi berjadual untuk pertanyaan dan diagnostik rangkaian",
      "Ciri Meshtastic dan MeshCore dengan profil setiap sambungan",
      "Pangkalan data SQLite bebas, sandaran, diagnostik dan kemas kini dari laman web rasmi",
      "Peta interaktif: lokasi nod, pautan RF yang diperhatikan dan penapis paparan untuk analisis liputan dan ketersambungan rangkaian.",
      "Mesej: saluran utama dan sekunder, perbualan peribadi, carian sejarah, penapis dan label masa relatif.",
      "Inventori nod: nama samaran, nama panjang dan pendek, peranan, perkakasan, lompatan, bateri, voltan, jarak, SNR, interaksi terakhir dan kedudukan terakhir.",
      "Pengurusan sambungan: berbilang profil USB/Siri, Wi-Fi/TCP, BLE dan MQTT dengan sambung/putus dan penemuan automatik jika disokong.",
      "Kedudukan RF: pautan yang diperhatikan secara terus, jarak yang serasi, pemerhatian yang direkod, SNR dan diagnostik kelayakan.",
      "Analitik sembang: jumlah mesej, nod yang mengambil bahagian dan nod paling aktif pada saluran utama.",
      "Panel statistik: gambaran keseluruhan, rangkaian, RF, penghalaan, trafik, pertanyaan, sembang, tenaga, pengulang, topologi dan MeshCore.",
      "Laporan dan eksport: output PDF dan CSV untuk mendokumentasikan analisis rangkaian."
    ],
    "historyTitle": "Log perubahan — 5 versi terakhir",
    "videoText": {"play":"Tonton video","note":"Video hanya dimuatkan dari YouTube apabila anda klik.","open":"Buka di YouTube"},
    "signing": {"label":"Tandatangan kod (Windows):","status":"Sedang disediakan: versi semasa belum ditandatangani.","policy":"Dasar tandatangan kod"},
    "historyIntro": "Kemas kini dan pembaikan yang didokumenkan dalam log perubahan rasmi projek.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Mesej tidak hilang dan perancangan disemak dengan rangkaian",
        "changes": [
          "Mesej disimpan semasa dihantar, menunggu radio disambungkan dan terus dihantar semula sehingga 72 jam, walaupun program ditutup. Mesej yang disimpan oleh radio diterima apabila disambungkan.",
          "Teks panjang dibahagikan kepada bahagian bernombor. Reaksi emoji juga berfungsi pada MeshCore.",
          "Tetapan radio sedia guna, ketepatan kedudukan bagi setiap saluran, ping, Store & Forward, room server dan pentadbiran pengulang MeshCore.",
          "Pada peta, paket bergerak di sepanjang garisan, seluruh tempoh dipaparkan secara lalai dan lukisan radio muncul di sebelah model nod.",
          "Dalam perancangan, ramalan dibandingkan dengan pautan yang telah didengar rangkaian anda, lokasi terbaik dipilih mengikut liputan dan PDF memaparkan jalan."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Kemas kini automatik lebih boleh dipercayai pada Windows",
        "changes": [
          "Butang pengepala menunjukkan setiap langkah, dan pengemas kini berasingan menyemak pakej sebelum pemasangan. Jika gagal, sebabnya dipaparkan apabila program dibuka semula.",
          "Membuka program sekali lagi membawa tetingkap sedia ada ke hadapan."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Penukaran emotikon automatik",
        "changes": [
          "Dalam saluran dan mesej peribadi, :) menjadi 🙂 dan :( menjadi 🙁 semasa anda menaip. Pembilang menunjukkan bilangan bait teks yang ditukar."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Bahasa di pengepala dan enam bahasa baharu",
        "changes": [
          "Butang bahasa baharu di penjuru kanan atas, dengan bendera dan nama, seperti dalam PT2VHF APRS Client. Melalui akses rangkaian, setiap pelawat memilih bahasa sendiri.",
          "Enam bahasa baharu: Jerman, Perancis, Itali, Poland, Melayu dan Turki, selain Portugis, Inggeris dan Sepanyol. Seluruh antara muka telah diterjemahkan."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Butang Persembahan, kemas kini diutamakan dan pembetulan nama panggilan",
        "changes": [
          "Peta: butang baharu Persembahan, di antara Muatkan dan Muat semula, menjadikan aplikasi skrin penuh, seperti F11 pada pelayar. Ia berfungsi pada tetingkap aplikasi dan pada akses melalui rangkaian. Untuk keluar, tekan Esc atau butang yang sama.",
          "Dibetulkan: ralat \"Token de segurança inválido\" (token keselamatan tidak sah) semasa memberi nama panggilan apabila halaman dibiarkan terbuka ketika aplikasi dimulakan semula.",
          "Windows: hanya penulisan perisian tegar yang menangguhkan kemas kini automatik. Pertanyaan radio, Mesh Gateway dan analisis liputan tidak lagi menahan pemasangan.",
          "Butang Sokong projek kini turut dipaparkan pada akses melalui rangkaian, walaupun tanpa kata laluan, dan membuka halaman sokongan rasmi."
        ]
      }
    ],
    "captions": {
      "map": "Peta mesh — nod, pautan RF dan topologi di sekitar Brasília",
      "messages": "Mesej — saluran utama, perbualan peribadi, carian dan pengakuan",
      "nodes": "Nod — nama samaran, perkakasan, lompatan, bateri, jarak, SNR dan aktiviti",
      "connections": "Sambungan — profil radio USB/Siri dan Wi-Fi/TCP serta penemuan automatik",
      "rf": "Statistik — kedudukan pautan RF dan kriteria kelayakan",
      "chat": "Statistik — mesej sembang dan kedudukan interaksi"
    },
    "galleryIntro": "Tangkapan skrin sebenar versi 0.6.58 yang sedang digunakan, menunjukkan operasi mesh dan analisis rangkaian."
  },
  "hu": {
    "summary": "Meshtastic és MeshCore node-ok, RF-kapcsolatok, forgalom, üzenetek és telemetria elemzése.",
    "tagline": "Ismerd meg a mesh hálózatodat a rádiótól a térképig",
    "description": [
      "A PT2VHF Mesh Analyzer önálló mesh hálózat-figyelő és -elemző alkalmazás. Saját SQLite adatbázist használ a Meshtastic rádiókból és MeshCore integrációkból gyűjtött adatokhoz, a MeshMonitortól függetlenül.",
      "Csatlakoztass rádiót USB/soros porton, Bluetooth LE-n vagy Wi-Fi/TCP-n keresztül. Az MQTT csak vételi megfigyelést támogat. Nézd meg a térképen a node-okat, az aktivitást és a megfigyelt rádiós kapcsolatokat, elkülönítve a megerősített RF-megfigyeléseket a kikövetkeztetett útvonalaktól.",
      "További funkciók: üzenetek, node-lekérdezések, Ping, Traceroute, telemetria, automatizálás, statisztikák és jelentések Windowson, Linuxon és macOS-en."
    ],
    "features": [
      "USB/soros, Bluetooth LE és Wi-Fi/TCP; csak vételi MQTT",
      "Node-térképek, RF-kapcsolatok, hálózati topológia, domborzati és időjárási rétegek",
      "Node-listák, kedvencek, RSSI, SNR és utolsó aktivitás",
      "Csatorna- és privát üzenetek, rádiótól függő kézbesítési jelzésekkel",
      "Node Info, pozíció, telemetria, Ping és Traceroute, egyenként vagy csoportosan",
      "Forgalmi előzmények, statisztikák, adatexport és PDF-jelentések",
      "Ütemezett automatizálások lekérdezésekhez és hálózati diagnosztikához",
      "Meshtastic és MeshCore funkciók kapcsolatonkénti profilokkal",
      "Független SQLite adatbázis, biztonsági mentések, diagnosztika és frissítések a hivatalos weboldalról",
      "Interaktív térkép: node-helyek, megfigyelt RF-kapcsolatok és megjelenítési szűrők a lefedettség és a hálózati összeköttetés elemzéséhez.",
      "Üzenetek: elsődleges és másodlagos csatornák, privát beszélgetések, keresés az előzményekben, szűrők és relatív időcímkék.",
      "Node-leltár: becenév, hosszú és rövid név, szerep, hardver, ugrások, akkumulátor, feszültség, távolság, SNR, utolsó interakció és utolsó pozíció.",
      "Kapcsolatkezelés: több USB/soros, Wi-Fi/TCP, BLE és MQTT profil csatlakozással/bontással és – ahol támogatott – automatikus felderítéssel.",
      "RF-rangsor: közvetlenül megfigyelt kapcsolatok, kompatibilis távolságok, rögzített megfigyelések, SNR és jogosultsági diagnosztika.",
      "Csevegéselemzés: üzenetek száma, résztvevő node-ok és a legaktívabb node-ok az elsődleges csatornán.",
      "Statisztikai panelek: áttekintés, hálózat, RF, útválasztás, forgalom, lekérdezések, csevegés, energia, átjátszók, topológia és MeshCore.",
      "Jelentések és exportálás: PDF és CSV kimenet a hálózatelemzés dokumentálásához."
    ],
    "historyTitle": "Változásnapló – az utolsó 5 verzió",
    "videoText": {"play":"Videó megtekintése","note":"A videók csak kattintásra töltődnek be a YouTube-ról.","open":"Megnyitás a YouTube-on"},
    "signing": {"label":"Kódaláírás (Windows):","status":"Bevezetés alatt: a jelenlegi verziók még nincsenek aláírva.","policy":"Kódaláírási szabályzat"},
    "historyIntro": "A projekt hivatalos változásnaplójában dokumentált frissítések és javítások.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Nem vesznek el az üzenetek, a tervezés a hálózattal összevetve",
        "changes": [
          "Az üzenet küldéskor mentésre kerül, megvárja a rádió csatlakozását, és legfeljebb 72 órán át újraküldi a program, akkor is, ha közben bezárja. A rádióban tárolt üzenetek csatlakozáskor érkeznek meg.",
          "A hosszú szöveg számozott részekre oszlik. Az emojis reakciók már MeshCore alatt is működnek.",
          "Kész rádióbeállítások, csatornánkénti pozíciópontosság, ping, Store & Forward, room szerverek és MeshCore átjátszók kezelése.",
          "A térképen a csomagok a vonalak mentén mozognak, alapértelmezés szerint a teljes időszak látszik, a csomópont típusa mellett pedig a rádió rajza is.",
          "Tervezéskor az előrejelzést összeveti a hálózat által már hallott kapcsolatokkal, a legjobb helyet a lefedettség alapján választja, a PDF-ek pedig az utcákat is mutatják."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Megbízhatóbb automatikus frissítés Windowson",
        "changes": [
          "A fejléc gombja minden lépést mutat, és egy külön frissítő telepítés előtt ellenőrzi a csomagot. Hiba esetén a következő indítás kiírja az okát.",
          "A program újbóli megnyitása a már nyitott ablakot hozza előtérbe."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Hangulatjelek automatikus átalakítása",
        "changes": [
          "A csatornákban és a privát üzenetekben gépelés közben a :) jelből 🙂, a :( jelből 🙁 lesz. A számláló az átalakított szöveg bájtjait mutatja."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Nyelv a fejlécben és hat új nyelv",
        "changes": [
          "Új nyelvválasztó gomb a jobb felső sarokban, zászlóval és névvel, mint a PT2VHF APRS Clientben. Hálózati hozzáférésnél minden látogató a saját nyelvét választja.",
          "Hat új nyelv: német, francia, olasz, lengyel, maláj és török, a portugál, angol és spanyol mellett. A teljes felület le van fordítva."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Bemutató gomb, elsőbbséget élvező frissítés és a becenév javítása",
        "changes": [
          "Térkép: az új Bemutató gomb az Igazítás és a Frissítés között teljes képernyőre váltja az alkalmazást, mint a böngészőben az F11. Működik az alkalmazás ablakában és a hálózati hozzáférésnél is. Kilépés: Esc vagy ugyanaz a gomb.",
          "Javítva: „Token de segurança inválido” (érvénytelen biztonsági token) hiba becenév megadásakor, ha az oldal nyitva maradt, miközben az alkalmazás újraindult.",
          "Windows: csak a firmware írása halasztja el az automatikus frissítést. A rádiólekérdezések, a Mesh Gateway és a lefedettségelemzés már nem tartják vissza a telepítést.",
          "A Támogasd a projektet gomb a hálózati hozzáférésnél is megjelenik, jelszó nélkül is, és a hivatalos támogatási oldalt nyitja meg."
        ]
      }
    ],
    "captions": {
      "map": "Mesh térkép – node-ok, RF-kapcsolatok és topológia Brasília környékén",
      "messages": "Üzenetek – elsődleges csatorna, privát beszélgetések, keresés és nyugták",
      "nodes": "Node-ok – becenevek, hardver, ugrások, akkumulátor, távolság, SNR és aktivitás",
      "connections": "Kapcsolatok – USB/soros és Wi-Fi/TCP rádióprofilok és automatikus felderítés",
      "rf": "Statisztika – RF-kapcsolatok rangsora és jogosultsági feltételek",
      "chat": "Statisztika – csevegőüzenetek és interakciós rangsorok"
    },
    "galleryIntro": "Valódi képernyőképek a használatban lévő 0.6.58-as verzióról, mesh műveletekkel és hálózatelemzéssel."
  },
  "tr": {
    "summary": "Meshtastic ve MeshCore düğümlerini, RF bağlantılarını, trafiği, mesajları ve telemetriyi analiz edin.",
    "tagline": "Mesh ağınızı telsizden haritaya kadar anlayın",
    "description": [
      "PT2VHF Mesh Analyzer, bağımsız bir mesh ağ izleme ve analiz uygulamasıdır. Meshtastic telsizlerinden ve MeshCore entegrasyonlarından toplanan veriler için MeshMonitor'dan bağımsız olarak kendi SQLite veritabanını kullanır.",
      "Bir telsizi USB/seri, Bluetooth LE veya Wi-Fi/TCP ile bağlayın. MQTT yalnızca alım amaçlı izlemeyi destekler. Düğümleri, etkinliği ve gözlemlenen telsiz bağlantılarını haritada görün; doğrulanmış RF gözlemlerini çıkarımsal rotalardan ayırt edin.",
      "Ek özellikler arasında Windows, Linux ve macOS'ta mesajlar, düğüm sorguları, Ping, Traceroute, telemetri, otomasyon, istatistikler ve raporlar bulunur."
    ],
    "features": [
      "USB/seri, Bluetooth LE ve Wi-Fi/TCP; yalnızca alım MQTT",
      "Düğüm haritaları, RF bağlantıları, ağ topolojisi, arazi ve hava durumu katmanları",
      "Düğüm listeleri, favoriler, RSSI, SNR ve son etkinlik",
      "Telsize bağlı teslim göstergeleriyle kanal ve özel mesajlar",
      "Tek tek veya toplu olarak Node Info, konum, telemetri, Ping ve Traceroute",
      "Trafik geçmişi, istatistikler, veri dışa aktarma ve PDF raporları",
      "Sorgular ve ağ tanılaması için zamanlanmış otomasyonlar",
      "Bağlantı başına profillerle Meshtastic ve MeshCore özellikleri",
      "Bağımsız SQLite veritabanı, yedekler, tanılama ve resmî siteden güncellemeler",
      "Etkileşimli harita: kapsama ve ağ bağlantısı analizi için düğüm konumları, gözlemlenen RF bağlantıları ve görüntüleme filtreleri.",
      "Mesajlar: birincil ve ikincil kanallar, özel konuşmalar, geçmiş araması, filtreler ve göreli zaman etiketleri.",
      "Düğüm envanteri: takma ad, uzun ve kısa adlar, rol, donanım, atlamalar, pil, voltaj, mesafe, SNR, son etkileşim ve son konum.",
      "Bağlantı yönetimi: bağlan/bağlantıyı kes ve desteklenen yerlerde otomatik keşifle birden çok USB/Seri, Wi-Fi/TCP, BLE ve MQTT profili.",
      "RF sıralaması: doğrudan gözlemlenen bağlantılar, uyumlu mesafeler, kayıtlı gözlemler, SNR ve uygunluk tanılaması.",
      "Sohbet analizi: birincil kanalda mesaj toplamları, katılan düğümler ve en aktif düğümler.",
      "İstatistik panelleri: genel bakış, ağ, RF, yönlendirme, trafik, sorgular, sohbet, enerji, tekrarlayıcılar, topoloji ve MeshCore.",
      "Raporlar ve dışa aktarmalar: ağ analizini belgelemek için PDF ve CSV çıktısı."
    ],
    "historyTitle": "Değişiklik günlüğü — son 5 sürüm",
    "videoText": {"play":"Videoyu izleyin","note":"Videolar yalnızca tıkladığınızda YouTube'dan yüklenir.","open":"YouTube'da aç"},
    "signing": {"label":"Kod imzalama (Windows):","status":"Kurulum aşamasında: mevcut sürümler henüz imzalı değil.","policy":"Kod imzalama politikası"},
    "historyIntro": "Resmî proje değişiklik günlüğünde belgelenen güncellemeler ve düzeltmeler.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Kaybolmayan mesajlar ve ağla karşılaştırılan planlama",
        "changes": [
          "Mesaj gönderilirken kaydedilir, telsizin bağlanmasını bekler ve programı kapatsanız bile 72 saate kadar yeniden gönderilir. Telsizin sakladığı mesajlar bağlanınca alınır.",
          "Uzun metin numaralı parçalara bölünür. Emoji tepkileri artık MeshCore'da da çalışır.",
          "Hazır telsiz ayarları, kanal başına konum hassasiyeti, ping, Store & Forward, room server ve MeshCore tekrarlayıcı yönetimi.",
          "Haritada paketler çizgiler boyunca ilerler, varsayılan olarak tüm dönem gösterilir ve düğüm modelinin yanında telsizin çizimi yer alır.",
          "Planlamada tahmin, ağınızın daha önce duyduğu bağlantılarla karşılaştırılır, en iyi yer kapsamaya göre seçilir ve PDF'ler sokakları gösterir."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Windows'ta daha güvenilir otomatik güncelleme",
        "changes": [
          "Üst bilgideki düğme her adımı gösterir ve ayrı bir güncelleyici paketi kurmadan önce doğrular. Başarısız olursa sonraki açılışta nedeni gösterilir.",
          "Programı yeniden açmak, zaten açık olan pencereyi öne getirir."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Metin ifadelerini otomatik dönüştürme",
        "changes": [
          "Kanallarda ve özel mesajlarda yazarken :) 🙂, :( ise 🙁 olur. Sayaç dönüştürülen metnin bayt sayısını gösterir."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Başlıkta dil seçimi ve altı yeni dil",
        "changes": [
          "Sağ üst köşede bayrak ve adıyla yeni dil düğmesi, PT2VHF APRS Client’taki gibi. Ağ üzerinden erişimde her ziyaretçi kendi dilini seçer.",
          "Altı yeni dil: Almanca, Fransızca, İtalyanca, Lehçe, Malayca ve Türkçe; Portekizce, İngilizce ve İspanyolcaya ek olarak. Arayüzün tamamı çevrildi."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Sunum düğmesi, öncelikli güncelleme ve takma ad düzeltmesi",
        "changes": [
          "Harita: Sığdır ile Yenile arasındaki yeni Sunum düğmesi, tarayıcıdaki F11 gibi uygulamayı tam ekran yapar. Uygulama penceresinde ve ağ üzerinden erişimde çalışır. Çıkmak için Esc tuşuna veya aynı düğmeye basın.",
          "Düzeltildi: Uygulama yeniden başlarken sayfa açık kaldıysa takma ad verirken çıkan \"Token de segurança inválido\" (geçersiz güvenlik belirteci) hatası.",
          "Windows: otomatik güncellemeyi yalnızca aygıt yazılımı yazma işlemi erteler. Telsiz sorguları, Mesh Gateway ve kapsama analizi artık kurulumu bekletmez.",
          "Projeyi destekle düğmesi artık ağ üzerinden erişimde de, parola olmadan bile görünür ve resmi destek sayfasını açar."
        ]
      }
    ],
    "captions": {
      "map": "Mesh haritası — Brasília çevresindeki düğümler, RF bağlantıları ve topoloji",
      "messages": "Mesajlar — birincil kanal, özel konuşmalar, arama ve onaylar",
      "nodes": "Düğümler — takma adlar, donanım, atlamalar, pil, mesafe, SNR ve etkinlik",
      "connections": "Bağlantılar — USB/Seri ve Wi-Fi/TCP telsiz profilleri ve otomatik keşif",
      "rf": "İstatistikler — RF bağlantı sıralaması ve uygunluk ölçütleri",
      "chat": "İstatistikler — sohbet mesajları ve etkileşim sıralamaları"
    },
    "galleryIntro": "0.6.58 sürümünün kullanımdaki gerçek ekran görüntüleri; mesh işlemlerini ve ağ analizini gösteriyor."
  },
  "cs": {
    "summary": "Analyzujte uzly Meshtastic a MeshCore, RF spoje, provoz, zprávy a telemetrii.",
    "tagline": "Porozumějte své mesh síti, od rádia až po mapu",
    "description": [
      "PT2VHF Mesh Analyzer je samostatná aplikace pro sledování a analýzu mesh sítí. Pro data získaná z rádií Meshtastic a integrací MeshCore používá vlastní databázi SQLite, nezávisle na MeshMonitor.",
      "Připojte rádio přes USB/sériový port, Bluetooth LE nebo Wi-Fi/TCP. MQTT umožňuje sledování pouze pro příjem. Prohlížejte uzly, aktivitu a pozorované rádiové spoje na mapě, s rozlišením potvrzených RF pozorování od odvozených tras.",
      "Další funkce zahrnují zprávy, dotazy na uzly, Ping, Traceroute, telemetrii, automatizaci, statistiky a přehledy ve Windows, Linuxu a macOS."
    ],
    "features": [
      "USB/sériový port, Bluetooth LE a Wi-Fi/TCP; MQTT pouze pro příjem",
      "Mapy uzlů, RF spoje, topologie sítě, vrstvy terénu a počasí",
      "Seznamy uzlů, oblíbené, RSSI, SNR a poslední aktivita",
      "Zprávy v kanálech i soukromé, s indikátory doručení podle možností rádia",
      "Node Info, poloha, telemetrie, Ping a Traceroute, jednotlivě nebo hromadně",
      "Historie provozu, statistiky, export dat a PDF přehledy",
      "Plánované automatizace pro dotazy a diagnostiku sítě",
      "Funkce Meshtastic a MeshCore s profily pro každé připojení",
      "Nezávislá databáze SQLite, zálohy, diagnostika a aktualizace z oficiálního webu",
      "Interaktivní mapa: polohy uzlů, pozorované RF spoje a filtry zobrazení pro analýzu pokrytí a konektivity sítě.",
      "Zprávy: primární a sekundární kanály, soukromé konverzace, vyhledávání v historii, filtry a relativní časové údaje.",
      "Přehled uzlů: přezdívka, dlouhý a krátký název, role, hardware, skoky, baterie, napětí, vzdálenost, SNR, poslední interakce a poslední poloha.",
      "Správa připojení: více profilů USB/sériový port, Wi-Fi/TCP, BLE a MQTT s připojením/odpojením a automatickým vyhledáváním, kde je podporováno.",
      "Žebříček RF: přímo pozorované spoje, kompatibilní vzdálenosti, zaznamenaná pozorování, SNR a diagnostika způsobilosti.",
      "Analýza chatu: celkový počet zpráv, zapojené uzly a nejaktivnější uzly v primárním kanálu.",
      "Panely statistik: přehled, síť, RF, směrování, provoz, dotazy, chat, energie, opakovače, topologie a MeshCore.",
      "Přehledy a exporty: výstup do PDF a CSV pro dokumentaci analýzy sítě."
    ],
    "historyTitle": "Historie změn — posledních 5 verzí",
    "videoText": {"play":"Přehrát video","note":"Videa se z YouTube načtou až po kliknutí.","open":"Otevřít na YouTube"},
    "signing": {"label":"Podepisování kódu (Windows):","status":"Probíhá zavádění: aktuální verze zatím nejsou podepsané.","policy":"Zásady podepisování kódu"},
    "historyIntro": "Aktualizace a opravy zdokumentované v oficiální historii změn projektu.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Zprávy, které se neztratí, a plánování ověřené sítí",
        "changes": [
          "Zpráva se při odeslání uloží, počká na připojení rádia a opakuje se až 72 hodin, i když program zavřete. Zprávy uložené v rádiu se přijmou po připojení.",
          "Dlouhý text se rozdělí na číslované části. Reakce pomocí emoji fungují i v MeshCore.",
          "Hotová nastavení rádia, přesnost polohy pro každý kanál, ping, Store & Forward, room servery a správa převaděčů MeshCore.",
          "Na mapě se pakety pohybují po čarách, ve výchozím stavu je vidět celé období a u modelu uzlu je kresba rádia.",
          "Při plánování se předpověď porovnává se spoji, které už síť slyšela, nejlepší místo se vybírá podle pokrytí a soubory PDF ukazují ulice."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Spolehlivější automatické aktualizace ve Windows",
        "changes": [
          "Tlačítko v záhlaví ukazuje každý krok a samostatný program před instalací ověří balíček. Při chybě se důvod zobrazí po dalším spuštění.",
          "Opětovné otevření programu přenese do popředí již otevřené okno."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Automatický převod emotikonů",
        "changes": [
          "V kanálech a soukromých zprávách se při psaní :) změní na 🙂 a :( na 🙁. Počítadlo zobrazuje počet bajtů převedeného textu."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Jazyk v záhlaví a šest nových jazyků",
        "changes": [
          "Nové tlačítko jazyka v pravém horním rohu, s vlajkou a názvem, jako v PT2VHF APRS Client. Při přístupu přes síť si každý návštěvník volí vlastní jazyk.",
          "Šest nových jazyků: němčina, francouzština, italština, polština, malajština a turečtina, vedle portugalštiny, angličtiny a španělštiny. Celé rozhraní je přeloženo."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Tlačítko Prezentace, aktualizace s předností a oprava přezdívky",
        "changes": [
          "Mapa: nové tlačítko Prezentace mezi tlačítky Přizpůsobit a Obnovit přepne aplikaci na celou obrazovku, jako F11 v prohlížeči. Funguje v okně aplikace i při přístupu přes síť. Ukončíte ho klávesou Esc nebo stejným tlačítkem.",
          "Opraveno: chyba „Token de segurança inválido“ (neplatný bezpečnostní token) při zadávání přezdívky, pokud stránka zůstala otevřená během restartu aplikace.",
          "Windows: automatickou aktualizaci odkládá jen zápis firmwaru. Dotazy na rádio, Mesh Gateway a analýza pokrytí už instalaci nezdržují.",
          "Tlačítko Podpořte projekt se nyní zobrazuje i při přístupu přes síť, i bez hesla, a otevírá oficiální stránku podpory."
        ]
      }
    ],
    "captions": {
      "map": "Mapa mesh — uzly, RF spoje a topologie v okolí Brasílie",
      "messages": "Zprávy — primární kanál, soukromé konverzace, vyhledávání a potvrzení",
      "nodes": "Uzly — přezdívky, hardware, skoky, baterie, vzdálenost, SNR a aktivita",
      "connections": "Připojení — profily rádií USB/sériový port a Wi-Fi/TCP a automatické vyhledávání",
      "rf": "Statistiky — žebříček RF spojů a kritéria způsobilosti",
      "chat": "Statistiky — zprávy v chatu a žebříčky interakcí"
    },
    "galleryIntro": "Skutečné snímky obrazovky verze 0.6.58 v provozu, ukazující práci s mesh sítí a analýzu sítě."
  },
  "id": {
    "summary": "Analisis node, tautan RF, lalu lintas, pesan, dan telemetri Meshtastic dan MeshCore.",
    "tagline": "Pahami jaringan mesh Anda, dari radio hingga peta",
    "description": [
      "PT2VHF Mesh Analyzer adalah aplikasi pemantauan dan analisis jaringan mesh yang berdiri sendiri. Aplikasi ini menggunakan basis data SQLite sendiri untuk data yang dikumpulkan dari radio Meshtastic dan integrasi MeshCore, terlepas dari MeshMonitor.",
      "Sambungkan radio melalui USB/serial, Bluetooth LE, atau Wi-Fi/TCP. MQTT mendukung pemantauan hanya-terima. Lihat node, aktivitas, dan tautan radio yang teramati di peta, dengan membedakan observasi RF yang terkonfirmasi dari rute yang disimpulkan.",
      "Fitur tambahan meliputi pesan, kueri node, Ping, Traceroute, telemetri, otomasi, statistik, dan laporan di Windows, Linux, dan macOS."
    ],
    "features": [
      "USB/serial, Bluetooth LE, dan Wi-Fi/TCP; MQTT hanya-terima",
      "Peta node, tautan RF, topologi jaringan, overlay medan dan cuaca",
      "Daftar node, favorit, RSSI, SNR, dan aktivitas terakhir",
      "Pesan kanal dan pribadi dengan indikator pengiriman yang bergantung pada radio",
      "Node Info, posisi, telemetri, Ping, dan Traceroute, satu per satu atau sekaligus",
      "Riwayat lalu lintas, statistik, ekspor data, dan laporan PDF",
      "Otomasi terjadwal untuk kueri dan diagnostik jaringan",
      "Fitur Meshtastic dan MeshCore dengan profil per koneksi",
      "Basis data SQLite independen, cadangan, diagnostik, dan pembaruan dari situs resmi",
      "Peta interaktif: lokasi node, tautan RF yang teramati, dan filter tampilan untuk analisis cakupan dan konektivitas jaringan.",
      "Pesan: kanal primer dan sekunder, percakapan pribadi, pencarian riwayat, filter, dan label waktu relatif.",
      "Inventaris node: nama panggilan, nama panjang dan pendek, peran, perangkat keras, hop, baterai, tegangan, jarak, SNR, interaksi terakhir, dan posisi terakhir.",
      "Manajemen koneksi: beberapa profil USB/Serial, Wi-Fi/TCP, BLE, dan MQTT dengan sambung/putus serta penemuan otomatis jika didukung.",
      "Peringkat RF: tautan yang teramati langsung, jarak yang kompatibel, observasi yang tercatat, SNR, dan diagnostik kelayakan.",
      "Analitik obrolan: total pesan, node yang berpartisipasi, dan node paling aktif di kanal primer.",
      "Panel statistik: ikhtisar, jaringan, RF, perutean, lalu lintas, kueri, obrolan, energi, repeater, topologi, dan MeshCore.",
      "Laporan dan ekspor: keluaran PDF dan CSV untuk mendokumentasikan analisis jaringan."
    ],
    "historyTitle": "Catatan perubahan — 5 versi terakhir",
    "videoText": {"play":"Tonton video","note":"Video baru dimuat dari YouTube saat Anda mengklik.","open":"Buka di YouTube"},
    "signing": {"label":"Penandatanganan kode (Windows):","status":"Sedang disiapkan: versi saat ini belum ditandatangani.","policy":"Kebijakan penandatanganan kode"},
    "historyIntro": "Pembaruan dan perbaikan yang didokumentasikan dalam catatan perubahan resmi proyek.",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "Pesan tidak hilang dan perencanaan diperiksa dengan jaringan",
        "changes": [
          "Pesan disimpan saat dikirim, menunggu radio tersambung, dan terus dikirim ulang hingga 72 jam, bahkan jika program ditutup. Pesan yang disimpan radio diterima saat tersambung.",
          "Teks panjang dibagi menjadi bagian bernomor. Reaksi emoji kini juga berfungsi di MeshCore.",
          "Pengaturan radio siap pakai, presisi posisi per kanal, ping, Store & Forward, room server, dan administrasi repeater MeshCore.",
          "Di peta, paket bergerak di sepanjang garis, seluruh periode ditampilkan secara bawaan, dan gambar radio muncul di samping model node.",
          "Dalam perencanaan, prediksi dibandingkan dengan tautan yang sudah didengar jaringan Anda, lokasi terbaik dipilih menurut cakupan, dan PDF menampilkan jalan."
        ]
      },
      {
        "version": "0.7.8",
        "title": "Pembaruan otomatis lebih andal di Windows",
        "changes": [
          "Tombol di bagian atas menampilkan setiap langkah, dan pembaru terpisah memeriksa paket sebelum memasang. Jika gagal, alasannya ditampilkan saat program dibuka lagi.",
          "Membuka program lagi akan menampilkan jendela yang sudah terbuka."
        ]
      },
      {
        "version": "0.7.7",
        "title": "Konversi emotikon otomatis",
        "changes": [
          "Di kanal dan pesan pribadi, :) menjadi 🙂 dan :( menjadi 🙁 saat diketik. Penghitung menampilkan jumlah byte teks yang sudah dikonversi."
        ]
      },
      {
        "version": "0.7.6",
        "title": "Bahasa di header dan enam bahasa baru",
        "changes": [
          "Tombol bahasa baru di pojok kanan atas, dengan bendera dan nama, seperti di PT2VHF APRS Client. Melalui akses jaringan, setiap pengunjung memilih bahasanya sendiri.",
          "Enam bahasa baru: Jerman, Prancis, Italia, Polandia, Melayu, dan Turki, selain Portugis, Inggris, dan Spanyol. Seluruh antarmuka sudah diterjemahkan."
        ]
      },
      {
        "version": "0.7.5",
        "title": "Tombol Presentasi, pembaruan diprioritaskan, dan perbaikan nama panggilan",
        "changes": [
          "Peta: tombol baru Presentasi, di antara Sesuaikan dan Segarkan, membuat aplikasi tampil layar penuh, seperti F11 di browser. Berfungsi di jendela aplikasi dan pada akses lewat jaringan. Untuk keluar, tekan Esc atau tombol yang sama.",
          "Diperbaiki: galat \"Token de segurança inválido\" (token keamanan tidak valid) saat memberi nama panggilan ketika halaman dibiarkan terbuka selama aplikasi dimulai ulang.",
          "Windows: hanya penulisan firmware yang menunda pembaruan otomatis. Kueri radio, Mesh Gateway, dan analisis cakupan tidak lagi menahan pemasangan.",
          "Tombol Dukung proyek kini juga muncul pada akses lewat jaringan, bahkan tanpa kata sandi, dan membuka halaman dukungan resmi."
        ]
      }
    ],
    "captions": {
      "map": "Peta mesh — node, tautan RF, dan topologi di sekitar Brasília",
      "messages": "Pesan — kanal primer, percakapan pribadi, pencarian, dan konfirmasi",
      "nodes": "Node — nama panggilan, perangkat keras, hop, baterai, jarak, SNR, dan aktivitas",
      "connections": "Koneksi — profil radio USB/Serial dan Wi-Fi/TCP serta penemuan otomatis",
      "rf": "Statistik — peringkat tautan RF dan kriteria kelayakan",
      "chat": "Statistik — pesan obrolan dan peringkat interaksi"
    },
    "galleryIntro": "Tangkapan layar asli versi 0.6.58 yang sedang digunakan, menampilkan operasi mesh dan analisis jaringan."
  },
  "th": {
    "summary": "วิเคราะห์โหนด Meshtastic และ MeshCore ลิงก์ RF การรับส่งข้อมูล ข้อความ และ telemetry",
    "tagline": "เข้าใจเครือข่าย mesh ของคุณ ตั้งแต่วิทยุจนถึงแผนที่",
    "description": [
      "PT2VHF Mesh Analyzer เป็นแอปพลิเคชันตรวจสอบและวิเคราะห์เครือข่าย mesh แบบสแตนด์อโลน ใช้ฐานข้อมูล SQLite ของตัวเองสำหรับข้อมูลที่เก็บจากวิทยุ Meshtastic และการเชื่อมต่อ MeshCore โดยไม่ขึ้นกับ MeshMonitor",
      "เชื่อมต่อวิทยุผ่าน USB/serial, Bluetooth LE หรือ Wi-Fi/TCP MQTT รองรับการตรวจสอบแบบรับอย่างเดียว ดูโหนด กิจกรรม และลิงก์วิทยุที่สังเกตได้บนแผนที่ โดยแยกการสังเกต RF ที่ยืนยันแล้วออกจากเส้นทางที่อนุมาน",
      "คุณสมบัติเพิ่มเติม ได้แก่ ข้อความ การสอบถามโหนด Ping, Traceroute, telemetry ระบบอัตโนมัติ สถิติ และรายงาน บน Windows, Linux และ macOS"
    ],
    "features": [
      "USB/serial, Bluetooth LE และ Wi-Fi/TCP; MQTT แบบรับอย่างเดียว",
      "แผนที่โหนด ลิงก์ RF โทโพโลยีเครือข่าย และเลเยอร์ภูมิประเทศและสภาพอากาศ",
      "รายชื่อโหนด รายการโปรด RSSI, SNR และกิจกรรมล่าสุด",
      "ข้อความในช่องสัญญาณและข้อความส่วนตัว พร้อมตัวแสดงสถานะการส่งที่ขึ้นกับวิทยุ",
      "Node Info ตำแหน่ง telemetry, Ping และ Traceroute ทีละรายการหรือเป็นชุด",
      "ประวัติการรับส่งข้อมูล สถิติ การส่งออกข้อมูล และรายงาน PDF",
      "ระบบอัตโนมัติตามกำหนดเวลาสำหรับการสอบถามและการวินิจฉัยเครือข่าย",
      "คุณสมบัติของ Meshtastic และ MeshCore พร้อมโปรไฟล์ต่อการเชื่อมต่อ",
      "ฐานข้อมูล SQLite อิสระ การสำรองข้อมูล การวินิจฉัย และการอัปเดตจากเว็บไซต์ทางการ",
      "แผนที่แบบโต้ตอบ: ตำแหน่งโหนด ลิงก์ RF ที่สังเกตได้ และตัวกรองการแสดงผลสำหรับวิเคราะห์พื้นที่ครอบคลุมและการเชื่อมต่อของเครือข่าย",
      "ข้อความ: ช่องสัญญาณหลักและรอง การสนทนาส่วนตัว ค้นหาประวัติ ตัวกรอง และป้ายเวลาแบบสัมพัทธ์",
      "รายการโหนด: ชื่อเล่น ชื่อยาวและชื่อสั้น บทบาท ฮาร์ดแวร์ ฮอป แบตเตอรี่ แรงดันไฟฟ้า ระยะทาง SNR การโต้ตอบล่าสุด และตำแหน่งล่าสุด",
      "การจัดการการเชื่อมต่อ: โปรไฟล์ USB/Serial, Wi-Fi/TCP, BLE และ MQTT หลายรายการ พร้อมเชื่อมต่อ/ตัดการเชื่อมต่อ และค้นหาอัตโนมัติเมื่อรองรับ",
      "การจัดอันดับ RF: ลิงก์ที่สังเกตได้โดยตรง ระยะทางที่สอดคล้อง การสังเกตที่บันทึกไว้ SNR และการวินิจฉัยคุณสมบัติ",
      "การวิเคราะห์แชท: จำนวนข้อความทั้งหมด โหนดที่เข้าร่วม และโหนดที่มีกิจกรรมมากที่สุดในช่องสัญญาณหลัก",
      "แผงสถิติ: ภาพรวม เครือข่าย RF การกำหนดเส้นทาง การรับส่งข้อมูล การสอบถาม แชท พลังงาน รีพีตเตอร์ โทโพโลยี และ MeshCore",
      "รายงานและการส่งออก: ผลลัพธ์ PDF และ CSV สำหรับจัดทำเอกสารการวิเคราะห์เครือข่าย"
    ],
    "historyTitle": "บันทึกการเปลี่ยนแปลง — 5 เวอร์ชันล่าสุด",
    "videoText": {"play":"ดูวิดีโอ","note":"วิดีโอจะโหลดจาก YouTube เมื่อคุณคลิกเท่านั้น","open":"เปิดบน YouTube"},
    "signing": {"label":"การลงนามโค้ด (Windows):","status":"อยู่ระหว่างการตั้งค่า: เวอร์ชันปัจจุบันยังไม่ได้ลงนาม","policy":"นโยบายการลงนามโค้ด"},
    "historyIntro": "การอัปเดตและการแก้ไขที่บันทึกไว้ในบันทึกการเปลี่ยนแปลงอย่างเป็นทางการของโปรเจกต์",
    "changelog": [
      {
        "version": "0.8.0",
        "title": "ข้อความไม่สูญหาย และการวางแผนที่ตรวจสอบกับเครือข่ายจริง",
        "changes": [
          "ข้อความจะถูกบันทึกเมื่อส่ง รอให้วิทยุเชื่อมต่อ และส่งซ้ำต่อเนื่องได้นานถึง 72 ชั่วโมง แม้ปิดโปรแกรมไปแล้ว ข้อความที่วิทยุเก็บไว้จะได้รับเมื่อเชื่อมต่อ",
          "ข้อความยาวจะแบ่งเป็นส่วนที่มีหมายเลขกำกับ และตอบกลับด้วยอีโมจิบน MeshCore ได้แล้ว",
          "การตั้งค่าวิทยุสำเร็จรูป ความแม่นยำของตำแหน่งแยกตามช่อง ping, Store & Forward, room server และการจัดการรีพีตเตอร์ MeshCore",
          "บนแผนที่ แพ็กเก็ตจะเคลื่อนที่ไปตามเส้น แสดงช่วงเวลาทั้งหมดเป็นค่าเริ่มต้น และมีภาพวาดวิทยุข้างรุ่นของโหนด",
          "ในการวางแผน ผลคาดการณ์จะเทียบกับลิงก์ที่เครือข่ายเคยรับได้จริง เลือกจุดที่ดีที่สุดตามพื้นที่ครอบคลุม และ PDF แสดงถนน"
        ]
      },
      {
        "version": "0.7.8",
        "title": "อัปเดตอัตโนมัติบน Windows เชื่อถือได้มากขึ้น",
        "changes": [
          "ปุ่มด้านบนแสดงทุกขั้นตอน และตัวอัปเดตแยกต่างหากจะตรวจสอบแพ็กเกจก่อนติดตั้ง หากล้มเหลว จะแสดงสาเหตุเมื่อเปิดโปรแกรมครั้งถัดไป",
          "การเปิดโปรแกรมซ้ำจะนำหน้าต่างที่เปิดอยู่แล้วขึ้นมาด้านหน้า"
        ]
      },
      {
        "version": "0.7.7",
        "title": "แปลงอีโมติคอนโดยอัตโนมัติ",
        "changes": [
          "เมื่อพิมพ์ในช่องหรือข้อความส่วนตัว :) จะกลายเป็น 🙂 และ :( จะกลายเป็น 🙁 ตัวนับจะแสดงจำนวนไบต์ของข้อความหลังแปลง"
        ]
      },
      {
        "version": "0.7.6",
        "title": "ภาษาบนแถบหัวและหกภาษาใหม่",
        "changes": [
          "ปุ่มเลือกภาษาใหม่ที่มุมขวาบน พร้อมธงและชื่อภาษา เหมือนใน PT2VHF APRS Client เมื่อเข้าผ่านเครือข่าย ผู้เยี่ยมชมแต่ละคนเลือกภาษาของตนเองได้",
          "หกภาษาใหม่: เยอรมัน ฝรั่งเศส อิตาลี โปแลนด์ มลายู และตุรกี นอกเหนือจากโปรตุเกส อังกฤษ และสเปน ส่วนติดต่อทั้งหมดได้รับการแปลแล้ว"
        ]
      },
      {
        "version": "0.7.5",
        "title": "ปุ่มนำเสนอ การอัปเดตมาก่อน และแก้ไขข้อผิดพลาดชื่อเล่น",
        "changes": [
          "แผนที่: ปุ่มใหม่ \"นำเสนอ\" ระหว่างปุ่มจัดพอดีและรีเฟรช ทำให้แอปแสดงเต็มหน้าจอ เหมือน F11 ในเบราว์เซอร์ ใช้ได้ทั้งในหน้าต่างแอปและเมื่อเข้าผ่านเครือข่าย กด Esc หรือกดปุ่มเดิมเพื่อออก",
          "แก้ไขข้อผิดพลาด \"Token de segurança inválido\" (โทเค็นความปลอดภัยไม่ถูกต้อง) เมื่อตั้งชื่อเล่นในหน้าที่เปิดค้างไว้ระหว่างที่แอปเริ่มใหม่",
          "Windows: มีเพียงการเขียนเฟิร์มแวร์เท่านั้นที่เลื่อนการอัปเดตอัตโนมัติ การสอบถามวิทยุ Mesh Gateway และการวิเคราะห์พื้นที่ครอบคลุมจะไม่หน่วงการติดตั้งอีกต่อไป",
          "ปุ่มสนับสนุนโครงการจะแสดงเมื่อเข้าผ่านเครือข่ายด้วย แม้ไม่มีรหัสผ่าน และเปิดหน้าสนับสนุนอย่างเป็นทางการ"
        ]
      }
    ],
    "captions": {
      "map": "แผนที่ mesh — โหนด ลิงก์ RF และโทโพโลยีรอบบราซิเลีย",
      "messages": "ข้อความ — ช่องสัญญาณหลัก การสนทนาส่วนตัว การค้นหา และการตอบรับ",
      "nodes": "โหนด — ชื่อเล่น ฮาร์ดแวร์ ฮอป แบตเตอรี่ ระยะทาง SNR และกิจกรรม",
      "connections": "การเชื่อมต่อ — โปรไฟล์วิทยุ USB/Serial และ Wi-Fi/TCP และการค้นหาอัตโนมัติ",
      "rf": "สถิติ — การจัดอันดับลิงก์ RF และเกณฑ์คุณสมบัติ",
      "chat": "สถิติ — ข้อความแชทและการจัดอันดับการโต้ตอบ"
    },
    "galleryIntro": "ภาพหน้าจอจริงของเวอร์ชัน 0.6.58 ขณะใช้งาน แสดงการทำงานของ mesh และการวิเคราะห์เครือข่าย"
  }
};
