# APEX — Experience Lab: Visual Assets & Licensing Registry

This document catalogs every visual asset evaluated and integrated into **APEX — BEYOND THE SURFACE (Phase 01 — Experience Lab)**, including technical verification, licensing terms for public portfolio display, and documented constraints.

---

## 1. Primary Hero Vehicle Asset (Used Across Concepts A, B, and C)

| Field | Details |
| --- | --- |
| **Asset Name** | Porsche 911 Carrera 4S (991) Coupe (`porsche-911.glb`) |
| **Local Path** | `public/models/porsche-911.glb` (`3.55 MB`) |
| **Original Author** | **Karol Miklas** (Sketchfab — industry benchmark automotive study popularized by the Poimandres / React Three Fiber community) |
| **License** | **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/ |
| **Portfolio Usage Rights** | Permitted for public portfolio demonstration and adaptation with attribution to **Karol Miklas** and non-affiliation trademark disclaimer. |
| **Format & Compression** | glTF 2.0 Binary (`.glb`) with `KHR_draco_mesh_compression` & `KHR_materials_clearcoat` |
| **Geometry Inspection** | **652,573 triangles**, **369,605 vertices**, **44 meshes**, **82 nodes** — full closed-coupe sculpted bodywork, multi-spoke forged rims with brake calipers, oval xenon projector headlights with crystal glass lenses, horizontal LED DRL bars, rear decklid cooling slats, full-width rear taillight bar, quad chrome exhausts, full cabin interior, badging, and underbody. |
| **Embedded PBR Textures** | **8 embedded PBR maps**: `rubber_normal` (`491 KB` — authentic tire tread & Michelin sidewall geometry), `rubber_metallicRoughness` (`245 KB`), `tex_shiny_baseColor` (`507 KB`) + `tex_shiny_emissive` (`70 KB` — headlight/taillight optics & trim), `logo_baseColor` (`196 KB`), `paint_metallicRoughness` (`160 KB`), `license_baseColor` (`152 KB`) + `license_normal` (`45 KB`). |
| **PBR Recalibration** | Upgraded in `ApexVehicle.tsx` with APEX Liquid Chrome Argento Titanium multi-coat clearcoat (`metalness: 0.91`, `clearcoat: 1.0`, `clearcoatRoughness: 0.024`), smoked architectural cabin glass, crystal optical headlight lenses, and stripped embedded Blender `Hemi` lights + floor `Plane` for pure obsidian studio reflections. |
| **Browser Readiness** | Excellent (`3.55 MB` Draco-compressed, decoded locally via `public/draco/`). |
| **Trademark Notice** | Displayed strictly as an illustrative automotive visualization study for a non-commercial design/engineering portfolio. No affiliation with or endorsement by Dr. Ing. h.c. F. Porsche AG is implied. |

---

## 2. Studio Lighting & Environment Assets

| Field | Details |
| --- | --- |
| **Primary Reflection Rig** | Custom procedural **Obsidian Studio PMREM `<Environment>`** with sculpted `<Lightformer>` softbox blades and architectural ceiling coffers — zero white-floor washout. |
| **Reference Studio HDRI** | `Studio Small 09` (`public/hdri/studio_small_09_1k.hdr`, `1.5 MB`) — Poly Haven (https://polyhaven.com/a/studio_small_09), **CC0 1.0 Public Domain**. |

---

## 3. Draco Geometry Decoder (Self-Hosted)

| Field | Details |
| --- | --- |
| **Asset Name** | Google Draco glTF Decoder (`draco_decoder.wasm`, `draco_wasm_wrapper.js`, `draco_decoder.js`) |
| **Local Path** | `public/draco/` (copied from `three/examples/jsm/libs/draco/gltf/`) |
| **License** | **Apache License 2.0** (Google Draco) / **MIT** (Three.js distribution) |
| **Purpose** | Deterministic, zero-CDN-failure client-side decoding of `porsche-911.glb`. |

---

## 4. Engine-Captured Photorealistic Fallback Stills

| Asset | Local Path | Usage |
| --- | --- | --- |
| Concept A Studio Still | `public/fallbacks/emergence.png` | WebGL-unavailable fallback & Mobile Cinematic Lite mode |
| Concept B Liquid Chrome Still | `public/fallbacks/liquid-genesis.png` | WebGL-unavailable fallback & Mobile Cinematic Lite mode |
| Concept C Chrome Chamber Still | `public/fallbacks/chrome-chamber.png` | WebGL-unavailable fallback & Mobile Cinematic Lite mode |

---

## 5. Evaluated Alternatives & Asset Upgrade Log

1. **Upgraded from `ferrari.glb` (`358k` tris, 0 embedded textures, open-top Spider) → `porsche-911.glb` (`652,573` tris, 8 embedded PBR/normal textures, closed coupe):** Nearly 2× geometric density, true closed-roof automotive reflections, normal-mapped tire treads/sidewalls, textured multi-element headlight/taillight optics, and far higher close-up realism.
2. **Evaluated Lamborghini Aventador (`216k` tris, `13.04 MB` uncompressed):** Good detail atlas, but 3× fewer triangles and nearly 4× larger network payload than the Draco-compressed Porsche 911.
3. **Commercial CAD Models / Blender Cycles:** Paid commercial models were not purchased; Blender is not installed locally (`blender not found`).
