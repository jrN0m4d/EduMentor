const pool = require('../config/db');

// 1. Crear una nueva solicitud de curso externo (Rol: Estudiante)
const crearSolicitud = async (req, res) => {
    try {
        const { usuario_id, nombre_curso, proveedor, url_curso, horas_estimadas, justificacion, evidencia_url } = req.body;

        const query = `
            INSERT INTO solicitudes_cursos_externos 
            (usuario_id, nombre_curso, proveedor, url_curso, horas_estimadas, justificacion, evidencia_url, estado)
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'pendiente')
            RETURNING *;
        `;

        const values = [usuario_id, nombre_curso, proveedor, url_curso, horas_estimadas, justificacion, evidencia_url];
        const nuevaSolicitud = await pool.query(query, values);

        res.status(201).json({
            success: true,
            message: 'Solicitud de curso externo enviada con éxito y pendiente de aprobación.',
            solicitud: nuevaSolicitud.rows[0]
        });
    } catch (error) {
        console.error('Error al crear solicitud de curso externo:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
};

// 2. Obtener las solicitudes de un estudiante específico (Rol: Estudiante)
const obtenerSolicitudesPorEstudiante = async (req, res) => {
    try {
        const { usuario_id } = req.params;

        const query = `
            SELECT * FROM solicitudes_cursos_externos 
            WHERE usuario_id = $1 
            ORDER BY fecha_solicitud DESC;
        `;
        const resultado = await pool.query(query, [usuario_id]);

        res.status(200).json({
            success: true,
            solicitudes: resultado.rows
        });
    } catch (error) {
        console.error('Error al obtener solicitudes del estudiante:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
};

// 3. Obtener todas las solicitudes (Rol: Administrador)
const obtenerTodasSolicitudes = async (req, res) => {
    try {
        const query = `
            SELECT s.*, u.nombre AS estudiante_nombre, u.email AS estudiante_email 
            FROM solicitudes_cursos_externos s
            JOIN usuarios u ON s.usuario_id = u.id
            ORDER BY s.fecha_solicitud DESC;
        `;
        const resultado = await pool.query(query);

        res.status(200).json({
            success: true,
            solicitudes: resultado.rows
        });
    } catch (error) {
        console.error('Error al obtener todas las solicitudes:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
};

// 4. Aprobar o Rechazar solicitud (Rol: Administrador)
const revisarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado, comentario_admin } = req.body; // 'aprobado' o 'rechazado'

        if (!['aprobado', 'rechazado'].includes(estado)) {
            return res.status(400).json({ success: false, message: 'Estado inválido. Debe ser aprobado o rechazado.' });
        }

        const query = `
            UPDATE solicitudes_cursos_externos 
            SET estado = $1, comentario_admin = $2, fecha_revision = NOW()
            WHERE id = $3
            RETURNING *;
        `;
        const values = [estado, comentario_admin, id];
        const resultado = await pool.query(query, values);

        if (resultado.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Solicitud no encontrada.' });
        }

        res.status(200).json({
            success: true,
            message: `Solicitud ${estado} con éxito.`,
            solicitud: resultado.rows[0]
        });
    } catch (error) {
        console.error('Error al revisar la solicitud:', error);
        res.status(500).json({ success: false, message: 'Error interno del servidor.' });
    }
};

module.exports = {
    crearSolicitud,
    obtenerSolicitudesPorEstudiante,
    obtenerTodasSolicitudes,
    revisarSolicitud
};