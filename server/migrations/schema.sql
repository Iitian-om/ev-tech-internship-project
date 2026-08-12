BEGIN;

CREATE TABLE IF NOT EXISTS charging_stations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  city VARCHAR(255),
  total_chargers INT DEFAULT 0,
  available_chargers INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS chargers (
  id SERIAL PRIMARY KEY,
  station_id INT NOT NULL REFERENCES charging_stations(id) ON DELETE CASCADE,
  port_type VARCHAR(50),
  status VARCHAR(20) DEFAULT 'unknown',
  last_updated TIMESTAMP DEFAULT now()
);

COMMIT;
