function validarLivro(req, res, next) {
    const { titulo, autor, ano_publicacao, quantidade_disponivel } = req.body;

    if (!titulo || !autor || quantidade_disponivel === undefined) {
        return res.status(400).json({ erro: 'Titulo, autor e quantidade disponivel sao obrigatorios.' });
    }

    if (Number(quantidade_disponivel) < 0) {
        return res.status(400).json({ erro: 'Quantidade disponivel nao pode ser negativa.' });
    }

    if (ano_publicacao && Number.isNaN(Date.parse(ano_publicacao))) {
        return res.status(400).json({ erro: 'Data de publicacao invalida.' });
    }

    next();
}

module.exports = {
    validarLivro,
};
