import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { PLANETS, SUN_INFO, SUN_LO } from './data.js';
import { planetTexture, cloudTexture, ringTexture, glowTexture, sunTexture } from './textures.js';
import { SpaceAudio } from './audio.js';
import '@fontsource/noto-sans-lao/300.css';
import '@fontsource/noto-sans-lao/400.css';
import '@fontsource/noto-sans-lao/600.css';
import './style.css';

// Real orbital elements (eccentricity, inclination to ecliptic in degrees, starting mean anomaly in degrees)
const ELEMENTS = {
  Mercury: { e: 0.2056, inc: 7.0, M0: 175 }, Venus: { e: 0.0068, inc: 3.4, M0: 50 },
  Earth: { e: 0.0167, inc: 0.0, M0: 357 }, Mars: { e: 0.0934, inc: 1.85, M0: 19 },
  Jupiter: { e: 0.0484, inc: 1.3, M0: 20 }, Saturn: { e: 0.0539, inc: 2.5, M0: 317 },
  Uranus: { e: 0.0473, inc: 0.77, M0: 142 }, Neptune: { e: 0.0086, inc: 1.77, M0: 256 },
};
const D2R = Math.PI / 180;

// ---------- renderer / scene ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 3000);
const HOME = new THREE.Vector3(0, 90, 170);
camera.position.copy(HOME);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.06;
controls.minDistance = 3; controls.maxDistance = 600; controls.autoRotateSpeed = 0.5;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.9, 0.6, 0.85);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- stars ----------
{
  const N = 9000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 800 + Math.random() * 900, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
    const c = new THREE.Color().setHSL(0.55 + Math.random() * 0.15 - (Math.random() > .8 ? .5 : 0), 0.4, 0.7 + Math.random() * 0.3);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false })));
}

// ---------- sun ----------
const sun = new THREE.Mesh(
  new THREE.SphereGeometry(7, 64, 64),
  new THREE.MeshBasicMaterial({ map: sunTexture(), color: new THREE.Color(2.2, 1.6, 0.9) }),
);
sun.userData = { name: 'Sun', lo: SUN_LO, info: SUN_INFO, radius: 7 };
scene.add(sun);
const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
corona.scale.setScalar(34); scene.add(corona);
const sunLight = new THREE.PointLight(0xfff1d6, 6e3, 0, 2); scene.add(sunLight);
scene.add(new THREE.AmbientLight(0x223355, 0.35));

// ---------- planets ----------
const bodies = [sun];
const planets = [];
const orbitLines = new THREE.Group(); scene.add(orbitLines);
const labelsEl = document.getElementById('labels');

function addLabel(text) {
  const el = document.createElement('div'); el.className = 'label'; el.textContent = text; labelsEl.appendChild(el); return el;
}

function kepler(M, e) { // solve M = E - e sin E
  let E = M + e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  return E;
}

PLANETS.forEach((p, idx) => {
  const el = ELEMENTS[p.name];
  const a = p.dist, b = a * Math.sqrt(1 - el.e * el.e);
  const plane = new THREE.Group(); plane.rotation.x = el.inc * D2R; scene.add(plane);

  const pivot = new THREE.Group(); plane.add(pivot);       // moves along ellipse
  const tiltG = new THREE.Group(); tiltG.rotation.z = p.tilt; pivot.add(tiltG); // axial tilt
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(p.radius, 64, 64),
    new THREE.MeshStandardMaterial({ map: planetTexture(p, idx + 1), roughness: 0.95, metalness: 0 }),
  );
  tiltG.add(mesh);

  if (p.type === 'earth') {
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(p.radius * 1.015, 48, 48),
      new THREE.MeshStandardMaterial({ map: cloudTexture(), transparent: true, opacity: 0.8, depthWrite: false }));
    tiltG.add(clouds); mesh.userData.clouds = clouds;
  }
  if (p.type === 'earth' || p.type === 'cloud') { // atmosphere rim
    const atm = new THREE.Mesh(new THREE.SphereGeometry(p.radius * 1.08, 48, 48),
      new THREE.MeshBasicMaterial({ color: p.type === 'earth' ? 0x4aa3ff : 0xffd49a, transparent: true, opacity: 0.12, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    tiltG.add(atm);
  }
  if (p.rings) {
    const [ri, ro] = p.rings;
    const geo = new THREE.RingGeometry(ri, ro, 128, 1);
    const uv = geo.attributes.uv, pos = geo.attributes.position;
    for (let i = 0; i < uv.count; i++) { const r = Math.hypot(pos.getX(i), pos.getY(i)); uv.setXY(i, (r - ri) / (ro - ri), 0.5); }
    const ring = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: ringTexture(ri, ro, p.hue), side: THREE.DoubleSide, transparent: true, depthWrite: false }));
    ring.rotation.x = Math.PI / 2; tiltG.add(ring);
  }

  const moons = (p.moons || []).map((m) => {
    const mp = new THREE.Group(); mp.rotation.x = 5.1 * D2R; pivot.add(mp);
    const mm = new THREE.Mesh(new THREE.SphereGeometry(m.radius, 32, 32),
      new THREE.MeshStandardMaterial({ map: planetTexture({ ...p, type: 'rocky', hue: [170, 170, 170], name: 'Moon' }, 77), roughness: 1 }));
    mp.add(mm); return { ...m, mesh: mm };
  });

  // orbit path (true ellipse, Sun at focus)
  const pts = [];
  for (let i = 0; i <= 256; i++) { const E = (i / 256) * Math.PI * 2; pts.push(new THREE.Vector3(a * (Math.cos(E) - el.e), 0, b * Math.sin(E))); }
  const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x5b7fb5, transparent: true, opacity: 0.35 }));
  plane.add(line); orbitLines.add(line);

  mesh.userData = { name: p.name, lo: p.lo, info: p.info, radius: p.radius };
  const rec = { p, el, a, b, pivot, mesh, moons, line, M0: el.M0 * D2R, label: addLabel(p.lo) };
  planets.push(rec); bodies.push(mesh);
});

// ---------- asteroid belt ----------
const belt = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: 0x8a8279, roughness: 1 }), 2500);
{
  const m = new THREE.Object3D();
  for (let i = 0; i < belt.count; i++) {
    const ang = Math.random() * 6.283, r = 40 + Math.random() * 6 + (Math.random() - .5) * 2;
    m.position.set(Math.cos(ang) * r, (Math.random() - .5) * 1.6, Math.sin(ang) * r);
    m.rotation.set(Math.random() * 3, Math.random() * 3, 0); m.scale.setScalar(0.4 + Math.random() * 1.6);
    m.updateMatrix(); belt.setMatrixAt(i, m.matrix);
  }
}
scene.add(belt);

// ---------- time & UI ----------
const $ = (id) => document.getElementById(id);
let paused = false, simDays = 0, speedSlider = 2, focus = null;
const daysPerSec = () => speedSlider * speedSlider * 8; // 0 .. 800 days per real second
const fmtSpeed = () => { const d = daysPerSec(); return d < 1 ? 'ຢຸດຊົ່ວຄາວ' : `${d.toFixed(0)} ມື້/ວິ`; };

$('speed').value = speedSlider; $('speedOut').textContent = fmtSpeed();
$('speed').oninput = (e) => { speedSlider = +e.target.value; $('speedOut').textContent = fmtSpeed(); };
$('pause').onclick = () => { paused = !paused; $('pause').textContent = paused ? '▶ ຫຼິ້ນ' : '⏸ ຢຸດ'; };
$('tOrbits').onchange = (e) => (orbitLines.visible = e.target.checked);
$('tLabels').onchange = (e) => (labelsEl.style.display = e.target.checked ? '' : 'none');
$('tBloom').onchange = (e) => (bloom.enabled = e.target.checked);
$('tRotate').onchange = (e) => (controls.autoRotate = e.target.checked);

// audio
const audio = new SpaceAudio();
const soundBtn = $('sound'), vol = $('volume');
soundBtn.onclick = async () => {
  if (audio.enabled) { audio.stop(); soundBtn.textContent = '🔇 ປິດສຽງ'; }
  else { await audio.start(); soundBtn.textContent = '🔊 ເປີດສຽງ'; }
};
vol.oninput = (e) => audio.setVolume(+e.target.value);
// browsers require a user gesture: start music on first interaction
addEventListener('pointerdown', async function first() {
  removeEventListener('pointerdown', first);
  if (!audio.enabled && !audio.ctx) { await audio.start(); soundBtn.textContent = '🔊 ເປີດສຽງ'; }
}, { once: true });

const bodiesEl = $('bodies');
[['Sun', SUN_LO], ...PLANETS.map((p) => [p.name, p.lo])].forEach(([n, lo]) => {
  const b = document.createElement('button'); b.textContent = lo; b.onclick = () => focusOn(bodies.find((x) => x.userData.name === n)); bodiesEl.appendChild(b);
});

function showInfo(b) {
  const i = b.userData.info, el = $('info');
  el.className = '';
  el.innerHTML = `<h3>${b.userData.lo}</h3><p class="fact">${i.fact}</p><dl>
    <dt>ເສັ້ນຜ່າສູນກາງ</dt><dd>${i.diameter}</dd><dt>ຄວາມຍາວຂອງມື້</dt><dd>${i.day}</dd><dt>ໄລຍະ 1 ປີ</dt><dd>${i.year}</dd>
    <dt>ຈຳນວນດວງຈັນ</dt><dd>${i.moons}</dd><dt>ອຸນຫະພູມ</dt><dd>${i.temp}</dd></dl>`;
}

const camGoal = { active: false };
function focusOn(b) {
  focus = b; showInfo(b); audio.whoosh();
  camGoal.active = true;
}
$('reset').onclick = () => { focus = null; $('info').className = 'hidden'; camGoal.active = false; camGoal.home = true; };

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let downAt = null;
canvas.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
canvas.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(bodies, false)[0];
  if (hit) focusOn(hit.object);
});

// ---------- animation ----------
const clock = new THREE.Clock(), tmp = new THREE.Vector3(), lastFocus = new THREE.Vector3();
const labelPos = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  const dps = paused ? 0 : daysPerSec();
  simDays += dps * dt;
  const spinK = paused ? 0 : Math.min(1, Math.max(0.05, dps / 40)); // keep rotation visible, not strobing

  sun.rotation.y += dt * 0.05 * spinK;
  corona.scale.setScalar(34 + Math.sin(performance.now() * 0.0015) * 1.2);
  belt.rotation.y = (simDays / 1700) * Math.PI * 2;

  for (const r of planets) {
    const M = r.M0 + (simDays / r.p.period) * Math.PI * 2;
    const E = kepler(M % (Math.PI * 2), r.el.e);
    r.pivot.position.set(r.a * (Math.cos(E) - r.el.e), 0, r.b * Math.sin(E));
    // Kepler's 2nd law emerges naturally: faster near perihelion
    r.mesh.rotation.y += dt * spinK * Math.sign(r.p.spin) * Math.min(3, 24 / Math.abs(r.p.spin) * 0.5 + 0.08);
    if (r.mesh.userData.clouds) r.mesh.userData.clouds.rotation.y += dt * spinK * 0.06;
    for (const m of r.moons) {
      const ang = (simDays / m.period) * Math.PI * 2;
      m.mesh.position.set(Math.cos(ang) * m.dist * 1.0, 0, Math.sin(ang) * m.dist);
      m.mesh.parent.position.copy(r.pivot.position);
    }
    // label
    r.mesh.getWorldPosition(labelPos);
    labelPos.y += r.p.radius + 1.2; labelPos.project(camera);
    const vis = labelPos.z < 1 && labelsEl.style.display !== 'none';
    r.label.style.opacity = vis ? 1 : 0;
    r.label.style.transform = `translate(-50%,-100%) translate(${(labelPos.x * 0.5 + 0.5) * innerWidth}px,${(-labelPos.y * 0.5 + 0.5) * innerHeight}px)`;
  }

  // camera follow / focus
  if (focus) {
    focus.getWorldPosition(tmp);
    if (camGoal.active) {
      const dist = focus.userData.radius * 4.5 + 4;
      const dir = camera.position.clone().sub(controls.target).normalize();
      const goal = tmp.clone().addScaledVector(dir, dist);
      camera.position.lerp(goal, 0.06); controls.target.lerp(tmp, 0.1);
      if (camera.position.distanceTo(goal) < 0.4) camGoal.active = false;
    } else {
      controls.target.copy(tmp); camera.position.add(tmp.clone().sub(lastFocus));
    }
    lastFocus.copy(tmp);
  } else if (camGoal.home) {
    camera.position.lerp(HOME, 0.06); controls.target.lerp(new THREE.Vector3(), 0.1);
    if (camera.position.distanceTo(HOME) < 0.5) camGoal.home = false;
  }

  controls.update();
  composer.render();
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
});

animate();
requestAnimationFrame(() => $('loader').classList.add('done'));
