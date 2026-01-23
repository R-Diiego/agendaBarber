-- ============================================
-- MATERIALIZAÇÃO DE CLIENTES FIXOS
-- ============================================

-- 1. Adicionar coluna para identificar a origem do cliente fixo
-- Isso permite sincronizar e deletar/atualizar recorrencias específicas
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS cliente_fixo_id UUID REFERENCES clientes(id) ON DELETE CASCADE;

-- 2. Adicionar índice para busca rápida
CREATE INDEX IF NOT EXISTS idx_agendamentos_cliente_fixo ON agendamentos(cliente_fixo_id);

-- 3. Adicionar comentário
COMMENT ON COLUMN agendamentos.cliente_fixo_id IS 'ID do cliente fixo que gerou este agendamento recorrente.';

-- 4. Notificar PostgREST para atualizar o schema
NOTIFY pgrst, 'reload schema';
