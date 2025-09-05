-- Seed data for Cortesia Vehicle Management System
-- This file populates the database with initial demo data

\echo 'Inserting seed data...'

-- Insert demo companies
INSERT INTO entidades (entidad, cif, direccion, telefono, email, activo) VALUES
('MOLL MOTORS S.L.', 'B01234567', 'C/ Industrial 123, Palma', '971123456', 'info@mollmotors.es', true),
('VALSUR TRUCK S.L.', 'B76543210', 'Pol. Industrial Sur, Sevilla', '954765432', 'contacto@valsur.es', true),
('COMESA', 'A55667788', 'Avda. Principal 45, Madrid', '915551234', 'admin@comesa.es', true),
('AUTOMOCION BALEAR', 'B99887766', 'C/ Comercial 78, Ibiza', '971987654', 'info@automocionbalear.es', true)
ON CONFLICT (cif) DO NOTHING;

-- Insert demo employees
INSERT INTO empleados (id_empresa, nombre, apellido, puesto, activo)
SELECT 
    e.id_empresa,
    empleado_data.nombre,
    empleado_data.apellido,
    empleado_data.puesto,
    true
FROM entidades e
CROSS JOIN (
    VALUES 
        ('Juan', 'García', 'Comercial'),
        ('María', 'López', 'Administrativo'),
        ('Carlos', 'Martín', 'Gerente'),
        ('Ana', 'Ruiz', 'Comercial')
) AS empleado_data(nombre, apellido, puesto)
WHERE e.cif IN ('B01234567', 'B76543210')
ON CONFLICT DO NOTHING;

-- Insert demo vehicles
INSERT INTO vehiculos (marca, modelo, matricula, estado, kms) VALUES
('Toyota', 'Corolla 1.8 Hybrid', '1234ABC', 'disponible', 15000),
('Ford', 'Focus 1.0 EcoBoost', '5678DEF', 'disponible', 22000),
('Volkswagen', 'Golf 1.4 TSI', '9012GHI', 'disponible', 8500),
('Seat', 'León 1.5 TSI', '3456JKL', 'disponible', 12000),
('Peugeot', '308 1.2 PureTech', '7890MNO', 'disponible', 18000),
('Renault', 'Megane E-Tech', '2468PQR', 'disponible', 5000),
('Hyundai', 'i30 1.6 CRDi', '1357STU', 'disponible', 25000),
('Kia', 'Ceed 1.4 T-GDi', '9753VWX', 'disponible', 11000)
ON CONFLICT (matricula) DO NOTHING;

-- Insert incident types
INSERT INTO tipo_incidencias (descripcion) VALUES
('Daño exterior'),
('Avería mecánica'),
('Problema eléctrico'),
('Neumático'),
('Accidente'),
('Robo/Hurto'),
('Otros')
ON CONFLICT (descripcion) DO NOTHING;

-- Insert a demo client and contract (optional)
INSERT INTO clientes (nombre, apellido, dni, domicilio, poblacion, provincia, cp, telefono) VALUES
('Pedro', 'Sánchez', '12345678A', 'C/ Mayor 123', 'Palma', 'Baleares', '07001', '971555666')
ON CONFLICT DO NOTHING;

\echo 'Seed data inserted successfully!'
\echo 'Demo entities: 4 companies, multiple employees, 8 vehicles, incident types, and 1 demo client';
