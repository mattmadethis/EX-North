# EX:North
An independent browser-based North Devon exploration adventure with adaptive music, regional bus travel and a college hub. [Play EX:North](https://mattmadethis.github.io/EX-North/). Current build: 2.8.3a. See SPEC.md for the development plan.

## Current game
The geographic build uses OS Terrain 50 and OpenStreetMap data, a 30-minute day/night cycle, 24 transport points, animated bus journeys with a journey clock, and collectible discoveries. Press E at a bus stop to choose a service. Mission progression is under development. The following stage notes preserve the original prototype history.

## Run locally
Clone the repository, then run `python3 -m http.server 8000` from its root. Open http://localhost:8000 in a desktop browser. No npm installation or build step is required: the source is the static production site. For GitHub Pages, choose Settings → Pages → Deploy from a branch → main / root.

## Controls
Start to unlock audio. WASD moves, mouse looks (pointer lock), arrow keys provide keyboard-only looking, E collects the crystal within reach. Esc pauses; Reset world restores spawn and crystal. Volume and sensitivity are in the menu. Use the live mini-map; follow the winding amber paths: north forest, east cavern, south mountain, west ruins. E collects crystals and sounds nearby resonators. The hub button preserves collected crystals. Audio debug shows active target slots and last event.

## Architecture
world.js holds deterministic geometry, collision and zone state; renderer.js batches original block meshes into WebGL buffers; audio.js creates five original looping synthesized cues, ambient beds, three-second zone transitions and event sounds; main.js handles input, UI and semantic events. No external dependencies or network runtime assets. This is a deliberate dependency-free vertical slice instead of the preferred Three.js/Vite stack; revisit renderer choice before WebXR.

## Acceptance checks (manual, pending)
Run npm test for world logic. Open via local server; visit all four zones, confirm music changes and rapid re-entry is smooth; collect four crystals (each only once), verify completion cue, pause/resume, return to hub and reset. Test separate audio bus controls. Browser and audible tests pending. Stage 3–6 not implemented. Stage 2.3 expands the world to 240 × 240 units, with winding paths, dense forest, cavern carved into a stepped mountain, raised snowy ridge, extensive ruins, zone-specific fog/colour and no physical destination signs. Atmospheric lighting is shader tint rather than physical lights; ambience remains synthesized placeholder material. Manual playtesting pending.

## Assets
All geometry, palette and synthesized demo audio are original procedural assets; no Minecraft assets or third-party libraries are included.

## Village and time of day
Enter cottages through open doors. The day/night cycle lasts six minutes of active play; pause freezes time. Choose always day/night from the pause menu. Cave darkness is triggered by actual overhead cave geometry, not the eastern biome. Existing audio zones are unchanged; village uses the hub cue. No NPCs or enemies yet.

## Stage 2.4 — North Devon
Stylised hand-authored 512 × 512 regional geography, not a surveyed map. Barnstaple spawn; simplified Taw and Torridge, coast, road network, beaches and Exmoor. Bridge crossings are procedural road-over-water surfaces. Existing four audio slots and day/night retained; detailed landmarks and accurate town streets are future work. Water is currently impassable except crossings. Browser verification pending.

## Stage 2.4.1
2048 × 2048 world; hand-authored coastline and corrected Taw/Torridge topology from reference screenshot. Bideford and Appledore both west of Torridge. Additional villages and roads. Terrain chunks generated on demand and GPU buffers released outside the active area; M opens larger map. Browser and hardware performance not yet verified.

## Stage 2.4.2
Reference-inspired coastal and inland relief, Braunton Burrows dune region, four simplified landmark crossings, terrain-aware cottage plots and foundations. Relief is procedural rather than surveyed elevation. Bridge models are simplified, not architectural replicas. Live visual checks pending.

## Stage 2.4.3 — 8192 world
8192 × 8192 game units, fixed 2048 reference coordinate transform (not yet a real geographic CRS), 128-unit chunks, 4-unit near terrain and 16-unit far terrain. G toggles a 16 × 16 development grid; M opens map; Shift boosts travel speed. Horizontal geography scaled independently of buildings and player. True survey coastline/elevation import, seam refinement, graphics benchmarks and VR remain future work.

## Stage 2.4.4 — surveyed geography framework
British National Grid EPSG:27700, E 220000–280000, N 110000–170000 (60 km square). OS Terrain 50 file format: 1200×1200 little-endian signed 16-bit decimetres, north-first, -32768 means missing. Place north-devon-terrain50.bin in repository root, then open terrain-preview.html. The existing stylised playable geography remains unchanged until real coastline and roads can be aligned to the new CRS. Contains OS data © Crown copyright and database right 2026; https://www.ordnancesurvey.co.uk/opendata/licence.

## Stage 2.5 — College hub
Representative campus with accessible hall, mission terminal, studio marker and external exhibition portal. Surveyed elevation remains in independent terrain preview until the representative map can be aligned; no direct elevation substitution. Four existing crystals act as first expedition objectives; actual sample collection and studio editor are future features.

## Stage 2.5.1 — Geographic world preview
Open geographic.html. Load north-devon-geography.json from the local picker or place it in the repository root. Uses OS Terrain 50 and Devon OSM extract in a common British National Grid region. Elevation is vertically exaggerated 1.35×. Road/shoreline vectors and rasterized OSM land use are simplified. Water collision approximates water from DEM elevations and OSM water polygons; missing DEM cells are non-walkable. Bridge crossing geometry is preliminary, cave is not recreated, woodland is decorative. The original world remains available. © OpenStreetMap contributors, ODbL; contains OS data © Crown copyright and database right 2026. Browser testing pending.

## Stage 2.5.2 — Smooth roads
Roads use clipped polygon ribbons with rounded joins and contrasting shoulders, following the imported OSM centerlines. The immediate verges use continuous triangular terrain and matching walking height; surrounding terrain retains voxel blocks. No changes to source geography or bridge logic. Browser visual testing pending.

## Stage 2.5.3 — A-road engineering pass
Filters the original ordered 1276-line Devon extract to 488 lines matched to A-number OSM refs (A39, A361, A377, A386, A388, A399, A3123, A3124, A3125). No new upload required. Road decks use longitudinal centreline elevation with level cross-sections; verges blend into terrain. Sharp intersections, bridge transitions and coarse terrain clipping require visual testing. Minor-road access to settlements is temporarily absent.

## Stage 2.5.4
Join connected A-road segments where there is no junction; round bends using bounded quadratic curves; preserve junction endpoints. Road width reduced from 8.4 to 5.6 world units including shoulders. Same source JSON and flat cross-section profile retained.

## Stage 2.5.5
Revert centreline rounding to preserve original OSM vertices. Replace overlapping discs and shoulder polygons with single mitered strips and shared cross-sections; clip triangles at chunk edges. Narrow width retained. Junctions between separate OSM ways and missing non-A-road connectors still require real-world visual inspection.

## Stage 2.5.8 — Vector road union
Original geography JSON is hosted at repository root and loaded automatically. A-road centerlines retain shared junction vertices, round unshared corners conservatively, and add short directional gap connectors (up to 8 world units). Each chunk constructs buffered polygons, merges their coverage using a planar edge sweep, and triangulates the union into one tarmac layer. Road meshes are independent of terrain LOD; road-adjacent coarse terrain is subdivided. Elevations use the nearest centreline profile; complex intersections and bridges remain approximate. Actual source geometry and synthetic junction tests were performed; visual browser verification pending.

## Stage 2.5.10
The college-side junction is a game-scale four-arm roundabout centered at (723,995), radius 9 world units. It replaces selected local road vectors, retains outer approach anchors and is inserted after automatic gap repair. Flat junction elevation blends back to surveyed road heights. This is an interpretation of the local junction, not a surveyed roundabout. Browser inspection pending.

## Stage 2.5.11
Road-free exploration trial. Water uses a common horizontal datum (including inland water; not hydrological simulation). Road-derived crossings disabled; independent landmark bridges are not implemented in this geographic build. Number keys 1–5 teleport to nearby dry walkable settlement cells without resetting collectibles. Existing return-to-college menu retained.
