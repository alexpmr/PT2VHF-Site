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
      },
      {
        "version": "0.6.68",
        "title": "Lista de conversas e detalhes da entrega",
        "changes": [
          "Na aba Mensagens, as conversas favoritas sobem para o topo quando chega mensagem nova, a prévia mostra a última mensagem e o aviso de sincronização virou um ícone discreto, fora do nome do contato.",
          "Detalhes da entrega: clique numa mensagem para ver quantos saltos ela deu, o último nó que retransmitiu, o SNR e o RSSI, com o botão Ver rota (traceroute) para pedir o caminho completo."
        ]
      },
      {
        "version": "0.6.67",
        "title": "Tela de abertura do SDR Tool e busca automática opcional",
        "changes": [
          "Nova tela de abertura igual à do PT2VHF SDR Tool, com o banner Powered by www.PT2VHF.com; sem contador de tempo, fecha pelo botão Fechar.",
          "Opção Procurar versão nova automaticamente em Configurações → Sistema; desmarcada, o app só procura quando você clica em Verificar agora."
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
      },
      {
        "version": "0.6.68",
        "title": "Conversation list and delivery details",
        "changes": [
          "In the Messages tab, favorite conversations move to the top when a new message arrives, the preview shows the latest message, and the sync notice is now a discreet icon, separate from the contact name.",
          "Delivery details: click a message to see how many hops it took, the last node that relayed it, SNR and RSSI, with a Show route (traceroute) button to request the full path."
        ]
      },
      {
        "version": "0.6.67",
        "title": "SDR Tool welcome screen and optional automatic check",
        "changes": [
          "New welcome screen matching PT2VHF SDR Tool, with the Powered by www.PT2VHF.com banner; no countdown, it closes with the Close button.",
          "Check for new versions automatically option in Settings → System; unchecked, the app only checks when you click Check now."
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
      },
      {
        "version": "0.6.68",
        "title": "Lista de conversaciones y detalles de la entrega",
        "changes": [
          "En la pestaña Mensajes, las conversaciones favoritas suben al principio cuando llega un mensaje nuevo, la vista previa muestra el último mensaje y el aviso de sincronización pasó a ser un icono discreto, separado del nombre del contacto.",
          "Detalles de la entrega: haga clic en un mensaje para ver cuántos saltos dio, el último nodo que lo retransmitió, el SNR y el RSSI, con el botón Ver ruta (traceroute) para pedir el camino completo."
        ]
      },
      {
        "version": "0.6.67",
        "title": "Pantalla de inicio del SDR Tool y búsqueda automática opcional",
        "changes": [
          "Nueva pantalla de inicio igual a la de PT2VHF SDR Tool, con el banner Powered by www.PT2VHF.com; sin cuenta regresiva, se cierra con el botón Cerrar.",
          "Opción Buscar versiones nuevas automáticamente en Configuración → Sistema; desmarcada, la aplicación solo busca al hacer clic en Verificar ahora."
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
      },
      {
        "version": "0.6.68",
        "title": "Liste des conversations et détails de la remise",
        "changes": [
          "Dans l’onglet Messages, les conversations favorites remontent en tête à l’arrivée d’un nouveau message, l’aperçu affiche le dernier message et l’avis de synchronisation devient une icône discrète, séparée du nom du contact.",
          "Détails de la remise : cliquez sur un message pour voir le nombre de sauts, le dernier nœud qui l’a relayé, le SNR et le RSSI, avec le bouton Voir la route (traceroute) pour demander le chemin complet."
        ]
      },
      {
        "version": "0.6.67",
        "title": "Écran d'accueil du SDR Tool et vérification automatique optionnelle",
        "changes": [
          "Nouvel écran d'accueil identique à celui de PT2VHF SDR Tool, avec la bannière Powered by www.PT2VHF.com ; sans compte à rebours, il se ferme avec le bouton Fermer.",
          "Option Rechercher automatiquement les nouvelles versions dans Paramètres → Système ; décochée, l'application ne vérifie que lorsque vous cliquez sur Vérifier maintenant."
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
      },
      {
        "version": "0.6.68",
        "title": "Unterhaltungsliste und Zustelldetails",
        "changes": [
          "Im Tab Nachrichten rücken favorisierte Unterhaltungen bei einer neuen Nachricht nach oben, die Vorschau zeigt die letzte Nachricht, und der Synchronisierungshinweis ist jetzt ein dezentes Symbol, getrennt vom Kontaktnamen.",
          "Zustelldetails: Klicken Sie auf eine Nachricht, um die Anzahl der Hops, den letzten weiterleitenden Knoten, SNR und RSSI zu sehen, mit der Schaltfläche Route anzeigen (Traceroute) für den vollständigen Weg."
        ]
      },
      {
        "version": "0.6.67",
        "title": "Startbildschirm des SDR Tool und optionale automatische Prüfung",
        "changes": [
          "Neuer Startbildschirm wie im PT2VHF SDR Tool mit dem Banner „Powered by www.PT2VHF.com“; ohne Countdown, er wird mit der Schaltfläche Schließen geschlossen.",
          "Option „Automatisch nach neuen Versionen suchen“ unter Einstellungen → System; deaktiviert sucht die App nur, wenn Sie auf Jetzt prüfen klicken."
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
      },
      {
        "version": "0.6.68",
        "title": "Elenco delle conversazioni e dettagli della consegna",
        "changes": [
          "Nella scheda Messaggi, le conversazioni preferite salgono in cima all’arrivo di un nuovo messaggio, l’anteprima mostra l’ultimo messaggio e l’avviso di sincronizzazione è diventato un’icona discreta, separata dal nome del contatto.",
          "Dettagli della consegna: fai clic su un messaggio per vedere quanti salti ha fatto, l’ultimo nodo che lo ha ritrasmesso, SNR e RSSI, con il pulsante Mostra percorso (traceroute) per richiedere il percorso completo."
        ]
      },
      {
        "version": "0.6.67",
        "title": "Schermata iniziale del SDR Tool e controllo automatico opzionale",
        "changes": [
          "Nuova schermata iniziale uguale a quella di PT2VHF SDR Tool, con il banner Powered by www.PT2VHF.com; senza conto alla rovescia, si chiude con il pulsante Chiudi.",
          "Opzione Cerca automaticamente nuove versioni in Impostazioni → Sistema; se disattivata, l'app controlla solo quando fai clic su Verifica ora."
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
      },
      {
        "version": "0.6.68",
        "title": "会话列表与送达详情",
        "changes": [
          "在“消息”选项卡中，收到新消息时收藏的会话会移到顶部，预览显示最新一条消息，同步提示改为一个不显眼的图标，不再紧跟在联系人名称之后。",
          "送达详情：点击一条消息即可查看经过的跳数、最后转发的节点、SNR 和 RSSI，并可通过“查看路由（traceroute）”按钮请求完整路径。"
        ]
      },
      {
        "version": "0.6.67",
        "title": "SDR Tool 启动界面与可选的自动检查",
        "changes": [
          "新的启动界面与 PT2VHF SDR Tool 相同，显示 Powered by www.PT2VHF.com 横幅；没有倒计时，点击“关闭”按钮关闭。",
          "“设置 → 系统”中新增“自动检查新版本”选项；取消勾选后，只有点击“立即检查”时才会检查。"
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
  }
};
