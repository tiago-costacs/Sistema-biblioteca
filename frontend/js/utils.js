export function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

export function formatDate(value) {
    if (!value) {
        return "-";
    }

    return new Date(value).toLocaleDateString("pt-BR");
}

export function formatDateInput(value) {
    if (!value) {
        return "";
    }

    return String(value).split("T")[0];
}

export function byId(id) {
    return document.getElementById(id);
}

export function getFormData(form) {
    return Object.fromEntries(new FormData(form).entries());
}
