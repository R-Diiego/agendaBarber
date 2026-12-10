import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        minify: 'esbuild', // Minificação rápida para produção
        target: 'es2019', // Compatível com celulares antigos (iOS 13+, Android Chrome 73+)
        cssMinify: true, // Minifica CSS
        sourcemap: false, // Desativa sourcemaps em produção
        // Chunks menores para melhor cache
        chunkSizeWarningLimit: 500,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                admin: resolve(__dirname, 'admin.html'),
                login: resolve(__dirname, 'login.html'),
            },
            output: {
                // Melhora cache com nomes baseados em hash
                chunkFileNames: 'assets/js/[name]-[hash].js',
                entryFileNames: 'assets/js/[name]-[hash].js',
                assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
                // Separa dependências em chunks próprios para melhor cache
                manualChunks(id) {
                    // Cliente leve de consultas (usado na página pública de agendamento)
                    if (id.includes('node_modules/@supabase/postgrest-js')) return 'vendor-postgrest';
                    // SDK completo do Supabase (login, realtime etc.), usado só pelo admin
                    if (id.includes('node_modules/@supabase/')) return 'vendor-supabase';
                }
            }
        },
    },
    esbuild: {
        target: 'es2019',
        // ✅ Remove console.log e debugger em produção
        drop: ['console', 'debugger'],
        // Minificação adicional de identificadores
        minifyIdentifiers: true,
        minifySyntax: true,
        minifyWhitespace: true,
    },
    // Otimizações de produção
    define: {
        'process.env.NODE_ENV': JSON.stringify('production')
    }
});
