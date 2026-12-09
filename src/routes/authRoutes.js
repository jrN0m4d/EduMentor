const express = require('express');
const router = express.Router();
const { login, googleLogin, obtenerUsuarios, registrarUsuarioAdmin } = require('../controllers/authController');

router.post('/login', login);
router.post('/google', googleLogin);
router.get('/usuarios', obtenerUsuarios);
router.post('/registro', registrarUsuarioAdmin); // <--- Endpoint necesario para el botón de registrar usuario

module.exports = router;