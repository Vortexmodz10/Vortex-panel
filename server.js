const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'vortex-super-secret-change-me';
const DB_FILE = path.join(__dirname, 'db.json');
const OWNER_REF = 'VORTEX-OWNER';

app.use(cors());
app.use(express.json());

// ---------- DB ----------
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    const init = {
      users: [{
        id: 1,
        username: 'owner',
        pass: bcrypt.hashSync('vortex@2026', 10),
        role: 'admin',
        status: 'active',
        ref: OWNER_REF,
        createdAt: new Date().toISOString()
      }],
      licenses: [],
      referrals: [],
      logs: [],
      usedRefs: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(init, null, 2));
    return init;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function saveDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }
let DB = loadDB();

function log(user, action) {
  DB.logs.unshift({ time: new Date().toISOString(), user, action });
  if (DB.logs.length > 200) DB.logs.pop();
  saveDB(DB);
}
function genRef() {
  return 'VX-' + Math.random().toString(36).substring(2, 10).toUpperCase();
}

// ---------- Rate limiting ----------
const tries = {};
function rateLimit(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();
  if (!tries[ip]) tries[ip] = { count: 0, until: 0 };
  if (tries[ip].until > now) {
    return res.status(429).json({ error: 'Too many attempts. Locked for ' + Math.ceil((tries[ip].until - now) / 1000) + 's' });
  }
  req.rateInfo = tries[ip];
  next();
}
function recordFail(ip) {
  if (!tries[ip]) tries[ip] = { count: 0, until: 0 };
  tries[ip].count++;
  if (tries[ip].count >= 5) {
    tries[ip].until = Date.now() + 5 * 60 * 1000;
    tries[ip].count = 0;
  }
}

// ---------- Auth ----------
function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch { res.status(401).json({ error: 'Invalid token' }); }
}
function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

// ---------- Routes ----------
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'vortex.html')));

app.post('/api/register', (req, res) => {
  const { username, password, referral } = req.body;
  const ref = (referral || '').trim().toUpperCase();
  if (!ref) return res.status(400).json({ error: 'Referral code required' });
  if (!username || !password) return res.status(400).json({ error: 'Username & password required' });
  if (username.length < 3) return res.status(400).json({ error: 'Username min 3 chars' });
  if (password.length < 6) return res.status(400).json({ error: 'Password min 6 chars' });
  if (DB.users.some(u => u.username.toLowerCase() === username.toLowerCase()))
    return res.status(400).json({ error: 'Username exists' });

  const refUser = DB.users.find(u => u.ref === ref);
  if (!refUser) return res.status(400).json({ error: 'Invalid referral code' });
  if (ref !== OWNER_REF && DB.usedRefs.includes(ref))
    return res.status(400).json({ error: 'Referral code already used' });

  const newRef = genRef();
  const hashed = bcrypt.hashSync(password, 10);
  DB.users.push({
    id: Date.now(), username, pass: hashed, role: 'user',
    status: 'active', ref: newRef, createdAt: new Date().toISOString()
  });
  if (ref !== OWNER_REF) DB.usedRefs.push(ref);
  DB.referrals.unshift({ user: username, code: ref, date: new Date().toISOString() });
  log(username, 'Registered via ' + ref);
  saveDB(DB);
  res.json({ ok: true, message: 'Account created' });
});

app.post('/api/login', rateLimit, (req, res) => {
  const { username, password } = req.body;
  const ip = req.ip;
  const user = DB.users.find(u => u.username.toLowerCase() === (username || '').toLowerCase());
  if (!user || !bcrypt.compareSync(password || '', user.pass)) {
    recordFail(ip);
    log(username || 'unknown', 'Failed login');
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  if (user.status === 'suspended') {
    log(username, 'Login blocked (suspended)');
    return res.status(403).json({ error: 'Account suspended' });
  }
  tries[ip] = { count: 0, until: 0 };
  const token = jwt.sign({ id: user.id, username: user.username, role: user.role, ref: user.ref }, JWT_SECRET, { expiresIn: '12h' });
  log(user.username, 'Login successful');
  res.json({ token, username: user.username, role: user.role, ref: user.ref });
});

app.get('/api/me', auth, (req, res) => {
  res.json({ username: req.user.username, role: req.user.role, ref: req.user.ref });
});

app.get('/api/users', auth, adminOnly, (req, res) => {
  res.json(DB.users.map(u => ({ id: u.id, username: u.username, role: u.role, status: u.status, ref: u.ref })));
});

app.post('/api/users/:id/toggle', auth, adminOnly, (req, res) => {
  const u = DB.users.find(x => x.id === +req.params.id);
  if (!u) return res.status(404).json({ error: 'Not found' });
  if (u.role === 'admin') return res.status(400).json({ error: 'Cannot suspend owner' });
  u.status = u.status === 'active' ? 'suspended' : 'active';
  log(req.user.username, (u.status === 'suspended' ? 'Suspended ' : 'Activated ') + u.username);
  saveDB(DB);
  res.json({ ok: true });
});

app.delete('/api/users/:id', auth, adminOnly, (req, res) => {
  const u = DB.users.find(x => x.id === +req.params.id);
  if (!u) return res.status(404).json({ error: 'Not found' });
  if (u.role === 'admin') return res.status(400).json({ error: 'Cannot delete owner' });
  DB.users = DB.users.filter(x => x.id !== +req.params.id);
  log(req.user.username, 'Deleted ' + u.username);
  saveDB(DB);
  res.json({ ok: true });
});

app.get('/api/licenses', auth, adminOnly, (req, res) => res.json(DB.licenses));
app.post('/api/licenses', auth, adminOnly, (req, res) => {
  const { note } = req.body;
  if (!note) return res.status(400).json({ error: 'Note required' });
  const key = 'VORTEX-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
  DB.licenses.unshift({ key, note, date: new Date().toISOString() });
  log(req.user.username, 'Generated license ' + key);
  saveDB(DB);
  res.json({ ok: true, key });
});
app.delete('/api/licenses/:index', auth, adminOnly, (req, res) => {
  const i = +req.params.index;
  if (!DB.licenses[i]) return res.status(404).json({ error: 'Not found' });
  const k = DB.licenses[i].key;
  DB.licenses.splice(i, 1);
  log(req.user.username, 'Revoked ' + k);
  saveDB(DB);
  res.json({ ok: true });
});

app.get('/api/logs', auth, adminOnly, (req, res) => res.json(DB.logs));
app.get('/api/referrals', auth, adminOnly, (req, res) => res.json(DB.referrals));
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.listen(PORT, () => console.log('VORTEX Panel running on port ' + PORT));