function validarIdParam(paramName = 'id', mensagem = 'ID invalido.') {
    return (req, res, next) => {
        const id = Number(req.params[paramName]);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ erro: mensagem });
        }

        next();
    };
}

function validarPerfil(perfil, mensagem = 'Acesso negado.') {
    return (req, res, next) => {
        if (req.body.perfil_usuario !== perfil) {
            return res.status(403).json({ erro: mensagem });
        }

        next();
    };
}

module.exports = {
    validarIdParam,
    validarPerfil,
};
