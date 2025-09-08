-- Migration: Add contract images table
-- Description: Creates table to store contract images with metadata

CREATE TABLE IF NOT EXISTS contrato_imagenes (
    id_imagen BIGSERIAL PRIMARY KEY,
    id_contrato BIGINT NOT NULL REFERENCES contratos(id_contrato) ON DELETE CASCADE,
    tipo_imagen TEXT NOT NULL CHECK (tipo_imagen IN ('antes', 'despues', 'danos', 'general')),
    filename TEXT NOT NULL,
    descripcion TEXT,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Add index for faster queries by contract
CREATE INDEX IF NOT EXISTS idx_contrato_imagenes_id_contrato ON contrato_imagenes(id_contrato);

-- Add index for filtering by type
CREATE INDEX IF NOT EXISTS idx_contrato_imagenes_tipo ON contrato_imagenes(tipo_imagen);

-- Add index for sorting by creation date
CREATE INDEX IF NOT EXISTS idx_contrato_imagenes_creado_en ON contrato_imagenes(creado_en);
