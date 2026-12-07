# EX:North agent instructions

## Project

- EX:North is a browser-based 3D North Devon exploration game and educational platform for music production and game soundtrack composition.
- Preserve the existing North Devon geographical layout, authored landmarks, retro voxel/low-poly aesthetic, and the separation between the classic authored build and the surveyed geographic build.
- The project is a dependency-free static site. There is no build step or runtime CDN dependency.

## Local development

- Work only in the local repository. Do not commit or push changes unless the user explicitly authorizes it.
- Start the site from the repository root with `python3 -m http.server 8000` and test in a desktop browser at `http://localhost:8000`.
- Run automated checks with `npm test` (`node --test`). Browser, WebGL, audio, performance, and headset behaviour require manual testing; never claim those checks were performed unless they were actually run.
- Keep generated or unrelated changes out of the patch. Inspect `git status` before and after edits.

## Architecture

- `world.js`, `movement.js`, `renderer.js`, `audio.js`, `main.js`, and `map.js` implement the classic authored world.
- `survey-world.js`, `survey-renderer.js`, `survey-main.js`, `survey-map.js`, `geography.js`, and `road-union.js` implement the surveyed geographic preview. `north-devon-geography.json` and `north-devon-terrain50.bin` are local data assets.
- HTML entry points include `index.html`, `classic.html`, `geographic.html`, `terrain-preview.html`, and survey/arcade routes. Preserve relative asset paths and cache-busting module query strings when changing deployed modules.
- Keep collision, terrain height, bridges, water, houses, cave roofs, zone state, and signage decisions in the relevant world/data modules rather than duplicating rules in rendering or UI code.
- Keep audio on the existing semantic zone/event model and separate music, ambience, effects, and master buses. Avoid duplicate voices, stale transitions, clicks, and audio changes unrelated to the requested feature.

## Change discipline and verification

- Make narrow changes and avoid rewriting unrelated game systems. Prioritize building collisions, terrain alignment, overlapping geometry, performance, and signage orientation when touching world content.
- Preserve existing coordinate transforms, route/bridge relationships, chunk LOD and cache eviction behaviour unless the task explicitly changes them.
- When adding or moving geometry, check walkability and grounding against terrain/water and look for overlap or z-fighting in the browser.
- When changing navigation or signs, verify approach direction, readable orientation, spawn/reset/return routes, and both map/world representations.
- Maintain version numbers and update `README.md`/`CHANGELOG.md` when publishing a release or explicitly requested milestone. Do not silently change release metadata for a local fix.
- Prefer existing conventions and browser-native APIs. Do not add dependencies without explicit need and documentation.
