// ===== VORTEX MODZ PANEL - Cloudflare Worker Backend =====
const OWNER_REF = 'VORTEX-OWNER';
const JWT_SECRET = 'vortex_owner_secret_9988776655_secure';

// ----- Password Hashing (Web Crypto) -----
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

// ----- JWT (HMAC) -----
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

// ----- Helpers -----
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
  await env.DB.prepare('INSERT INTO logs (user, action) VALUES (?, ?)').bind(user, action).run();
}
async function getUser(request, env) {
  const auth = request.headers.get('Authorization');
  if (!auth) return null;
  try { return await verifyToken(auth.split(' ')[1], JWT_SECRET); } catch { return null; }
}

// ===== Main Worker =====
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

    // Register
    if (path === '/api/register' && method === 'POST') {
      const { username, password, referral } = await request.json();
      const ref = (referral || '').trim().toUpperCase();
      if (!ref) return json({ error: 'Referral code required' }, 400);
      if (!username || !password) return json({ error: 'Username & password required' }, 400);
      if (username.length < 3) return json({ error: 'Username min 3 chars' }, 400);
      if (password.length < 6) return json({ error: 'Password min 6 chars' }, 400);

      const exists = await env.DB.prepare('SELECT id FROM users WHERE LOWER(username)=LOWER(?)').bind(username).first();
      if (exists) return json({ error: 'Username exists' }, 400);

      const refUser = await env.DB.prepare('SELECT * FROM users WHERE ref=?').bind(ref).first();
      if (!refUser) return json({ error: 'Invalid referral code' }, 400);

      if (ref !== OWNER_REF) {
        const used = await env.DB.prepare('SELECT ref FROM used_refs WHERE ref=?').bind(ref).first();
        if (used) return json({ error: 'Referral code already used' }, 400);
      }

      const newRef = 'VX-' + Math.random().toString(36).substring(2, 10).toUpperCase();
      const hashed = await hashPassword(password);
      await env.DB.prepare('INSERT INTO users (username, pass, role, status, ref) VALUES (?, ?, ?, ?, ?)').bind(username, hashed, 'user', 'active', newRef).run();

      if (ref !== OWNER_REF) {
        await env.DB.prepare('INSERT INTO used_refs (ref) VALUES (?)').bind(ref).run();
      }
      await log(env, username, 'Registered via ' + ref);
      return json({ ok: true, message: 'Account created' });
    }

    // Login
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
      return json({ token, username: user.username, role: user.role, ref: user.ref });
    }

    // Me
    if (path === '/api/me' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me) return json({ error: 'Unauthorized' }, 401);
      return json({ username: me.username, role: me.role, ref: me.ref });
    }

    // Users list
    if (path === '/api/users' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT id, username, role, status, ref FROM users').all();
      return json(results);
    }

    // Toggle user status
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

    // Delete user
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

    // Licenses
    if (path === '/api/licenses' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT * FROM licenses ORDER BY id DESC').all();
      return json(results);
    }
    if (path === '/api/licenses' && method === 'POST') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { note } = await request.json();
      if (!note) return json({ error: 'Note required' }, 400);
      const key = 'VORTEX-' + Math.random().toString(36).substring(2, 8).toUpperCase() + '-' + Math.floor(1000 + Math.random() * 9000);
      await env.DB.prepare('INSERT INTO licenses (key, note) VALUES (?, ?)').bind(key, note).run();
      await log(env, me.username, 'Generated license ' + key);
      return json({ ok: true, key });
    }
    if (path.match(/^\/api\/licenses\/\d+$/) && method === 'DELETE') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const id = path.split('/')[3];
      await env.DB.prepare('DELETE FROM licenses WHERE id=?').bind(id).run();
      await log(env, me.username, 'Revoked license id ' + id);
      return json({ ok: true });
    }

    // Logs
    if (path === '/api/logs' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT * FROM logs ORDER BY id DESC LIMIT 200').all();
      return json(results);
    }

    // Referrals
    if (path === '/api/referrals' && method === 'GET') {
      const me = await getUser(request, env);
      if (!me || me.role !== 'admin') return json({ error: 'Admin only' }, 403);
      const { results } = await env.DB.prepare('SELECT username as user, ref as code, created_at as date FROM users ORDER BY id DESC').all();
      return json(results);
    }

    return json({ error: 'Not found' }, 404);
  }
};
