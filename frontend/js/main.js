import { getUsuarioLogado } from "./auth.js";
import { renderLoginPage } from "./pages/login.js";

const root = document.getElementById("app");

const usuario = getUsuarioLogado();

if (usuario) {
    redirecionarPorPerfil(usuario);
} else {
    renderLoginPage(root, redirecionarPorPerfil);
}

function redirecionarPorPerfil(user) {
    if (user.perfil === "bibliotecario") {
        window.location.href = "bibliotecario.html";
    } else {
        window.location.href = "leitor.html";
    }
}
