function validarCriacao(req, res, next) {
    const { livro_id, leitor_id, data_devolucao_prevista } = req.body;

    if (!livro_id || !leitor_id || !data_devolucao_prevista) {
        return res.status(400).json({ erro: 'Livro, leitor e data de devolucao prevista sao obrigatorios.' });
    }

    next();
}

function validarAprovacaoDevolucao(req, res, next) {
    if (!req.body.livro_id) {
        return res.status(400).json({ erro: 'ID do livro e obrigatorio.' });
    }

    next();
}

module.exports = {
    validarCriacao,
    validarAprovacaoDevolucao,
};
