const express = require('express');

const carrerasRoutes = require('./src/routes/carrerasRoutes');
const asignacionesRoutes = require('./src/routes/asignacionesRoutes');
const progresoRoutes = require('./src/routes/progresoRoutes');
const authRoutes = require('./src/routes/authRoutes');
const gruposRoutes = require('./src/routes/gruposRoutes'); // <--- Obligatorio
const solicitudesRoutes = require('./src/routes/solicitudesRoutes'); // <--- Nuevo: Solicitudes de cursos externos

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));

// Rutas de la API REST
app.use('/api/carreras', carrerasRoutes);
app.use('/api/asignaciones', asignacionesRoutes);
app.use('/api/progreso', progresoRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/grupos', gruposRoutes); // <--- Obligatorio
app.use('/api/solicitudes-cursos', solicitudesRoutes); // <--- Nuevo: Endpoint para cursos externos

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mensaje: 'API REST de EduMentor ejecutándose correctamente' });
});

app.listen(port, () => {
  console.log(`Servidor EduMentor corriendo en el puerto ${port}`);
});