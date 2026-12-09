#  EduMentor — Plataforma de Gestión de Tutorías y Seguimiento Académico (CRUSAM)

**EduMentor** es una aplicación web *full-stack* diseñada para centralizar, asignar y supervisar el progreso académico y las tutorías de los estudiantes del **Centro Regional Universitario de San Miguelito (CRUSAM) — Universidad de Panamá**.

**Demostración en vivo (Producción):** [https://edumentor-aeea.onrender.com](https://edumentor-aeea.onrender.com)

---

##  Descripción General y Arquitectura de Roles

El sistema implementa una arquitectura cliente-servidor basada en una **API REST** conectada a una base de datos relacional en **PostgreSQL**, con control de acceso y vistas diferenciadas según el perfil institucional:

* ** Administrador:** Control total sobre la gestión de usuarios (registro y administración de cuentas), gestión centralizada de asignaciones académicas (creación, edición y eliminación) y revisión/aprobación de solicitudes de cursos externos.
* ** Profesor:** Perfil orientado a la **supervisión y validación académica en modo lectura**, con acceso al seguimiento del rendimiento de los grupos asignados y revisión del avance estudiantil.
* ** Estudiante:** Acceso a su panel personalizado de asignaciones por carrera y grupo, registro de avance porcentual y envío de solicitudes para validación de cursos externos.

###  Carreras y Grupos Integrados
* **TIE:** Técnico en Informática Educativa (`TIE01`, `TIE02`)
* **LIGEE:** Licenciatura en Informática para la Gestión Educativa y Empresarial (`LIGEE01`, `LIGEE02`)
* **LCTI:** Licenciatura en Ciberseguridad de las Tecnologías de la Información (`LCTI01`)

---

##  Stack y Entornos de Desarrollo

| Capa / Herramienta | Tecnología | Función en el Proyecto |
| :--- | :--- | :--- |
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla) | Interfaz responsiva y consumo de endpoints REST |
| **Backend** | Node.js + Express (`v4.19.2`) | Servidor web, enrutamiento API REST y lógica de negocio |
| **Base de Datos** | PostgreSQL (`pg v8.11.5`) | Persistencia relacional, integridad referencial y vistas de progreso |
| **Contenedores** | Docker & Docker Compose | Estandarización del entorno local y despliegue en la nube |
| **Entorno Local** | Visual Studio Code, WSL, XAMPP, DBeaver | Desarrollo, gestión de servidor local y administración SQL |
| **Cloud Hosting** | Render (Web Service + Managed PostgreSQL) | Despliegue continuo desde GitHub con soporte SSL |

---

##  Estructura del Proyecto

```text
edumentor/
├── public/                 # Archivos estáticos del frontend (HTML, CSS, JS)
│   ├── css/                # Hojas de estilo
│   ├── js/                 # Lógica del cliente (admin.js, profesor.js, estudiante.js, api.js, auth.js)
│   └── views/              # Vistas modulares por rol y carrera
├── src/
│   ├── config/
│   │   └── db.js           # Pool de conexión PostgreSQL (soporte local y DATABASE_URL con SSL)
│   ├── controllers/        # Controladores de la lógica de negocio
│   └── routes/             # Definición de rutas de la API REST
├── Dockerfile              # Imagen del contenedor de la aplicación Node.js
├── docker-compose.yml      # Orquestación local de servicios (App + PostgreSQL)
├── init.sql                # Script de creación de esquema, tablas y datos iniciales
├── index.js                # Punto de entrada del servidor Express
├── package.json            # Dependencias y scripts de ejecución
└── README.md               # Documentación del proyecto