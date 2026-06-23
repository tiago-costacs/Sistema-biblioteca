import { api } from "../api.js";
import { byId, escapeHtml, formatDate, formatDateInput, getFormData } from "../utils.js";
import {
    badge,
    buttonClasses,
    card,
    cardHeader,
    inputField,
    quantityBadge,
    spinner,
    table,
    td,
} from "../ui/components.js";
import {
    iconCheck,
    iconEdit,
    iconPlus,
    iconTrash,
} from "../ui/icons.js";
import { closeModal, showConfirm, showModal, showToast } from "../ui/feedback.js";
import { appHeader } from "../ui/layout.js";

const state = {
    livros: [],
    emprestimos: [],
    loadingLivros: true,
    loadingEmprestimos: true,
};

let currentUser = null;
let rootElement = null;

export function renderBibliotecarioPage(root, usuario, onLogout) {
    currentUser = usuario;
    rootElement = root;

    root.innerHTML = `
        <div class="app-shell">
            ${appHeader({
                title: "Painel do Bibliotecário",
                subtitle: `Olá, ${usuario.nome}`,
                onLogout,
            })}
            <main class="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
                <div class="grid grid-cols-1 gap-8 xl:grid-cols-3">
                    <div class="xl:col-span-1">${novoLivroCard()}</div>
                    <div id="catalogoSection" class="xl:col-span-2"></div>
                </div>
                <div id="emprestimosSection"></div>
            </main>
        </div>
    `;

    bindNovoLivro();
    refreshBibliotecario();
}

async function refreshBibliotecario() {
    await Promise.all([carregarLivros(), carregarEmprestimos()]);
}

function novoLivroCard() {
    const form = `
        <form id="formNovoLivro" class="space-y-4 p-6">
            ${inputField({
                label: "Título *",
                id: "titulo",
                name: "titulo",
                placeholder: "Ex: Dom Casmurro",
                required: true,
            })}
            ${inputField({
                label: "Autor *",
                id: "autor",
                name: "autor",
                placeholder: "Ex: Machado de Assis",
                required: true,
            })}
            <div class="grid grid-cols-2 gap-3">
                ${inputField({
                    label: "Data de publicacao",
                    id: "ano",
                    name: "ano_publicacao",
                    type: "date",
                })}
                ${inputField({
                    label: "Quantidade *",
                    id: "quantidade",
                    name: "quantidade_disponivel",
                    type: "number",
                    min: "1",
                    placeholder: "1",
                    required: true,
                })}
            </div>
            <button class="${buttonClasses("primary", "lg", "w-full")}" type="submit">
                ${iconPlus(18)}
                Adicionar ao acervo
            </button>
        </form>
    `;

    return card(
        cardHeader({
            title: "Novo livro",
                subtitle: "Adicione um título ao acervo",
            action: iconPlus(18),
        }) + form,
    );
}

function bindNovoLivro() {
    byId("formNovoLivro").addEventListener("submit", async (event) => {
        event.preventDefault();
        await salvarNovoLivro(event.currentTarget);
    });
}

async function salvarNovoLivro(form) {
    const button = form.querySelector("button[type='submit']");
    const payload = {
        ...getFormData(form),
        perfil_usuario: currentUser.perfil,
    };

    button.disabled = true;

    try {
        await api.criarLivro(payload);
        showToast("Livro adicionado ao acervo!", "success");
        form.reset();
        await carregarLivros();
    } catch (error) {
        showToast(error.message || "Erro ao cadastrar.", "error");
    } finally {
        button.disabled = false;
    }
}

async function carregarLivros() {
    state.loadingLivros = true;
    renderCatalogo();

    try {
        state.livros = await api.listarLivros();
    } catch (error) {
        showToast(error.message || "Erro ao carregar livros.", "error");
    } finally {
        state.loadingLivros = false;
        renderCatalogo();
    }
}

function renderCatalogo() {
    const section = byId("catalogoSection");

    if (!section) {
        return;
    }

    const content = state.loadingLivros
        ? spinner()
        : table({
            headers: catalogoHeaders(),
            rows: state.livros.map(livroRow),
                emptyIcon: "📚",
            emptyText: "Nenhum livro cadastrado ainda.",
        });

    section.innerHTML = card(
        cardHeader({
            title: "Catálogo de livros",
            subtitle: `${state.livros.length} título(s) cadastrado(s)`,
        }) + content,
    );

    bindCatalogoActions(section);
}

function catalogoHeaders() {
    return [
        { label: "ID" },
        { label: "Título" },
        { label: "Autor" },
        { label: "Publicação" },
        { label: "Qtd", center: true },
        { label: "Ações", center: true },
    ];
}

function livroRow(livro) {
    return `
        <tr class="transition-colors hover:bg-slate-50/60">
            ${td(`<span class="font-mono text-xs text-gray-400">#${livro.id}</span>`)}
            ${td(`<span class="font-medium text-gray-900">${escapeHtml(livro.titulo)}</span>`)}
            ${td(escapeHtml(livro.autor))}
            ${td(`<span class="text-gray-500">${formatDate(livro.ano_publicacao)}</span>`)}
            ${td(quantityBadge(livro.quantidade_disponivel), true)}
            ${td(livroActions(livro), true)}
        </tr>
    `;
}

function livroActions(livro) {
    return `
        <div class="flex items-center justify-center gap-1.5">
            <button
                data-edit-livro="${livro.id}"
                class="${buttonClasses("warning", "sm")}"
                title="Editar livro"
            >
                ${iconEdit(14)}
            </button>
            <button
                data-delete-livro="${livro.id}"
                class="${buttonClasses("danger", "sm")}"
                title="Excluir livro"
            >
                ${iconTrash(14)}
            </button>
        </div>
    `;
}

function bindCatalogoActions(section) {
    section.querySelectorAll("[data-edit-livro]").forEach((button) => {
        button.addEventListener("click", () => {
            const livro = findLivro(button.dataset.editLivro);
            abrirModalEdicao(livro);
        });
    });

    section.querySelectorAll("[data-delete-livro]").forEach((button) => {
        button.addEventListener("click", () => confirmarExclusao(button.dataset.deleteLivro));
    });
}

function findLivro(id) {
    return state.livros.find((livro) => String(livro.id) === String(id));
}

function confirmarExclusao(id) {
    showConfirm("Remover este livro do catálogo?", async () => {
        try {
            await api.excluirLivro(id, { perfil_usuario: currentUser.perfil });
            showToast("Livro removido.", "success");
            await carregarLivros();
        } catch (error) {
            showToast(error.message || "Erro ao remover.", "error");
        }
    });
}

function abrirModalEdicao(livro) {
    showModal({
        title: "Editar livro",
        content: formEdicao(livro),
        footer: `
            <button data-close class="${buttonClasses("ghost", "md", "flex-1")}">
                Cancelar
            </button>
            <button id="salvarEdicao" class="${buttonClasses("primary", "md", "flex-1")}">
                Salvar alterações
            </button>
        `,
        onReady(modal) {
            modal.querySelector("#salvarEdicao").addEventListener("click", async () => {
                await salvarEdicao(modal.querySelector("#formEdicaoLivro"), livro.id);
            });
        },
    });
}

function formEdicao(livro) {
    return `
        <form id="formEdicaoLivro" class="space-y-3">
            ${inputField({
                label: "Título *",
                id: "editTitulo",
                name: "titulo",
                value: livro.titulo,
                required: true,
            })}
            ${inputField({
                label: "Autor *",
                id: "editAutor",
                name: "autor",
                value: livro.autor,
                required: true,
            })}
            ${inputField({
                label: "Data de publicacao",
                id: "editAno",
                name: "ano_publicacao",
                type: "date",
                value: formatDateInput(livro.ano_publicacao),
            })}
            ${inputField({
                label: "Quantidade *",
                id: "editQuantidade",
                name: "quantidade_disponivel",
                type: "number",
                min: "0",
                value: livro.quantidade_disponivel,
                required: true,
            })}
        </form>
    `;
}

async function salvarEdicao(form, id) {
    const payload = {
        ...getFormData(form),
        perfil_usuario: currentUser.perfil,
    };

        if (!payload.titulo || !payload.autor || payload.quantidade_disponivel === "") {
        showToast("Preencha todos os campos obrigatórios.", "error");
        return;
    }

    try {
        await api.atualizarLivro(id, payload);
        showToast("Livro atualizado!", "success");
        closeModal();
        await carregarLivros();
    } catch (error) {
        showToast(error.message || "Erro ao atualizar.", "error");
    }
}

async function carregarEmprestimos() {
    state.loadingEmprestimos = true;
    renderEmprestimos();

    try {
        state.emprestimos = await api.listarEmprestimos();
    } catch (error) {
        showToast(error.message || "Erro ao carregar empréstimos.", "error");
    } finally {
        state.loadingEmprestimos = false;
        renderEmprestimos();
    }
}

function renderEmprestimos() {
    const section = byId("emprestimosSection");

    if (!section) {
        return;
    }

    const content = state.loadingEmprestimos
        ? spinner()
        : table({
            headers: emprestimosHeaders(),
            rows: state.emprestimos.map(emprestimoRow),
            emptyIcon: "✔",
            emptyText: "Nenhum empréstimo registrado.",
        });

    section.innerHTML = card(
        cardHeader({
            title: "Empréstimos pendentes",
            subtitle: "Aprovação de devoluções",
        }) + content,
    );

    bindEmprestimosActions(section);
}

function emprestimosHeaders() {
    return [
        { label: "Leitor" },
        { label: "Livro" },
        { label: "Empréstimo" },
        { label: "Devolução prevista" },
        { label: "Status", center: true },
        { label: "Ação", center: true },
    ];
}

function emprestimoRow(emp) {
    const devolvido = emp.status === "devolvido";
    const disabled = devolvido ? "disabled" : "";
    const solicitada = Number(emp.devolucao_solicitada) === 1 && !devolvido;

    const statusCell = `
        ${badge(emp.status)}
        ${
            solicitada
                ? `<span class="mt-1 block text-xs font-semibold text-amber-600">
                               Devolução solicitada
                           </span>`
                : ""
        }
    `;

    return `
        <tr class="transition-colors hover:bg-slate-50/60">
            ${td(`<span class="font-medium">${escapeHtml(emp.leitor)}</span>`)}
            ${td(escapeHtml(emp.livro))}
            ${td(`<span class="text-gray-500">${formatDate(emp.data_emprestimo)}</span>`)}
            ${td(`<span class="text-gray-500">${formatDate(emp.data_devolucao_prevista)}</span>`)}
            ${td(statusCell, true)}
            ${td(`
                <div class="flex items-center justify-center gap-1.5">
                    <button
                        data-aprovar="${emp.emprestimo_id}"
                        data-livro="${emp.livro_id}"
                        class="${buttonClasses("success", "sm")}"
                        ${disabled}
                    >
                        ${iconCheck(14)}
                        Aprovar
                    </button>
                    <button
                        data-cancelar="${emp.emprestimo_id}"
                        class="${buttonClasses("danger", "sm")}"
                        title="Cancelar empréstimo"
                    >
                        ${iconTrash(14)}
                    </button>
                </div>
            `, true)}
        </tr>
    `;
}

function bindEmprestimosActions(section) {
    section.querySelectorAll("[data-aprovar]").forEach((button) => {
        button.addEventListener("click", () => {
            confirmarDevolucao(button.dataset.aprovar, button.dataset.livro);
        });
    });

    section.querySelectorAll("[data-cancelar]").forEach((button) => {
        button.addEventListener("click", () => {
            confirmarCancelamento(button.dataset.cancelar);
        });
    });
}

function confirmarCancelamento(emprestimoId) {
    showConfirm("Cancelar este empréstimo? Esta ação não pode ser desfeita.", async () => {
        try {
            await api.cancelarEmprestimo(emprestimoId, {
                perfil_usuario: currentUser.perfil,
            });
            showToast("Empréstimo cancelado.", "success");
            await refreshBibliotecario();
        } catch (error) {
            showToast(error.message || "Erro ao cancelar.", "error");
        }
    });
}

function confirmarDevolucao(emprestimoId, livroId) {
    showConfirm("Confirmar devolução? O estoque será atualizado.", async () => {
        try {
            await api.aprovarDevolucao(emprestimoId, {
                livro_id: livroId,
                perfil_usuario: currentUser.perfil,
            });
            showToast("Devolução registrada!", "success");
            await refreshBibliotecario();
        } catch (error) {
            showToast(error.message || "Erro ao registrar.", "error");
        }
    });
}
