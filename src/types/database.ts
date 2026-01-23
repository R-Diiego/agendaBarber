export interface Service {
    id: string; // Adicionado: essencial para o value do select
    nome: string;
    duracao_minutos: number;
    descricao?: string; // Descrição opcional do serviço
    ativo?: boolean; // Adicionado: útil para filtros de serviços visíveis
}

export interface Appointment {
    id: string;
    cliente_nome_manual: string;
    data_hora_inicio: string;
    data_hora_fim?: string; // Adicionado: importante para o cálculo de horários ocupados
    status: 'agendado' | 'concluido' | 'cancelado' | 'atrasado' | 'conflito';
    servicos: Service; // Representa o inner join que você faz no .select()
    cliente_fixo_id?: string; // ID do cliente fixo (se for recorrente)
}