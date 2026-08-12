BEGIN;

-- Insert 8 sample charging stations around San Francisco
INSERT INTO charging_stations (id, name, description, lat, lng, city, total_chargers, available_chargers) VALUES
 (1,'Market Street Supercharge','Fast chargers near Market Street',37.776,-122.417,'San Francisco',4,2),
 (2,'Embarcadero EV Hub','Waterfront chargers',37.795,-122.393,'San Francisco',6,4),
 (3,'Mission EV Station','Near Valencia St',37.753,-122.418,'San Francisco',3,1),
 (4,'Castro Charging','Neighborhood chargers',37.760,-122.435,'San Francisco',2,1),
 (5,'SoMa Chargers','Tech district',37.778,-122.405,'San Francisco',5,3),
 (6,'Hayes Valley EV','Boutique area',37.774,-122.427,'San Francisco',2,2),
 (7,'North Beach Chargers','Near Pier',37.806,-122.410,'San Francisco',3,1),
 (8,'South Park EV','Hidden gem',37.781,-122.391,'San Francisco',4,2);

-- Insert chargers for each station
INSERT INTO chargers (station_id, port_type, status) VALUES
 (1,'Type2','available'),
 (1,'Type2','busy'),
 (1,'CCS','available'),
 (1,'CHAdeMO','busy'),
 (2,'CCS','available'),
 (2,'CCS','available'),
 (2,'Type2','busy'),
 (2,'Type2','available'),
 (2,'CHAdeMO','available'),
 (2,'CHAdeMO','busy'),
 (3,'Type2','busy'),
 (3,'CCS','available'),
 (3,'Type2','busy'),
 (4,'Type2','available'),
 (4,'CCS','busy'),
 (5,'CCS','available'),
 (5,'CCS','available'),
 (5,'Type2','available'),
 (5,'Type2','busy'),
 (5,'CHAdeMO','available'),
 (6,'Type2','available'),
 (6,'CCS','available'),
 (7,'Type2','busy'),
 (7,'CCS','available'),
 (7,'CHAdeMO','busy'),
 (8,'Type2','available'),
 (8,'Type2','busy'),
 (8,'CCS','available'),
 (8,'CHAdeMO','busy');

COMMIT;
