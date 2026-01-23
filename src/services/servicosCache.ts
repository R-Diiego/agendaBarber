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
