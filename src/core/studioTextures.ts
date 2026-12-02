import * as THREE from 'three';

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
 * Isotropic fine-grain matte studio concrete / poured epoxy resin floor roughness map.
 * Completely eliminates periodic sinusoidal water-ripple artifacts at grazing camera angles.
 */
export function createStudioFloorRoughnessMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Isotropic subtle mineral micro-aggregate with smooth mirror-safe border falloff
        const u = x / size;
        const v = y / size;
        const edgeFade =
          Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
        const macroCloud = (fbm(u * 4.0, v * 4.0, 3) - 0.5) * 14 * edgeFade;
        const microGrain = (hash2d(x * 1.37, y * 2.13) - 0.5) * 16;
        // High-refinement satin-matte resin range (216..244 -> ~0.85..0.96 roughness)
        const val = Math.round(Math.min(246, Math.max(212, 229 + macroCloud + microGrain)));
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
  tex.repeat.set(5, 5);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Architectural Tadao Ando inspired board-formed dark concrete textures
 * with subtle horizontal panel joints and recessed tie-rod form cones.
 */
export function createArchitecturalConcreteMap(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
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
      const panelBand = Math.floor(y / 128);
      const bandTone = (panelBand % 2 === 0 ? 2 : -2);
      const isSeamY = y % 128 === 0 || y % 128 === 1;
      for (let x = 0; x < size; x++) {
        const isSeamX = x % 256 === 0;
        const seam = isSeamY ? -14 : isSeamX ? -9 : 0;

        // Subtle architectural concrete formwork tie-rod dimples
        const localX = (x % 128) - 64;
        const localY = (y % 128) - 64;
        const distSq = localX * localX + localY * localY;
        const tieRod = distSq < 22 ? -18 : distSq < 34 ? -6 : 0;

        const n = fbm((x / size) * 5.5, (y / size) * 5.5, 4);
        const grain = (hash2d(x, y) - 0.5) * 8;
        // Richer cool architectural graphite concrete so grazing light reveals clear form & depth
        const base = Math.max(
          16,
          Math.min(78, Math.round(38 + n * 24 + bandTone + grain * 0.45 + seam + tieRod))
        );
        const rVal = Math.max(175, Math.min(248, Math.round(202 + n * 34 + grain)));
        const idx = (y * size + x) * 4;

        cImg.data[idx] = base;
        cImg.data[idx + 1] = base + 3;
        cImg.data[idx + 2] = base + 7;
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
  map.repeat.set(2, 3);
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 3);
  roughnessMap.anisotropy = 4;

  return { map, roughnessMap };
}

/**
 * Bespoke APEX brushed obsidian & titanium rear automotive show plate.
 * Matches glTF UV orientation (flipY = false) to cleanly replace stock "3DC" plate.
 */
export function createApexShowPlateTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Deep brushed obsidian-graphite base
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, '#171C22');
    bg.addColorStop(0.5, '#0D1014');
    bg.addColorStop(1, '#090B0E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Horizontal subtle brushed titanium grain lines
    ctx.fillStyle = 'rgba(196, 203, 210, 0.03)';
    for (let y = 0; y < size; y += 3) {
      ctx.fillRect(0, y, size, 1);
    }

    // Machined titanium outer perimeter hairline
    ctx.strokeStyle = 'rgba(196, 203, 210, 0.42)';
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 28, size - 44, size - 56);

    // Inner subtle hairline accent
    ctx.strokeStyle = 'rgba(104, 118, 128, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(32, 38, size - 64, size - 76);

    // Monumental centered "APEX" show-plate typography
    ctx.fillStyle = '#E8EEF4';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 106px "Space Grotesk", "Helvetica Neue", Arial, sans-serif';
    const letters = ['A', 'P', 'E', 'X'];
    const spacing = 92;
    const startX = size / 2 - ((letters.length - 1) * spacing) / 2;
    letters.forEach((ch, idx) => {
      ctx.fillText(ch, startX + idx * spacing, 240);
    });

    // Subtle Atelier micro-mark below
    ctx.fillStyle = 'rgba(196, 203, 210, 0.62)';
    ctx.font = '400 22px "JetBrains Mono", monospace';
    ctx.fillText('A T E L I E R  ·  9 1 1', size / 2, 336);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  // Critical: glTF meshes use flipY = false so texture sits right-side-up on the rear bumper
  tex.flipY = false;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Fine automotive metallic flake micro-normal texture (sits beneath clearcoat).
 */
export function createMetallicFlakeNormalMap(repeat = 36): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Distinct microscopic aluminum/mica crystal facets with varying tilt angles
        const sparkle = hash2d(x * 11.3 + 5.7, y * 17.9 + 2.3);
        const amp = sparkle > 0.72 ? 68 : 28;
        const rx = (hash2d(x * 3.1, y * 7.3) - 0.5) * amp;
        const ry = (hash2d(x * 9.7, y * 2.9) - 0.5) * amp;
        const idx = (y * size + x) * 4;
        img.data[idx] = Math.max(0, Math.min(255, Math.round(128 + rx)));
        img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 + ry)));
        img.data[idx + 2] = 255;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Ultra-subtle factory Stuttgart clearcoat micro-waviness ("orange peel") normal map.
 * Breaks mathematically sterile CGI mirror lines just enough to read as real hand-polished urethane lacquer.
 */
export function createClearcoatOrangePeelNormalMap(repeat = 24): THREE.CanvasTexture {
  const size = 256;
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Seamless periodic tile via trig domain mapping
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const h =
        Math.sin(u * 4 + Math.cos(v * 3) * 1.4) * 0.35 +
        Math.cos(v * 5 - Math.sin(u * 4) * 1.2) * 0.35 +
        Math.sin((u + v) * 6) * 0.18 +
        Math.cos((u - v) * 7) * 0.12;
      heights[y * size + x] = h;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;
        const dx = (heights[y * size + xp] - heights[y * size + xm]) * 0.5;
        const dy = (heights[yp * size + x] - heights[ym * size + x]) * 0.5;
        const idx = (y * size + x) * 4;
        img.data[idx] = Math.max(0, Math.min(255, Math.round(128 - dx * 52)));
        img.data[idx + 1] = Math.max(0, Math.min(255, Math.round(128 - dy * 52)));
        img.data[idx + 2] = 255;
        img.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
