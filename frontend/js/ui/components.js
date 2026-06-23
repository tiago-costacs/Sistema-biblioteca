import { escapeHtml } from "../utils.js";

const buttonVariants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-sm",
    warning: "bg-amber-500 hover:bg-amber-600 text-white shadow-sm",
    ghost: "bg-gray-100 hover:bg-gray-200 text-gray-700",
    outline: "border border-gray-200 hover:bg-gray-50 text-gray-700",
};

const buttonSizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
};

export function buttonClasses(variant = "primary", size = "md", extra = "") {
    return [
        "inline-flex items-center justify-center gap-2 rounded-xl",
        "font-semibold transition-all focus:outline-none focus:ring-2",
        "focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50",
        buttonVariants[variant],
        buttonSizes[size],
        extra,
    ].join(" ");
}

export function inputField({
    label,
    id,
    name,
    type = "text",
    value = "",
    placeholder = "",
    required = false,
    min = "",
}) {
    const requiredAttr = required ? "required" : "";
    const minAttr = min !== "" ? `min="${escapeHtml(min)}"` : "";

    return `
        <div>
            ${label ? labelTag(label, id) : ""}
            <input
                id="${escapeHtml(id)}"
                name="${escapeHtml(name || id)}"
                type="${escapeHtml(type)}"
                value="${escapeHtml(value)}"
                placeholder="${escapeHtml(placeholder)}"
                ${requiredAttr}
                ${minAttr}
                class="${inputClasses()}"
            >
        </div>
    `;
}

export function selectField({ label, id, name, value, options }) {
    return `
        <div>
            ${labelTag(label, id)}
            <select
                id="${escapeHtml(id)}"
                name="${escapeHtml(name || id)}"
                class="${inputClasses()} bg-white"
            >
                ${options.map((option) => optionTemplate(option, value)).join("")}
            </select>
        </div>
    `;
}

function optionTemplate(option, value) {
    const selected = option.value === value ? "selected" : "";

    return `
        <option value="${escapeHtml(option.value)}" ${selected}>
            ${escapeHtml(option.label)}
        </option>
    `;
}

function labelTag(label, id) {
    return `
        <label for="${escapeHtml(id)}" class="block text-sm font-medium text-gray-700 mb-1">
            ${escapeHtml(label)}
        </label>
    `;
}

function inputClasses() {
    return [
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5",
        "text-sm outline-none transition-all focus:border-transparent",
        "focus:bg-white focus:ring-2 focus:ring-blue-500",
    ].join(" ");
}

export function card(content, className = "") {
    return `
        <section
            class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm ${className}"
        >
            ${content}
        </section>
    `;
}

export function cardHeader({ title, subtitle = "", action = "" }) {
    return `
        <div class="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 px-6 py-4">
            <div>
                <h3 class="font-semibold text-gray-800">${escapeHtml(title)}</h3>
                ${
                    subtitle
                        ? `<p class="mt-0.5 text-xs text-gray-500">${escapeHtml(subtitle)}</p>`
                        : ""
                }
            </div>
            ${action}
        </div>
    `;
}

export function table({ headers, rows, emptyIcon, emptyText }) {
    const body = rows.length > 0 ? rows.join("") : emptyState(emptyIcon, emptyText);

    return `
        <div class="overflow-x-auto">
            <table class="min-w-full text-sm">
                <thead>
                    <tr class="border-b border-gray-100">
                        ${headers.map(headerCell).join("")}
                    </tr>
                </thead>
                <tbody class="divide-y divide-gray-50">${body}</tbody>
            </table>
        </div>
    `;
}

function headerCell(header) {
    const align = header.center ? "text-center" : "text-left";

    return `
        <th class="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 ${align}">
            ${escapeHtml(header.label)}
        </th>
    `;
}

export function td(content, center = false) {
    const align = center ? "text-center" : "";

    return `<td class="px-5 py-3.5 text-gray-700 ${align}">${content}</td>`;
}

export function emptyState(icon, text) {
    return `
        <tr>
            <td colspan="99">
                <div class="flex flex-col items-center justify-center py-12 text-gray-400">
                    <span class="mb-2 text-4xl">${escapeHtml(icon)}</span>
                    <p class="text-sm">${escapeHtml(text)}</p>
                </div>
            </td>
        </tr>
    `;
}

export function spinner() {
    return `
        <div class="flex justify-center py-8">
            <div class="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600"></div>
        </div>
    `;
}

export function badge(status) {
    const map = {
        ativo: ["Ativo", "bg-blue-100 text-blue-700"],
        devolvido: ["Devolvido", "bg-emerald-100 text-emerald-700"],
        atrasado: ["Atrasado", "bg-red-100 text-red-700"],
    };
    const [label, classes] = map[String(status).toLowerCase()] || [
        status || "-",
        "bg-gray-100 text-gray-600",
    ];

    return `
        <span class="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${classes}">
            ${escapeHtml(label)}
        </span>
    `;
}

export function quantityBadge(quantity) {
    const color = Number(quantity) > 0
        ? "bg-emerald-100 text-emerald-700"
        : "bg-red-100 text-red-600";

    return `
        <span class="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold ${color}">
            ${escapeHtml(quantity)}
        </span>
    `;
}
