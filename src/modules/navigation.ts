import { supabase } from '../services/supabase';
import { preencherFormularioHorarios, salvarHorariosFuncionamento, adicionarDataFechada, carregarHorariosFuncionamento } from '../utils/horariosFuncionamento';

// ==========================================
// NAVEGAÇÃO ENTRE SEÇÕES
// ==========================================

export function navegar(secao: string) {
    // Esconde todas as seções
    document.getElementById('secao-agenda')?.classList.add('hidden');
    document.getElementById('secao-fixos')?.classList.add('hidden');
    document.getElementById('secao-ajustes')?.classList.add('hidden');

    // Remove destaque de todos os botões do Sidebar
    const botoes = {
        agenda: document.getElementById('nav-agenda'),
        fixos: document.getElementById('nav-fixos'),
        ajustes: document.getElementById('nav-ajustes')
    };

    Object.values(botoes).forEach(btn => {
        if (!btn) return;
        btn.classList.remove('text-yellow-500', 'bg-yellow-500/10');
        btn.classList.add('text-slate-500');
    });

    // Mostra a seção selecionada e destaca o botão correspondente
    if (secao === 'agenda') {
        document.getElementById('secao-agenda')?.classList.remove('hidden');
        botoes.agenda?.classList.add('text-yellow-500', 'bg-yellow-500/10');
        botoes.agenda?.classList.remove('text-slate-500');
    } else if (secao === 'fixos') {
        document.getElementById('secao-fixos')?.classList.remove('hidden');
        botoes.fixos?.classList.add('text-yellow-500', 'bg-yellow-500/10');
        botoes.fixos?.classList.remove('text-slate-500');
        carregarClientesFixos();
    } else if (secao === 'ajustes') {
        document.getElementById('secao-ajustes')?.classList.remove('hidden');
        botoes.ajustes?.classList.add('text-yellow-500', 'bg-yellow-500/10');
        botoes.ajustes?.classList.remove('text-slate-500');
        carregarServicos();
        carregarHorariosConfig();
    }
}

// ==========================================
// CLIENTES FIXOS
// ==========================================

async function carregarClientesFixos() {
    const container = document.getElementById('lista-fixos');
    if (!container) return;

    container.innerHTML = '<p class="text-center text-slate-500 py-10">Carregando...</p>';

    const { data, error } = await supabase
        .from('clientes')
        .select(`
            *,
            servicos ( nome, duracao_minutos )
        `)
        .eq('eh_fixo', true)
        .order('dia_semana_reservado', { ascending: true });

    if (error) {
        console.error('Erro ao carregar clientes fixos:', error);
        container.innerHTML = '<p class="text-center text-red-500 py-10">Erro ao carregar</p>';
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = '<p class="text-center text-slate-500 py-10">Nenhum cliente fixo cadastrado</p>';
        return;
    }

    const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

    container.innerHTML = data.map((cliente: any) => `
        <div class="bg-zinc-900/40 border border-white/5 p-5 rounded-3xl flex items-center justify-between">
            <div>
                <h3 class="font-bold text-white text-lg">${cliente.nome}</h3>
                <p class="text-xs text-slate-500">${diasSemana[cliente.dia_semana_reservado]} às ${cliente.horario_fixo_reservado}</p>
                <p class="text-xs text-yellow-500/80 mt-1 flex items-center gap-1">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    ${cliente.servicos?.nome || 'Serviço não encontrado'} (${cliente.servicos?.duracao_minutos || 30}min)
                </p>
            </div>
            <div class="flex gap-2">
                <button onclick="editarClienteFixo('${cliente.id}')" class="p-2 bg-blue-500/10 text-blue-400 rounded-xl hover:bg-blue-500/20">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
                <button onclick="deletarClienteFixo('${cliente.id}')" class="p-2 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

// Função auxiliar para popular o select de serviços
async function popularSelectServicos(selectId: string, valorSelecionado: string | null = null) {
    const select = document.getElementById(selectId) as HTMLSelectElement;
    if (!select) return;

    try {
        const { data: servicos } = await supabase
            .from('servicos')
            .select('id, nome, duracao_minutos')
            .eq('ativo', true)
            .order('nome');

        if (servicos) {
            select.innerHTML = '<option value="">Selecione um serviço...</option>' +
                servicos.map(s =>
                    `<option value="${s.id}" ${s.id === valorSelecionado ? 'selected' : ''}>${s.nome} (${s.duracao_minutos}min)</option>`
                ).join('');
        }
    } catch (e) {
        console.error('Erro ao popular servicos:', e);
        select.innerHTML = '<option value="">Erro ao carregar</option>';
    }
}

export function abrirModalFixo(manterDados: boolean = false) {
    const modal = document.getElementById('modal-fixo');
    if (modal) modal.classList.remove('hidden');

    // Popula o select sempre que abre, mas mantém seleção se for edição
    const select = document.getElementById('fixo-servico') as HTMLSelectElement;
    const valorAtual = manterDados ? select.value : null;
    popularSelectServicos('fixo-servico', valorAtual);

    if (!manterDados) {
        (document.getElementById('form-fixo') as HTMLFormElement)?.reset();
        (document.getElementById('fixo-id') as HTMLInputElement).value = '';
    }
}

export function fecharModalFixo() {
    document.getElementById('modal-fixo')?.classList.add('hidden');
}

async function salvarClienteFixo(e: Event) {
    e.preventDefault();

    const id = (document.getElementById('fixo-id') as HTMLInputElement).value;
    const nome = (document.getElementById('fixo-nome') as HTMLInputElement).value;
    const servicoId = (document.getElementById('fixo-servico') as HTMLSelectElement).value; // Alterado de whatsapp
    const diaSemana = parseInt((document.getElementById('fixo-dia') as HTMLSelectElement).value);
    const horario = (document.getElementById('fixo-hora') as HTMLInputElement).value;

    if (!servicoId) return alert('Selecione um serviço');

    // Verificação de conflito
    const { data: conflitos } = await supabase
        .from('clientes')
        .select('id, nome')
        .eq('eh_fixo', true)
        .eq('dia_semana_reservado', diaSemana)
        .eq('horario_fixo_reservado', horario);

    // Se estiver editando, remove o próprio ID da verificação
    const conflitoReal = conflitos?.find(c => c.id !== id);

    if (conflitoReal) {
        alert(`❌ HORÁRIO INDISPONÍVEL!\n\nEste horário já está reservado para o cliente fixo: ${conflitoReal.nome}.`);
        return;
    }

    const dados = {
        nome,
        servico_id: servicoId, // Alterado
        whatsapp: '', // Campo mantido vazio para compatibilidade se existir no banco
        eh_fixo: true,
        dia_semana_reservado: diaSemana,
        horario_fixo_reservado: horario
    };

    try {
        let clienteId = id;
        if (id) {
            // Atualizar
            const { error } = await supabase.from('clientes').update(dados).eq('id', id);
            if (error) throw error;
        } else {
            // Criar
            const { data, error } = await supabase.from('clientes').insert([dados]).select('id').single();
            if (error) throw error;
            clienteId = data.id;
        }

        // SINCRONIZAÇÃO REAL NO BANCO
        await sincronizarRecorrencias(clienteId, dados);

        alert('✅ Cliente fixo e recorrências sincronizados com sucesso!');
        fecharModalFixo();
        carregarClientesFixos();
    } catch (err: any) {
        alert('Erro ao salvar: ' + err.message);
    }
}

/**
 * Gera agendamentos reais no banco para os próximos 3 meses com validação de conflitos
 */
async function sincronizarRecorrencias(clienteId: string, dados: any) {
    const hoje = new Date().toLocaleDateString('sv-SE');
    const tresMesesDepois = new Date();
    tresMesesDepois.setDate(tresMesesDepois.getDate() + 90);
    const limiteISO = tresMesesDepois.toLocaleDateString('sv-SE');

    // 1. Remove qualquer agendamento FUTURO deste cliente fixo
    await supabase.from('agendamentos')
        .delete()
        .eq('cliente_fixo_id', clienteId)
        .gte('data_hora_inicio', `${hoje}T00:00:00`);

    // 2. Busca duração do serviço
    const { data: servico } = await supabase.from('servicos').select('duracao_minutos').eq('id', dados.servico_id).single();
    if (!servico) return;

    // 3. Busca agendamentos AVULSOS (manuais) no período para evitar conflitos
    const { data: agendamentosAvulsos } = await supabase.from('agendamentos')
        .select('data_hora_inicio, data_hora_fim')
        .is('cliente_fixo_id', null)
        .gte('data_hora_inicio', `${hoje}T00:00:00`)
        .lte('data_hora_inicio', `${limiteISO}T23:59:59`);

    // 4. Gera registros para os próximos 90 dias
    const agendamentos = [];
    const dataRef = new Date();
    let conflitosEncontrados = 0;

    for (let i = 0; i < 90; i++) {
        const dataFutura = new Date();
        dataFutura.setDate(dataRef.getDate() + i);

        if (dataFutura.getDay() === dados.dia_semana_reservado) {
            const dataISO = dataFutura.toLocaleDateString('sv-SE');
            const dataHoraInicio = `${dataISO}T${dados.horario_fixo_reservado.substring(0, 5)}:00`;
            const inicioMS = new Date(dataHoraInicio).getTime();
            const fimMS = inicioMS + (servico.duracao_minutos * 60000);
            const dataHoraFim = new Date(fimMS).toLocaleString('sv-SE').replace(' ', 'T').replace(',', '');

            // Validação de Conflito em Cascata
            const temConflito = agendamentosAvulsos?.some(av => {
                const avInicio = new Date(av.data_hora_inicio).getTime();
                const avFim = new Date(av.data_hora_fim).getTime();
                return (inicioMS < avFim && fimMS > avInicio);
            });

            if (temConflito) {
                conflitosEncontrados++;
                // Em vez de apenas pular, criamos um registro com status 'conflito' para aviso visual
                agendamentos.push({
                    cliente_nome_manual: dados.nome,
                    servico_id: dados.servico_id,
                    data_hora_inicio: dataHoraInicio,
                    data_hora_fim: dataHoraFim,
                    status: 'conflito',
                    cliente_fixo_id: clienteId
                });
                continue;
            }

            agendamentos.push({
                cliente_nome_manual: dados.nome,
                servico_id: dados.servico_id,
                data_hora_inicio: dataHoraInicio,
                data_hora_fim: dataHoraFim,
                status: 'agendado',
                cliente_fixo_id: clienteId
            });
        }
    }

    if (agendamentos.length > 0) {
        await supabase.from('agendamentos').insert(agendamentos);
    }

    if (conflitosEncontrados > 0) {
        await registrarLog('WARN', 'Sincronização de Recorrências', `Cliente: ${dados.nome} teve ${conflitosEncontrados} conflitos de horário gerados para aviso visual.`);
    }
}

/**
 * Função Auxiliar para Registro de Logs no Banco
 */
async function registrarLog(nivel: 'INFO' | 'WARN' | 'ERROR', acao: string, mensagem: string, metadados: any = {}) {
    try {
        await supabase.from('logs_sistema').insert([{
            nivel,
            acao,
            mensagem,
            metadados
        }]);
    } catch (e) {
        console.error('Erro ao salvar log no banco:', e);
    }
}

/**
 * Resolve um conflito: tenta sincronizar novamente o cliente fixo
 */
export async function resolverConflito(clienteId: string) {
    const { data: cliente } = await supabase.from('clientes').select('*').eq('id', clienteId).single();
    if (!cliente) return;

    await sincronizarRecorrencias(clienteId, cliente);
    alert('🔄 Sincronização processada. Se os conflitos foram removidos, a agenda será atualizada.');
    window.location.reload();
}
export async function verificarEManterRecorrencias() {
    const { data: clientesFixos } = await supabase.from('clientes').select('*').eq('eh_fixo', true);
    if (!clientesFixos) return;

    const hoje = new Date();
    const limiteSeguranca = new Date();
    limiteSeguranca.setDate(hoje.getDate() + 60);

    let renovacoesFeitas = 0;

    for (const cliente of clientesFixos) {
        const { data: ultimo } = await supabase.from('agendamentos')
            .select('data_hora_inicio')
            .eq('cliente_fixo_id', cliente.id)
            .order('data_hora_inicio', { ascending: false })
            .limit(1)
            .single();

        const precisaSincronizar = !ultimo || new Date(ultimo.data_hora_inicio) < limiteSeguranca;

        if (precisaSincronizar) {
            renovacoesFeitas++;
            await sincronizarRecorrencias(cliente.id, cliente);
        }
    }

    if (renovacoesFeitas > 0) {
        await registrarLog('INFO', 'Manutenção Autônoma', `Agenda renovada para ${renovacoesFeitas} clientes fixos.`);
    }
}

export async function editarClienteFixo(id: string) {
    const { data, error } = await supabase.from('clientes').select('*').eq('id', id).single();

    if (error || !data) {
        alert('Erro ao carregar cliente');
        return;
    }

    (document.getElementById('fixo-id') as HTMLInputElement).value = data.id;
    (document.getElementById('fixo-nome') as HTMLInputElement).value = data.nome;
    // (document.getElementById('fixo-whatsapp') as HTMLInputElement).value = data.whatsapp; // Removido

    // O select será populado e selecionado pelo abrirModalFixo(true) combinado com a lógica de popular
    const select = document.getElementById('fixo-servico') as HTMLSelectElement;
    if (select) select.value = data.servico_id || ''; // Pre-seta o valor para que o popularSelectServicos preserve

    (document.getElementById('fixo-dia') as HTMLSelectElement).value = String(data.dia_semana_reservado);
    (document.getElementById('fixo-hora') as HTMLInputElement).value = data.horario_fixo_reservado;

    // Chamamos com true, e passamos o valor do serviço para garantir
    popularSelectServicos('fixo-servico', data.servico_id);

    // Mostra o modal sem limpar
    const modal = document.getElementById('modal-fixo');
    if (modal) modal.classList.remove('hidden');
}

export async function deletarClienteFixo(id: string) {
    if (!confirm('Tem certeza que deseja remover este cliente fixo?\n\nIsso também apagará todos os agendamentos futuros dele.')) return;

    // A Foreign Key com ON DELETE CASCADE cuidará dos agendamentos no banco
    const { error } = await supabase.from('clientes').delete().eq('id', id);

    if (error) {
        alert('Erro ao deletar: ' + error.message);
        return;
    }

    alert('Cliente e recorrências removidos com sucesso!');
    carregarClientesFixos();
}

// ==========================================
// SERVIÇOS
// ==========================================

// Função de teste para verificar permissões do Supabase
async function testarPermissoesServicos() {
    console.log('=== TESTE DE PERMISSÕES SUPABASE ===');

    try {
        // Teste 1: SELECT
        console.log('1. Testando SELECT...');
        const { data: selectData, error: selectError } = await supabase
            .from('servicos')
            .select('*')
            .limit(1);

        if (selectError) {
            console.error('❌ SELECT falhou:', selectError);
        } else {
            console.log('✅ SELECT funcionando:', selectData);
        }

        // Teste 2: INSERT
        console.log('2. Testando INSERT...');
        const { data: insertData, error: insertError } = await supabase
            .from('servicos')
            .insert([{
                nome: 'TESTE_TEMPORARIO',
                duracao_minutos: 1,
                descricao: 'Teste de permissões - pode deletar',
                ativo: false
            }])
            .select();

        if (insertError) {
            console.error('❌ INSERT falhou:', insertError);
            console.error('Detalhes:', insertError.message);
            console.error('Código:', insertError.code);
        } else {
            console.log('✅ INSERT funcionando:', insertData);

            // Teste 3: UPDATE (se INSERT funcionou)
            if (insertData && insertData[0]) {
                const testId = insertData[0].id;
                console.log('3. Testando UPDATE...');

                const { error: updateError } = await supabase
                    .from('servicos')
                    .update({ duracao_minutos: 2 })
                    .eq('id', testId);

                if (updateError) {
                    console.error('❌ UPDATE falhou:', updateError);
                } else {
                    console.log('✅ UPDATE funcionando');
                }

                // Limpar teste
                console.log('4. Limpando teste...');
                await supabase.from('servicos').delete().eq('id', testId);
                console.log('✅ Teste limpo');
            }
        }
    } catch (err) {
        console.error('❌ Erro geral no teste:', err);
    }

    console.log('=== FIM DO TESTE ===');
}

// Expor função de teste globalmente
(window as any).testarPermissoesServicos = testarPermissoesServicos;

async function carregarServicos() {
    const container = document.getElementById('lista-servicos');
    if (!container) return;

    container.innerHTML = '<p class="text-center text-slate-500 py-10">Carregando...</p>';

    const { data, error } = await supabase
        .from('servicos')
        .select('*')
        .order('nome', { ascending: true });

    if (error) {
        console.error('Erro ao carregar serviços:', error);
        container.innerHTML = '<p class="text-center text-red-500 py-10">Erro ao carregar</p>';
        return;
    }

    if (!data || data.length === 0) {
        container.innerHTML = '<p class="text-center text-slate-500 py-10">Nenhum serviço cadastrado</p>';
        return;
    }

    container.innerHTML = data.map(servico => `
        <div class="bg-zinc-900/40 border border-white/5 p-5 rounded-3xl flex items-center justify-between">
            <div class="flex-1">
                <div class="flex items-center gap-3">
                    <h3 class="font-bold text-white text-lg">${servico.nome}</h3>
                </div>
                <p class="text-xs text-slate-500 mt-1">${servico.duracao_minutos} minutos</p>
                ${servico.descricao ? `<p class="text-xs text-slate-600 mt-1">${servico.descricao}</p>` : ''}
            </div>
            <div class="flex gap-2">
                <button onclick="deletarServico('${servico.id}')" 
                    class="p-2 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-all"
                    title="Excluir Serviço">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
                <button onclick="editarServico('${servico.id}')" class="p-2 bg-blue-500/10 text-blue-400 rounded-xl hover:bg-blue-500/20">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

export function abrirModalServico(manterDados: boolean = false) {
    const modal = document.getElementById('modal-servico');
    if (modal) modal.classList.remove('hidden');

    if (!manterDados) {
        (document.getElementById('form-servico') as HTMLFormElement)?.reset();
        (document.getElementById('servico-id') as HTMLInputElement).value = '';
    }
}

export function fecharModalServico() {
    document.getElementById('modal-servico')?.classList.add('hidden');
}

async function salvarServico(e: Event) {
    e.preventDefault();

    const id = (document.getElementById('servico-id') as HTMLInputElement).value;
    const nome = (document.getElementById('servico-nome') as HTMLInputElement).value.trim();
    const duracaoInput = (document.getElementById('servico-duracao') as HTMLInputElement).value;
    const descricao = (document.getElementById('servico-descricao') as HTMLTextAreaElement).value.trim();

    // Validações
    if (!nome) {
        alert('❌ Por favor, preencha o nome do serviço.');
        return;
    }

    const duracao = parseInt(duracaoInput);
    if (isNaN(duracao) || duracao <= 0) {
        alert('❌ Por favor, informe uma duração válida (número maior que zero).');
        return;
    }

    const dados = {
        nome,
        duracao_minutos: duracao,
        descricao: descricao || null,
        ativo: true
    };

    console.log('Salvando serviço:', { id: id || 'NOVO', dados });

    try {
        if (id) {
            // Atualizar serviço existente
            const { error } = await supabase.from('servicos').update(dados).eq('id', id);
            if (error) throw error;
            alert('✅ Serviço atualizado com sucesso!\n\n⚠️ Nota: Agendamentos já existentes mantêm a duração original. Apenas novos agendamentos usarão a nova duração.');
        } else {
            // Criar novo serviço
            const { error } = await supabase.from('servicos').insert([dados]);
            if (error) throw error;
            alert('✅ Novo serviço criado com sucesso!\n\nO serviço já está disponível para agendamentos.');
        }

        fecharModalServico();
        carregarServicos();
    } catch (err: any) {
        console.error('Erro ao salvar serviço:', err);
        alert('❌ Erro ao salvar serviço:\n\n' + (err.message || 'Erro desconhecido'));
    }
}

export async function editarServico(id: string) {
    const { data, error } = await supabase.from('servicos').select('*').eq('id', id).single();

    if (error || !data) {
        alert('Erro ao carregar serviço');
        return;
    }

    (document.getElementById('servico-id') as HTMLInputElement).value = data.id;
    (document.getElementById('servico-nome') as HTMLInputElement).value = data.nome;
    (document.getElementById('servico-duracao') as HTMLInputElement).value = data.duracao_minutos;
    (document.getElementById('servico-descricao') as HTMLTextAreaElement).value = data.descricao || '';

    abrirModalServico(true);
}

export async function deletarServico(id: string) {
    if (!confirm('Tem certeza que deseja EXCLUIR este serviço permanentemente?\n\nIsso pode afetar históricos de agendamentos que utilizaram este serviço.')) return;

    const { error } = await supabase.from('servicos').delete().eq('id', id);

    if (error) {
        alert('Erro ao excluir: ' + error.message);
        return;
    }

    alert('✅ Serviço removido do sistema!');
    carregarServicos();
}

// ==========================================
// HORÁRIOS DE FUNCIONAMENTO
// ==========================================

async function carregarHorariosConfig() {
    await preencherFormularioHorarios();
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

export function inicializarModulos() {
    // Vincular eventos dos formulários
    document.getElementById('form-fixo')?.addEventListener('submit', salvarClienteFixo);
    document.getElementById('form-servico')?.addEventListener('submit', salvarServico);

    // Eventos de Horários de Funcionamento
    document.getElementById('btn-salvar-horarios')?.addEventListener('click', async () => {
        const current = await carregarHorariosFuncionamento();
        const config = {
            semana: {
                abertura: (document.getElementById('seg-sex-abertura') as HTMLInputElement).value,
                fechamento: (document.getElementById('seg-sex-fechamento') as HTMLInputElement).value
            },
            sabado: {
                abertura: (document.getElementById('sab-abertura') as HTMLInputElement).value,
                fechamento: (document.getElementById('sab-fechamento') as HTMLInputElement).value
            },
            almocoAtivo: (document.getElementById('almoco-ativo') as HTMLInputElement).checked,
            almocoInicio: (document.getElementById('almoco-inicio') as HTMLInputElement).value,
            almocoFim: (document.getElementById('almoco-fim') as HTMLInputElement).value,
            datasFechadas: current.datasFechadas
        };
        try {
            await salvarHorariosFuncionamento(config);
            alert('✅ Horários de funcionamento salvos e sincronizados com sucesso!');
        } catch (error: any) {
            alert('❌ Erro ao salvar horários: ' + error.message);
        }
    });

    document.getElementById('almoco-ativo')?.addEventListener('change', (e) => {
        const ativo = (e.target as HTMLInputElement).checked;
        const config = document.getElementById('almoco-config');
        if (config) {
            if (ativo) config.classList.remove('hidden');
            else config.classList.add('hidden');
        }
    });

    document.getElementById('btn-add-data-fechada')?.addEventListener('click', () => {
        const input = document.getElementById('nova-data-fechada') as HTMLInputElement;
        if (input.value) {
            adicionarDataFechada(input.value);
            input.value = '';
        } else {
            alert('Selecione uma data para bloquear.');
        }
    });
}
