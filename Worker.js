<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>VORTEX MODZ VVIP PANEL</title>
<style>
:root{--bg:#040a06;--card:#0a140e;--border:#1a3a24;--green:#00ff66;--green2:#00c853;--glow:rgba(0,255,102,.55);--text:#e6fff0;--muted:#7fa890;--red:#ef4444;--yellow:#eab308;--cyan:#06b6d4;}
*{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',system-ui,sans-serif;-webkit-tap-highlight-color:transparent;}
html,body{background:radial-gradient(circle at top,#0a1f12 0%,#040a06 70%);color:var(--text);min-height:100vh;}
#auth{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px;position:relative;}
.auth-menu-btn{position:absolute;top:20px;right:20px;display:flex;flex-direction:column;gap:5px;cursor:pointer;padding:8px;border-radius:8px;background:transparent;border:1px solid var(--border);z-index:20;}
.auth-menu-btn span{width:24px;height:2.5px;border-radius:3px;background:var(--green);box-shadow:0 0 6px var(--glow);}
.auth-menu{position:absolute;top:70px;right:20px;background:var(--card);border:1px solid var(--border);border-radius:12px;padding:8px;z-index:30;display:none;min-width:160px;}
.auth-menu.open{display:block;}
.auth-menu a{display:block;padding:10px 14px;color:var(--muted);text-decoration:none;font-size:13px;font-weight:600;border-radius:8px;}
.auth-menu a:hover{background:rgba(0,255,102,.1);color:var(--green);}
.logo{display:flex;align-items:center;gap:12px;font-size:26px;font-weight:900;letter-spacing:3px;color:#fff;text-shadow:0 0 22px var(--glow);margin-bottom:4px;}
.logo .ic{width:46px;height:46px;border-radius:12px;background:linear-gradient(135deg,var(--green),var(--green2));display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 0 24px var(--glow);animation:spin 8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
.sub{color:var(--muted);font-size:11px;letter-spacing:3px;margin-bottom:20px;}
.create-btn{position:relative;width:100%;max-width:420px;margin-bottom:10px;padding:16px;border-radius:50px;border:2px solid var(--green);background:rgba(0,255,102,.07);color:#fff;font-size:15px;font-weight:800;letter-spacing:1px;display:flex;align-items:center;justify-content:center;gap:10px;cursor:pointer;box-shadow:0 0 22px var(--glow);}
.create-btn .badge{position:absolute;top:-10px;right:16px;background:#ff2d55;font-size:10px;padding:3px 9px;border-radius:20px;font-weight:800;}
.cta-note{margin-bottom:18px;font-size:12px;color:var(--muted);text-align:center;}
.acard{width:100%;max-width:420px;background:rgba(10,20,14,.92);border:1px solid var(--border);border-radius:22px;padding:24px 20px;box-shadow:0 0 40px rgba(0,255,102,.15);backdrop-filter:blur(10px);}
.card-title{text-align:center;font-size:20px;font-weight:900;letter-spacing:2px;margin-bottom:16px;padding-bottom:14px;border-bottom:1px solid var(--border);}
.rgb-text{background:linear-gradient(90deg,#00ff66,#00e5ff,#a855f7,#ff2d55,#00ff66);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:rgbMove 4s linear infinite;font-weight:900;}
@keyframes rgbMove{0%{background-position:0% 50%}100%{background-position:300% 50%}}
.tabs{display:flex;gap:6px;margin-bottom:18px;background:#06100a;padding:5px;border-radius:14px;}
.tab{flex:1;padding:11px;border:none;border-radius:10px;background:transparent;color:var(--muted);font-weight:700;font-size:13px;cursor:pointer;}
.tab.active{background:linear-gradient(90deg,var(--green),var(--green2));color:#041a0c;box-shadow:0 0 16px var(--glow);}
.flabel{display:block;font-size:10px;letter-spacing:1.5px;color:var(--muted);font-weight:700;margin:13px 0 6px;}
.iwrap{display:flex;align-items:center;background:#06100a;border:1px solid var(--border);border-radius:12px;padding:0 12px;}
.iwrap:focus-within{border-color:var(--green);box-shadow:0 0 12px var(--glow);}
.iwrap input{flex:1;background:transparent;border:none;outline:none;color:#fff;font-size:14px;padding:13px 6px;}
.iico{color:var(--muted);font-size:15px;cursor:pointer;}
.pbtn{width:100%;margin-top:16px;padding:15px;border:none;border-radius:14px;background:linear-gradient(90deg,var(--green),var(--green2));color:#041a0c;font-size:15px;font-weight:900;cursor:pointer;box-shadow:0 0 22px var(--glow);}
.note{margin-top:14px;font-size:11px;color:var(--muted);text-align:center;line-height:1.6;}
#app{display:none;}
.topbar{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:rgba(10,20,14,.94);border-bottom:1px solid var(--border);position:sticky;top:0;z-index:50;}
.topbar .brand{display:flex;align-items:center;gap:10px;font-weight:900;font-size:16px;letter-spacing:1px;}
.topbar .ic{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,var(--green),var(--green2));display:flex;align-items:center;justify-content:center;}
.topbar .brand span{color:var(--green);}
.topbar-right{display:flex;align-items:center;gap:10px;}
.chip{display:flex;align-items:center;gap:7px;background:var(--card);border:1px solid var(--border);padding:6px 12px;border-radius:50px;font-size:12px;}
.dot{width:8px;height:8px;border-radius:50%;background:var(--green);}
.lbtn{background:transparent;border:1px solid var(--border);color:var(--red);width:36px;height:36px;border-radius:10px;cursor:pointer;font-size:16px;}
.layout{display:flex;max-width:1200px;margin:0 auto;gap:18px;padding:18px;}
.side{width:220px;display:flex;flex-direction:column;gap:6px;}
.nav{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;background:transparent;border:1px solid transparent;color:var(--muted);font-size:14px;font-weight:600;cursor:pointer;text-align:left;}
.nav.active{background:linear-gradient(90deg,rgba(0,255,102,.15),transparent);border-color:var(--green);color:#fff;}
.content{flex:1;min-width:0;}
.ptitle{font-size:22px;font-weight:900;margin-bottom:18px;}
.ptitle span{color:var(--green);}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:20px;}
.sbox{background:var(--card);border:1px solid var(--border);border-radius:16px;padding:16px;}
.slabel{font-size:11px;color:var(--muted);font-weight:700;}
.sval{font-size:26px;font-weight:900;margin-top:6px;}
.pbox{background:var(--card);border:1px solid var(--border);border-radius:18px;padding:18px;margin-bottom:18px;}
.pbox h3{font-size:14px;color:var(--muted);margin-bottom:14px;}
.arow{display:flex;gap:10px;flex-wrap:wrap;}
.arow input,.arow select{flex:1;min-width:130px;background:#06100a;border:1px solid var(--border);border-radius:10px;padding:11px;color:#fff;outline:none;font-size:13px;}
.presets{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;}
.preset{background:#06100a;border:1px solid var(--border);color:var(--muted);padding:6px 10px;border-radius:8px;font-size:11px;font-weight:700;cursor:pointer;}
.preset.active{background:rgba(0,255,102,.15);border-color:var(--green);color:var(--green);}
.bpurple{background:linear-gradient(90deg,var(--green),var(--green2));color:#041a0c;border:none;border-radius:10px;padding:11px 18px;font-weight:800;cursor:pointer;}
.bsm{padding:6px 10px;font-size:11px;border-radius:8px;border:1px solid var(--border);background:#06100a;color:var(--text);cursor:pointer;font-weight:700;}
.bdanger{border-color:var(--red);color:var(--red);}
.bgreen{border-color:var(--green);color:var(--green);}
table{width:100%;border-collapse:collapse;font-size:13px;}
th{text-align:left;padding:10px 8px;font-size:11px;color:var(--muted);border-bottom:1px solid var(--border);}
td{padding:12px 8px;border-bottom:1px solid rgba(26,58,36,.4);}
.badge{display:inline-block;padding:3px 9px;border-radius:20px;font-size:10px;font-weight:800;}
.bactive{background:rgba(0,255,102,.15);color:var(--green);}
.bsusp{background:rgba(239,68,68,.15);color:var(--red);}
.badmin{background:rgba(0,255,102,.25);color:var(--green);}
.mono{font-family:monospace;font-size:12px;color:var(--cyan);}
.secret{font-family:monospace;background:#06100a;padding:10px;border-radius:8px;color:var(--cyan);letter-spacing:2px;font-size:14px;border:1px dashed var(--border);margin:8px 0;word-break:break-all;}
.keyitem{background:#06100a;border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:10px;}
.keyrow{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;}
.keyname{font-family:monospace;font-size:13px;color:var(--green);font-weight:800;word-break:break-all;}
.keymeta{font-size:11px;color:var(--muted);line-height:1.7;margin-top:6px;}
.keymeta span{color:var(--text);}
.devbadge{display:inline-block;padding:2px 7px;border-radius:20px;font-size:10px;font-weight:800;background:rgba(0,255,102,.15);color:var(--green);}
.devbadge.full{background:rgba(239,68,68,.15);color:var(--red);}
#toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(100px);background:var(--card);border:1px solid var(--green);color:#fff;padding:12px 20px;border-radius:12px;font-size:13px;font-weight:700;z-index:999;transition:transform .3s;}
#toast.show{transform:translateX(-50%) translateY(0);}
@media(max-width:768px){.layout{flex-direction:column;padding:14px;}.side{width:100%;flex-direction:row;overflow-x:auto;}.side::-webkit-scrollbar{display:none;}.nav{flex-shrink:0;}}
</style>
</head>
<body>
  <div id="auth">
  <button class="auth-menu-btn" onclick="toggleAuthMenu()" aria-label="Menu">
    <span></span><span></span><span></span>
  </button>
  <div class="auth-menu" id="authMenu">
    <a href="#">Privacy Policy</a>
    <a href="#">Terms of Service</a>
    <a href="#">About Us</a>
    <a href="#">Contact</a>
  </div>

  <div class="logo"><div class="ic">🌀</div> VORTEX <span class="rgb-text">MODZ</span></div>
  <div class="sub">VVIP PANEL • SECURE ACCESS</div>
  <button class="create-btn" onclick="switchAuth('register')"><span>👤+</span> CREATE FREE ACCOUNT <span class="badge">FREE</span></button>
  <p class="cta-note">🎁 Register and use Vortex Panel</p>
  <div class="acard">
    <div class="card-title rgb-text">VORTEX MODZ PANEL</div>
    <div class="tabs">
      <button class="tab active" id="tabL" onclick="switchAuth('login')">LOGIN</button>
      <button class="tab" id="tabR" onclick="switchAuth('register')">REGISTER</button>
    </div>
    <div id="loginF">
      <label class="flabel">USERNAME</label>
      <div class="iwrap"><input type="text" id="lu" placeholder="Enter username"><span class="iico">👤</span></div>
      <label class="flabel">PASSWORD</label>
      <div class="iwrap"><input type="password" id="lp" placeholder="Enter password"><span class="iico" onclick="tp('lp',this)">🙈</span></div>
      <button class="pbtn" onclick="doLogin()">🔓 SECURE LOGIN</button>
    </div>
    <div id="regF" style="display:none;">
      <label class="flabel">REFERRAL CODE (REQUIRED)</label>
      <div class="iwrap"><input type="text" id="rr" placeholder="Enter referral code"><span class="iico">🎁</span></div>
      <label class="flabel">USERNAME</label>
      <div class="iwrap"><input type="text" id="ru" placeholder="Choose username"><span class="iico">👤</span></div>
      <label class="flabel">PASSWORD</label>
      <div class="iwrap"><input type="password" id="rp" placeholder="Min 6 characters"><span class="iico" onclick="tp('rp',this)">🙈</span></div>
      <button class="pbtn" onclick="doRegister()">📝 CREATE ACCOUNT</button>
      <p class="note">⚠️ Valid referral code required</p>
    </div>
  </div>
</div>
<div id="app">
  <div class="topbar">
    <div class="brand"><div class="ic">🌀</div> VORTEX <span>MODZ</span></div>
    <div class="topbar-right">
      <div class="chip"><span class="dot"></span><span id="who">Owner Account</span></div>
      <button class="lbtn" onclick="doLogout()">⏻</button>
    </div>
  </div>
  <div class="layout">
    <nav class="side">
      <button class="nav active" data-p="dash" onclick="show('dash',this)"><span>📊</span> Dashboard</button>
      <button class="nav" data-p="users" id="navUsers" onclick="show('users',this)" style="display:none;"><span>👥</span> Users</button>
      <button class="nav" data-p="refs" id="navRefs" onclick="show('refs',this)" style="display:none;"><span>🎁</span> Referrals</button>
      <button class="nav" data-p="lic" onclick="show('lic',this)"><span>🔑</span> Licenses</button>
      <button class="nav" data-p="logs" id="navLogs" onclick="show('logs',this)" style="display:none;"><span>📜</span> Logs</button>
    </nav>
    <div class="content">
      <div class="page" id="p-dash">
        <div class="ptitle">DASH<span>BOARD</span></div>
        <div class="stats">
          <div class="sbox"><div class="slabel">TOTAL USERS</div><div class="sval" id="sU">0</div></div>
          <div class="sbox"><div class="slabel">MY LICENSES</div><div class="sval" id="sL">0</div></div>
          <div class="sbox"><div class="slabel">REFERRALS</div><div class="sval" id="sR">0</div></div>
          <div class="sbox"><div class="slabel">SUSPENDED</div><div class="sval" id="sS" style="color:var(--red)">0</div></div>
        </div>
        <div class="pbox">
          <h3>🔑 MY GENERATED KEYS (<span id="myKeysCount">0</span>)</h3>
          <div id="myKeysList"></div>
        </div>
        <div class="pbox">
          <h3>👥 USER ACTIVITY</h3>
          <div style="font-size:13px;color:var(--muted);margin-bottom:10px;">
            <div style="margin-bottom:4px;">Total Users: <strong style="color:var(--green)" id="totalUsersCount">0</strong></div>
            <div>Panel Users: <strong style="color:var(--green)" id="panelUsersCount">0</strong></div>
          </div>
          <div id="othersKeysList"></div>
        </div>
      </div>

      <div class="page" id="p-users" style="display:none;">
        <div class="ptitle">USER <span>MANAGEMENT</span></div>
        <div class="pbox">
          <h3>👥 ALL USERS</h3>
          <table><thead><tr><th>USERNAME</th><th>ROLE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="uT"></tbody></table>
        </div>
      </div>

      <div class="page" id="p-refs" style="display:none;">
        <div class="ptitle">REFERRAL <span>SYSTEM</span></div>
        <div class="pbox">
          <h3>🎁 OWNER REFERRAL CODE</h3>
          <div class="secret">VORTEX-OWNER</div>
        </div>
        <div class="pbox">
          <h3>➕ GENERATE ONE-TIME REFERRAL CODE</h3>
          <div class="arow"><button class="bpurple" onclick="genRef()">⚡ GENERATE REFERRAL</button></div>
          <div id="refCodes" style="margin-top:14px;"></div>
        </div>
        <div class="pbox">
          <h3>📋 REFERRAL CODES</h3>
          <table><thead><tr><th>CODE</th><th>CREATED BY</th><th>STATUS</th><th>DATE</th></tr></thead><tbody id="rT"></tbody></table>
        </div>
      </div>

      <div class="page" id="p-lic" style="display:none;">
        <div class="ptitle">LICENSE <span>GENERATOR</span></div>
        <div class="pbox">
          <h3>🔑 GENERATE NEW LICENSE</h3>
          <label class="flabel">CUSTOM NAME (FOR WHOM?)</label>
          <div class="arow"><input type="text" id="lnote" placeholder="Enter custom name..."></div>
          <label class="flabel">DURATION (DAYS)</label>
          <div class="presets">
            <button class="preset" onclick="setDays(1,this)">1 Day</button>
            <button class="preset" onclick="setDays(7,this)">7 Days</button>
            <button class="preset active" onclick="setDays(30,this)">30 Days</button>
            <button class="preset" onclick="setDays(90,this)">90 Days</button>
            <button class="preset" onclick="setDays(365,this)">1 Year</button>
            <button class="preset" onclick="setDays(3650,this)">Lifetime</button>
          </div>
          <div class="arow" style="margin-top:8px;"><input type="number" id="ldays" placeholder="Custom days" value="30" min="1"></div>
          <label class="flabel">MAX DEVICES</label>
          <div class="presets">
            <button class="preset active" onclick="setDev(1,this)">1 Device</button>
            <button class="preset" onclick="setDev(2,this)">2 Devices</button>
            <button class="preset" onclick="setDev(3,this)">3 Devices</button>
            <button class="preset" onclick="setDev(5,this)">5 Devices</button>
            <button class="preset" onclick="setDev(10,this)">10 Devices</button>
          </div>
          <div class="arow" style="margin-top:8px;"><input type="number" id="ldev" placeholder="Custom devices" value="1" min="1"></div>
          <button class="bpurple" style="margin-top:16px;width:100%;" onclick="genLic()">⚡ GENERATE LICENSE KEY</button>
          <div id="licSummary" style="margin-top:14px;font-size:12px;color:var(--muted);"></div>
          <div id="licList" style="margin-top:14px;"></div>
        </div>
      </div>

      <div class="page" id="p-logs" style="display:none;">
        <div class="ptitle">ACTIVITY <span>LOGS</span></div>
        <div class="pbox"><h3>📜 RECENT ACTIVITY</h3><table><thead><tr><th>TIME</th><th>USER</th><th>ACTION</th></tr></thead><tbody id="lT"></tbody></table></div>
      </div>
    </div>
  </div>
</div>
<div id="toast"></div>
<script>
const API = 'https://vorte-panel.vortexmodz.workers.dev';
let token = localStorage.getItem('vx_token') || '';
let me = null;

function toast(m,c){const t=document.getElementById('toast');t.textContent=m;t.style.borderColor=c||'var(--green)';t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2600);}
function switchAuth(m){document.getElementById('loginF').style.display=m==='login'?'block':'none';document.getElementById('regF').style.display=m==='register'?'block':'none';document.getElementById('tabL').classList.toggle('active',m==='login');document.getElementById('tabR').classList.toggle('active',m==='register');}
function tp(id,el){const p=document.getElementById(id);p.type=p.type==='password'?'text':'password';el.textContent=p.type==='password'?'🙈':'👁️';}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toggleAuthMenu(){document.getElementById('authMenu').classList.toggle('open');}

async function api(path, opts={}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) };
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API + path, { ...opts, headers });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function setDays(n, el){ document.getElementById('ldays').value = n; el.parentElement.querySelectorAll('.preset').forEach(b=>b.classList.remove('active')); el.classList.add('active'); }
function setDev(n, el){ document.getElementById('ldev').value = n; el.parentElement.querySelectorAll('.preset').forEach(b=>b.classList.remove('active')); el.classList.add('active'); }

async function doLogin(){
  const u = document.getElementById('lu').value.trim(), p = document.getElementById('lp').value.trim();
  if (!u || !p) return toast('⚠️ Username & password bharo','var(--yellow)');
  try {
    const d = await api('/api/login', { method:'POST', body: JSON.stringify({ username:u, password:p }) });
    token = d.token; me = d;
    localStorage.setItem('vx_token', token);
    document.getElementById('auth').style.display='none';
    document.getElementById('app').style.display='block';
    applyRoleUI();
    refresh();
  } catch(e) { toast('❌ ' + e.message, 'var(--red)'); }
}

function applyRoleUI(){
  const isAdmin = me.role === 'admin';
  document.getElementById('who').textContent = isAdmin ? 'Owner Account' : me.username;
  ['navUsers','navRefs','navLogs'].forEach(id=>{ const el = document.getElementById(id); if (el) el.style.display = isAdmin ? 'flex' : 'none'; });
}

async function doRegister(){
  const ref = document.getElementById('rr').value.trim(), u = document.getElementById('ru').value.trim(), p = document.getElementById('rp').value.trim();
  if (!ref) return toast('⚠️ Referral code zaroori hai!','var(--yellow)');
  if (!u || !p) return toast('⚠️ Username & password bharo','var(--yellow)');
  try {
    await api('/api/register', { method:'POST', body: JSON.stringify({ username:u, password:p, referral:ref }) });
    toast('✅ Account ban gaya! Ab login karo.','var(--green)');
    switchAuth('login'); document.getElementById('lu').value = u;
  } catch(e) { toast('❌ ' + e.message, 'var(--red)'); }
}

function doLogout(){
  token=''; me=null; localStorage.removeItem('vx_token');
  document.getElementById('app').style.display='none';
  document.getElementById('auth').style.display='flex';
  document.getElementById('lp').value='';
}

function show(p, el){
  document.querySelectorAll('.page').forEach(x=>x.style.display='none');
  document.getElementById('p-'+p).style.display='block';
  document.querySelectorAll('.nav').forEach(n=>n.classList.remove('active'));
  if (el) el.classList.add('active');
  refresh();
}

async function refresh(){
  if (!me) return;
  try {
    const isAdmin = me.role === 'admin';
    const [licenses, users] = await Promise.all([api('/api/licenses'), api('/api/users')]);
    const myKeys = licenses.filter(l => l.created_by === me.username);
    const othersKeys = licenses.filter(l => l.created_by !== me.username);

    document.getElementById('sL').textContent = myKeys.length;
    const myKeysList = document.getElementById('myKeysList');
    if (myKeysList) {
      myKeysList.innerHTML = myKeys.length ? myKeys.map(l => {
        const used = l.devices ? l.devices.length : 0;
        return `<div style="font-family:monospace;font-size:11px;color:var(--green);padding:4px 0;border-bottom:1px solid var(--border);">${esc(l.key)} — ${esc(l.note)} (${used}/${l.max_devices||1} devices)</div>`;
      }).join('') : '<p style="color:var(--muted);font-size:12px;">No keys generated yet.</p>';
    }
    document.getElementById('myKeysCount').textContent = myKeys.length;
    document.getElementById('totalUsersCount').textContent = users.length;
    document.getElementById('panelUsersCount').textContent = users.filter(u=>u.role==='user').length;

    const othersList = document.getElementById('othersKeysList');
    if (othersList) {
      const byUser = {};
      othersKeys.forEach(l => {
        const owner = (l.created_by === 'Vortex_owner') ? 'PANEL ADMIN VORTEX' : (l.created_by || 'Unknown');
        byUser[owner] = byUser[owner] || [];
        byUser[owner].push(l);
      });
      const userRows = users.map(u => `<div style="display:flex;justify-content:space-between;padding:5px 0;border-bottom:1px solid var(--border);font-size:12px;">
        <span style="color:${u.role==='admin'?'var(--green)':'var(--text)'};font-weight:${u.role==='admin'?'800':'400'};">${esc(u.username)}${u.role==='admin'?' 👑':''}</span>
        <span style="color:var(--muted);">${u.status==='active'?'🟢':'🔴'} ${u.role}</span>
      </div>`).join('');
      const keyRows = Object.keys(byUser).length ? Object.keys(byUser).map(u => {
        const keys = byUser[u];
        const keyList = keys.map(l => `<div style="font-family:monospace;font-size:11px;color:var(--green);padding:2px 0;">${esc(l.key)} — ${esc(l.note)}</div>`).join('');
        return `<div style="margin-top:8px;padding:8px;background:#06100a;border-radius:8px;border:1px solid var(--border);">
          <div style="font-weight:800;color:var(--text);font-size:12px;">${esc(u)} — ${keys.length} keys</div>
          <div style="margin-top:4px;">${keyList}</div>
        </div>`;
      }).join('') : '<p style="color:var(--muted);font-size:12px;margin-top:8px;">No other users have generated keys yet.</p>';
      othersList.innerHTML = `<div style="margin-bottom:8px;font-weight:700;font-size:12px;color:var(--muted);">USERS:</div>${userRows}<div style="margin-top:12px;font-weight:700;font-size:12px;color:var(--muted);">KEYS BY USER:</div>${keyRows}`;
    }

    if (isAdmin) {
      document.getElementById('sU').textContent = users.length;
      document.getElementById('sS').textContent = users.filter(u=>u.status==='suspended').length;
      const [referrals, logs] = await Promise.all([api('/api/referrals'), api('/api/logs')]);
      document.getElementById('sR').textContent = referrals.length;
      renderUsers(users); renderRefs(referrals); renderLogs(logs);
    }
    renderLic(licenses);
  } catch(e) { toast('❌ ' + e.message, 'var(--red)'); }
}

function renderUsers(users){
  const tb = document.getElementById('uT'); if (!tb) return;
  tb.innerHTML = users.map(u=>`
    <tr>
      <td><strong>${esc(u.username)}</strong></td>
      <td><span class="badge ${u.role==='admin'?'badmin':''}">${u.role.toUpperCase()}</span></td>
      <td><span class="badge ${u.status==='active'?'bactive':'bsusp'}">${u.status.toUpperCase()}</span></td>
      <td>${u.role==='admin'?'<span style="color:var(--muted);font-size:11px;">🔒 Protected</span>':`
        <button class="bsm ${u.status==='active'?'bdanger':'bgreen'}" onclick="toggleS(${u.id})">${u.status==='active'?'🚫 Suspend':'✅ Activate'}</button>
        <button class="bsm bdanger" onclick="delU(${u.id})">🗑️</button>`}
      </td>
    </tr>`).join('');
}
async function toggleS(id){ try { await api(`/api/users/${id}/toggle`, { method:'POST' }); refresh(); toast('✅ Updated','var(--green)'); } catch(e) { toast('❌ ' + e.message,'var(--red)'); } }
async function delU(id){ if (!confirm('Delete this user?')) return; try { await api(`/api/users/${id}`, { method:'DELETE' }); refresh(); toast('🗑️ Deleted','var(--red)'); } catch(e) { toast('❌ ' + e.message,'var(--red)'); } }

function renderRefs(refs){
  const tb = document.getElementById('rT'); if (!tb) return;
  tb.innerHTML = refs.map(r=>`<tr><td class="mono">${esc(r.code)}</td><td>${esc(r.created_by)}</td><td>${r.used?'✅ Used':'🟢 Available'}</td><td style="font-size:11px;color:var(--muted)">${new Date(r.date).toLocaleString()}</td></tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--muted)">No referral codes yet</td></tr>';
}
async function genRef(){ try { const d = await api('/api/referrals/generate', { method:'POST' }); document.getElementById('refCodes').innerHTML = `<div class="secret">${esc(d.code)}</div><p style="font-size:11px;color:var(--muted);">Share this one-time code — it can be used once only.</p>`; refresh(); toast('🎁 Referral generated!','var(--green)'); } catch(e) { toast('❌ ' + e.message,'var(--red)'); } }

async function genLic(){
  const note = document.getElementById('lnote').value.trim();
  const days = parseInt(document.getElementById('ldays').value || '0', 10);
  const dev  = parseInt(document.getElementById('ldev').value || '0', 10);
  if (!note) return toast('⚠️ Name bharo','var(--yellow)');
  if (!days || days < 1) return toast('⚠️ Days sahi daalo','var(--yellow)');
  if (!dev || dev < 1) return toast('⚠️ Max devices sahi daalo','var(--yellow)');
  try {
    const d = await api('/api/licenses', { method:'POST', body: JSON.stringify({ note, days, max_devices: dev }) });
    document.getElementById('lnote').value = '';
    refresh(); toast('🔑 ' + d.key,'var(--green)');
  } catch(e) { toast('❌ ' + e.message,'var(--red)'); }
}

function renderLic(lics){
  const b = document.getElementById('licList'); if (!b) return;
  const sum = document.getElementById('licSummary');
  if (sum) { const totalDev = lics.reduce((a,l)=>a+(l.devices?l.devices.length:0),0); sum.innerHTML = `Total keys: <strong style="color:var(--green)">${lics.length}</strong> • Active devices: <strong style="color:var(--green)">${totalDev}</strong>`; }
  b.innerHTML = lics.length ? lics.map(l=>{
    const used = l.devices ? l.devices.length : 0;
    const full = used >= (l.max_devices || 1);
    const exp = l.expires_at ? new Date(l.expires_at).toLocaleString() : '—';
    const devList = (l.devices || []).map(d=>`${esc(d.id)} <small style="color:var(--muted)">(${new Date(d.last).toLocaleString()})</small>`).join(', ') || 'None yet';
    return `<div class="keyitem">
      <div class="keyrow">
        <div class="keyname">${esc(l.key)}</div>
        <div>
          <span class="devbadge ${full?'full':''}">${used}/${l.max_devices||1} devices</span>
          <button class="bsm bdanger" style="margin-left:6px" onclick="revokeL('${esc(l.key)}')">Revoke</button>
        </div>
      </div>
      <div class="keymeta">
        <div>👤 Name: <span>${esc(l.note)}</span></div>
        <div>⏳ Days: <span>${l.days || '—'}</span> • Expires: <span>${exp}</span></div>
        <div>📱 Devices: <span>${devList}</span></div>
      </div>
    </div>`;
  }).join('') : '<p style="color:var(--muted);font-size:13px;">No licenses.</p>';
}
async function revokeL(key){ if (!confirm('Revoke ' + key + '?')) return; try { await api('/api/licenses/' + encodeURIComponent(key), { method:'DELETE' }); refresh(); toast('🔒 Revoked','var(--red)'); } catch(e) { toast('❌ ' + e.message,'var(--red)'); } }

function renderLogs(logs){
  const tb = document.getElementById('lT'); if (!tb) return;
  tb.innerHTML = logs.map(l=>`<tr><td style="font-size:11px;color:var(--muted)">${new Date(l.time).toLocaleString()}</td><td>${esc(l.user)}</td><td>${esc(l.action)}</td></tr>`).join('');
}

(async () => {
  if (token) {
    try {
      const d = await api('/api/me');
      me = d;
      document.getElementById('auth').style.display='none';
      document.getElementById('app').style.display='block';
      applyRoleUI();
      refresh();
    } catch { token=''; localStorage.removeItem('vx_token'); }
  }
})();
</script>
</body>
</html>
