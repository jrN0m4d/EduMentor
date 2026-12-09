const express = require('express');
const router = express.Router();
const { getProgresoEstudiante, actualizarProgreso } = require('../controllers/progresoController');

router.get('/:estudiante_id', getProgresoEstudiante);
router.post('/actualizar', actualizarProgreso);

module.exports = router;