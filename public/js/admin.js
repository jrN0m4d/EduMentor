// Módulo de Administrador: Control Institucional, Asignaciones, Usuarios y Solicitudes (EduMentor - CRUSAM)

const CATALOGO_CURSOS_FIJOS_ADMIN = {
  'Google Educator Level 1': 'Uso pedagógico de herramientas de Google Workspace en el aula interactiva.',
  'Python Essentials 1': 'Lógica de programación funcional aplicada al desarrollo de recursos didácticos.',
  'IBM Digital Teacher': 'Metodologías de enseñanza híbrida y evaluación mediante plataformas LMS.',
  'AWS Cloud for Education': 'Implementación de laboratorios e infraestructura educativa en la nube.',
  'Design Thinking for Educators': 'Metodologías ágiles y resolución creativa de problemas en entornos de aprendizaje.',
  'Google Cloud Digital Leader': 'Estrategia empresarial y modelos de negocio impulsados por servicios en la nube.',
  'Enterprise Data Science': 'Transformación de datos cuantitativos en dashboards ejecutivos de toma de decisiones.',
  'Cloud Financial Management': 'Optimizaciones de presupuesto, estimación de costos y FinOps organizacionales.',
  'Data Analytics Basics': 'Principios de inteligencia de negocios, limpieza y modelado de datos gerenciales.',
  'Agile Project Management': 'Marco de trabajo Scrum y metodologías ágiles aplicadas a proyectos organizacionales.',
  'Introduction to Cybersecurity': 'Principios fundamentales de ciberseguridad, privacidad de datos y protección institucional.',
  'Networking Basics': 'Arquitectura de redes, protocolos TCP/IP y configuración segura de routers y switches.',
  'Ethical Hacker & Defense': 'Técnicas de pruebas de penetración, análisis de vulnerabilidades y hardening de sistemas.',
  'CyberOps Associate': 'Monitoreo defensivo, respuesta a incidentes en la nube y análisis forense digital.',
  'Cloud Security Fundamentals': 'Gestión de identidad, accesos y cifrado de datos en entornos de nube pública.'
};

function obtenerProveedorOficialAdmin(nombreCurso) {
  if (nombreCurso.includes('Python') || nombreCurso.includes('Data Analytics') || nombreCurso.includes('Cybersecurity') || nombreCurso.includes('Networking') || nombreCurso.includes('Ethical') || nombreCurso.includes('CyberOps') || nombreCurso.includes('Security')) {
    return 'Netacad';
  } else if (nombreCurso.includes('AWS') || nombreCurso.includes('Cloud Financial')) {
    return 'AWS Academy';
  } else if (nombreCurso.includes('Google')) {
    return 'Google Skills';
  } else {
    return 'IBM Skills';
  }
}

async function cargarDatosAdmin() {
  await cargarMetricasReales();
  await cargarTodasSolicitudesAdmin();
  await cargarTablaUsuariosAdmin();
  renderizarAsignacionesAdminGeneral();
  adaptarMenuLateralAdmin();
}

// 1. Obtener métricas y lista de usuarios desde PostgreSQL
async function cargarMetricasReales() {
  const spanUsuarios = document.getElementById('contadorUsuariosTotales');
  try {
    const response = await fetch('/api/auth/usuarios');
    const data = await response.json();
    if (data.success && spanUsuarios) {
      const total = Array.isArray(data.usuarios) ? data.usuarios.length : (data.total || 12);
      spanUsuarios.innerText = total.toLocaleString();
    }
  } catch (error) {
    console.error('Error al cargar métricas de usuarios:', error);
    if (spanUsuarios) spanUsuarios.innerText = '12';
  }
}

// 2. Cargar tabla dinámica de usuarios institucionales
async function cargarTablaUsuariosAdmin() {
  const tbody = document.getElementById('tablaUsuariosAdmin');
  if (!tbody) return;

  try {
    const response = await fetch('/api/auth/usuarios');
    const data = await response.json();

    if (!data.success || !data.usuarios || data.usuarios.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">No hay usuarios registrados en la base de datos.</td></tr>`;
      return;
    }

    let html = '';
    data.usuarios.forEach(u => {
      let badgeRol = 'bg-primary';
      let rolTexto = (u.rol || 'estudiante').toLowerCase();
      if (rolTexto === 'profesor') badgeRol = 'bg-dark';
      if (rolTexto === 'administrador') badgeRol = 'bg-danger';

      let carreraGrupo = 'Facultad de Informática / CRUSAM';
      if (rolTexto === 'estudiante') {
        let nombreCarrera = 'Lic. Inf. Gestión Educ.';
        if (u.carrera_id === 1) nombreCarrera = 'Tec. en Informática Educativa';
        else if (u.carrera_id === 3) nombreCarrera = 'Lic. en Cibernética (LCTI)';

        let codigoGrupo = 'LIGEE01';
        if (u.grupo_id === 2) codigoGrupo = 'LIGEE02';
        else if (u.grupo_id === 3) codigoGrupo = 'TIE01';
        else if (u.grupo_id === 4) codigoGrupo = 'TIE02';
        else if (u.grupo_id === 5) codigoGrupo = 'LCTI01';
        else if (u.carrera_id === 1) codigoGrupo = 'TIE01';
        else if (u.carrera_id === 3) codigoGrupo = 'LCTI01';

        carreraGrupo = `${nombreCarrera} (${codigoGrupo})`;
      } else if (rolTexto === 'profesor') {
        carreraGrupo = 'Docente Tutor Institucional';
      } else if (rolTexto === 'administrador') {
        carreraGrupo = 'Soporte Técnico / TI General';
      }

      html += `
        <tr>
          <td><strong>${u.nombre}</strong></td>
          <td>${u.email}</td>
          <td><span class="badge ${badgeRol} text-capitalize">${u.rol}</span></td>
          <td>${carreraGrupo}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary" title="Editar Permisos" onclick="alert('Función de edición para ${u.nombre} en desarrollo')">
              <i class="bi bi-pencil"></i>
            </button>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = html;
  } catch (error) {
    console.error('Error al cargar la tabla de usuarios:', error);
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger py-3">Error al conectar con la base de datos de usuarios.</td></tr>`;
  }
}

// 3. Funcionalidad de Gestión de Asignaciones (Creada, Modificada y Eliminada exclusivamente por Admin)
function abrirModalNuevaAsignacionAdmin(grupoCodigo, grupoNombre) {
  const inputGrupoId = document.getElementById('adminInputGrupoId');
  const inputGrupoNombre = document.getElementById('adminInputGrupoNombre');
  const selectCurso = document.getElementById('adminSelectCursoAsignado');

  if (inputGrupoId) inputGrupoId.value = grupoCodigo;
  if (inputGrupoNombre) inputGrupoNombre.value = `${grupoCodigo} - ${grupoNombre}`;

  if (selectCurso) {
    let htmlCursos = '';
    if (grupoCodigo === 'TIE01') {
      htmlCursos = `
        <option value="Google Educator Level 1">Google Educator Level 1 (Google Skills)</option>
        <option value="Python Essentials 1">Python Essentials 1 (Netacad)</option>
        <option value="IBM Digital Teacher">IBM Digital Teacher (IBM Skills)</option>
        <option value="AWS Cloud for Education">AWS Cloud for Education (AWS Academy)</option>
        <option value="Design Thinking for Educators">Design Thinking for Educators (Google Skills)</option>
      `;
    } else if (grupoCodigo === 'LCTI01') {
      htmlCursos = `
        <option value="Introduction to Cybersecurity">Introduction to Cybersecurity (Netacad)</option>
        <option value="Networking Basics">Networking Basics (Netacad)</option>
        <option value="Ethical Hacker & Defense">Ethical Hacker & Defense (Netacad)</option>
        <option value="CyberOps Associate">CyberOps Associate (Netacad)</option>
        <option value="Cloud Security Fundamentals">Cloud Security Fundamentals (Netacad)</option>
      `;
    } else {
      htmlCursos = `
        <option value="Google Cloud Digital Leader">Google Cloud Digital Leader (Google Skills)</option>
        <option value="Enterprise Data Science">Enterprise Data Science (IBM Skills)</option>
        <option value="Cloud Financial Management">Cloud Financial Management (AWS Academy)</option>
        <option value="Data Analytics Basics">Data Analytics Basics (Netacad)</option>
        <option value="Agile Project Management">Agile Project Management (IBM Skills)</option>
      `;
    }
    selectCurso.innerHTML = htmlCursos;
  }

  toggleCamposActividadAdmin();

  const modalEl = document.getElementById('modalNuevaAsignacionAdmin');
  if (modalEl && typeof bootstrap !== 'undefined') {
    let modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (!modalInstance) modalInstance = new bootstrap.Modal(modalEl);
    modalInstance.show();
  }
}

function toggleCamposActividadAdmin() {
  const selectTipo = document.getElementById('adminSelectTipoActividad');
  const contenedorCurso = document.getElementById('adminContenedorSelectCurso');
  if (selectTipo && contenedorCurso) {
    contenedorCurso.style.display = (selectTipo.value === 'Curso') ? 'block' : 'none';
  }
}

async function guardarNuevaAsignacionAdmin(event) {
  event.preventDefault();
  const grupoId = document.getElementById('adminInputGrupoId').value;
  const tipoActividad = document.getElementById('adminSelectTipoActividad').value;
  let cursoAsignado = document.getElementById('adminSelectCursoAsignado').value;
  const fechaEntrega = document.getElementById('adminInputFechaEntrega').value;

  if (!fechaEntrega) {
    alert('Por favor selecciona una fecha límite de entrega.');
    return;
  }

  if (tipoActividad !== 'Curso') {
    cursoAsignado = `${tipoActividad} General - Grupo ${grupoId}`;
  }

  let asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  const descripcionOficial = CATALOGO_CURSOS_FIJOS_ADMIN[cursoAsignado] || 'Actividad institucional asignada por administración.';
  const proveedorOficial = obtenerProveedorOficialAdmin(cursoAsignado);

  const nuevaAsignacion = {
    id: Date.now(),
    curso: cursoAsignado,
    descripcion: descripcionOficial,
    tipo: tipoActividad,
    grupo: grupoId,
    status: 'Activo',
    fecha_limite: fechaEntrega,
    proveedor: proveedorOficial
  };

  asignaciones.push(nuevaAsignacion);
  localStorage.setItem('asignacionesActivasEduMentor', JSON.stringify(asignaciones));

  const modalEl = document.getElementById('modalNuevaAsignacionAdmin');
  let modalInstance = bootstrap.Modal.getInstance(modalEl);
  if (modalInstance) modalInstance.hide();

  alert(`¡Asignación publicada exitosamente para el grupo ${grupoId}!`);
  renderizarAsignacionesAdminGeneral();
}

function renderizarAsignacionesAdminGeneral() {
  const tbody = document.getElementById('tablaAsignacionesAdminGeneral');
  if (!tbody) return;

  const asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  if (asignaciones.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay asignaciones académicas creadas actualmente.</td></tr>`;
    return;
  }

  let html = '';
  asignaciones.forEach(a => {
    const fechaFormateada = new Date(a.fecha_limite + 'T00:00:00').toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' });
    const badgeStatusClass = a.status === 'Inactivo' ? 'bg-secondary' : 'bg-success';

    html += `
      <tr>
        <td><strong>${a.curso}</strong></td>
        <td><span class="badge bg-light text-dark border">${a.tipo}</span></td>
        <td><span class="badge bg-primary">${a.grupo}</span></td>
        <td><span class="badge ${badgeStatusClass}">${a.status || 'Activo'}</span></td>
        <td><strong class="text-danger">${fechaFormateada}</strong></td>
        <td class="text-end">
          <div class="d-inline-flex gap-1 justify-content-end">
            <button class="btn btn-sm btn-outline-warning fw-semibold text-dark" onclick="abrirModalModificarAsignacionAdmin(${a.id})" title="Modificar">
              <i class="bi bi-pencil-square"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger fw-semibold" onclick="eliminarAsignacionAdmin(${a.id})" title="Eliminar">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
}

function abrirModalModificarAsignacionAdmin(id) {
  let asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  const asignacion = asignaciones.find(a => a.id === id);
  if (!asignacion) return;

  document.getElementById('adminModificarAsignacionId').value = asignacion.id;
  document.getElementById('adminModificarCursoNombre').value = asignacion.curso;
  document.getElementById('adminModificarCursoDescripcion').value = asignacion.descripcion || 'Sin descripción detallada.';
  document.getElementById('adminModificarStatus').value = asignacion.status || 'Activo';
  document.getElementById('adminModificarFechaEntrega').value = asignacion.fecha_limite || '';

  const modalEl = document.getElementById('modalModificarAsignacionAdmin');
  if (modalEl && typeof bootstrap !== 'undefined') {
    let modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (!modalInstance) modalInstance = new bootstrap.Modal(modalEl);
    modalInstance.show();
  }
}

async function confirmarYGuardarModificacionAdmin(event) {
  event.preventDefault();
  const id = parseInt(document.getElementById('adminModificarAsignacionId').value);
  const nuevoStatus = document.getElementById('adminModificarStatus').value;
  const nuevaFecha = document.getElementById('adminModificarFechaEntrega').value;

  if (!nuevaFecha) {
    alert('Por favor complete la fecha límite obligatoria.');
    return;
  }

  let asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  const index = asignaciones.findIndex(a => a.id === id);

  if (index !== -1) {
    asignaciones[index].status = nuevoStatus;
    asignaciones[index].fecha_limite = nuevaFecha;
    localStorage.setItem('asignacionesActivasEduMentor', JSON.stringify(asignaciones));

    const modalEl = document.getElementById('modalModificarAsignacionAdmin');
    let modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();

    alert('¡Asignación modificada exitosamente!');
    renderizarAsignacionesAdminGeneral();
  }
}

async function eliminarAsignacionAdmin(id) {
  if (!confirm('¿Está seguro que desea eliminar esta asignación institucional? Se perderá el registro para los estudiantes.')) return;

  let asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  asignaciones = asignaciones.filter(a => a.id !== id);
  localStorage.setItem('asignacionesActivasEduMentor', JSON.stringify(asignaciones));

  alert('¡Asignación eliminada exitosamente!');
  renderizarAsignacionesAdminGeneral();
}

// 4. Registro de Usuarios y Solicitudes
function abrirModalRegistrarUsuario() {
  const modalEl = document.getElementById('modalRegistrarUsuario');
  if (!modalEl || typeof bootstrap === 'undefined') return;
  let modal = bootstrap.Modal.getInstance(modalEl);
  if (!modal) modal = new bootstrap.Modal(modalEl);
  modal.show();
  toggleCamposEstudianteRegistro();
}

function toggleCamposEstudianteRegistro() {
  const rolSelect = document.getElementById('regRol');
  const contenedorEstudiante = document.getElementById('contenedorCamposEstudiante');
  if (!rolSelect || !contenedorEstudiante) return;

  if (rolSelect.value === 'estudiante') {
    contenedorEstudiante.style.display = 'block';
    actualizarGruposPorCarrera();
  } else {
    contenedorEstudiante.style.display = 'none';
  }
}

function actualizarGruposPorCarrera() {
  const carreraSelect = document.getElementById('regCarreraId');
  const grupoSelect = document.getElementById('regGrupoId');
  if (!carreraSelect || !grupoSelect) return;

  const carreraId = carreraSelect.value;
  let opcionesGrupos = '';

  if (carreraId === '1') {
    opcionesGrupos = `<option value="3">TIE01 (Matutino)</option><option value="4">TIE02 (Vespertino)</option>`;
  } else if (carreraId === '2') {
    opcionesGrupos = `<option value="1">LIGEE01 (Matutino)</option><option value="2">LIGEE02 (Vespertino)</option>`;
  } else {
    opcionesGrupos = `<option value="5">LCTI01 (Matutino)</option>`;
  }
  grupoSelect.innerHTML = opcionesGrupos;
}

async function enviarNuevoUsuario(event) {
  event.preventDefault();
  const rolSeleccionado = document.getElementById('regRol').value;
  const payload = {
    nombre: document.getElementById('regNombre').value.trim(),
    email: document.getElementById('regEmail').value.trim(),
    password: document.getElementById('regPassword').value.trim(),
    rol: rolSeleccionado,
    carrera_id: rolSeleccionado === 'estudiante' ? parseInt(document.getElementById('regCarreraId').value) : null,
    grupo_id: rolSeleccionado === 'estudiante' ? parseInt(document.getElementById('regGrupoId').value) : null
  };

  try {
    const response = await fetch('/api/auth/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (data.success) {
      const modalEl = document.getElementById('modalRegistrarUsuario');
      const modalInstance = bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) modalInstance.hide();
      document.getElementById('formRegistrarUsuario').reset();
      toggleCamposEstudianteRegistro();

      alert('¡Usuario registrado exitosamente en el sistema!');
      cargarDatosAdmin(); 
    } else {
      alert('Error al registrar usuario: ' + (data.error || 'Verifica los datos'));
    }
  } catch (error) {
    console.error('Error de red al registrar usuario:', error);
    alert('No se pudo conectar con el servidor.');
  }
}

async function cargarTodasSolicitudesAdmin() {
  const tbody = document.getElementById('tablaSolicitudesAdmin');
  const contadorPendientes = document.getElementById('contadorSolicitudesPendientesAdmin');
  if (!tbody) return;

  try {
    const response = await fetch('/api/solicitudes-cursos/admin/todas');
    const data = await response.json();

    if (!data.success || !data.solicitudes || data.solicitudes.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay solicitudes de cursos externos por revisar en este momento.</td></tr>`;
      if (contadorPendientes) contadorPendientes.innerText = '0';
      return;
    }

    const pendientesCount = data.solicitudes.filter(s => s.estado === 'pendiente').length;
    if (contadorPendientes) contadorPendientes.innerText = pendientesCount;

    let html = '';
    data.solicitudes.forEach(s => {
      let badgeEstado = 'bg-warning text-dark';
      let textoEstado = 'Pendiente';
      if (s.estado === 'aprobado') {
        badgeEstado = 'bg-success';
        textoEstado = 'Aprobado';
      } else if (s.estado === 'rechazado') {
        badgeEstado = 'bg-danger';
        textoEstado = 'Rechazado';
      }

      const enlaceHtml = s.url_curso ? `<a href="${s.url_curso}" target="_blank" class="small text-decoration-none d-block mt-1"><i class="bi bi-box-arrow-up-right me-1"></i>Ver enlace</a>` : '';
      const notaAdminHtml = s.comentario_admin ? `<small class="text-muted d-block mt-1"><strong>Nota:</strong> ${s.comentario_admin}</small>` : '';

      html += `
        <tr>
          <td>
            <strong>${s.estudiante_nombre}</strong>
            <small class="text-muted d-block">${s.estudiante_email}</small>
          </td>
          <td>
            <strong>${s.nombre_curso}</strong>
            <span class="badge bg-light text-secondary border d-block mt-1 w-50">${s.proveedor}</span>
          </td>
          <td>
            <span class="badge bg-light text-dark border"><i class="bi bi-clock me-1"></i>${s.horas_estimadas || 10} hrs</span>
          </td>
          <td>
            <span class="text-secondary small fst-italic">"${s.justificacion}"</span>
            ${enlaceHtml}
          </td>
          <td>
            <span class="badge ${badgeEstado}">${textoEstado}</span>
            ${notaAdminHtml}
          </td>
          <td class="text-end">
            <div class="d-flex gap-1 justify-content-end">
              <button class="btn btn-sm btn-success text-white fw-semibold" title="Aprobar Solicitud" onclick="revisarSolicitudAdmin(${s.id}, 'aprobado')">
                <i class="bi bi-check-lg"></i>
              </button>
              <button class="btn btn-sm btn-danger text-white fw-semibold" title="Rechazar Solicitud" onclick="revisarSolicitudAdmin(${s.id}, 'rechazado')">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  } catch (error) {
    console.error('Error al cargar solicitudes para el administrador:', error);
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">No hay solicitudes de cursos externos por revisar en este momento.</td></tr>`;
  }
}

async function revisarSolicitudAdmin(idSolicitud, nuevoEstado) {
  let comentario = '';
  if (nuevoEstado === 'rechazado') {
    comentario = prompt('Ingrese el motivo u observación del rechazo para el estudiante:');
    if (comentario === null) return;
  } else {
    comentario = prompt('Ingrese un comentario opcional de aprobación:', 'Curso validado institucionalmente.');
    if (comentario === null) comentario = 'Aprobado por administración.';
  }

  try {
    const response = await fetch(`/api/solicitudes-cursos/${idSolicitud}/revisar`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nuevoEstado, comentario_admin: comentario })
    });
    const data = await response.json();
    if (data.success) {
      alert(`¡Solicitud ${nuevoEstado} exitosamente!`);
      cargarTodasSolicitudesAdmin();
    } else {
      alert('Error al procesar la solicitud: ' + (data.message || 'Error desconocido'));
    }
  } catch (error) {
    console.error('Error de red al revisar solicitud:', error);
    alert('No se pudo comunicar con el servidor.');
  }
}

function adaptarMenuLateralAdmin() {
  const enlacesLateral = document.querySelectorAll('.offcanvas a, .sidebar a, .dropdown-menu a');
  enlacesLateral.forEach(enlace => {
    const texto = enlace.innerText.toLowerCase();
    if (texto.includes('mi aprendizaje') || texto.includes('rutas inscriptas')) {
      enlace.style.display = 'none';
    }
  });
}

const observerAdmin = new MutationObserver(() => {
  const tabla = document.getElementById('tablaSolicitudesAdmin');
  if (tabla && !tabla.dataset.cargado) {
    tabla.dataset.cargado = 'true';
    cargarDatosAdmin();
  }
});
observerAdmin.observe(document.body, { childList: true, subtree: true });

document.addEventListener('DOMContentLoaded', () => {
  cargarDatosAdmin();
});

window.cargarDatosAdmin = cargarDatosAdmin;
window.revisarSolicitudAdmin = revisarSolicitudAdmin;
window.abrirModalRegistrarUsuario = abrirModalRegistrarUsuario;
window.toggleCamposEstudianteRegistro = toggleCamposEstudianteRegistro;
window.actualizarGruposPorCarrera = actualizarGruposPorCarrera;
window.enviarNuevoUsuario = enviarNuevoUsuario;
window.abrirModalNuevaAsignacionAdmin = abrirModalNuevaAsignacionAdmin;
window.toggleCamposActividadAdmin = toggleCamposActividadAdmin;
window.guardarNuevaAsignacionAdmin = guardarNuevaAsignacionAdmin;
window.abrirModalModificarAsignacionAdmin = abrirModalModificarAsignacionAdmin;
window.confirmarYGuardarModificacionAdmin = confirmarYGuardarModificacionAdmin;
window.eliminarAsignacionAdmin = eliminarAsignacionAdmin;