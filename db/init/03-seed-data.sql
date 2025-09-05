-- Seed data for Cortesia Vehicle Management System
-- This file populates the database with initial demo data

\echo 'Inserting seed data...'

-- Insert demo companies (example data only)
INSERT INTO entidades (entidad, cif, direccion, telefono, email, activo) VALUES
('DEMO MOTORS S.L.', 'B01234567', 'C/ Example Street 123, City', '900123456', 'info@example.com', true),
('EXAMPLE TRUCK S.L.', 'B76543210', 'Industrial Park, Example City', '900765432', 'contact@example.com', true),
('SAMPLE COMPANY', 'A55667788', 'Main Avenue 45, Example', '900551234', 'admin@example.com', true),
('TEST AUTOMOTIVE', 'B99887766', 'Commercial St 78, Test City', '900987654', 'info@example.com', true)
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
        ('John', 'Smith', 'Sales'),
        ('Jane', 'Johnson', 'Admin'),
        ('Mike', 'Williams', 'Manager'),
        ('Sarah', 'Brown', 'Sales')
) AS empleado_data(nombre, apellido, puesto)
WHERE e.cif IN ('B01234567', 'B76543210')
ON CONFLICT DO NOTHING;

-- Insert demo vehicles
INSERT INTO vehiculos (id_empresa, marca, modelo, matricula, estado, kms) VALUES
((SELECT id_empresa FROM entidades WHERE cif = 'B01234567'), 'Toyota', 'Corolla 1.8 Hybrid', '1234BCD', 'disponible', 15000),
((SELECT id_empresa FROM entidades WHERE cif = 'B01234567'), 'Ford', 'Focus 1.0 EcoBoost', '5678DEF', 'disponible', 22000),
((SELECT id_empresa FROM entidades WHERE cif = 'B76543210'), 'Volkswagen', 'Golf 1.4 TSI', '9012GHJ', 'disponible', 8500),
((SELECT id_empresa FROM entidades WHERE cif = 'B76543210'), 'Seat', 'León 1.5 TSI', '3456JKL', 'disponible', 12000),
((SELECT id_empresa FROM entidades WHERE cif = 'A55667788'), 'Peugeot', '308 1.2 PureTech', '7890MNP', 'disponible', 18000),
((SELECT id_empresa FROM entidades WHERE cif = 'A55667788'), 'Renault', 'Megane E-Tech', '2468PQR', 'disponible', 5000),
((SELECT id_empresa FROM entidades WHERE cif = 'B99887766'), 'Hyundai', 'i30 1.6 CRDi', '1357STW', 'disponible', 25000),
((SELECT id_empresa FROM entidades WHERE cif = 'B99887766'), 'Kia', 'Ceed 1.4 T-GDi', '9753VWX', 'disponible', 11000)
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

-- Insert a demo client and contract (example data only)
INSERT INTO clientes (nombre, apellido, dni, domicilio, poblacion, provincia, cp, telefono) VALUES
('John', 'Doe', '12345678A', 'Example Street 123', 'Sample City', 'Sample Province', '07001', '900555666')
ON CONFLICT DO NOTHING;

\echo 'Seed data inserted successfully!'
\echo 'Demo entities: 4 example companies, multiple employees, 8 vehicles, incident types, and 1 demo client';
