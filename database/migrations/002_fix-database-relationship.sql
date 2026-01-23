-- ============================================
-- SCRIPT DE CORREÇÃO: Relacionamento entre Tabelas
-- ============================================
-- Execute este script no SQL Editor do Supabase
-- (Dashboard > SQL Editor > New Query)

-- 1. Cria o relacionamento (Foreign Key) entre agendamentos e servicos
ALTER TABLE agendamentos 
ADD CONSTRAINT fk_servicos 
FOREIGN KEY (servico_id) 
REFERENCES servicos(id) 
ON DELETE CASCADE;

-- 2. Força o Supabase a reconhecer a mudança imediatamente
NOTIFY pgrst, 'reload schema';

-- ============================================
-- VERIFICAÇÃO (Opcional)
-- ============================================
-- Rode isso depois para confirmar que a FK foi criada:
-- SELECT constraint_name, table_name 
-- FROM information_schema.table_constraints 
-- WHERE constraint_type = 'FOREIGN KEY' 
-- AND table_name = 'agendamentos';
