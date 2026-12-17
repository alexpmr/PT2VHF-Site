-- Indicativo do radioamador responsável pela repetidora, opcional (pedido do Alex, 17/12/2026).
-- Rodar no banco u425340634_repetidoras ANTES de publicar o PR que usa o campo (sugerir.php/incluir.php gravam nele).
ALTER TABLE repetidoras ADD COLUMN IF NOT EXISTS responsavel VARCHAR(12) NULL AFTER tipo;
