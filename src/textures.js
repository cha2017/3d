import * as THREE from 'three';

// Deterministic PRNG so textures look the same on every load.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

const rgb = (c, k = 1, a = 1) => `rgba(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0},${a})`;

function finish(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function planetTexture(p, seed) {
  const R = rng(seed * 7919 + 13);
  const [cv, g] = makeCanvas(1024, 512);
  const base = p.hue;
  g.fillStyle = rgb(base); g.fillRect(0, 0, 1024, 512);

  if (p.type === 'gas' || p.type === 'ice') {
    // horizontal bands
    let y = 0;
    while (y < 512) {
      const h = 6 + R() * (p.type === 'gas' ? 38 : 60);
      const k = 0.65 + R() * 0.6;
      g.fillStyle = rgb(base, k, p.type === 'gas' ? 0.9 : 0.5);
      g.fillRect(0, y, 1024, h);
      y += h;
    }
    // turbulence swirls
    for (let i = 0; i < (p.type === 'gas' ? 260 : 60); i++) {
      g.fillStyle = rgb(base, 0.6 + R() * 0.8, 0.12);
      g.beginPath();
      g.ellipse(R() * 1024, R() * 512, 10 + R() * 70, 2 + R() * 7, 0, 0, 7);
      g.fill();
    }
    if (p.name === 'Jupiter') { // Great Red Spot
      g.fillStyle = 'rgba(190,70,40,.85)';
      g.beginPath(); g.ellipse(700, 330, 48, 26, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(240,200,170,.5)'; g.lineWidth = 4; g.stroke();
    }
  } else if (p.type === 'earth') {
    g.fillStyle = '#0b3d8c'; g.fillRect(0, 0, 1024, 512);
    const ocean = g.createLinearGradient(0, 0, 0, 512);
    ocean.addColorStop(0, 'rgba(40,110,190,.0)'); ocean.addColorStop(.5, 'rgba(30,120,200,.5)'); ocean.addColorStop(1, 'rgba(40,110,190,.0)');
    g.fillStyle = ocean; g.fillRect(0, 0, 1024, 512);
    // continents: blobs of overlapping circles
    for (let c = 0; c < 9; c++) {
      const cx = R() * 1024, cy = 110 + R() * 290;
      for (let i = 0; i < 70; i++) {
        const a = R() * 6.28, d = R() * 90;
        const x = cx + Math.cos(a) * d * 1.6, y = cy + Math.sin(a) * d * 0.8;
        const lat = Math.abs(y - 256) / 256;
        g.fillStyle = lat > 0.6 ? 'rgba(220,235,240,.95)' : (R() > 0.65 ? 'rgba(170,150,90,.95)' : 'rgba(50,130,60,.95)');
        g.beginPath(); g.arc(x, y, 8 + R() * 26, 0, 7); g.fill();
      }
    }
    g.fillStyle = 'rgba(245,250,255,.95)'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 486, 1024, 26);
  } else if (p.type === 'cloud') {
    for (let i = 0; i < 400; i++) {
      g.fillStyle = rgb(base, 0.8 + R() * 0.4, 0.14);
      g.beginPath(); g.ellipse(R() * 1024, R() * 512, 20 + R() * 120, 4 + R() * 14, 0, 0, 7); g.fill();
    }
  } else { // rocky: craters + noise
    for (let i = 0; i < 2200; i++) {
      g.fillStyle = rgb(base, 0.6 + R() * 0.7, 0.2);
      g.beginPath(); g.arc(R() * 1024, R() * 512, 1 + R() * 9, 0, 7); g.fill();
    }
    for (let i = 0; i < 90; i++) {
      const x = R() * 1024, y = R() * 512, r = 4 + R() * 22;
      g.fillStyle = rgb(base, 0.55, 0.45); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.strokeStyle = rgb(base, 1.4, 0.4); g.lineWidth = 1.5; g.beginPath(); g.arc(x - r * .12, y - r * .12, r, 0, 7); g.stroke();
    }
    if (p.name === 'Mars') { g.fillStyle = 'rgba(240,240,245,.9)'; g.fillRect(0, 0, 1024, 18); g.fillRect(0, 494, 1024, 18); }
  }
  return finish(cv);
}

export function cloudTexture() {
  const R = rng(99);
  const [cv, g] = makeCanvas(1024, 512);
  for (let i = 0; i < 520; i++) {
    g.fillStyle = `rgba(255,255,255,${0.05 + R() * 0.16})`;
    g.beginPath(); g.ellipse(R() * 1024, R() * 512, 14 + R() * 90, 3 + R() * 12, (R() - .5) * .4, 0, 7); g.fill();
  }
  return finish(cv);
}

export function ringTexture(inner, outer, color) {
  const R = rng(inner * 100);
  const [cv, g] = makeCanvas(1024, 1);
  for (let x = 0; x < 1024; x++) {
    const t = x / 1024;
    let a = 0.25 + 0.6 * R();
    if (t > 0.48 && t < 0.54) a *= 0.08;      // Cassini-like gap
    if (t < 0.06 || t > 0.95) a *= 0.35;
    g.fillStyle = rgb(color, 0.8 + R() * 0.35, a);
    g.fillRect(x, 0, 1, 1);
  }
  const tex = finish(cv);
  return tex;
}

export function glowTexture(color = '255,200,100') {
  const [cv, g] = makeCanvas(256, 256);
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(${color},1)`);
  gr.addColorStop(0.25, `rgba(${color},.5)`);
  gr.addColorStop(1, `rgba(${color},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return finish(cv);
}

export function sunTexture() {
  const R = rng(5);
  const [cv, g] = makeCanvas(1024, 512);
  g.fillStyle = '#ff9a1a'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 3500; i++) {
    const k = R();
    g.fillStyle = k > 0.5 ? `rgba(255,${200 + R() * 55 | 0},80,.18)` : `rgba(210,${70 + R() * 50 | 0},10,.2)`;
    g.beginPath(); g.arc(R() * 1024, R() * 512, 3 + R() * 22, 0, 7); g.fill();
  }
  return finish(cv);
}
