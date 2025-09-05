-- Complete Database Schema for Cortesia Vehicle Management System
-- This file creates all necessary tables, constraints, indexes and views

\echo 'Creating main database tables...'

-- Companies/Organizations table
CREATE TABLE IF NOT EXISTS entidades (
    id_empresa BIGSERIAL PRIMARY KEY,
    entidad TEXT NOT NULL,
    cif TEXT NOT NULL UNIQUE,
    direccion TEXT,
    telefono TEXT,
    email TEXT,
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Clients table  
CREATE TABLE IF NOT EXISTS clientes (
    id_cliente BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    apellido TEXT,
    dni TEXT,
    domicilio TEXT,
    poblacion TEXT,
    provincia TEXT,
    cp TEXT,
    telefono TEXT,
    email TEXT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Employees table
CREATE TABLE IF NOT EXISTS empleados (
    id_empleado BIGSERIAL PRIMARY KEY,
    id_empresa BIGINT NOT NULL REFERENCES entidades(id_empresa),
    nombre TEXT NOT NULL,
    apellido TEXT,
    puesto TEXT,
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Vehicles table
CREATE TABLE IF NOT EXISTS vehiculos (
    id_vehiculo BIGSERIAL PRIMARY KEY,
    id_empresa BIGINT REFERENCES entidades(id_empresa),
    marca TEXT,
    modelo TEXT NOT NULL,
    matricula TEXT NOT NULL UNIQUE,
    estado TEXT NOT NULL DEFAULT 'disponible',
    kms INTEGER,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_estado CHECK (estado IN ('disponible','no disponible','vendido')),
    CONSTRAINT chk_matricula_es CHECK (matricula ~ '^[0-9]{4}[A-Z]{3}$')
);

-- Contracts table
CREATE TABLE IF NOT EXISTS contratos (
    id_contrato BIGSERIAL PRIMARY KEY,
    id_empresa BIGINT NOT NULL REFERENCES entidades(id_empresa),
    id_cliente BIGINT NOT NULL REFERENCES clientes(id_cliente),
    id_vehiculo BIGINT NOT NULL REFERENCES vehiculos(id_vehiculo),
    id_empleado BIGINT REFERENCES empleados(id_empleado),
    fecha_inicio DATE NOT NULL,
    fecha_prevfin DATE NOT NULL,
    fecha_realfin DATE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_fechas_validas CHECK (fecha_prevfin >= fecha_inicio),
    CONSTRAINT chk_fechas_devolucion CHECK (fecha_realfin IS NULL OR fecha_realfin >= fecha_inicio)
);

-- Incident types table
CREATE TABLE IF NOT EXISTS tipo_incidencias (
    id_tipo BIGSERIAL PRIMARY KEY,
    descripcion TEXT NOT NULL UNIQUE
);

-- Incidents table
CREATE TABLE IF NOT EXISTS incidencias (
    id_incidencia BIGSERIAL PRIMARY KEY,
    id_contrato BIGINT NOT NULL REFERENCES contratos(id_contrato) ON DELETE CASCADE,
    id_tipo BIGINT NOT NULL REFERENCES tipo_incidencias(id_tipo),
    comentarios TEXT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

\echo 'Creating indexes for performance...'

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_contratos_fecha_inicio ON contratos(fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_contratos_activos ON contratos(id_vehiculo) WHERE fecha_realfin IS NULL;
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(LOWER(nombre));
CREATE INDEX IF NOT EXISTS idx_vehiculos_matricula ON vehiculos(matricula);
CREATE INDEX IF NOT EXISTS idx_vehiculos_estado ON vehiculos(estado);
CREATE INDEX IF NOT EXISTS idx_entidades_activo ON entidades(activo) WHERE activo = true;

\echo 'Creating database views...'

-- Active contracts view
CREATE OR REPLACE VIEW v_contratos_activos AS
SELECT 
    c.id_contrato, 
    c.fecha_inicio, 
    c.fecha_prevfin, 
    c.id_cliente, 
    cl.nombre, 
    cl.apellido,
    c.id_vehiculo, 
    v.matricula, 
    v.modelo,
    v.marca,
    e.entidad AS empresa,
    c.creado_en
FROM contratos c
JOIN clientes cl ON cl.id_cliente = c.id_cliente
JOIN vehiculos v ON v.id_vehiculo = c.id_vehiculo
JOIN entidades e ON e.id_empresa = c.id_empresa
WHERE c.fecha_realfin IS NULL;

-- Available vehicles view
CREATE OR REPLACE VIEW v_vehiculos_disponibles AS
SELECT v.*
FROM vehiculos v
LEFT JOIN v_contratos_activos ca ON ca.id_vehiculo = v.id_vehiculo
WHERE v.estado = 'disponible' AND ca.id_vehiculo IS NULL;

\echo 'Database schema created successfully!'
