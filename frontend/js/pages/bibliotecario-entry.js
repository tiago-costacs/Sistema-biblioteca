import { getUsuarioLogado, removerUsuario } from "../auth.js";
import { renderBibliotecarioPage } from "./bibliotecario.js";

const root = document.getElementById("app");
const usuario = getUsuarioLogado();

if (!usuario) {
    window.location.replace("index.html");
} else if (usuario.perfil !== "bibliotecario") {
    window.location.replace("leitor.html");
} else {
    renderBibliotecarioPage(root, usuario, handleLogout);
}

function handleLogout() {
    removerUsuario();
    window.location.replace("index.html");
}
