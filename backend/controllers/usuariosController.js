const usuariosService = require('../services/usuariosService');

async function registrar(req, res) {
    const resultado = await usuariosService.registrar(req.body);
    return res.status(201).json(resultado);
}

async function login(req, res) {
    const resultado = await usuariosService.login(req.body);
    return res.json(resultado);
}

module.exports = {
    registrar,
    login,
};
