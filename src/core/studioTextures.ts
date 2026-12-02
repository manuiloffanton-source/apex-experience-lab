import * as THREE from 'three';

// Deterministic lightweight hash for repeatable studio micro-textures
function hash2d(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash2d(xi, yi);
  const b = hash2d(xi + 1, yi);
  const c = hash2d(xi, yi + 1);
  const d = hash2d(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

/**
 * Photographic automotive silk softbox scrim texture:
 * Smooth cosine-feathered luminance gradient so reflections over sculpted Porsche
 * bodywork roll off smoothly like a real overhead studio diffusion frame.
 */
export function createStudioScrimTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, 512, 256);

    // Horizontal silk frame fade
    const gradX = ctx.createLinearGradient(0, 0, 512, 0);
    gradX.addColorStop(0.0, 'rgba(0,0,0,0)');
    gradX.addColorStop(0.14, 'rgba(180,192,204,0.45)');
    gradX.addColorStop(0.32, 'rgba(235,240,246,0.92)');
    gradX.addColorStop(0.5, 'rgba(255,255,255,1.0)');
    gradX.addColorStop(0.68, 'rgba(235,240,246,0.92)');
    gradX.addColorStop(0.86, 'rgba(180,192,204,0.45)');
    gradX.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradX;
    ctx.fillRect(0, 0, 512, 256);

    // Vertical softbox edge feathering via multiply
    ctx.globalCompositeOperation = 'destination-in';
    const gradY = ctx.createLinearGradient(0, 0, 0, 256);
    gradY.addColorStop(0.0, 'rgba(255,255,255,0)');
    gradY.addColorStop(0.22, 'rgba(255,255,255,0.78)');
    gradY.addColorStop(0.5, 'rgba(255,255,255,1.0)');
    gradY.addColorStop(0.78, 'rgba(255,255,255,0.78)');
    gradY.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = gradY;
    ctx.fillRect(0, 0, 512, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Seamless troweled dark architectural resin / studio slate floor roughness map.
 * Uses MirroredRepeatWrapping + periodic harmonic micro-variation so zero tile seams appear.
 */
export function createStudioFloorRoughnessMap(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const tau = Math.PI * 2;
    for (let y = 0; y < size; y++) {
      const v0 = (y / size) * tau;
      for (let x = 0; x < size; x++) {
        const u0 = (x / size) * tau;
        // Smooth strictly periodic multi-octave studio trowel texture (zero seams)
        const wave =
          Math.sin(u0 * 2 + Math.cos(v0 * 2)) * 0.35 +
          Math.cos(u0 * 3 - v0 * 2) * 0.25 +
          Math.sin(u0 * 5 + v0 * 4) * 0.16 +
          Math.cos(u0 * 7 - v0 * 6) * 0.1;
        const fine = (hash2d(x * 1.3, y * 1.9) - 0.5) * 0.16;
        // Subtle matte-satin variation in 190..236 (~0.75..0.92 roughness)
        const val = Math.round(Math.min(242, Math.max(182, 212 + wave * 18 + fine * 14)));
        const idx = (y * size + x) * 4;
        img.data[idx] = val;
        img.data[idx + 1] = val;
        img.data[idx + 2] = val;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.MirroredRepeatWrapping;
  tex.wrapT = THREE.MirroredRepeatWrapping;
  tex.repeat.set(7, 7);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Subtle architectural board-formed dark concrete texture for The Chrome Chamber walls & columns.
 */
export function createArchitecturalConcreteMap(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;

  const cCtx = colorCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && rCtx) {
    const cImg = cCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      // Subtle horizontal formwork seam every 64px
      const seam = y % 64 === 0 || y % 64 === 1 ? -5 : 0;
      for (let x = 0; x < size; x++) {
        const n = fbm((x / size) * 6, (y / size) * 6, 4);
        const grain = (hash2d(x, y) - 0.5) * 6;
        const base = Math.max(12, Math.min(44, Math.round(19 + n * 14 + grain * 0.4 + seam)));
        const rVal = Math.max(170, Math.min(245, Math.round(188 + n * 44 + grain)));
        const idx = (y * size + x) * 4;

        cImg.data[idx] = base;
        cImg.data[idx + 1] = base + 2;
        cImg.data[idx + 2] = base + 5;
        cImg.data[idx + 3] = 255;

        rImg.data[idx] = rVal;
        rImg.data[idx + 1] = rVal;
        rImg.data[idx + 2] = rVal;
        rImg.data[idx + 3] = 255;
      }
    }
    cCtx.putImageData(cImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 4);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 4);

  return { map, roughnessMap };
}

/**
 * Fine automotive metallic flake micro-normal texture (sits beneath clearcoat).
 */
export function createMetallicFlakeNormalMap(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const rx = (hash2d(x * 3.1, y * 7.3) - 0.5) * 42;
        const ry = (hash2d(x * 9.7, y * 2.9) - 0.5) * 42;
        const idx = (y * size + x) * 4;
        img.data[idx] = Math.round(128 + rx);
        img.data[idx + 1] = Math.round(128 + ry);
        img.data[idx + 2] = 255;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 36);
  tex.needsUpdate = true;
  return tex;
}
