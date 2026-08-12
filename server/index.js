require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { Pool } = require('pg');

const PORT = process.env.PORT || 4000;
const DATABASE_URL = process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/ev_charger';

const pool = new Pool({ connectionString: DATABASE_URL });

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

io.on('connection', (socket) => {
  console.log('socket connected:', socket.id);
  socket.on('join_region', (region) => {
    console.log('join_region', region);
    socket.join(region);
  });
  socket.on('leave_region', (region) => {
    socket.leave(region);
  });
  socket.on('disconnect', () => console.log('socket disconnected', socket.id));
});

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// GET /api/stations/nearby?lat=&lng=&radius=
app.get('/api/stations/nearby', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  const radius = parseFloat(req.query.radius) || 5; // km
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return res.status(400).json({ error: 'lat and lng query params required' });
  }

  try {
    const sql = `
      SELECT * FROM (
        SELECT id, name, description, lat, lng, city, total_chargers, available_chargers,
          ( 6371 * acos( cos(radians($1)) * cos(radians(lat)) * cos(radians(lng) - radians($2)) + sin(radians($1)) * sin(radians(lat)) ) ) AS distance
        FROM charging_stations
      ) AS t
      WHERE distance <= $3
      ORDER BY distance ASC
      LIMIT 100;
    `;
    const { rows } = await pool.query(sql, [lat, lng, radius]);
    res.json(rows);
  } catch (err) {
    console.error('nearby error', err);
    res.status(500).json({ error: 'internal' });
  }
});

// POST /api/stations/:id/availability  -- body: { chargerId, status }
app.post('/api/stations/:id/availability', async (req, res) => {
  const stationId = parseInt(req.params.id);
  const { chargerId, status } = req.body;
  if (!chargerId || !status) return res.status(400).json({ error: 'chargerId and status required' });

  try {
    // update charger
    await pool.query(
      'UPDATE chargers SET status = $1, last_updated = now() WHERE id = $2 AND station_id = $3',
      [status, chargerId, stationId]
    );

    // recompute available_chargers
    const availRes = await pool.query('SELECT COUNT(*) FROM chargers WHERE station_id = $1 AND status = $2', [stationId, 'available']);
    const available = parseInt(availRes.rows[0].count, 10);
    const totalRes = await pool.query('SELECT COUNT(*) FROM chargers WHERE station_id = $1', [stationId]);
    const total = parseInt(totalRes.rows[0].count, 10);

    await pool.query('UPDATE charging_stations SET available_chargers = $1, total_chargers = $2 WHERE id = $3', [available, total, stationId]);

    // fetch updated station
    const stationRes = await pool.query('SELECT id, name, description, lat, lng, city, total_chargers, available_chargers FROM charging_stations WHERE id = $1', [stationId]);
    const station = stationRes.rows[0];

    // compute region key by rounding to 0.1 degrees
    const regionKey = `region:${Math.round(station.lat*10)/10}:${Math.round(station.lng*10)/10}`;

    // emit to region room and global
    io.to(regionKey).emit('station_update', station);
    io.emit('station_update', station);

    res.json({ success: true, station });
  } catch (err) {
    console.error('availability update error', err);
    res.status(500).json({ error: 'internal' });
  }
});

// Stub route for /api/routes - documents how to proxy Google Directions from server
app.get('/api/routes', (req, res) => {
  res.json({
    note: 'This is a stub. Implement server-side proxying to Google Directions API here.',
    example_curl: "curl -X GET 'https://maps.googleapis.com/maps/api/directions/json?origin=37.77,-122.41&destination=37.79,-122.39&key=YOUR_GOOGLE_KEY'"
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
