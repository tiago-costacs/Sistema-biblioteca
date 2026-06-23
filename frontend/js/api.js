import { API } from "./config.js";

async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.erro || "Erro ao processar a solicitação.");
    }

    return data;
}

export const api = {
    login(payload) {
        return request("/usuarios/login", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    registrar(payload) {
        return request("/usuarios/registro", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    listarLivros() {
        return request("/livros");
    },

    obterLivro(id) {
        return request(`/livros/${id}`);
    },

    criarLivro(payload) {
        return request("/livros", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    atualizarLivro(id, payload) {
        return request(`/livros/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    excluirLivro(id, payload) {
        return request(`/livros/${id}`, {
            method: "DELETE",
            body: JSON.stringify(payload),
        });
    },

    listarEmprestimos() {
        return request("/emprestimos");
    },

    listarEmprestimosDoLeitor(leitorId) {
        return request(`/emprestimos/leitor/${leitorId}`);
    },

    criarEmprestimo(payload) {
        return request("/emprestimos", {
            method: "POST",
            body: JSON.stringify(payload),
        });
    },

    aprovarDevolucao(id, payload) {
        return request(`/emprestimos/${id}/devolucao`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    solicitarDevolucao(id, payload) {
        return request(`/emprestimos/${id}/solicitar-devolucao`, {
            method: "PUT",
            body: JSON.stringify(payload),
        });
    },

    cancelarEmprestimo(id, payload) {
        return request(`/emprestimos/${id}`, {
            method: "DELETE",
            body: JSON.stringify(payload),
        });
    },
};
