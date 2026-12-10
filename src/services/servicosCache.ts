import { supabase } from './supabase';
import { Service } from '../types/database';

// ==========================================
// CACHE DE SERVIÇOS - Evita queries repetidas
// ==========================================

interface CacheData {
    servicos: Service[] | null;
    timestamp: number;
    loading: Promise<Service[]> | null;
}

// Cache com TTL de 5 minutos (300000ms)
const CACHE_TTL = 5 * 60 * 1000;

const cache: CacheData = {
    servicos: null,
    timestamp: 0,
    loading: null
};

// Cache persistente (localStorage): permite mostrar os serviços na hora em
// visitas seguintes, enquanto a lista atualizada é buscada em segundo plano.
const STORAGE_KEY = 'servicosAtivosCache';
const STORAGE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 dias

/**
 * Lê os serviços salvos da última visita (ou null se não houver / estiver inválido)
 */
export function getServicosAtivosSalvos(): Service[] | null {
    try {
        const bruto = localStorage.getItem(STORAGE_KEY);
        if (!bruto) return null;
        const salvo = JSON.parse(bruto);
        if (!salvo || !Array.isArray(salvo.servicos) || typeof salvo.timestamp !== 'number') return null;
        if (Date.now() - salvo.timestamp > STORAGE_TTL) return null;
        return salvo.servicos as Service[];
    } catch {
        return null;
    }
}

function salvarServicosAtivos(servicos: Service[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ servicos, timestamp: Date.now() }));
    } catch {
        // localStorage indisponível (modo privado, cota cheia): ignora
    }
}

/**
 * Verifica se o cache ainda é válido
 */
function isCacheValid(): boolean {
    return cache.servicos !== null && (Date.now() - cache.timestamp) < CACHE_TTL;
}

/**
 * Busca serviços ativos do banco com cache
 * Evita múltiplas queries simultâneas usando promise de loading
 */
export async function getServicosAtivos(): Promise<Service[]> {
    // Se cache válido, retorna direto
    if (isCacheValid()) {
        return cache.servicos!;
    }

    // Se já tem uma query em andamento, aguarda ela
    if (cache.loading) {
        return cache.loading;
    }

    // Inicia nova query
    cache.loading = fetchServicos(true);
    
    try {
        const servicos = await cache.loading;
        cache.servicos = servicos;
        cache.timestamp = Date.now();
        salvarServicosAtivos(servicos);
        return servicos;
    } finally {
        cache.loading = null;
    }
}

/**
 * Busca TODOS os serviços (para admin)
 * Não usa cache pois admin precisa ver inativos também
 */
export async function getTodosServicos(): Promise<Service[]> {
    return fetchServicos(false);
}

/**
 * Função interna que faz a query real
 */
async function fetchServicos(apenasAtivos: boolean): Promise<Service[]> {
    let query = supabase
        .from('servicos')
        .select('*')
        .order('nome', { ascending: true });

    if (apenasAtivos) {
        query = query.eq('ativo', true);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Erro ao buscar serviços:', error);
        throw error;
    }

    return data || [];
}

/**
 * Invalida o cache (chamar após criar/editar/deletar serviço)
 */
export function invalidarCacheServicos(): void {
    cache.servicos = null;
    cache.timestamp = 0;
    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch {
        // ignora
    }
}

/**
 * Busca um serviço específico por ID (usa cache se disponível)
 */
export async function getServicoPorId(id: string): Promise<Service | null> {
    // Tenta usar cache primeiro
    if (isCacheValid()) {
        const encontrado = cache.servicos!.find(s => s.id === id);
        if (encontrado) return encontrado;
    }

    // Se não encontrou no cache, busca direto
    const { data, error } = await supabase
        .from('servicos')
        .select('*')
        .eq('id', id)
        .single();

    if (error) {
        console.error('Erro ao buscar serviço:', error);
        return null;
    }

    return data;
}
