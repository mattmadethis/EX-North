# Voxel Worlds — Stage 1
An original browser-based voxel exploration prototype for music production in context. See SPEC.md for the full development plan.

## Run locally
Clone the repository, then run `python3 -m http.server 8000` from its root. Open http://localhost:8000 in a desktop browser. No npm installation or build step is required: the source is the static production site. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main / root.

## Controls
Start to unlock audio. WASD moves, mouse looks (pointer lock), arrow keys provide keyboard-only looking, E collects the crystal within reach. Esc pauses; Reset world restores spawn and crystal. Volume and sensitivity are in the menu. Follow the amber path north from the hub.

## Architecture
world.js holds deterministic geometry, collision and zone state; renderer.js batches original block meshes into WebGL buffers; audio.js creates an original looping synthesized cue; main.js handles input, UI and semantic events. No external dependencies or network runtime assets. This is a deliberate dependency-free vertical slice instead of the preferred Three.js/Vite stack; revisit renderer choice before WebXR.

## Acceptance checks (manual, pending)
Open via local server; start and hear the loop; walk into trunks and boundaries; follow path to crystal and press E twice (count remains 1); pause and resume (no duplicate music); reset (count 0 and spawn restored); test keyboard-only navigation and focus loss. Actual browser/audio/device testing has not yet been verified. Stage 2–6 not implemented.

## Assets
All geometry, palette and synthesized demo audio are original procedural assets; no Minecraft assets or third-party libraries are included.
