const emprestimosService = require('../services/emprestimosService');

async function criar(req, res) {
    const resultado = await emprestimosService.criar(req.body);
    return res.status(201).json(resultado);
}

async function listarDoLeitor(req, res) {
    const emprestimos = await emprestimosService.listarDoLeitor(req.params.leitor_id);
    return res.json(emprestimos);
}

async function listarTodos(req, res) {
    const emprestimos = await emprestimosService.listarTodos();
    return res.json(emprestimos);
}

async function solicitarDevolucao(req, res) {
    const resultado = await emprestimosService.solicitarDevolucao(req.params.id);
    return res.json(resultado);
}

async function aprovarDevolucao(req, res) {
    const resultado = await emprestimosService.aprovarDevolucao(req.params.id, req.body.livro_id);
    return res.json(resultado);
}

async function cancelar(req, res) {
    const resultado = await emprestimosService.cancelar(req.params.id);
    return res.json(resultado);
}

module.exports = {
    criar,
    listarDoLeitor,
    listarTodos,
    solicitarDevolucao,
    aprovarDevolucao,
    cancelar,
};
