const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { validarRegistro, validarLogin } = require('../validations/usuariosValidation');

router.post('/registro', validarRegistro, usuariosController.registrar);

router.post('/login', validarLogin, usuariosController.login);

module.exports = router;
