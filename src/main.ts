import { supabase } from './services/supabase';
import { getServicosAtivos } from './services/servicosCache';
import { Appointment, Service } from './types/database';
import { renderAppointmentCard } from './componentes/appointmentCard';
import * as horariosFuncionamento from './utils/timeUtils';
import { timeToMinutes } from './utils/timeUtils';
import * as nav from './modules/navigation';

// ==========================================
// GERENCIAMENTO DA AGENDA (VISUALIZAÇÃO)
// ==========================================

// ==========================================
// ESTADO DE EXPANSÃO DOS GRUPOS DA AGENDA
// ==========================================
const gruposExpandidos = new Set<string>();
let jaCarregouAgenda = false; // Flag para nunca mais abrir sozinho após primeira carga

function configurarRealtime() {
    supabase
        .channel('agendamentos_admin')
        .on('postgres_changes', {
            event: '*',
            schema: 'public',
            table: 'agendamentos'
        }, (payload) => {
            console.log("Novo agendamento!", payload.new);
            carregarAgenda();
        })
        .subscribe();
}

async function carregarAgenda() {
    const container = document.getElementById('agenda-container');
    if (!container) return;

    container.innerHTML = `
        <h2 class="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Próximos Agendamentos</h2>
        <div class="flex flex-col items-center justify-center py-20 opacity-30 animate-pulse">
            <p class="text-sm font-medium">Carregando...</p>
        </div>
    `;

    const hoje = new Date();
    const hojeISO = hoje.toLocaleDateString('sv-SE');

    // Calcula o limite de 30 dias (apenas para exibição visual)
    const dataLimite = new Date();
    dataLimite.setDate(hoje.getDate() + 30);
    const limiteISO = dataLimite.toLocaleDateString('sv-SE');

    // Agora buscamos agendamentos limitados aos próximos 30 dias para não poluir a tela
    const { data: agendamentos, error } = await supabase
        .from('agendamentos')
        .select(`
            id, 
            cliente_nome_manual, 
            data_hora_inicio, 
            data_hora_fim,
            status,
            cliente_fixo_id,
            servicos ( nome, duracao_minutos )
        `)
        .gte('data_hora_inicio', `${hojeISO}T00:00:00`)
        .lte('data_hora_inicio', `${limiteISO}T23:59:59`) // Limitador visual de 30 dias
        .neq('status', 'cancelado')
        .order('data_hora_inicio', { ascending: true });

    if (error) {
        console.error("Erro Supabase:", error.message);
        container.innerHTML = `<p class="text-red-500 text-center py-10">Erro ao carregar agenda.</p>`;
        return;
    }

    container.innerHTML = `<h2 class="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Próximos Agendamentos</h2>`;

    if (!agendamentos || agendamentos.length === 0) {
        container.innerHTML += `<p class="text-center py-10 opacity-40">Nenhum agendamento para os próximos dias.</p>`;
        return;
    }

    const agendamentosPorData = agruparPorData(agendamentos);
    let html = '';

    // Só expande o primeiro na PRIMEIRA carga da página
    const primeiraCarrega = !jaCarregouAgenda;
    jaCarregouAgenda = true;

    Object.entries(agendamentosPorData).forEach(([dataISO, agendamentos], index) => {
        const dataObjeto = new Date(`${dataISO}T12:00:00`);
        const dataFormatada = formatarDataCompleta(dataObjeto);
        const diaSemana = obterDiaSemana(dataObjeto);
        const totalAgendamentos = agendamentos.length;
        const isHoje = dataISO === hojeISO;
        
        // Na primeira carga, expande o primeiro. Depois, só expande se estiver no Set
        const isExpandido = primeiraCarrega ? index === 0 : gruposExpandidos.has(dataISO);
        
        // Salva estado inicial apenas na primeira carga
        if (primeiraCarrega && index === 0) {
            gruposExpandidos.add(dataISO);
        }

        html += `
            <div class="mb-4 animate-in slide-in-from-bottom-2 duration-300" style="animation-delay: ${index * 50}ms">
                <button 
                    onclick="toggleGrupoData('grupo-${dataISO}')" 
                    class="w-full bg-zinc-900/60 border border-white/10 rounded-2xl p-4 flex items-center justify-between hover:border-yellow-500/30 transition-all group">
                    <div class="flex items-center gap-3">
                        <div class="p-2 ${isHoje ? 'bg-yellow-500/20' : 'bg-blue-500/10'} rounded-xl">
                            <svg class="w-5 h-5 ${isHoje ? 'text-yellow-500' : 'text-blue-400'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                        </div>
                        <div class="text-left">
                            <h3 class="font-bold text-white text-base flex items-center gap-2">
                                ${diaSemana}, ${dataFormatada}
                                ${isHoje ? '<span class="text-[10px] px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-full">HOJE</span>' : ''}
                            </h3>
                            <p class="text-xs text-slate-500 mt-0.5">${totalAgendamentos} agendamento${totalAgendamentos > 1 ? 's' : ''}</p>
                        </div>
                    </div>
                    <svg id="icone-${dataISO}" class="w-5 h-5 text-slate-400 transition-transform ${isExpandido ? '' : 'rotate-180'}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                </button>
                <div id="grupo-${dataISO}" class="mt-3 space-y-3 ${isExpandido ? '' : 'hidden'}">
                    ${agendamentos.map((item: any) => renderAppointmentCard(item as Appointment)).join('')}
                </div>
            </div>
        `;
    });

    container.innerHTML += html;
}

// ==========================================
// MODAL DE AGENDAMENTO E HORÁRIOS
// ==========================================

async function handleAbrirModal(idEdicao: string | null = null) {
    const modal = document.getElementById('modal-novo');
    const select = document.getElementById('servico-select') as HTMLSelectElement;
    const inputData = document.getElementById('input-data') as HTMLInputElement;
    const inputNome = document.getElementById('input-nome') as HTMLInputElement;
    const inputHora = document.getElementById('input-hora') as HTMLSelectElement;
    const tituloModal = modal?.querySelector('h2');
    const btnSubmit = modal?.querySelector('button[type="submit"]');
    const agendamentoId = document.getElementById('agendamento-id') as HTMLInputElement;

    // Configurar data mínima
    if (inputData) {
        const hojeISO = new Date().toLocaleDateString('sv-SE');
        inputData.setAttribute('min', hojeISO);
        if (!inputData.value) inputData.value = hojeISO;
    }

    // Carregar serviços usando cache (evita queries repetidas)
    if (select && select.options.length === 0) {
        try {
            const servicos = await getServicosAtivos();
            select.innerHTML = servicos.map((s: Service) =>
                `<option value="${s.id}">${s.nome} (${s.duracao_minutos}min)</option>`
            ).join('');
        } catch (error) {
            console.error('Erro ao carregar serviços:', error);
        }
    }

    // Se for edição, carregar dados do agendamento
    if (idEdicao) {
        const { data: agendamento, error } = await supabase
            .from('agendamentos')
            .select(`
                id,
                cliente_nome_manual,
                servico_id,
                data_hora_inicio,
                servicos ( id, nome, duracao_minutos )
            `)
            .eq('id', idEdicao)
            .single();

        if (error || !agendamento) {
            alert('Erro ao carregar agendamento');
            return;
        }

        // Preencher campos
        if (agendamentoId) agendamentoId.value = agendamento.id;
        if (inputNome) inputNome.value = agendamento.cliente_nome_manual;
        if (select) select.value = agendamento.servico_id;

        // Extrair data e hora
        const dataHora = agendamento.data_hora_inicio.split('T');
        if (inputData) inputData.value = dataHora[0];

        // Carregar horários disponíveis e selecionar o atual
        await carregarHorariosDisponiveis(idEdicao);
        if (inputHora) inputHora.value = dataHora[1].substring(0, 5);

        // Atualizar textos do modal
        if (tituloModal) tituloModal.textContent = 'Editar Agendamento';
        if (btnSubmit) btnSubmit.textContent = 'ATUALIZAR';
    } else {
        // Modo criação
        if (agendamentoId) agendamentoId.value = '';
        if (tituloModal) tituloModal.textContent = 'Novo Horário';
        if (btnSubmit) btnSubmit.textContent = 'CONFIRMAR';
    }

    // Configurar listeners
    inputData?.addEventListener('change', () => carregarHorariosDisponiveis(idEdicao));
    select?.addEventListener('change', () => carregarHorariosDisponiveis(idEdicao));

    if (inputData?.value && select?.value && !idEdicao) {
        await carregarHorariosDisponiveis();
    }

    if (modal) {
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
    }
}

async function carregarHorariosDisponiveis(idAgendamentoEditando: string | null = null) {
    const inputData = document.getElementById('input-data') as HTMLInputElement;
    const selectServico = document.getElementById('servico-select') as HTMLSelectElement;
    const selectHora = document.getElementById('input-hora') as HTMLSelectElement;

    if (!inputData?.value || !selectServico?.value || !selectHora) return;

    const dataSel = inputData.value;
    const servicoId = selectServico.value;
    const dataObj = new Date(`${dataSel}T12:00:00`);

    // ✅ OTIMIZAÇÃO: Queries paralelas com Promise.all()
    const [servicoResult, agendamentosResult, clientesFixosResult] = await Promise.all([
        supabase.from('servicos').select('duracao_minutos').eq('id', servicoId).single(),
        supabase.from('agendamentos')
            .select('id, data_hora_inicio, data_hora_fim')
            .filter('data_hora_inicio', 'gte', `${dataSel}T00:00:00`)
            .filter('data_hora_inicio', 'lte', `${dataSel}T23:59:59`)
            .neq('status', 'cancelado'),
        supabase.from('clientes')
            .select(`horario_fixo_reservado, servicos ( duracao_minutos )`)
            .eq('eh_fixo', true)
            .eq('dia_semana_reservado', dataObj.getDay())
    ]);

    const servico = servicoResult.data;
    const agendamentosExistentes = agendamentosResult.data;
    const clientesFixos = clientesFixosResult.data;

    if (!servico) return;

    // Gera lista base de horários (passando a data selecionada)
    const todosHorarios = await horariosFuncionamento.gerarHorariosDisponiveis(dataSel);

    if (todosHorarios.length === 0) {
        const msg = await horariosFuncionamento.obterMensagemHorarioIndisponivel('', dataSel);
        selectHora.innerHTML = `<option value="">${msg}</option>`;
        return;
    }

    const horariosFiltrados = todosHorarios.filter(horario => {
        const inicioMinutos = timeToMinutes(horario);
        const fimMinutos = inicioMinutos + servico.duracao_minutos;

        // 1. Verifica colisão com Agendamentos Existentes
        // IMPORTANTE: Exclui o próprio agendamento se estiver editando
        const temConflitoAgendamento = agendamentosExistentes?.some(ag => {
            // Se estiver editando, ignora o próprio agendamento
            if (idAgendamentoEditando && ag.id === idAgendamentoEditando) {
                return false;
            }

            const horaInicioDB = ag.data_hora_inicio.split('T')[1].substring(0, 5);
            const horaFimDB = ag.data_hora_fim.split('T')[1].substring(0, 5);

            const dbInicio = timeToMinutes(horaInicioDB);
            const dbFim = timeToMinutes(horaFimDB);

            // Lógica de interseção de intervalos
            return (inicioMinutos < dbFim && fimMinutos > dbInicio);
        });

        // 2. Verifica colisão com Clientes Fixos
        // Agora usa a duração real do serviço vinculado
        const temConflitoFixo = clientesFixos?.some((cf: any) => {
            if (!cf.horario_fixo_reservado) return false;

            const fixoInicio = timeToMinutes(cf.horario_fixo_reservado.substring(0, 5));
            // Usa duração do serviço ou 30 min padrão se não tiver vinculado
            const duracaoFixo = cf.servicos?.duracao_minutos || 30;
            const fixoFim = fixoInicio + duracaoFixo;

            return (inicioMinutos < fixoFim && fimMinutos > fixoInicio);
        });

        return !temConflitoAgendamento && !temConflitoFixo;
    });

    if (horariosFiltrados.length === 0) {
        selectHora.innerHTML = '<option value="">Sem horários disponíveis</option>';
        selectHora.disabled = true;
    } else {
        selectHora.disabled = false;
        selectHora.innerHTML = '<option value="">Selecione um horário</option>' +
            horariosFiltrados.map(h => `<option value="${h}">${h}</option>`).join('');
    }
}

// ==========================================
// SALVAR E DELETAR (CRUD)
// ==========================================

async function salvarAgendamento(e: Event) {
    e.preventDefault();

    const agendamentoId = (document.getElementById('agendamento-id') as HTMLInputElement).value;
    const nome = (document.getElementById('input-nome') as HTMLInputElement).value;
    const servicoId = (document.getElementById('servico-select') as HTMLSelectElement).value;
    const data = (document.getElementById('input-data') as HTMLInputElement).value;
    const hora = (document.getElementById('input-hora') as HTMLSelectElement).value;

    if (!hora) return alert('Selecione um horário');

    const { data: servico } = await supabase.from('servicos').select('duracao_minutos').eq('id', servicoId).single();
    if (!servico) return;

    const dataHoraInicio = `${data}T${hora}:00`;
    const fimMS = new Date(dataHoraInicio).getTime() + (servico.duracao_minutos * 60000);
    const dataHoraFim = new Date(fimMS).toLocaleString('sv-SE').replace(' ', 'T');

    try {
        if (agendamentoId) {
            // EDIÇÃO: Atualizar agendamento existente
            const { error } = await supabase.from('agendamentos').update({
                cliente_nome_manual: nome,
                servico_id: servicoId,
                data_hora_inicio: dataHoraInicio,
                data_hora_fim: dataHoraFim
            }).eq('id', agendamentoId);

            if (error) throw error;
        }

        (document.getElementById('form-agendamento') as HTMLFormElement).reset();
        fecharModalNovo();
        carregarAgenda();
        // Feedback visual discreto no console ou via toast (opcional)
        console.log("✅ Agendamento processado com sucesso!");
    } catch (err: any) {
        alert("❌ Erro: " + err.message);
    }
}

async function editarAgendamento(id: string) {
    await handleAbrirModal(id);
}

async function deletarAgendamento(id: string) {
    if (!confirm("Deseja realmente excluir este agendamento?")) return;
    const card = document.getElementById(`card-${id}`);
    try {
        if (card) card.classList.add('animate-out');
        const { error } = await supabase.from('agendamentos').delete().eq('id', id);
        if (error) throw error;
        setTimeout(() => carregarAgenda(), 400);
    } catch (err: any) {
        if (card) card.classList.remove('animate-out');
        alert("Erro ao excluir.");
    }
}

// ==========================================
// FUNÇÕES DE ADMINISTRAÇÃO E SEGURANÇA
// ==========================================

async function limparHistorico() {
    if (confirm("Deseja apagar o histórico de dias anteriores?")) {
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);
        const { error } = await supabase.from('agendamentos').delete().lt('data_hora_inicio', hoje.toISOString());
        if (error) alert(error.message); else window.location.reload();
    }
}

async function salvarNovaSenha() {
    const novaSenha = (document.getElementById('new-password-admin') as HTMLInputElement).value;
    if (novaSenha.length < 6) return alert("Mínimo 6 dígitos");
    const { error } = await supabase.auth.updateUser({ password: novaSenha });
    if (error) alert(error.message); else { alert("Senha alterada!"); document.getElementById('modal-config-admin')?.classList.add('hidden'); }
}

// ==========================================
// UTILITÁRIOS E AUXILIARES
// ==========================================

function agruparPorData(agendamentos: any[]): Record<string, any[]> {
    const grupos: Record<string, any[]> = {};
    agendamentos.forEach(ag => {
        const dataISO = ag.data_hora_inicio.split('T')[0];
        if (!grupos[dataISO]) grupos[dataISO] = [];
        grupos[dataISO].push(ag);
    });
    return grupos;
}

function formatarDataCompleta(data: Date): string {
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    return `${data.getDate()} de ${meses[data.getMonth()]}`;
}

function obterDiaSemana(data: Date): string {
    const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    return dias[data.getDay()];
}

function toggleGrupoData(grupoId: string) {
    const grupo = document.getElementById(grupoId);
    const icone = document.getElementById('icone-' + grupoId.replace('grupo-', ''));
    const dataISO = grupoId.replace('grupo-', '');
    
    if (grupo && icone) {
        const estaExpandido = !grupo.classList.contains('hidden');
        
        grupo.classList.toggle('hidden');
        icone.classList.toggle('rotate-180');
        
        // Salva o novo estado
        if (estaExpandido) {
            gruposExpandidos.delete(dataISO);
        } else {
            gruposExpandidos.add(dataISO);
        }
    }
}

function fecharModalNovo() {
    const modal = document.getElementById('modal-novo');
    if (modal) {
        modal.classList.add('hidden');
        modal.style.display = 'none';
    }
}

// ==========================================
// EXPOSIÇÃO GLOBAL (PARA O HTML) E INIT
// ==========================================

(window as any).toggleGrupoData = toggleGrupoData;
(window as any).handleAbrirModal = handleAbrirModal;
(window as any).editarAgendamento = editarAgendamento;
(window as any).fecharModalNovo = fecharModalNovo;
(window as any).deletarAgendamento = deletarAgendamento;
// Sobrescreve o navegar global para recarregar a agenda ao voltar para a aba
(window as any).navegar = (secao: string) => {
    nav.navegar(secao);
    if (secao === 'agenda') {
        carregarAgenda();
    }
};
(window as any).abrirModalFixo = nav.abrirModalFixo;
(window as any).fecharModalFixo = nav.fecharModalFixo;
(window as any).editarClienteFixo = nav.editarClienteFixo;
(window as any).deletarClienteFixo = nav.deletarClienteFixo;
(window as any).abrirModalServico = nav.abrirModalServico;
(window as any).fecharModalServico = nav.fecharModalServico;
(window as any).editarServico = nav.editarServico;
(window as any).deletarServico = nav.deletarServico;
(window as any).resolverConflito = nav.resolverConflito;
(window as any).removerDataFechada = horariosFuncionamento.removerDataFechada;

// ==========================================
// MENU SIDEBAR
// ==========================================

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (!sidebar || !overlay) return;

    const isOpen = !sidebar.classList.contains('translate-x-full');

    if (isOpen) {
        sidebar.classList.add('translate-x-full');
        overlay.classList.add('hidden');
        overlay.classList.add('opacity-0');
    } else {
        sidebar.classList.remove('translate-x-full');
        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.remove('opacity-0'), 10);
    }
}

async function logout() {
    await supabase.auth.signOut();
    window.location.href = '/login.html';
}

(window as any).toggleSidebar = toggleSidebar;
(window as any).logout = logout;

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Verifica autenticação primeiro
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
        window.location.href = '/login.html';
        return;
    }
    
    // 2. Mostra a página (estava com opacity-0)
    document.body.classList.remove('opacity-0');
    
    // 3. Configura event listeners
    document.getElementById('form-agendamento')?.addEventListener('submit', salvarAgendamento);
    document.getElementById('btn-logout')?.addEventListener('click', logout);
    document.getElementById('btn-logout-sidebar')?.addEventListener('click', logout);
    document.getElementById('btn-clear-history')?.addEventListener('click', limparHistorico);
    document.getElementById('btn-save-password-admin')?.addEventListener('click', salvarNovaSenha);

    // 4. Inicializa módulos de navegação
    nav.inicializarModulos();

    // 5. Carrega a agenda PRIMEIRO (prioridade para o usuário ver)
    await carregarAgenda();
    
    // 6. Configura realtime
    configurarRealtime();

    // 7. Inicializa configurações de horários (em background)
    horariosFuncionamento.preencherFormularioHorarios();

    // 8. Manutenção de recorrências (em background, não bloqueia)
    nav.verificarEManterRecorrencias();

    // 9. Atualiza a agenda a cada 60 segundos
    setInterval(() => {
        carregarAgenda();
    }, 60000);
});