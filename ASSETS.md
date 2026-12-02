# APEX — Experience Lab: Visual Assets & Licensing Registry

This document catalogs every visual asset evaluated and integrated into **APEX — BEYOND THE SURFACE (Phase 01 — Experience Lab)**, including technical verification, licensing terms for public portfolio display, and documented constraints.

---

## 1. Primary Hero Vehicle Asset (Used Across Concepts A, B, and C)

| Field | Details |
| --- | --- |
| **Asset Name** | Porsche 911 Turbo S (992) Coupe (`porsche-911-turbo-s.glb`) |
| **Local Path** | `public/models/porsche-911-turbo-s.glb` (`5.1 MB` Draco-compressed from `22.78 MB` raw glTF) |
| **Original Author** | **3D Cars Studio** (`https://sketchfab.com/3DC_STUDIO`) — `https://sketchfab.com/3d-models/porsche-911-turbo-s-081cf9a708bb4b8b8f14d55b56ffdfe9` |
| **License** | **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/ |
| **Portfolio Usage Rights** | Permitted for public portfolio demonstration and adaptation with attribution to **3D Cars Studio** and non-affiliation trademark disclaimer. |
| **Format & Compression** | glTF 2.0 Binary (`.glb`) packed with `@gltf-transform/cli` (`KHR_draco_mesh_compression`, Edgebreaker) |
| **Geometry Inspection** | **423,947 triangles**, **79 meshes**, **38 dedicated material slots** — authentic widebody Porsche 911 Turbo S coupe, active rear wing, wide rear intercooler air intakes, 4-point PDLS Matrix LED headlights, full-width 3D crimson rear lightbar, diamond-cut center-lock 20"/21" alloy wheels, PCCB brake rotors & calipers, quad Turbo exhausts, windshield frit dots, and full perforated-leather + carbon-fiber interior. |
| **Embedded PBR Textures** | **47 embedded PBR maps** preserved intact: `hedlights_grid_normal`, `headlights_pattern_normal`, `LOGO1_normal`, `leather_perforated_normal/specular/metallicRoughness`, `leather_seam_normal`, `belts_normal`, `interior_grid_normal`, `upholstery_normal`, brake discs, tires, reflectors, and glazing details. |
| **Photorealistic Lookdev Calibration** | Calibrated in `ApexVehicle.tsx` with Porsche **GT Silver Metallic / Liquid Chrome** multi-coat lacquer (`metalness: 0.76`, `roughness: 0.175`, `clearcoat: 1.0`, `clearcoatRoughness: 0.022` + procedural metallic flake micro-normal map), Blender 4 **`THREE.AgXToneMapping`**, feathered studio silk diffusion scrims, and micro-textured obsidian resin / board-formed concrete studio surfaces. |
| **Browser Readiness** | Excellent (`5.1 MB` single Draco `.glb`, decoded locally via `public/draco/`). |
| **Trademark Notice** | Displayed strictly as an illustrative automotive visualization study for a non-commercial design/engineering portfolio. No affiliation with or endorsement by Dr. Ing. h.c. F. Porsche AG is implied. |

---

## 2. Procedural Studio Textures & Lighting

| Asset | Source | Role |
| --- | --- | --- |
| **Photographic Silk Softbox Scrim** | `src/core/studioTextures.ts` (procedural) | Feathered cosine-gradient overhead & flank diffusion panels eliminating harsh binary CG stripes. |
| **Troweled Obsidian Studio Resin Floor** | `src/core/studioTextures.ts` (procedural) | FBM micro-roughness scattering map for realistic studio flooring reflections. |
| **Board-Formed Dark Concrete** | `src/core/studioTextures.ts` (procedural) | Architectural concrete albedo & roughness maps for Concept C (*The Chrome Chamber*). |
| **Metallic Flake Micro-Normal** | `src/core/studioTextures.ts` (procedural) | Subtle sub-clearcoat metallic flake sparkle on Porsche GT Silver bodywork. |
| **Studio Small 09 (Reference HDRI)** | Poly Haven (`public/hdri/studio_small_09_1k.hdr`, **CC0 1.0**) | Retained as verified CC0 studio reference asset. |
| **Liquid Chrome Transition Ribbon** | `src/concepts/cinematic/LiquidChromeBlade.tsx` (procedural GLSL) | Sculpted aerodynamic metallic ribbon with analytical finite-difference normals bridging Act 03 → Act 04. |
| **Optional Ambient Soundscape** | `src/concepts/cinematic/soundscape.ts` (procedural Web Audio API) | Zero-dependency royalty-free low-frequency architectural room tone, scroll-velocity air shimmer, and damped titanium act chimes (OFF by default). |
| **Clearcoat Orange-Peel Micro-Normal** | `src/core/studioTextures.ts` (procedural) | Ultra-subtle factory Stuttgart clearcoat surface micro-waviness (`clearcoatNormalMap`) breaking sterile CGI mirror highlights. |

---

## 2B. Phase 02.2 — Photorealism Lab Real-World 2K CC0 HDRIs (On-Demand)

All four photographic 360° HDRIs are sourced from **Poly Haven** under **CC0 1.0 Public Domain** (free for commercial and portfolio use with zero attribution restrictions) and loaded strictly on-demand with deterministic GPU `dispose()` on environment switch:

| Environment | Asset Name | Local Path & Size | Dynamic Range | Author & Source | License |
| --- | --- | --- | --- | --- | --- |
| **A — Architectural Luxury** | Modern Buildings 2 (2K) | `public/hdri/modern_buildings_2_2k.hdr` (`6.2 MB`) | `27 EV` unclipped | Alexander Scholten — https://polyhaven.com/a/modern_buildings_2 | **CC0 1.0 Public Domain** |
| **B — Beyond the Horizon** | Camdeboo Road (2K) | `public/hdri/camdeboo_road_2k.hdr` (`5.9 MB`) | `22 EV` unclipped | Dario Barresi & Jarod Guest — https://polyhaven.com/a/camdeboo_road | **CC0 1.0 Public Domain** |
| **C — Editorial Studio** | Monochrome Studio 04 (2K) | `public/hdri/monochrome_studio_04_2k.hdr` (`6.0 MB`) | `12 EV` unclipped | Grzegorz Wronkowski — https://polyhaven.com/a/monochrome_studio_04 | **CC0 1.0 Public Domain** |
| **D — Blue Hour** | Neuer Zollhof (2K) | `public/hdri/neuer_zollhof_2k.hdr` (`5.6 MB`) | `16 EV` unclipped | Greg Zaal — https://polyhaven.com/a/neuer_zollhof | **CC0 1.0 Public Domain** |

---

## 3. Draco Geometry Decoder (Self-Hosted)

- **Location:** `public/draco/` (`draco_decoder.wasm`, `draco_wasm_wrapper.js`, `draco_decoder.js`)
- **License:** Apache 2.0 (Google Draco) / MIT (Three.js)

---

## 4. Asset Evolution Log

1. `ferrari.glb` (`358k` tris, 0 embedded textures, open Spider) → replaced for lacking closed coupe form and surface micro-textures.
2. `porsche-911.glb` (`652k` tris, 8 textures, 991 Carrera 4S) → upgraded per user request directly to an authentic **Porsche 911 Turbo S (992)** (`424k` tris, **47 full PBR normal/specular/roughness textures**, active rear wing, side Turbo intercooler intakes, 4-point Matrix LED headlights, perforated leather + carbon interior, CC BY 4.0).
