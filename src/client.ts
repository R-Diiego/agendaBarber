import { supabasePublico as supabase } from './services/supabasePublico';
import { getServicosAtivos, getServicosAtivosSalvos } from './services/servicosCache';
import { Service } from './types/database';
import * as horariosFuncionamento from './utils/timeUtils';
import { timeToMinutes } from './utils/timeUtils';

// ==========================================
// ESTADO DA APLICAÇÃO
// ==========================================
let servicoSelecionado: Service | null = null;
let dataSelecionada: string = '';
let horaSelecionada: string = '';
let requisicaoHorariosDisponiveis = 0;

// ==========================================
// INICIALIZAÇÃO
// ==========================================
document.addEventListener('DOMContentLoaded', async () => {
    await carregarServicos();
    configurarDataMinima();

    // Listeners
    document.getElementById('btn-voltar-servico')?.addEventListener('click', () => mostrarPasso(1));
    document.getElementById('btn-voltar-data')?.addEventListener('click', () => mostrarPasso(2));
    document.getElementById('form-confirmacao')?.addEventListener('submit', finalizarAgendamento);

    const inputData = document.getElementById('input-data') as HTMLInputElement;
    inputData?.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        dataSelecionada = target.value;
        // Força blur para remover foco no Android (evita borda marcada e reabertura do calendário)
        target.blur();
        if (dataSelecionada) {
            carregarHorariosDisponiveis();
        }
    });
});

// ==========================================
// PASSO 1: SERVIÇOS
// ==========================================
async function carregarServicos() {
    const container = document.getElementById('servicos-container');
    if (!container) return;

    // Visitas seguintes: mostra na hora os serviços salvos da última visita
    const servicosSalvos = getServicosAtivosSalvos();
    let assinaturaRenderizada: string | null = null;

    if (servicosSalvos && servicosSalvos.length > 0) {
        renderizarServicos(container, servicosSalvos);
        assinaturaRenderizada = JSON.stringify(servicosSalvos);
    } else {
        // Primeira visita: mostra loading
        container.innerHTML = `
            <div class="flex flex-col items-center justify-center py-10 opacity-50">
                <div class="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                <p class="text-sm text-slate-400">Carregando serviços...</p>
            </div>
        `;
    }

    try {
        // Busca a lista atualizada no banco (em segundo plano, se já mostrou a salva)
        const servicos = await getServicosAtivos();

        // Só redesenha se a lista mudou, para não piscar a tela
        if (JSON.stringify(servicos) === assinaturaRenderizada) return;

        renderizarServicos(container, servicos);
    } catch (error) {
        console.error('Erro ao carregar serviços:', error);
        // Se já está mostrando a lista salva, mantém ela na tela
        if (assinaturaRenderizada) return;
        container.innerHTML = `<p class="text-red-500 text-center py-10">Erro ao carregar serviços. Tente novamente.</p>`;
    }
}

function renderizarServicos(container: HTMLElement, servicos: Service[]) {
    if (servicos.length === 0) {
        container.innerHTML = `<p class="text-slate-500 text-center py-10">Nenhum serviço disponível.</p>`;
        return;
    }

    container.innerHTML = servicos.map(servico => `
            <button onclick="selecionarServico('${servico.id}', '${servico.nome}', ${servico.duracao_minutos})" 
                class="w-full bg-zinc-900/50 border border-white/10 p-3 md:p-5 rounded-2xl flex items-center justify-between hover:border-yellow-500/50 hover:bg-zinc-800/50 transition-all group group-active:scale-[0.98]">
                <div class="text-left">
                    <h3 class="font-bold text-white group-hover:text-yellow-500 transition-colors">${servico.nome}</h3>
                    <p class="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        ${servico.duracao_minutos} minutos
                    </p>
                </div>
                <div class="bg-yellow-500/10 p-2 rounded-xl group-hover:bg-yellow-500 group-hover:text-black transition-all text-yellow-500">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
                </div>
            </button>
        `).join('');
}

function selecionarServico(id: string, nome: string, duracao: number) {
    servicoSelecionado = { id, nome, duracao_minutos: duracao };
    document.getElementById('resumo-servico')!.textContent = nome;
    mostrarPasso(2);
}

// ==========================================
// PASSO 2: DATA E HORA
// ==========================================
function configurarDataMinima() {
    const inputData = document.getElementById('input-data') as HTMLInputElement;
    if (inputData) {
        const hoje = new Date().toLocaleDateString('sv-SE');
        inputData.min = hoje;
        inputData.value = hoje;
        dataSelecionada = hoje;
    }
}

async function carregarHorariosDisponiveis() {
    const requisicaoAtual = ++requisicaoHorariosDisponiveis;
    const dataSolicitada = dataSelecionada;
    const servicoSolicitado = servicoSelecionado;
    const container = document.getElementById('horarios-container');
    if (!container || !servicoSolicitado || !dataSolicitada) return;

    container.innerHTML = `<div class="col-span-3 text-center py-10 opacity-50 animate-pulse text-sm">Buscando horários...</div>`;

    try {
        const dataObj = new Date(`${dataSolicitada}T12:00:00`);
        const [agendamentosResult, clientesFixosResult, todosHorarios] = await Promise.all([
            supabase.from('agendamentos')
                .select('data_hora_inicio, data_hora_fim')
                .filter('data_hora_inicio', 'gte', `${dataSolicitada}T00:00:00`)
                .filter('data_hora_inicio', 'lte', `${dataSolicitada}T23:59:59`)
                .neq('status', 'cancelado'),
            supabase.from('clientes')
                .select(`horario_fixo_reservado, servicos ( duracao_minutos )`)
                .eq('eh_fixo', true)
                .eq('dia_semana_reservado', dataObj.getDay()),
            horariosFuncionamento.gerarHorariosDisponiveis(dataSolicitada)
        ]);

        if (requisicaoAtual !== requisicaoHorariosDisponiveis) return;
        if (agendamentosResult.error) throw agendamentosResult.error;
        if (clientesFixosResult.error) throw clientesFixosResult.error;

        const agendamentosExistentes = agendamentosResult.data;
        const clientesFixos = clientesFixosResult.data;

        if (todosHorarios.length === 0) {
            const msg = await horariosFuncionamento.obterMensagemHorarioIndisponivel('', dataSolicitada);
            if (requisicaoAtual === requisicaoHorariosDisponiveis) {
                container.innerHTML = `<div class="col-span-3 text-center py-10 text-slate-500 text-sm">${msg}</div>`;
            }
            return;
        }

        const horariosFiltrados = todosHorarios.filter(horario => {
            const inicioMinutos = timeToMinutes(horario);
            const fimMinutos = inicioMinutos + servicoSolicitado.duracao_minutos;

            // Se o horário já passou hoje
            const agora = new Date();
            const hojeISO = agora.toLocaleDateString('sv-SE');
            if (dataSolicitada === hojeISO) {
                const agoraEmMinutos = agora.getHours() * 60 + agora.getMinutes() + 10; // +10min margem
                if (inicioMinutos < agoraEmMinutos) return false;
            }

            const temConflitoAgendamento = agendamentosExistentes?.some(ag => {
                const horaInicioDB = ag.data_hora_inicio.split('T')[1].substring(0, 5);
                const horaFimDB = ag.data_hora_fim.split('T')[1].substring(0, 5);
                const dbInicio = timeToMinutes(horaInicioDB);
                const dbFim = timeToMinutes(horaFimDB);
                return (inicioMinutos < dbFim && fimMinutos > dbInicio);
            });

            const temConflitoFixo = clientesFixos?.some((cf: any) => {
                if (!cf.horario_fixo_reservado) return false;
                const fixoInicio = timeToMinutes(cf.horario_fixo_reservado.substring(0, 5));
                const duracaoFixo = cf.servicos?.duracao_minutos || 30;
                const fixoFim = fixoInicio + duracaoFixo;
                return (inicioMinutos < fixoFim && fimMinutos > fixoInicio);
            });

            return !temConflitoAgendamento && !temConflitoFixo;
        });

        if (requisicaoAtual !== requisicaoHorariosDisponiveis) return;

        if (horariosFiltrados.length === 0) {
            container.innerHTML = `<div class="col-span-3 text-center py-10 text-slate-500 text-sm">Sem horários disponíveis para este dia.</div>`;
        } else {
            container.innerHTML = horariosFiltrados.map(h => `
                <button onclick="selecionarHora('${h}')"
                    class="bg-zinc-900 border border-white/5 py-3 rounded-xl text-sm font-medium hover:bg-yellow-500 hover:text-black hover:border-yellow-500 transition-all active:scale-95">
                    ${h}
                </button>
            `).join('');
        }
    } catch (error) {
        if (requisicaoAtual !== requisicaoHorariosDisponiveis) return;
        console.error('Erro ao carregar horários:', error);
        container.innerHTML = `<div class="col-span-3 text-center py-10 text-red-500 text-sm">Não foi possível carregar os horários. Tente novamente.</div>`;
    }
}

function selecionarHora(hora: string) {
    horaSelecionada = hora;
    document.getElementById('resumo-hora')!.textContent = `${dataSelecionada.split('-').reverse().join('/')} às ${hora}`;
    mostrarPasso(3);
}

// ==========================================
// PASSO 3: CONFIRMAÇÃO
// ==========================================
async function finalizarAgendamento(e: Event) {
    e.preventDefault();
    const btnSubmit = document.getElementById('btn-finalizar') as HTMLButtonElement;
    const nome = (document.getElementById('cliente-nome') as HTMLInputElement).value;
    const whatsapp = (document.getElementById('cliente-whatsapp') as HTMLInputElement).value;

    if (!servicoSelecionado || !dataSelecionada || !horaSelecionada || !nome) return;

    try {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = `<span class="animate-spin mr-2">⏳</span> VERIFICANDO...`;

        const dataHoraInicio = `${dataSelecionada}T${horaSelecionada}:00`;
        const fimMS = new Date(dataHoraInicio).getTime() + (servicoSelecionado.duracao_minutos * 60000);
        const dataHoraFim = new Date(fimMS).toLocaleString('sv-SE').replace(' ', 'T');

        // VERIFICAÇÃO DE ÚLTIMA HORA (PROTEGER CONTRA CONFLITOS SIMULTÂNEOS)
        const { data: conflito } = await supabase.from('agendamentos')
            .select('id')
            .filter('data_hora_inicio', 'lt', dataHoraFim)
            .filter('data_hora_fim', 'gt', dataHoraInicio)
            .neq('status', 'cancelado')
            .maybeSingle();

        if (conflito) {
            mostrarPasso(5); // Passo de Erro
            return;
        }

        // Se não há conflito, procede com o insert
        btnSubmit.innerHTML = `<span class="animate-spin mr-2">⏳</span> AGENDANDO...`;

        const payload = {
            cliente_nome_manual: `${nome}${whatsapp ? ' (' + whatsapp + ')' : ''}`,
            servico_id: servicoSelecionado.id,
            data_hora_inicio: dataHoraInicio,
            data_hora_fim: dataHoraFim,
            status: 'agendado',
            criado_via_whatsapp: false
        };

        const { data: agendamentoCriado, error } = await supabase
            .from('agendamentos')
            .insert([payload])
            .select('id')
            .single();

        if (error) throw error;
        if (!agendamentoCriado?.id) {
            throw new Error('Agendamento não foi persistido no banco de dados.');
        }

        console.log('Agendamento persistido com sucesso:', agendamentoCriado.id);
        mostrarSucesso();
    } catch (err: any) {
        console.error("Erro ao agendar:", err);
        alert("Erro ao realizar agendamento. Por favor, tente novamente.");
        btnSubmit.disabled = false;
        btnSubmit.textContent = "CONFIRMAR AGENDAMENTO";
    }
}

// ==========================================
// NAVEGAÇÃO E UI
// ==========================================
function mostrarPasso(passo: number) {
    const passos = ['passo-1', 'passo-2', 'passo-3', 'passo-sucesso', 'passo-erro'];
    passos.forEach((id, index) => {
        const el = document.getElementById(id);
        if (el) {
            if (index + 1 === passo) {
                el.classList.remove('hidden');
                el.classList.add('animate-in', 'fade-in', 'slide-in-from-right-4', 'duration-500');
            } else {
                el.classList.add('hidden');
            }
        }
    });

    // Barra de progresso
    const progress = document.getElementById('progress-bar');
    if (progress) {
        // Se for erro ou sucesso, completa a barra
        if (passo >= 4) progress.style.width = '100%';
        else progress.style.width = `${(passo / 3) * 100}%`;
    }

    // Volta ao topo ao trocar de passo (importante no mobile)
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (passo === 2) carregarHorariosDisponiveis();
}

function mostrarSucesso() {
    mostrarPasso(4);

    // Retorno automático para a tela inicial após 4 segundos
    setTimeout(() => {
        location.reload();
    }, 4000);
}

// Exportar para o HTML
(window as any).selecionarServico = selecionarServico;
(window as any).selecionarHora = selecionarHora;
(window as any).mostrarPasso = mostrarPasso;
