import { Appointment } from '../types/database';

export const renderAppointmentCard = (appo: Appointment): string => {
    // Extrai a hora diretamente da string do banco para evitar discrepância de fuso horário local
    const time = appo.data_hora_inicio.split('T')[1].substring(0, 5);

    // Configuração de cores e ícones baseada no status
    let corLateral = 'bg-blue-500';
    let corBadge = 'bg-blue-400/10 text-blue-400';
    let statusTexto = 'AGENDADO';

    // Verificação automática de tempo decorrido
    const agora = new Date();
    const dataFim = appo.data_hora_fim ? new Date(appo.data_hora_fim) : null;
    const jaPassou = dataFim && agora > dataFim;

    // Prioridade: Tempo Decorrido (FINALIZADO) > Cliente Fixo > Outros Status
    if (jaPassou && appo.status !== 'cancelado') {
        corLateral = 'bg-red-500';
        corBadge = 'bg-red-500/10 text-red-500';
        statusTexto = 'FINALIZADO';
    } else if (appo.cliente_fixo_id) {
        corLateral = 'bg-yellow-500';
        corBadge = 'bg-yellow-400/10 text-yellow-400';
        statusTexto = 'CLIENTE FIXO';
    } else if (appo.status === 'concluido') {
        corLateral = 'bg-emerald-500';
        corBadge = 'bg-emerald-400/10 text-emerald-400';
        statusTexto = 'CONCLUÍDO';
    } else if (appo.status === 'atrasado') {
        corLateral = 'bg-red-600';
        corBadge = 'bg-red-500/10 text-red-500';
        statusTexto = 'ATRASADO';
    } else if (appo.status === 'conflito') {
        corLateral = 'bg-orange-600';
        corBadge = 'bg-orange-500/20 text-orange-500';
        statusTexto = 'CONFLITO';
    }

    const isConflito = appo.status === 'conflito';

    return `
        <div id="card-${appo.id}" class="relative group animate-fade-in ${appo.cliente_fixo_id ? 'opacity-90' : ''} ${isConflito ? 'border-2 border-orange-500/50 rounded-[2rem]' : ''}">
            <div class="absolute -left-1 top-4 bottom-4 w-1 ${corLateral} rounded-full shadow-lg"></div>
            <div class="bg-zinc-900/40 border border-white/5 p-5 rounded-3xl flex items-center justify-between">
                <div class="flex items-center gap-5">
                    <div class="flex flex-col items-center min-w-[50px]">
                        <span class="text-xl font-black text-white">${time}</span>
                         <span class="text-[8px] font-bold ${corBadge} px-2 py-0.5 rounded-full uppercase">
                            ${statusTexto}
                        </span>
                    </div>
                    <div class="w-[1px] h-10 bg-white/10"></div>
                    <div>
                        <h3 class="font-bold ${isConflito ? 'text-orange-400' : 'text-slate-100'} text-lg">${appo.cliente_nome_manual}</h3>
                        <p class="text-xs text-slate-500 font-medium">${appo.servicos ? `${appo.servicos.nome} • ${appo.servicos.duracao_minutos}min` : '<span class="text-orange-500/80 italic">Bloqueio / Sem Serviço</span>'}${isConflito ? ' • ⚠️ CONFLITO' : ''}</p>
                        ${isConflito ? `
                            <button onclick="resolverConflito('${appo.cliente_fixo_id}')" class="mt-2 text-[10px] bg-orange-500/10 text-orange-400 border border-orange-500/20 px-3 py-1 rounded-lg font-bold hover:bg-orange-500/20 transition-all">
                                RE-SINCRONIZAR FIXO
                            </button>
                        ` : ''}
                    </div>
                </div>

                <div class="flex gap-2">
                    ${!appo.cliente_fixo_id ? `
                    <button 
                        onclick="editarAgendamento('${appo.id}')" 
                        class="p-3 hover:bg-blue-500/20 text-slate-500 hover:text-blue-400 transition-all rounded-2xl border border-transparent hover:border-blue-500/30"
                        title="Editar Agendamento"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button 
                        onclick="deletarAgendamento('${appo.id}')" 
                        class="p-3 hover:bg-red-500/20 text-slate-500 hover:text-red-500 transition-all rounded-2xl border border-transparent hover:border-red-500/30"
                        title="Excluir Agendamento"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                    ` : `
                    <div class="p-3 text-yellow-500/50 italic text-[10px] font-medium">Recorrente</div>
                    `}
                </div>
            </div>
        </div>
    `;
};
