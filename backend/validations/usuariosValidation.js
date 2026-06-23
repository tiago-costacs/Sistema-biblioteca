function validarRegistro(req, res, next) {
    const { nome, email, senha, perfil } = req.body;

    if (!nome || !email || !senha || !perfil) {
        return res.status(400).json({ erro: 'Nome, email, senha e perfil sao obrigatorios.' });
    }

    if (!['leitor', 'bibliotecario'].includes(perfil)) {
        return res.status(400).json({ erro: 'Perfil invalido.' });
    }

    next();
}

function validarLogin(req, res, next) {
    const { email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ erro: 'Email e senha sao obrigatorios.' });
    }

    next();
}

module.exports = {
    validarRegistro,
    validarLogin,
};
