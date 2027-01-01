import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const PORT = Number(process.env.PORT ?? 3001)
const DATA_DIR = resolve(import.meta.dirname, 'data')
const DB_PATH = join(DATA_DIR, 'etihad.sqlite')
const DIST_DIR = resolve(import.meta.dirname, '..', 'dist')
const SESSION_COOKIE = 'etihad_session'
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
const SESSION_TTL_SEC = 30 * 24 * 60 * 60

mkdirSync(DATA_DIR, { recursive: true })
const db = new DatabaseSync(DB_PATH)
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    initials TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    avatar_url TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    booking_ref TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    trip_type TEXT NOT NULL,
    route_title TEXT NOT NULL,
    total_display TEXT NOT NULL,
    currency TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`)

// Safely add avatar_url for databases created before profile photos were enabled
const userCols = db.prepare('PRAGMA table_info(users)').all()
if (!userCols.some((c) => c.name === 'avatar_url')) {
  db.exec('ALTER TABLE users ADD COLUMN avatar_url TEXT')
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':')
  if (!salt || !keyHex) return false
  const derived = scryptSync(password, salt, 64)
  const storedBuf = Buffer.from(keyHex, 'hex')
  if (derived.length !== storedBuf.length) return false
  return timingSafeEqual(derived, storedBuf)
}

function computeInitials(name, email) {
  const parts = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  if (parts.length === 1 && parts[0].length >= 2) {
    return parts[0].slice(0, 2).toUpperCase()
  }
  return String(email).slice(0, 2).toUpperCase() || 'ET'
}

function parseCookies(header) {
  const cookies = {}
  if (!header) return cookies
  for (const part of header.split(';')) {
    const idx = part.indexOf('=')
    if (idx <= 0) continue
    const key = part.slice(0, idx).trim()
    const val = part.slice(idx + 1).trim()
    cookies[key] = decodeURIComponent(val)
  }
  return cookies
}

function createSessionCookieHeader(token, maxAgeSec) {
  const agePart = maxAgeSec === null ? '' : `; Max-Age=${maxAgeSec}`
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${agePart}`
}

function createSession(userId) {
  const token = randomBytes(32).toString('hex')
  const now = Date.now()
  db.prepare(
    'INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)',
  ).run(hashToken(token), userId, now + SESSION_TTL_MS, new Date(now).toISOString())
  return token
}

function getAuthenticatedUser(req) {
  const cookies = parseCookies(req.headers.cookie)
  const rawToken = cookies[SESSION_COOKIE]
  if (!rawToken) return null

  const tokenHash = hashToken(rawToken)
  const row = db
    .prepare(
      `SELECT s.expires_at, u.id, u.name, u.initials, u.email, u.avatar_url, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(tokenHash)

  if (!row) return null
  if (Number(row.expires_at) <= Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash)
    return null
  }
  return {
    tokenHash,
    user: {
      id: Number(row.id),
      name: String(row.name),
      initials: String(row.initials),
      email: String(row.email),
      avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
      createdAt: String(row.created_at),
    },
  }
}

async function readJsonBody(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > 1_000_000) throw new Error('Payload too large')
    chunks.push(chunk)
  }
  if (!chunks.length) return {}
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  })
  res.end(body)
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.glb': 'model/gltf-binary',
  '.wasm': 'application/wasm',
}

function tryServeStatic(reqPath, res) {
  if (!existsSync(DIST_DIR)) return false
  const normalized = reqPath === '/' ? '/index.html' : reqPath
  const filePath = resolve(DIST_DIR, `.${normalized}`)
  if (!filePath.startsWith(DIST_DIR) || !existsSync(filePath) || !statSync(filePath).isFile()) {
    const fallback = join(DIST_DIR, 'index.html')
    if (!existsSync(fallback)) return false
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(readFileSync(fallback))
    return true
  }
  const type = MIME_TYPES[extname(filePath).toLowerCase()] ?? 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': type })
  res.end(readFileSync(filePath))
  return true
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function rowToBooking(row) {
  return {
    bookingRef: String(row.booking_ref),
    status: String(row.status),
    tripType: String(row.trip_type),
    routeTitle: String(row.route_title),
    totalDisplay: String(row.total_display),
    currency: String(row.currency),
    createdAt: String(row.created_at),
    payload: JSON.parse(String(row.payload_json)),
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const pathname = url.pathname
  const method = req.method ?? 'GET'

  try {
    if (pathname === '/api/health' && method === 'GET') {
      return sendJson(res, 200, { ok: true })
    }

    if (pathname === '/api/auth/me' && method === 'GET') {
      const auth = getAuthenticatedUser(req)
      if (!auth) return sendJson(res, 401, { error: 'Authentication required' })
      return sendJson(res, 200, { user: auth.user })
    }

    if (pathname === '/api/auth/register' && method === 'POST') {
      const body = await readJsonBody(req)
      const name = String(body.name ?? '').trim()
      const email = String(body.email ?? '')
        .trim()
        .toLowerCase()
      const password = String(body.password ?? '')
      const rawAvatar = typeof body.avatarUrl === 'string' ? body.avatarUrl.trim() : ''
      const avatarUrl = rawAvatar.startsWith('data:image/') && rawAvatar.length < 400_000 ? rawAvatar : null
      const rememberMe = body.rememberMe !== false

      if (name.length < 2) {
        return sendJson(res, 400, { error: 'Please enter your full name.' })
      }
      if (!EMAIL_RE.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' })
      }
      if (password.length < 6) {
        return sendJson(res, 400, { error: 'Password must be at least 6 characters.' })
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
      if (existing) {
        return sendJson(res, 409, {
          error: 'An account with this email already exists. Please sign in.',
        })
      }

      const initials = computeInitials(name, email)
      const createdAt = new Date().toISOString()
      const passwordHash = hashPassword(password)
      const info = db
        .prepare(
          'INSERT INTO users (name, initials, email, password_hash, avatar_url, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        )
        .run(name, initials, email, passwordHash, avatarUrl, createdAt)

      const userId = Number(info.lastInsertRowid)
      const token = createSession(userId)
      return sendJson(
        res,
        201,
        { user: { id: userId, name, initials, email, avatarUrl, createdAt } },
        { 'Set-Cookie': createSessionCookieHeader(token, rememberMe ? SESSION_TTL_SEC : null) },
      )
    }

    if (pathname === '/api/auth/login' && method === 'POST') {
      const body = await readJsonBody(req)
      const email = String(body.email ?? '')
        .trim()
        .toLowerCase()
      const password = String(body.password ?? '')
      const rememberMe = body.rememberMe !== false

      if (!EMAIL_RE.test(email) || !password) {
        return sendJson(res, 400, { error: 'Please enter your email and password.' })
      }

      const row = db
        .prepare(
          'SELECT id, name, initials, email, password_hash, avatar_url, created_at FROM users WHERE email = ?',
        )
        .get(email)
      if (!row || !verifyPassword(password, row.password_hash)) {
        return sendJson(res, 401, { error: 'Incorrect email or password.' })
      }

      const userId = Number(row.id)
      const token = createSession(userId)
      return sendJson(
        res,
        200,
        {
          user: {
            id: userId,
            name: String(row.name),
            initials: String(row.initials),
            email: String(row.email),
            avatarUrl: row.avatar_url ? String(row.avatar_url) : null,
            createdAt: String(row.created_at),
          },
        },
        { 'Set-Cookie': createSessionCookieHeader(token, rememberMe ? SESSION_TTL_SEC : null) },
      )
    }

    if (pathname === '/api/auth/logout' && method === 'POST') {
      const auth = getAuthenticatedUser(req)
      if (auth) {
        db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(auth.tokenHash)
      }
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': createSessionCookieHeader('', 0) },
      )
    }

    if (pathname === '/api/cart' && method === 'GET') {
      const auth = getAuthenticatedUser(req)
      if (!auth) return sendJson(res, 401, { error: 'Authentication required' })
      const rows = db
        .prepare('SELECT * FROM bookings WHERE user_id = ? ORDER BY id DESC')
        .all(auth.user.id)
      return sendJson(res, 200, { bookings: rows.map(rowToBooking) })
    }

    if (pathname === '/api/cart' && method === 'POST') {
      const auth = getAuthenticatedUser(req)
      if (!auth) return sendJson(res, 401, { error: 'Authentication required' })
      const body = await readJsonBody(req)
      const bookingRef = String(body.bookingRef ?? '').trim()
      const status = body.status === 'hold' ? 'held' : 'confirmed'
      const tripType = String(body.tripType ?? 'round-trip')
      const routeTitle = String(body.routeTitle ?? '').trim()
      const totalDisplay = String(body.totalDisplay ?? '').trim()
      const currency = String(body.currency ?? 'INR')
      const payload = body.payload ?? {}

      if (!bookingRef || !routeTitle || !totalDisplay) {
        return sendJson(res, 400, { error: 'Missing required ticket fields.' })
      }

      const createdAt = new Date().toISOString()
      db.prepare(
        `INSERT INTO bookings (user_id, booking_ref, status, trip_type, route_title, total_display, currency, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(booking_ref) DO UPDATE SET
           status = excluded.status,
           total_display = excluded.total_display,
           payload_json = excluded.payload_json`,
      ).run(
        auth.user.id,
        bookingRef,
        status,
        tripType,
        routeTitle,
        totalDisplay,
        currency,
        JSON.stringify(payload),
        createdAt,
      )

      const saved = db
        .prepare('SELECT * FROM bookings WHERE booking_ref = ? AND user_id = ?')
        .get(bookingRef, auth.user.id)
      return sendJson(res, 201, { booking: rowToBooking(saved) })
    }

    if (pathname.startsWith('/api/cart/') && method === 'DELETE') {
      const auth = getAuthenticatedUser(req)
      if (!auth) return sendJson(res, 401, { error: 'Authentication required' })
      const bookingRef = decodeURIComponent(pathname.slice('/api/cart/'.length)).trim()
      if (!bookingRef) return sendJson(res, 400, { error: 'Invalid reference' })
      db.prepare('DELETE FROM bookings WHERE booking_ref = ? AND user_id = ?').run(
        bookingRef,
        auth.user.id,
      )
      return sendJson(res, 200, { ok: true })
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'Not found' })
    }

    if (tryServeStatic(pathname, res)) return
    return sendJson(res, 404, { error: 'Not found' })
  } catch (err) {
    console.error('Server error:', err)
    return sendJson(res, 500, { error: 'Internal server error' })
  }
})

server.listen(PORT, () => {
  console.log(`Etihad auth & cart backend listening on http://localhost:${PORT} (DB: ${DB_PATH})`)
})
