const db = require('../config/db');

const getCarreras = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM carreras ORDER BY id ASC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener las carreras', detalles: error.message });
  }
};

module.exports = { getCarreras };