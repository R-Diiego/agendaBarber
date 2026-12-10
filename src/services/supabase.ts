import { createClient } from '@supabase/supabase-js';

/**
 * Cliente Supabase - SINGLETON
 * 
 * Esta instância é compartilhada entre todas as páginas (admin.html, index.html, login.html)
 * para evitar múltiplas conexões desnecessárias ao banco de dados.
 * 
 * O Vite faz tree-shaking e garante que este módulo seja carregado apenas uma vez
 * por sessão do navegador, mantendo a conexão WebSocket do Realtime ativa.
 */

// O Vite exige o uso de import.meta.env para acessar o .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Falha ao carregar chaves do Supabase. Verifique seu arquivo .env");
}

// Singleton: instância única exportada para toda a aplicação
export const supabase = createClient(supabaseUrl, supabaseAnonKey);