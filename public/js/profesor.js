// Módulo de Gestión Docente y Supervisión Académica (EduMentor - CRUSAM)

function getProveedorBadgeClass(proveedor) {
  switch(proveedor) {
    case 'Google Skills': return 'bg-danger text-white';
    case 'Netacad': return 'bg-info text-dark';
    case 'IBM Skills': return 'bg-dark text-white';
    case 'AWS Academy': return 'bg-warning text-dark';
    default: return 'bg-primary text-white';
  }
}

let archivoCertificadoActual = 'DEMO.pdf';
let cursoValidandoId = null;

// Cargar dinámicamente los estudiantes con clasificación para TIE01, LIGEE01 y LCTI01
async function cargarEstudiantesPorGruposDinamicos() {
  try {
    const response = await fetch('/api/grupos/estudiantes');
    if (!response.ok) throw new Error('Error al obtener estudiantes');
    const estudiantes = await response.json();

    const tbodyTIE = document.getElementById('tbodyEstudiantesTIE01');
    const tbodyLIGEE = document.getElementById('tbodyEstudiantesLIGEE01');
    const tbodyLCTI = document.getElementById('tbodyEstudiantesLCTI01');

    let htmlTIE = '';
    let htmlLIGEE = '';
    let htmlLCTI = '';

    estudiantes.forEach(est => {
      const esPiloto = est.email === 'estudiante.up@up.ac.pa';
      const badgeEstado = esPiloto ? '<span class="badge bg-success">Activo (Piloto)</span>' : '<span class="badge bg-success">Activo</span>';
      
      const partesNombre = (est.nombre || '').trim().split(' ');
      const primerNombre = partesNombre[0] || '';
      const apellidoRestante = partesNombre.slice(1).join(' ') || '';

      const fila = `
        <tr>
          <td>${primerNombre}</td>
          <td>${apellidoRestante}</td>
          <td><code>${est.email}</code></td>
          <td class="text-end">${badgeEstado}</td>
        </tr>
      `;

      const nombreEst = (est.nombre || '').toLowerCase();
      const esEstudianteTIE = 
        nombreEst.includes('sofia') || 
        nombreEst.includes('diego') || 
        nombreEst.includes('elena') || 
        nombreEst.includes('fernando') || 
        nombreEst.includes('gabriela') || 
        est.carrera_id === 1 || 
        est.grupo_id === 3 || 
        est.grupo_codigo === 'TIE01';

      const esEstudianteLCTI = 
        est.carrera_id === 3 || 
        est.grupo_id === 5 || 
        est.grupo_codigo === 'LCTI01';

      if (esEstudianteTIE) {
        htmlTIE += fila;
      } else if (esEstudianteLCTI) {
        htmlLCTI += fila;
      } else {
        htmlLIGEE += fila;
      }
    });

    if (tbodyTIE) tbodyTIE.innerHTML = htmlTIE || '<tr><td colspan="4" class="text-center text-muted">No hay estudiantes.</td></tr>';
    if (tbodyLIGEE) tbodyLIGEE.innerHTML = htmlLIGEE || '<tr><td colspan="4" class="text-center text-muted">No hay estudiantes.</td></tr>';
    if (tbodyLCTI) tbodyLCTI.innerHTML = htmlLCTI || '<tr><td colspan="4" class="text-center text-muted">No hay estudiantes.</td></tr>';
  } catch (err) {
    console.error("Error cargando estudiantes dinámicos:", err);
  }
}

// Renderizar asignaciones activas en modo supervisión (lectura) para el profesor
function renderizarAsignacionesActivasProfesor() {
  const contenedor = document.getElementById('tablaAsignacionesActivasProfesor');
  if (!contenedor) return;

  const asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];
  if (asignaciones.length === 0) {
    contenedor.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">No hay asignaciones activas institucionales registradas.</td></tr>`;
    return;
  }

  let html = '';
  asignaciones.forEach(a => {
    const fechaFormateada = new Date(a.fecha_limite + 'T00:00:00').toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' });
    html += `
      <tr>
        <td><strong>${a.curso}</strong> <span class="badge bg-light text-primary border ms-1">${a.tipo}</span></td>
        <td><span class="badge bg-success">${a.grupo}</span></td>
        <td><span class="badge ${a.status === 'Inactivo' ? 'bg-secondary' : 'bg-success'}">${a.status || 'Activo'}</span></td>
        <td><strong class="text-danger">${fechaFormateada}</strong></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary fw-semibold" onclick="irAGrupoAsignaturas('${a.grupo}')">
            <i class="bi bi-eye me-1"></i> Ver Grupo
          </button>
        </td>
      </tr>
    `;
  });
  contenedor.innerHTML = html;
}

function renderizarAsignacionesPorGrupo() {
  let asignaciones = JSON.parse(localStorage.getItem('asignacionesActivasEduMentor')) || [];

  ['TIE01', 'LIGEE01', 'LCTI01'].forEach(grupoCod => {
    const tbody = document.getElementById(`tablaAsignaciones-${grupoCod}`);
    if (!tbody) return;

    const asignacionesGrupo = asignaciones.filter(a => a.grupo === grupoCod);

    if (asignacionesGrupo.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted small py-2">No hay asignaciones para este grupo. (Gestionado por Administración)</td></tr>`;
      return;
    }

    let html = '';
    asignacionesGrupo.forEach(a => {
      const fechaFormateada = new Date(a.fecha_limite + 'T00:00:00').toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' });
      const badgeStatusClass = a.status === 'Inactivo' ? 'bg-secondary' : 'bg-success';

      html += `
        <tr>
          <td><strong>${a.curso}</strong></td>
          <td><span class="badge bg-light text-dark border">${a.tipo}</span></td>
          <td><span class="badge ${badgeStatusClass}">${a.status || 'Activo'}</span></td>
          <td><strong class="text-danger">${fechaFormateada}</strong></td>
          <td class="text-end">
            <span class="badge bg-light text-secondary border">Supervisión Docente</span>
          </td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  });
}

// ------------------------------------------
// MÓDULO DE VALIDACIÓN DOCENTE Y CERTIFICADOS
// ------------------------------------------

function renderizarTablaValidacionDocente() {
  const tbody = document.getElementById('tablaValidacionEstudiantesDocente');
  if (!tbody) return;

  const completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  const validadosDocente = JSON.parse(localStorage.getItem('cursosValidadosDocenteEduMentor')) || [];

  if (completados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-3">No hay entregas pendientes de validación enviadas por estudiantes.</td></tr>`;
    return;
  }

  let html = '';
  completados.forEach(c => {
    const estaValidado = c.estado === 'Validado' || validadosDocente.includes(c.id);
    const badgeClase = estaValidado ? 'bg-success' : 'bg-warning text-dark';
    const textoEstado = estaValidado ? 'Completado y Verificado' : 'Por Validar';
    const archivoNombre = c.archivoCertificado || 'DEMO.pdf';

    html += `
      <tr>
        <td><strong>Carlos Gómez (Piloto)</strong></td>
        <td><span class="badge bg-success">LIGEE01</span></td>
        <td><strong>${c.titulo}</strong> <span class="badge ${getProveedorBadgeClass(c.proveedor)} ms-1">${c.proveedor}</span></td>
        <td><span class="badge ${badgeClase}">${textoEstado}</span></td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary fw-semibold me-1" onclick="abrirLectorPDFDocente('${c.id}')">
            <i class="bi bi-file-earmark-pdf me-1"></i> Ver Certificado
          </button>
          ${!estaValidado ? `
            <button class="btn btn-sm btn-outline-success fw-semibold" onclick="abrirModalValidarEntrega('${c.id}', '${c.titulo}', '${c.proveedor}', 'Carlos Gómez (Piloto)', '${archivoNombre}')">
              <i class="bi bi-check-circle me-1"></i> Validar
            </button>
          ` : ''}
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
}

function renderizarTablaValidacionDocentePerfil() {
  const contenedor = document.getElementById('contenedorPerfilCompletados');
  if (!contenedor) return;

  const completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  const validadosDocente = JSON.parse(localStorage.getItem('cursosValidadosDocenteEduMentor')) || [];

  if (completados.length === 0) {
    contenedor.innerHTML = `
      <div class="col-12 text-center text-muted py-3">
        <i class="bi bi-inbox fs-2 d-block mb-1"></i>
        <span>Aún no hay entregas o certificados enviados por estudiantes para validar.</span>
      </div>`;
    return;
  }

  let html = '';
  completados.forEach(c => {
    const estaValidado = c.estado === 'Validado' || validadosDocente.includes(c.id);
    const badgeClase = estaValidado ? 'bg-success' : 'bg-warning text-dark';
    const textoEstado = estaValidado ? '<i class="bi bi-check-all me-1"></i>Completado y Verificado' : '<i class="bi bi-clock-history me-1"></i>Por Validar';
    const archivoNombre = c.archivoCertificado || 'DEMO.pdf';

    html += `
      <div class="col-md-6 mb-3">
        <div class="card border-0 shadow-sm p-3 bg-white h-100 border-start border-4 ${estaValidado ? 'border-success' : 'border-warning'}">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge ${getProveedorBadgeClass(c.proveedor)}">${c.proveedor}</span>
            <span class="badge ${badgeClase}">${textoEstado}</span>
          </div>
          <h6 class="fw-bold mb-1">${c.titulo}</h6>
          <p class="text-muted small mb-2"><i class="bi bi-person-fill me-1"></i>Estudiante: <strong>Carlos Gómez (Piloto)</strong></p>
          <p class="text-muted small mb-2"><i class="bi bi-file-earmark-pdf text-danger me-1"></i>Certificado: <strong>${archivoNombre}</strong></p>
          <div class="text-end mt-auto d-flex justify-content-end gap-2">
            <button class="btn btn-sm btn-outline-secondary fw-semibold" onclick="abrirLectorPDFDocente('${c.id}')">
              <i class="bi bi-file-earmark-pdf me-1"></i> Ver Certificado
            </button>
            ${!estaValidado ? `
              <button class="btn btn-sm btn-outline-success fw-semibold" onclick="abrirModalValidarEntrega('${c.id}', '${c.titulo}', '${c.proveedor}', 'Carlos Gómez (Piloto)', '${archivoNombre}')">
                <i class="bi bi-check-circle me-1"></i> Validar
              </button>
            ` : ''}
          </div>
        </div>
      </div>`;
  });
  contenedor.innerHTML = html;
}

function abrirModalValidarEntrega(idCurso, nombreCurso, proveedor, estudianteNombre, archivoCertificado) {
  cursoValidandoId = idCurso;
  archivoCertificadoActual = archivoCertificado || 'DEMO.pdf';
  
  const elEstudiante = document.getElementById('valEstudianteNombre');
  const elCurso = document.getElementById('valCursoNombre');
  const elProveedor = document.getElementById('valCursoProveedor');
  const btnProveedor = document.getElementById('btnLinkProveedor');

  if (elEstudiante) elEstudiante.innerText = estudianteNombre || 'Carlos Gómez (Piloto)';
  if (elCurso) elCurso.innerText = nombreCurso || 'Enterprise Data Science';
  if (elProveedor) {
    elProveedor.innerText = proveedor || 'IBM Skills';
    elProveedor.className = `badge ${getProveedorBadgeClass(proveedor || 'IBM Skills')}`;
  }

  if (btnProveedor) {
    if ((proveedor || '').includes('Google')) btnProveedor.href = 'https://cloud.google.com/training';
    else if ((proveedor || '').includes('Netacad')) btnProveedor.href = 'https://www.netacad.com';
    else btnProveedor.href = 'https://www.ibm.com/training';
  }

  const modalEl = document.getElementById('modalValidarEntregaDocente');
  if (modalEl && typeof bootstrap !== 'undefined') {
    let modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (!modalInstance) modalInstance = new bootstrap.Modal(modalEl);
    modalInstance.show();
  }
}

function abrirLectorPDFDocente(idCurso) {
  const completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  const cursoEncontrado = completados.find(c => c.id == idCurso || c.id == cursoValidandoId);

  const elementoNombreArchivo = document.getElementById('nombreArchivoVisualizadoDocente');
  if (elementoNombreArchivo && cursoEncontrado) {
    elementoNombreArchivo.innerText = cursoEncontrado.archivoCertificado;
  }

  const contenedorVisor = document.getElementById('cuerpoVisorPDFDocente') || document.querySelector('#modalLectorPDFDocente .modal-body');
  
  if (contenedorVisor && cursoEncontrado && cursoEncontrado.archivoContenido) {
    if (cursoEncontrado.archivoCertificado.toLowerCase().endsWith('.pdf')) {
      contenedorVisor.innerHTML = `
        <div class="text-center mb-2 text-primary fw-bold"><i class="bi bi-file-earmark-pdf me-1"></i> Archivo Real Adjunto: ${cursoEncontrado.archivoCertificado}</div>
        <iframe src="${cursoEncontrado.archivoContenido}" width="100%" height="480px" style="border:1px solid #dee2e6; border-radius: 6px;"></iframe>
      `;
    } else {
      contenedorVisor.innerHTML = `
        <div class="text-center mb-2 text-primary fw-bold"><i class="bi bi-image me-1"></i> Archivo Real Adjunto: ${cursoEncontrado.archivoCertificado}</div>
        <img src="${cursoEncontrado.archivoContenido}" class="img-fluid rounded mx-auto d-block shadow-sm" style="max-height: 480px;" />
      `;
    }
  } else if (contenedorVisor) {
    contenedorVisor.innerHTML = `<div class="alert alert-warning text-center">No se encontró contenido Base64 adjunto para este registro.</div>`;
  }

  const modalPdf = document.getElementById('modalLectorPDFDocente');
  if (modalPdf && typeof bootstrap !== 'undefined') {
    let pdfInstance = bootstrap.Modal.getInstance(modalPdf);
    if (!pdfInstance) pdfInstance = new bootstrap.Modal(modalPdf);
    pdfInstance.show();
  }
}

async function ejecutarValidacionEntregaDocente() {
  const modalValidarEl = document.getElementById('modalValidarEntregaDocente');
  let modalValidarInstance = bootstrap.Modal.getInstance(modalValidarEl);
  if (modalValidarInstance) modalValidarInstance.hide();
  await new Promise(resolve => setTimeout(resolve, 200));

  let validados = JSON.parse(localStorage.getItem('cursosValidadosDocenteEduMentor')) || [];
  if (!validados.includes(cursoValidandoId)) validados.push(cursoValidandoId);
  localStorage.setItem('cursosValidadosDocenteEduMentor', JSON.stringify(validados));

  let completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
  completados = completados.map(c => {
    if (c.id == cursoValidandoId || c.titulo == cursoValidandoId) return { ...c, estado: 'Validado' };
    return c;
  });
  localStorage.setItem('cursosCompletadosEduMentor', JSON.stringify(completados));

  alert('¡Entrega validada y certificado verificado exitosamente!');
  renderizarTablaValidacionDocente();
  renderizarTablaValidacionDocentePerfil();
}

// Exponer globalmente
window.cargarEstudiantesPorGruposDinamicos = cargarEstudiantesPorGruposDinamicos;
window.renderizarAsignacionesActivasProfesor = renderizarAsignacionesActivasProfesor;
window.renderizarAsignacionesPorGrupo = renderizarAsignacionesPorGrupo;
window.renderizarTablaValidacionDocente = renderizarTablaValidacionDocente;
window.renderizarTablaValidacionDocentePerfil = renderizarTablaValidacionDocentePerfil;
window.abrirModalValidarEntrega = abrirModalValidarEntrega;
window.abrirLectorPDFDocente = abrirLectorPDFDocente;
window.ejecutarValidacionEntregaDocente = ejecutarValidacionEntregaDocente;