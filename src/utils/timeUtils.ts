import { supabase } from '../services/supabase';

export interface HorariosFuncionamento {
    semana: {
        abertura: string;
        fechamento: string;
    };
    sabado: {
        abertura: string;
        fechamento: string;
    };
    almocoAtivo: boolean;
    almocoInicio: string;
    almocoFim: string;
    datasFechadas: string[]; // Cache local do que vem do banco
}

const STORAGE_KEY = 'horariosFuncionamento';

/**
 * Retorna as configurações padrão
 */
function obterConfigPadrao(): HorariosFuncionamento {
    return {
        semana: { abertura: '08:00', fechamento: '18:00' },
        sabado: { abertura: '08:00', fechamento: '13:00' },
        almocoAtivo: false,
        almocoInicio: '12:00',
        almocoFim: '13:00',
        datasFechadas: []
    };
}

/**
 * Carrega as configurações de horário e Bloqueios do Supabase (Totalmente Sincronizado)
 */
export async function carregarHorariosFuncionamento(): Promise<HorariosFuncionamento> {
    const config = obterConfigPadrao();

    try {
        // 1. Busca Configurações Globais (Abertura/Fechamento/Almoço)
        const { data: dbConfig } = await supabase
            .from('configuracoes_sistema')
            .select('configuracoes')
            .eq('id', 'global')
            .single();

        if (dbConfig && dbConfig.configuracoes) {
            Object.assign(config, dbConfig.configuracoes);
        }

        // 2. Busca Bloqueios de Data (Feriados)
        const { data: bloqueios } = await supabase.from('bloqueios_data').select('data_bloqueio');
        if (bloqueios) {
            config.datasFechadas = bloqueios.map(b => b.data_bloqueio);
        }
    } catch (e) {
        console.error('Erro ao carregar configurações do banco, usando padrões:', e);
    }

    return config;
}

/**
 * Salva as configurações de horário no Supabase (Sincronização Instantânea)
 */
export async function salvarHorariosFuncionamento(config: HorariosFuncionamento): Promise<void> {
    const { datasFechadas, ...configParaSalvar } = config;

    const { error } = await supabase
        .from('configuracoes_sistema')
        .upsert({
            id: 'global',
            configuracoes: configParaSalvar,
            updated_at: new Date().toISOString()
        });

    if (error) {
        throw new Error('Erro ao salvar no banco: ' + error.message);
    }
}

/**
 * Preenche os campos do formulário
 */
export async function preencherFormularioHorarios(): Promise<void> {
    const config = await carregarHorariosFuncionamento();

    const segAbertura = document.getElementById('seg-sex-abertura') as HTMLInputElement;
    const segFechamento = document.getElementById('seg-sex-fechamento') as HTMLInputElement;
    const sabAbertura = document.getElementById('sab-abertura') as HTMLInputElement;
    const sabFechamento = document.getElementById('sab-fechamento') as HTMLInputElement;
    const almocoAtivo = document.getElementById('almoco-ativo') as HTMLInputElement;
    const almocoInicio = document.getElementById('almoco-inicio') as HTMLInputElement;
    const almocoFim = document.getElementById('almoco-fim') as HTMLInputElement;
    const almocoConfig = document.getElementById('almoco-config');

    if (segAbertura) segAbertura.value = config.semana?.abertura || '08:00';
    if (segFechamento) segFechamento.value = config.semana?.fechamento || '18:00';
    if (sabAbertura) sabAbertura.value = config.sabado?.abertura || '08:00';
    if (sabFechamento) sabFechamento.value = config.sabado?.fechamento || '13:00';
    if (almocoAtivo) almocoAtivo.checked = config.almocoAtivo;
    if (almocoInicio) almocoInicio.value = config.almocoInicio;
    if (almocoFim) almocoFim.value = config.almocoFim;

    if (almocoConfig) {
        if (config.almocoAtivo) almocoConfig.classList.remove('hidden');
        else almocoConfig.classList.add('hidden');
    }

    renderizarDatasFechadas(config.datasFechadas);
}

/**
 * Renderiza os badges de datas fechadas
 */
export function renderizarDatasFechadas(datas: string[]): void {
    const container = document.getElementById('lista-datas-fechadas');
    if (!container) return;

    container.innerHTML = datas.map(data => `
        <span class="bg-red-500/10 border border-red-500/30 text-red-500 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-2">
            ${data.split('-').reverse().join('/')}
            <button onclick="removerDataFechada('${data}')" class="hover:text-white transition-colors">×</button>
        </span>
    `).join('');
}

/**
 * Adiciona uma data bloqueada no Supabase
 */
export async function adicionarDataFechada(data: string): Promise<void> {
    const { error } = await supabase.from('bloqueios_data').insert([{ data_bloqueio: data, motivo: 'Bloqueio administrativo' }]);
    if (error) {
        if (error.code === '23505') alert('Esta data já está bloqueada.');
        else alert('Erro ao bloquear data: ' + error.message);
        return;
    }
    const config = await carregarHorariosFuncionamento();
    renderizarDatasFechadas(config.datasFechadas);
}

/**
 * Remove uma data bloqueada no Supabase
 */
export async function removerDataFechada(data: string): Promise<void> {
    const { error } = await supabase.from('bloqueios_data').delete().eq('data_bloqueio', data);
    if (error) {
        alert('Erro ao remover bloqueio: ' + error.message);
        return;
    }
    const config = await carregarHorariosFuncionamento();
    renderizarDatasFechadas(config.datasFechadas);
}

/**
 * Gera lista de horários disponíveis considerando o dia específico
 */
export async function gerarHorariosDisponiveis(dataISO?: string): Promise<string[]> {
    const config = await carregarHorariosFuncionamento();
    const horarios: string[] = [];

    // Se for hoje/data específica, verifica dia da semana e bloqueios
    const dataAlvo = dataISO ? new Date(`${dataISO}T12:00:00`) : new Date();
    const diaSemana = dataAlvo.getDay(); // 0=Dom, 1=Seg, ..., 6=Sab
    const dataISOFormatada = dataAlvo.toLocaleDateString('sv-SE');

    // 1. Verifica se a data está bloqueada (Feriado ou Domingo)
    if (diaSemana === 0 || config.datasFechadas.includes(dataISOFormatada)) {
        return []; // Fechado
    }

    // 2. Define abertura e fechamento baseados no dia
    const configDia = (diaSemana === 6) ? config.sabado : config.semana;

    const horaEmMinutos = (h: string) => {
        const [horas, minutos] = h.split(':').map(Number);
        return horas * 60 + minutos;
    };

    const minutosEmHora = (m: number) => {
        const horas = Math.floor(m / 60);
        const minutos = m % 60;
        return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`;
    };

    const aberturaMinutos = horaEmMinutos(configDia.abertura);
    const fechamentoMinutos = horaEmMinutos(configDia.fechamento);
    const almocoInicioMinutos = config.almocoAtivo ? horaEmMinutos(config.almocoInicio) : -1;
    const almocoFimMinutos = config.almocoAtivo ? horaEmMinutos(config.almocoFim) : -1;

    for (let minutos = aberturaMinutos; minutos < fechamentoMinutos; minutos += 60) {
        if (config.almocoAtivo && minutos >= almocoInicioMinutos && minutos < almocoFimMinutos) {
            continue;
        }
        horarios.push(minutosEmHora(minutos));
    }

    return horarios;
}

/**
 * Converte horário HH:MM para minutos desde meia-noite
 */
export function timeToMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
}

/**
 * Legado/Compatibilidade: Verifica se um horário está disponível
 */
export async function horarioDisponivelParaAgendamento(horario: string, dataISO?: string): Promise<boolean> {
    const lista = await gerarHorariosDisponiveis(dataISO);
    return lista.includes(horario);
}

export async function obterMensagemHorarioIndisponivel(horario: string, dataISO?: string): Promise<string> {
    const dataAlvo = dataISO ? new Date(`${dataISO}T12:00:00`) : new Date();
    const diaSemana = dataAlvo.getDay();
    const config = await carregarHorariosFuncionamento();
    const dataISOFormatada = dataAlvo.toLocaleDateString('sv-SE');

    if (diaSemana === 0) return 'Atendimento fechado aos Domingos';
    if (config.datasFechadas.includes(dataISOFormatada)) return 'Dia fechado (Feriado/Bloqueio)';

    return 'Horário fora do expediente ou de almoço';
}
