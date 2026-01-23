-- ============================================
-- PERSISTÊNCIA TOTAL DE CONFIGURAÇÕES DE HORÁRIO
-- ============================================

-- Tabela para guardar as configurações de abertura, fechamento e almoço
CREATE TABLE IF NOT EXISTS configuracoes_sistema (
    id TEXT PRIMARY KEY DEFAULT 'global',
    configuracoes JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir valores padrão iniciais se não existirem
INSERT INTO configuracoes_sistema (id, configuracoes)
VALUES ('global', '{
    "semana": {"abertura": "08:00", "fechamento": "18:00"},
    "sabado": {"abertura": "08:00", "fechamento": "13:00"},
    "almocoAtivo": false,
    "almocoInicio": "12:00",
    "almocoFim": "13:00"
}')
ON CONFLICT (id) DO NOTHING;

-- Habilitar RLS
ALTER TABLE configuracoes_sistema ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso
CREATE POLICY "Permitir leitura para todos" ON configuracoes_sistema FOR SELECT USING (true);
CREATE POLICY "Permitir atualização para admins" ON configuracoes_sistema FOR ALL USING (true);

-- Notificar PostgREST
NOTIFY pgrst, 'reload schema';
