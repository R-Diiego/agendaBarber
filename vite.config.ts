import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        minify: 'esbuild', // Minificação rápida para produção
        target: 'esnext', // Suporta top-level await
        cssMinify: true, // Minifica CSS
        sourcemap: false, // Desativa sourcemaps em produção
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                admin: resolve(__dirname, 'admin.html'),
                login: resolve(__dirname, 'login.html'),
            },
            output: {
                // Melhora cache com nomes baseados em hash
                chunkFileNames: 'assets/[name]-[hash].js',
                entryFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash].[ext]',
                // Separa o Supabase em chunk próprio (maior dependência)
                manualChunks: {
                    supabase: ['@supabase/supabase-js']
                }
            }
        },
    },
    esbuild: {
        target: 'esnext',
        drop: ['console', 'debugger'] // Remove console.log em produção
    }
});
