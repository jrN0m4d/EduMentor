// Módulo de Estudiante: Progreso, Grid, Cursos Completados/Por Validar y Solicitudes Externas (EduMentor - CRUSAM)

function obtenerUsuarioIdSesion() {
  const sesion = sessionStorage.getItem('usuarioEduMentor');
  if (sesion) {
    try {
      const parsed = JSON.parse(sesion);
      if (parsed.id) return parsed.id;
    } catch (e) {}
  }
  return 1; // ID por defecto (Carlos Gómez - Piloto)
}

function mostrarModalConfirmacion(mensaje) {
  return new Promise((resolve) => {
    const textoEl = document.getElementById('textoConfirmacionMensaje');
    if (textoEl) textoEl.innerText = mensaje;

    const modalEl = document.getElementById('modalConfirmacionGenerico');
    if (!modalEl || typeof bootstrap === 'undefined') {
      resolve(confirm(mensaje));
      return;
    }

    let modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (!modalInstance) modalInstance = new bootstrap.Modal(modalEl);

    const btnAceptar = document.getElementById('btnConfirmarAccionModal');
    const nuevoBtnAceptar = btnAceptar.cloneNode(true);
    btnAceptar.parentNode.replaceChild(nuevoBtnAceptar, btnAceptar);

    if (mensaje.includes('eliminar') || mensaje.includes('progreso')) {
      nuevoBtnAceptar.className = 'btn btn-sm btn-danger fw-bold text-white px-3';
    } else {
      nuevoBtnAceptar.className = 'btn btn-sm btn-warning fw-bold text-dark px-3';
    }

    nuevoBtnAceptar.onclick = () => {
      modalInstance.hide();
      resolve(true);
    };

    modalEl.addEventListener('hidden.bs.modal', () => {
      resolve(false);
    }, { once: true });

    modalInstance.show();
  });
}

function actualizarEstudianteProximosYProgreso() {
  const contenedorProximos = document.getElementById('contenedorProximosVencer');
  const contenedorProgreso = document.getElementById('contenedorCursosEnProgreso');

  const asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  const completadosEstudiante = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  
  const titulosEnviados = completadosEstudiante.map(c => (c.titulo || '').trim().toLowerCase());
  const activasEstudiante = asignaciones.filter(a => {
    const cursoNombre = (a.curso || a.titulo || '').trim().toLowerCase();
    return a.status !== 'Inactivo' && !titulosEnviados.includes(cursoNombre);
  });

  const spanContadorProgreso = document.getElementById('contadorEnProgreso');
  if (spanContadorProgreso) {
    spanContadorProgreso.innerText = activasEstudiante.length;
  }

  const validadosDocente = JSON.parse(localStorage.getItem('cursosValidadosDocenteEduMentor')) || [];
  const completadosOficiales = completadosEstudiante.filter(c => c.estado === 'Validado' || validadosDocente.includes(c.id));
  
  const spanCompletados = document.getElementById('contadorCompletados');
  if (spanCompletados) {
    spanCompletados.innerText = completadosOficiales.length;
  }

  if (contenedorProximos) {
    let htmlProximos = '';
    activasEstudiante.forEach(a => {
      const fechaStr = a.fecha_limite || a.fechaEntrega;
      const fechaFormateada = fechaStr ? new Date(fechaStr + 'T00:00:00').toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin fecha';
      
      const cursoProveedor = a.proveedor || 'IBM Skills';
      const cursoTitulo = a.curso || a.titulo || '';
      
      htmlProximos += `
        <div class="d-flex align-items-center justify-content-between p-2 bg-light rounded border mb-2">
          <div class="d-flex align-items-center gap-2">
            <span class="badge ${getProveedorBadgeClass(cursoProveedor)}">${cursoProveedor}</span>
            <strong class="small text-dark">${cursoTitulo}</strong>
            <span class="text-muted small">(${a.tipo || 'Curso'} - Grupo ${a.grupo || 'LIGEE01'})</span>
          </div>
          <div class="text-danger small fw-bold text-nowrap ms-2">
            <i class="fa-regular fa-calendar-xmark me-1"></i>Vence: ${fechaFormateada}
          </div>
        </div>
      `;
    });
    contenedorProximos.innerHTML = htmlProximos || '<div class="text-muted small">No hay asignaciones pendientes.</div>';
  }

  if (contenedorProgreso) {
    let htmlProgreso = '';
    activasEstudiante.forEach(a => {
      const fechaStr = a.fecha_limite || a.fechaEntrega;
      const fechaFormateada = fechaStr ? new Date(fechaStr + 'T00:00:00').toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Sin fecha';
      const cursoTitulo = a.curso || a.titulo || '';
      const cursoProveedor = a.proveedor || 'IBM Skills';

      let urlProveedor = 'https://www.ibm.com/training';
      if (cursoProveedor.includes('Google')) {
        urlProveedor = 'https://cloud.google.com/training';
      } else if (cursoProveedor.includes('Netacad')) {
        urlProveedor = 'https://www.netacad.com';
      } else if (cursoProveedor.includes('AWS')) {
        urlProveedor = 'https://aws.amazon.com/training/';
      }
      
      htmlProgreso += `
        <div class="col-md-12 mb-3">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center p-3 bg-light rounded border">
            <div class="mb-2 mb-md-0">
              <div class="d-flex align-items-center gap-2 mb-1">
                <span class="badge ${getProveedorBadgeClass(cursoProveedor)}">${cursoProveedor}</span>
                <span class="text-muted small"><i class="bi bi-clock me-1"></i>18 hrs</span>
                <span class="badge bg-primary">Asignado por Docente</span>
              </div>
              <h5 class="fw-bold text-dark mb-1">${cursoTitulo}</h5>
              <p class="text-muted small mb-0"><i class="bi bi-journal-bookmark me-1"></i>Grupo Asignado: <strong>${a.grupo || 'LIGEE01'}</strong></p>
            </div>
            
            <div class="d-flex align-items-center gap-3 flex-wrap justify-content-end">
              <div class="text-end">
                <span class="text-muted small d-block"><i class="bi bi-calendar-event me-1"></i>Fecha Límite</span>
                <strong class="text-danger">${fechaFormateada}</strong>
              </div>
              <div class="d-flex align-items-center gap-2">
                <a href="${urlProveedor}" target="_blank" class="btn btn-sm btn-outline-primary fw-semibold text-decoration-none">
                  Continuar <i class="bi bi-box-arrow-up-right ms-1"></i>
                </a>
                <button class="btn btn-sm btn-success fw-semibold text-white" onclick="abrirModalCertificado(${a.id || 1}, '${cursoTitulo}', '${cursoProveedor}')">
                  <i class="bi bi-check-circle me-1"></i> Marcar como Completado
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    });
    contenedorProgreso.innerHTML = htmlProgreso || '<div class="col-12 text-muted small">No hay cursos en progreso.</div>';
  }
}

function renderizarCursosEnProgreso() {
  const contenedor = document.getElementById('contenedorCursosEnProgreso');
  if (!contenedor) return;
  actualizarEstudianteProximosYProgreso();
  cargarSolicitudesExternasEstudiante();
}

function renderizarGridAsignaciones(asignaciones) {
  const grid = document.getElementById('gridAsignaciones');
  if (!grid) return;

  grid.innerHTML = '';

  if (asignaciones.length === 0) {
    grid.innerHTML = '<div class="col-12"><div class="alert alert-info text-center">No se encontraron asignaciones disponibles.</div></div>';
    return;
  }

  const asignacionesDocente = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  const completadosEstudiante = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  const validadosDocente = JSON.parse(localStorage.getItem('cursosValidadosDocenteEduMentor')) || [];

  asignaciones.forEach(a => {
    const colorBadge = getProveedorBadgeClass(a.proveedor);
    const tituloCursoActual = (a.titulo || '').trim().toLowerCase();
    
    const asigDocente = asignacionesDocente.find(ad => (ad.curso || ad.titulo || '').trim().toLowerCase() === tituloCursoActual);
    const fechaStr = asigDocente ? (asigDocente.fecha_limite || asigDocente.fechaEntrega) : null;
    
    const fechaTexto = fechaStr 
      ? new Date(fechaStr + 'T00:00:00').toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' })
      : null;

    const envioEstudiante = completadosEstudiante.find(c => (c.titulo || '').trim().toLowerCase() === tituloCursoActual);
    
    let footerAccionHtml = '';
    if (envioEstudiante) {
      const esValidado = envioEstudiante.estado === 'Validado' || validadosDocente.includes(envioEstudiante.id);
      footerAccionHtml = `
        <span class="badge ${esValidado ? 'bg-success' : 'bg-warning text-dark'} w-100 py-2">
          <i class="bi ${esValidado ? 'bi-check-all' : 'bi-clock-history'} me-1"></i> ${esValidado ? 'Completado y Verificado' : 'Por Validar (Enviado)'}
        </span>`;
    } else if (asigDocente) {
      footerAccionHtml = `
        <span class="badge bg-primary bg-opacity-10 text-primary border border-primary w-100 py-2">
          <i class="bi bi-journal-check me-1"></i> Asignado por Docente (En Progreso)
        </span>`;
    } else {
      footerAccionHtml = `
        <button class="btn btn-sm btn-outline-primary fw-semibold text-nowrap" onclick="verCurso(${a.id}, '${a.titulo}', '${a.proveedor}', '${a.materia_relacionada || 'General'}', ${a.horas_estimadas}, '${a.descripcion || ''}', '${a.fecha_limite || ''}')">
          Ir al curso <i class="fa-solid fa-arrow-right ms-1"></i>
        </button>`;
    }

    grid.innerHTML += `
      <div class="col-md-4">
        <div class="card course-card shadow-sm h-100 bg-white">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge badge-provider ${colorBadge}">${a.proveedor}</span>
              <small class="text-muted"><i class="fa-regular fa-clock me-1"></i>${a.horas_estimadas || 18} hrs</small>
            </div>
            <h6 class="fw-bold card-title text-dark mb-1">${a.titulo}</h6>
            
            <div class="mb-2 d-flex flex-wrap gap-1">
              <span class="badge bg-light text-primary border" style="font-size:0.7rem;">
                <i class="fa-solid fa-book-bookmark me-1"></i>${a.materia_relacionada || 'General'}
              </span>
              ${fechaTexto ? `<span class="badge bg-light text-danger border" style="font-size:0.7rem;"><i class="fa-regular fa-calendar-xmark me-1"></i>Vence: ${fechaTexto}</span>` : ''}
            </div>

            <p class="card-text text-muted small flex-grow-1">${a.descripcion || 'Sin descripción disponible.'}</p>
            
            <div class="border-top pt-2 mt-2 card-footer-custom">
              <span class="badge bg-light text-secondary border text-wrap text-start" style="max-width: 65%;">${a.carrera_nombre || 'EduMentor CRUSAM'}</span>
              ${footerAccionHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  });
}

function renderizarCursosCompletadosPerfil() {
  const contenedor = document.getElementById('contenedorPerfilCompletados');
  if (!contenedor) return;

  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  let rol = 'estudiante';
  if (sesionGuardada) {
    try {
      const parsed = JSON.parse(sesionGuardada);
      rol = (parsed.rol || 'estudiante').toLowerCase();
    } catch (e) {}
  }

  if (rol === 'profesor') {
    return;
  }

  const completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  const validadosDocente = JSON.parse(localStorage.getItem('cursosValidadosDocenteEduMentor')) || [];

  if (completados.length === 0) {
    contenedor.innerHTML = `
      <div class="col-12 text-center text-muted py-3">
        <i class="bi bi-inbox fs-2 d-block mb-1"></i>
        <span>Aún no has registrado cursos completados o por validar.</span>
      </div>`;
    return;
  }

  let html = '';
  completados.forEach(c => {
    const estaValidado = c.estado === 'Validado' || validadosDocente.includes(c.id);
    const badgeClase = estaValidado ? 'bg-success' : 'bg-warning text-dark';
    const textoEstado = estaValidado ? '<i class="bi bi-check-all me-1"></i>Validado' : '<i class="bi bi-clock-history me-1"></i>Por Validar';
    
    html += `
      <div class="col-md-6 mb-3">
        <div class="card border-0 shadow-sm p-3 bg-white h-100 border-start border-4 ${estaValidado ? 'border-success' : 'border-warning'}">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge ${getProveedorBadgeClass(c.proveedor)}">${c.proveedor}</span>
            <span class="badge ${badgeClase}">${textoEstado}</span>
          </div>
          <h6 class="fw-bold mb-1">${c.titulo}</h6>
          <p class="text-muted small mb-2"><i class="bi bi-file-earmark-pdf text-danger me-1"></i>Certificado: <strong>${c.archivoCertificado}</strong></p>
          <div class="text-end mt-auto">
            <span class="text-muted small">Enviado el ${c.fechaCompletado}</span>
          </div>
        </div>
      </div>`;
  });

  contenedor.innerHTML = html;
}

async function guardarCertificadoEstudiante(idCurso, nombreCurso, proveedor, nombreArchivo) {
  const modalEl = document.getElementById('modalValidarYCompletarCurso');
  if (modalEl && typeof bootstrap !== 'undefined') {
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
  }
  
  await new Promise(resolve => setTimeout(resolve, 200));

  let completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  const nuevoCompletado = {
    id: idCurso || Date.now(),
    titulo: nombreCurso || 'Curso',
    proveedor: proveedor || 'IBM Skills',
    archivoCertificado: nombreArchivo || 'DEMO.pdf',
    estado: 'Por Validar',
    fechaCompletado: new Date().toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' })
  };
  
  if (!completados.some(c => (c.titulo || '').trim().toLowerCase() === (nuevoCompletado.titulo || '').trim().toLowerCase())) {
    completados.push(nuevoCompletado);
    localStorage.setItem('cursosCompletadosEduMentor', JSON.stringify(completados));
  }

  await mostrarModalConfirmacion(`¡Certificado subido exitosamente! Quedará en estado "Por Validar" hasta la aprobación docente.`);

  if (typeof actualizarEstudianteProximosYProgreso === 'function') actualizarEstudianteProximosYProgreso();
  if (typeof renderizarCursosEnProgreso === 'function') renderizarCursosEnProgreso();
  if (typeof renderizarCursosCompletadosPerfil === 'function') renderizarCursosCompletadosPerfil();
}

// ========================================================
// MÓDULO DE SOLICITUD DE CURSOS EXTERNOS (API POSTGRESQL)
// ========================================================

function abrirModalCursoExterno() {
  const modalEl = document.getElementById('modalCursoExterno');
  if (!modalEl || typeof bootstrap === 'undefined') return;
  let modal = bootstrap.Modal.getInstance(modalEl);
  if (!modal) modal = new bootstrap.Modal(modalEl);
  modal.show();
}

async function enviarSolicitudExterna(event) {
  event.preventDefault();

  const usuarioId = obtenerUsuarioIdSesion();
  const payload = {
    usuario_id: usuarioId,
    nombre_curso: document.getElementById('extNombreCurso').value.trim(),
    proveedor: document.getElementById('extProveedor').value.trim(),
    url_curso: document.getElementById('extUrl').value.trim(),
    horas_estimadas: parseInt(document.getElementById('extHoras').value) || 10,
    justificacion: document.getElementById('extJustificacion').value.trim(),
    evidencia_url: document.getElementById('extUrl').value.trim()
  };

  try {
    const response = await fetch('/api/solicitudes-cursos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (data.success) {
      const modalEl = document.getElementById('modalCursoExterno');
      const modalInstance = bootstrap.Modal.getInstance(modalEl);
      if (modalInstance) modalInstance.hide();
      document.getElementById('formCursoExterno').reset();

      await mostrarModalConfirmacion('¡Solicitud de curso externo enviada con éxito! Quedará pendiente de validación administrativa.');
      cargarSolicitudesExternasEstudiante();
    } else {
      alert('Error al enviar la solicitud: ' + (data.message || 'Error desconocido'));
    }
  } catch (error) {
    console.error('Error de red al enviar solicitud externa:', error);
    alert('No se pudo conectar con el servidor.');
  }
}

async function cargarSolicitudesExternasEstudiante() {
  const contenedor = document.getElementById('contenedorSolicitudesExternas');
  if (!contenedor) return;

  const usuarioId = obtenerUsuarioIdSesion();

  try {
    const response = await fetch(`/api/solicitudes-cursos/usuario/${usuarioId}`);
    const data = await response.json();

    if (!data.success || !data.solicitudes || data.solicitudes.length === 0) {
      contenedor.innerHTML = '<div class="col-12 text-muted small">No hay solicitudes de cursos externos registradas.</div>';
      return;
    }

    let html = '';
    data.solicitudes.forEach(s => {
      let badgeEstado = 'bg-warning text-dark';
      let textoEstado = '<i class="bi bi-clock-history me-1"></i>Pendiente de Revisión';
      let bordeTarjeta = 'border-warning';

      if (s.estado === 'aprobado') {
        badgeEstado = 'bg-success';
        textoEstado = '<i class="bi bi-check-circle me-1"></i>Aprobado';
        bordeTarjeta = 'border-success';
      } else if (s.estado === 'rechazado') {
        badgeEstado = 'bg-danger';
        textoEstado = '<i class="bi bi-x-circle me-1"></i>Rechazado';
        bordeTarjeta = 'border-danger';
      }

      const enlaceHtml = s.url_curso 
        ? `<a href="${s.url_curso}" target="_blank" class="small text-decoration-none ms-2"><i class="bi bi-box-arrow-up-right"></i> Ver enlace</a>` 
        : '';

      html += `
        <div class="col-md-6">
          <div class="card border-0 shadow-sm p-3 h-100 bg-light border-start border-4 ${bordeTarjeta}">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge bg-secondary">${s.proveedor}</span>
              <span class="badge ${badgeEstado}">${textoEstado}</span>
            </div>
            <h6 class="fw-bold text-dark mb-1">${s.nombre_curso}</h6>
            <p class="text-muted small mb-2">
              <i class="bi bi-clock me-1"></i>${s.horas_estimadas || 10} hrs estimadas ${enlaceHtml}
            </p>
            <p class="text-secondary small mb-2 fst-italic">"${s.justificacion}"</p>
            ${s.comentario_admin ? `<div class="alert alert-secondary py-1 px-2 small mb-0 mt-auto"><strong>Nota Admin:</strong> ${s.comentario_admin}</div>` : ''}
          </div>
        </div>
      `;
    });
    contenedor.innerHTML = html;
  } catch (error) {
    console.error('Error cargando solicitudes externas:', error);
    // Mostrar mensaje limpio en lugar de texto rojo de error
    contenedor.innerHTML = '<div class="col-12 text-muted small">No hay solicitudes de cursos externos registradas.</div>';
  }
}

// Observador para cargar automáticamente las solicitudes externas cuando se inyecte aprendizaje.html en la SPA
const observerAprendizaje = new MutationObserver(() => {
  const contenedor = document.getElementById('contenedorSolicitudesExternas');
  if (contenedor && !contenedor.dataset.cargado) {
    contenedor.dataset.cargado = 'true';
    cargarSolicitudesExternasEstudiante();
  }
});
observerAprendizaje.observe(document.body, { childList: true, subtree: true });

document.addEventListener('DOMContentLoaded', () => {
  cargarSolicitudesExternasEstudiante();
});

window.actualizarEstudianteProximosYProgreso = actualizarEstudianteProximosYProgreso;
window.renderizarCursosEnProgreso = renderizarCursosEnProgreso;
window.renderizarCursosCompletadosPerfil = renderizarCursosCompletadosPerfil;
window.guardarCertificadoEstudiante = guardarCertificadoEstudiante;
window.mostrarModalConfirmacion = mostrarModalConfirmacion;
window.abrirModalCursoExterno = abrirModalCursoExterno;
window.enviarSolicitudExterna = enviarSolicitudExterna;
window.cargarSolicitudesExternasEstudiante = cargarSolicitudesExternasEstudiante;