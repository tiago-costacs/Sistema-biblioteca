const express = require('express');
const router = express.Router();
const emprestimosController = require('../controllers/emprestimosController');
const { validarCriacao, validarAprovacaoDevolucao } = require('../validations/emprestimosValidation');
const { validarIdParam, validarPerfil } = require('../validations/commonValidation');

const validarId = validarIdParam();
const validarLeitorId = validarIdParam('leitor_id', 'ID do leitor invalido.');
const validarPerfilLeitor = validarPerfil('leitor', 'Acesso negado. Apenas leitores podem solicitar.');
const validarPerfilBibliotecario = validarPerfil('bibliotecario');

router.post('/', validarPerfilLeitor, validarCriacao, emprestimosController.criar);

router.get('/leitor/:leitor_id', validarLeitorId, emprestimosController.listarDoLeitor);

router.get('/', emprestimosController.listarTodos);

router.put('/:id/solicitar-devolucao', validarId, validarPerfilLeitor, emprestimosController.solicitarDevolucao);

router.put('/:id/devolucao', validarId, validarPerfilBibliotecario, validarAprovacaoDevolucao, emprestimosController.aprovarDevolucao);

router.delete('/:id', validarId, validarPerfilBibliotecario, emprestimosController.cancelar);

module.exports = router;
