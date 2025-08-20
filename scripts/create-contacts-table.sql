-- Crear tabla de contactos para CitaConnect
CREATE TABLE IF NOT EXISTS contacts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone VARCHAR(20) NOT NULL,
  name VARCHAR(100) NOT NULL,
  sent BOOLEAN DEFAULT FALSE,
  responded BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_contacts_phone ON contacts(phone);
CREATE INDEX IF NOT EXISTS idx_contacts_sent ON contacts(sent);
CREATE INDEX IF NOT EXISTS idx_contacts_responded ON contacts(responded);
CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at);

-- Insertar datos de ejemplo
INSERT INTO contacts (phone, name, sent, responded) VALUES
  ('+34 612 345 678', 'María García López', true, true),
  ('+34 687 654 321', 'Juan Pérez Martín', true, false),
  ('+34 698 123 456', 'Ana Martínez Ruiz', false, false),
  ('+34 645 789 123', 'Carlos Rodríguez', true, true),
  ('+34 678 456 789', 'Laura Fernández', true, false),
  ('+34 612 987 654', 'Miguel Sánchez', true, true),
  ('+34 689 321 456', 'Elena González', false, false),
  ('+34 634 567 890', 'David López', true, false),
  ('+34 667 234 567', 'Carmen Díaz', true, true),
  ('+34 698 765 432', 'Roberto Moreno', false, false)
ON CONFLICT (id) DO NOTHING;
