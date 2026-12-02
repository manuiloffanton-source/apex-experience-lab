# APEX — BEYOND THE SURFACE
## Phase 02 — The Art of Perfection (`Concept D — /cinematic`)
### Implementation Plan

---

### 1. Project Audit & Baseline Constraints
- **Repository:** `https://github.com/manuiloffanton-source/apex-experience-lab`
- **Branch:** `phase-02-cinematic` (branched cleanly from `main` `c21fa71`; Concepts A `/emergence`, B `/liquid-genesis`, and C `/chrome-chamber` remain untouched and fully operational).
- **Hero Vehicle Audit (`public/models/porsche-911-turbo-s.glb`, `5.1 MB` Draco, CC BY 4.0 by 3D Cars Studio):**
  - `423,947` triangles, `79` meshes, `38` material slots, `47` embedded PBR/normal/specular textures.
  - Real-world normalized envelope: length `4.535m` (`z ∈ [-2.27, +2.27]`), width `1.90m` (`x ∈ [-0.95, +0.95]`), height `1.30m` (`y ∈ [0.00, 1.30]`).
  - Proven optical calibration: separate crystal-clear outer lens glass (`lights`), 4-point PDLS Matrix LED internals (`headlights_pattern` / `hedlights_grid`), front DRL bars (`Object_47`), deep ruby-crimson 992 full-width rear lightbar (`red_light_main`), GT Silver Metallic multi-coat lacquer (`body_main`, `metalness: 0.76`, `clearcoat: 1.0`, flake micro-normal), and Blender 4 `THREE.AgXToneMapping`.
  - **Identified Photorealism Constraints:**
    - Macro camera positions in Act 03 must maintain `>= 0.52m` radial clearance from painted panels so normal-map micro-grain and clearcoat remain razor-sharp without revealing vertex faceting or near-plane clipping.
    - No Blender/FFmpeg installed locally; real-time WebGL PBR + procedural studio silk scrims + board-formed concrete maps + AgX tone mapping remain the primary rendering pipeline, paired with a multi-act cinematic still fallback for WebGL-unavailable / `LITE` mode.

---

### 2. Camera Trajectory & 6-Act Cinematic Map (`p ∈ [0, 1]`)

Both Desktop (`16:9`) and Mobile Portrait (`9:16`) use dedicated `CatmullRomCurve3` camera position & lookAt target splines paired with Quaternion SLERP orientation smoothing and dynamic FOV interpolation — zero car spinning, zero camera-mesh collisions, native scroll with GSAP `ScrollTrigger`.

| Act | Scroll Range | Desktop Camera Arc & Lens | Mobile Portrait Direction | Lighting & Architectural Evolution | Editorial Typography |
| --- | --- | --- | --- | --- | --- |
| **01 — THE AWAKENING** | `0% – 12%` | Front-central low studio (`[0.35, 1.12, 5.45] → [0.75, 1.02, 4.95]`, `34°`) | Elevated centered vertical frame (`[0.25, 1.38, 8.2] → [0.55, 1.28, 7.6]`, `44°`) | Opening silk scrim sweep + Matrix LED ignition + physically occluded spatial `APEX` wordmark behind roofline | `BEYOND THE SURFACE.` / `THE ART OF AUTOMOTIVE PERFECTION.` |
| **02 — THE PERSPECTIVE** | `12% – 30%` | Crouched sweeping arc to aggressive front 3/4 (`[3.45, 0.88, 4.15]`, `31°`) | Sculpted portrait front 3/4 (`[4.65, 1.48, 6.75]`, `43°`) | Lateral flank scrim glides over hood & front fender arch; `APEX` recedes cleanly | `PRECISION IN EVERY DETAIL.` (upper-left asymmetric) |
| **03 — THE SURFACE** | `30% – 48%` | 85mm macro glide across front-left PDLS Matrix headlight, fender crest & hood (`[1.62, 0.92, 2.32] → [1.45, 1.12, 1.05]`, `25°`) | Tailored vertical macro across headlight & silver fender (`[2.25, 1.08, 2.85] → [1.95, 1.25, 1.45]`, `34°`) | Overhead silk softbox stretches across clearcoat into abstract Liquid Chrome surface + sculpted Liquid Chrome transition blade at `46%–51%` | `BEAUTY IS IN THE DETAILS.` (right editorial) |
| **04 — THE PRECISION** | `48% – 63%` | Low wheel-level tracking from 20" center-lock front wheel & PCCB rotor rearward to Turbo S side intercooler intake (`[2.75, 0.58, 1.25] → [3.35, 0.72, -0.75]`, `30°`) | Portrait lateral inspection showing wheel, caliper & flank (`[4.85, 0.86, 1.35] → [5.25, 0.96, -0.65]`, `42°`) | Calibrated low rim light reveals Pirelli/Michelin tire tread normal map, machined center-lock spokes & side scoop | `ENGINEERED TO PERFECTION.` + subtle catalog engineering specs |
| **05 — THE CHARACTER** | `63% – 80%` | Sweeps behind wide Turbo S rear hips to dramatic rear 3/4 (`[3.35, 0.94, -3.55] → [1.85, 1.04, -4.45]`, `34°`) | Portrait rear 3/4 framing full rear haunch & wing (`[4.2, 1.38, -6.1] → [2.5, 1.48, -6.7]`, `44°`) | High-contrast dramatic rim lighting; signature full-width 992 ruby-crimson LED lightbar illuminates richly | `CHARACTER WITHOUT COMPROMISE.` (upper-left contrast) |
| **06 — THE ATELIER** | `80% – 100%` | Monumental wide ascent & architectural pull-back (`[4.85, 2.25, 6.95]`, `42°`) | Monumental vertical gallery axis (`[5.2, 3.05, 9.65]`, `48°`) | Full brutalist APEX Automotive Atelier illuminates: board-formed dark concrete monoliths, cantilevered steel ceiling coffers, 5 linear skylight bays, twin architectural wall slits & brushed titanium circular plinth | `PERFECTION IS A STANDARD.` / `APEX — AUTOMOTIVE ATELIER.` |

---

### 3. Module Architecture (`src/concepts/cinematic/`)
```
src/concepts/cinematic/
├── cinematicTimeline.ts         # Deterministic 0..1 state evaluator, desktop/mobile splines, collision-safe keyframes, lighting curves
├── AtelierEnvironment.tsx       # Monumental architectural gallery (progressive lighting reveal from Acts 01-06)
├── LiquidChromeBlade.tsx        # Sculptural GLSL liquid-chrome architectural ribbon transition (Act 03 -> Act 04)
├── CinematicScene.tsx           # R3F scene: Porsche 911 Turbo S, quaternion-smoothed spline camera, dynamic silk scrims, spatial APEX backdrop
├── CinematicTypography.tsx      # 6 distinct per-act Motion editorial layouts (zero repeated templates)
├── CinematicHUD.tsx             # Minimal top chrome, 6-Act chapter rail, magnetic desktop buttons, audio toggle, skip-intro, keyboard nav
├── soundscape.ts                # Optional Web Audio API procedural ambient room tone + mechanical act accents (OFF by default)
└── CinematicConcept.tsx         # Route entry (/cinematic) with native ScrollTrigger, responsive mobile direction & multi-act fallback
```

---

### 4. Animation Separation & Performance Budget
- **GSAP + ScrollTrigger:** Exclusively drives scroll scrubbing (`0..1`) and the initial opening light-reveal timeline.
- **Motion for React (`motion/react`):** Exclusively drives UI masks, per-act editorial typography reveals, magnetic button micro-interactions, and the narrative progress rail.
- **Three.js / R3F:** Exclusively owns camera splines, quaternion SLERP, PBR materials, PMREM silk scrims, and GLSL Liquid Chrome blade.
- **Performance Guards:** Adaptive DPR (`[1, 1.5]` mobile, `[1, 2]` desktop), dynamic PMREM updates only during active light sweep (`frames={1}` when static), visibility pause via `IntersectionObserver` + `document.hidden`, explicit geometry/material/audio disposal on unmount, `prefers-reduced-motion`, and multi-act cinematic still fallback when WebGL is disabled or `LITE` mode is active.
