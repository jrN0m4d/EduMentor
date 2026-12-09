// Módulo Principal de Control y Eventos Globales (EduMentor - CRUSAM)

document.addEventListener('DOMContentLoaded', () => {
  if (typeof verificarSesionExistente === 'function') {
    verificarSesionExistente();
  }

  document.addEventListener('input', (event) => {
    if (event.target && event.target.id === 'inputBuscarCurso') {
      if (typeof filtrarCursosLocalmente === 'function') {
        filtrarCursosLocalmente();
      }
    }
  });
});

const URLS_PROVEEDORES = {
  'IBM Skills': 'https://skillsbuild.org/',
  'Netacad': 'https://www.netacad.com/',
  'Google Skills': 'https://skillshop.exceedlms.com/',
  'AWS Academy': 'https://www.awsacademy.com/'
};

function verCurso(id, titulo, proveedor, materia, horas, descripcion, fechaLimite) {
  const modalTitulo = document.getElementById('modalCursoTitulo');
  if (modalTitulo) modalTitulo.innerText = titulo;

  const modalProv = document.getElementById('modalCursoProveedor');
  if (modalProv) {
    modalProv.innerText = proveedor;
    modalProv.className = `badge ${getProveedorBadgeClass(proveedor)} fs-6`;
  }

  const modalMat = document.getElementById('modalCursoMateria');
  if (modalMat) modalMat.innerText = materia;

  const modalHoras = document.getElementById('modalCursoHoras');
  if (modalHoras) modalHoras.innerText = horas;

  const modalDesc = document.getElementById('modalCursoDesc');
  if (modalDesc) modalDesc.innerText = descripcion || 'Sin descripción detallada disponible.';

  let btnIrCurso = document.getElementById('btnIrCursoExterno');
  if (!btnIrCurso) {
    const footerModal = document.querySelector('#modalCurso .modal-footer');
    if (footerModal) {
      btnIrCurso = document.createElement('a');
      btnIrCurso.id = 'btnIrCursoExterno';
      btnIrCurso.className = 'btn btn-outline-primary fw-bold me-auto';
      btnIrCurso.target = '_blank';
      btnIrCurso.innerHTML = '<i class="bi bi-box-arrow-up-right me-1"></i> Ir al Curso';
      footerModal.insertBefore(btnIrCurso, footerModal.firstChild);
    }
  }

  if (btnIrCurso) {
    btnIrCurso.href = URLS_PROVEEDORES[proveedor] || 'https://google.com';
  }

  const btnCompletar = document.getElementById('btnCompletarCurso');
  if (btnCompletar) {
    btnCompletar.onclick = () => {
      const modalElement = document.getElementById('modalCurso');
      if (modalElement && typeof bootstrap !== 'undefined') {
        const modalInstance = bootstrap.Modal.getInstance(modalElement);
        if (modalInstance) modalInstance.hide();
      }

      abrirModalCertificado(id, titulo, proveedor);
    };
  }

  const modalEl = document.getElementById('modalCurso');
  if (modalEl && typeof bootstrap !== 'undefined') {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function abrirModalCertificado(id, titulo, proveedor) {
  const elId = document.getElementById('certAsignacionId');
  const elTitulo = document.getElementById('certAsignacionTitulo');
  const elProv = document.getElementById('certAsignacionProveedor');
  const elInput = document.getElementById('inputArchivoCertificado');

  if (elId) elId.value = id;
  if (elTitulo) elTitulo.value = titulo;
  if (elProv) elProv.value = proveedor;
  if (elInput) elInput.value = '';

  const modalEl = document.getElementById('modalSubirCertificado') || document.getElementById('modalValidarYCompletarCurso');
  if (modalEl && typeof bootstrap !== 'undefined') {
    let modalCert = bootstrap.Modal.getInstance(modalEl);
    if (!modalCert) modalCert = new bootstrap.Modal(modalEl);
    modalCert.show();
  }
}

async function procesarGuardadoCompletado() {
  const fileInput = document.getElementById('inputArchivoCertificado');
  if (!fileInput || !fileInput.files || fileInput.files.length === 0) {
    if (typeof mostrarModalConfirmacion === 'function') {
      await mostrarModalConfirmacion('Por favor, selecciona un archivo adjunto de tu certificado en formato PDF o imagen.');
    } else {
      alert('Por favor, selecciona un archivo adjunto de tu certificado en formato PDF o imagen.');
    }
    return;
  }

  const archivo = fileInput.files[0];
  const nombreArchivo = archivo.name;

  // Leer el archivo real como Base64 para pasarlo intacto al profesor
  const reader = new FileReader();
  reader.onload = async function(e) {
    const base64Data = e.target.result;

    const idInput = document.getElementById('certAsignacionId');
    const tituloInput = document.getElementById('certAsignacionTitulo');
    const proveedorInput = document.getElementById('certAsignacionProveedor');

    const id = idInput ? idInput.value : Date.now();
    const titulo = tituloInput ? tituloInput.value : 'Curso Completado';
    const proveedor = proveedorInput ? proveedorInput.value : 'IBM Skills';

    let completados = JSON.parse(localStorage.getItem('cursosCompletadosEduMentor')) || [];
    
    const nuevoRegistro = {
      id: id,
      titulo: titulo,
      proveedor: proveedor,
      archivoCertificado: nombreArchivo,
      archivoContenido: base64Data, // Archivo real incrustado en Base64
      estado: 'Por Validar',
      fechaCompletado: new Date().toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' })
    };

    if (!completados.some(c => c.id == id || c.titulo === titulo)) {
      completados.push(nuevoRegistro);
      localStorage.setItem('cursosCompletadosEduMentor', JSON.stringify(completados));
    }

    const modalCertElement = document.getElementById('modalSubirCertificado') || document.getElementById('modalValidarYCompletarCurso');
    if (modalCertElement && typeof bootstrap !== 'undefined') {
      const modalCertInstance = bootstrap.Modal.getInstance(modalCertElement);
      if (modalCertInstance) modalCertInstance.hide();
    }

    await new Promise(resolve => setTimeout(resolve, 200));

    if (typeof mostrarModalConfirmacion === 'function') {
      await mostrarModalConfirmacion(`¡Certificado "${nombreArchivo}" subido exitosamente y enviado para validación docente!`);
    } else {
      alert(`¡Certificado "${nombreArchivo}" subido y guardado exitosamente!`);
    }

    if (typeof actualizarEstudianteProximosYProgreso === 'function') actualizarEstudianteProximosYProgreso();
    if (typeof renderizarCursosEnProgreso === 'function') renderizarCursosEnProgreso();
    if (typeof renderizarCursosCompletadosPerfil === 'function') renderizarCursosCompletadosPerfil();
    if (typeof renderizarTablaValidacionDocente === 'function') renderizarTablaValidacionDocente();
  };

  reader.readAsDataURL(archivo);
}

// Exponer funciones globalmente para garantizar alcance en la SPA
window.verCurso = verCurso;
window.abrirModalCertificado = abrirModalCertificado;
window.procesarGuardadoCompletado = procesarGuardadoCompletado;