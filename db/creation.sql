CREATE SCHEMA IF NOT EXISTS contratos;
matricula TEXT NOT NULL UNIQUE,
estado TEXT NOT NULL DEFAULT 'disponible',
kms INTEGER,
creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
CONSTRAINT chk_estado CHECK (estado in ('disponible','no disponible')),
CONSTRAINT chk_matricula_es CHECK (matricula ~ '^[0-9]{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$')
);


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


CREATE TABLE IF NOT EXISTS tipo_incidencias (
id_tipo BIGSERIAL PRIMARY KEY,
descripcion TEXT NOT NULL UNIQUE
);


CREATE TABLE IF NOT EXISTS incidencias (
id_incidencia BIGSERIAL PRIMARY KEY,
id_contrato BIGINT NOT NULL REFERENCES contratos(id_contrato) ON DELETE CASCADE,
id_tipo BIGINT NOT NULL REFERENCES tipo_incidencias(id_tipo),
comentarios TEXT,
creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);


CREATE INDEX IF NOT EXISTS idx_contratos_fecha_inicio ON contratos(fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_contratos_activos ON contratos(id_vehiculo) WHERE fecha_realfin IS NULL;
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON clientes(LOWER(nombre));
CREATE INDEX IF NOT EXISTS idx_vehiculos_matricula ON vehiculos(matricula);


CREATE OR REPLACE VIEW v_contratos_activos AS
SELECT c.id_contrato, c.fecha_inicio, c.fecha_prevfin, c.id_cliente, cl.nombre, cl.apellido,
c.id_vehiculo, v.matricula, v.modelo,
e.entidad AS empresa
FROM contratos c
JOIN clientes cl ON cl.id_cliente = c.id_cliente
JOIN vehiculos v ON v.id_vehiculo = c.id_vehiculo
JOIN entidades e ON e.id_empresa = c.id_empresa
WHERE c.fecha_realfin IS NULL;


CREATE OR REPLACE VIEW v_vehiculos_disponibles AS
SELECT v.*
FROM vehiculos v
LEFT JOIN v_contratos_activos ca ON ca.id_vehiculo = v.id_vehiculo
WHERE v.estado = 'disponible' AND ca.id_vehiculo IS NULL;


-- Semillas opcionales (example data only)
INSERT INTO entidades (entidad, cif) VALUES
('DEMO MOTORS S.L.', 'B01234567'),
('EXAMPLE TRUCK S.L.', 'B76543210'),
('SAMPLE COMPANY', 'A55667788')
ON CONFLICT (cif) DO NOTHING;