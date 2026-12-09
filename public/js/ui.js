// Módulo para manipulación de la interfaz gráfica y enrutamiento modular (EduMentor - CRUSAM)

const cacheVistas = {};

function getProveedorBadgeClass(proveedor) {
  switch(proveedor) {
    case 'Google Skills': return 'bg-danger text-white';
    case 'Netacad': return 'bg-info text-dark';
    case 'IBM Skills': return 'bg-dark text-white';
    case 'AWS Academy': return 'bg-warning text-dark';
    default: return 'bg-primary text-white';
  }
}

// Redirigir al inicio correspondiente según el rol del usuario autenticado al hacer clic en el logo
function irAlInicioSegunRol() {
  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  let rol = 'estudiante';

  if (sesionGuardada) {
    try {
      const parsed = JSON.parse(sesionGuardada);
      rol = (parsed.rol || 'estudiante').toLowerCase();
    } catch (e) {
      console.error("Error al leer el rol del usuario para la redirección del logo", e);
    }
  }

  if (rol === 'profesor') {
    cargarVista('profesor');
  } else if (rol === 'administrador') {
    cargarVista('admin');
  } else {
    cargarVista('inicio');
  }
}

// Manejar dinámicamente la opción "Mis Asignaturas" / "Mi Aprendizaje" del menú lateral según el rol
function manejarClickMisAsignaturas() {
  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  let rol = 'estudiante';
  if (sesionGuardada) {
    try {
      const parsed = JSON.parse(sesionGuardada);
      rol = (parsed.rol || 'estudiante').toLowerCase();
    } catch(e) {}
  }

  if (rol === 'profesor') {
    cargarVistaYCerrar('asignaturas_profesor');
  } else {
    cargarVistaYCerrar('aprendizaje');
  }
}

// Redirigir a Mis Asignaturas, hacer scroll hacia el grupo seleccionado y resaltarlo
function irAGrupoAsignaturas(codigoGrupo) {
  cargarVista('asignaturas_profesor');
  
  setTimeout(() => {
    const elGrupo = document.getElementById(`grupo-${codigoGrupo}`);
    if (elGrupo) {
      elGrupo.scrollIntoView({ behavior: 'smooth', block: 'start' });
      elGrupo.classList.add('border', 'border-2', 'border-dark', 'shadow');
      setTimeout(() => {
        elGrupo.classList.remove('border', 'border-2', 'border-dark', 'shadow');
      }, 2000);
    }
  }, 150);
}

// Navegar a Mis Asignaturas y hacer scroll directo hacia la tabla resumen de los 10 cursos mapeados
function irATablaCursosMapeados() {
  cargarVista('asignaturas_profesor');
  setTimeout(() => {
    const tablaCursos = document.getElementById('resumenCursosMapeadosDocente');
    if (tablaCursos) {
      tablaCursos.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 150);
}

// Redirigir dinámicamente a la página de la Ruta Académica según las 3 carreras de la BD
function irARutaAcademicaDeMiCarrera() {
  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  let carreraId = 2; // Por defecto LIGEE
  let vistaDestino = 'ligee'; 

  if (sesionGuardada) {
    try {
      const parsed = JSON.parse(sesionGuardada);
      carreraId = parseInt(parsed.carrera_id) || 2;
      
      if (carreraId === 1) {
        vistaDestino = 'tie';
      } else if (carreraId === 2) {
        vistaDestino = 'ligee';
      } else if (carreraId === 3) {
        vistaDestino = 'lcti';
      }
    } catch (e) {
      console.error("Error al leer la carrera del usuario para la redirección", e);
    }
  }

  cargarVista(vistaDestino);
}

// Redirigir a la vista de perfil y hacer scroll hacia la sección indicada
function irAPerfilSeccion(seccion) {
  cargarVista('perfil');
  
  setTimeout(() => {
    const idSeccion = seccion === 'completados' ? 'seccionCompletados' : 'seccionInsignias';
    const elemento = document.getElementById(idSeccion);
    if (elemento) {
      elemento.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 150);
}

// Redirigir a Mi Aprendizaje / Mis Asignaturas según el rol
function irASeccionPrincipalUsuario() {
  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  let rol = 'estudiante';
  if (sesionGuardada) {
    try {
      const parsed = JSON.parse(sesionGuardada);
      rol = (parsed.rol || 'estudiante').toLowerCase();
    } catch(e) {}
  }

  if (rol === 'profesor') {
    cargarVista('asignaturas_profesor');
  } else {
    cargarVista('aprendizaje');
  }
}

// Redirigir a Mi Aprendizaje y filtrar automáticamente por el ID de la carrera seleccionada
function filtrarPorCarreraYRedirigir(carreraId) {
  cargarVista('aprendizaje');
  
  setTimeout(() => {
    const selectCarrera = document.getElementById('filtroCarrera');
    if (selectCarrera) {
      selectCarrera.value = carreraId;
      if (typeof window.cargarAsignaciones === 'function') {
        window.cargarAsignaciones();
      }
    }
  }, 150);
}

// Redirigir a Mi Aprendizaje y filtrar por nombre de curso
function verEnAprendizaje(nombreCurso) {
  cargarVista('aprendizaje');
  
  setTimeout(() => {
    const inputBuscar = document.getElementById('inputBuscarCurso');
    if (inputBuscar) {
      inputBuscar.value = nombreCurso;
      if (typeof filtrarCursosLocalmente === 'function') {
        filtrarCursosLocalmente();
      }
    }
  }, 150);
}

function cargarVistaYCerrar(nombreVista) {
  cargarVista(nombreVista);
  cerrarPanelUsuario();
}

function togglePanelUsuario() {
  const panel = document.getElementById('panelUsuarioLateral');
  const backdrop = document.getElementById('backdropOscuro');
  if (!panel || !backdrop) return;

  if (typeof sincronizarDatosUsuarioUI === 'function') {
    sincronizarDatosUsuarioUI();
  }

  const isOpen = !panel.classList.contains('d-none');
  if (isOpen) {
    cerrarPanelUsuario();
  } else {
    backdrop.classList.remove('d-none');
    panel.classList.remove('d-none');
    setTimeout(() => {
      panel.style.transform = 'translateX(0)';
    }, 10);
  }
}

function cerrarPanelUsuario() {
  const panel = document.getElementById('panelUsuarioLateral');
  const backdrop = document.getElementById('backdropOscuro');
  if (!panel || !backdrop) return;

  panel.style.transform = 'translateX(100%)';
  backdrop.classList.add('d-none');
  setTimeout(() => {
    panel.classList.add('d-none');
  }, 300);
}

function hacerScrollA(idElemento) {
  const el = document.getElementById(idElemento);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Carga de Vistas HTML dinámicas desde /views/
async function cargarVista(nombreVista) {
  const contenedor = document.getElementById('contenedorModuloDinamico');
  if (!contenedor) return;

  try {
    if (!cacheVistas[nombreVista]) {
      const res = await fetch(`/views/${nombreVista}.html`);
      if (!res.ok) throw new Error(`Vista ${nombreVista} no encontrada`);
      cacheVistas[nombreVista] = await res.text();
    }

    contenedor.innerHTML = cacheVistas[nombreVista];
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (typeof sincronizarDatosUsuarioUI === 'function') {
      sincronizarDatosUsuarioUI();
    }

    setTimeout(async () => {
      if (nombreVista === 'aprendizaje') {
        if (typeof window.cargarCarrerasEnSelects === 'function') {
          await window.cargarCarrerasEnSelects();
        }
        if (typeof window.cargarAsignaciones === 'function') {
          window.cargarAsignaciones();
        }
        if (typeof renderizarCursosEnProgreso === 'function') {
          renderizarCursosEnProgreso();
        }
      } else if (nombreVista === 'inicio') {
        let listaGlobal = window.asignacionesGlobales || [];
        const enProgresoLocal = JSON.parse(localStorage.getItem('cursosEnProgresoEduMentor')) || [];
        const combinadas = [...enProgresoLocal, ...listaGlobal];
        if (typeof actualizarBannerProximosVencer === 'function') {
          actualizarBannerProximosVencer(combinadas);
        }
        if (typeof actualizarEstudianteProximosYProgreso === 'function') {
          actualizarEstudianteProximosYProgreso();
        }
      } else if (nombreVista === 'profesor') {
        if (typeof renderizarAsignacionesActivasProfesor === 'function') {
          renderizarAsignacionesActivasProfesor();
        }
        if (typeof renderizarTablaValidacionDocente === 'function') {
          renderizarTablaValidacionDocente();
        }
      } else if (nombreVista === 'admin') {
        if (typeof window.cargarDatosAdmin === 'function') {
          window.cargarDatosAdmin();
        }
      } else if (nombreVista === 'asignaturas_profesor') {
        if (typeof renderizarAsignacionesPorGrupo === 'function') {
          renderizarAsignacionesPorGrupo();
        }
        if (typeof window.cargarEstudiantesPorGruposDinamicos === 'function') {
          window.cargarEstudiantesPorGruposDinamicos();
        }
      } else if (nombreVista === 'perfil') {
        const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
        let usuarioActivo = {
            nombre: 'Carlos Gómez (Piloto)',
            email: 'estudiante.up@up.ac.pa',
            rol: 'estudiante',
            carrera_nombre: 'Licenciatura en Inf. para la Gestión Educ. y Empresarial',
            grupo_codigo: 'LIGEE01'
        };

        if (sesionGuardada) {
            try {
                const parsed = JSON.parse(sesionGuardada);
                usuarioActivo.nombre = parsed.nombre || parsed.name || usuarioActivo.nombre;
                usuarioActivo.email = parsed.email || parsed.correo || usuarioActivo.email;
                usuarioActivo.rol = (parsed.rol || 'estudiante').toLowerCase();
                usuarioActivo.carrera_nombre = parsed.carrera_nombre || parsed.carrera || usuarioActivo.carrera_nombre;
                usuarioActivo.grupo_codigo = parsed.grupo_codigo || parsed.grupo || usuarioActivo.grupo_codigo;
            } catch (e) {
                console.error("Error al parsear usuarioEduMentor", e);
            }
        }

        const tituloPerfil = document.getElementById('tituloVistaPerfil');
        const subtituloPerfil = document.getElementById('subtituloVistaPerfil');
        const nombreEl = document.getElementById('perfil-nombre');
        const emailEl = document.getElementById('perfil-email');
        const carreraEl = document.getElementById('perfil-carrera');
        const grupoEl = document.getElementById('perfil-grupo');
        const btnIrAprendizaje = document.getElementById('btnIrAprendizajeTexto');
        
        const tituloSeccionSecundaria = document.getElementById('tituloSeccionSecundaria');
        const contenedorSecundario = document.getElementById('contenedorSecundarioPerfil');

        if (usuarioActivo.rol === 'profesor') {
          if (tituloPerfil) tituloPerfil.innerText = 'Mi Perfil';
          if (subtituloPerfil) subtituloPerfil.innerText = 'Información institucional y supervisión docente en EduMentor - CRUSAM.';
          if (carreraEl) carreraEl.innerHTML = `<i class="bi bi-journal-code me-2"></i>Rol: <strong>Docente Tutor Asignado (2 Grupos)</strong>`;
          if (grupoEl) grupoEl.style.display = 'none';
          if (btnIrAprendizaje) btnIrAprendizaje.innerText = 'Ir a Mis Asignaturas';

          if (tituloSeccionSecundaria) {
            tituloSeccionSecundaria.innerHTML = '<i class="bi bi-people-fill me-2 text-primary"></i>Grupos Asignados';
          }

          if (contenedorSecundario) {
            contenedorSecundario.innerHTML = `
              <!-- Grupo 1: LIGEE01 (Matutino) -->
              <div class="col-md-6">
                  <div class="card border-0 shadow-sm p-4 bg-white h-100 border-start border-4 border-success">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                          <div>
                              <span class="badge bg-success px-2 py-1 mb-1">Grupo Activo (Matutino)</span>
                              <h4 class="fw-bold text-dark m-0">LIGEE01 - Lic. en Inf. para la Gestión Educ. y Empresarial</h4>
                          </div>
                          <div class="bg-success bg-opacity-10 text-success rounded-circle p-3">
                              <i class="bi bi-people-fill fs-4"></i>
                          </div>
                      </div>
                      <p class="text-muted small mb-3">Enfocado en sistemas de información gerencial, analítica de datos y gestión de proyectos.</p>
                      
                      <div class="bg-light p-3 rounded mb-3">
                          <div class="row text-center">
                              <div class="col-6 border-end">
                                  <span class="text-muted small d-block">Estudiantes (DBeaver)</span>
                                  <strong class="fs-5 text-success">5 Registrados (Con Piloto)</strong>
                              </div>
                              <div class="col-6">
                                  <span class="text-muted small d-block">Cursos Mapeados</span>
                                  <strong class="fs-5 text-success">5 Cursos</strong>
                              </div>
                          </div>
                      </div>

                      <div class="mt-auto">
                          <button class="btn btn-outline-success w-100 fw-semibold" onclick="irAGrupoAsignaturas('LIGEE01')">
                              <i class="bi bi-eye me-1"></i> Administrar Grupo LIGEE01
                          </button>
                      </div>
                  </div>
              </div>

              <!-- Grupo 2: TIE01 (Vespertino) -->
              <div class="col-md-6">
                  <div class="card border-0 shadow-sm p-4 bg-white h-100 border-start border-4 border-primary">
                      <div class="d-flex justify-content-between align-items-center mb-3">
                          <div>
                              <span class="badge bg-primary px-2 py-1 mb-1">Grupo Activo (Vespertino)</span>
                              <h4 class="fw-bold text-dark m-0">TIE01 - Tec. en Informática Educativa</h4>
                          </div>
                          <div class="bg-primary bg-opacity-10 text-primary rounded-circle p-3">
                              <i class="bi bi-people-fill fs-4"></i>
                          </div>
                      </div>
                      <p class="text-muted small mb-3">Carrera orientada al uso pedagógico de herramientas tecnológicas y diseño instruccional.</p>
                      
                      <div class="bg-light p-3 rounded mb-3">
                          <div class="row text-center">
                              <div class="col-6 border-end">
                                  <span class="text-muted small d-block">Estudiantes (DBeaver)</span>
                                  <strong class="fs-5 text-dark">5 Registrados</strong>
                              </div>
                              <div class="col-6">
                                  <span class="text-muted small d-block">Cursos Mapeados</span>
                                  <strong class="fs-5 text-primary">5 Cursos</strong>
                              </div>
                          </div>
                      </div>

                      <div class="mt-auto">
                          <button class="btn btn-outline-primary w-100 fw-semibold" onclick="irAGrupoAsignaturas('TIE01')">
                              <i class="bi bi-eye me-1"></i> Administrar Grupo TIE01
                          </button>
                      </div>
                  </div>
              </div>
            `;
          }

          if (typeof renderizarTablaValidacionDocentePerfil === 'function') {
            renderizarTablaValidacionDocentePerfil();
          } else if (typeof renderizarTablaValidacionDocente === 'function') {
            renderizarTablaValidacionDocente();
          }

        } else {
          if (tituloPerfil) tituloPerfil.innerText = 'Mi Perfil e Insignias';
          if (subtituloPerfil) subtituloPerfil.innerText = 'Información institucional y progreso del estudiante en EduMentor - CRUSAM.';
          if (carreraEl) carreraEl.innerHTML = `<i class="bi bi-journal-code me-2"></i>Carrera: <strong>${usuarioActivo.carrera_nombre}</strong>`;
          if (grupoEl) {
            grupoEl.style.display = 'block';
            grupoEl.innerHTML = `<i class="bi bi-people me-2"></i>Grupo: <strong>${usuarioActivo.grupo_codigo}</strong>`;
          }
          if (btnIrAprendizaje) btnIrAprendizaje.innerText = 'Ir a Mi Aprendizaje';
          if (tituloSeccionSecundaria) {
            tituloSeccionSecundaria.innerHTML = '<i class="bi bi-award-fill me-2 text-warning"></i>Insignias y Certificaciones Obtenidas';
          }

          if (typeof renderizarCursosCompletadosPerfil === 'function') {
            renderizarCursosCompletadosPerfil();
          }
        }

        if (nombreEl) nombreEl.textContent = usuarioActivo.nombre;
        if (emailEl) emailEl.innerHTML = `<i class="bi bi-envelope me-2"></i>${usuarioActivo.email}`;
      }
    }, 50);

  } catch (err) {
    console.error('Error al cargar la vista:', err);
    contenedor.innerHTML = `<div class="alert alert-danger text-center">Error al cargar el módulo <strong>${nombreVista}</strong>.</div>`;
  }
}

// Exponer en el ámbito global para la SPA
window.irAlInicioSegunRol = irAlInicioSegunRol;
window.manejarClickMisAsignaturas = manejarClickMisAsignaturas;
window.irASeccionPrincipalUsuario = irASeccionPrincipalUsuario;
window.irAGrupoAsignaturas = irAGrupoAsignaturas;
window.irATablaCursosMapeados = irATablaCursosMapeados;
window.irARutaAcademicaDeMiCarrera = irARutaAcademicaDeMiCarrera;
window.irAPerfilSeccion = irAPerfilSeccion;
window.verEnAprendizaje = verEnAprendizaje;
window.filtrarPorCarreraYRedirigir = filtrarPorCarreraYRedirigir;
window.cargarVista = cargarVista;
window.cargarVistaYCerrar = cargarVistaYCerrar;
window.togglePanelUsuario = togglePanelUsuario;
window.cerrarPanelUsuario = cerrarPanelUsuario;
window.hacerScrollA = hacerScrollA;