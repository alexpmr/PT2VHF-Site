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
      },
      {
        "version": "0.7.4",
        "title": "Enlaces RF e MQTT separados no mapa",
        "changes": [
          "Mapa: o menu Ver agora separa Enlaces RF e Enlaces MQTT, cada um com o próprio contador. A legenda mostra a linha contínua (RF) e a tracejada (MQTT).",
          "Windows: a versão nova é instalada assim que o rádio fica livre. Antes, se o aplicativo estivesse enviando uma consulta a um nó, a instalação só era tentada de novo 30 segundos depois.",
          "O arquivo update.log passa a registrar cada busca por versão nova e cada etapa da atualização automática."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Apoie o projeto com QR Code do Pix",
        "changes": [
          "Apoie o projeto: o Pix agora é um cartão com a marca, o QR Code e a chave embaixo. Aponte a câmera do aplicativo do seu banco, digite o valor e confira o nome do beneficiário antes de confirmar.",
          "Saíram o campo com a chave e o botão de copiar. A chave embaixo do QR Code continua selecionável."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Atualização automática sem clique",
        "changes": [
          "Windows: com a atualização automática ligada, o aplicativo baixa a versão nova assim que a encontra e instala logo que o pacote é conferido. Não é mais preciso clicar em \"Nova Versão\".",
          "O botão do topo mostra \"Atualizando...\" enquanto a atualização automática está agindo."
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
      },
      {
        "version": "0.7.4",
        "title": "RF and MQTT links separated on the map",
        "changes": [
          "Map: the View menu now separates RF links and MQTT links, each with its own counter. The legend shows the solid line (RF) and the dashed line (MQTT).",
          "Windows: the new version is installed as soon as the radio is free. Before, if the app was sending a query to a node, the installation was only retried 30 seconds later.",
          "The update.log file now records every check for a new version and every step of the automatic update."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Support the project with a Pix QR code",
        "changes": [
          "Support the project: Pix is now a card with the brand, the QR code and the key below it. Point your banking app’s camera at it, type the amount and check the recipient’s name before confirming.",
          "The key field and the copy button were removed. The key below the QR code can still be selected."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Automatic update with no click",
        "changes": [
          "Windows: with automatic update on, the app downloads the new version as soon as it finds it and installs it as soon as the package is verified. You no longer need to click \"Nova Versão\" (New version).",
          "The top button shows \"Atualizando...\" (Updating) while the automatic update is working."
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
      },
      {
        "version": "0.7.4",
        "title": "Enlaces RF y MQTT separados en el mapa",
        "changes": [
          "Mapa: el menú Ver ahora separa Enlaces RF y Enlaces MQTT, cada uno con su propio contador. La leyenda muestra la línea continua (RF) y la discontinua (MQTT).",
          "Windows: la nueva versión se instala en cuanto la radio queda libre. Antes, si la aplicación estaba enviando una consulta a un nodo, la instalación solo se reintentaba 30 segundos después.",
          "El archivo update.log ahora registra cada búsqueda de versión nueva y cada etapa de la actualización automática."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Apoye el proyecto con código QR de Pix",
        "changes": [
          "Apoye el proyecto: el Pix ahora es una tarjeta con la marca, el código QR y la clave debajo. Apunte la cámara de la aplicación de su banco, escriba el valor y verifique el nombre del beneficiario antes de confirmar.",
          "Se quitaron el campo con la clave y el botón de copiar. La clave debajo del código QR sigue siendo seleccionable."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Actualización automática sin clic",
        "changes": [
          "Windows: con la actualización automática activada, la aplicación descarga la versión nueva en cuanto la encuentra y la instala en cuanto se verifica el paquete. Ya no hace falta pulsar \"Nova Versão\" (Nueva versión).",
          "El botón superior muestra \"Atualizando...\" (Actualizando) mientras la actualización automática está en curso."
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
      },
      {
        "version": "0.7.4",
        "title": "Liaisons RF et MQTT séparées sur la carte",
        "changes": [
          "Carte : le menu Voir sépare désormais les liaisons RF et les liaisons MQTT, chacune avec son compteur. La légende montre la ligne continue (RF) et la ligne en tirets (MQTT).",
          "Windows : la nouvelle version est installée dès que la radio est libre. Auparavant, si l’application envoyait une requête à un nœud, l’installation n’était retentée que 30 secondes plus tard.",
          "Le fichier update.log enregistre désormais chaque recherche de nouvelle version et chaque étape de la mise à jour automatique."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Soutenez le projet avec le code QR Pix",
        "changes": [
          "Soutenez le projet : le Pix est maintenant une carte avec la marque, le code QR et la clé en dessous. Pointez la caméra de l’application de votre banque, saisissez le montant et vérifiez le nom du bénéficiaire avant de confirmer.",
          "Le champ de la clé et le bouton de copie ont été retirés. La clé sous le code QR reste sélectionnable."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Mise à jour automatique sans clic",
        "changes": [
          "Windows : avec la mise à jour automatique activée, l’application télécharge la nouvelle version dès qu’elle la trouve et l’installe dès que le paquet est vérifié. Il n’est plus nécessaire de cliquer sur « Nova Versão » (Nouvelle version).",
          "Le bouton du haut affiche « Atualizando... » (Mise à jour) pendant que la mise à jour automatique est en cours."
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
      },
      {
        "version": "0.7.4",
        "title": "RF- und MQTT-Verbindungen auf der Karte getrennt",
        "changes": [
          "Karte: Das Menü „Ansicht“ trennt jetzt RF-Verbindungen und MQTT-Verbindungen, jeweils mit eigenem Zähler. Die Legende zeigt die durchgezogene Linie (RF) und die gestrichelte Linie (MQTT).",
          "Windows: Die neue Version wird installiert, sobald das Funkgerät frei ist. Bisher wurde die Installation erst 30 Sekunden später erneut versucht, wenn die App gerade eine Abfrage an einen Knoten sendete.",
          "Die Datei update.log protokolliert jetzt jede Suche nach einer neuen Version und jeden Schritt des automatischen Updates."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Projekt unterstützen mit Pix-QR-Code",
        "changes": [
          "Projekt unterstützen: Pix ist jetzt eine Karte mit der Marke, dem QR-Code und dem Schlüssel darunter. Richten Sie die Kamera Ihrer Banking-App darauf, geben Sie den Betrag ein und prüfen Sie den Namen des Empfängers, bevor Sie bestätigen.",
          "Das Feld mit dem Schlüssel und die Schaltfläche zum Kopieren wurden entfernt. Der Schlüssel unter dem QR-Code bleibt markierbar."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Automatische Aktualisierung ohne Klick",
        "changes": [
          "Windows: Bei eingeschalteter automatischer Aktualisierung lädt die Anwendung die neue Version herunter, sobald sie sie findet, und installiert sie, sobald das Paket geprüft ist. Ein Klick auf „Nova Versão“ (Neue Version) ist nicht mehr nötig.",
          "Die Schaltfläche oben zeigt „Atualizando...“ (Aktualisierung läuft), solange die automatische Aktualisierung arbeitet."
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
      },
      {
        "version": "0.7.4",
        "title": "Collegamenti RF e MQTT separati sulla mappa",
        "changes": [
          "Mappa: il menu Vedi ora separa i collegamenti RF e i collegamenti MQTT, ciascuno con il proprio contatore. La legenda mostra la linea continua (RF) e quella tratteggiata (MQTT).",
          "Windows: la nuova versione viene installata appena la radio è libera. Prima, se l’app stava inviando una richiesta a un nodo, l’installazione veniva ritentata solo 30 secondi dopo.",
          "Il file update.log ora registra ogni ricerca di una nuova versione e ogni fase dell’aggiornamento automatico."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Sostieni il progetto con il codice QR Pix",
        "changes": [
          "Sostieni il progetto: il Pix ora è una scheda con il marchio, il codice QR e la chiave sotto. Inquadra con la fotocamera dell’app della tua banca, inserisci l’importo e controlla il nome del beneficiario prima di confermare.",
          "Sono stati rimossi il campo con la chiave e il pulsante per copiarla. La chiave sotto il codice QR resta selezionabile."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Aggiornamento automatico senza clic",
        "changes": [
          "Windows: con l’aggiornamento automatico attivo, l’applicazione scarica la nuova versione appena la trova e la installa appena il pacchetto è verificato. Non serve più fare clic su \"Nova Versão\" (Nuova versione).",
          "Il pulsante in alto mostra \"Atualizando...\" (Aggiornamento in corso) mentre l’aggiornamento automatico è in corso."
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
      },
      {
        "version": "0.7.4",
        "title": "地图上分开显示 RF 链路和 MQTT 链路",
        "changes": [
          "地图：“查看”菜单现在把 RF 链路和 MQTT 链路分开，各有自己的计数。图例显示实线（RF）和虚线（MQTT）。",
          "Windows：电台一空闲就安装新版本。此前，如果应用正在向节点发送查询，要等 30 秒后才会再次尝试安装。",
          "update.log 文件现在会记录每次新版本检查和自动更新的每个步骤。"
        ]
      },
      {
        "version": "0.7.3",
        "title": "使用 Pix 二维码支持本项目",
        "changes": [
          "支持本项目：Pix 现在是一张卡片，包含标志、二维码和下方的密钥。用银行应用的摄像头扫描，输入金额，并在确认前核对收款人姓名。",
          "密钥输入框和复制按钮已移除。二维码下方的密钥仍可选中。"
        ]
      },
      {
        "version": "0.7.2",
        "title": "无需点击的自动更新",
        "changes": [
          "Windows：开启自动更新后，本应用一发现新版本就开始下载，安装包校验通过后立即安装。不再需要点击“Nova Versão”（新版本）。",
          "自动更新进行时，顶部按钮显示“Atualizando...”（正在更新）。"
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
      },
      {
        "version": "0.7.4",
        "title": "Łącza RF i MQTT rozdzielone na mapie",
        "changes": [
          "Mapa: menu Widok rozdziela teraz łącza RF i łącza MQTT, każde z własnym licznikiem. Legenda pokazuje linię ciągłą (RF) i przerywaną (MQTT).",
          "Windows: nowa wersja jest instalowana, gdy tylko radio jest wolne. Wcześniej, jeśli aplikacja wysyłała zapytanie do węzła, instalacja była ponawiana dopiero po 30 sekundach.",
          "Plik update.log zapisuje teraz każde sprawdzenie nowej wersji i każdy etap automatycznej aktualizacji."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Wesprzyj projekt kodem QR Pix",
        "changes": [
          "Wesprzyj projekt: Pix to teraz karta z logo, kodem QR i kluczem pod spodem. Skieruj na nią aparat aplikacji bankowej, wpisz kwotę i sprawdź nazwę odbiorcy przed potwierdzeniem.",
          "Usunięto pole klucza i przycisk kopiowania. Klucz pod kodem QR nadal można zaznaczyć."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Automatyczna aktualizacja bez klikania",
        "changes": [
          "Windows: przy włączonej automatycznej aktualizacji aplikacja pobiera nową wersję, gdy tylko ją znajdzie, i instaluje ją zaraz po weryfikacji pakietu. Nie trzeba już klikać „Nova Versão” (Nowa wersja).",
          "Górny przycisk pokazuje „Atualizando...” (Aktualizowanie), gdy trwa automatyczna aktualizacja."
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
      },
      {
        "version": "0.7.4",
        "title": "Pautan RF dan MQTT diasingkan pada peta",
        "changes": [
          "Peta: menu Lihat kini mengasingkan pautan RF dan pautan MQTT, masing-masing dengan pembilang sendiri. Petunjuk memaparkan garisan padu (RF) dan garisan putus-putus (MQTT).",
          "Windows: versi baharu dipasang sebaik sahaja radio lapang. Sebelum ini, jika aplikasi sedang menghantar pertanyaan kepada nod, pemasangan hanya dicuba semula 30 saat kemudian.",
          "Fail update.log kini merekodkan setiap semakan versi baharu dan setiap langkah kemas kini automatik."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Sokong projek dengan kod QR Pix",
        "changes": [
          "Sokong projek: Pix kini ialah kad dengan jenama, kod QR dan kunci di bawahnya. Halakan kamera aplikasi perbankan anda kepadanya, taip jumlah dan semak nama penerima sebelum mengesahkan.",
          "Medan kunci dan butang salin telah dibuang. Kunci di bawah kod QR masih boleh dipilih."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Kemas kini automatik tanpa klik",
        "changes": [
          "Windows: dengan kemas kini automatik dihidupkan, aplikasi memuat turun versi baharu sebaik sahaja ia ditemui dan memasangnya sebaik sahaja pakej disahkan. Anda tidak perlu lagi klik \"Nova Versão\" (Versi baharu).",
          "Butang atas menunjukkan \"Atualizando...\" (Mengemas kini) semasa kemas kini automatik sedang berjalan."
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
      },
      {
        "version": "0.7.4",
        "title": "RF- és MQTT-kapcsolatok külön a térképen",
        "changes": [
          "Térkép: a Nézet menü mostantól külön kezeli az RF- és az MQTT-kapcsolatokat, mindkettőt saját számlálóval. A jelmagyarázat a folytonos (RF) és a szaggatott (MQTT) vonalat mutatja.",
          "Windows: az új verzió azonnal települ, amint a rádió szabad. Korábban, ha az alkalmazás éppen lekérdezést küldött egy csomópontnak, a telepítést csak 30 másodperc múlva próbálta újra.",
          "Az update.log fájl mostantól rögzíti az új verzió minden keresését és az automatikus frissítés minden lépését."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Támogasd a projektet Pix QR-kóddal",
        "changes": [
          "Támogasd a projektet: a Pix mostantól egy kártya a márkajelzéssel, a QR-kóddal és alatta a kulccsal. Irányítsd rá a banki alkalmazásod kameráját, írd be az összeget, és megerősítés előtt ellenőrizd a kedvezményezett nevét.",
          "A kulcsmezőt és a másolás gombot eltávolítottuk. A QR-kód alatti kulcs továbbra is kijelölhető."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Automatikus frissítés kattintás nélkül",
        "changes": [
          "Windows: bekapcsolt automatikus frissítésnél az alkalmazás az új verziót azonnal letölti, amint megtalálja, és telepíti, amint a csomag ellenőrzése megtörtént. Már nem kell a „Nova Versão” (Új verzió) gombra kattintanod.",
          "A felső gomb „Atualizando...” (Frissítés folyamatban) feliratot mutat, amíg az automatikus frissítés fut."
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
      },
      {
        "version": "0.7.4",
        "title": "Haritada RF ve MQTT bağlantıları ayrıldı",
        "changes": [
          "Harita: Görünüm menüsü artık RF bağlantılarını ve MQTT bağlantılarını ayırıyor; her birinin kendi sayacı var. Gösterge düz çizgiyi (RF) ve kesikli çizgiyi (MQTT) gösteriyor.",
          "Windows: yeni sürüm, telsiz boşalır boşalmaz kurulur. Önceden uygulama bir düğüme sorgu gönderiyorsa kurulum ancak 30 saniye sonra yeniden deneniyordu.",
          "update.log dosyası artık her yeni sürüm denetimini ve otomatik güncellemenin her adımını kaydediyor."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Pix QR koduyla projeyi destekleyin",
        "changes": [
          "Projeyi destekle: Pix artık marka, QR kodu ve altında anahtar bulunan bir kart. Bankacılık uygulamanızın kamerasını ona tutun, tutarı yazın ve onaylamadan önce alıcının adını kontrol edin.",
          "Anahtar alanı ve kopyala düğmesi kaldırıldı. QR kodunun altındaki anahtar hâlâ seçilebilir."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Tıklamadan otomatik güncelleme",
        "changes": [
          "Windows: otomatik güncelleme açıkken uygulama yeni sürümü bulur bulmaz indirir ve paket doğrulanır doğrulanmaz kurar. Artık \"Nova Versão\" (Yeni sürüm) düğmesine tıklamanız gerekmiyor.",
          "Otomatik güncelleme çalışırken üst düğme \"Atualizando...\" (Güncelleniyor) gösterir."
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
      },
      {
        "version": "0.7.4",
        "title": "Spoje RF a MQTT na mapě odděleně",
        "changes": [
          "Mapa: nabídka Zobrazit nyní odděluje spoje RF a spoje MQTT, každý s vlastním počitadlem. Legenda ukazuje plnou čáru (RF) a přerušovanou čáru (MQTT).",
          "Windows: nová verze se nainstaluje, jakmile je rádio volné. Dříve, pokud aplikace právě odesílala dotaz uzlu, se instalace zkusila znovu až za 30 sekund.",
          "Soubor update.log nyní zaznamenává každou kontrolu nové verze a každý krok automatické aktualizace."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Podpořte projekt pomocí QR kódu Pix",
        "changes": [
          "Podpořte projekt: Pix je nyní karta se značkou, QR kódem a klíčem pod ním. Namiřte na něj fotoaparát v bankovní aplikaci, zadejte částku a před potvrzením zkontrolujte jméno příjemce.",
          "Pole s klíčem a tlačítko kopírování byly odstraněny. Klíč pod QR kódem lze stále označit."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Automatická aktualizace bez kliknutí",
        "changes": [
          "Windows: se zapnutou automatickou aktualizací aplikace stáhne novou verzi, jakmile ji najde, a nainstaluje ji, jakmile je balíček ověřen. Už nemusíte klikat na „Nova Versão“ (Nová verze).",
          "Horní tlačítko ukazuje „Atualizando...“ (Aktualizuje se), zatímco probíhá automatická aktualizace."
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
      },
      {
        "version": "0.7.4",
        "title": "Tautan RF dan MQTT dipisah di peta",
        "changes": [
          "Peta: menu Lihat kini memisahkan tautan RF dan tautan MQTT, masing-masing dengan penghitungnya sendiri. Legenda menampilkan garis utuh (RF) dan garis putus-putus (MQTT).",
          "Windows: versi baru dipasang begitu radio bebas. Sebelumnya, jika aplikasi sedang mengirim kueri ke sebuah node, pemasangan baru dicoba lagi 30 detik kemudian.",
          "Berkas update.log kini mencatat setiap pemeriksaan versi baru dan setiap langkah pembaruan otomatis."
        ]
      },
      {
        "version": "0.7.3",
        "title": "Dukung proyek dengan kode QR Pix",
        "changes": [
          "Dukung proyek: Pix kini berupa kartu dengan merek, kode QR, dan kunci di bawahnya. Arahkan kamera aplikasi bank Anda ke kartu itu, ketik jumlahnya, dan periksa nama penerima sebelum mengonfirmasi.",
          "Kolom kunci dan tombol salin telah dihapus. Kunci di bawah kode QR tetap dapat diseleksi."
        ]
      },
      {
        "version": "0.7.2",
        "title": "Pembaruan otomatis tanpa klik",
        "changes": [
          "Windows: dengan pembaruan otomatis aktif, aplikasi mengunduh versi baru begitu menemukannya dan memasangnya begitu paket terverifikasi. Anda tidak perlu lagi mengklik \"Nova Versão\" (Versi baru).",
          "Tombol di bagian atas menampilkan \"Atualizando...\" (Memperbarui) selama pembaruan otomatis berjalan."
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
      },
      {
        "version": "0.7.4",
        "title": "แยกลิงก์ RF และลิงก์ MQTT บนแผนที่",
        "changes": [
          "แผนที่: เมนูมุมมองแยกลิงก์ RF และลิงก์ MQTT ออกจากกัน แต่ละแบบมีตัวนับของตัวเอง คำอธิบายสัญลักษณ์แสดงเส้นทึบ (RF) และเส้นประ (MQTT)",
          "Windows: ติดตั้งเวอร์ชันใหม่ทันทีที่วิทยุว่าง ก่อนหน้านี้ หากแอปกำลังส่งคำขอไปยังโหนด จะลองติดตั้งอีกครั้งหลังจาก 30 วินาที",
          "ไฟล์ update.log จะบันทึกการตรวจหาเวอร์ชันใหม่ทุกครั้งและทุกขั้นตอนของการอัปเดตอัตโนมัติ"
        ]
      },
      {
        "version": "0.7.3",
        "title": "สนับสนุนโปรเจกต์ด้วย QR code ของ Pix",
        "changes": [
          "สนับสนุนโปรเจกต์: Pix เป็นการ์ดที่มีโลโก้ QR code และคีย์อยู่ด้านล่างแล้ว ส่องกล้องของแอปธนาคารไปที่ QR พิมพ์จำนวนเงิน และตรวจสอบชื่อผู้รับก่อนยืนยัน",
          "ช่องคีย์และปุ่มคัดลอกถูกนำออกแล้ว คีย์ที่อยู่ใต้ QR code ยังสามารถเลือกได้"
        ]
      },
      {
        "version": "0.7.2",
        "title": "อัปเดตอัตโนมัติโดยไม่ต้องคลิก",
        "changes": [
          "Windows: เมื่อเปิดการอัปเดตอัตโนมัติ แอปจะดาวน์โหลดเวอร์ชันใหม่ทันทีที่พบและติดตั้งทันทีที่ตรวจสอบแพ็กเกจแล้ว คุณไม่ต้องคลิก \"Nova Versão\" (เวอร์ชันใหม่) อีกต่อไป",
          "ปุ่มด้านบนแสดง \"Atualizando...\" (กำลังอัปเดต) ขณะที่การอัปเดตอัตโนมัติกำลังทำงาน"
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
