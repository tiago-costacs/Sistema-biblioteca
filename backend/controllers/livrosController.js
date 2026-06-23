const livrosService = require('../services/livrosService');

async function listar(req, res) {
    const livros = await livrosService.listar();
    return res.json(livros);
}

async function buscarPorId(req, res) {
    const livro = await livrosService.buscarPorId(req.params.id);
    return res.json(livro);
}

async function criar(req, res) {
    const resultado = await livrosService.criar(req.body);
    return res.status(201).json(resultado);
}

async function atualizar(req, res) {
    const resultado = await livrosService.atualizar(req.params.id, req.body);
    return res.json(resultado);
}

async function remover(req, res) {
    const resultado = await livrosService.remover(req.params.id);
    return res.json(resultado);
}

module.exports = {
    listar,
    buscarPorId,
    criar,
    atualizar,
    remover,
};
