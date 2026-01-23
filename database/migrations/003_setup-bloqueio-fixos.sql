-- ============================================
-- SISTEMA DE BLOQUEIO DE CLIENTES FIXOS
-- ============================================
-- Execute este script no SQL Editor do Supabase

-- 1. Criar função que verifica se um horário conflita com cliente fixo
CREATE OR REPLACE FUNCTION verifica_conflito_cliente_fixo(
    p_data_hora_inicio TIMESTAMPTZ,
    p_data_hora_fim TIMESTAMPTZ,
    p_origem TEXT DEFAULT 'admin' -- 'admin' ou 'whatsapp'
)
RETURNS BOOLEAN AS $$
DECLARE
    v_dia_semana INTEGER;
    v_hora_inicio TIME;
    v_hora_fim TIME;
    v_conflito BOOLEAN;
BEGIN
    -- Extrai o dia da semana (0=Domingo, 6=Sábado)
    v_dia_semana := EXTRACT(DOW FROM p_data_hora_inicio);
    
    -- Extrai apenas a hora (sem data)
    v_hora_inicio := p_data_hora_inicio::TIME;
    v_hora_fim := p_data_hora_fim::TIME;
    
    -- Se a origem for 'admin', permite sobrescrever (retorna false = sem conflito)
    IF p_origem = 'admin' THEN
        RETURN FALSE;
    END IF;
    
    -- Se a origem for 'whatsapp', verifica se há cliente fixo nesse horário
    SELECT EXISTS (
        SELECT 1 
        FROM clientes
        WHERE eh_fixo = true
        AND dia_semana_reservado = v_dia_semana
        AND horario_fixo_reservado = v_hora_inicio
    ) INTO v_conflito;
    
    RETURN v_conflito;
END;
$$ LANGUAGE plpgsql;

-- 2. Criar trigger que valida antes de inserir agendamento
CREATE OR REPLACE FUNCTION trigger_validar_cliente_fixo()
RETURNS TRIGGER AS $$
BEGIN
    -- Verifica se há conflito (apenas para agendamentos via WhatsApp)
    IF NEW.criado_via_whatsapp = true THEN
        IF verifica_conflito_cliente_fixo(
            NEW.data_hora_inicio, 
            NEW.data_hora_fim, 
            'whatsapp'
        ) THEN
            RAISE EXCEPTION 'Este horário está reservado para um cliente fixo.';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Criar o trigger na tabela agendamentos
DROP TRIGGER IF EXISTS trigger_bloquear_fixo ON agendamentos;
CREATE TRIGGER trigger_bloquear_fixo
    BEFORE INSERT ON agendamentos
    FOR EACH ROW
    EXECUTE FUNCTION trigger_validar_cliente_fixo();

-- 4. Adicionar comentários para documentação
COMMENT ON FUNCTION verifica_conflito_cliente_fixo IS 
'Verifica se um horário conflita com cliente fixo. Admin pode sobrescrever, WhatsApp não.';

COMMENT ON FUNCTION trigger_validar_cliente_fixo IS 
'Trigger que bloqueia agendamentos via WhatsApp em horários de clientes fixos.';

-- ============================================
-- VERIFICAÇÃO
-- ============================================
-- Teste a função manualmente:
-- SELECT verifica_conflito_cliente_fixo(
--     '2026-01-27 14:00:00'::TIMESTAMPTZ,  -- Segunda-feira às 14h
--     '2026-01-27 14:30:00'::TIMESTAMPTZ,
--     'whatsapp'
-- );
-- Deve retornar TRUE se houver cliente fixo na segunda às 14h

-- Force reload do schema
NOTIFY pgrst, 'reload schema';
