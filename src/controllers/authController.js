const db = require('../config/db');

// Autenticación tradicional por correo y contraseña
const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await db.query(
      'SELECT u.*, c.nombre as carrera_nombre FROM usuarios u LEFT JOIN carreras c ON u.carrera_id = c.id WHERE u.email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'El correo institucional no se encuentra en el registro de matrícula del CRUSAM.' });
    }

    const usuario = result.rows[0];

    if (usuario.password !== password) {
      return res.status(401).json({ error: 'Contraseña incorrecta.' });
    }

    res.json({
      mensaje: 'Inicio de sesión exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        carrera_id: usuario.carrera_id,
        carrera_nombre: usuario.carrera_nombre
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error en la autenticación', detalles: error.message });
  }
};

// Simulación de inicio de sesión con Google (restringido a dominio UP)
const googleLogin = async (req, res) => {
  const { email } = req.body;
  try {
    const result = await db.query(
      'SELECT u.*, c.nombre as carrera_nombre FROM usuarios u LEFT JOIN carreras c ON u.carrera_id = c.id WHERE u.email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ 
        error: 'Esta cuenta de Google no está asociada a ningún perfil registrado en la Universidad de Panamá (CRUSAM).' 
      });
    }

    const usuario = result.rows[0];

    res.json({
      mensaje: 'Autenticación con Google exitosa',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        carrera_id: usuario.carrera_id,
        carrera_nombre: usuario.carrera_nombre
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al verificar la cuenta de Google', detalles: error.message });
  }
};

// Obtener lista completa y conteo total de usuarios para el panel de administración
const obtenerUsuarios = async (req, res) => {
  try {
    const result = await db.query('SELECT id, nombre, email, rol, carrera_id, grupo_id FROM usuarios;');
    res.json({
      success: true,
      total: result.rows.length,
      usuarios: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los usuarios', detalles: error.message });
  }
};

// Registrar nuevo usuario desde el panel de administración incluyendo grupo_id
const registrarUsuarioAdmin = async (req, res) => {
  const { nombre, email, password, rol, carrera_id, grupo_id } = req.body;
  try {
    const resultado = await db.query(
      'INSERT INTO usuarios (nombre, email, password, rol, carrera_id, grupo_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [nombre, email, password || '123456', rol || 'estudiante', carrera_id || null, grupo_id || null]
    );

    res.status(201).json({
      success: true,
      mensaje: 'Usuario registrado exitosamente',
      usuario: resultado.rows[0]
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({ success: false, error: 'No se pudo registrar el usuario. El correo podría estar duplicado.' });
  }
};

module.exports = { login, googleLogin, obtenerUsuarios, registrarUsuarioAdmin };