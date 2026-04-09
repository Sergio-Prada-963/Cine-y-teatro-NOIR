-- Schema for Cinema app

PRAGMA foreign_keys = ON;

-- Usuarios (clientes y administradores)
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    contrasena TEXT NOT NULL,
    rol TEXT NOT NULL CHECK(rol IN ('admin','cliente')),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Películas
CREATE TABLE IF NOT EXISTS peliculas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descripcion TEXT,
    duracion INTEGER,
    genero TEXT,
    clasificacion TEXT,
    imagen_url TEXT,
    trailer_url TEXT,
    estado TEXT NOT NULL CHECK(estado IN ('activa','inactiva')) DEFAULT 'activa'
);

-- Funciones (proyecciones)
CREATE TABLE IF NOT EXISTS funciones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pelicula_id INTEGER NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    sala TEXT,
    precio REAL NOT NULL DEFAULT 0,
    estado TEXT NOT NULL CHECK(estado IN ('disponible','cancelada')) DEFAULT 'disponible',
    FOREIGN KEY(pelicula_id) REFERENCES peliculas(id) ON DELETE CASCADE
);

-- Asientos (estructura fija de la sala)
CREATE TABLE IF NOT EXISTS asientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero INTEGER NOT NULL,
    fila TEXT,
    columna INTEGER,
    estado TEXT NOT NULL CHECK(estado IN ('activo','inactivo')) DEFAULT 'activo',
    UNIQUE(numero)
);

-- Tiquetes
CREATE TABLE IF NOT EXISTS tiquetes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT NOT NULL UNIQUE,
    usuario_id INTEGER,
    funcion_id INTEGER NOT NULL,
    fecha_compra TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    total REAL NOT NULL DEFAULT 0,
    estado TEXT NOT NULL CHECK(estado IN ('activo','usado','cancelado')) DEFAULT 'activo',
    FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    FOREIGN KEY(funcion_id) REFERENCES funciones(id) ON DELETE CASCADE
);

-- Detalle tiquete (m:n entre tiquetes y asientos)
CREATE TABLE IF NOT EXISTS detalle_tiquete (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tiquete_id INTEGER NOT NULL,
    asiento_id INTEGER NOT NULL,
    precio_unitario REAL NOT NULL DEFAULT 0,
    FOREIGN KEY(tiquete_id) REFERENCES tiquetes(id) ON DELETE CASCADE,
    FOREIGN KEY(asiento_id) REFERENCES asientos(id) ON DELETE RESTRICT,
    UNIQUE(tiquete_id, asiento_id),
    UNIQUE(asiento_id, tiquete_id)
);

-- Ensure a seat can't be sold twice for the same function by
-- enforcing uniqueness at insertion time through queries and the
-- UNIQUE constraint on detalle_tiquete combined with checks in the
-- application layer.
