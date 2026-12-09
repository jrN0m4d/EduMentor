const db = require('../config/db');

// Obtener todas las asignaciones
const getAsignaciones = async (req, res) => {
  const { carrera_id } = req.query;
  try {
    let query = `
      SELECT a.*, c.nombre AS carrera_nombre, c.codigo AS carrera_codigo 
      FROM asignaciones a 
      JOIN carreras c ON a.carrera_id = c.id
    `;
    const params = [];

    if (carrera_id) {
      query += ' WHERE a.carrera_id = $1';
      params.push(carrera_id);
    }

    query += ' ORDER BY a.id DESC';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener asignaciones', detalles: error.message });
  }
};

// Crear nueva asignación con fecha límite
const crearAsignacion = async (req, res) => {
  const { carrera_id, profesor_id, titulo, proveedor, materia_relacionada, descripcion, horas_estimadas, fecha_limite } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO asignaciones (carrera_id, profesor_id, titulo, proveedor, materia_relacionada, descripcion, horas_estimadas, fecha_limite) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        carrera_id, 
        profesor_id || null, 
        titulo, 
        proveedor, 
        materia_relacionada || 'General', 
        descripcion, 
        horas_estimadas, 
        fecha_limite || null
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear la asignación', detalles: error.message });
  }
};

module.exports = { getAsignaciones, crearAsignacion };