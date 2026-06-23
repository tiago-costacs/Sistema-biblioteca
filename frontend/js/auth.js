import { STORAGE_KEYS } from "./config.js";

export function getUsuarioLogado() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.usuario);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function salvarUsuario(usuario) {
    localStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(usuario));
}

export function removerUsuario() {
    localStorage.removeItem(STORAGE_KEYS.usuario);
}
