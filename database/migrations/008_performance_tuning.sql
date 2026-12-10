-- ============================================
-- MIGRATION 008: Performance Tuning para Hostinger
-- Data: 2026-01-23
-- Objetivo: Otimizar queries mais frequentes
-- ============================================

-- ============================================
-- 1. ÍNDICES PARA TABELA: servicos
-- ============================================
-- Índice composto para busca de serviço por ID com duração (usado em fetchAvailableTimes)
CREATE INDEX IF NOT EXISTS idx_servicos_id_duracao 
ON servicos(id, duracao_minutos);

-- Índice para listagem de serviços ativos (usado em carregarServicos)
CREATE INDEX IF NOT EXISTS idx_servicos_ativo 
ON servicos(ativo) 
WHERE ativo = true;

-- ============================================
-- 2. ÍNDICES PARA TABELA: clientes
-- ============================================
-- Índice composto para busca de clientes fixos por dia da semana (query mais frequente)
CREATE INDEX IF NOT EXISTS idx_clientes_fixo_dia_semana 
ON clientes(dia_semana_reservado, horario_fixo_reservado) 
WHERE eh_fixo = true;

-- Índice para busca de clientes fixos ativos
CREATE INDEX IF NOT EXISTS idx_clientes_eh_fixo 
ON clientes(eh_fixo) 
WHERE eh_fixo = true;

-- ============================================
-- 3. ÍNDICES PARA TABELA: agendamentos
-- ============================================
-- Índice composto para busca de agendamentos por data e status (query principal)
CREATE INDEX IF NOT EXISTS idx_agendamentos_data_status 
ON agendamentos(data_hora_inicio, status);

-- Índice para busca de agendamentos não cancelados (filtro comum)
CREATE INDEX IF NOT EXISTS idx_agendamentos_ativos 
ON agendamentos(data_hora_inicio) 
WHERE status != 'cancelado';

-- Índice para verificação de conflitos (usado na validação de horários)
CREATE INDEX IF NOT EXISTS idx_agendamentos_intervalo 
ON agendamentos(data_hora_inicio, data_hora_fim) 
WHERE status != 'cancelado';

-- ============================================
-- 4. ÍNDICES PARA TABELA: configuracoes_sistema
-- ============================================
-- Índice para busca rápida da configuração global
CREATE INDEX IF NOT EXISTS idx_config_global 
ON configuracoes_sistema(id) 
WHERE id = 'global';

-- ============================================
-- 5. ÍNDICES PARA TABELA: bloqueios_data
-- ============================================
-- Índice para busca de bloqueios futuros
CREATE INDEX IF NOT EXISTS idx_bloqueios_futuros 
ON bloqueios_data(data_bloqueio);

-- ============================================
-- 6. ANALYZE - Atualizar estatísticas das tabelas
-- ============================================
ANALYZE servicos;
ANALYZE clientes;
ANALYZE agendamentos;
ANALYZE configuracoes_sistema;
ANALYZE bloqueios_data;

-- ============================================
-- COMENTÁRIOS DE DOCUMENTAÇÃO
-- ============================================
COMMENT ON INDEX idx_servicos_id_duracao IS 'Otimiza SELECT duracao_minutos FROM servicos WHERE id = ?';
COMMENT ON INDEX idx_clientes_fixo_dia_semana IS 'Otimiza busca de clientes fixos por dia da semana';
COMMENT ON INDEX idx_agendamentos_data_status IS 'Otimiza listagem de agendamentos por data';
COMMENT ON INDEX idx_agendamentos_ativos IS 'Otimiza filtro de agendamentos não cancelados';
