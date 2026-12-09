-- 1. Eliminar tablas existentes para evitar conflictos de claves foráneas previas
DROP TABLE IF EXISTS solicitudes_cursos_externos CASCADE;
DROP TABLE IF EXISTS progreso_estudiante CASCADE;
DROP TABLE IF EXISTS asignaciones CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS grupos CASCADE;
DROP TABLE IF EXISTS carreras CASCADE;

-- 2. Crear Tabla de Carreras
CREATE TABLE carreras (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL
);

-- 3. Crear Tabla de Grupos (LIGEE01, LIGEE02, TIE01, TIE02)
CREATE TABLE grupos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    carrera_id INT NOT NULL REFERENCES carreras(id) ON DELETE CASCADE
);

-- 4. Crear Tabla de Usuarios
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol VARCHAR(30) DEFAULT 'estudiante',
    carrera_id INT NULL REFERENCES carreras(id) ON DELETE SET NULL,
    grupo_id INT NULL REFERENCES grupos(id) ON DELETE SET NULL
);

-- 5. Crear Tabla de Asignaciones
CREATE TABLE asignaciones (
    id SERIAL PRIMARY KEY,
    carrera_id INT NOT NULL REFERENCES carreras(id) ON DELETE CASCADE,
    titulo VARCHAR(200) NOT NULL,
    proveedor VARCHAR(100) NOT NULL,
    materia_relacionada VARCHAR(150),
    descripcion TEXT,
    horas_estimadas INT DEFAULT 1,
    tipo_recurso VARCHAR(50) DEFAULT 'Curso',
    fecha_limite DATE
);

-- 6. Crear Tabla de Progreso Estudiantil
CREATE TABLE progreso_estudiante (
    id SERIAL PRIMARY KEY,
    estudiante_id INT REFERENCES usuarios(id) ON DELETE CASCADE,
    asignacion_id INT REFERENCES asignaciones(id) ON DELETE CASCADE,
    estado VARCHAR(20) DEFAULT 'inscrito' CHECK (estado IN ('inscrito', 'iniciado', 'completado')),
    porcentaje INT DEFAULT 0,
    fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(estudiante_id, asignacion_id)
);

-- 7. Crear Tabla de Solicitudes de Cursos Externos (Nueva funcionalidad)
CREATE TABLE solicitudes_cursos_externos (
    id SERIAL PRIMARY KEY,
    usuario_id INT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nombre_curso VARCHAR(200) NOT NULL,
    proveedor VARCHAR(150) NOT NULL,
    url_curso TEXT,
    horas_estimadas INT,
    justificacion TEXT,
    evidencia_url TEXT,
    estado VARCHAR(20) DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
    comentario_admin TEXT,
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_revision TIMESTAMP
);

-- ========================================================
-- POBLAR DATOS INICIALES
-- ========================================================

-- Carreras
INSERT INTO carreras (id, codigo, nombre) VALUES
(1, 'TIE', 'Tec. en Informática Educativa.'),
(2, 'LIGEE', 'Lic. en Informática para la Gestión Educ. y Empresarial.'),
(3, 'LCTI', 'Lic. en Ciberseguridad de las Tecnologías de la Información.');

-- Grupos (Corregidos TIE01 y TIE02 alineados correctamente)
INSERT INTO grupos (id, codigo, nombre, carrera_id) VALUES
(1, 'LIGEE01', 'Grupo 2.1 - Gestión Educ. y Empresarial (Matutino)', 2),
(2, 'LIGEE02', 'Grupo 2.2 - Gestión Educ. y Empresarial (Vespertino)', 2),
(3, 'TIE01', 'Grupo 1.1 - Informática Educativa (Matutino)', 1),
(4, 'TIE02', 'Grupo 1.2 - Informática Educativa (Vespertino)', 1);

-- Usuarios (10 Estudiantes LIGEE con Carlos Gómez como Piloto, Profesor y Admin)
INSERT INTO usuarios (id, nombre, email, password, rol, carrera_id, grupo_id) VALUES
(1, 'Carlos Gómez (Piloto)', 'estudiante.up@up.ac.pa', '123456', 'estudiante', 2, 1),
(2, 'María Fernández', 'maria.fernandez@up.ac.pa', '123456', 'estudiante', 2, 1),
(3, 'Juan Delgado', 'juan.delgado@up.ac.pa', '123456', 'estudiante', 2, 1),
(4, 'Ana Lucía Torres', 'ana.torres@up.ac.pa', '123456', 'estudiante', 2, 1),
(5, 'Roberto Castillo', 'roberto.castillo@up.ac.pa', '123456', 'estudiante', 2, 1),
(6, 'Sofia Rodríguez', 'sofia.rodriguez@up.ac.pa', '123456', 'estudiante', 2, 2),
(7, 'Diego Morales', 'diego.morales@up.ac.pa', '123456', 'estudiante', 2, 2),
(8, 'Elena Martínez', 'elena.martinez@up.ac.pa', '123456', 'estudiante', 2, 2),
(9, 'Fernando Ríos', 'fernando.rios@up.ac.pa', '123456', 'estudiante', 2, 2),
(10, 'Gabriela Mendoza', 'gabriela.mendoza@up.ac.pa', '123456', 'estudiante', 2, 2),
(201, 'Profesor CRUSAM', 'profesor.up@up.ac.pa', '123456', 'profesor', NULL, NULL),
(301, 'Administrador CRUSAM', 'admin.up@up.ac.pa', '123456', 'administrador', NULL, NULL);

-- Asignaciones
INSERT INTO asignaciones (carrera_id, titulo, proveedor, materia_relacionada, descripcion, horas_estimadas, tipo_recurso, fecha_limite) VALUES
(3, 'AWS Academy Cloud Foundations', 'AWS Academy', 'Infraestructura de Nube y Redes', 'Fundamentos de arquitectura y servicios globales de computación en la nube.', 40, 'Curso', '2026-11-10'),
(3, 'Introduction to Cybersecurity', 'Netacad', 'Introducción a la Ciberseguridad', 'Principios fundamentales de ciberseguridad, privacidad de datos y protección institucional.', 15, 'Curso', '2026-10-28'),
(3, 'IBM Cybersecurity Analyst Certificate', 'IBM Skills', 'Seguridad en Sistemas Operativos y Redes', 'Análisis de amenazas, seguridad en redes y gestión de incidentes tecnológicos.', 40, 'Curso', '2026-10-30'),
(2, 'Google Cloud Digital Leader', 'Google Skills', 'Sistemas de Información Gerencial', 'Conceptos fundamentales de la nube, transformación digital y estrategia de negocio.', 12, 'Curso', '2026-10-22'),
(2, 'IBM Enterprise Data Science', 'IBM Skills', 'Bases de Datos Aplicadas', 'Análisis de datos aplicado a la toma de decisiones gerenciales.', 18, 'Curso', '2026-10-28'),
(2, 'Get Connected & Digital Literacy', 'Netacad', 'Herramientas Colaborativas y Productividad', 'Alfabetización digital, herramientas colaborativas y gestión de contenido interactivo.', 10, 'Curso', NULL),
(1, 'Netacad Python Essentials 1', 'Netacad', 'Lógica de Programación y Algoritmos', 'Fundamentos de programación en Python aplicados a la creación de recursos educativos interactivos.', 30, 'Curso', '2026-10-24'),
(1, 'Google Educator Level 1 Essentials', 'Google Skills', 'Tecnología Educativa y Aulas Virtuales', 'Uso pedagógico de herramientas de Google Workspace en el aula y entornos virtuales.', 15, 'Curso', '2026-10-20');

-- Ajustar secuencias automáticas de Postgres
SELECT setval('carreras_id_seq', (SELECT MAX(id) FROM carreras));
SELECT setval('grupos_id_seq', (SELECT MAX(id) FROM grupos));
SELECT setval('usuarios_id_seq', (SELECT MAX(id) FROM usuarios));
SELECT setval('asignaciones_id_seq', (SELECT MAX(id) FROM asignaciones));