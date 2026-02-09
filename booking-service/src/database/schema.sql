-- Migración inicial para Booking Service
-- Este script crea la tabla de reservas en PostgreSQL

CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id VARCHAR(255) NOT NULL,
  fecha TIMESTAMP NOT NULL,
  servicio VARCHAR(255) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'cancelada')),
  cancelada_en TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_estado ON bookings(estado);
CREATE INDEX IF NOT EXISTS idx_bookings_fecha ON bookings(fecha);
CREATE INDEX IF NOT EXISTS idx_bookings_cancelada_en ON bookings(cancelada_en);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para actualizar updated_at
DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Comentarios en la tabla
COMMENT ON TABLE bookings IS 'Tabla de reservas del sistema';
COMMENT ON COLUMN bookings.id IS 'Identificador único de la reserva (UUID)';
COMMENT ON COLUMN bookings.user_id IS 'ID del usuario que realizó la reserva';
COMMENT ON COLUMN bookings.fecha IS 'Fecha y hora de la reserva';
COMMENT ON COLUMN bookings.servicio IS 'Nombre del servicio reservado';
COMMENT ON COLUMN bookings.estado IS 'Estado de la reserva: activo o cancelada';
COMMENT ON COLUMN bookings.cancelada_en IS 'Fecha y hora de cancelación (null si está activa)';
