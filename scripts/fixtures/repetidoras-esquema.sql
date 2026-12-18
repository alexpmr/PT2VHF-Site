-- Cópia de alexpmr/repetidoras banco/esquema.sql (PR alexpmr/repetidoras#1), usada só por scripts/test_repetidoras_api.php.
-- Ao mudar o esquema lá, atualize aqui.
-- Esquema do banco do PT2VHF Repetidoras (MySQL/MariaDB do Hostinger).
-- Usuários são identificados pelo indicativo, confirmado por código enviado por e-mail. Toda mudança feita por usuário fica em `historico`.
-- O app sincroniza pedindo as repetidoras com `atualizado_em` posterior à última sincronização.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuarios (
  indicativo     VARCHAR(12)  NOT NULL PRIMARY KEY,
  nome           VARCHAR(100) NULL,
  email          VARCHAR(150) NULL,
  email_confirmado_em DATETIME NULL,
  token_hash     CHAR(64)     NULL COMMENT 'SHA-256 do token do app; nunca o token em claro',
  papel          ENUM('usuario','moderador','admin','visitante') NOT NULL DEFAULT 'usuario',
  bloqueado      TINYINT(1)   NOT NULL DEFAULT 0,
  criado_em      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ultimo_acesso  DATETIME     NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Códigos de confirmação por e-mail: o app pede um código (indicativo + e-mail), o site envia,
-- e ao confirmar devolve um token cujo SHA-256 fica em usuarios.token_hash.
CREATE TABLE IF NOT EXISTS codigos_email (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  indicativo     VARCHAR(12)  NOT NULL,
  email          VARCHAR(150) NOT NULL,
  codigo_hash    CHAR(64)     NOT NULL COMMENT 'SHA-256 do código de 6 dígitos',
  tentativas     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  expira_em      DATETIME     NOT NULL,
  usado_em       DATETIME     NULL,
  ip             VARCHAR(45)  NULL,
  criado_em      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_cod_indicativo (indicativo, criado_em)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS repetidoras (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  indicativo       VARCHAR(12)  NOT NULL,
  rx_estacao       DECIMAL(9,5) NOT NULL COMMENT 'MHz; o radioamador TRANSMITE aqui',
  tx_estacao       DECIMAL(9,5) NOT NULL COMMENT 'MHz; o radioamador ESCUTA aqui',
  satelite         TINYINT(1)   NOT NULL DEFAULT 0,
  potencia_w       DECIMAL(7,1) NULL,
  altura_m         DECIMAL(7,1) NULL,
  altitude_m       DECIMAL(7,1) NULL,
  lat              DECIMAL(9,6) NOT NULL,
  lon              DECIMAL(9,6) NOT NULL,
  cidade           VARCHAR(80)  NOT NULL DEFAULT '',
  uf               CHAR(2)      NOT NULL DEFAULT '',
  modo             VARCHAR(20)  NULL COMMENT 'FM, DMR, C4FM, D-STAR...',
  tom_tx           DECIMAL(5,1) NULL COMMENT 'CTCSS que o rádio envia (Hz)',
  tom_rx           DECIMAL(5,1) NULL COMMENT 'CTCSS que a repetidora envia (Hz)',
  dcs              VARCHAR(6)   NULL,
  observacao       VARCHAR(500) NULL,
  situacao         ENUM('desconhecida','no_ar','fora_do_ar','desativada') NOT NULL DEFAULT 'desconhecida',
  verificada_em    DATETIME     NULL COMMENT 'última verificação "no ar"',
  verificada_por   VARCHAR(12)  NULL,
  criado_por       VARCHAR(12)  NULL,
  criado_em        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  removida         TINYINT(1)   NOT NULL DEFAULT 0 COMMENT 'remoção lógica, para o app apagar na sincronização',
  tipo             ENUM('repetidora','hotspot') NOT NULL DEFAULT 'repetidora',
  rpt1             CHAR(8)      NULL,
  rpt2             CHAR(8)      NULL,
  responsavel      VARCHAR(200) NULL,
  fistel           VARCHAR(20) NULL,
  contato          VARCHAR(120) NULL,
  contato_obs      VARCHAR(500) NULL,
  fora_padrao      VARCHAR(20) NULL,
  fora_padrao_motivo VARCHAR(200) NULL,
  -- Um indicativo pode ter várias estações (outras bandas, ou a mesma frequência em outra cidade).
  UNIQUE KEY uk_estacao (indicativo, tx_estacao, rx_estacao, uf, cidade),
  KEY ix_atualizado (atualizado_em),
  KEY ix_uf (uf),
  KEY ix_posicao (lat, lon),
  CONSTRAINT fk_rep_criado_por FOREIGN KEY (criado_por) REFERENCES usuarios(indicativo) ON UPDATE CASCADE,
  CONSTRAINT fk_rep_verificada_por FOREIGN KEY (verificada_por) REFERENCES usuarios(indicativo) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cada relato de um usuário: "ouvi/acessei, está no ar" ou "não respondeu".
CREATE TABLE IF NOT EXISTS verificacoes (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  repetidora_id  INT UNSIGNED NOT NULL,
  indicativo     VARCHAR(12)  NOT NULL,
  resultado      ENUM('no_ar','fora_do_ar') NOT NULL,
  tom_usado      DECIMAL(5,1) NULL,
  comentario     VARCHAR(300) NULL,
  lat            DECIMAL(9,6) NULL COMMENT 'posição de quem verificou (opcional)',
  lon            DECIMAL(9,6) NULL,
  criado_em      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_ver_rep (repetidora_id, criado_em),
  CONSTRAINT fk_ver_rep FOREIGN KEY (repetidora_id) REFERENCES repetidoras(id) ON DELETE CASCADE,
  CONSTRAINT fk_ver_usuario FOREIGN KEY (indicativo) REFERENCES usuarios(indicativo) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Histórico de toda inclusão e ajuste (subtom, modo, posição...), com quem fez e quando.
CREATE TABLE IF NOT EXISTS historico (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  repetidora_id  INT UNSIGNED NOT NULL,
  indicativo     VARCHAR(12)  NULL COMMENT 'NULL = carga/importação do sistema',
  acao           ENUM('inclusao','ajuste','remocao','restauracao') NOT NULL,
  campo          VARCHAR(30)  NULL,
  valor_antigo   VARCHAR(500) NULL,
  valor_novo     VARCHAR(500) NULL,
  situacao       ENUM('aplicada','pendente','rejeitada') NOT NULL DEFAULT 'aplicada',
  comentario     VARCHAR(300) NULL,
  criado_em      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_hist_rep (repetidora_id, criado_em),
  KEY ix_hist_usuario (indicativo),
  CONSTRAINT fk_hist_rep FOREIGN KEY (repetidora_id) REFERENCES repetidoras(id) ON DELETE CASCADE,
  CONSTRAINT fk_hist_usuario FOREIGN KEY (indicativo) REFERENCES usuarios(indicativo) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Moderação: um ajuste "pendente" vira "aplicada" com 2 confirmações de outros indicativos
-- ou com a aprovação de um moderador/admin.
CREATE TABLE IF NOT EXISTS confirmacoes (
  historico_id   INT UNSIGNED NOT NULL,
  indicativo     VARCHAR(12)  NOT NULL,
  concorda       TINYINT(1)   NOT NULL DEFAULT 1,
  criado_em      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (historico_id, indicativo),
  CONSTRAINT fk_conf_hist FOREIGN KEY (historico_id) REFERENCES historico(id) ON DELETE CASCADE,
  CONSTRAINT fk_conf_usuario FOREIGN KEY (indicativo) REFERENCES usuarios(indicativo) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO repetidoras (indicativo, rx_estacao, tx_estacao, potencia_w, altura_m, altitude_m, lat, lon, cidade, uf) VALUES
  ('PT2AAA', 146.71, 147.31, 50, 30, 1100, -15.793889, -47.882778, 'Brasília', 'DF');

-- Itens 16 e 17 (15/12): indicativos com licença da Anatel (o teste carrega alguns).
CREATE TABLE IF NOT EXISTS indicativos_anatel (
  indicativo VARCHAR(12) NOT NULL PRIMARY KEY,
  atualizado_em DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Estações da Anatel (dados abertos): no servidor tem dados pessoais; aqui só a estrutura, para o teste das estatísticas.
CREATE TABLE IF NOT EXISTS anatel_radioamador (
  id                     INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  tipo_identificacao     VARCHAR(10)  NULL COMMENT 'CPF ou CNPJ',
  cpf_cnpj_mascarado     VARCHAR(20)  NULL COMMENT 'dado pessoal',
  nome_entidade          VARCHAR(200) NULL COMMENT 'dado pessoal (nome do titular)',
  fistel                 VARCHAR(20)  NULL COMMENT 'dado pessoal',
  servico                VARCHAR(30)  NULL,
  indicativo             VARCHAR(12)  NOT NULL,
  numero_estacao         VARCHAR(20)  NULL,
  uf_entidade            VARCHAR(5)   NULL,
  coer                   VARCHAR(20)  NULL COMMENT 'classe: Classe A, B ou C',
  nome_estacao           VARCHAR(100) NULL,
  tipo_estacao           VARCHAR(40)  NULL,
  frequencias            VARCHAR(300) NULL,
  municipio_estacao      VARCHAR(80)  NULL,
  uf_estacao             VARCHAR(5)   NULL,
  primeiro_licenciamento DATE         NULL,
  ultimo_licenciamento   DATE         NULL,
  validade               DATE         NULL,
  status_validade        VARCHAR(20)  NULL COMMENT 'Ativa, Vencida ou NULL (N/I)',
  atualizado_em          DATE         NOT NULL COMMENT 'data da carga',
  KEY ix_anatel_indicativo (indicativo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Consultas de indicativo (callbook.php por conta; colaborador.php por IP, conta = '~' + chave do IP)
CREATE TABLE IF NOT EXISTS consultas_indicativo (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  conta       VARCHAR(12)  NOT NULL,
  consultado  VARCHAR(12)  NOT NULL,
  criado_em   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY ix_cons_conta (conta, criado_em)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
