import { getUsuarioLogado, removerUsuario } from "../auth.js";
import { renderLeitorPage } from "./leitor.js";

const root = document.getElementById("app");
const usuario = getUsuarioLogado();

if (!usuario) {
    window.location.replace("index.html");
} else if (usuario.perfil !== "leitor") {
    window.location.replace("bibliotecario.html");
} else {
    renderLeitorPage(root, usuario, handleLogout);
}

function handleLogout() {
    removerUsuario();
    window.location.replace("index.html");
}
