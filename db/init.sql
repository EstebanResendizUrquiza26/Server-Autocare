-- ============================================================
--  AutoCare AI — Script SQL inicial para Docker/PostgreSQL
-- ============================================================

-- Tipos ENUM
CREATE TYPE rol_usuario      AS ENUM ('cliente', 'admin', 'mecanico');
CREATE TYPE estado_vehiculo  AS ENUM ('ok', 'warn');
CREATE TYPE prioridad_ticket AS ENUM ('Alta', 'Media', 'Baja');
CREATE TYPE estado_ticket    AS ENUM ('pendiente', 'proceso', 'completado');
CREATE TYPE estado_item      AS ENUM ('ok', 'mal');
CREATE TYPE estado_servicio  AS ENUM ('ok', 'warn');

-- Tabla: usuarios
CREATE TABLE usuarios (
  id             SERIAL PRIMARY KEY,
  nombre         VARCHAR(100) NOT NULL,
  email          VARCHAR(150) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  rol            rol_usuario  NOT NULL DEFAULT 'cliente',
  activo         BOOLEAN      NOT NULL DEFAULT TRUE,
  fecha_registro TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Tabla: vehiculos
CREATE TABLE vehiculos (
  id             SERIAL PRIMARY KEY,
  cliente_id     INT              NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  marca          VARCHAR(60)      NOT NULL,
  modelo         VARCHAR(60)      NOT NULL,
  anio           SMALLINT         NOT NULL CHECK (anio >= 1900 AND anio <= 2100),
  kilometraje    INT              NOT NULL DEFAULT 0 CHECK (kilometraje >= 0),
  color          VARCHAR(40),
  combustible    VARCHAR(30)      DEFAULT 'Gasolina',
  estado         estado_vehiculo  NOT NULL DEFAULT 'ok',
  fecha_registro TIMESTAMP        NOT NULL DEFAULT NOW()
);

-- Tabla: tickets
CREATE TABLE tickets (
  id                  SERIAL PRIMARY KEY,
  codigo              VARCHAR(20)      NOT NULL UNIQUE,
  cliente_id          INT              NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  mecanico_id         INT              REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_por          INT              NOT NULL REFERENCES usuarios(id),
  vehiculo_id         INT              NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  servicio            VARCHAR(120)     NOT NULL,
  prioridad           prioridad_ticket NOT NULL DEFAULT 'Media',
  estado              estado_ticket    NOT NULL DEFAULT 'pendiente',
  taller              VARCHAR(100)     DEFAULT 'Por asignar',
  notas               TEXT,
  fecha_creacion      TIMESTAMP        NOT NULL DEFAULT NOW(),
  fecha_actualizacion TIMESTAMP        NOT NULL DEFAULT NOW()
);

-- Trigger para actualizar fecha_actualizacion
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.fecha_actualizacion = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tickets_updated
  BEFORE UPDATE ON tickets
  FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Tabla: historial_servicios
CREATE TABLE historial_servicios (
  id          SERIAL PRIMARY KEY,
  vehiculo_id INT             NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  ticket_id   INT             REFERENCES tickets(id) ON DELETE SET NULL,
  descripcion VARCHAR(150)    NOT NULL,
  costo       NUMERIC(10,2)   NOT NULL DEFAULT 0 CHECK (costo >= 0),
  kilometraje INT             NOT NULL DEFAULT 0,
  taller      VARCHAR(100),
  fecha       DATE            NOT NULL,
  estado      estado_servicio NOT NULL DEFAULT 'ok',
  notas       TEXT
);

-- Tabla: notificaciones
CREATE TABLE notificaciones (
  id          SERIAL PRIMARY KEY,
  cliente_id  INT       NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  enviado_por INT       NOT NULL REFERENCES usuarios(id),
  mensaje     TEXT      NOT NULL,
  leida       BOOLEAN   NOT NULL DEFAULT FALSE,
  fecha       TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tabla: checklists_ingreso
CREATE TABLE checklists_ingreso (
  id              SERIAL PRIMARY KEY,
  ticket_id       INT       REFERENCES tickets(id) ON DELETE SET NULL,
  mecanico_id     INT       NOT NULL REFERENCES usuarios(id),
  vehiculo_id     INT       NOT NULL REFERENCES vehiculos(id) ON DELETE CASCADE,
  notas_generales TEXT,
  fecha_ingreso   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Tabla: checklist_items
CREATE TABLE checklist_items (
  id           SERIAL PRIMARY KEY,
  checklist_id INT           NOT NULL REFERENCES checklists_ingreso(id) ON DELETE CASCADE,
  etiqueta     VARCHAR(80)   NOT NULL,
  estado       estado_item   NOT NULL DEFAULT 'ok',
  nota         TEXT
);

-- Tabla: evidencias_foto
CREATE TABLE evidencias_foto (
  id             SERIAL PRIMARY KEY,
  checklist_id   INT          NOT NULL REFERENCES checklists_ingreso(id) ON DELETE CASCADE,
  nombre_archivo VARCHAR(200) NOT NULL,
  url            TEXT         NOT NULL,
  fecha_subida   TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Índices
CREATE INDEX idx_vehiculos_cliente    ON vehiculos(cliente_id);
CREATE INDEX idx_tickets_cliente      ON tickets(cliente_id);
CREATE INDEX idx_tickets_mecanico     ON tickets(mecanico_id);
CREATE INDEX idx_tickets_vehiculo     ON tickets(vehiculo_id);
CREATE INDEX idx_tickets_estado       ON tickets(estado);
CREATE INDEX idx_historial_vehiculo   ON historial_servicios(vehiculo_id);
CREATE INDEX idx_notif_cliente        ON notificaciones(cliente_id);
CREATE INDEX idx_notif_leida          ON notificaciones(leida);
CREATE INDEX idx_checklist_ticket     ON checklists_ingreso(ticket_id);
CREATE INDEX idx_checklist_items      ON checklist_items(checklist_id);
CREATE INDEX idx_evidencias_checklist ON evidencias_foto(checklist_id);

-- ============================================================
--  DATOS DE PRUEBA
-- ============================================================

INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES
  ('Esteban Resendiz',  'cliente@autocare.com',  'cliente123',  'cliente'),
  ('Admin Principal',   'admin@autocare.com',    'admin123',    'admin'),
  ('Carlos Méndez',     'mecanico@autocare.com', 'mecanico123', 'mecanico');

INSERT INTO vehiculos (cliente_id, marca, modelo, anio, kilometraje, color, combustible, estado) VALUES
  (1, 'Nissan',     'Sentra',  2019, 85400,  'Blanco', 'Gasolina', 'ok'),
  (1, 'Volkswagen', 'Jetta',   2021, 42100,  'Gris',   'Gasolina', 'warn'),
  (1, 'Toyota',     'Corolla', 2017, 120800, 'Rojo',   'Gasolina', 'ok');

INSERT INTO tickets (codigo, cliente_id, mecanico_id, creado_por, vehiculo_id, servicio, prioridad, estado, taller, notas) VALUES
  ('TK-001', 1, 3, 2, 2, 'Cambio de aceite',       'Alta',  'pendiente',  'Por asignar',          'Cliente reporta que el aceite no ha sido cambiado en 8 meses.'),
  ('TK-002', 1, 3, 3, 1, 'Revisión de frenos',     'Media', 'proceso',    'Taller Express',        'Se escucha chirrido al frenar.'),
  ('TK-003', 1, 3, 2, 3, 'Verificación vehicular', 'Baja',  'completado', 'Centro de Verificación','Verificación anual. Aprobada sin observaciones.'),
  ('TK-004', 1, 3, 2, 1, 'Afinación mayor',        'Alta',  'completado', 'Taller Express',        'Cambio de bujías, filtro de aire y filtro de gasolina.'),
  ('TK-005', 1, 3, 2, 2, 'Alineación y balanceo',  'Media', 'pendiente',  'Por asignar',           'El volante vibra a más de 80 km/h.');

INSERT INTO historial_servicios (vehiculo_id, ticket_id, descripcion, costo, kilometraje, taller, fecha, estado) VALUES
  (1, 4,    'Afinación mayor',         1200.00, 85000,  'Taller Express',         '2026-03-10', 'ok'),
  (1, 2,    'Revisión de frenos',       750.00, 85400,  'Taller Express',         '2026-03-20', 'ok'),
  (2, NULL, 'Alineación y balanceo',    320.00, 42100,  'AutoServicio MX',        '2026-03-08', 'ok'),
  (3, 3,    'Verificación vehicular',   350.00, 120800, 'Centro de Verificación', '2026-03-15', 'ok'),
  (3, NULL, 'Cambio de bujías',         460.00, 119000, 'Mecánica García',        '2026-01-20', 'ok'),
  (1, NULL, 'Cambio de aceite',         380.00, 84500,  'Taller Express',         '2026-02-14', 'ok'),
  (3, NULL, 'Frenos delanteros',        750.00, 120200, 'Mecánica García',        '2026-03-01', 'ok');

INSERT INTO notificaciones (cliente_id, enviado_por, mensaje, leida) VALUES
  (1, 3, 'He comenzado a trabajar en la revisión de frenos de tu Nissan Sentra.', FALSE),
  (1, 2, 'Se ha creado el ticket TK-005 para tu Volkswagen Jetta: Alineación y balanceo.', FALSE),
  (1, 2, 'Se ha creado el ticket TK-001 para tu Volkswagen Jetta: Cambio de aceite.', FALSE),
  (1, 3, 'La verificación vehicular de tu Toyota Corolla fue aprobada sin observaciones.', TRUE),
  (1, 3, 'Tu Nissan Sentra ya está listo. La afinación mayor fue completada.', TRUE);

INSERT INTO checklists_ingreso (ticket_id, mecanico_id, vehiculo_id, notas_generales) VALUES
  (2, 3, 1, 'Auto ingresa en buenas condiciones. Faro derecho dañado detectado al ingreso.'),
  (4, 3, 1, 'Vehículo en buen estado general. Sin daños visibles al momento del ingreso.');

INSERT INTO checklist_items (checklist_id, etiqueta, estado, nota) VALUES
  (1, 'Quemacocos',               'ok',  'Funciona correctamente'),
  (1, 'Faro delantero derecho',   'mal', 'No enciende, foco fundido'),
  (1, 'Faro delantero izquierdo', 'ok',  ''),
  (1, 'Faro trasero derecho',     'ok',  ''),
  (1, 'Faro trasero izquierdo',   'ok',  ''),
  (1, 'Tanque de gasolina',       'ok',  'Tanque al 75%'),
  (1, 'Nivel de aceite',          'ok',  'Nivel correcto'),
  (1, 'Frenos',                   'mal', 'Chirrido en freno delantero derecho'),
  (1, 'Llantas',                  'ok',  'Desgaste normal'),
  (1, 'Carrocería exterior',      'ok',  'Rayón pequeño preexistente'),
  (2, 'Quemacocos',               'ok',  ''),
  (2, 'Faro delantero derecho',   'ok',  ''),
  (2, 'Faro delantero izquierdo', 'ok',  ''),
  (2, 'Tanque de gasolina',       'ok',  'Tanque al 50%'),
  (2, 'Nivel de aceite',          'mal', 'Nivel bajo, requiere cambio'),
  (2, 'Frenos',                   'ok',  ''),
  (2, 'Llantas',                  'ok',  'Presión correcta'),
  (2, 'Carrocería exterior',      'ok',  'Sin daños');
