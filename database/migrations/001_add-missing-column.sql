-- ============================================
-- SOLUÇÃO 1: Adicionar a coluna no banco de dados
-- ============================================
-- Execute este script no SQL Editor do Supabase

-- Adiciona a coluna criado_via_whatsapp na tabela agendamentos
ALTER TABLE agendamentos 
ADD COLUMN IF NOT EXISTS criado_via_whatsapp BOOLEAN DEFAULT false;

-- Adiciona comentário explicativo
COMMENT ON COLUMN agendamentos.criado_via_whatsapp IS 
'Indica se o agendamento foi criado via WhatsApp (true) ou pelo painel admin (false)';

-- Força o Supabase a reconhecer a mudança
NOTIFY pgrst, 'reload schema';

-- ============================================
-- VERIFICAÇÃO
-- ============================================
-- Rode isso para confirmar que a coluna foi criada:
-- SELECT column_name, data_type, column_default 
-- FROM information_schema.columns 
-- WHERE table_name = 'agendamentos' 
-- AND column_name = 'criado_via_whatsapp';
