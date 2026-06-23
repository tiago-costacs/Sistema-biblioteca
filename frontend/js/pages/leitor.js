import { api } from "../api.js";
import { byId, escapeHtml, formatDate } from "../utils.js";
import {
    badge,
    buttonClasses,
    card,
    cardHeader,
    quantityBadge,
    spinner,
    table,
    td,
} from "../ui/components.js";
import { iconBook, iconReturn } from "../ui/icons.js";
import { showToast } from "../ui/feedback.js";
import { appHeader } from "../ui/layout.js";

const state = {
    catalogo: [],
    emprestimos: [],
    loadingCatalogo: true,
    loadingEmprestimos: true,
};

let currentUser = null;

export function renderLeitorPage(root, usuario, onLogout) {
    currentUser = usuario;

    root.innerHTML = `
        <div class="app-shell">
            ${appHeader({
                title: "Área do Leitor",
                subtitle: `Bem-vindo, ${usuario.nome}!`,
                onLogout,
            })}
            <main class="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
                <div id="meusEmprestimosSection"></div>
                <div id="catalogoSection"></div>
            </main>
        </div>
    `;

    refreshLeitor();
}

async function refreshLeitor() {
    await Promise.all([carregarCatalogo(), carregarMeusEmprestimos()]);
}

async function carregarCatalogo() {
    state.loadingCatalogo = true;
    renderCatalogo();

    try {
        state.catalogo = await api.listarLivros();
    } catch (error) {
        showToast(error.message || "Erro ao carregar catálogo.", "error");
    } finally {
        state.loadingCatalogo = false;
        renderCatalogo();
    }
}

async function carregarMeusEmprestimos() {
    state.loadingEmprestimos = true;
    renderMeusEmprestimos();

    try {
        state.emprestimos = await api.listarEmprestimosDoLeitor(currentUser.id);
    } catch (error) {
        showToast(error.message || "Erro ao carregar empréstimos.", "error");
    } finally {
        state.loadingEmprestimos = false;
        renderMeusEmprestimos();
    }
}

function renderMeusEmprestimos() {
    const section = byId("meusEmprestimosSection");

    if (!section) {
        return;
    }

    const content = state.loadingEmprestimos
        ? spinner()
        : table({
            headers: meusEmprestimosHeaders(),
            rows: state.emprestimos.map(emprestimoRow),
            emptyIcon: "📘",
            emptyText: "Você não tem nenhum empréstimo ativo.",
        });

    section.innerHTML = card(
        cardHeader({
            title: "Meus empréstimos",
            subtitle: "Livros que você está com prazo de devolução",
        }) + content,
    );

    bindEmprestimoActions(section);
}

function meusEmprestimosHeaders() {
    return [
        { label: "Livro" },
        { label: "Devolução prevista" },
        { label: "Status", center: true },
        { label: "Ação", center: true },
    ];
}

function emprestimoRow(emp) {
    const devolvido = emp.status === "devolvido";
    const solicitada = Number(emp.devolucao_solicitada) === 1;
    const disabled = devolvido || solicitada ? "disabled" : "";
    const label = solicitada ? "Devolução solicitada" : "Solicitar devolução";

    return `
        <tr class="transition-colors hover:bg-slate-50/60">
            ${td(`<span class="font-medium text-gray-900">${escapeHtml(emp.titulo)}</span>`)}
            ${td(`<span class="text-gray-500">${formatDate(emp.data_devolucao_prevista)}</span>`)}
            ${td(badge(emp.status), true)}
            ${td(`
                <button
                    data-devolver="${emp.emprestimo_id}"
                    class="${buttonClasses("warning", "sm")}"
                    ${disabled}
                >
                    ${iconReturn(14)}
                    ${label}
                </button>
            `, true)}
        </tr>
    `;
}

function bindEmprestimoActions(section) {
    section.querySelectorAll("[data-devolver]").forEach((button) => {
        button.addEventListener("click", () => solicitarDevolucao(button.dataset.devolver));
    });
}

function renderCatalogo() {
    const section = byId("catalogoSection");

    if (!section) {
        return;
    }

    const content = state.loadingCatalogo
        ? spinner()
        : table({
            headers: catalogoHeaders(),
            rows: state.catalogo.map(livroRow),
            emptyIcon: "📚",
            emptyText: "Nenhum livro no acervo ainda.",
        });

    section.innerHTML = card(
        cardHeader({
            title: "Catálogo disponível",
            subtitle: "Explore o acervo e peça emprestado",
        }) + content,
    );

    bindCatalogoActions(section);
}

function catalogoHeaders() {
    return [
        { label: "ID" },
        { label: "Título" },
        { label: "Autor" },
        { label: "Publicação", center: true },
        { label: "Disponível", center: true },
        { label: "Ação", center: true },
    ];
}

function livroRow(livro) {
    const disabled = livro.quantidade_disponivel <= 0 ? "disabled" : "";

    return `
        <tr class="transition-colors hover:bg-slate-50/60">
            ${td(`<span class="font-mono text-xs text-gray-400">#${livro.id}</span>`)}
            ${td(`<span class="font-medium text-gray-900">${escapeHtml(livro.titulo)}</span>`)}
            ${td(escapeHtml(livro.autor))}
            ${td(`<span class="text-gray-500">${formatDate(livro.ano_publicacao)}</span>`, true)}
            ${td(quantityBadge(livro.quantidade_disponivel), true)}
            ${td(`
                <button
                    data-solicitar="${livro.id}"
                    class="${buttonClasses("primary", "sm")}"
                    ${disabled}
                >
                    ${iconBook(14)}
                    Pegar emprestado
                </button>
            `, true)}
        </tr>
    `;
}

function bindCatalogoActions(section) {
    section.querySelectorAll("[data-solicitar]").forEach((button) => {
        button.addEventListener("click", () => solicitarEmprestimo(button.dataset.solicitar));
    });
}

async function solicitarEmprestimo(livroId) {
    const dataPrevista = new Date();
    dataPrevista.setDate(dataPrevista.getDate() + 7);

    const payload = {
        livro_id: livroId,
        leitor_id: currentUser.id,
        data_devolucao_prevista: dataPrevista.toISOString().split("T")[0],
        perfil_usuario: currentUser.perfil,
    };

    try {
        await api.criarEmprestimo(payload);
        showToast("Empréstimo realizado! O livro foi adicionado à sua conta.", "success");
        await refreshLeitor();
    } catch (error) {
        showToast(error.message || "Erro ao solicitar.", "error");
    }
}

async function solicitarDevolucao(emprestimoId) {
    try {
        await api.solicitarDevolucao(emprestimoId, {
            perfil_usuario: currentUser.perfil,
        });
        showToast(
            "Devolução solicitada! Aguarde a aprovação do bibliotecário.",
            "success",
        );
        await carregarMeusEmprestimos();
    } catch (error) {
        showToast(error.message || "Erro ao solicitar devolução.", "error");
    }
}
