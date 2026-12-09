// Módulo de Autenticación, Control de Sesión y Sincronización de Usuario (EduMentor - CRUSAM)

async function iniciarSesion(event) {
  if (event) event.preventDefault();

  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const alertLogin = document.getElementById('alertLogin');

  if (alertLogin) alertLogin.classList.add('d-none');

  try {
    const data = await API.login(email, password);
    const usuario = data.usuario || data;
    
    if (!usuario || !usuario.rol) {
      throw new Error('No se pudo determinar el rol del usuario autenticado.');
    }

    sessionStorage.setItem('usuarioEduMentor', JSON.stringify(usuario));
    mostrarDashboard(usuario);
  } catch (error) {
    if (alertLogin) {
      alertLogin.innerText = error.message || 'Credenciales inválidas. Verifica tu correo y contraseña.';
      alertLogin.classList.remove('d-none');
    }
  }
}

function loginConGoogle() {
  alert('Iniciando sesión con el servicio institucional de Google UP...');
  const usuarioGoogle = {
    id: 1,
    nombre: 'Carlos Gómez (Piloto)',
    email: 'estudiante.up@up.ac.pa',
    rol: 'estudiante'
  };
  
  sessionStorage.setItem('usuarioEduMentor', JSON.stringify(usuarioGoogle));
  mostrarDashboard(usuarioGoogle);
}

function verificarSesionExistente() {
  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  if (sesionGuardada) {
    try {
      const usuario = JSON.parse(sesionGuardada);
      if (usuario && usuario.rol) {
        mostrarDashboard(usuario);
      }
    } catch (e) {
      console.error("Error al leer la sesión guardada", e);
      sessionStorage.removeItem('usuarioEduMentor');
    }
  }
}

// Sincronizar datos y construir dinámicamente el menú lateral según el rol del usuario
function sincronizarDatosUsuarioUI() {
  const sesionGuardada = sessionStorage.getItem('usuarioEduMentor');
  
  let usuario = {
      nombre: 'Carlos Gómez (Piloto)',
      email: 'estudiante.up@up.ac.pa',
      rol: 'estudiante',
      carrera_id: 2,
      carrera_nombre: 'Licenciatura en Informática para la Educación y Empresas',
      grupo_codigo: 'LIGEE01'
  };

  if (sesionGuardada) {
    try {
      const parsed = JSON.parse(sesionGuardada);
      usuario.nombre = parsed.nombre || parsed.name || usuario.nombre;
      usuario.email = parsed.email || parsed.correo || usuario.email;
      usuario.rol = parsed.rol || usuario.rol;
      usuario.carrera_id = parsed.carrera_id || usuario.carrera_id;
      usuario.carrera_nombre = parsed.carrera_nombre || parsed.carrera || usuario.carrera_nombre;
      usuario.grupo_codigo = parsed.grupo_codigo || parsed.grupo || usuario.grupo_codigo;
    } catch (e) {
      console.error("Error al parsear usuarioEduMentor en UI", e);
    }
  }

  const elUserNombre = document.getElementById('userNombre');
  if (elUserNombre) elUserNombre.innerText = usuario.nombre;

  const elDrawerNombre = document.getElementById('drawerNombre');
  if (elDrawerNombre) elDrawerNombre.innerText = usuario.nombre;

  const elDrawerEmail = document.getElementById('drawerEmail');
  if (elDrawerEmail) elDrawerEmail.innerText = usuario.email;

  const rolStr = (usuario.rol || 'estudiante').toLowerCase();

  const elDrawerRol = document.getElementById('drawerRol');
  if (elDrawerRol) {
    elDrawerRol.innerText = rolStr.toUpperCase();
    if (rolStr === 'profesor') {
      elDrawerRol.className = 'badge bg-dark text-white';
    } else if (rolStr === 'administrador') {
      elDrawerRol.className = 'badge bg-danger text-white';
    } else {
      elDrawerRol.className = 'badge bg-primary text-white';
    }
  }

  // Renderizar menú lateral según el rol (Administrador vs Docente/Estudiante)
  const menuContenedor = document.getElementById('menuLateralDinamico');
  if (menuContenedor) {
    if (rolStr === 'administrador') {
      menuContenedor.innerHTML = `
        <div class="text-uppercase text-muted fw-bold small mb-2">Panel Admin</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="irAlInicioSegunRol(); cerrarPanelUsuario();">
          <i class="fa-solid fa-house me-2 text-danger"></i> Control Institucional
        </a>

        <div class="text-uppercase text-muted fw-bold small mt-3 mb-2">Ayuda y Recursos</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('soporte')">
          <i class="fa-solid fa-headset me-2 text-secondary"></i> Soporte Técnico
        </a>
      `;
    } else if (rolStr === 'profesor') {
      menuContenedor.innerHTML = `
        <div class="text-uppercase text-muted fw-bold small mb-2">Dashboard</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="irAlInicioSegunRol(); cerrarPanelUsuario();">
          <i class="fa-solid fa-house me-2 text-primary"></i> Inicio
        </a>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="manejarClickMisAsignaturas()">
          <i class="fa-solid fa-book-bookmark me-2 text-primary"></i> Mis Asignaturas
        </a>

        <div class="text-uppercase text-muted fw-bold small mt-3 mb-2">Mi Cuenta</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('perfil')">
          <i class="fa-solid fa-id-card me-2 text-primary"></i> Mi Perfil
        </a>

        <div class="text-uppercase text-muted fw-bold small mt-3 mb-2">Ayuda y Recursos</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('materiales')">
          <i class="fa-solid fa-book-open me-2 text-secondary"></i> Material de Apoyo
        </a>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('soporte')">
          <i class="fa-solid fa-headset me-2 text-secondary"></i> Soporte Técnico
        </a>
      `;
    } else {
      // Estudiante
      menuContenedor.innerHTML = `
        <div class="text-uppercase text-muted fw-bold small mb-2">Dashboard</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="irAlInicioSegunRol(); cerrarPanelUsuario();">
          <i class="fa-solid fa-house me-2 text-primary"></i> Inicio
        </a>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="manejarClickMisAsignaturas()">
          <i class="fa-solid fa-book-bookmark me-2 text-primary"></i> Mi Aprendizaje
        </a>

        <div class="text-uppercase text-muted fw-bold small mt-3 mb-2">Mi Cuenta</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('perfil')">
          <i class="fa-solid fa-id-card me-2 text-primary"></i> Mi Perfil e Insignias
        </a>

        <div class="text-uppercase text-muted fw-bold small mt-3 mb-2">Ayuda y Recursos</div>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('materiales')">
          <i class="fa-solid fa-book-open me-2 text-secondary"></i> Material de Apoyo
        </a>
        <a href="#" class="list-group-item list-group-item-action border-0 px-2 py-2.5 rounded mb-1 text-dark fw-semibold" onclick="cargarVistaYCerrar('soporte')">
          <i class="fa-solid fa-headset me-2 text-secondary"></i> Soporte Técnico
        </a>
      `;
    }
  }
}

async function mostrarDashboard(usuario) {
  const pantallaLogin = document.getElementById('pantallaLogin');
  const pantallaDashboard = document.getElementById('pantallaDashboard');
  
  if (pantallaLogin) pantallaLogin.classList.add('d-none');
  if (pantallaDashboard) pantallaDashboard.classList.remove('d-none');

  sincronizarDatosUsuarioUI();

  if (typeof cargarCarrerasEnSelects === 'function') {
    cargarCarrerasEnSelects();
  }

  if (typeof cargarVista === 'function') {
    const rolStr = (usuario.rol || 'estudiante').toLowerCase();
    if (rolStr === 'profesor') {
      await cargarVista('profesor');
    } else if (rolStr === 'administrador') {
      await cargarVista('admin');
    } else {
      await cargarVista('inicio');
    }
  }

  if (typeof cargarAsignaciones === 'function') {
    cargarAsignaciones();
  }
}

function cerrarSesion() {
  sessionStorage.removeItem('usuarioEduMentor');
  localStorage.removeItem('usuarioEduMentor');
  
  const pantallaLogin = document.getElementById('pantallaLogin');
  const pantallaDashboard = document.getElementById('pantallaDashboard');

  if (pantallaDashboard) pantallaDashboard.classList.add('d-none');
  if (pantallaLogin) pantallaLogin.classList.remove('d-none');

  if (typeof cerrarPanelUsuario === 'function') {
    cerrarPanelUsuario();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  sincronizarDatosUsuarioUI();
});

// Exponer globalmente
window.iniciarSesion = iniciarSesion;
window.loginConGoogle = loginConGoogle;
window.verificarSesionExistente = verificarSesionExistente;
window.sincronizarDatosUsuarioUI = sincronizarDatosUsuarioUI;
window.mostrarDashboard = mostrarDashboard;
window.cerrarSesion = cerrarSesion;