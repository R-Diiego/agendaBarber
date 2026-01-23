-- ============================================
-- GESTÃO DE BLOQUEIOS DE DATAS (FERIADOS)
-- ============================================

-- Tabela para persistir datas onde a barbearia estará fechada
CREATE TABLE IF NOT EXISTS bloqueios_data (
    data_bloqueio DATE PRIMARY KEY,
    motivo TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE bloqueios_data ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso
CREATE POLICY "Permitir leitura para todos" ON bloqueios_data FOR SELECT USING (true);
CREATE POLICY "Permitir inserção para admins" ON bloqueios_data FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir exclusão para admins" ON bloqueios_data FOR DELETE USING (true);

-- Notificar PostgREST
NOTIFY pgrst, 'reload schema';
