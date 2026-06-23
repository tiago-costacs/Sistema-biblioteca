import { buttonClasses } from "./components.js";
import { escapeHtml } from "../utils.js";

let toastTimer = null;

export function showToast(message, type = "info") {
    const colors = {
        success: "bg-emerald-600",
        error: "bg-red-600",
        info: "bg-blue-600",
    };

    clearTimeout(toastTimer);
    removeToast();

    const toast = document.createElement("div");
    toast.id = "toast";
    toast.className = [
        "toast-enter fixed right-5 top-5 z-50 flex items-center gap-3",
        "rounded-xl px-5 py-3 text-sm font-medium text-white shadow-2xl",
        colors[type] || colors.info,
    ].join(" ");
    toast.innerHTML = `
        <span>${escapeHtml(message)}</span>
        <button class="ml-2 text-lg leading-none opacity-70 hover:opacity-100">
            &times;
        </button>
    `;

    toast.querySelector("button").addEventListener("click", removeToast);
    document.body.appendChild(toast);

    toastTimer = setTimeout(removeToast, 3500);
}

export function removeToast() {
    const current = document.getElementById("toast");

    if (current) {
        current.remove();
    }
}

export function showConfirm(message, onConfirm) {
    showModal({
        title: "Confirmação",
        content: `<p class="text-sm text-gray-600">${escapeHtml(message)}</p>`,
        footer: `
            <button data-close class="${buttonClasses("ghost", "md", "flex-1")}">
                Cancelar
            </button>
            <button data-confirm class="${buttonClasses("danger", "md", "flex-1")}">
                Confirmar
            </button>
        `,
        onReady(modal) {
            modal.querySelector("[data-confirm]").addEventListener("click", () => {
                closeModal();
                onConfirm();
            });
        },
    });
}

export function showModal({ title, content, footer = "", onReady }) {
    closeModal();

    const modal = document.createElement("div");
    modal.id = "modal-root";
    modal.className = [
        "fixed inset-0 z-40 flex items-center justify-center",
        "bg-black/50 p-4 backdrop-blur-sm",
    ].join(" ");
    modal.innerHTML = `
        <div class="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div class="flex items-center justify-between border-b border-gray-100 p-6">
                <h3 class="text-lg font-semibold text-gray-800">${escapeHtml(title)}</h3>
                <button data-close class="text-2xl leading-none text-gray-400 hover:text-gray-600">
                    &times;
                </button>
            </div>
            <div class="p-6">${content}</div>
            ${
                footer
                    ? `<div class="flex gap-3 border-t border-gray-100 p-6">${footer}</div>`
                    : ""
            }
        </div>
    `;

    modal.querySelectorAll("[data-close]").forEach((button) => {
        button.addEventListener("click", closeModal);
    });
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.body.appendChild(modal);

    if (onReady) {
        onReady(modal);
    }
}

export function closeModal() {
    const modal = document.getElementById("modal-root");

    if (modal) {
        modal.remove();
    }
}
