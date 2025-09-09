-- Users and Authentication System
-- This creates the users table and authentication system

-- Create users table
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100),
    rol VARCHAR(20) DEFAULT 'user' CHECK (rol IN ('admin', 'user')),
    activo BOOLEAN DEFAULT TRUE,
    ultimo_login TIMESTAMP,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create sessions table for session management
CREATE TABLE IF NOT EXISTS sesiones (
    id_sesion SERIAL PRIMARY KEY,
    id_usuario INTEGER REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expira_en TIMESTAMP NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_usuarios_username ON usuarios(username);
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_sesiones_token ON sesiones(token);
CREATE INDEX IF NOT EXISTS idx_sesiones_usuario ON sesiones(id_usuario);
CREATE INDEX IF NOT EXISTS idx_sesiones_expira ON sesiones(expira_en);

-- Insert root admin user (password: 'admin123' - CHANGE THIS IN PRODUCTION!)
-- Password hash for 'admin123' using bcrypt
INSERT INTO usuarios (username, email, password_hash, nombre, apellido, rol) 
VALUES (
    'admin', 
    'admin@cortesia.com', 
    '$2b$10$AntQubJTTburPsKAIs.Y3Ok1O3unHVS3rDS56JnWT43JJjG2IX3hS', 
    'Administrador', 
    'Sistema', 
    'admin'
) ON CONFLICT (username) DO NOTHING;

-- Clean up expired sessions function
CREATE OR REPLACE FUNCTION limpiar_sesiones_expiradas()
RETURNS void AS $$
BEGIN
    DELETE FROM sesiones WHERE expira_en < NOW();
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE usuarios IS 'Tabla de usuarios del sistema con autenticación';
COMMENT ON TABLE sesiones IS 'Tabla de sesiones activas para control de autenticación';
COMMENT ON FUNCTION limpiar_sesiones_expiradas() IS 'Función para limpiar sesiones expiradas';
