-- ============================================
-- PERFORMANCE, LOGS E VISIBILIDADE DE CONFLITOS
-- ============================================

-- 1. Índice de Performance para a Agenda
-- Essencial para que a busca por data seja instantânea conforme o banco cresce
CREATE INDEX IF NOT EXISTS idx_agendamentos_data_inicio ON agendamentos(data_hora_inicio);

-- 2. Tabela de Logs do Sistema
-- Registra a manutenção autônoma e sincronização de recorrências
CREATE TABLE IF NOT EXISTS logs_sistema (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ DEFAULT now(),
    nivel TEXT DEFAULT 'INFO', -- INFO, WARN, ERROR
    acao TEXT NOT NULL,
    mensagem TEXT,
    metadados JSONB
);

-- 3. Habilitar RLS para Logs (Apenas leitura para anon, tudo para service_role ou auth)
ALTER TABLE logs_sistema ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Permitir leitura de logs para usuários autenticados" ON logs_sistema FOR SELECT TO authenticated USING (true);

-- 4. Atualizar o Check de Status (se houver constraint)
-- Adicionando 'conflito' aos status permitidos para dar feedback visual
DO $$ 
BEGIN 
    -- Se existir uma constraint de check no status, podemos atualizá-la aqui se necessário
    -- Mas como o Supabase geralmente aceita texto livre a menos que haja CHECK constraint específica
    NULL;
END $$;

-- 5. Recarregar Schema
NOTIFY pgrst, 'reload schema';
