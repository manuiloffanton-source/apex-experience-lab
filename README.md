# APEX — BEYOND THE SURFACE

**Liquid Chrome × Photorealism × Scroll-Driven Automotive Cinematography**

### Live Publications

- **Phase 02.2 — Photorealism Lab (4 Real-World Environments × 4 Factory Paints, NEW):** https://manuiloffanton-source.github.io/apex-experience-lab/phase-02-2/
- **Phase 02.1 — Concept D (`Luxury Refinement`, preserved):** https://manuiloffanton-source.github.io/apex-experience-lab/phase-02-1/
- **Phase 02 — Concept D (`The Art of Perfection`, control baseline):** https://manuiloffanton-source.github.io/apex-experience-lab/phase-02/
- **Phase 01 — Experience Lab Hub (preserved):** https://manuiloffanton-source.github.io/apex-experience-lab/
  - **Concept A — Emergence:** https://manuiloffanton-source.github.io/apex-experience-lab/emergence
  - **Concept B — Liquid Genesis:** https://manuiloffanton-source.github.io/apex-experience-lab/liquid-genesis
  - **Concept C — The Chrome Chamber:** https://manuiloffanton-source.github.io/apex-experience-lab/chrome-chamber

---

## Concepts & Architecture

### Phase 02 — Concept D: The Art of Perfection (`/cinematic`)
Branch: `phase-02-cinematic`
A continuous 6-act scroll-driven automotive commercial film starring the **Porsche 911 Turbo S (992)** in **GT Silver Metallic / Liquid Chrome**, engineered with Three.js (`AgX` tone mapping), React Three Fiber, GSAP ScrollTrigger (`1:1` native scroll), Motion for React, Quaternion SLERP camera splines, and optional procedural Web Audio sound design:

1. **ACT 01 — THE AWAKENING (`0–12%`)**: Studio silk light reveal, physically occluded spatial `APEX` wordmark behind the roofline (`BEYOND THE SURFACE.`).
2. **ACT 02 — THE PERSPECTIVE (`12–30%`)**: Low crouched orbital sweep around the front splitter and 4-point PDLS Matrix LED headlights (`PRECISION IN EVERY DETAIL.`).
3. **ACT 03 — THE SURFACE (`30–48%`)**: 85mm macro clearcoat glide across fender & hood + sculpted GLSL `LiquidChromeBlade` transition (`BEAUTY IS IN THE DETAILS.`).
4. **ACT 04 — THE PRECISION (`48–63%`)**: Wheel-level tracking across the 20" forged center-lock rim, 420mm PCCB ceramic rotor & Turbo S side intercooler scoop (`ENGINEERED TO PERFECTION.`).
5. **ACT 05 — THE CHARACTER (`63–80%`)**: Dramatic rear 3/4 unveiling the active rear wing, wide rear hips, quad exhausts, and full-width ruby-crimson 992 lightbar (`CHARACTER WITHOUT COMPROMISE.`).
6. **ACT 06 — THE ATELIER (`80–100%`)**: Wide 28mm pull-back revealing the monumental brutalist dark concrete & brushed steel gallery vault (`PERFECTION IS A STANDARD.`).

### Phase 01 — Preserved Lab Prototypes
- **Concept A — Emergence (`/emergence`)**
- **Concept B — Liquid Genesis (`/liquid-genesis`)**
- **Concept C — The Chrome Chamber (`/chrome-chamber`)**

---

## Quick Start

```bash
npm install
npm run dev
```

Visit `http://127.0.0.1:5173/cinematic` for Concept D or `http://127.0.0.1:5173/` for the Experience Lab hub.

Production build:

```bash
npx tsc -b && npx vite build
npm run preview
```

## Documentation

- [PHASE_02_IMPLEMENTATION_PLAN.md](./PHASE_02_IMPLEMENTATION_PLAN.md) — Phase 02 6-act cinematography map, desktop/mobile spline architecture & constraints.
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) — Phase 01 Experience Lab architecture.
- [ASSETS.md](./ASSETS.md) — 3D vehicle inspection, 47 PBR textures, procedural studio maps, Web Audio soundscape & CC BY 4.0 / CC0 licensing registry.
