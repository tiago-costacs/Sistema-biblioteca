import { api } from "../api.js";
import { salvarUsuario } from "../auth.js";
import { getFormData } from "../utils.js";
import { buttonClasses, card, inputField, selectField } from "../ui/components.js";
import { iconBook } from "../ui/icons.js";
import { showToast } from "../ui/feedback.js";

export function renderLoginPage(root, onLogin) {
    root.innerHTML = `
        <main class="flex min-h-screen flex-col items-center justify-center
            bg-gradient-to-br from-slate-50 to-blue-50 p-4">
            <div class="mb-8 text-center">
                <div class="mb-4 inline-flex h-14 w-14 items-center justify-center
                    rounded-2xl bg-blue-600 text-white shadow-lg">
                    ${iconBook(28)}
                </div>
                <h1 class="text-3xl font-bold text-gray-900">Biblioteca</h1>
                <p class="mt-1 text-sm text-gray-500">
                    Sistema de gestao de acervo e emprestimos
                </p>
            </div>

            ${card(loginCard(), "w-full max-w-md")}
        </main>
    `;

    bindLoginEvents(root, onLogin);
}

function loginCard() {
    return `
        <div class="flex border-b border-gray-100">
            <button data-tab="login" class="${tabClasses(true)}">Entrar</button>
            <button data-tab="registro" class="${tabClasses(false)}">Criar conta</button>
        </div>
        <div id="authPanel" class="p-6">${loginForm()}</div>
    `;
}

function tabClasses(active) {
    const state = active
        ? "border-b-2 border-blue-600 text-blue-600 -mb-px"
        : "text-gray-500 hover:text-gray-700";

    return `flex-1 py-3.5 text-sm font-semibold transition-all ${state}`;
}

function loginForm() {
    return `
        <form id="loginForm" class="space-y-4">
            ${inputField({
                label: "Email",
                id: "loginEmail",
                name: "email",
                type: "email",
                placeholder: "seu@email.com",
                required: true,
            })}
            ${inputField({
                label: "Senha",
                id: "loginSenha",
                name: "senha",
                type: "password",
                placeholder: "********",
                required: true,
            })}
            <button class="${buttonClasses("primary", "lg", "w-full")}" type="submit">
                Entrar
            </button>
        </form>
    `;
}

function registroForm() {
    return `
        <form id="registroForm" class="space-y-4">
            ${inputField({
                label: "Nome completo",
                id: "regNome",
                name: "nome",
                placeholder: "Joao da Silva",
                required: true,
            })}
            ${inputField({
                label: "Email",
                id: "regEmail",
                name: "email",
                type: "email",
                placeholder: "seu@email.com",
                required: true,
            })}
            ${inputField({
                label: "Senha",
                id: "regSenha",
                name: "senha",
                type: "password",
                placeholder: "********",
                required: true,
            })}
            ${selectField({
                label: "Perfil",
                id: "regPerfil",
                name: "perfil",
                value: "leitor",
                options: [
                    { value: "leitor", label: "Leitor" },
                    { value: "bibliotecario", label: "Bibliotecario" },
                ],
            })}
            <button class="${buttonClasses("primary", "lg", "w-full")}" type="submit">
                Criar conta
            </button>
        </form>
    `;
}

function bindLoginEvents(root, onLogin) {
    const authPanel = root.querySelector("#authPanel");
    const tabs = root.querySelectorAll("[data-tab]");

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            const isLogin = tab.dataset.tab === "login";

            tabs[0].className = tabClasses(isLogin);
            tabs[1].className = tabClasses(!isLogin);
            authPanel.innerHTML = isLogin ? loginForm() : registroForm();
            bindAuthForms(root, onLogin);
        });
    });

    bindAuthForms(root, onLogin);
}

function bindAuthForms(root, onLogin) {
    root.querySelector("#loginForm")?.addEventListener("submit", async (event) => {
        event.preventDefault();
        await handleLogin(event.currentTarget, onLogin);
    });

    root.querySelector("#registroForm")?.addEventListener("submit", async (event) => {
        event.preventDefault();
        await handleRegistro(event.currentTarget, onLogin);
    });
}

async function handleLogin(form, onLogin) {
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "Entrando...";

    try {
        const data = await api.login(getFormData(form));
        salvarUsuario(data.usuario);
        onLogin(data.usuario);
    } catch (error) {
        showToast(error.message || "Credenciais invalidas.", "error");
    } finally {
        button.disabled = false;
        button.textContent = "Entrar";
    }
}

async function handleRegistro(form, onLogin) {
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "Criando...";

    try {
        const formData = getFormData(form);
        const data = await api.registrar(formData);
        const usuario = data.usuario || (await api.login({
            email: formData.email,
            senha: formData.senha,
        })).usuario;

        salvarUsuario(usuario);
        onLogin(usuario);
    } catch (error) {
        showToast(error.message || "Erro ao registrar.", "error");
    } finally {
        button.disabled = false;
        button.textContent = "Criar conta";
    }
}
