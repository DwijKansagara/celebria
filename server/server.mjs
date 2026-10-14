import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, 'celebria.db');

// Initialize SQLite database
const db = new DatabaseSync(dbPath);

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS gifts (
    id TEXT PRIMARY KEY,
    gift_username TEXT UNIQUE NOT NULL,
    management_key_hash TEXT NOT NULL,
    recipient_name TEXT NOT NULL,
    birth_day INTEGER NOT NULL,
    birth_month INTEGER NOT NULL,
    birth_year INTEGER,
    sender_name TEXT NOT NULL,
    relationship TEXT,
    occasion TEXT NOT NULL,
    tone TEXT NOT NULL,
    greeting TEXT NOT NULL,
    message TEXT NOT NULL,
    notes TEXT,
    interests_json TEXT,
    atmosphere_mode TEXT NOT NULL,
    flower_type TEXT,
    car_type TEXT,
    is_dark INTEGER NOT NULL,
    accent_color TEXT NOT NULL,
    photos_json TEXT,
    created_at TEXT NOT NULL,
    is_revoked INTEGER DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_gifts_username ON gifts(gift_username);
`);

console.log('SQLite database initialized at', dbPath);

// In-memory sliding window rate limiter
const rateLimits = new Map(); // ip -> { count, resetTime }

function checkRateLimit(ip, maxRequests = 60, windowMs = 60000) {
  const now = Date.now();
  let record = rateLimits.get(ip);
  if (!record || now > record.resetTime) {
    record = { count: 1, resetTime: now + windowMs };
    rateLimits.set(ip, record);
    return true;
  }
  record.count++;
  return record.count <= maxRequests;
}

// Helper to hash management key with SHA-256
function hashKey(key) {
  return crypto.createHash('sha256').update(key).digest('hex');
}

// Magic bytes validation for uploaded images
function validateImageMagicBytes(base64Data) {
  try {
    const raw = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');
    const buf = Buffer.from(raw.slice(0, 32), 'base64');
    if (buf.length < 4) return false;

    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
    // PNG: 89 50 4E 47
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
    // WebP: 52 49 46 46 (RIFF) ... 57 45 42 50 (WEBP)
    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return true;

    // Allow SVG data URI
    if (base64Data.startsWith('data:image/svg+xml')) return true;

    return false;
  } catch {
    return false;
  }
}

// Parse JSON body helper
async function parseJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      // 50MB max body limit for base64 photo arrays
      if (body.length > 50 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
  });
}

const server = createServer(async (req, res) => {
  const ip = req.socket.remoteAddress || '127.0.0.1';

  // Apply rate limiting
  if (!checkRateLimit(ip)) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Too many requests. Please try again later.' }));
    return;
  }

  // Set secure headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // 1. Health check
  if (pathname === '/api/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'Celebria Backend API', time: new Date().toISOString() }));
    return;
  }

  // 2. Publish Gift (POST /api/gifts)
  if (pathname === '/api/gifts' && req.method === 'POST') {
    try {
      const data = await parseJson(req);

      if (!data.recipientName || !data.birthday || !data.senderName || !data.message) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing mandatory gift fields' }));
        return;
      }

      // Validate photos
      const photos = data.photos || [];
      if (photos.length > 6) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Maximum 6 photos allowed per gift' }));
        return;
      }

      for (const p of photos) {
        if (p.url && !validateImageMagicBytes(p.url)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid or unsupported photo format' }));
          return;
        }
      }

      const giftUsername = (data.giftUsername || '').toLowerCase().trim();
      const managementKey = data.managementKey;

      if (!giftUsername || !managementKey) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Missing gift username or management key' }));
        return;
      }

      const keyHash = hashKey(managementKey);

      // Insert gift
      const insert = db.prepare(`
        INSERT INTO gifts (
          id, gift_username, management_key_hash, recipient_name,
          birth_day, birth_month, birth_year, sender_name,
          relationship, occasion, tone, greeting, message,
          notes, interests_json, atmosphere_mode, flower_type,
          car_type, is_dark, accent_color, photos_json, created_at, is_revoked
        ) VALUES (
          ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?, ?,
          ?, ?, ?, ?,
          ?, ?, ?, ?, ?, 0
        )
      `);

      insert.run(
        data.id || 'gift_' + Date.now().toString(36),
        giftUsername,
        keyHash,
        data.recipientName.slice(0, 80),
        data.birthday.day,
        data.birthday.month,
        data.birthday.year || null,
        data.senderName.slice(0, 80),
        (data.relationship || '').slice(0, 60),
        data.occasion || 'Birthday',
        data.tone || 'sweet',
        data.greeting.slice(0, 160),
        data.message.slice(0, 4000),
        (data.notes || '').slice(0, 1000),
        JSON.stringify(data.interests || []),
        data.atmosphereMode || 'botanical',
        data.flowerType || 'rose',
        data.carType || 'open_wheel',
        data.isDark ? 1 : 0,
        data.accentColor || '#10b981',
        JSON.stringify(photos),
        new Date().toISOString()
      );

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, giftUsername, managementKey }));
      return;
    } catch (err) {
      console.error('Create error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to publish gift' }));
      return;
    }
  }

  // 3. Lookup Gift (GET /api/gifts/:username)
  if (pathname.startsWith('/api/gifts/') && req.method === 'GET') {
    const username = decodeURIComponent(pathname.replace('/api/gifts/', '')).toLowerCase().trim();

    try {
      const select = db.prepare('SELECT * FROM gifts WHERE gift_username = ? AND is_revoked = 0');
      const row = select.get(username);

      if (!row) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Gift not found' }));
        return;
      }

      // Return sanitized gift (NEVER return management_key_hash)
      const sanitized = {
        id: row.id,
        giftUsername: row.gift_username,
        recipientName: row.recipient_name,
        birthday: {
          day: row.birth_day,
          month: row.birth_month,
          year: row.birth_year || undefined,
        },
        senderName: row.sender_name,
        relationship: row.relationship,
        occasion: row.occasion,
        tone: row.tone,
        greeting: row.greeting,
        message: row.message,
        notes: row.notes,
        interests: JSON.parse(row.interests_json || '[]'),
        atmosphereMode: row.atmosphere_mode,
        flowerType: row.flower_type,
        carType: row.car_type,
        isDark: Boolean(row.is_dark),
        accentColor: row.accent_color,
        photos: JSON.parse(row.photos_json || '[]'),
        createdAt: row.created_at,
      };

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(sanitized));
      return;
    } catch (err) {
      console.error('Lookup error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to retrieve gift' }));
      return;
    }
  }

  // 4. Revoke/Delete Gift (DELETE /api/gifts/:username)
  if (pathname.startsWith('/api/gifts/') && req.method === 'DELETE') {
    const username = decodeURIComponent(pathname.replace('/api/gifts/', '')).toLowerCase().trim();
    const authHeader = req.headers.authorization || '';
    const key = authHeader.replace(/^Bearer\s+/, '').trim();

    if (!key) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Management key required for deletion' }));
      return;
    }

    try {
      const select = db.prepare('SELECT management_key_hash FROM gifts WHERE gift_username = ?');
      const row = select.get(username);

      if (!row) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Gift not found' }));
        return;
      }

      const keyHash = hashKey(key);
      if (keyHash !== row.management_key_hash) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid management key. Deletion denied.' }));
        return;
      }

      // Permanently delete gift and records
      const del = db.prepare('DELETE FROM gifts WHERE gift_username = ?');
      del.run(username);

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true, message: 'Gift permanently deleted' }));
      return;
    } catch (err) {
      console.error('Delete error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to delete gift' }));
      return;
    }
  }

  // Default 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
});

const PORT = process.env.PORT || 4199;
server.listen(PORT, () => {
  console.log(`Celebria Backend API Server running on port ${PORT}`);
});
