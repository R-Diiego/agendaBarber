import { supabase } from './services/supabase';

/**
 * Módulo de Autenticação
 * Responsável pelo login do administrador e alteração de senha.
 */

// Verifica se já existe uma sessão ativa
async function checarSessaoAtiva() {
    const { data } = await supabase.auth.getSession();
    if (data.session) {
        window.location.href = '/admin.html';
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    checarSessaoAtiva();

    const loginForm = document.getElementById('login-form') as HTMLFormElement;
    if (loginForm) {
        configurarLogin(loginForm);
    }

    // Configuração do Modal de Troca de Senha (se existir na página)
    const btnUpdate = document.getElementById('btn-update-password');
    btnUpdate?.addEventListener('click', async () => {
        const newPassword = (document.getElementById('new-password') as HTMLInputElement).value;

        if (newPassword.length < 6) {
            alert("A senha deve ter pelo menos 6 caracteres.");
            return;
        }

        const { error } = await supabase.auth.updateUser({ password: newPassword });

        if (error) {
            alert("Erro: " + error.message);
        } else {
            alert("Senha alterada com sucesso!");
            document.getElementById('modal-config')?.classList.add('hidden');
        }
    });
});

/**
 * Configura o listener do formulário de login
 */
async function configurarLogin(form: HTMLFormElement) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const emailInput = form.querySelector('input[type="email"]') as HTMLInputElement;
        const passwordInput = form.querySelector('input[type="password"]') as HTMLInputElement;
        const submitBtn = form.querySelector('button span') as HTMLElement;

        const email = emailInput.value;
        const password = passwordInput.value;

        try {
            if (submitBtn) submitBtn.innerText = "AUTENTICANDO...";

            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;

            if (data.session) {
                window.location.href = '/admin.html';
            }

        } catch (err: any) {
            alert("Erro ao entrar: " + (err.message || "Verifique suas credenciais"));
            if (submitBtn) submitBtn.innerText = "ENTRAR NO SISTEMA";
        }
    });
}
