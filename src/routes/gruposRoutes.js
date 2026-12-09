const express = require('express');
const router = express.Router();
const { obtenerEstudiantesPorGrupos } = require('../controllers/gruposController');

// Endpoint: GET /api/grupos/estudiantes
router.get('/estudiantes', obtenerEstudiantesPorGrupos);

module.exports = router;