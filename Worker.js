const OWNER_REF = 'VORTEX-OWNER';
const JWT_SECRET = 'vortex_owner_secret_9988776655_secure';

async function hashPassword(password) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMaterial, 256);
  const saltHex = [...salt].map(b => b.toString(16).padStart(2, '0')).join('');
  const hashHex = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  return saltHex + ':' + hashHex;
}
async function verifyPassword(password, stored) {
  const [saltHex, hashHex] = stored.split(':');
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map(h => parseInt(h, 16)));
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, keyMaterial, 256);
  const hashHex2 = [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex2 === hashHex;
}
function b64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function signToken(payload, secret) {
  const enc = new TextEncoder();
  const header = b64url(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const data = header + '.' + body;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return data + '.' + b64url(sig);
}
async function verifyToken(token, secret) {
  const [header, body, sig] = token.split('.');
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  const sigBytes = Uint8Array.from(atob(sig.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const ok = await crypto.subtle.verify('HMAC', key, sigBytes, enc.encode(header + '.' + body));
  if (!ok) throw new Error('Invalid token');
  return JSON.parse(atob(body.replace(/-/g, '+').replace(/_/g, '/')));
}
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS'
    }
  });
}
async function log(env, user, action) {
  const safeUser = (user === 'Vortex_owner') ? 'Owner Account' : user;
  await env.DB.prepare('INSERT INTO logs (user, action) VALUES (?, ?)').bind(safeUser, action).run();
}
async function getUser(request, env) {
  const auth = request.headers.get('Authorization');
  if (!auth) return null;
  try { return await verifyToken(auth.split(' ')[1], JWT_SECRET); } catch { return null; }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type,Authorization'
        }
      });
    }

    if (path === '/' || path === '/api/health') {
      return json({ status: 'ok', panel: 'Vortex Modz Backend', time: new Date().toISOString() });
    }

    if (path === '/api/register' && method === 'POST') {
      const { username, password, referral } = await request.json();
      const ref = (referral || '').trim().toUpperCase();
      if (!ref) return json({ error: 'Referral code required' }, 400);
      if (!username || !password) return json({ error: 'Username & password required' }, 400);
      if (username.length < 3) return json({ error: 'Username min 3 chars' }, 400);
      if (password.length < 6) return json({ error: 'Password min 6 chars' }, 400);

      const exists = await env.DB.prepare('SELECT id FROM users WHERE LOWER(username)=LOWER(?)').bind(username).first();
      if (exists) return json({ error: 'Username exists' }, 400);

      if (ref !== OWNER_REF) {
        const rc = await env.DB.prepare('SELECT * FROM referral_codes WHERE code=? AND used=0').bind(ref).first();
        if (!rc) return json({ error: 'Invalid or used referral code' }, 400);
        await env.DB.prepare('UPDATE referral_codes SET used=1 WHERE code=?').bind(ref).run();
      }

      const hashed = await hashPassword(password);
      await env.DB.prepare('INSERT INTO users (username, pass, role, status, ref) VALUES (?, ?, ?, ?, ?)').bind(username, hashed, 'user', 'active', null).run();
      await log(env, username, 'Registered via ' + ref);
      return json({ ok: true, message: 'Account created' });
    }

    if (path === '/api/login' && method === 'POST') {
      const { username, password } = await request.json();
      const user = await env.DB.prepare('SELECT * FROM users WHERE LOWER(username)=LOWER(?)').bind(username || '').first();
      if (!user || !(await verifyPassword(password || '', user.pass))) {
        await log(env, username || 'unknown', 'Failed login');
        return json({ error: 'Invalid credentials' }, 401);
      }
      if (user.status === 'suspended') {
        await log(env, username, 'Login blocked (suspended)');
        return json({ error: 'Account suspended' }, 403);
      }
      const token = await signToken({ id: user.id, username: user.username, role: user.role, ref: user.ref }, JWT_SECRET);
      await log(env, user.username, 'Login successful');
      return json({ token, username: user.username, displayName: user.role === 'admin' ? 'Owner Account' : user.username, role: user.role, ref: user.ref });
    }

    if (path === '/api/me' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me) return json({ error: 'Unauthorized' }, 401);
      return json({ username: me.username, displayName: me.role === 'admin' ? 'Owner Account' : me.username, role: me.role, ref: me.ref });
    }

    if (path === '/api/users' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT id, username, role, status, ref FROM users').all();
      const out = results.map(u => ({
        id: u.id,
        username: u.role === 'admin' ? 'Owner Account' : u.username,
        role: u.role,
        status: u.status,
        ref: u.role === 'admin' ? 'VORTEX-OWNER' : u.ref
      }));
      return json(out);
    }

    if (path.match(/^\/api\/users\/\d+\/toggle$/) && method === 'POST') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const id = path.split('/')[3];
      const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
      if (!u) return json({ error: 'Not found' }, 404);
      if (u.role === 'admin') return json({ error: 'Cannot suspend owner' }, 400);
      const newStatus = u.status === 'active' ? 'suspended' : 'active';
      await env.DB.prepare('UPDATE users SET status=? WHERE id=?').bind(newStatus, id).run();
      await log(env, me.username, (newStatus === 'suspended' ? 'Suspended ' : 'Activated ') + u.username);
      return json({ ok: true });
    }

    if (path.match(/^\/api\/users\/\d+$/) && method === 'DELETE') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const id = path.split('/')[3];
      const u = await env.DB.prepare('SELECT * FROM users WHERE id=?').bind(id).first();
      if (!u) return json({ error: 'Not found' }, 404);
      if (u.role === 'admin') return json({ error: 'Cannot delete owner' }, 400);
      await env.DB.prepare('DELETE FROM users WHERE id=?').bind(id).run();
      await log(env, me.username, 'Deleted ' + u.username);
      return json({ ok: true });
    }

    if (path === '/api/licenses' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me) return json({ error: 'Unauthorized' }, 401);
      let query, params;
      if (me.role === 'admin') {
        query = 'SELECT * FROM licenses ORDER BY rowid DESC';
        params = [];
      } else {
        query = 'SELECT * FROM licenses WHERE created_by=? ORDER BY rowid DESC';
        params = [me.username];
      }
      const stmt = params.length ? env.DB.prepare(query).bind(...params) : env.DB.prepare(query);
      const { results } = await stmt.all();
      const out = [];
      for (const l of results) {
        const d = await env.DB.prepare('SELECT device_id, last_seen FROM license_devices WHERE key=?').bind(l.key).all();
        out.push({ ...l, devices: d.results.map(x => ({ id: x.device_id, last: x.last_seen })) });
      }
      return json(out);
    }

    if (path === '/api/licenses' && method === 'POST') {
      const me = await getUser(request, env);
      if (!me) return json({ error: 'Unauthorized' }, 401);
      const body = await request.json();
      const note = (body.note || '').trim();
      const days = parseInt(body.days || '30', 10);
      const max_devices = parseInt(body.max_devices || '1', 10);
      if (!note) return json({ error: 'Name required' }, 400);
      if (!days || days < 1) return json({ error: 'Invalid days' }, 400);
      if (!max_devices || max_devices < 1) return json({ error: 'Invalid devices' }, 400);

      const key = 'VORTEX-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
      const expires_at = new Date(Date.now() + days * 86400000).toISOString();

      await env.DB.prepare(
        'INSERT INTO licenses (key, note, days, max_devices, expires_at, created_by) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(key, note, days, max_devices, expires_at, me.username).run();

      await log(env, me.username, 'Generated license ' + key);
      return json({ ok: true, key, days, max_devices, expires_at });
    }

    if (path.match(/^\/api\/licenses\/.+$/) && method === 'DELETE') {
      const me = await getUser(request, env);
      if (!me) return json({ error: 'Unauthorized' }, 401);
      const key = decodeURIComponent(path.split('/')[3]);
      const lic = await env.DB.prepare('SELECT * FROM licenses WHERE key=?').bind(key).first();
      if (!lic) return json({ error: 'Not found' }, 404);
      if (me.role !== 'admin' && lic.created_by !== me.username) return json({ error: 'Not allowed' }, 403);
      await env.DB.prepare('DELETE FROM licenses WHERE key=?').bind(key).run();
      await env.DB.prepare('DELETE FROM license_devices WHERE key=?').bind(key).run();
      await log(env, me.username, 'Revoked license ' + key);
      return json({ ok: true });
    }

    if (path === '/api/verify' && method === 'POST') {
      const { key, device_id } = await request.json();
      if (!key || !device_id) return json({ valid: false, error: 'Key and device_id required' }, 400);
      const lic = await env.DB.prepare('SELECT * FROM licenses WHERE key=?').bind(key).first();
      if (!lic) return json({ valid: false, error: 'Invalid key' }, 404);
      if (lic.expires_at && new Date(lic.expires_at) < new Date()) {
        return json({ valid: false, error: 'Key expired' }, 403);
      }
      const devs = await env.DB.prepare('SELECT device_id FROM license_devices WHERE key=?').bind(key).all();
      const deviceIds = devs.results.map(d => d.device_id);
      const isNew = !deviceIds.includes(device_id);
      if (isNew && deviceIds.length >= (lic.max_devices || 1)) {
        return json({ valid: false, error: 'Device limit reached' }, 403);
      }
      if (isNew) {
        await env.DB.prepare('INSERT INTO license_devices (key, device_id, last_seen) VALUES (?, ?, ?)').bind(key, device_id, new Date().toISOString()).run();
      } else {
        await env.DB.prepare('UPDATE license_devices SET last_seen=? WHERE key=? AND device_id=?').bind(new Date().toISOString(), key, device_id).run();
      }
      return json({ valid: true, key, days: lic.days, expires_at: lic.expires_at, max_devices: lic.max_devices });
    }

    if (path === '/api/referrals' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT code, created_by, used, created_at FROM referral_codes ORDER BY created_at DESC').all();
      return json(results.map(r => ({
        code: r.code,
        created_by: r.created_by === 'Vortex_owner' ? 'Owner Account' : r.created_by,
        used: r.used,
        date: r.created_at
      })));
    }

    if (path === '/api/referrals/generate' && method === 'POST') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
let code = '';
for (let i = 0; i < 6; i++) {
  code += chars.charAt(Math.floor(Math.random() * chars.length));
}
      await env.DB.prepare('INSERT INTO referral_codes (code, created_by, used, created_at) VALUES (?, ?, 0, ?)').bind(code, me.username, new Date().toISOString()).run();
      await log(env, me.username, 'Generated referral ' + code);
      return json({ ok: true, code });
    }

    if (path === '/api/logs' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT * FROM logs ORDER BY id DESC LIMIT 200').all();
      return json(results.map(l => ({ ...l, user: l.user === 'Vortex_owner' ? 'Owner Account' : l.user })));
    }

    return json({ error: 'Not found' }, 404);
  }
};
