import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTexture(canvas, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  return tex;
}

/**
 * Generates realistic weathered Makrana marble albedo, roughness, and bump maps
 * matching natural stone variation, veining, and ashlar block joints.
 */
export function createMarbleTextures(repeatX = 4, repeatY = 4) {
  const size = 1024;
  const rand = seededRandom(1632);

  const colorCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');

  const roughCanvas = makeCanvas(size, size);
  const rCtx = roughCanvas.getContext('2d');

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#e8e2d7';
  cCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#686868';
  rCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#d4d4d4';
  bCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const cols = 5;
  const bh = size / rows;
  const bw = size / cols;

  // Individual marble block variations (subtle cool/warm alabaster tones)
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset;
      const y = r * bh;
      const base = 222 + Math.floor(rand() * 20);
      const warm = Math.floor(rand() * 7);
      cCtx.fillStyle = `rgb(${base + 4}, ${base + 1 - Math.floor(warm * 0.4)}, ${base - 6 - warm})`;
      cCtx.fillRect(x, y, bw, bh);

      const roughVal = 82 + Math.floor(rand() * 44);
      rCtx.fillStyle = `rgb(${roughVal},${roughVal},${roughVal})`;
      rCtx.fillRect(x, y, bw, bh);
    }
  }

  // Natural marble clouding / patina blotches
  for (let i = 0; i < 65; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 35 + rand() * 95;
    const grad = cCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    const shade = rand() > 0.5 ? '186, 178, 166' : '246, 242, 234';
    grad.addColorStop(0, `rgba(${shade}, 0.14)`);
    grad.addColorStop(1, `rgba(${shade}, 0)`);
    cCtx.fillStyle = grad;
    cCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  // Subtle natural veins
  for (let i = 0; i < 75; i++) {
    let vx = rand() * size;
    let vy = rand() * size;
    const len = 110 + rand() * 240;
    const angle = (rand() - 0.5) * 1.4;
    const alpha = 0.04 + rand() * 0.07;

    cCtx.strokeStyle =
      rand() > 0.5
        ? `rgba(145, 138, 128, ${alpha})`
        : `rgba(175, 162, 144, ${alpha})`;
    cCtx.lineWidth = 0.8 + rand() * 2.8;
    cCtx.beginPath();
    cCtx.moveTo(vx, vy);

    const steps = 14;
    for (let s = 0; s < steps; s++) {
      vx += Math.cos(angle + (rand() - 0.5) * 0.85) * (len / steps);
      vy += Math.sin(angle + (rand() - 0.5) * 0.85) * (len / steps);
      cCtx.lineTo(vx, vy);
    }
    cCtx.stroke();
  }

  // Fine mineral speckle
  for (let i = 0; i < 6500; i++) {
    const gx = rand() * size;
    const gy = rand() * size;
    const shade = 195 + Math.floor(rand() * 48);
    cCtx.fillStyle = `rgba(${shade}, ${shade - 4}, ${shade - 9}, 0.15)`;
    cCtx.fillRect(gx, gy, 1.6, 1.6);
  }

  // Crisp subtle ashlar stone block joints
  cCtx.strokeStyle = 'rgba(138, 128, 115, 0.36)';
  cCtx.lineWidth = 1.4;
  rCtx.strokeStyle = 'rgb(185, 185, 185)';
  rCtx.lineWidth = 2.5;
  bCtx.strokeStyle = 'rgb(80, 80, 80)';
  bCtx.lineWidth = 2.4;

  for (let r = 0; r <= rows; r++) {
    const y = r * bh;
    [cCtx, rCtx, bCtx].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    });

    if (r < rows) {
      const offset = (r % 2) * (bw * 0.5);
      for (let c = 0; c <= cols + 1; c++) {
        const x = c * bw + offset;
        [cCtx, rCtx, bCtx].forEach((ctx) => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + bh);
          ctx.stroke();
        });
      }
    }
  }

  return {
    map: configureTexture(colorCanvas, repeatX, repeatY, true),
    roughnessMap: configureTexture(roughCanvas, repeatX, repeatY, false),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false)
  };
}

/**
 * Generates ornate Pishtaq facade marble texture with dark calligraphic border framing
 * and Pietra Dura floral arabesques on the spandrels, matching the reference photo.
 */
export function createPishtaqFaceTexture() {
  const w = 512;
  const h = 1024;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');
  const rand = seededRandom(1640);

  // Base weathered marble
  ctx.fillStyle = '#e7e1d6';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 45; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const rad = 30 + rand() * 80;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    grad.addColorStop(0, 'rgba(175, 168, 156, 0.14)');
    grad.addColorStop(1, 'rgba(175, 168, 156, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  // Outer recessed dark slate inlaid frame lines
  ctx.strokeStyle = '#4c453d';
  ctx.lineWidth = 7;
  ctx.strokeRect(16, 20, w - 32, h - 20);
  ctx.strokeStyle = '#685f54';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(42, 46, w - 84, h - 46);

  // Calligraphic script band
  ctx.fillStyle = 'rgba(58, 52, 45, 0.82)';
  for (let y = 58; y < h - 30; y += 14) {
    ctx.fillRect(24 + rand() * 4, y, 10, 6 + rand() * 7);
    ctx.fillRect(w - 36 + rand() * 4, y, 10, 6 + rand() * 7);
  }
  for (let x = 32; x < w - 32; x += 13) {
    ctx.fillRect(x, 27 + rand() * 4, 8, 10);
  }

  // Spandrel floral arabesque scrollwork in the upper arch corners
  const drawScrollCluster = (ox, oy, dirX) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(dirX, 1);
    ctx.strokeStyle = 'rgba(72, 64, 55, 0.78)';
    ctx.lineWidth = 3.2;

    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.arc(28 + k * 24, 26 + k * 24, 17 + (k % 2) * 6, 0, Math.PI * 1.6);
      ctx.stroke();

      ctx.fillStyle = k % 2 === 0 ? 'rgba(98, 52, 40, 0.78)' : 'rgba(66, 72, 58, 0.78)';
      ctx.beginPath();
      ctx.arc(34 + k * 24, 32 + k * 24, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawScrollCluster(55, 65, 1);
  drawScrollCluster(w - 55, 65, -1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates Pietra Dura & calligraphic inlaid marble trim texture
 */
export function createPietraDuraTexture(repeatX = 1, repeatY = 6) {
  const w = 256;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e6dfd3';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#4c463e';
  ctx.fillRect(10, 0, 7, h);
  ctx.fillRect(w - 17, 0, 7, h);

  ctx.fillStyle = '#7e5245';
  ctx.fillRect(26, 0, 3, h);
  ctx.fillRect(w - 29, 0, 3, h);

  const motifs = 4;
  const step = h / motifs;
  for (let i = 0; i < motifs; i++) {
    const cy = i * step + step * 0.5;
    const cx = w / 2;

    ctx.strokeStyle = '#5a6354';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, i * step);
    ctx.bezierCurveTo(cx + 36, cy - 14, cx - 36, cy + 14, cx, (i + 1) * step);
    ctx.stroke();

    ctx.fillStyle = '#8b4133';
    ctx.beginPath();
    ctx.ellipse(cx + (i % 2 === 0 ? 16 : -16), cy, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4f4a42';
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

/**
 * Generates carved marble Jali lattice textures (color + alpha)
 */
export function createJaliTextures(repeatX = 3, repeatY = 4) {
  const size = 256;
  const colorCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');

  const alphaCanvas = makeCanvas(size, size);
  const aCtx = alphaCanvas.getContext('2d');

  cCtx.fillStyle = '#dfd7ca';
  cCtx.fillRect(0, 0, size, size);

  aCtx.fillStyle = '#ffffff';
  aCtx.fillRect(0, 0, size, size);

  const grid = 4;
  const cell = size / grid;

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const cx = (c + 0.5) * cell;
      const cy = (r + 0.5) * cell;
      const rad = cell * 0.34;

      aCtx.fillStyle = '#000000';
      aCtx.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (k === 0) aCtx.moveTo(px, py);
        else aCtx.lineTo(px, py);
      }
      aCtx.closePath();
      aCtx.fill();

      cCtx.strokeStyle = 'rgba(110, 100, 88, 0.72)';
      cCtx.lineWidth = 2.5;
      cCtx.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (k / 8) * Math.PI * 2;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (k === 0) cCtx.moveTo(px, py);
        else cCtx.lineTo(px, py);
      }
      cCtx.closePath();
      cCtx.stroke();
    }
  }

  return {
    map: configureTexture(colorCanvas, repeatX, repeatY, true),
    alphaMap: configureTexture(alphaCanvas, repeatX, repeatY, false)
  };
}

/**
 * Generates weathered reddish-brown Agra sandstone slabs matching the reference walkways
 */
export function createSandstoneTextures(repeatX = 6, repeatY = 3) {
  const size = 512;
  const rand = seededRandom(1648);

  const colorCanvas = makeCanvas(size, size);
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');

  cCtx.fillStyle = '#7b5449';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#c8c8c8';
  bCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const bh = size / rows;
  const bw = size / cols;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset;
      const y = r * bh;
      const red = 115 + Math.floor(rand() * 26);
      const green = 76 + Math.floor(rand() * 18);
      const blue = 64 + Math.floor(rand() * 14);
      cCtx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
      cCtx.fillRect(x, y, bw, bh);
    }
  }

  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 2 + rand() * 8;
    const dark = rand() > 0.5;
    cCtx.fillStyle = dark ? 'rgba(48, 28, 22, 0.18)' : 'rgba(176, 134, 114, 0.14)';
    cCtx.fillRect(x, y, w, 1.5);

    const bVal = dark ? 85 : 210;
    bCtx.fillStyle = `rgba(${bVal}, ${bVal}, ${bVal}, 0.28)`;
    bCtx.fillRect(x, y, w, 1.5);
  }

  cCtx.strokeStyle = 'rgba(48, 30, 26, 0.55)';
  cCtx.lineWidth = 1.8;
  bCtx.strokeStyle = 'rgb(65, 65, 65)';
  bCtx.lineWidth = 2.4;

  for (let r = 0; r <= rows; r++) {
    const y = r * bh;
    [cCtx, bCtx].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    });
    if (r < rows) {
      const offset = (r % 2) * (bw * 0.5);
      for (let c = 0; c <= cols + 1; c++) {
        const x = c * bw + offset;
        [cCtx, bCtx].forEach((ctx) => {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + bh);
          ctx.stroke();
        });
      }
    }
  }

  return {
    map: configureTexture(colorCanvas, repeatX, repeatY, true),
    bumpMap: configureTexture(bumpCanvas, repeatX, repeatY, false)
  };
}

/**
 * Generates natural Charbagh grass texture with organic variation
 */
export function createGardenGrassTexture(repeatX = 16, repeatY = 16) {
  const size = 256;
  const rand = seededRandom(1653);
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#475c2c';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 45; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 12 + rand() * 34;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    const tone = rand() > 0.45 ? '94, 114, 52' : '56, 76, 32';
    g.addColorStop(0, `rgba(${tone}, 0.25)`);
    g.addColorStop(1, `rgba(${tone}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  for (let i = 0; i < 4500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const g = 70 + Math.floor(rand() * 52);
    ctx.fillStyle = `rgba(${Math.floor(g * 0.72)}, ${g}, ${Math.floor(g * 0.36)}, 0.42)`;
    ctx.fillRect(x, y, 1.8, 2.6);
  }

  return configureTexture(canvas, repeatX, repeatY, true);
}

/**
 * Generates organic cypress foliage texture with sunlit leaf speckles
 */
export function createCypressFoliageTexture() {
  const size = 256;
  const rand = seededRandom(7731);
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d431e';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const shade = rand();
    if (shade > 0.65) {
      ctx.fillStyle = 'rgba(92, 122, 54, 0.55)';
    } else if (shade > 0.3) {
      ctx.fillStyle = 'rgba(54, 78, 34, 0.6)';
    } else {
      ctx.fillStyle = 'rgba(24, 38, 16, 0.65)';
    }
    ctx.beginPath();
    ctx.ellipse(x, y, 2.5 + rand() * 3.5, 1.4 + rand() * 2.2, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  return configureTexture(canvas, 2, 3, true);
}

/**
 * Generates a tileable multi-frequency water ripple normal map
 */
export function createWaterNormalMap(repeatX = 6, repeatY = 22) {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;

      const dx =
        Math.cos(u * 4 + v * 2) * 0.32 +
        Math.cos(u * 9 - v * 5) * 0.18 +
        Math.sin(u * 14 + v * 11) * 0.08;
      const dy =
        Math.sin(v * 5 + u * 2) * 0.32 +
        Math.sin(v * 8 - u * 6) * 0.18 +
        Math.cos(v * 13 - u * 9) * 0.08;

      const nx = Math.max(-1, Math.min(1, dx * 0.38));
      const ny = Math.max(-1, Math.min(1, dy * 0.38));
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));

      const idx = (y * size + x) * 4;
      data[idx] = Math.floor((nx * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.floor((ny * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.floor((nz * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return configureTexture(canvas, repeatX, repeatY, false);
}

/**
 * Generates a crisp multi-layered cumulus cloud texture with sunlit tops and soft undersides
 */
export function createCloudTexture() {
  const size = 512;
  const rand = seededRandom(8842);
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, size, size);

  // Soft shaded cloud underside puffs
  for (let i = 0; i < 18; i++) {
    const x = 135 + rand() * 240;
    const y = 295 + rand() * 55;
    const r = 45 + rand() * 55;
    const grad = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
    grad.addColorStop(0, 'rgba(195, 208, 228, 0.42)');
    grad.addColorStop(0.65, 'rgba(180, 196, 220, 0.18)');
    grad.addColorStop(1, 'rgba(180, 196, 220, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp sunlit cauliflower cumulus lobes
  for (let i = 0; i < 42; i++) {
    const t = i / 42;
    const x = 110 + (t * 290) + (rand() - 0.5) * 65;
    const arch = Math.sin(t * Math.PI);
    const y = 290 - arch * (55 + rand() * 75) + (rand() - 0.5) * 35;
    const r = 28 + arch * 42 + rand() * 26;
    const alpha = 0.34 + rand() * 0.32;
    const grad = ctx.createRadialGradient(x, y - r * 0.18, r * 0.08, x, y, r);
    grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
    grad.addColorStop(0.6, `rgba(248, 251, 255, ${alpha * 0.55})`);
    grad.addColorStop(1, 'rgba(245, 249, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
