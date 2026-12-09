const express = require('express');
const router = express.Router();
const { getAsignaciones, crearAsignacion } = require('../controllers/asignacionesController');

router.get('/', getAsignaciones);
router.post('/', crearAsignacion);

module.exports = router;