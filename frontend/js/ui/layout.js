import { iconBook, iconLogout } from "./icons.js";
import { buttonClasses } from "./components.js";
import { escapeHtml } from "../utils.js";

export function appHeader({ title, subtitle, onLogout }) {
    setTimeout(() => {
        document.getElementById("logoutButton")?.addEventListener("click", onLogout);
    });

    return `
        <header class="sticky top-0 z-30 border-b border-gray-100 bg-white shadow-sm">
            <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
                <div class="flex items-center gap-3">
                    <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
                        ${iconBook(18)}
                    </div>
                    <div>
                        <h1 class="font-bold leading-tight text-gray-900">
                            ${escapeHtml(title)}
                        </h1>
                        <p class="text-xs text-gray-500">${escapeHtml(subtitle)}</p>
                    </div>
                </div>
                <button id="logoutButton" class="${buttonClasses("ghost", "sm")}">
                    ${iconLogout(16)}
                    Sair
                </button>
            </div>
        </header>
    `;
}
