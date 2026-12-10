import { PostgrestClient } from '@supabase/postgrest-js';

/**
 * Cliente LEVE do banco (somente consultas REST, sem login/realtime/storage).
 *
 * Usado na página pública de agendamento (index.html), que só precisa ler
 * serviços/horários e inserir agendamentos como visitante (chave anon).
 * É bem menor que o @supabase/supabase-js completo, o que acelera o
 * carregamento no celular.
 *
 * Funções do admin que precisam de usuário logado continuam usando
 * o cliente completo de './supabase'.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Falha ao carregar chaves do Supabase. Verifique seu arquivo .env");
}

export const supabasePublico = new PostgrestClient(`${supabaseUrl}/rest/v1`, {
    headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
    },
});
