const pool = require('../config/db'); // Ajusta la ruta si tu conexión a BD está en otra carpeta

const obtenerEstudiantesPorGrupos = async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.nombre, u.email, u.rol, g.codigo AS grupo_codigo
      FROM usuarios u
      JOIN grupos g ON u.grupo_id = g.id
      WHERE LOWER(u.rol) = 'estudiante'
    `;
    const resultado = await pool.query(query);
    res.json(resultado.rows);
  } catch (error) {
    console.error("Error al obtener los estudiantes desde la BD:", error);
    res.status(500).json({ error: "Error interno del servidor al consultar estudiantes" });
  }
};

module.exports = {
  obtenerEstudiantesPorGrupos
};