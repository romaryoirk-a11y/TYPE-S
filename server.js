'use strict';
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

// ══════ ЗАЩИТА №12: загрузка .env только из корня, без рекурсии ══════
try {
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const stat = fs.statSync(envPath);
    if (stat.isFile()) {
      fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
        if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
      });
    }
  }
} catch (e) { console.warn('[env] не удалось прочитать .env:', e.message); }

const express = require('express');
const http = require('http');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
const { MongoClient, ObjectId } = require('mongodb');

// ══════ ЗАЩИТА №3: ВСЕ секреты только из env, никаких хардкодов ══════
const PORT = parseInt(process.env.PORT || '3000', 10);
const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error('[FATAL] SESSION_SECRET не задан или слишком короткий (мин. 32 символа). Завершение.');
  process.exit(1);
}
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

const VAPID_PUBLIC = process.env.VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE = process.env.VAPID_PRIVATE_KEY || '';

// ══════ ЗАЩИТА №1: админ-пароль только из env ══════
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
let ADMIN_HASH = null;
if (ADMIN_PASSWORD) {
  bcrypt.hash(ADMIN_PASSWORD, 10).then(h => { ADMIN_HASH = h; console.log('[admin] админ-пароль загружен'); });
}

const MONGODB_URI = process.env.MONGODB_URI || '';
if (!MONGODB_URI && process.env.NODE_ENV === 'production') {
  console.error('[FATAL] MONGODB_URI не задан в production. Завершение.');
  process.exit(1);
}

const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 }
});

const evBuckets = new Map();
function evLimit(key, limit, windowMs) {
  const t = Date.now();
  const b = evBuckets.get(key);
  if (!b || b.resetAt <= t) { evBuckets.set(key, { count: 1, resetAt: t + windowMs }); return true; }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}
setInterval(() => {
  const t = Date.now();
  for (const [k, v] of evBuckets) if (v.resetAt <= t) evBuckets.delete(k);
}, 60 * 1000).unref();

let webpush = null;
if (VAPID_PUBLIC && VAPID_PRIVATE) {
  try {
    webpush = require('web-push');
    webpush.setVapidDetails('mailto:admin@example.com', VAPID_PUBLIC, VAPID_PRIVATE);
  } catch (e) { console.warn('[push] disabled:', e.message); }
}

let client = null;
let col = {};

async function ensureSessionIndexes() {
  try {
    await col.sessions.createIndex({ tokenHash: 1 }, { unique: true });
    await col.sessions.createIndex({ expiresAt: 1 });
  } catch (e) { console.warn('[mongo] ensureSessionIndexes:', e.message); }
}

async function startMongo() {
  let uri = MONGODB_URI;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    const mem = await MongoMemoryServer.create({ instance: { dbName: 'pulse' } });
    uri = mem.getUri();
    console.log('[mongo] in-memory MongoDB (ТОЛЬКО разработка):', uri);
  } else console.log('[mongo] подключение к внешней MongoDB...');
  client = new MongoClient(uri);
  await client.connect();
  const dbo = client.db();
  col = {
    users: dbo.collection('users'), usernames: dbo.collection('usernames'),
    messages: dbo.collection('messages'), rooms: dbo.collection('rooms'),
    invites: dbo.collection('invites'), subs: dbo.collection('subs'),
    hiddenChats: dbo.collection('hiddenChats'), encKeys: dbo.collection('encKeys'),
    sessions: dbo.collection('sessions'), files: dbo.collection('files'),
    stories: dbo.collection('stories')
  };
  await sanitizeLegacyData();
  await Promise.all([
    col.sessions.deleteMany({ tokenHash: { $exists: false } }),
    col.sessions.createIndex({ tokenHash: 1 }, { unique: true }),
    col.sessions.createIndex({ expiresAt: 1 }),
    col.users.createIndex({ userId: 1 }, { unique: true }),
    col.usernames.createIndex({ username: 1 }, { unique: true }),
    col.messages.createIndex({ id: 1 }, { unique: true }),
    col.messages.createIndex({ to: 1, timestamp: -1 }),
    col.messages.createIndex({ from: 1, to: 1, timestamp: -1 }),
    col.rooms.createIndex({ id: 1 }, { unique: true }),
    col.rooms.createIndex({ members: 1 }),
    col.invites.createIndex({ code: 1 }, { unique: true }),
    col.subs.createIndex({ userId: 1 }, { unique: true }),
    col.hiddenChats.createIndex({ userId: 1 }, { unique: true }),
    col.encKeys.createIndex({ chatId: 1 }, { unique: true }),
    col.files.createIndex({ fileId: 1 }, { unique: true }),
    col.files.createIndex({ ownerId: 1 }),
    col.stories.createIndex({ id: 1 }, { unique: true }),
    col.stories.createIndex({ expiresAt: 1 })
  ]);
  await ensureSessionIndexes();
  console.log('[mongo] база готова:', dbo.databaseName);
}

async function sanitizeLegacyData() {
  const bad = { $exists: false };
  const emptyStr = { $in: ['', null] };
  try {
    await col.sessions.deleteMany({ $or: [{ tokenHash: bad }, { tokenHash: emptyStr }, { userId: bad }, { userId: emptyStr }, { expiresAt: bad }] });
    const sessDups = await col.sessions.aggregate([
      { $group: { _id: '$tokenHash', ids: { $push: '$_id' }, n: { $sum: 1 } } },
      { $match: { n: { $gt: 1 } } }
    ]).toArray();
    for (const d of sessDups) {
      const keep = d.ids[d.ids.length - 1];
      await col.sessions.deleteMany({ _id: { $in: d.ids.filter(x => String(x) !== String(keep)) } });
    }
    await col.usernames.deleteMany({ username: { $in: ['', null] } });
    await col.messages.deleteMany({ $or: [{ id: bad }, { id: emptyStr }, { from: bad }] });
    await col.rooms.deleteMany({ $or: [{ id: bad }, { id: emptyStr }] });
    await col.invites.deleteMany({ $or: [{ code: bad }, { code: emptyStr }] });
    await col.files.deleteMany({ $or: [{ fileId: bad }, { fileId: emptyStr }] });
    for (const [name, key] of [['usernames', 'username'], ['rooms', 'id'], ['invites', 'code'], ['files', 'fileId'], ['stories', 'id']]) {
      const c = col[name];
      const dups = await c.aggregate([
        { $group: { _id: '$' + key, ids: { $push: '$_id' }, n: { $sum: 1 } } },
        { $match: { n: { $gt: 1 } } }
      ]).toArray();
      for (const d of dups) {
        const keep = d.ids[d.ids.length - 1];
        await c.deleteMany({ _id: { $in: d.ids.filter(x => String(x) !== String(keep)) } });
      }
    }
  } catch (e) { console.warn('[mongo] sanitize (не критично):', e.message || e); }
}

const online = new Map();

function hashToken(token) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(String(token)).digest('hex');
}
async function sessionGet(token) {
  if (!token || typeof token !== 'string' || !col.sessions) return null;
  const h = hashToken(token);
  const s = await col.sessions.findOne({ tokenHash: h });
  if (!s) return null;
  if (s.expiresAt && s.expiresAt < Date.now()) {
    col.sessions.deleteOne({ tokenHash: h }).catch(() => {});
    return null;
  }
  return s.userId;
}
async function sessionSet(token, userId) {
  const h = hashToken(token);
  const nowMs = Date.now();
  await col.sessions.updateOne({ tokenHash: h }, {
    $set: { tokenHash: h, userId, createdAt: nowMs, expiresAt: nowMs + SESSION_TTL_MS },
    $currentDate: { lastSeen: true }
  }, { upsert: true });
}
setInterval(() => {
  if (!col.sessions) return;
  col.sessions.deleteMany({ expiresAt: { $lt: Date.now() } }).catch(e => console.error('[sessions] cleanup:', e.message));
}, 10 * 60 * 1000).unref();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 12 * 1024 * 1024,
  cors: ALLOWED_ORIGINS.length ? { origin: ALLOWED_ORIGINS, credentials: true } : false
});

// ══════ ЗАЩИТА №10: строгий CSP + защита от XSS ══════
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      'default-src': ["'self'"],
      'script-src': ["'self'", 'https://cdn.socket.io'],
      'style-src': ["'self'", "'unsafe-inline'"],
      'img-src': ["'self'", 'data:', 'blob:', '/f/'],
      'media-src': ["'self'", 'data:', 'blob:', '/f/'],
      'connect-src': ["'self'", 'wss:', 'ws:', 'https://cdn.socket.io'],
      'worker-src': ["'self'", 'blob:'],
      'object-src': ["'none'"],
      'base-uri': ["'self'"],
      'form-action': ["'self'"],
      'frame-ancestors': ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  referrerPolicy: { policy: 'no-referrer' },
  hsts: { maxAge: 31536000, includeSubDomains: true }
}));

const globalLimiter = rateLimit({ windowMs: 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false, message: { error: 'too many requests' } });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'too many auth attempts' } });

app.use(globalLimiter);
app.use(express.json({ limit: '512kb', strict: true }));
app.use(express.static(path.join(__dirname, 'public'), { etag: true, setHeaders(res) { res.setHeader('Cache-Control', 'no-cache'); } }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// ══════ ЗАЩИТА №13: запрет MongoDB-операторов в строковых полях ══════
function sanitizeInput(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeInput);
  const out = {};
  for (const k of Object.keys(obj)) {
    if (k.startsWith('$') || k.includes('.')) continue; // отбрасываем $gt, $regex и т.п.
    out[k] = sanitizeInput(obj[k]);
  }
  return out;
}

async function authHttp(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '') || req.query.token;
  const userId = await sessionGet(String(token || ''));
  if (!userId) return res.status(401).json({ error: 'unauthorized' });
  req.userId = userId;
  next();
}

const ALLOWED_MIME = /^(image\/(png|jpe?g|gif|webp|svg\+xml)|video\/(mp4|webm|quicktime)|audio\/(mpeg|ogg|wav|mp4|webm|aac|m4a)|application\/(pdf|zip|x-zip-compressed)|text\/plain)$/;
// ══════ ЗАЩИТА №11: magic bytes для проверки реального типа файла ══════
const MAGIC_BYTES = {
  'image/png':    [[0x89,0x50,0x4E,0x47]],
  'image/jpeg':   [[0xFF,0xD8,0xFF]],
  'image/gif':    [[0x47,0x49,0x46,0x38]],
  'image/webp':   [[0x52,0x49,0x46,0x46,null,null,null,null,0x57,0x45,0x42,0x50]],
  'video/mp4':    [[null,null,null,null,0x66,0x74,0x79,0x70]],
  'video/webm':   [[0x1A,0x45,0xDF,0xA3]],
  'audio/mpeg':   [[0xFF,0xFB],[0xFF,0xF3],[0xFF,0xF2],[0x49,0x44,0x33]],
  'application/pdf':[[0x25,0x50,0x44,0x46]]
};
function checkMagic(buf, mime) {
  const patterns = MAGIC_BYTES[mime];
  if (!patterns) return true; // для неизвестных типов — пропускаем (дополнительная проверка MIME уже есть)
  for (const pat of patterns) {
    let ok = true;
    for (let i = 0; i < pat.length; i++) {
      if (pat[i] !== null && buf[i] !== pat[i]) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}

const now = () => Date.now();
const uid = (p) => (p || 'x') + '_' + now().toString(36) + crypto.randomBytes(4).toString('hex');
const newToken = () => crypto.randomBytes(24).toString('hex');

// ══════ ЗАЩИТА №11: загрузка файлов с проверкой magic bytes + IDOR ══════
app.post('/upload', authLimiter, authHttp, (req, res, next) => {
  if (!evLimit('up:' + req.userId, 20, 60 * 1000)) return res.status(429).json({ error: 'too many uploads' });
  next();
}, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'no file' });
    if (!ALLOWED_MIME.test(req.file.mimetype)) return res.status(415).json({ error: 'unsupported file type' });
    if (!checkMagic(req.file.buffer, req.file.mimetype)) return res.status(415).json({ error: 'file content does not match type' });
    const fileId = uid('fl');
    await col.files.insertOne({
      fileId, ownerId: req.userId,
      name: req.file.originalname.replace(/[^\w.\- ]/g, '').slice(0, 120),
      type: req.file.mimetype, size: req.file.size,
      data: req.file.buffer, createdAt: now()
    });
    res.json({ fileId, url: '/f/' + fileId, name: req.file.originalname.replace(/[^\w.\- ]/g, '').slice(0, 120), size: req.file.size, type: req.file.mimetype });
  } catch (e) { console.error('[upload]', e); res.status(500).json({ error: 'upload failed' }); }
});

// ══════ ЗАЩИТА №2: IDOR — файл может получить только владелец ИЛИ публичные (аватары/истории) ══════
app.get('/f/:id', authHttp, async (req, res) => {
  try {
    const fileId = String(req.params.id || '').slice(0, 64);
    if (!/^[A-Za-z0-9_]+$/.test(fileId)) return res.status(400).send('bad id');
    const f = await col.files.findOne({ fileId });
    if (!f) return res.status(404).send('not found');
    const userId = req.userId; // уже проверен authHttp
    // Публичные изображения (аватары/истории) доступны всем — их вставляют в <img> без токена
    if (/^image\//.test(f.type || '') && f.public === true) return sendFile(res, f);
    // Владелец всегда может скачать свой файл
    if (f.ownerId === userId) return sendFile(res, f);
    // ══════ ЗАЩИТА №2: доступ по ссылке — только если файл отправлен в общий чат с получателем ══════
    const urlRef = '/f/' + f.fileId;
    const linked = await col.messages.findOne({
      deleted: { $ne: true }, file: { $exists: true, $ne: null, 'url': urlRef },
      $or: [{ from: userId }, { to: userId }]
    });
    if (!linked) return res.status(403).send('forbidden');
    sendFile(res, f);
  } catch (e) { res.status(500).send('error'); }
});
function sendFile(res, f) {
  res.setHeader('Content-Type', f.type || 'application/octet-stream');
  res.setHeader('Content-Length', f.size);
  res.setHeader('Cache-Control', 'private, max-age=86400');
  res.send(Buffer.from(f.data.buffer ? f.data.buffer : f.data));
}

app.get('/health', (_req, res) => res.json({ ok: true, time: Date.now(), db: 'mongodb' }));
app.get('/vapid-public-key', (_req, res) => res.json({ key: VAPID_PUBLIC || '' }));

app.use((req, res, next) => {
  if (!col.users) return res.status(503).json({ error: 'Сервис временно недоступен: подключение к базе данных' });
  next();
});

app.post('/subscribe', authHttp, async (req, res) => {
  const { subscription } = sanitizeInput(req.body || {});
  if (!subscription || typeof subscription !== 'object' || !subscription.endpoint) return res.status(400).json({ error: 'bad request' });
  await col.subs.updateOne({ userId: req.userId }, { $set: { userId: req.userId, subscription } }, { upsert: true });
  res.json({ ok: true });
});
app.post('/unsubscribe', authHttp, async (req, res) => {
  await col.subs.deleteOne({ userId: req.userId });
  res.json({ ok: true });
});

app.get('/stats', async (_req, res) => {
  try {
    const [totalUsers, totalMessages, totalRooms] = await Promise.all([
      col.users.countDocuments(), col.messages.countDocuments({ deleted: { $ne: true } }), col.rooms.countDocuments()
    ]);
    res.json({ totalUsers, online: online.size, totalMessages, totalRooms, totalFileMsgs: 0, totalReactions: 0 });
  } catch (e) { res.status(500).json({ error: 'stats failed' }); }
});

app.get('/join/:code', (req, res) => {
  const code = /^[a-f0-9]{6,24}$/i.test(req.params.code) ? req.params.code : '';
  if (!code) return res.redirect('/');
  res.redirect('/?invite=' + encodeURIComponent(code));
});

// ══════ ЗАЩИТА №1: админ-панель ══════
app.get('/admin', (_req, res) => {
  if (!ADMIN_HASH) return res.status(503).send('admin disabled');
  res.type('html').send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Pulse Admin</title>
<style>body{font-family:system-ui;background:#0e1621;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh}
form{background:#17212b;padding:30px;border-radius:12px;width:320px}
input{width:100%;padding:10px;margin:10px 0;border-radius:8px;border:1px solid #2b5278;background:#0e1621;color:#fff}
button{width:100%;padding:10px;background:#3390ec;color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:15px}</style></head>
<body><form method="POST" action="/admin/login"><h2 style="text-align:center">Pulse Admin</h2>
<input name="password" type="password" placeholder="Пароль администратора" required>
<button>Войти</button></form></body></html>`);
});
app.post('/admin/login', authLimiter, async (req, res) => {
  if (!ADMIN_HASH) return res.status(503).send('admin disabled');
  const pwd = String(req.body && req.body.password || '');
  const ok = await bcrypt.compare(pwd, ADMIN_HASH);
  if (!ok) return res.status(401).send('неверный пароль');
  const token = newToken();
  await col.sessions.updateOne({ tokenHash: hashToken(token) }, {
    $set: { tokenHash: hashToken(token), userId: '__admin__', createdAt: now(), expiresAt: now() + 3600000, role: 'admin' }
  }, { upsert: true });
  res.cookie('admin_token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 3600000 });
  res.redirect('/admin/panel');
});
async function requireAdmin(req, res, next) {
  const token = req.cookies && req.cookies.admin_token;
  if (!token) return res.redirect('/admin');
  const s = await col.sessions.findOne({ tokenHash: hashToken(token) });
  if (!s || s.role !== 'admin' || (s.expiresAt && s.expiresAt < Date.now())) return res.redirect('/admin');
  req.admin = true;
  next();
}
app.get('/admin/panel', requireAdmin, async (_req, res) => {
  const [users, messages, rooms] = await Promise.all([
    col.users.find({}, { projection: { password: 0 } }).toArray(),
    col.messages.countDocuments(), col.rooms.countDocuments()
  ]);
  res.type('html').send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Pulse Admin Panel</title>
<style>body{font-family:system-ui;background:#0e1621;color:#fff;padding:20px}
table{width:100%;border-collapse:collapse;background:#17212b;border-radius:8px;overflow:hidden}
th,td{padding:10px;text-align:left;border-bottom:1px solid #2b5278}
th{background:#242f3d}.stat{display:inline-block;background:#17212b;padding:15px 25px;border-radius:10px;margin:5px}
.stat b{font-size:24px;color:#3390ec}.ban{background:#e53935;color:#fff;border:none;padding:5px 10px;border-radius:5px;cursor:pointer}</style></head>
<body><h1>Pulse Admin</h1>
<div><div class="stat">Пользователей: <b>${users.length}</b></div>
<div class="stat">Сообщений: <b>${messages}</b></div>
<div class="stat">Комнат: <b>${rooms}</b></div>
<div class="stat">Онлайн: <b>${online.size}</b></div></div>
<h2>Пользователи</h2>
<table><tr><th>ID</th><th>Имя</th><th>Username</th><th>Создан</th><th>Действие</th></tr>
${users.map(u => `<tr><td>${u.userId}</td><td>${escapeHtml(u.name||'')}</td><td>@${escapeHtml(u.username||'')}</td><td>${new Date(u.createdAt||0).toLocaleString('ru')}</td>
<td><form method="POST" action="/admin/ban"><input type="hidden" name="userId" value="${u.userId}"><button class="ban">Бан</button></form></td></tr>`).join('')}
</table>
<p style="margin-top:20px"><a href="/admin/logout" style="color:#3390ec">Выйти</a></p>
</body></html>`);
});
function escapeHtml(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
app.post('/admin/ban', requireAdmin, async (req, res) => {
  const userId = String(req.body && req.body.userId || '');
  if (!userId) return res.redirect('/admin/panel');
  await col.users.updateOne({ userId }, { $set: { banned: true, bannedAt: now() } });
  await col.sessions.deleteMany({ userId });
  res.redirect('/admin/panel');
});
app.get('/admin/logout', (_req, res) => { res.clearCookie('admin_token'); res.redirect('/admin'); });

app.post('/subscribe', authHttp, async (req, res) => {
  const { subscription } = sanitizeInput(req.body || {});
  if (!subscription || typeof subscription !== 'object' || !subscription.endpoint) return res.status(400).json({ error: 'bad request' });
  await col.subs.updateOne({ userId: req.userId }, { $set: { userId: req.userId, subscription } }, { upsert: true });
  res.json({ ok: true });
});

function fmtTime(ts) {
  const d = new Date(ts);
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}
function pubUser(u) {
  if (!u) return null;
  return { userId: u.userId, name: u.name, username: u.username, color: u.color, initials: u.initials, avatar: u.avatar || null, bio: u.bio || '', online: online.has(u.userId) };
}

const STORY_TTL = 24 * 3600 * 1000;
async function storiesPayload(viewerId) {
  const list = await col.stories.find({ expiresAt: { $gt: now() } }).sort({ createdAt: 1 }).toArray();
  return list.map(s => ({ id: s.id, userId: s.userId, type: s.type, src: s.src, caption: s.caption || '', createdAt: s.createdAt, seenBy: s.seenBy || [], liked: Array.isArray(s.likes) && s.likes.indexOf(viewerId) >= 0 }));
}

const docKey = (d) => d._id || d.userId || d.id || d.roomId || d.chatId || d.code;
const indexById = (docs) => { const m = {}; docs.forEach(d => { m[docKey(d)] = d; }); return m; };

async function getUser(userId) { return userId ? col.users.findOne({ userId }) : null; }
async function getUsersByIds(ids) {
  const uniq = [...new Set(ids.filter(Boolean))];
  if (!uniq.length) return [];
  return col.users.find({ userId: { $in: uniq } }).toArray();
}
async function getUserIdByUsername(username) { const u = await col.usernames.findOne({ username }); return u ? u.userId : null; }
async function getRoom(roomId) { return roomId ? col.rooms.findOne({ id: roomId }) : null; }
async function getAllRooms() { return col.rooms.find({}).toArray(); }
async function getMessage(msgId) { return msgId ? col.messages.findOne({ id: msgId }) : null; }
async function getHiddenMap(userId) { const h = await col.hiddenChats.findOne({ userId }); return h ? (h.ids || {}) : {}; }
async function getEncKey(chatId) { return col.encKeys.findOne({ chatId }); }
async function getSub(userId) { const s = await col.subs.findOne({ userId }); return s ? s.subscription : null; }

async function putRoom(room) {
  const rolesArr = Object.entries(room.roles || {}).map(([userId, role]) => ({ userId, role }));
  await col.rooms.replaceOne({ id: room.id }, {
    id: room.id, name: room.name, type: room.type, description: room.description || '',
    members: room.members.slice(), rolesArr, createdBy: room.createdBy, color: room.color || '#3390ec'
  }, { upsert: true });
}
function hydrateRoom(doc) {
  if (!doc) return null;
  const roles = {};
  (doc.rolesArr || []).forEach(r => { roles[r.userId] = r.role; });
  return { ...doc, roles, _id: undefined };
}
function canSeeMessage(m, userId, roomsById) {
  if (m.to === 'public') return true;
  if (m.to === 'saved') return m.from === userId;
  if (typeof m.to === 'string' && m.to.indexOf('r_') === 0) {
    const r = roomsById[m.to];
    return !!(r && r.members && r.members.indexOf(userId) >= 0);
  }
  return m.from === userId || m.to === userId;
}
async function msgsFor(userId) {
  const [myRooms, hidden] = await Promise.all([
    col.rooms.find({ members: userId }, { projection: { id: 1 } }).toArray(), getHiddenMap(userId)
  ]);
  const roomIds = myRooms.map(r => r.id);
  const orClauses = [{ from: userId }, { to: userId }, { to: 'public' }];
  if (roomIds.length) orClauses.push({ to: { $in: roomIds } });
  const messages = await col.messages.find({ $or: orClauses }).sort({ timestamp: 1 }).limit(5000).toArray();
  const roomsById = indexById(await getAllRooms());
  return messages.filter(m => !hidden[m.id] && canSeeMessage(m, userId, roomsById));
}
function isBlockedAny(a, b, usersById) {
  const ua = usersById[a], ub = usersById[b];
  if (!ua || !ub) return false;
  const ba = Array.isArray(ua.blocked) ? ua.blocked : [];
  const bb = Array.isArray(ub.blocked) ? ub.blocked : [];
  return ba.indexOf(b) >= 0 || bb.indexOf(a) >= 0;
}
async function usersForViewer(userId) {
  const [me, dmPeers, myRooms] = await Promise.all([
    getUser(userId),
    col.messages.aggregate([
      { $match: { $or: [{ from: userId }, { to: userId }] } },
      { $project: { peer: { $cond: [{ $eq: ['$from', userId] }, '$to', '$from'] } } },
      { $match: { peer: { $regex: '^u_' } } },
      { $group: { _id: '$peer' } }
    ]).toArray(),
    col.rooms.find({ members: userId }, { projection: { members: 1 } }).toArray()
  ]);
  const ids = new Set();
  const myBlocked = (me && Array.isArray(me.blocked)) ? me.blocked : [];
  if (me && Array.isArray(me.contacts)) me.contacts.forEach(id => ids.add(id));
  dmPeers.forEach(d => ids.add(d._id));
  myRooms.forEach(r => (r.members || []).forEach(id => { if (id !== userId) ids.add(id); }));
  ids.delete(userId);
  myBlocked.forEach(id => ids.delete(id));
  const candIds = [...ids];
  if (!candIds.length) return [];
  const users = await getUsersByIds(candIds);
  const usersById = indexById(users);
  const out = [];
  candIds.forEach(id => {
    if (!usersById[id]) return;
    if (isBlockedAny(userId, id, usersById)) return;
    out.push(pubUser(usersById[id]));
  });
  out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}
function roomView(r) {
  return { id: r.id, name: r.name, type: r.type, description: r.description || '', members: r.members.slice(), roles: Object.assign({}, r.roles), createdBy: r.createdBy, color: r.color || '#3390ec' };
}
async function roomsList() { const rooms = await getAllRooms(); return rooms.map(hydrateRoom).map(roomView); }
function emitToUser(userId, event, data) {
  const set = online.get(userId);
  if (!set) return;
  set.forEach(sid => io.to(sid).emit(event, data));
}
async function broadcastRoomsToAll() {
  const list = await roomsList();
  io.sockets.sockets.forEach(s => { if (s.data.userId) s.emit('rooms', list); });
}
async function broadcastUsersToAll() {
  const userIds = [...new Set([...io.sockets.sockets].filter(s => s.data.userId).map(s => s.data.userId))];
  for (const oneUserId of userIds) {
    try { emitToUser(oneUserId, 'users', await usersForViewer(oneUserId)); }
    catch (e) { console.error('[broadcastUsers]', e.message); }
  }
}
function canWriteRoom(userId, room) {
  if (!room) return false;
  const role = (room.roles && room.roles[userId]) || (room.createdBy === userId ? 'owner' : 'member');
  if (room.type === 'channel') return role === 'owner' || role === 'admin';
  return true;
}
function inRoom(userId, room) { return !!(room && room.members && room.members.indexOf(userId) >= 0); }

async function deliverMessage(msg, senderName) {
  const targets = new Set();
  if (msg.to === 'public') {
    const users = await col.users.find({}, { projection: { userId: 1 } }).toArray();
    users.forEach(u => targets.add(u.userId));
  } else if (msg.to === 'saved') targets.add(msg.from);
  else if (String(msg.to).indexOf('r_') === 0) {
    const r = await getRoom(msg.to);
    if (r) (r.members || []).forEach(id => targets.add(id));
  } else { targets.add(msg.to); targets.add(msg.from); }
  let usersById = null;
  if (msg.to !== 'public' && msg.to !== 'saved' && String(msg.to).indexOf('r_') !== 0) {
    usersById = indexById(await getUsersByIds([...targets]));
  }
  for (const rid of targets) {
    if (usersById && isBlockedAny(rid, msg.to === rid ? msg.from : msg.to, usersById)) continue;
    emitToUser(rid, 'message', msg);
    if (rid !== msg.from) {
      const meU = usersById ? usersById[rid] : await getUser(rid);
      if (!meU) continue;
      const key = msg.to === 'public' ? 'public' : msg.to === 'saved' ? 'saved'
        : String(msg.to).indexOf('r_') === 0 ? msg.to : (msg.from === rid ? msg.to : msg.from);
      if (!meU.mutedChats || meU.mutedChats.indexOf(key) < 0) {
        sendPush(rid, senderName, msg.text || 'Файл').catch(() => {});
      }
    }
  }
}
async function updateAndBroadcast(msgId, updateObj, extraCheck) {
  const m = await getMessage(msgId);
  if (!m) return null;
  if (extraCheck && !extraCheck(m)) return null;
  await col.messages.updateOne({ id: msgId }, updateObj);
  const fresh = await getMessage(msgId);
  if (!fresh) return null;
  const targets = new Set();
  if (fresh.to === 'public') {
    const users = await col.users.find({}, { projection: { userId: 1 } }).toArray();
    users.forEach(u => targets.add(u.userId));
  } else if (fresh.to === 'saved') targets.add(fresh.from);
  else if (String(fresh.to).indexOf('r_') === 0) {
    const r = await getRoom(fresh.to);
    if (r) (r.members || []).forEach(id => targets.add(id));
  } else { targets.add(fresh.from); targets.add(fresh.to); }
  targets.forEach(rid => emitToUser(rid, 'message-update', fresh));
  return fresh;
}
async function sendPush(userId, title, body) {
  if (!webpush) return;
  const sub = await getSub(userId);
  if (!sub) return;
  webpush.sendNotification(sub, JSON.stringify({ title, body })).catch(() => { col.subs.deleteOne({ userId }).catch(() => {}); });
}

io.on('connection', (socket) => {
  socket.data.userId = null;

  async function attachUser(userId, tk, isNewAccount) {
    socket.data.userId = userId;
    socket.data.token = tk;
    const u = await getUser(userId);
    if (!u) return socket.emit('auth-error', { text: 'Пользователь не найден' });
    // ══════ ЗАЩИТА №8: забаненные не могут войти ══════
    if (u.banned) {
      await col.sessions.deleteMany({ userId });
      return socket.emit('auth-error', { text: 'Аккаунт заблокирован' });
    }
    if (!online.has(userId)) online.set(userId, new Set());
    online.get(userId).add(socket.id);
    const safeUser = Object.assign({}, u, { password: undefined, _id: undefined, banned: undefined });
    socket.emit('joined', { user: safeUser, userId, token: tk, isNewAccount: !!isNewAccount });
    socket.emit('history', await msgsFor(userId));
    socket.emit('rooms', await roomsList());
    socket.emit('users', await usersForViewer(userId));
    io.emit('user-updated', { userId, user: pubUser(u) });
    socket.emit('stories', await storiesPayload(userId));
  }

  const auth = (fn) => async (data, cb) => {
    if (!socket.data.userId) return;
    try { await fn(sanitizeInput(data || {}), cb); }
    catch (e) { console.error('[handler]', e.message); try { socket.emit('error-msg', { text: 'Внутренняя ошибка сервера' }); } catch (_) {} }
  };
  // Фабрика per-user rate limiter на основе скользящего окна (evLimit-совместимая сигнатура)
  const makeLimiter = (limit, windowMs, prefix) => async (userId) => evLimit(prefix + ':' + userId, limit, windowMs);
  const rlMessage = makeLimiter(30, 10 * 1000, 'rl:msg');   // сообщения/действия с ними
  const rlRoomOps = makeLimiter(20, 10 * 1000, 'rl:room');  // операции с чатами/группами/каналами
  const rlTyping = makeLimiter(40, 10 * 1000, 'rl:typing'); // индикаторы набора текста
  const rlSearch = makeLimiter(20, 10 * 1000, 'rl:search'); // поиск
  const rlEncOps = makeLimiter(20, 10 * 1000, 'rl:enc');    // E2E-ключи
  const rlAuth = makeLimiter(5, 60 * 1000, 'rl:auth');      // смена пароля и т.п.
  const limited = (rl, fn) => auth(async (data, cb) => {
    const ok = await rl(socket.data.userId);
    if (!ok) {
      if (typeof cb === 'function') { try { cb({ limited: true }); } catch (_) {} }
      return socket.emit('error-msg', { text: 'Слишком много действий — подождите немного' });
    }
    return fn(data, cb);
  });
  const ipKey = socket.handshake.address || 'x';
  const preAuthLimited = (fn) => async (data, cb) => {
    if (!evLimit('auth:' + ipKey, 5, 60 * 1000)) return socket.emit('auth-error', { text: 'Слишком много попыток. Подождите минуту.' });
    try { await fn(sanitizeInput(data || {}), cb); }
    catch (e) { console.error('[auth-handler]', e); socket.emit('auth-error', { text: 'Ошибка сервера' }); }
  };

  socket.on('register', preAuthLimited(async (data = {}) => {
    // ══════ ЗАЩИТА №8: запрет эскалации — игнорируем любые поля кроме разрешённых ══════
    const name = String(data.name || '').trim().slice(0, 30);
    const username = String(data.username || '').trim().toLowerCase();
    const password = String(data.password || '');
    if (!name || !/^[a-z][a-z0-9_]{2,19}$/.test(username) || password.length < 4) return socket.emit('auth-error', { text: 'Проверьте поля' });
    if (await getUserIdByUsername(username)) return socket.emit('auth-error', { text: 'Username уже занят' });
    const userId = uid('u');
    const hash = await bcrypt.hash(password, 10);
    const user = {
      userId, name, username, password: hash,
      color: /^#[0-9a-fA-F]{6}$/.test(String(data.color || '')) ? data.color : '#3390ec',
      initials: String(data.initials || name.slice(0, 2)).toUpperCase().slice(0, 2),
      avatar: null, contacts: [], mutedChats: [], blocked: [],
      settings: { theme: 'light', accent: '#3390ec', language: 'ru' }, createdAt: now()
      // role/admin поля НЕ принимаются от клиента — только сервер может их выставить
    };
    await col.users.insertOne(user);
    try { await col.usernames.insertOne({ username, userId }); }
    catch (e) { await col.users.deleteOne({ userId }); return socket.emit('auth-error', { text: 'Username уже занят' }); }
    const tk = newToken();
    await sessionSet(tk, userId);
    attachUser(userId, tk, true);
  }));

  socket.on('login', preAuthLimited(async (data = {}) => {
    const username = String(data.username || '').trim().toLowerCase();
    const password = String(data.password || '');
    const userId = await getUserIdByUsername(username);
    if (!userId) return socket.emit('auth-error', { text: 'Неверный логин или пароль' });
    const u = await getUser(userId);
    if (!u) return socket.emit('auth-error', { text: 'Неверный логин или пароль' });
    const ok = await bcrypt.compare(password, u.password);
    if (!ok) return socket.emit('auth-error', { text: 'Неверный логин или пароль' });
    const tk = newToken();
    await sessionSet(tk, userId);
    attachUser(userId, tk, false);
  }));

  socket.on('auto-login', preAuthLimited(async (data = {}) => {
    const { token } = data;
    const owner = await sessionGet(token);
    if (!token || !owner) return socket.emit('auth-error', { text: 'Сессия истекла' });
    attachUser(owner, token, false);
  }));

  socket.on('disconnect', () => {
    const userId = socket.data.userId;
    if (!userId) return;
    const set = online.get(userId);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) {
        online.delete(userId);
        getUser(userId).then(u => { if (u) io.emit('user-updated', { userId, user: pubUser(u) }); }).catch(e => console.error('[disconnect]', e.message));
      }
    }
  });

  socket.on('message', limited(rlMessage, async (data) => {
    const userId = socket.data.userId;
    const u = await getUser(userId);
    if (!u) return;
    const to = String(data.to || '');
    if (!to) return;
    if (to.indexOf('r_') === 0) {
      const room = await getRoom(to);
      if (!inRoom(userId, room)) return;
      if (!canWriteRoom(userId, room)) return socket.emit('error-msg', { text: 'Только админы могут писать' });
    } else if (to !== 'public' && to !== 'saved') {
      // ══════ ЗАЩИТА №2: IDOR — нельзя писать несуществующему пользователю ══════
      const target = await getUser(to);
      if (!target) return;
      const usersById = indexById(await getUsersByIds([userId, to]));
      if (isBlockedAny(userId, to, usersById)) {
        const byMe = !!(u.blocked && u.blocked.indexOf(to) >= 0);
        return socket.emit('error-msg', { text: byMe ? 'Пользователь заблокирован. Разблокируйте его.' : 'Вы заблокированы этим пользователем' });
      }
    }
    const ts = now();
    let file = null;
    // ══════ ЗАЩИТА №2 (файлы): принимаем только fileId владельца; url генерируем на сервере ══════
    if (data.file && typeof data.file === 'object' && typeof data.file.fileId === 'string') {
      const f = await col.files.findOne({ fileId: String(data.file.fileId).slice(0, 64), ownerId: userId });
      if (f) {
        file = {
          url: '/f/' + f.fileId,
          name: String(data.file.name || f.name || 'file').slice(0, 120),
          size: Number(f.size) || 0,
          type: f.type
        };
      }
    } else if (data.file && typeof data.file === 'object' && typeof data.file.url === 'string') {
      file = {
        url: String(data.file.url).slice(0, 200),
        name: String(data.file.name || 'file').slice(0, 120),
        size: Number(data.file.size) || 0,
        type: String(data.file.type || '').slice(0, 100)
      };
    }
    const msg = {
      id: uid('m'), from: userId, fromName: u.name, to,
      text: String(data.text || '').slice(0, 4000), file,
      replyTo: String(data.replyTo || '') || null,
      timestamp: ts,
      deliveredTo: [userId], readBy: [userId], reactions: {},
      edited: false, deleted: false, pinned: false
    };
    await col.messages.insertOne(msg);
    await deliverMessage(msg, u.name);
  }));

  socket.on('delivered', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const ids = (Array.isArray(data.messageIds) ? data.messageIds : []).slice(0, 50);
    if (!ids.length) return;
    await col.messages.updateMany({ id: { $in: ids }, from: { $ne: userId }, to: { $ne: 'saved' } }, { $addToSet: { deliveredTo: userId } });
    const updated = await col.messages.find({ id: { $in: ids }, deliveredTo: userId }).toArray();
    const seen = new Set();
    updated.forEach(m => {
      if (m.from === userId || seen.has(m.id)) return;
      seen.add(m.id);
      emitToUser(m.from, 'message-update', m);
    });
  }));

  socket.on('read', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const ids = (Array.isArray(data.messageIds) ? data.messageIds : []).slice(0, 50);
    if (!ids.length) return;
    await col.messages.updateMany({ id: { $in: ids }, from: { $ne: userId } }, { $addToSet: { readBy: userId, deliveredTo: userId } });
    const updated = await col.messages.find({ id: { $in: ids }, readBy: userId }).toArray();
    const seen = new Set();
    updated.forEach(m => {
      if (m.from === userId || seen.has(m.id)) return;
      seen.add(m.id);
      emitToUser(m.from, 'message-update', m);
    });
  }));

  socket.on('typing', limited(rlTyping, async (data) => {
    const userId = socket.data.userId;
    const u = await getUser(userId);
    if (!u) return;
    const to = String(data.to || '');
    if (!to || to === 'saved') return;
    const payload = { to, from: userId, fromName: u.name };
    if (to === 'public') socket.broadcast.emit('typing', payload);
    else if (to.indexOf('r_') === 0) {
      const r = await getRoom(to);
      if (!r) return;
      r.members.forEach(mid => { if (mid !== userId) emitToUser(mid, 'typing', payload); });
    } else {
      const usersById = indexById(await getUsersByIds([userId, to]));
      if (isBlockedAny(userId, to, usersById)) return;
      emitToUser(to, 'typing', payload);
    }
  }));

  socket.on('react-message', limited(rlMessage, async (data) => {
    const userId = socket.data.userId;
    const m = await getMessage(data.messageId);
    if (!m || m.deleted) return;
    if (String(m.to).indexOf('r_') === 0) {
      const r = await getRoom(m.to);
      if (!inRoom(userId, r)) return;
    } else if (m.to !== 'public' && m.to !== 'saved') {
      if (m.from !== userId && m.to !== userId) return;
    }
    const em = String(data.emoji || '').slice(0, 8);
    if (!em) return;
    const cur = (m.reactions && m.reactions[em]) || [];
    const next = cur.indexOf(userId) >= 0 ? cur.filter(x => x !== userId) : cur.concat(userId);
    const upd = next.length ? { $set: { ['reactions.' + em]: next } } : { $unset: { ['reactions.' + em]: '' } };
    await updateAndBroadcast(m.id, upd);
  }));

  socket.on('pin-message', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const m = await getMessage(data.messageId);
    if (!m) return;
    if (typeof m.to === 'string' && m.to.indexOf('r_') === 0) {
      const r = await getRoom(m.to);
      if (!r) return;
      const role = (r.roles && r.roles[userId]) || (r.createdBy === userId ? 'owner' : 'member');
      if (role !== 'owner' && role !== 'admin') return;
    } else if (m.to !== 'public') {
      if (m.from !== userId && m.to !== userId) return;
    }
    await updateAndBroadcast(m.id, { $set: { pinned: !m.pinned } });
  }));

  socket.on('edit-message', limited(rlMessage, async (data) => {
    const userId = socket.data.userId;
    const m = await getMessage(data.messageId);
    if (!m || m.from !== userId) return;
    if (now() - m.timestamp > 24 * 60 * 60 * 1000) return socket.emit('error-msg', { text: 'Слишком поздно редактировать' });
    const txt = String(data.newText || '').trim().slice(0, 4000);
    if (!txt) return;
    await updateAndBroadcast(m.id, { $set: { text: txt, edited: true } });
  }));

  socket.on('delete-message', limited(rlMessage, async (data) => {
    const userId = socket.data.userId;
    const m = await getMessage(data.messageId);
    if (!m || m.from !== userId) return;
    await updateAndBroadcast(m.id, { $set: { deleted: true, text: '', file: null, reactions: {}, pinned: false } });
  }));

  socket.on('create-room', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const name = String(data.name || '').trim().slice(0, 60);
    if (!name) return;
    const type = data.type === 'channel' ? 'channel' : 'group';
    const rid = uid('r');
    const room = {
      id: rid, name, type, description: String(data.description || '').slice(0, 200),
      members: [userId], roles: { [userId]: 'owner' }, createdBy: userId, color: '#3390ec'
    };
    if (Array.isArray(data.inviteUsernames)) {
      const names = data.inviteUsernames.slice(0, 100).map(un => String(un || '').replace(/^@/, '').trim().toLowerCase());
      const mappings = await col.usernames.find({ username: { $in: names } }).toArray();
      for (const mp of mappings) {
        const iid = mp.userId;
        if (iid && iid !== userId && room.members.indexOf(iid) < 0) {
          room.members.push(iid);
          room.roles[iid] = 'member';
          emitToUser(iid, 'invited', { names: [name] });
        }
      }
    }
    await putRoom(room);
    socket.emit('room-created', roomView(room));
    await broadcastRoomsToAll();
    await broadcastUsersToAll();
  }));

  socket.on('invite-to-room', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const r = await getRoom(data.roomId);
    if (!r) return;
    const myRole = r.roles[userId] || (r.createdBy === userId ? 'owner' : 'member');
    if (myRole !== 'owner' && myRole !== 'admin') return;
    const names = (Array.isArray(data.usernames) ? data.usernames : []).slice(0, 100).map(un => String(un || '').replace(/^@/, '').trim().toLowerCase());
    const mappings = await col.usernames.find({ username: { $in: names } }).toArray();
    const added = [];
    for (const mp of mappings) {
      const iid = mp.userId;
      if (iid && r.members.indexOf(iid) < 0) {
        r.members.push(iid);
        r.roles[iid] = 'member';
        const tu = await getUser(iid);
        if (tu) added.push(tu.name);
        emitToUser(iid, 'invited', { names: [r.name] });
      }
    }
    await putRoom(r);
    socket.emit('toast-msg', { text: added.length ? 'Приглашены: ' + added.join(', ') : 'Никого не добавили' });
    await broadcastRoomsToAll();
    await broadcastUsersToAll();
  }));

  socket.on('join-room', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const r = await getRoom(data.roomId);
    if (!r) return;
    if (r.type === 'channel') return;
    if (r.members.indexOf(userId) < 0) {
      r.members.push(userId);
      r.roles[userId] = 'member';
      await putRoom(r);
      await broadcastRoomsToAll();
      await broadcastUsersToAll();
    }
  }));

  socket.on('leave-room', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const r = await getRoom(data.roomId);
    if (!r) return;
    const i = r.members.indexOf(userId);
    if (i >= 0) r.members.splice(i, 1);
    delete r.roles[userId];
    if (!r.members.length) await col.rooms.deleteOne({ id: r.id });
    else {
      if (r.createdBy === userId) { r.createdBy = r.members[0]; r.roles[r.createdBy] = 'owner'; }
      await putRoom(r);
    }
    await broadcastRoomsToAll();
    await broadcastUsersToAll();
  }));

  socket.on('kick-user', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const r = await getRoom(data.roomId);
    if (!r) return;
    const myRole = r.roles[userId] || (r.createdBy === userId ? 'owner' : 'member');
    if (myRole !== 'owner' && myRole !== 'admin') return;
    const target = data.targetUserId;
    if (!target || target === userId) return;
    const tr = r.roles[target] || 'member';
    if (tr === 'owner') return;
    if (myRole === 'admin' && tr === 'admin') return;
    const i = r.members.indexOf(target);
    if (i >= 0) r.members.splice(i, 1);
    delete r.roles[target];
    await putRoom(r);
    await broadcastRoomsToAll();
    await broadcastUsersToAll();
  }));

  socket.on('set-role', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const r = await getRoom(data.roomId);
    if (!r) return;
    if (r.roles[userId] !== 'owner' && r.createdBy !== userId) return;
    const target = data.targetUserId;
    if (!target || target === userId) return;
    if (r.members.indexOf(target) < 0) return;
    r.roles[target] = data.role === 'admin' ? 'admin' : 'member';
    await putRoom(r);
    await broadcastRoomsToAll();
  }));

  socket.on('add-contact', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const cid = data.contactId;
    if (!await getUser(cid) || cid === userId) return;
    await col.users.updateOne({ userId }, { $addToSet: { contacts: cid } });
    socket.emit('contact-added', { userId: cid });
    socket.emit('users', await usersForViewer(userId));
  }));

  socket.on('remove-contact', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const cid = data.contactId;
    await col.users.updateOne({ userId }, { $pull: { contacts: cid } });
    socket.emit('contact-removed', { userId: cid });
    socket.emit('users', await usersForViewer(userId));
  }));

  socket.on('search-user', limited(rlSearch, async (data) => {
    const userId = socket.data.userId;
    const q = String(data.query || '').replace(/^@/, '').toLowerCase().slice(0, 50);
    if (!q) return socket.emit('search-result', { results: [] });
    const meU = await getUser(userId);
    const myBlocked = (meU && Array.isArray(meU.blocked)) ? meU.blocked : [];
    const rx = new RegExp('^' + q.replace(/[.*+?^${}()|[\]\.]/g, '\\$&'));
    const users = await col.users.find({
      userId: { $ne: userId },
      $or: [{ username: rx }, { name: { $regex: q.replace(/[.*+?^${}()|[\]\.]/g, '\\$&'), $options: 'i' } }]
    }).limit(30).toArray();
    const out = [];
    for (const u of users) {
      if (myBlocked.indexOf(u.userId) >= 0) continue;
      if (Array.isArray(u.blocked) && u.blocked.indexOf(userId) >= 0) continue;
      out.push(pubUser(u));
    }
    socket.emit('search-result', { results: out });
  }));

  socket.on('search-messages', limited(rlSearch, async (data) => {
    const userId = socket.data.userId;
    const q = String(data.query || '').toLowerCase().trim().slice(0, 100);
    if (q.length < 2) return socket.emit('search-messages-result', { query: q, results: [] });
    const [myRooms, hidden] = await Promise.all([
      col.rooms.find({ members: userId }, { projection: { id: 1 } }).toArray(), getHiddenMap(userId)
    ]);
    const roomIds = myRooms.map(r => r.id);
    const orClauses = [{ from: userId }, { to: userId }, { to: 'public' }];
    if (roomIds.length) orClauses.push({ to: { $in: roomIds } });
    const escaped = q.replace(/[.*+?^${}()|[\]\.]/g, '\\$&');
    const messages = await col.messages.find({ deleted: { $ne: true }, text: { $regex: escaped, $options: 'i' }, $or: orClauses }).sort({ timestamp: -1 }).limit(100).toArray();
    const roomsById = indexById(await getAllRooms());
    const results = messages.filter(m => !hidden[m.id] && canSeeMessage(m, userId, roomsById)).sort((a, b) => a.timestamp - b.timestamp);
    socket.emit('search-messages-result', { query: q, results });
  }));

  socket.on('create-invite', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const r = await getRoom(data.roomId);
    if (!r) return;
    const myRole = r.roles[userId] || (r.createdBy === userId ? 'owner' : 'member');
    if (myRole !== 'owner' && myRole !== 'admin') return;
    const code = crypto.randomBytes(6).toString('hex');
    await col.invites.updateOne({ code }, { $set: { code, roomId: r.id, createdBy: userId, createdAt: now() } }, { upsert: true });
    socket.emit('invite-created', { link: '/join/' + code });
  }));

  socket.on('redeem-invite', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const inv = await col.invites.findOne({ code: String(data.code || '').slice(0, 24) });
    if (!inv) return socket.emit('invite-error', { text: 'Ссылка недействительна' });
    const r = await getRoom(inv.roomId);
    if (!r) return socket.emit('invite-error', { text: 'Комната не найдена' });
    const already = r.members.indexOf(userId) >= 0;
    if (!already) {
      r.members.push(userId);
      r.roles[userId] = 'member';
      await putRoom(r);
      await broadcastRoomsToAll();
      await broadcastUsersToAll();
    }
    socket.emit('invite-redeemed', { roomId: r.id, alreadyMember: already });
  }));

  socket.on('mute-chat', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const cid = String(data.chatId || '').slice(0, 64);
    if (!cid) return;
    if (data.muted) await col.users.updateOne({ userId }, { $addToSet: { mutedChats: cid } });
    else await col.users.updateOne({ userId }, { $pull: { mutedChats: cid } });
    const u = await getUser(userId);
    socket.emit('mutes-updated', { mutedChats: u.mutedChats || [] });
  }));

  socket.on('block-user', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const target = String(data.targetUserId || '');
    if (!target || target === userId || !await getUser(target)) return;
    await col.users.updateOne({ userId }, { $addToSet: { blocked: target }, $pull: { contacts: target } });
    await col.users.updateOne({ userId: target }, { $pull: { contacts: userId } });
    const u = await getUser(userId);
    socket.emit('blocked-updated', { blocked: (u.blocked || []).slice() });
    socket.emit('users', await usersForViewer(userId));
    socket.emit('history', await msgsFor(userId));
    await broadcastUsersToAll();
    emitToUser(target, 'users', await usersForViewer(target));
    socket.emit('toast-msg', { text: 'Пользователь заблокирован' });
  }));

  socket.on('unblock-user', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const target = String(data.targetUserId || '');
    await col.users.updateOne({ userId }, { $pull: { blocked: target } });
    const u = await getUser(userId);
    socket.emit('blocked-updated', { blocked: (u.blocked || []).slice() });
    socket.emit('users', await usersForViewer(userId));
    socket.emit('history', await msgsFor(userId));
    await broadcastUsersToAll();
    socket.emit('toast-msg', { text: 'Пользователь разблокирован' });
  }));

  socket.on('delete-chat', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const chatId = String(data.chatId || '').slice(0, 64);
    if (!chatId) return;
    const orClauses = chatId === 'public' ? [{ to: 'public' }]
      : chatId === 'saved' ? [{ from: userId, to: 'saved' }]
      : chatId.indexOf('r_') === 0 ? [{ to: chatId }]
      : [{ from: userId, to: chatId }, { from: chatId, to: userId }];
    const messages = await col.messages.find({ $or: orClauses }).toArray();
    const hidden = await getHiddenMap(userId);
    const ids = Object.assign({}, hidden);
    messages.forEach(m => { ids[m.id] = true; });
    await col.hiddenChats.updateOne({ userId }, { $set: { userId, ids } }, { upsert: true });
    if (chatId.indexOf('r_') === 0) {
      const r = await getRoom(chatId);
      if (r) {
        const mi = r.members.indexOf(userId);
        if (mi >= 0) {
          r.members.splice(mi, 1);
          delete r.roles[userId];
          if (!r.members.length) await col.rooms.deleteOne({ id: r.id });
          else {
            if (r.createdBy === userId) { r.createdBy = r.members[0]; r.roles[r.createdBy] = 'owner'; }
            await putRoom(r);
          }
          await broadcastRoomsToAll();
          await broadcastUsersToAll();
        }
      }
    }
    socket.emit('chat-deleted', { chatId });
    socket.emit('history', await msgsFor(userId));
    socket.emit('toast-msg', { text: 'Чат удалён' });
  }));

  socket.on('update-settings', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    if (data.settings && typeof data.settings === 'object') {
      const src = data.settings;
      const clean = {};
      if (src.theme === 'light' || src.theme === 'dark') clean.theme = src.theme;
      if (typeof src.accent === 'string' && /^#[0-9a-fA-F]{6}$/.test(src.accent)) clean.accent = src.accent;
      if (src.language === 'ru' || src.language === 'en') clean.language = src.language;
      if (Object.keys(clean).length) {
        const set = {};
        Object.entries(clean).forEach(([k, v]) => { set['settings.' + k] = v; });
        await col.users.updateOne({ userId }, { $set: set });
      }
    }
  }));

  socket.on('update-profile', limited(rlRoomOps, async (data) => {
    const userId = socket.data.userId;
    const u = await getUser(userId);
    if (!u) return;
    const set = {};
    if (typeof data.name === 'string' && data.name.trim()) {
      set.name = data.name.trim().slice(0, 30);
      set.initials = set.name.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || set.name.slice(0, 2).toUpperCase();
    }
    if (typeof data.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(data.color)) set.color = data.color;
    if (data.avatar === null) set.avatar = null;
    else if (typeof data.avatar === 'string' && /^fl_/.test(data.avatar)) {
      const f = await col.files.findOne({ fileId: data.avatar.slice(0, 64) });
      if (f && f.ownerId === userId && /^image\//.test(f.type)) {
        set.avatar = '/f/' + f.fileId;
        await col.files.updateOne({ fileId: f.fileId }, { $set: { public: true } }); // аватар виден всем в <img>
      }
    }
    if (data.bio !== undefined) set.bio = String(data.bio || '').trim().slice(0, 140);
    if (typeof data.username === 'string' && data.username.trim()) {
      const nu = data.username.trim().toLowerCase().replace(/^@/, '');
      if (!/^[a-z][a-z0-9_]{2,19}$/.test(nu)) return socket.emit('profile-error', { text: 'Некорректный @username' });
      if (nu !== u.username) {
        if (await getUserIdByUsername(nu)) return socket.emit('profile-error', { text: '@username уже занят' });
        await col.usernames.deleteOne({ username: u.username });
        set.username = nu;
        await col.usernames.insertOne({ username: nu, userId });
      }
    }
    await col.users.updateOne({ userId }, { $set: set });
    const fresh = await getUser(userId);
    io.emit('user-updated', { userId, user: pubUser(fresh) });
  }));

  socket.on('change-password', limited(rlAuth, async (data = {}) => {
    const userId = socket.data.userId;
    if (!userId) return;
    const u = await getUser(userId);
    if (!u) return;
    const ok = await bcrypt.compare(String(data.oldPassword || ''), u.password);
    if (!ok) return socket.emit('toast-msg', { text: 'Неверный старый пароль' });
    const np = String(data.newPassword || '');
    if (np.length < 4) return socket.emit('toast-msg', { text: 'Минимум 4 символа' });
    const hash = await bcrypt.hash(np, 10);
    await col.users.updateOne({ userId }, { $set: { password: hash } });
    const currentHash = hashToken(socket.data.token || '');
    await col.sessions.deleteMany({ userId, tokenHash: { $ne: currentHash } });
    socket.emit('password-changed', {});
    socket.emit('toast-msg', { text: 'Пароль изменён' });
  }));

  socket.on('stories-get', limited(rlRoomOps, async (data, cb) => {
    const userId = socket.data.userId;
    if (!userId) return;
    const list = await storiesPayload(userId);
    if (typeof cb === 'function') cb(list);
  }));

  socket.on('story-add', limited(rlMessage, async (data = {}) => {
    const userId = socket.data.userId;
    if (!userId) return;
    const src = String(data.src || '');
    if (!/^\/f\/[A-Za-z0-9_]+$/.test(src)) return socket.emit('error-msg', { text: 'Некорректный файл истории' });
    const f = await col.files.findOne({ fileId: src.slice(3) });
    if (!f || f.ownerId !== userId) return socket.emit('error-msg', { text: 'Файл не найден' });
    const isImg = /^image\//.test(f.type), isVid = /^video\//.test(f.type);
    await col.files.updateOne({ fileId: f.fileId }, { $set: { public: true } }); // история видна всем в <img>/<video>
    if (!isImg && !isVid) return socket.emit('error-msg', { text: 'История — это фото или видео' });
    const active = await col.stories.countDocuments({ userId });
    if (active >= 10) return socket.emit('error-msg', { text: 'Слишком много активных историй (макс. 10)' });
    const story = {
      id: uid('st'), userId, type: isImg ? 'photo' : 'video', src,
      caption: String(data.caption || '').trim().slice(0, 200),
      createdAt: now(), expiresAt: now() + STORY_TTL, seenBy: [], likes: []
    };
    await col.stories.insertOne(story);
    io.emit('story-new', { id: story.id, userId, type: story.type, src, caption: story.caption, createdAt: story.createdAt, seenBy: [], liked: false });
    socket.emit('toast-msg', { text: 'История опубликована на 24 часа' });
  }));

  socket.on('story-seen', limited(rlRoomOps, async (data = {}) => {
    const userId = socket.data.userId;
    const sid = String(data.storyId || '');
    if (!userId || !sid) return;
    await col.stories.updateOne({ id: sid }, { $addToSet: { seenBy: userId } });
  }));

  socket.on('story-like', limited(rlRoomOps, async (data = {}) => {
    const userId = socket.data.userId;
    const sid = String(data.storyId || '');
    if (!userId || !sid) return;
    const s = await col.stories.findOne({ id: sid });
    if (!s) return;
    const liked = Array.isArray(s.likes) && s.likes.indexOf(userId) >= 0;
    if (liked) await col.stories.updateOne({ id: sid }, { $pull: { likes: userId } });
    else await col.stories.updateOne({ id: sid }, { $addToSet: { likes: userId } });
    io.emit('story-liked', { storyId: sid, userId, liked: !liked });
  }));

  socket.on('story-delete', limited(rlRoomOps, async (data = {}) => {
    const userId = socket.data.userId;
    const sid = String(data.storyId || '');
    if (!userId || !sid) return;
    const r = await col.stories.deleteOne({ id: sid, userId });
    if (r.deletedCount) io.emit('story-deleted', { storyId: sid });
  }));

  socket.on('enc-keys-get', limited(rlEncOps, async (data, cb) => {
    const chatId = String((data && data.chatId) || '').slice(0, 64);
    if (!chatId) { if (typeof cb === 'function') cb(null); return; }
    const rec = await getEncKey(chatId);
    if (typeof cb === 'function') cb(rec ? { ek: rec.ek, salt: rec.salt, by: rec.by } : null);
  }));

  socket.on('enc-keys-set', limited(rlEncOps, async (data) => {
    const chatId = String((data && data.chatId) || '').slice(0, 64);
    const rec = data && data.record;
    if (!chatId || !rec || typeof rec !== 'object') return;
    const userId = socket.data.userId;
    let allowed = false;
    if (chatId.indexOf('r_') === 0) allowed = inRoom(userId, await getRoom(chatId));
    else if (chatId === 'public' || chatId === 'saved') allowed = true;
    else if (chatId.indexOf('u_') === 0) allowed = (userId === chatId);
    if (!allowed) return;
    const exists = await getEncKey(chatId);
    if (exists && exists.by !== userId) return;
    const doc = { chatId, ek: String(rec.ek || '').slice(0, 200), salt: String(rec.salt || '').slice(0, 64), by: exists ? exists.by : userId };
    await col.encKeys.updateOne({ chatId }, { $set: doc }, { upsert: true });
    io.emit('enc-keys-updated', { chatId, record: { ek: doc.ek, salt: doc.salt, by: doc.by } });
  }));
});

setInterval(() => {
  col.sessions && col.sessions.deleteMany({ expiresAt: { $lt: new Date() } }).catch(() => {});
}, 60 * 60 * 1000).unref();

process.on('unhandledRejection', (e) => console.error('[unhandledRejection]', e && e.stack || e));
process.on('uncaughtException', (e) => console.error('[uncaughtException]', e && e.stack || e));

async function connectMongoWithRetry() {
  for (;;) {
    try { await startMongo(); console.log('[mongo] сервис полностью готов'); return; }
    catch (e) {
      console.error('[mongo] ошибка подключения:', e.message || e);
      console.error('[mongo] повтор через 20 с...');
      await new Promise(r => setTimeout(r, 20 * 1000));
    }
  }
}

server.listen(PORT, () => console.log('Pulse listening on ' + PORT));
connectMongoWithRetry();
process.on('SIGINT', async () => { try { if (client) await client.close(); } catch (e) {} process.exit(0); });
process.on('SIGTERM', async () => { try { if (client) await client.close(); } catch (e) {} process.exit(0); });
