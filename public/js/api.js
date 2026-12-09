// Módulo de Consumo de API / Backend (EduMentor - CRUSAM)

const API_BASE_URL = '/api';

window.carrerasGlobales = [];
window.asignacionesGlobales = [];

const API = {
  // Inicio de sesión
  async login(email, password) {
    try { 
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || errorData.mensaje || 'Error al iniciar sesión');
      }

      return await res.json();
    } catch (err) {
      // Respaldo de emergencia local
      if (email === 'profesor.up@up.ac.pa' && password === '123456') {
        return { rol: 'profesor', nombre: 'Profesor CRUSAM', email: 'profesor.up@up.ac.pa' };
      } else if (email === 'admin.up@up.ac.pa' && password === '123456') {
        return { rol: 'administrador', nombre: 'Administrador CRUSAM', email: 'admin.up@up.ac.pa' };
      } else if (email === 'estudiante.up@up.ac.pa' && password === '123456') {
        return { rol: 'estudiante', nombre: 'Carlos Gómez (Piloto)', email: 'estudiante.up@up.ac.pa', carrera_id: 2, carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial' };
      }
      throw new Error(err.message || 'Credenciales inválidas. Verifica tu correo y contraseña.');
    }
  },

  // Obtener la lista de carreras
  async obtenerCarreras() {
    try {
      const res = await fetch(`${API_BASE_URL}/carreras`);
      if (!res.ok) throw new Error('Error al obtener carreras');
      return await res.json();
    } catch (err) {
      return [
        { id: 1, codigo: 'TIE', nombre: 'Licenciatura en Informática Educativa' },
        { id: 2, codigo: 'LIGEE', nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial' },
        { id: 3, codigo: 'LCTI', nombre: 'Licenciatura en Ciberseguridad de las TI' }
      ];
    }
  },

  // Obtener asignaciones / capacitaciones con 5 cursos por carrera y fechas de culminación/vencimiento
  async obtenerAsignaciones(carreraId = '') {
    try {
      const url = carreraId ? `${API_BASE_URL}/asignaciones?carrera_id=${carreraId}` : `${API_BASE_URL}/asignaciones`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Error al obtener asignaciones');
      return await res.json();
    } catch (err) {
      const asignacionesRespaldo = [
        // --- TIE (ID: 1) - 5 Cursos ---
        { id: 101, titulo: 'Google Educator Level 1', proveedor: 'Google Skills', materia_relacionada: 'Tecnología Educativa', carrera_nombre: 'Licenciatura en Informática Educativa', carrera_id: 1, horas_estimadas: 15, tipo_recurso: 'Curso', descripcion: 'Uso pedagógico de herramientas de Google Workspace en el aula interactiva.', fecha_limite: '2026-11-15', url: 'https://edu.google.com/intl/es_ALL/teacher-center/certifications/' },
        { id: 102, titulo: 'Python Essentials 1', proveedor: 'Netacad', materia_relacionada: 'Lógica de Programación', carrera_nombre: 'Licenciatura en Informática Educativa', carrera_id: 1, horas_estimadas: 30, tipo_recurso: 'Curso', descripcion: 'Lógica de programación funcional aplicada al desarrollo de recursos didácticos.', fecha_limite: '2026-10-24', url: 'https://www.netacad.com' },
        { id: 103, titulo: 'IBM Digital Teacher', proveedor: 'IBM Skills', materia_relacionada: 'Plataformas LMS', carrera_nombre: 'Licenciatura en Informática Educativa', carrera_id: 1, horas_estimadas: 25, tipo_recurso: 'Curso', descripcion: 'Metodologías de enseñanza híbrida y evaluación mediante plataformas LMS.', fecha_limite: '2026-11-20', url: 'https://www.ibm.com/training/' },
        { id: 104, titulo: 'AWS Cloud for Education', proveedor: 'AWS Academy', materia_relacionada: 'Infraestructura Cloud', carrera_nombre: 'Licenciatura en Informática Educativa', carrera_id: 1, horas_estimadas: 20, tipo_recurso: 'Curso', descripcion: 'Implementación de laboratorios e infraestructura educativa en la nube.', fecha_limite: '2026-11-25', url: 'https://aws.amazon.com/training/awsacademy/' },
        { id: 105, titulo: 'Design Thinking for Educators', proveedor: 'Google Skills', materia_relacionada: 'Innovación Pedagógica', carrera_nombre: 'Licenciatura en Informática Educativa', carrera_id: 1, horas_estimadas: 10, tipo_recurso: 'Curso', descripcion: 'Metodologías ágiles y resolución creativa de problemas en entornos de aprendizaje.', fecha_limite: '2026-11-30', url: 'https://edu.google.com' },

        // --- LIGEE (ID: 2) - 5 Cursos ---
        { id: 201, titulo: 'Google Cloud Digital Leader', proveedor: 'Google Skills', materia_relacionada: 'Sistemas de Información', carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial', carrera_id: 2, horas_estimadas: 12, tipo_recurso: 'Curso', descripcion: 'Estrategia empresarial y modelos de negocio impulsados por servicios en la nube.', fecha_limite: '2026-10-22', url: 'https://cloud.google.com/certification/cloud-digital-leader' },
        { id: 202, titulo: 'Enterprise Data Science', proveedor: 'IBM Skills', materia_relacionada: 'Bases de Datos Aplicadas', carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial', carrera_id: 2, horas_estimadas: 18, tipo_recurso: 'Curso', descripcion: 'Transformación de datos cuantitativos en dashboards ejecutivos de toma de decisiones.', fecha_limite: '2026-10-28', url: 'https://www.ibm.com/training/' },
        { id: 203, titulo: 'Cloud Financial Management', proveedor: 'AWS Academy', materia_relacionada: 'FinOps y Costos', carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial', carrera_id: 2, horas_estimadas: 20, tipo_recurso: 'Curso', descripcion: 'Optimizaciones de presupuesto, estimación de costos y FinOps organizacionales.', fecha_limite: '2026-11-10', url: 'https://aws.amazon.com/training/awsacademy/' },
        { id: 204, titulo: 'Data Analytics Basics', proveedor: 'Netacad', materia_relacionada: 'Inteligencia de Negocios', carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial', carrera_id: 2, horas_estimadas: 25, tipo_recurso: 'Curso', descripcion: 'Principios de inteligencia de negocios, limpieza y modelado de datos gerenciales.', fecha_limite: '2026-11-18', url: 'https://www.netacad.com' },
        { id: 205, titulo: 'Agile Project Management', proveedor: 'IBM Skills', materia_relacionada: 'Gestión de Proyectos', carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial', carrera_id: 2, horas_estimadas: 15, tipo_recurso: 'Curso', descripcion: 'Marco de trabajo Scrum y metodologías ágiles aplicadas a proyectos organizacionales.', fecha_limite: '2026-11-22', url: 'https://www.ibm.com/training/' },

        // --- LCTI (ID: 3) - 5 Cursos ---
        { id: 301, titulo: 'Introduction to Cybersecurity', proveedor: 'Netacad', materia_relacionada: 'Seguridad de Redes', carrera_nombre: 'Licenciatura en Ciberseguridad de las TI', carrera_id: 3, horas_estimadas: 15, tipo_recurso: 'Curso', descripcion: 'Principios fundamentales de ciberseguridad, privacidad de datos y protección institucional.', fecha_limite: '2026-10-28', url: 'https://www.netacad.com' },
        { id: 302, titulo: 'Networking Basics', proveedor: 'Netacad', materia_relacionada: 'Arquitectura de Redes', carrera_nombre: 'Licenciatura en Ciberseguridad de las TI', carrera_id: 3, horas_estimadas: 70, tipo_recurso: 'Curso', descripcion: 'Arquitectura de redes, protocolos TCP/IP y configuración segura de routers y switches.', fecha_limite: '2026-11-12', url: 'https://www.netacad.com' },
        { id: 303, titulo: 'Ethical Hacker & Defense', proveedor: 'IBM Skills', materia_relacionada: 'Pentesting', carrera_nombre: 'Licenciatura en Ciberseguridad de las TI', carrera_id: 3, horas_estimadas: 40, tipo_recurso: 'Curso', descripcion: 'Técnicas de pruebas de penetración, análisis de vulnerabilidades y hardening de sistemas.', fecha_limite: '2026-11-19', url: 'https://www.ibm.com/training/' },
        { id: 304, titulo: 'CyberOps Associate', proveedor: 'AWS Academy', materia_relacionada: 'Operaciones de Seguridad', carrera_nombre: 'Licenciatura en Ciberseguridad de las TI', carrera_id: 3, horas_estimadas: 60, tipo_recurso: 'Curso', descripcion: 'Monitoreo defensivo, respuesta a incidentes en la nube y análisis forense digital.', fecha_limite: '2026-11-27', url: 'https://aws.amazon.com/training/awsacademy/' },
        { id: 305, titulo: 'Cloud Security Fundamentals', proveedor: 'Google Skills', materia_relacionada: 'Seguridad Cloud', carrera_nombre: 'Licenciatura en Ciberseguridad de las TI', carrera_id: 3, horas_estimadas: 20, tipo_recurso: 'Curso', descripcion: 'Gestión de identidad, accesos y cifrado de datos en entornos de nube pública.', fecha_limite: '2026-11-30', url: 'https://cloud.google.com' }
      ];

      let filtradas = asignacionesRespaldo;
      if (carreraId) {
        filtradas = asignacionesRespaldo.filter(a => a.carrera_id == carreraId);
      }
      return filtradas;
    }
  }
};

// ==========================================
// FUNCIONES GLOBALES REQUERIDAS POR LA SPA
// ==========================================

async function cargarCarrerasEnSelects() {
  const selectFiltro = document.getElementById('filtroCarrera');
  if (!selectFiltro) return;

  try {
    const carreras = await API.obtenerCarreras();
    window.carrerasGlobales = carreras;
    
    let html = '<option value="">Todas las carreras</option>';
    carreras.forEach(c => {
      html += `<option value="${c.id}">${c.nombre}</option>`;
    });
    selectFiltro.innerHTML = html;
  } catch (err) {
    console.error("Error al poblar carreras en selects", err);
  }
}

async function cargarAsignaciones() {
  const selectCarrera = document.getElementById('filtroCarrera');
  const carreraId = selectCarrera ? selectCarrera.value : '';

  try {
    let asignaciones = await API.obtenerAsignaciones(carreraId);

    // Filtrar para excluir cursos que ya están completados o en progreso
    const completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
    const enProgreso = JSON.parse(localStorage.getItem('cursosEnProgresoEduMentor')) || [];

    const titulosExcluidos = new Set([
      ...completados.map(c => c.titulo),
      ...enProgreso.map(e => e.titulo)
    ]);

    asignaciones = asignaciones.filter(a => !titulosExcluidos.has(a.titulo));
    window.asignacionesGlobales = asignaciones;

    if (typeof renderizarGridAsignaciones === 'function') {
      renderizarGridAsignaciones(asignaciones);
    }
  } catch (err) {
    console.error("Error al cargar asignaciones", err);
  }
}

function filtrarCursosLocalmente() {
  const inputBuscar = document.getElementById('inputBuscarCurso');
  const selectTipo = document.getElementById('filtroTipo');

  const busqueda = inputBuscar ? inputBuscar.value.toLowerCase().trim() : '';
  const tipo = selectTipo ? selectTipo.value : '';

  let resultado = window.asignacionesGlobales || [];

  if (busqueda) {
    resultado = resultado.filter(a => 
      a.titulo.toLowerCase().includes(busqueda) || 
      a.proveedor.toLowerCase().includes(busqueda) ||
      (a.materia_relacionada && a.materia_relacionada.toLowerCase().includes(busqueda))
    );
  }

  if (typeof renderizarGridAsignaciones === 'function') {
    renderizarGridAsignaciones(resultado);
  }
}

// Exponer explícitamente al ámbito global (window)
window.API = API;
window.cargarCarrerasEnSelects = cargarCarrerasEnSelects;
window.cargarAsignaciones = cargarAsignaciones;
window.filtrarCursosLocalmente = filtrarCursosLocalmente;