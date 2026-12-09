const express = require('express');
const router = express.Router();
const {
    crearSolicitud,
    obtenerSolicitudesPorEstudiante,
    obtenerTodasSolicitudes,
    revisarSolicitud
} = require('../controllers/solicitudesController');

// Rutas para solicitudes de cursos externos
router.post('/', crearSolicitud);                          // Estudiante crea solicitud
router.get('/usuario/:usuario_id', obtenerSolicitudesPorEstudiante); // Ver solicitudes propias
router.get('/admin/todas', obtenerTodasSolicitudes);       // Admin ve todas las solicitudes
router.patch('/:id/revisar', revisarSolicitud);            // Admin aprueba o rechaza

module.exports = router;