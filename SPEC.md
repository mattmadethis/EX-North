# Voxel Worlds — Interactive Soundtrack Lab

Master development specification | v0.1 | Year 1, Project 2 — Music Production in Context

## 1. Master prompt and purpose

Act as a senior web game developer and interactive audio engineer. Build an original, Minecraft-inspired voxel exploration game for FE music students, not a recreation of Minecraft. The main product is an accessible composition, sound-design and auditioning environment. Students must be able to replace the soundtrack without writing code or publishing their own website. Follow the staged implementation plan below; deliver a working, tested increment at each stage rather than attempting every feature in one pass. Preserve working features on subsequent changes.

Context: a six-week music production project alongside live performance and specialist study. Learners use Logic Pro to compose music, record or design sounds, implement their assets, test them in context and capture evidence for their portfolio. Staff maintain the shared game. Desktop is the primary authoring platform; Quest 2/3 VR is a playback and exploration target.

## 2. Scope and success measures

Must have: a coherent original block-based landscape, four contrasting sound zones, safe navigation, a small exploration objective, an audio engine with zone transitions and event-triggered effects, a desktop soundtrack editor, portable student project import/export, demo assets, reset controls and desktop/VR playback. A learner should be able to import their first loop and hear it in context within five minutes without staff intervention.

Should have: day/night toggle, optional spatial ambience emitters, simple collectibles and a finished-state cue, a guided audition route and a debug display for sound events. Could have: limited block placement/removal, synchronised adaptive stems, multiple world seeds, weather and a screenshot mode. Do not build multiplayer, accounts, survival combat, complex crafting, infinite terrain, external asset marketplaces or a backend in the initial release.

## 3. World and visual identity

Create a compact, hand-designed or deterministically generated world, approximately 128 × 128 blocks as a starting target. Original low-poly voxel art; use a muted but readable palette, block textures made in-house, stylised trees, rocks, water, clouds and architectural fragments. Avoid Minecraft branding, proprietary textures, characters and sound effects. Make the landscape memorable and atmospheric rather than a technical demo. Use landmarks, clear paths, gentle slopes/steps and sightlines to orient players.

Four contiguous zones: forest (warm, sheltered, natural), cave (dark but navigable, enclosed and resonant), mountain (open, windy, elevated, spacious) and ruins (mysterious, architectural, ancient). Give each a recognisable visual palette and a clear trigger volume. Include a central hub with signposts, quick travel to each zone and a spawn point. Provide a 3–5 minute guided route covering all zones; free exploration remains possible. Avoid inaccessible jumps or hidden required objectives.

Gameplay: discover one artifact in each zone, with a distinct pickup sound and visible progress indicator. Return to the hub or collect all four to trigger a completion sting. An interactable object in each zone can play a spatial sound. No time pressure or failure state. Reset restores the avatar, collectibles and world state without deleting the loaded soundtrack.

## 4. Controls, desktop and VR

Desktop: WASD/arrows to move, mouse to look (pointer lock with clear opt-in), space to jump if needed, E to interact, Esc to unlock and pause. Provide an alternative click-to-travel or keyboard-only zone audition mode. Show controls before play; allow sensitivity and master volume changes. Pause when focus is lost, and provide a reset/return-to-hub action. Prevent falling through geometry and respawn safely if outside bounds.

VR: use immersive WebXR where supported over HTTPS. Support controller ray interaction, teleport to safe surfaces and snap turning by default; optional slow smooth movement, adjustable comfort settings and seated/standing use. Do not force camera movement or rotation; avoid camera bob in VR. Use comfortable scale, readable world-space controls and an explicit exit. Keep the desktop UI outside the immersive session; provide in-world access to start, reset, zone travel, mute and exit. On unsupported devices, show a helpful message and continue in desktop mode. Verify physical headset behaviour rather than claiming support from a desktop emulator.

## 5. Soundtrack contract

Use stable semantic slot IDs; displayed names may change but IDs must remain backward compatible. Core music slots: music.forest, music.cave, music.mountain, music.ruins. Core event slots: sfx.footstep, sfx.interact, sfx.collect, music.complete. Optional slots: ambience.forest, ambience.cave, ambience.mountain, ambience.ruins, sfx.water, sfx.footstep.stone, sfx.footstep.grass and music.hub. Optional assets should never prevent playback. If no student file is loaded, use clearly labelled original or appropriately licensed demo audio; provide a silent mode.

Minimum suggested learner output: four contrasting musical loops (20–60 seconds each), three short original sound effects and one completion cue. Optional ambient beds or adaptive stems stretch stronger learners. This is a proposed brief, not a fixed assessment requirement. Audio format: stereo PCM WAV, 44.1 or 48 kHz, 16/24 bit preferred for accurate loops; MP3 accepted for previews or noncritical cues. Mono is appropriate for point-source sound effects. Recommend exact loop boundaries, no unwanted silence, sensible peak headroom and consistent perceived levels; do not impose one artistic loudness target.

Audio engine: use one Web Audio context, unlocked by explicit Start/Play gesture. Decode assets once, manage music/ambience/effects on separate gain buses and master gain, and use short gain ramps to avoid clicks. Crossfade zone music over a configurable 2–5 seconds (default 3), with hysteresis/debounce near boundaries; prevent duplicate looping voices, cancel or supersede stale transitions and handle rapid re-entry. Use independent crossfades rather than pretending unrelated loops are beat-synchronised. Ambience may crossfade separately. Play interaction and collectible cues once per event, footsteps only when grounded and moving, with a rate limit. Use positional panners for world emitters and non-spatial stereo for music; update listener position/orientation from active camera, including XR. Provide master, music, ambience and SFX controls, mute, test tone/demo and a conservative output ceiling. Stop or suspend audio on pause/exit; avoid overlapping music after resume.

Advanced mode only after MVP: per-zone base loop plus optional synchronised stem(s) sharing BPM, bar length, sample-aligned start and duration; schedule against audio clock, ramp gain at bar boundaries and validate matching duration. Day/night, proximity to a landmark or objective progress can activate layers. Do not time-stretch arbitrary learner tracks. If stems are incompatible, explain the issue and retain simple zone playback.

## 6. Desktop soundtrack editor

Opening menu: Explore Demo, Create Soundtrack, Open Soundtrack, Controls. Editor contains one row per slot with friendly label, description of when it plays, file picker/drop target, filename, format, duration, preview/stop, replace/remove, gain, loop indicator and validation state. Separate required and optional assets. Include solo/mute and master/bus meters if practical; do not autoplay every imported sound. Allow instant preview of a zone and its transition without navigating, then launch Play with My Soundtrack. Provide a debug panel showing current zone, active slots and latest event. Keep controls clear for novices, usable by keyboard and readable on a college laptop.

Validate real decoding rather than relying only on extensions. Proposed limits: 30 MB per audio file, 120 MB total uncompressed project; display budget and clear errors for unsupported, corrupt, empty, oversized or missing assets. Limit decoded memory, stop unused buffers and release object URLs. A failed import must not overwrite a working asset. Offer a Reset Demo action with confirmation and do not erase work when switching modes.

## 7. Student project persistence and submission

No login, database, cloud upload or personal data collection. Load files locally via browser file APIs. Provide a single portable .zip soundtrack package containing manifest.json and audio/ files, not browser-specific blob URLs. Use a pinned locally bundled ZIP library if needed. Manifest version 1 contains schemaVersion, projectTitle, optional alias, worldVersion, slots mapping stable IDs to relative audio paths, gain values, loop settings and optional transition settings. Do not require learner names. Export only project assets and settings; do not duplicate the game engine. Import validates schema, types, limits and paths; reject traversal, unexpected executable files, malformed archives and excessive expanded sizes; no network fetching from manifests. Missing optional assets fall back gracefully. Unknown slots produce a warning. Preserve prior project until import succeeds.

Use IndexedDB for optional local autosave of audio blobs and settings, with clear status, recovery and delete-local-data controls. Browser storage may be unavailable, especially on managed/shared devices; never rely on it as the only copy. Explicit export is the authoritative save. Test ZIP round-trip in a fresh browser profile. On Quest, investigate local file-picker/ZIP compatibility early; the guaranteed fallback is desktop authoring and desktop audition, with staff-prepared, permission-cleared static demo packs for headset playback if direct import fails. Do not publicly deploy student audio without permission.

Student submission: portable soundtrack ZIP, Logic project or agreed exports, short desktop screen recording showing at least two zone transitions and event cues, cue sheet and evaluation. Browser screen capture can remain an OS-level workflow; do not build video recording into the MVP. Include a small cue sheet template in README or downloadable text. Staff can open each ZIP in the same game without recoding or redeploying.

## 8. Architecture and deployment

Prefer static TypeScript or JavaScript with Vite, Three.js and Web Audio; alternatively use A-Frame if it clearly simplifies XR. Select one rendering framework and justify the choice. Verify compatible library versions against official documentation at build time; pin dependencies and commit lockfile. Use a separate GitHub repository, relative asset paths and a GitHub Pages-compatible build (HTTPS). No API keys, paid services, authentication, analytics or external runtime CDNs. Keep all dependencies and assets available from the same deployment. Ensure the game also runs on localhost using documented commands.

Separate modules: world generation/rendering, collision/navigation, desktop input, XR input, zone/event system, audio engine, soundtrack editor, package validation/storage and UI. Store world layout, zone volumes, sound-slot metadata and settings in data files rather than scattering them in code. Emit explicit events such as zone.enter, object.interact, artifact.collect and world.complete; audio engine subscribes instead of depending on renderer internals. Provide a single zone state source for desktop and VR. Include a developer debug toggle, README, asset licence inventory, tests and CHANGELOG. Suggested repo name: voxel-worlds (not yet created).

Performance: batch or instance voxel geometry, remove hidden faces where useful, use modest texture sizes, limited draw calls and lighting, no mandatory post-processing, and avoid per-frame allocations. Use simple collision geometry, fixed-step movement where appropriate and bounded world size. Target smooth stable desktop playback and the headset refresh rate where feasible (initial target 72 fps on Quest 2, not a verified guarantee). Provide low-quality mode and profile real hardware. Prioritise audio stability and comfort over visual complexity.

## 9. Staged build prompts and acceptance gates

Stage 1 — Playable vertical slice. Prompt: implement only the static app shell, hub, one forest area, basic desktop navigation, collision, one collectible and one looping demo cue. Establish module boundaries and README. Gate: launch from clean checkout, navigate safely, collect object once, reset, pause, hear sound after user gesture; production build succeeds. Commit a working milestone.

Stage 2 — Full world and audio behaviour. Prompt: extend the slice to four distinct connected zones, guided route, objectives, stable event/slot contract, crossfades, bus controls, demo ambience and one-shot effects. Gate: visit every zone and return, hear expected cue and no duplicate loops, cross boundaries rapidly without stale tracks, collect four artifacts and hear completion once; reset works.

Stage 3 — Student workflow. Prompt: add desktop editor, local file validation, audition, import/export ZIP, local autosave where supported, clean sample project and cue sheet. Gate: replace every core slot, test immediately, export, clear storage, re-import in fresh session and reproduce all settings/audio; corrupt or oversized archive is rejected without losing work; no upload or account required.

Stage 4 — Quest VR. Prompt: add immersive XR input, safe teleport/snap turn, spatial emitters, simple in-world controls and desktop fallback. Gate: actual Quest 2 and/or Quest 3 enters and exits XR safely, navigation and zone audio function, head rotation affects spatial emitters, no duplicated audio on exit/re-entry; verify package transfer path or document fallback. Test on college Wi-Fi/managed devices.

Stage 5 — Classroom polish. Prompt: improve navigation signage, accessibility, performance, responsive editor, error states, documentation, teacher demonstration and deployment. Gate: a novice imports a loop within five minutes; full student ZIP loads on a second machine; teacher can run demo without student data; desktop and headset smoke tests pass or limitations are recorded. Freeze a tagged classroom release before the teaching block.

Stage 6 — Optional extensions only if stable: day/night adaptive layers, limited block editing, alternative worlds, more emitters and improved environmental effects. Each extension must preserve previous package compatibility and pass regression tests. Do not add features simply because they are technically interesting.

## 10. Test matrix and delivery checklist

Desktop: test Chrome/Edge on a college machine, Safari/Chrome on macOS as available; fresh load, audio permission, input, focus loss, keyboard navigation, resizing, four zones, event cooldown, completion, reset, all slot operations, missing files, invalid formats, ZIP round-trip and private browsing/storage failure. Test relative paths on deployed site, no console errors, no unintended external requests. Automated tests should cover zone state, transition cancellation, manifest validation, path safety and package settings round-trip. Browser integration tests may use demo tones; subjective audio and XR require manual checks.

VR: physical headset, headset browser and college network; HTTPS, immersive entry, controller mapping, teleport, snap turn, comfort, zone cues, spatial direction, pause/exit/resume, acceptable performance and student soundtrack playback or documented fallback. Record browser/device versions and observed results. Never claim a test was run when it was not.

Deliverables: working repo and static deployment; source and dependency lockfile; teacher quick-start; learner audio export/import guide; slot/cue sheet; original/licensed demo pack; sample project ZIP; test log, known limitations and versioned release. Keep classroom instructions to one page where feasible.

## 11. How to use this specification with a coding assistant

Save this specification as SPEC.md in the repository. Start with: 'Read SPEC.md, inspect the repository and propose a concise implementation plan. Build Stage 1 only. Use the agreed architecture and acceptance gate. Run available tests and production build, fix failures, document limitations and report changed files. Do not implement later stages yet.' After manually testing, ask for the next stage by number. For fixes, describe expected behaviour, actual behaviour, reproduction steps, device/browser and console output; request a narrow patch and regression test. Keep a working commit before each change; do not rewrite the entire application to resolve one bug.

Before teaching, confirm actual student computers/browser restrictions, headset file access, deployment location and permission for public student audio. The world title, four zones, file budgets, software stack and learner audio quantities are proposed defaults; adjust after the vertical slice. No game has been built or headset tested by this document. Success is a reliable student composition workflow, not maximum Minecraft feature parity.