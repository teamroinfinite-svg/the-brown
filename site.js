/* ============================================================
   THE Brown — site behaviour
   Scroll, the 3D coffee bean, reveals, menu, enquiry form.
   ============================================================ */
let THREE = null;
let RoomEnvironment = null;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const smoothstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth < 820 || innerWidth / innerHeight < 0.9;

/* ---------------- placeholders: swap in real photos when present ---------------- */
function checkPhoto(el){
  if (!el || el.tagName !== 'IMG') return;
  const box = el.closest('.ph, .brand-chip, .fmark');
  const ok = () => { el.classList.add('done'); if (box) box.classList.remove('is-empty'); };
  const fail = () => { el.classList.remove('done'); if (box) box.classList.add('is-empty'); };
  if (el.complete) { el.naturalWidth > 0 ? ok() : fail(); }
  el.addEventListener('load', ok);
  el.addEventListener('error', fail);
}
$$('.ph img, .brand-chip img, .fmark img').forEach(checkPhoto);

/* ---------------- header, drawer, progress ---------------- */
const topbar = $('#topbar');
const drawer = $('#drawer');
const burger = $('#burger');
const progressBar = $('#progressBar');
let drawerOpen = false;

drawer.inert = true;
function setDrawer(open){
  drawerOpen = open;
  drawer.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  drawer.inert = !open;
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  document.documentElement.style.overflow = open ? 'hidden' : '';
  if (lenis) open ? lenis.stop() : lenis.start();
}
burger?.addEventListener('click', () => setDrawer(!drawerOpen));
$('#drawerClose')?.addEventListener('click', () => setDrawer(false));
$$('#drawer .dlink').forEach(a => a.addEventListener('click', () => setDrawer(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && drawerOpen) setDrawer(false); });

$('#year').textContent = new Date().getFullYear();

/* ---------------- smooth scroll ---------------- */
let lenis = null;
if (window.Lenis && !reduced) {
  lenis = new window.Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 1,
    easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t))
  });
}


function scrollToTarget(target){
  if (!target) return;
  const y = target.getBoundingClientRect().top + window.scrollY - 64;
  if (lenis) lenis.scrollTo(y, { duration: 1.25 });
  else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
}
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    if (drawerOpen) setDrawer(false);
    scrollToTarget(target);
    history.replaceState(null, '', id);
  });
});

/* ---------------- reveals ---------------- */
const revealIO = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal, .reveal-img').forEach(el => revealIO.observe(el));

/* ---------------- active section ---------------- */
const navLinks = $$('[data-nav]');
const sections = navLinks.map(a => document.getElementById(a.dataset.nav)).filter(Boolean);
const navIO = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    navLinks.forEach(a => a.classList.toggle('is-active', a.dataset.nav === en.target.id));
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => navIO.observe(s));

/* ---------------- menu preview ---------------- */
const menuRows = $$('.menu-row');
const frames = $$('.menu-frame .ph');
const menuTag = $('#menuTag');
const menuNames = ['Coffee', 'Beverages', 'Food', 'Desserts & Bakes'];
function setSlot(i){
  menuRows.forEach((r, k) => r.classList.toggle('is-active', k === i));
  frames.forEach((f, k) => f.classList.toggle('on', k === i));
  if (menuTag) menuTag.textContent = menuNames[i];
}
menuRows.forEach((row, i) => {
  row.addEventListener('pointerenter', () => setSlot(i));
  row.addEventListener('focus', () => setSlot(i));
  row.addEventListener('click', () => setSlot(i));
});

/* ---------------- enquiry form ---------------- */
const form = $('#enquiryForm');
if (form) {
  const topic = $('#fTopic');
  const conditional = $('#conditional');
  const consent = $('#fConsent');
  const result = $('#formResult');
  const resultText = $('#resultText');
  const resultLink = $('#resultLink');
  const phoneEl = $('#fPhone');
  const RESERVE = new Set(['Table Reservation', 'Group Booking', 'Birthday / Celebration', 'Private Event']);
  const WA = '919911777496';

  const dateEl = $('#fDate');
  const today = new Date();
  dateEl.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  function syncConditional(){
    const show = RESERVE.has(topic.value);
    conditional.hidden = !show;
    if (!show) {
      ['#fDate', '#fTime', '#fGuests'].forEach(s => { const el = $(s); if (el) el.value = ''; });
    }
  }
  topic.addEventListener('change', () => { syncConditional(); clearError(topic); });
  syncConditional();

  const fields = {
    name: $('#fName'), phone: phoneEl, topic, date: dateEl,
    time: $('#fTime'), guests: $('#fGuests'), message: $('#fMessage'), consent
  };

  function fieldBox(el){ return el?.closest('.field') || el?.parentElement; }
  function showError(el, msg){
    if (!el) return;
    const box = fieldBox(el);
    box?.classList.add('has-error');
    const err = box?.querySelector('.err');
    if (err && msg) err.textContent = msg;
  }
  function clearError(el){
    fieldBox(el)?.classList.remove('has-error');
  }
  Object.values(fields).forEach(el => {
    if (!el) return;
    el.addEventListener('input', () => { clearError(el); if (el === consent) clearError(consent); });
    el.addEventListener('change', () => clearError(el));
  });

  function validate(){
    let firstBad = null;
    const bad = (el, msg) => { showError(el, msg); if (!firstBad) firstBad = el; };

    if (!fields.name.value.trim() || fields.name.value.trim().length < 2) bad(fields.name, 'Please add your name.');
    const digits = phoneEl.value.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) bad(phoneEl, 'Please add a phone number with 10 digits or more.');
    if (!topic.value) bad(topic, 'Please choose a topic.');
    if (RESERVE.has(topic.value)) {
      if (fields.date.value && fields.time.value === '') { /* time stays optional */ }
      if (fields.guests.value && (Number(fields.guests.value) < 1)) bad(fields.guests, 'Please use 1 or more guests.');
    }
    if (!consent.checked) {
      showError(consent, 'Please tick the box to continue.');
      if (!firstBad) firstBad = consent;
    }
    if (firstBad) {
      firstBad.focus({ preventScroll: false });
      firstBad.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
      return false;
    }
    return true;
  }

  function buildMessage(){
    const lines = ['Hello THE Brown!', '', 'I have an enquiry from the website.', ''];
    lines.push(`Name: ${fields.name.value.trim()}`);
    lines.push(`Phone: ${phoneEl.value.trim()}`);
    lines.push(`About: ${topic.value}`);
    if (RESERVE.has(topic.value)) {
      if (fields.date.value) lines.push(`Preferred date: ${fields.date.value}`);
      if (fields.time.value) lines.push(`Preferred time: ${fields.time.value}`);
      if (fields.guests.value) lines.push(`Number of guests: ${fields.guests.value}`);
    }
    const msg = fields.message.value.trim();
    if (msg) lines.push('', `Message: ${msg}`);
    lines.push('', 'Please let me know how we can take this forward. Thank you.');
    return lines.join('\n');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    result.classList.remove('show');
    if (!validate()) return;

    const url = `https://wa.me/${WA}?text=${encodeURIComponent(buildMessage())}`;
    resultLink.href = url;

    let win = null;
    try { win = window.open(url, '_blank', 'noopener,noreferrer'); } catch (err) { win = null; }

    resultText.textContent = win
      ? 'WhatsApp has opened in a new tab with your message written. Press Send inside WhatsApp to deliver it — nothing has been sent yet.'
      : 'Your browser blocked the new tab. Use the link below to open WhatsApp with your message, then press Send — nothing has been sent yet.';
    result.classList.add('show');
    result.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
  });
}

/* ============================================================
   The bean
   ============================================================ */
const canvas = $('#gl');
const xp = $('#experience');

let renderer = null;
let scene, camera, beanGroup, bean, glow, floaters = null;
let beanScale = 1, FOV = 34, CAMZ = 8;
let stageIndex = 0, experienceProgress = 0, xpVisible = false;
const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

function beanGeometry(){
  const geo = new THREE.SphereGeometry(1, 190, 130);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ny = v.y;
    const front = Math.max(0, v.z);
    let x = v.x * 0.70;
    const y = v.y * 1.0;
    let z = v.z * 0.50;

    // rounded ends
    const taper = 1 - 0.10 * Math.pow(Math.abs(ny), 3);
    x *= taper;

    // a meandering groove down the flat face
    const wave = 0.035 * Math.sin(ny * 5.2 + 0.8);
    const groove = Math.exp(-Math.pow((x - wave) / 0.20, 2));
    z -= groove * 0.34 * front * Math.pow(1 - Math.pow(Math.abs(ny), 3), 1.15);

    // a soft ridge on each side of the groove
    z += 0.05 * Math.exp(-Math.pow((Math.abs(x) - 0.34) / 0.14, 2)) * front;

    // the back is rounded, a little flatter than a sphere
    if (v.z < 0) z *= 0.95;

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function radialTexture(inner, outer){
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, outer);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function beanTexture(){
  const S = 768;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');

  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#7b4a28');
  g.addColorStop(0.45, '#633a20');
  g.addColorStop(1, '#4d2c17');
  x.fillStyle = g;
  x.fillRect(0, 0, S, S);

  // mottled roast patches
  for (let i = 0; i < 700; i++) {
    const px = Math.random() * S, py = Math.random() * S;
    const r = 6 + Math.random() * 46;
    const rg = x.createRadialGradient(px, py, 0, px, py, r);
    const light = Math.random() > 0.55;
    rg.addColorStop(0, light ? 'rgba(186,128,78,0.11)' : 'rgba(40,20,11,0.18)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = rg;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }

  // fine grain
  const img = x.getImageData(0, 0, S, S);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 20;
    d[i] += n; d[i + 1] += n * 0.8; d[i + 2] += n * 0.6;
  }
  x.putImageData(img, 0, 0);

  // a few hairline cracks
  x.strokeStyle = 'rgba(42,22,12,0.2)';
  for (let i = 0; i < 12; i++) {
    x.lineWidth = 0.6 + Math.random() * 0.9;
    x.beginPath();
    let px = Math.random() * S, py = Math.random() * S;
    x.moveTo(px, py);
    for (let k = 0; k < 5; k++) {
      px += (Math.random() - 0.5) * 26;
      py += (Math.random() - 0.5) * 60;
      x.lineTo(px, py);
    }
    x.stroke();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function bumpTexture(){
  const S = 384;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d');
  x.fillStyle = '#808080';
  x.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const px = Math.random() * S, py = Math.random() * S, r = 2 + Math.random() * 18;
    const rg = x.createRadialGradient(px, py, 0, px, py, r);
    const up = Math.random() > 0.5;
    rg.addColorStop(0, up ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.18)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = rg;
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function fitBean(){
  const vh = Math.max(1, innerHeight);
  const vw = Math.max(1, innerWidth);
  const targetPx = isMobile()
    ? Math.min(vw * 0.78, vh * 0.29, 290)
    : Math.min(vw * 0.40, vh * 0.42, 520);
  const visibleH = 2 * CAMZ * Math.tan((FOV * Math.PI / 180) / 2);
  beanScale = (targetPx / vh) * visibleH / 2;
}


async function initBean(){
  if (!canvas) return;
  try {
    THREE = await import('three');
    ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
  } catch (e) {
    canvas.style.display = 'none';
    return;
  }
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none';
    return;
  }
  // cap the pixel ratio lower on phones: the bean is small there and a
  // 3x canvas costs far more than it shows
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile() ? 1.5 : 2));
  renderer.setClearAlpha(0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 0.1, 80);
  camera.position.set(0, 0, CAMZ);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;

  scene.add(new THREE.HemisphereLight(0xffe6c8, 0x26160e, 0.45));

  const key = new THREE.DirectionalLight(0xffd7a6, 2.3);
  key.position.set(3.4, 3.6, 4.2);
  scene.add(key);

  const warm = new THREE.DirectionalLight(0xff8a4c, 1.0);
  warm.position.set(-4.2, -1.4, 2.6);
  scene.add(warm);

  const rim = new THREE.PointLight(0xffb070, 26, 14, 2);
  rim.position.set(0.6, 1.8, -3.2);
  scene.add(rim);

  beanGroup = new THREE.Group();
  scene.add(beanGroup);

  const geo = beanGeometry();
  const mat = new THREE.MeshPhysicalMaterial({
    map: beanTexture(),
    bumpMap: bumpTexture(),
    bumpScale: 0.022,
    color: 0xffffff,
    roughness: 0.72,
    metalness: 0.0,
    clearcoat: 0.18,
    clearcoatRoughness: 0.7,
    envMapIntensity: 0.7,
    sheen: 0.18,
    sheenRoughness: 0.85,
    sheenColor: new THREE.Color(0xb9764a)
  });
  bean = new THREE.Mesh(geo, mat);
  beanGroup.add(bean);

  glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: radialTexture('rgba(214,132,72,0.55)', 'rgba(150,70,32,0.16)'),
    color: 0xffffff,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0.75
  }));
  glow.scale.setScalar(4.6);
  glow.position.set(0.1, 0.05, -1.6);
  beanGroup.add(glow);

  // small floating beans
  if (!reduced) {
    const N = isMobile() ? 6 : 10;
    floaters = new THREE.InstancedMesh(
      geo,
      new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.82, metalness: 0.02 }),
      N
    );
    floaters.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const seeds = [];
    for (let i = 0; i < N; i++) {
      seeds.push({
        r: 1.55 + Math.random() * 1.9,
        a: (Math.random() - 0.5) * 2.6,
        y: (Math.random() - 0.5) * 2.2,
        z: -1.4 - Math.random() * 2.2,
        s: 0.045 + Math.random() * 0.055,
        sp: 0.08 + Math.random() * 0.16,
        rx: Math.random() * 6, rz: Math.random() * 6
      });
    }
    floaters.userData.seeds = seeds;
    scene.add(floaters);
  }

  // size
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight, false);
  fitBean();

  addEventListener('pointermove', e => {
    if (reduced || isMobile()) return;
    pointer.tx = (e.clientX / innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });
}

function updateBean(t, p){
  if (!beanGroup) return;
  pointer.x += (pointer.tx - pointer.x) * 0.05;
  pointer.y += (pointer.ty - pointer.y) * 0.05;

  const idleY = reduced ? 0 : Math.sin(t * 0.5) * 0.05;
  const idleX = reduced ? 0 : Math.cos(t * 0.37) * 0.03;

  const yaw = -0.62 + p * 4.9 + pointer.x * 0.22 + idleY;
  const tiltX = 0.34 - p * 0.72 + pointer.y * 0.14 + idleX;
  const tiltZ = 0.2 - p * 0.46;

  bean.rotation.set(tiltX, yaw, tiltZ);
  if (glow) glow.material.opacity = 0.62 + Math.sin(t * 0.8) * 0.06;

  const mobile = isMobile();
  let shiftX = 0, shiftY = 0;
  if (!mobile) shiftX = stageIndex > 0 ? 0.64 : 0.5;
  if (mobile && stageIndex > 0) shiftY = 0.34;

  beanGroup.position.x += (shiftX - beanGroup.position.x) * 0.07;
  beanGroup.position.y += (shiftY + (reduced ? 0 : Math.sin(t * 0.6) * 0.035) - beanGroup.position.y) * 0.07;

  const pop = 1 + Math.sin(p * Math.PI) * 0.08;
  beanGroup.scale.setScalar(beanScale * pop);

  if (floaters) {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const s = new THREE.Vector3();
    floaters.userData.seeds.forEach((sd, i) => {
      const a = sd.a + t * sd.sp;
      v.set(Math.cos(a) * sd.r + 0.55, sd.y + Math.sin(t * 0.4 + i) * 0.16, sd.z);
      e.set(sd.rx + t * 0.18, a, sd.rz + t * 0.12);
      q.setFromEuler(e);
      s.setScalar(sd.s * beanScale);
      m.compose(v, q, s);
      floaters.setMatrixAt(i, m);
    });
    floaters.instanceMatrix.needsUpdate = true;
  }
}

/* ---------------- scroll state ---------------- */
let xpBar = null;
xpBar = $('#xpBar');
function readExperience(){
  if (!xp) return;
  const r = xp.getBoundingClientRect();
  const vh = Math.max(1, innerHeight);
  const span = Math.max(1, r.height - vh);
  const p = clamp01(-r.top / span);
  experienceProgress = p;
  xpVisible = r.top < vh * 0.92 && r.bottom > vh * 0.08;

  if (canvas) {
    canvas.style.opacity = xpVisible ? '1' : '0';
  }
  if (xpBar) xpBar.style.transform = `scaleY(${p})`;

  let idx = 0;
  if (p > 0.17) idx = 1;
  if (p > 0.43) idx = 2;
  if (p > 0.69) idx = 3;

  if (idx !== stageIndex || (xpVisible && !xp.dataset.ready)) {
    stageIndex = idx;
    xp.dataset.ready = '1';
    $$('.xp-stage').forEach(el => el.classList.toggle('is-on', Number(el.dataset.stage) === idx));
    $$('.xp-rail .nums span').forEach((el, i) => el.classList.toggle('on', i === idx - 1));
  }
}

/* parallax */
const parallaxEls = $$('[data-parallax]').map(el => ({ el, k: parseFloat(el.dataset.parallax) || 0.08 }));

function updateParallax(){
  if (reduced) return;
  const vh = innerHeight;
  parallaxEls.forEach(({ el, k }) => {
    const r = el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    const mid = r.top + r.height / 2 - vh / 2;
    el.style.transform = `translate3d(0, ${(-mid * k * 0.55).toFixed(2)}px, 0)`;
  });
}

/* ---------------- frame loop ---------------- */
let lastT = performance.now();
let stuck = false;

function frame(now){
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = now / 1000;

  if (lenis) lenis.raf(now);
  readExperience();

  if (renderer && xpVisible) {
    updateBean(t, experienceProgress);
    renderer.render(scene, camera);
  }

  if (!reduced) updateParallax();

  const y = window.scrollY;
  const isStuck = y > 40;
  if (isStuck !== stuck) {
    stuck = isStuck;
    topbar.classList.toggle('is-stuck', isStuck);
  }
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  if (progressBar) progressBar.style.transform = `scaleX(${clamp01(y / max)})`;
}

function onResize(){
  if (!renderer) return;
  const w = innerWidth, h = Math.max(1, innerHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile() ? 1.5 : 2));
  renderer.setSize(w, h, false);
  fitBean();
  if (isMobile() && drawerOpen) setDrawer(false);
}
addEventListener('resize', onResize, { passive: true });
addEventListener('orientationchange', () => setTimeout(onResize, 220));

/* ---------------- boot ---------------- */
async function boot(){
  try {
    await Promise.all([
      document.fonts.load('400 100px Newsreader'),
      document.fonts.load('600 12px "Archivo Narrow"'),
      document.fonts.load('400 100px Anton')
    ]);
  } catch (e) { /* fonts fall back */ }
  await initBean();
  readExperience();
  requestAnimationFrame(frame);
  document.body.classList.add('ready');
}

if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot);
else boot();
