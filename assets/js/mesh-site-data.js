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
    "historyIntro": "Novidades e correções documentadas no changelog oficial do projeto.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Tela de apoio mais simples e correções no Linux",
        "changes": [
          "Apoie o projeto: a tela ficou mais simples. O Pix agora é a chave Pix, com o botão de copiar e o nome do beneficiário para conferir no banco. Saíram os valores, o \"Gerar Pix\" e o QR Code.",
          "Linux: ao abrir, o aplicativo deixou de mostrar o erro falso \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\". No Linux ele abre no navegador padrão, de propósito.",
          "Correção: um pedido que não é HTTP na porta do aplicativo (por exemplo, um navegador tentando HTTPS) recebe \"400\" em vez de encher o terminal de mensagens de erro."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Apoie o projeto",
        "changes": [
          "Botão ♥ Apoie o projeto no topo, em Ajuda e em Sobre, para quem quiser contribuir voluntariamente por Pix (QR Code e Pix Copia e Cola gerados no próprio aplicativo) ou Buy Me a Coffee. O aplicativo continua 100% gratuito, sem publicidade e sem funções pagas: contribuir não muda nada no que ele faz. Antes de confirmar o Pix, confira o nome do beneficiário no aplicativo do seu banco.",
          "Mapa: o nó que tem apelido aparece com o apelido no rótulo, na dica e no mapa de calor, e a busca do mapa também encontra pelo apelido.",
          "Correção no acesso pela rede: para quem abria o aplicativo por outro aparelho, o mapa aparecia com \"Access blocked — 403\" e surgia uma janela \"Novidades da versão undefined\"."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Acesso pela rede com senha",
        "changes": [
          "Configurações → Sistema → Acesso pela rede: abra o Mesh Analyzer no navegador de outros computadores e celulares da sua rede e escolha, item por item, o que fica aberto a todos, com senha ou desligado. Mensagens particulares e envio pelo rádio nunca ficam abertos sem senha.",
          "A janela do próprio computador continua com acesso completo e sem senha; configurações, ferramentas, backup, firmware e atualização ficam só nela. A conexão pela rede é HTTP, sem criptografia: use somente em rede local de confiança."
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
    "historyIntro": "Updates and fixes documented in the official project changelog.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Simpler support screen and Linux fixes",
        "changes": [
          "Support the project: the screen is simpler. Pix is now the Pix key, with a copy button and the recipient’s name to check in your banking app. The amounts, \"Generate Pix\" and the QR code were removed.",
          "Linux: on startup the app no longer shows the false error \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\". On Linux it opens in the default browser, by design.",
          "Fix: a request that is not HTTP on the app’s port (for example, a browser trying HTTPS) gets a \"400\" instead of filling the terminal with error messages."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Support the project",
        "changes": [
          "♥ Support the project button at the top, in Help and in About, for anyone who wants to contribute voluntarily by Pix (QR code and Pix copy-and-paste code generated inside the app) or Buy Me a Coffee. The app remains 100% free, with no ads and no paid features: contributing changes nothing in what it does. Before confirming a Pix, check the recipient’s name in your banking app.",
          "Map: a node that has a nickname is shown with it in the label, the tooltip and the heat map, and the map search also finds nodes by nickname.",
          "Network access fix: for anyone opening the app from another device, the map showed \"Access blocked — 403\" and a \"What’s new in version undefined\" window appeared."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Password-protected network access",
        "changes": [
          "Settings → System → Network access: open Mesh Analyzer in the browser of other computers and phones on your network and choose, item by item, what is open to everyone, password-protected or off. Private messages and sending over the radio are never open without a password.",
          "The window on the computer itself keeps full access with no password; settings, tools, backup, firmware and updates stay there only. The network connection is plain HTTP, unencrypted: use it only on a trusted local network."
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
    "historyIntro": "Novedades y correcciones del registro oficial del proyecto.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Pantalla de apoyo más sencilla y correcciones en Linux",
        "changes": [
          "Apoye el proyecto: la pantalla es más sencilla. El Pix ahora es la clave Pix, con el botón de copiar y el nombre del beneficiario para verificar en su banco. Se quitaron los valores, \"Generar Pix\" y el código QR.",
          "Linux: al abrir, la aplicación ya no muestra el error falso \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\". En Linux se abre en el navegador predeterminado, a propósito.",
          "Corrección: una petición que no es HTTP en el puerto de la aplicación (por ejemplo, un navegador intentando HTTPS) recibe \"400\" en lugar de llenar el terminal de mensajes de error."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Apoye el proyecto",
        "changes": [
          "Botón ♥ Apoye el proyecto en la parte superior, en Ayuda y en Acerca de, para quien quiera contribuir voluntariamente por Pix (código QR y Pix Copia y Pega generados en la propia aplicación) o Buy Me a Coffee. La aplicación sigue siendo 100% gratuita, sin publicidad y sin funciones de pago: contribuir no cambia nada de lo que hace. Antes de confirmar el Pix, verifique el nombre del beneficiario en la aplicación de su banco.",
          "Mapa: el nodo que tiene apodo aparece con el apodo en la etiqueta, en la sugerencia y en el mapa de calor, y la búsqueda del mapa también lo encuentra por el apodo.",
          "Corrección en el acceso por la red: para quien abría la aplicación desde otro dispositivo, el mapa aparecía con \"Access blocked — 403\" y surgía una ventana \"Novedades de la versión undefined\"."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Acceso por la red con contraseña",
        "changes": [
          "Configuración → Sistema → Acceso por la red: abra Mesh Analyzer en el navegador de otras computadoras y teléfonos de su red y elija, elemento por elemento, qué queda abierto a todos, con contraseña o apagado. Los mensajes privados y el envío por la radio nunca quedan abiertos sin contraseña.",
          "La ventana de la propia computadora sigue con acceso completo y sin contraseña; configuración, herramientas, copia de seguridad, firmware y actualización quedan solo en ella. La conexión por la red es HTTP, sin cifrado: úsela solo en una red local de confianza."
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
    "historyIntro": "Améliorations et correctifs consignés dans le changelog officiel.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Écran de soutien simplifié et corrections sous Linux",
        "changes": [
          "Soutenez le projet : l’écran est plus simple. Le Pix est maintenant la clé Pix, avec le bouton pour la copier et le nom du bénéficiaire à vérifier dans votre banque. Les montants, « Générer Pix » et le code QR ont été retirés.",
          "Linux : au démarrage, l’application n’affiche plus la fausse erreur « Não foi possível iniciar a janela desktop … Reinstale o aplicativo ». Sous Linux, elle s’ouvre dans le navigateur par défaut, volontairement.",
          "Correction : une requête qui n’est pas du HTTP sur le port de l’application (par exemple, un navigateur essayant HTTPS) reçoit « 400 » au lieu de remplir le terminal de messages d’erreur."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Soutenez le projet",
        "changes": [
          "Bouton ♥ Soutenez le projet en haut, dans Aide et dans À propos, pour ceux qui souhaitent contribuer volontairement par Pix (code QR et code Pix à copier-coller générés dans l’application) ou Buy Me a Coffee. L’application reste 100 % gratuite, sans publicité et sans fonctions payantes : contribuer ne change rien à ce qu’elle fait. Avant de confirmer un Pix, vérifiez le nom du bénéficiaire dans l’application de votre banque.",
          "Carte : le nœud qui a un surnom s’affiche avec ce surnom dans l’étiquette, l’infobulle et la carte de chaleur, et la recherche de la carte le trouve aussi par son surnom.",
          "Correction de l’accès par le réseau : pour ceux qui ouvraient l’application depuis un autre appareil, la carte affichait « Access blocked — 403 » et une fenêtre « Nouveautés de la version undefined » apparaissait."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Accès par le réseau avec mot de passe",
        "changes": [
          "Paramètres → Système → Accès par le réseau : ouvrez Mesh Analyzer dans le navigateur d’autres ordinateurs et téléphones de votre réseau et choisissez, élément par élément, ce qui est ouvert à tous, protégé par mot de passe ou désactivé. Les messages privés et l’envoi par radio ne sont jamais ouverts sans mot de passe.",
          "La fenêtre de l’ordinateur lui-même conserve un accès complet, sans mot de passe ; les paramètres, les outils, la sauvegarde, le firmware et les mises à jour restent uniquement dans celle-ci. La connexion par le réseau est en HTTP, sans chiffrement : utilisez-la uniquement sur un réseau local de confiance."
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
    "historyIntro": "Änderungen und Fehlerbehebungen aus dem offiziellen Changelog.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Einfacherer Unterstützungsbildschirm und Linux-Korrekturen",
        "changes": [
          "Projekt unterstützen: Der Bildschirm ist einfacher. Pix ist jetzt der Pix-Schlüssel, mit Schaltfläche zum Kopieren und dem Namen des Empfängers zur Prüfung in Ihrer Bank. Die Beträge, „Pix erzeugen“ und der QR-Code wurden entfernt.",
          "Linux: Beim Start zeigt die Anwendung nicht mehr die falsche Fehlermeldung „Não foi possível iniciar a janela desktop … Reinstale o aplicativo“. Unter Linux öffnet sie sich absichtlich im Standardbrowser.",
          "Korrektur: Eine Anfrage, die kein HTTP ist, am Port der Anwendung (zum Beispiel ein Browser, der HTTPS versucht) erhält „400“, statt das Terminal mit Fehlermeldungen zu füllen."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Projekt unterstützen",
        "changes": [
          "Schaltfläche ♥ Projekt unterstützen oben, in Hilfe und in Über, für alle, die freiwillig per Pix (QR-Code und Pix-Code zum Kopieren, direkt in der Anwendung erzeugt) oder Buy Me a Coffee beitragen möchten. Die Anwendung bleibt zu 100 % kostenlos, ohne Werbung und ohne kostenpflichtige Funktionen: Ein Beitrag ändert nichts an ihrem Funktionsumfang. Prüfen Sie vor dem Bestätigen eines Pix den Namen des Empfängers in Ihrer Banking-App.",
          "Karte: Ein Knoten mit Spitznamen wird in der Beschriftung, im Tooltip und in der Heatmap mit dem Spitznamen angezeigt, und die Kartensuche findet ihn auch über den Spitznamen.",
          "Korrektur beim Netzwerkzugriff: Wer die Anwendung von einem anderen Gerät aus öffnete, sah auf der Karte „Access blocked — 403“ und ein Fenster „Neuigkeiten der Version undefined“."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Netzwerkzugriff mit Passwort",
        "changes": [
          "Einstellungen → System → Netzwerkzugriff: Öffnen Sie Mesh Analyzer im Browser anderer Computer und Telefone in Ihrem Netzwerk und legen Sie Punkt für Punkt fest, was für alle offen, passwortgeschützt oder ausgeschaltet ist. Private Nachrichten und das Senden über das Funkgerät sind nie ohne Passwort offen.",
          "Das Fenster auf dem Computer selbst behält den vollen Zugriff ohne Passwort; Einstellungen, Werkzeuge, Sicherung, Firmware und Aktualisierung bleiben nur dort. Die Netzwerkverbindung ist unverschlüsseltes HTTP: Verwenden Sie sie nur in einem vertrauenswürdigen lokalen Netzwerk."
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
    "historyIntro": "Novità e correzioni del changelog ufficiale.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Schermata di sostegno più semplice e correzioni su Linux",
        "changes": [
          "Sostieni il progetto: la schermata è più semplice. Il Pix ora è la chiave Pix, con il pulsante per copiarla e il nome del beneficiario da controllare nella tua banca. Sono stati rimossi gli importi, \"Genera Pix\" e il codice QR.",
          "Linux: all’avvio l’applicazione non mostra più il falso errore \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\". Su Linux si apre nel browser predefinito, di proposito.",
          "Correzione: una richiesta che non è HTTP sulla porta dell’applicazione (per esempio, un browser che tenta HTTPS) riceve \"400\" invece di riempire il terminale di messaggi di errore."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Sostieni il progetto",
        "changes": [
          "Pulsante ♥ Sostieni il progetto in alto, in Aiuto e in Informazioni, per chi desidera contribuire volontariamente con Pix (codice QR e codice Pix da copiare e incollare generati nell’applicazione) o Buy Me a Coffee. L’applicazione resta gratuita al 100%, senza pubblicità e senza funzioni a pagamento: contribuire non cambia nulla di ciò che fa. Prima di confermare un Pix, controlla il nome del beneficiario nell’app della tua banca.",
          "Mappa: il nodo che ha un soprannome viene mostrato con il soprannome nell’etichetta, nel suggerimento e nella mappa di calore, e la ricerca della mappa lo trova anche per soprannome.",
          "Correzione dell’accesso dalla rete: per chi apriva l’applicazione da un altro dispositivo, la mappa mostrava \"Access blocked — 403\" e compariva una finestra \"Novità della versione undefined\"."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Accesso dalla rete con password",
        "changes": [
          "Impostazioni → Sistema → Accesso dalla rete: apri Mesh Analyzer nel browser di altri computer e telefoni della tua rete e scegli, voce per voce, che cosa resta aperto a tutti, protetto da password o disattivato. I messaggi privati e l’invio via radio non sono mai aperti senza password.",
          "La finestra del computer stesso mantiene l’accesso completo senza password; impostazioni, strumenti, backup, firmware e aggiornamento restano solo lì. La connessione dalla rete è HTTP, senza crittografia: usala solo in una rete locale affidabile."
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
    "historyIntro": "根据项目官方更新日志整理的功能与修复。",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "更简洁的支持界面和 Linux 修复",
        "changes": [
          "支持本项目：界面更简洁。Pix 现在只显示 Pix 密钥、复制按钮和收款人姓名，便于在银行应用中核对。金额选项、“生成 Pix”和二维码已移除。",
          "Linux：启动时不再显示虚假错误“Não foi possível iniciar a janela desktop … Reinstale o aplicativo”。在 Linux 上，本应用按设计在默认浏览器中打开。",
          "修复：发到本应用端口的非 HTTP 请求（例如浏览器尝试 HTTPS）现在返回“400”，不再让终端充满错误信息。"
        ]
      },
      {
        "version": "0.7.0",
        "title": "支持本项目",
        "changes": [
          "顶部、“帮助”和“关于”中新增 ♥ 支持本项目 按钮，供愿意自愿捐助的用户通过 Pix（二维码和 Pix 复制粘贴码均在本应用内生成）或 Buy Me a Coffee 捐助。本应用仍然 100% 免费，无广告、无付费功能：是否捐助不影响任何功能。确认 Pix 付款前，请在您的银行应用中核对收款人姓名。",
          "地图：设置了昵称的节点会在标签、提示和热力图中显示昵称，地图搜索也可以按昵称查找。",
          "网络访问修复：从其他设备打开本应用时，地图曾显示“Access blocked — 403”，并弹出“版本 undefined 的新功能”窗口。"
        ]
      },
      {
        "version": "0.6.69",
        "title": "带密码的网络访问",
        "changes": [
          "设置 → 系统 → 网络访问：让同一网络中的其他电脑和手机通过浏览器打开 Mesh Analyzer，并逐项选择对所有人开放、需要密码或关闭。私聊消息和通过电台发送永远不会在无密码的情况下开放。",
          "本机窗口仍可完整访问且无需密码；设置、工具、备份、固件和更新只保留在本机窗口。网络连接为未加密的 HTTP：请仅在可信的本地网络中使用。"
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
  "ja": {
    "summary": "MeshtasticとMeshCoreのノード、RFリンク、トラフィック、メッセージ、テレメトリーを分析します。",
    "tagline": "無線からマップまで、あなたのメッシュネットワークを理解する",
    "description": [
      "PT2VHF Mesh Analyzerは、独立したメッシュネットワーク監視・分析アプリケーションです。Meshtastic無線機やMeshCore連携から収集したデータを独自のSQLiteデータベースに保存し、MeshMonitorとは独立して動作します。",
      "USB/シリアル、Bluetooth LE、Wi-Fi/TCPで無線機を接続できます。MQTTは受信専用の監視に対応しています。ノード、アクティビティ、観測された無線リンクをマップで確認でき、確認済みのRF観測と推定ルートを区別して表示します。",
      "そのほか、メッセージ、ノード照会、Ping、Traceroute、テレメトリー、自動化、統計、レポートをWindows、Linux、macOSで利用できます。"
    ],
    "features": [
      "USB/シリアル、Bluetooth LE、Wi-Fi/TCP、受信専用MQTT",
      "ノードマップ、RFリンク、ネットワークトポロジー、地形・気象オーバーレイ",
      "ノード一覧、お気に入り、RSSI、SNR、最終アクティビティ",
      "無線機に応じた配信インジケーター付きのチャンネルメッセージとプライベートメッセージ",
      "Node Info、位置、テレメトリー、Ping、Tracerouteを個別または一括で",
      "トラフィック履歴、統計、データエクスポート、PDFレポート",
      "照会とネットワーク診断のスケジュール自動化",
      "接続ごとのプロファイルによるMeshtasticとMeshCoreの機能",
      "独立したSQLiteデータベース、バックアップ、診断、公式サイトからの更新",
      "インタラクティブマップ：ノードの位置、観測されたRFリンク、カバレッジやネットワーク接続性の分析用表示フィルター。",
      "メッセージ：プライマリとセカンダリのチャンネル、プライベートな会話、履歴検索、フィルター、相対時間表示。",
      "ノード一覧：ニックネーム、ロングネームとショートネーム、役割、ハードウェア、ホップ数、バッテリー、電圧、距離、SNR、最後のやり取り、最後の位置。",
      "接続管理：USB/シリアル、Wi-Fi/TCP、BLE、MQTTの複数プロファイル。接続/切断と、対応している場合は自動検出。",
      "RFランキング：直接観測されたリンク、整合する距離、記録された観測、SNR、適格性の診断。",
      "チャット分析：プライマリチャンネルのメッセージ総数、参加ノード、最もアクティブなノード。",
      "統計パネル：概要、ネットワーク、RF、ルーティング、トラフィック、照会、チャット、電力、リピーター、トポロジー、MeshCore。",
      "レポートとエクスポート：ネットワーク分析を記録するためのPDFとCSV出力。"
    ],
    "historyTitle": "変更履歴 — 最新5バージョン",
    "historyIntro": "プロジェクトの公式変更履歴に記載された更新と修正。",
    "changelog": [
      {
        "version": "0.7.3",
        "title": "PixのQRコードでプロジェクトを支援",
        "changes": [
          "プロジェクトを支援：Pixは、ブランド、QRコード、その下にキーを配置したカードになりました。銀行アプリのカメラを向けて金額を入力し、確定する前に受取人の名前を確認してください。",
          "キー欄とコピーボタンを削除しました。QRコードの下のキーは引き続き選択できます。"
        ]
      },
      {
        "version": "0.7.2",
        "title": "クリック不要の自動更新",
        "changes": [
          "Windows：自動更新がオンの場合、アプリは新しいバージョンを見つけるとすぐにダウンロードし、パッケージが検証されるとすぐにインストールします。「Nova Versão」（新バージョン）をクリックする必要はなくなりました。",
          "自動更新の実行中は、上部のボタンに「Atualizando...」（更新中）と表示されます。"
        ]
      },
      {
        "version": "0.7.1",
        "title": "よりシンプルな支援画面とLinuxの修正",
        "changes": [
          "プロジェクトを支援：画面がシンプルになりました。Pixはコピーボタン付きのPixキーと、銀行アプリで確認するための受取人名になりました。金額、「Pixを生成」、QRコードは削除しました。",
          "Linux：起動時に「Não foi possível iniciar a janela desktop … Reinstale o aplicativo」という誤ったエラーが表示されなくなりました。Linuxでは仕様により既定のブラウザーで開きます。",
          "修正：アプリのポートへのHTTP以外のリクエスト（たとえばHTTPSを試みるブラウザー）には「400」を返し、ターミナルがエラーメッセージで埋まらなくなりました。"
        ]
      },
      {
        "version": "0.7.0",
        "title": "プロジェクトを支援",
        "changes": [
          "上部、ヘルプ、バージョン情報に♥「プロジェクトを支援」ボタンを追加。Pix（アプリ内で生成するQRコードとPixのコピー＆ペーストコード）またはBuy Me a Coffeeで任意に寄付したい方のためのものです。アプリは引き続き100%無料で、広告も有料機能もありません。寄付しても機能は何も変わりません。Pixを確定する前に、銀行アプリで受取人の名前を確認してください。",
          "マップ：ニックネームのあるノードは、ラベル、ツールチップ、ヒートマップでニックネームで表示され、マップ検索でもニックネームでノードを見つけられます。",
          "ネットワークアクセスの修正：別のデバイスからアプリを開くと、マップに「Access blocked — 403」と表示され、「What’s new in version undefined」ウィンドウが表示されていました。"
        ]
      },
      {
        "version": "0.6.69",
        "title": "パスワードで保護されたネットワークアクセス",
        "changes": [
          "設定 → システム → ネットワークアクセス：ネットワーク上の他のコンピューターやスマートフォンのブラウザーでMesh Analyzerを開き、項目ごとに「全員に公開」「パスワード保護」「オフ」を選べます。プライベートメッセージと無線での送信は、パスワードなしで公開されることはありません。",
          "コンピューター本体のウィンドウはパスワードなしでフルアクセスでき、設定、ツール、バックアップ、ファームウェア、更新はそこでのみ操作できます。ネットワーク接続は暗号化されていない通常のHTTPなので、信頼できるローカルネットワークでのみ使用してください。"
        ]
      }
    ],
    "captions": {
      "map": "メッシュマップ — ブラジリア周辺のノード、RFリンク、トポロジー",
      "messages": "メッセージ — プライマリチャンネル、プライベートな会話、検索、受信確認",
      "nodes": "ノード — ニックネーム、ハードウェア、ホップ数、バッテリー、距離、SNR、アクティビティ",
      "connections": "接続 — USB/シリアルとWi-Fi/TCPの無線機プロファイル、自動検出",
      "rf": "統計 — RFリンクのランキングと適格性の基準",
      "chat": "統計 — チャットメッセージとやり取りのランキング"
    },
    "galleryIntro": "バージョン0.6.58の実際の使用画面。メッシュの運用とネットワーク分析の様子です。"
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
    "historyIntro": "Aktualizacje i poprawki opisane w oficjalnej historii zmian projektu.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Prostszy ekran wsparcia i poprawki dla Linuksa",
        "changes": [
          "Wesprzyj projekt: ekran jest prostszy. Pix to teraz klucz Pix z przyciskiem kopiowania i nazwą odbiorcy do sprawdzenia w aplikacji bankowej. Usunięto kwoty, „Generuj Pix” i kod QR.",
          "Linux: przy uruchomieniu aplikacja nie pokazuje już fałszywego błędu „Não foi possível iniciar a janela desktop … Reinstale o aplicativo”. W Linuksie otwiera się celowo w domyślnej przeglądarce.",
          "Poprawka: żądanie inne niż HTTP na porcie aplikacji (na przykład przeglądarka próbująca HTTPS) dostaje „400” zamiast zapełniać terminal komunikatami o błędach."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Wesprzyj projekt",
        "changes": [
          "Przycisk ♥ Wesprzyj projekt na górze, w Pomocy i w O programie, dla każdego, kto chce dobrowolnie wesprzeć przez Pix (kod QR i kod Pix „kopiuj i wklej” generowane w aplikacji) lub Buy Me a Coffee. Aplikacja pozostaje w 100% darmowa, bez reklam i bez płatnych funkcji: wsparcie niczego nie zmienia w jej działaniu. Przed potwierdzeniem Pix sprawdź nazwę odbiorcy w aplikacji bankowej.",
          "Mapa: węzeł z pseudonimem jest nim opisany w etykiecie, podpowiedzi i na mapie cieplnej, a wyszukiwarka mapy znajduje węzły także po pseudonimie.",
          "Poprawka dostępu sieciowego: osobom otwierającym aplikację z innego urządzenia mapa pokazywała „Access blocked — 403” i pojawiało się okno „What’s new in version undefined”."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Dostęp sieciowy chroniony hasłem",
        "changes": [
          "Ustawienia → System → Dostęp sieciowy: otwieraj Mesh Analyzer w przeglądarce na innych komputerach i telefonach w Twojej sieci i wybierz dla każdego elementu, czy jest otwarty dla wszystkich, chroniony hasłem czy wyłączony. Prywatne wiadomości i nadawanie przez radio nigdy nie są dostępne bez hasła.",
          "Okno na samym komputerze zachowuje pełny dostęp bez hasła; ustawienia, narzędzia, kopia zapasowa, firmware i aktualizacje są dostępne tylko tam. Połączenie sieciowe to zwykłe HTTP, bez szyfrowania: używaj go tylko w zaufanej sieci lokalnej."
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
    "historyIntro": "Kemas kini dan pembaikan yang didokumenkan dalam log perubahan rasmi projek.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Skrin sokongan yang lebih ringkas dan pembaikan Linux",
        "changes": [
          "Sokong projek: skrin kini lebih ringkas. Pix kini ialah kunci Pix, dengan butang salin dan nama penerima untuk disemak dalam aplikasi perbankan anda. Jumlah, \"Jana Pix\" dan kod QR telah dibuang.",
          "Linux: semasa permulaan aplikasi tidak lagi menunjukkan ralat palsu \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\". Pada Linux ia dibuka dalam pelayar lalai, mengikut reka bentuk.",
          "Pembaikan: permintaan yang bukan HTTP pada port aplikasi (contohnya, pelayar yang mencuba HTTPS) menerima \"400\" dan bukannya memenuhkan terminal dengan mesej ralat."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Sokong projek",
        "changes": [
          "Butang ♥ Sokong projek di bahagian atas, dalam Bantuan dan dalam Perihal, untuk sesiapa yang ingin menyumbang secara sukarela melalui Pix (kod QR dan kod salin-tampal Pix yang dijana dalam aplikasi) atau Buy Me a Coffee. Aplikasi kekal 100% percuma, tanpa iklan dan tanpa ciri berbayar: menyumbang tidak mengubah apa-apa dalam fungsinya. Sebelum mengesahkan Pix, semak nama penerima dalam aplikasi perbankan anda.",
          "Peta: nod yang mempunyai nama samaran dipaparkan dengan nama itu pada label, petua alat dan peta haba, dan carian peta juga mencari nod mengikut nama samaran.",
          "Pembaikan akses rangkaian: bagi sesiapa yang membuka aplikasi dari peranti lain, peta menunjukkan \"Access blocked — 403\" dan tetingkap \"What’s new in version undefined\" muncul."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Akses rangkaian dilindungi kata laluan",
        "changes": [
          "Tetapan → Sistem → Akses rangkaian: buka Mesh Analyzer dalam pelayar komputer dan telefon lain pada rangkaian anda dan pilih, item demi item, apa yang terbuka kepada semua, dilindungi kata laluan atau dimatikan. Mesej peribadi dan penghantaran melalui radio tidak pernah dibuka tanpa kata laluan.",
          "Tetingkap pada komputer itu sendiri mengekalkan akses penuh tanpa kata laluan; tetapan, alat, sandaran, perisian tegar dan kemas kini hanya kekal di situ. Sambungan rangkaian ialah HTTP biasa, tidak disulitkan: gunakannya hanya pada rangkaian tempatan yang dipercayai."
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
    "historyIntro": "A projekt hivatalos változásnaplójában dokumentált frissítések és javítások.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Egyszerűbb támogatási képernyő és Linux-javítások",
        "changes": [
          "Támogasd a projektet: a képernyő egyszerűbb lett. A Pix mostantól a Pix-kulcs, másolás gombbal és a kedvezményezett nevével, amelyet a banki alkalmazásodban ellenőrizhetsz. Az összegek, a „Pix generálása” és a QR-kód kikerültek.",
          "Linux: induláskor az alkalmazás már nem mutatja a téves „Não foi possível iniciar a janela desktop … Reinstale o aplicativo” hibaüzenetet. Linuxon szándékosan az alapértelmezett böngészőben nyílik meg.",
          "Javítás: az alkalmazás portjára érkező nem HTTP-kérés (például egy HTTPS-t próbáló böngésző) „400” választ kap, ahelyett hogy hibaüzenetekkel árasztaná el a terminált."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Támogasd a projektet",
        "changes": [
          "♥ Támogasd a projektet gomb felül, a Súgóban és a Névjegyben mindazoknak, akik önkéntesen hozzájárulnának Pixszel (az alkalmazásban generált QR-kód és Pix másol-és-beilleszt kód) vagy Buy Me a Coffee-n keresztül. Az alkalmazás továbbra is 100%-ban ingyenes, reklámok és fizetős funkciók nélkül: a hozzájárulás semmit nem változtat a működésén. Pix megerősítése előtt ellenőrizd a kedvezményezett nevét a banki alkalmazásodban.",
          "Térkép: a becenévvel rendelkező node a címkében, az eszköztippben és a hőtérképen is a becenevével jelenik meg, és a térképes keresés becenév alapján is megtalálja a node-okat.",
          "Hálózati hozzáférés javítása: aki egy másik eszközről nyitotta meg az alkalmazást, annak a térkép „Hozzáférés letiltva – 403” üzenetet mutatott, és megjelent egy „Újdonságok az undefined verzióban” ablak."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Jelszóval védett hálózati hozzáférés",
        "changes": [
          "Beállítások → Rendszer → Hálózati hozzáférés: nyisd meg a Mesh Analyzert a hálózatodon lévő más számítógépek és telefonok böngészőjében, és elemenként döntsd el, mi legyen mindenki számára nyitott, jelszóval védett vagy kikapcsolt. A privát üzenetek és a rádión keresztüli küldés jelszó nélkül soha nem nyitottak.",
          "Magán a számítógépen futó ablak jelszó nélkül is teljes hozzáféréssel rendelkezik; a beállítások, eszközök, biztonsági mentés, firmware és frissítések csak ott érhetők el. A hálózati kapcsolat egyszerű, titkosítatlan HTTP: csak megbízható helyi hálózaton használd."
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
    "historyIntro": "Resmî proje değişiklik günlüğünde belgelenen güncellemeler ve düzeltmeler.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Daha basit destek ekranı ve Linux düzeltmeleri",
        "changes": [
          "Projeyi destekle: ekran daha basit. Pix artık kopyala düğmesi ve bankacılık uygulamanızda kontrol etmeniz için alıcı adıyla birlikte Pix anahtarı. Tutarlar, \"Pix oluştur\" ve QR kodu kaldırıldı.",
          "Linux: başlangıçta uygulama artık yanlış \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\" hatasını göstermiyor. Linux'ta tasarım gereği varsayılan tarayıcıda açılır.",
          "Düzeltme: uygulamanın portuna gelen HTTP olmayan bir istek (örneğin HTTPS deneyen bir tarayıcı), terminali hata mesajlarıyla doldurmak yerine \"400\" yanıtı alır."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Projeyi destekle",
        "changes": [
          "Pix (uygulama içinde oluşturulan QR kodu ve Pix kopyala-yapıştır kodu) veya Buy Me a Coffee ile gönüllü katkıda bulunmak isteyenler için üstte, Yardım'da ve Hakkında'da ♥ Projeyi destekle düğmesi. Uygulama reklamsız ve ücretli özellik olmadan %100 ücretsiz kalıyor: katkıda bulunmak işlevinde hiçbir şeyi değiştirmez. Bir Pix'i onaylamadan önce alıcının adını bankacılık uygulamanızda kontrol edin.",
          "Harita: takma adı olan bir düğüm etikette, araç ipucunda ve ısı haritasında takma adıyla gösterilir; harita araması da düğümleri takma ada göre bulur.",
          "Ağ erişimi düzeltmesi: uygulamayı başka bir cihazdan açanlar için harita \"Erişim engellendi — 403\" gösteriyor ve \"Sürüm undefined'daki yenilikler\" penceresi açılıyordu."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Parola korumalı ağ erişimi",
        "changes": [
          "Ayarlar → Sistem → Ağ erişimi: Mesh Analyzer'ı ağınızdaki diğer bilgisayar ve telefonların tarayıcısında açın ve neyin herkese açık, parola korumalı veya kapalı olacağını öğe öğe seçin. Özel mesajlar ve telsiz üzerinden gönderim asla parolasız açık değildir.",
          "Bilgisayarın kendisindeki pencere parolasız tam erişimini korur; ayarlar, araçlar, yedekleme, firmware ve güncellemeler yalnızca orada kalır. Ağ bağlantısı şifresiz düz HTTP'dir: yalnızca güvenilir bir yerel ağda kullanın."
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
    "historyIntro": "Aktualizace a opravy zdokumentované v oficiální historii změn projektu.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Jednodušší obrazovka podpory a opravy pro Linux",
        "changes": [
          "Podpořte projekt: obrazovka je jednodušší. Pix je nyní klíč Pix s tlačítkem kopírování a jménem příjemce ke kontrole v bankovní aplikaci. Částky, „Vygenerovat Pix“ a QR kód byly odstraněny.",
          "Linux: při spuštění už aplikace nezobrazuje falešnou chybu „Não foi possível iniciar a janela desktop … Reinstale o aplicativo“. V Linuxu se záměrně otevírá ve výchozím prohlížeči.",
          "Oprava: požadavek, který není HTTP, na portu aplikace (například prohlížeč zkoušející HTTPS) dostane „400“, místo aby zaplnil terminál chybovými hlášeními."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Podpořte projekt",
        "changes": [
          "Tlačítko ♥ Podpořte projekt nahoře, v Nápovědě a v O aplikaci, pro každého, kdo chce dobrovolně přispět přes Pix (QR kód a kód Pix ke zkopírování vygenerovaný přímo v aplikaci) nebo Buy Me a Coffee. Aplikace zůstává 100% zdarma, bez reklam a bez placených funkcí: příspěvek nemění nic na tom, co umí. Před potvrzením platby Pix zkontrolujte v bankovní aplikaci jméno příjemce.",
          "Mapa: uzel, který má přezdívku, se s ní zobrazuje v popisku, nápovědě i tepelné mapě a vyhledávání na mapě najde uzly i podle přezdívky.",
          "Oprava síťového přístupu: kdo otevřel aplikaci z jiného zařízení, viděl na mapě „Přístup blokován — 403“ a objevilo se okno „Co je nového ve verzi undefined“."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Síťový přístup chráněný heslem",
        "changes": [
          "Nastavení → Systém → Síťový přístup: otevřete Mesh Analyzer v prohlížeči jiných počítačů a telefonů ve své síti a u každé položky zvolte, zda je otevřená pro všechny, chráněná heslem, nebo vypnutá. Soukromé zprávy a vysílání přes rádio nejsou nikdy dostupné bez hesla.",
          "Okno přímo na počítači si ponechává plný přístup bez hesla; nastavení, nástroje, záloha, firmware a aktualizace zůstávají pouze tam. Síťové připojení je prosté HTTP, nešifrované: používejte jej jen v důvěryhodné místní síti."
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
    "historyIntro": "Pembaruan dan perbaikan yang didokumentasikan dalam catatan perubahan resmi proyek.",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "Layar dukungan yang lebih sederhana dan perbaikan Linux",
        "changes": [
          "Dukung proyek: layarnya lebih sederhana. Pix kini berupa kunci Pix, dengan tombol salin dan nama penerima untuk diperiksa di aplikasi bank Anda. Nominal, \"Buat Pix\", dan kode QR telah dihapus.",
          "Linux: saat dimulai, aplikasi tidak lagi menampilkan galat palsu \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\". Di Linux, aplikasi memang dirancang untuk terbuka di browser bawaan.",
          "Perbaikan: permintaan yang bukan HTTP pada port aplikasi (misalnya, browser yang mencoba HTTPS) mendapat respons \"400\" alih-alih memenuhi terminal dengan pesan galat."
        ]
      },
      {
        "version": "0.7.0",
        "title": "Dukung proyek",
        "changes": [
          "Tombol ♥ Dukung proyek di bagian atas, di Bantuan, dan di Tentang, bagi siapa saja yang ingin berkontribusi secara sukarela melalui Pix (kode QR dan kode Pix salin-tempel yang dibuat di dalam aplikasi) atau Buy Me a Coffee. Aplikasi tetap 100% gratis, tanpa iklan dan tanpa fitur berbayar: berkontribusi tidak mengubah apa pun pada fungsinya. Sebelum mengonfirmasi Pix, periksa nama penerima di aplikasi bank Anda.",
          "Peta: node yang memiliki nama panggilan ditampilkan dengan nama tersebut di label, tooltip, dan peta panas, dan pencarian peta juga menemukan node berdasarkan nama panggilan.",
          "Perbaikan akses jaringan: bagi yang membuka aplikasi dari perangkat lain, peta menampilkan \"Access blocked — 403\" dan muncul jendela \"What’s new in version undefined\"."
        ]
      },
      {
        "version": "0.6.69",
        "title": "Akses jaringan yang dilindungi kata sandi",
        "changes": [
          "Pengaturan → Sistem → Akses jaringan: buka Mesh Analyzer di browser komputer dan ponsel lain di jaringan Anda dan pilih, item demi item, apa yang terbuka untuk semua orang, dilindungi kata sandi, atau dimatikan. Pesan pribadi dan pengiriman melalui radio tidak pernah terbuka tanpa kata sandi.",
          "Jendela di komputer itu sendiri tetap memiliki akses penuh tanpa kata sandi; pengaturan, alat, cadangan, firmware, dan pembaruan hanya tersedia di sana. Koneksi jaringan menggunakan HTTP biasa tanpa enkripsi: gunakan hanya di jaringan lokal yang tepercaya."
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
    "historyIntro": "การอัปเดตและการแก้ไขที่บันทึกไว้ในบันทึกการเปลี่ยนแปลงอย่างเป็นทางการของโปรเจกต์",
    "changelog": [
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
      },
      {
        "version": "0.7.1",
        "title": "หน้าจอสนับสนุนที่เรียบง่ายขึ้นและการแก้ไขบน Linux",
        "changes": [
          "สนับสนุนโปรเจกต์: หน้าจอเรียบง่ายขึ้น Pix เป็นคีย์ Pix พร้อมปุ่มคัดลอกและชื่อผู้รับให้ตรวจสอบในแอปธนาคาร จำนวนเงิน ปุ่ม \"สร้าง Pix\" และ QR code ถูกนำออกแล้ว",
          "Linux: เมื่อเริ่มต้น แอปจะไม่แสดงข้อผิดพลาดที่ไม่จริง \"Não foi possível iniciar a janela desktop … Reinstale o aplicativo\" อีกต่อไป บน Linux แอปจะเปิดในเบราว์เซอร์เริ่มต้นตามการออกแบบ",
          "แก้ไข: คำขอที่ไม่ใช่ HTTP บนพอร์ตของแอป (เช่น เบราว์เซอร์ที่พยายามใช้ HTTPS) จะได้รับ \"400\" แทนที่จะทำให้เทอร์มินัลเต็มไปด้วยข้อความแสดงข้อผิดพลาด"
        ]
      },
      {
        "version": "0.7.0",
        "title": "สนับสนุนโปรเจกต์",
        "changes": [
          "ปุ่ม ♥ สนับสนุนโปรเจกต์ ที่ด้านบน ในวิธีใช้ และในเกี่ยวกับ สำหรับผู้ที่ต้องการสนับสนุนโดยสมัครใจผ่าน Pix (QR code และรหัส Pix แบบคัดลอกและวางที่สร้างภายในแอป) หรือ Buy Me a Coffee แอปยังคงฟรี 100% ไม่มีโฆษณาและไม่มีคุณสมบัติแบบชำระเงิน การสนับสนุนไม่ได้เปลี่ยนแปลงการทำงานใดๆ ก่อนยืนยัน Pix โปรดตรวจสอบชื่อผู้รับในแอปธนาคารของคุณ",
          "แผนที่: โหนดที่มีชื่อเล่นจะแสดงชื่อเล่นนั้นในป้ายกำกับ คำแนะนำเครื่องมือ และแผนที่ความร้อน และการค้นหาบนแผนที่ยังค้นหาโหนดจากชื่อเล่นได้ด้วย",
          "แก้ไขการเข้าถึงผ่านเครือข่าย: สำหรับผู้ที่เปิดแอปจากอุปกรณ์อื่น แผนที่แสดง \"Access blocked — 403\" และมีหน้าต่าง \"What’s new in version undefined\" ปรากฏขึ้น"
        ]
      },
      {
        "version": "0.6.69",
        "title": "การเข้าถึงผ่านเครือข่ายที่ป้องกันด้วยรหัสผ่าน",
        "changes": [
          "การตั้งค่า → ระบบ → การเข้าถึงผ่านเครือข่าย: เปิด Mesh Analyzer ในเบราว์เซอร์ของคอมพิวเตอร์และโทรศัพท์เครื่องอื่นในเครือข่ายของคุณ และเลือกทีละรายการว่าสิ่งใดเปิดให้ทุกคน ป้องกันด้วยรหัสผ่าน หรือปิด ข้อความส่วนตัวและการส่งทางวิทยุจะไม่เปิดโดยไม่มีรหัสผ่านเด็ดขาด",
          "หน้าต่างบนคอมพิวเตอร์เครื่องนั้นเองยังเข้าถึงได้เต็มที่โดยไม่ต้องใช้รหัสผ่าน การตั้งค่า เครื่องมือ การสำรองข้อมูล เฟิร์มแวร์ และการอัปเดตใช้ได้เฉพาะที่นั่น การเชื่อมต่อผ่านเครือข่ายเป็น HTTP ธรรมดาที่ไม่เข้ารหัส: ใช้เฉพาะบนเครือข่ายภายในที่เชื่อถือได้เท่านั้น"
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
