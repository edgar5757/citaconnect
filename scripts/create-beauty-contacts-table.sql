-- Tabla actualizada para sector de belleza con campos específicos
-- Crear tabla de contactos para barberías, centros de estética y salones de uñas
CREATE TABLE IF NOT EXISTS contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  service_type VARCHAR(100) NOT NULL, -- Tipo de servicio (corte, manicura, facial, etc.)
  appointment_date TIMESTAMP WITH TIME ZONE NOT NULL, -- Fecha y hora de la cita
  sent BOOLEAN DEFAULT FALSE, -- Si se envió el recordatorio
  responded BOOLEAN DEFAULT FALSE, -- Si el cliente respondió
  confirmed BOOLEAN DEFAULT FALSE, -- Si la cita está confirmada
  notes TEXT, -- Notas adicionales
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_contacts_phone ON contacts(phone);
CREATE INDEX IF NOT EXISTS idx_contacts_appointment_date ON contacts(appointment_date);
CREATE INDEX IF NOT EXISTS idx_contacts_sent ON contacts(sent);
CREATE INDEX IF NOT EXISTS idx_contacts_confirmed ON contacts(confirmed);

-- Insertar datos de ejemplo para barberías, centros de estética y salones de uñas
INSERT INTO contacts (phone, name, service_type, appointment_date, sent, responded, confirmed, notes) VALUES
('+34 612 345 678', 'María García', 'Tratamiento Facial', '2024-01-16 10:00:00+00', true, true, true, 'Cliente habitual'),
('+34 687 654 321', 'Juan Pérez', 'Corte de Pelo y Barba', '2024-01-16 15:30:00+00', true, false, false, 'Primera visita'),
('+34 698 123 456', 'Ana Martínez', 'Manicura Francesa', '2024-01-17 11:00:00+00', false, false, false, 'Cita especial'),
('+34 655 789 012', 'Carlos López', 'Corte de Pelo', '2024-01-17 16:00:00+00', true, true, true, 'Corte mensual'),
('+34 644 567 890', 'Laura Sánchez', 'Pedicura y Esmaltado', '2024-01-18 09:30:00+00', true, false, false, 'Evento especial');
