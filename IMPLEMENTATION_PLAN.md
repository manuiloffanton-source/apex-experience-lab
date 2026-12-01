# APEX — BEYOND THE SURFACE
## Phase 01 — Experience Lab: Implementation Plan

### 1. Strategic Direction & Visual Architecture
- **Identity:** Liquid Chrome / Photorealism / Automotive Editorial Showcase.
- **Palette:**
  - Obsidian `#090B0E` (primary studio void & architectural shadow base)
  - Graphite `#20262D` (brushed dark surfaces & chamber architecture)
  - Titanium `#687680` (secondary editorial typography, hairlines, brushed metal)
  - Chrome `#C4CBD2` (primary metallic body finish & active interface accents)
  - Ice White `#F3F5F7` (specular softbox highlights & primary display typography)
- **Zero-Compromise Photorealism Rules:**
  - Single consistent high-detail automotive 3D model (**Ferrari 458 Italia**, 51 meshes, Draco-compressed GLB) across all three concepts for objective creative comparison.
  - Custom physically-based Liquid Chrome clearcoat material calibration (`MeshPhysicalMaterial`: `metalness`, `roughness`, `clearcoat`, `clearcoatRoughness`, `envMapIntensity`, calibrated `ACESFilmicToneMapping`), zero neon/bloom soup, zero primitive vehicle geometry.
  - Real automotive studio lighting via Poly Haven CC0 HDRI (`studio_small_09_1k.hdr`) augmented by sculptural overhead and rim `<Lightformer>` softbox strips baked into high-dynamic-range PMREM cubemaps.
  - Local Draco WASM/JS decoder hosted under `public/draco/` for reliable, offline-capable decoding without external CDN dependencies.

### 2. Toolchain & Constraints Assessment
- **Available locally:** Node.js `v26.13.1`, npm `11.20.0`, Python 3.15, Git, Curl.
- **Not installed locally:** Blender (`blender not found`), FFmpeg (`ffmpeg not found`).
  - *Blender Cycles evaluation:* Offline path-traced Cycles frame sequences cannot be rendered on this machine without installing Blender. Therefore, Phase 01 utilizes real-time PBR WebGL (Three.js + R3F + Drei PMREM studio Lightformer rigs + custom GLSL liquid-chrome shader) paired with authentic engine-captured high-resolution studio stills for WebGL-unavailable fallback and Mobile Lite mode. Installing Blender Cycles remains an optional Phase 02 upgrade path for ultra-high-resolution pre-rendered hero sequences.
- **NOIR COFFEE Isolation:** Zero files outside `apex-experience-lab/` are modified.

### 3. Technology Stack
- **Core UI:** React 18, TypeScript, Vite, React Router DOM v6 (code-split lazy routes).
- **3D Engine:** Three.js `0.170`, React Three Fiber `v8`, Drei `v9` (`Environment`, `Lightformer`, `MeshReflectorMaterial`, `ContactShadows`, `useGLTF`).
- **Animation Separation (Zero Conflicts):**
  - **Motion for React (`motion/react`)** — exclusively UI transitions, lab chrome, route overlays, tactile mobile drawers, and editorial copy reveals.
  - **GSAP + ScrollTrigger** — exclusively cinematic camera choreography, studio light sweeps, match-cut transitions, and scroll-scrubbed timelines.
- **GLSL Shaders:** Used strictly where physically justified — analytical liquid-chrome harmonic flow surface with exact analytical derivatives/normals in Concept B, and subtle optical specular curtain mask for match-cut transition.

### 4. Architecture & Concept Isolation
```
apex-experience-lab/
├── public/
│   ├── draco/                  # Local Draco decoder (copied from three)
│   ├── hdri/                   # studio_small_09_1k.hdr (Poly Haven CC0)
│   ├── models/                 # ferrari.glb + ferrari_ao.png (CC BY 4.0)
│   └── fallbacks/              # High-res studio fallback stills (captured from engine)
├── src/
│   ├── core/
│   │   ├── palette.ts          # Design tokens (Obsidian..Ice White)
│   │   ├── quality.ts          # Adaptive DPR, GPU tier, mobile/desktop profiles, WebGL detection
│   │   ├── useViewport.ts      # Mobile/desktop + orientation + reduced-motion hook
│   │   └── telemetry.ts        # Real-time FPS / frame-time / draw calls / memory sampler
│   ├── shared/
│   │   ├── ApexVehicle.tsx     # Reusable Liquid Chrome Ferrari 458 PBR assembly & resource disposal
│   │   ├── LabChrome.tsx       # Minimal persistent nav, concept switcher, replay, quality & telemetry HUD
│   │   ├── SceneCanvas.tsx     # Safe R3F Canvas wrapper with visibility pause, context loss & fallback
│   │   └── CinematicFallback.tsx # Photorealistic fallback for no-WebGL / Lite mode
│   ├── pages/
│   │   └── LabIndex.tsx        # Editorial Experience Lab hub (/)
│   └── concepts/               # Strictly isolated concept modules (React.lazy)
│       ├── emergence/          # Concept A (/emergence)
│       ├── liquid-genesis/     # Concept B (/liquid-genesis)
│       └── chrome-chamber/     # Concept C (/chrome-chamber)
```

### 5. Three Independent Concepts
1. **Concept A — Emergence (`/emergence`)**
   - Pitch-black obsidian studio. Opening GSAP timeline sweeps a razor-sharp studio light blade across the dark vehicle, revealing its silhouette strictly through moving metallic reflections before raising sculptural rim lights and executing a weighted cinematic camera pull-back.
   - Spatial `APEX` editorial typography layered behind/around the vehicle silhouette.
   - Interactive studio light-sweep rail (pointer on desktop, touch-drag on mobile), lighting presets (`Silhouette`, `Overhead Sweep`, `Full Studio`), and instant Replay Intro.
2. **Concept B — Liquid Genesis (`/liquid-genesis`)**
   - Opening composition: high-subdivision sculptural Liquid Chrome monolith with physically-plausible analytical harmonic wave curvature & razor-sharp studio reflections (zero ugly random vertex morphing).
   - ScrollTrigger-choreographed 3-act sequence (`01 Fluid State` -> `02 Specular Horizon Match-Cut` -> `03 Engineered Form`): camera accelerates along the molten chrome crest into a synchronized optical specular-horizon match cut that aligns directly onto the sculpted silver fender and hood ridge of the vehicle, pulling back into a dramatic hero composition.
   - Smooth touch-scroll and progress scrubber on mobile.
3. **Concept C — The Chrome Chamber (`/chrome-chamber`)**
   - Monumental dark architectural gallery: brushed graphite monolith columns, recessed geometric linear ceiling light baffles casting crisp architectural reflections on the clearcoat, obsidian reflective floor (`MeshReflectorMaterial` with calibrated roughness & falloff), and machined titanium plinth.
   - Curated architectural camera angles (`3/4 Hero`, `Low Front`, `Lateral Profile`, `Rear Quarter`, `Overhead`) animated smoothly via GSAP + damped constrained drag/touch orbit (never game-like, zero wall/floor clipping).

### 6. Mobile-First & Performance Strategy
- Dedicated portrait camera presets (tailored FOV, elevation, and distance) for `< 768px` and portrait orientation; automatic recalculation on `orientationchange`.
- Touch-first bottom control strip in thumb reach; zero hover-required actions.
- Adaptive DPR (`1..1.5` mobile, `1..2` desktop), dynamic PMREM lightformer updates only when actively sweeping (freezing to static cubemap once settled), `frameloop` pausing when tab/viewport is hidden (`IntersectionObserver` + `document.hidden`), explicit geometry/material disposal on route transitions, `prefers-reduced-motion` support, and instant UI availability while GLB streams.
