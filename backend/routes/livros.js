const express = require('express');
const router = express.Router();
const livrosController = require('../controllers/livrosController');
const { validarLivro } = require('../validations/livrosValidation');
const { validarIdParam, validarPerfil } = require('../validations/commonValidation');

const validarId = validarIdParam();
const validarBibliotecario = validarPerfil('bibliotecario');

router.get('/', livrosController.listar);

router.get('/:id', validarId, livrosController.buscarPorId);

router.post('/', validarBibliotecario, validarLivro, livrosController.criar);

router.put('/:id', validarId, validarBibliotecario, validarLivro, livrosController.atualizar);

router.delete('/:id', validarId, validarBibliotecario, livrosController.remover);

module.exports = router;
