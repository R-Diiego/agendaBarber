import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        minify: false, // Desativa minificação para facilitar debug
        target: 'esnext', // Evita transpilação pesada para browsers antigos
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                admin: resolve(__dirname, 'admin.html'),
                login: resolve(__dirname, 'login.html'),
            },
        },
    },
    esbuild: {
        target: 'esnext'
    }
});
