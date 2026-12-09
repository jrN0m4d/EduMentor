const db = require('../config/db');

// Obtener métricas y actividades de un estudiante
const getProgresoEstudiante = async (req, res) => {
  const { estudiante_id } = req.params;
  try {
    const metricas = await db.query(
      `SELECT 
        COUNT(*) FILTER (WHERE estado = 'inscrito') AS inscritos,
        COUNT(*) FILTER (WHERE estado = 'iniciado') AS iniciados,
        COUNT(*) FILTER (WHERE estado = 'completado') AS completados
       FROM progreso_estudiante 
       WHERE estudiante_id = $1`,
      [estudiante_id]
    );

    const actividades = await db.query(
      `SELECT p.*, a.titulo, a.proveedor, a.materia_relacionada, a.horas_estimadas, c.nombre AS carrera_nombre
       FROM progreso_estudiante p
       JOIN asignaciones a ON p.asignacion_id = a.id
       JOIN carreras c ON a.carrera_id = c.id
       WHERE p.estudiante_id = $1`,
      [estudiante_id]
    );

    res.json({
      metricas: metricas.rows[0] || { inscritos: 0, iniciados: 0, completados: 0 },
      actividades: actividades.rows
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el progreso', detalles: error.message });
  }
};

// Actualizar o registrar progreso de una asignación
const actualizarProgreso = async (req, res) => {
  const { estudiante_id, asignacion_id, estado, porcentaje } = req.body;
  try {
    const existe = await db.query(
      'SELECT * FROM progreso_estudiante WHERE estudiante_id = $1 AND asignacion_id = $2',
      [estudiante_id, asignacion_id]
    );

    if (existe.rows.length > 0) {
      const updated = await db.query(
        `UPDATE progreso_estudiante 
         SET estado = $1, porcentaje = $2, fecha_actualizacion = CURRENT_TIMESTAMP 
         WHERE estudiante_id = $3 AND asignacion_id = $4 RETURNING *`,
        [estado, porcentaje, estudiante_id, asignacion_id]
      );
      return res.json({ mensaje: 'Progreso actualizado', registro: updated.rows[0] });
    } else {
      const inserted = await db.query(
        `INSERT INTO progreso_estudiante (estudiante_id, asignacion_id, estado, porcentaje) 
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [estudiante_id, asignacion_id, estado, porcentaje]
      );
      return res.status(201).json({ mensaje: 'Progreso registrado', registro: inserted.rows[0] });
    }
  } catch (error) {
    res.status(500).json({ error: 'Error actualizando progreso', detalles: error.message });
  }
};

module.exports = { getProgresoEstudiante, actualizarProgreso };