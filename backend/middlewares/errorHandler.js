function errorHandler(error, req, res, next) {
    console.error(error);

    if (error.status && error.erro) {
        return res.status(error.status).json({ erro: error.erro });
    }

    return res.status(500).json({ erro: 'Erro interno no servidor.' });
}

module.exports = errorHandler;
