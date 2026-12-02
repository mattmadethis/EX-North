# Changelog

## Stage 2.4.3 — 8192 expansion
- Larger world, reference coordinate conversion, local terrain detail and development grid.
- Fast travel movement with Shift; houses and landmarks retain human scale.
- Browser performance testing pending.

## Stage 2.4.2 — Topography and bridges
- Rolling hills, coastal ridges, Exmoor uplands and low estuaries.
- Braunton Burrows dunes; four named river crossings.
- Slope-tested cottage plots and grounded foundations.

## 0.2.4.1 — Expanded North Devon
- 2048 × 2048 landscape with corrected estuaries and additional settlements.
- On-demand chunk meshes and expanded map overlay.
- Route clearance checked programmatically; browser testing pending.

## 0.2.4 — North Devon foundation
- Compressed regional coastline, estuaries, road routes, towns, moorland and new mini-map.
- Retained four audio zones, collectibles, day/night, desktop controls.
- Simplified geographic interpretation; detailed buildings and landmarks deferred.

## 0.2.3 — Village and day/night
- Walk-in furnished cottages and mini-map footprints.
- Six-minute day/night cycle, clock and day/night overrides.
- Cave lighting triggered by overhead rock, with normally lit foothills.
- NPCs and enemies deferred.

## 0.2.2 — Exploration and cave redesign
- Expanded to 240 × 240 units; destinations around 100 units from spawn.
- Carved irregular tunnel and chamber into continuous stepped rock massif.
- Removed hub signs; retained paths and live map.
- Route clearance checked programmatically; browser playtest pending.

## 0.2.1 — World design and exploration
- Larger landscape, winding routes, distinct landmarks and zone atmospheres.
- Live mini-map with heading and crystal progress; labelled hub signs.
- Smooth camera elevation over stepped mountain terrain.
- Audio engine unchanged. Browser verification pending.

## 0.2.0 — Stage 2
- Four linked zones, four crystals, resonators and a completion cue.
- Crossfading demo music and ambience, footsteps, bus controls and audio debug.
- Mountain elevation, roofed cavern, ruins and compass.
- Manual browser/audio verification pending.

## 0.1.0 — Stage 1
- Initial hub and forest, desktop navigation, collision, crystal and generated audio.
- Static deployment; manual browser acceptance testing pending.

## Stage 2.5
- College start, hall, mission terminal and exhibition portal.
- Surveyed terrain preview link; preserve uploaded binary.

## Stage 2.5.1
- Separate surveyed geography world with actual OSM town and college coordinates, major roads, coastline overlay and land-use soundtrack classification.
- JSON file picker supports local testing without another upload. Original world preserved.

## Stage 2.5.2
- Continuous vector road ribbons and rounded joins; smooth local terrain gradients and matching walking surface.
- Preserve voxel terrain away from roads and the existing geographic data.

## Stage 2.5.3
- A-number roads only; longitudinal grade, flat cross-section, terrain blending.

## Stage 2.5.4
- Narrower A-roads and rounded centreline curves across connected road segments.

## Stage 2.5.5
- Remove circular joins and overlapping shoulder layers; continuous shared-vertex road strips.
- Restore original OSM centreline points and junction anchors.

## Stage 2.5.6
- North-facing college entrance, north-side spawn facing the doorway, mirrored interior markers.
- Versioned geographic module URLs and visible in-game build number to prevent stale road mesh code.

## Stage 2.5.8
- Publish original geography JSON for automatic loading.
- True unioned vector road coverage, single tarmac layer, conservative gap connectors and junction-preserving curves.
- Finer terrain under roads at distant LOD and cached road elevation profiles.

## Stage 2.5.9
- Repair verified A-road gap between Barnstaple and Chivenor at (364,704) to (373,707).
- Restore three local junction links; increase directional gap tolerance to 12 world units.

## Stage 2.5.10
- Handcrafted four-arm roundabout at the college-side road cluster, circular island and flattened junction grade. Existing outer road anchors retained.

## Stage 2.5.11
- Disable geographic roads, road earthworks and roundabout map marker; retain source code/data.
- Flat water triangles at shared level, finer mixed shoreline cells.
- Temporary 1–5 fast travel to Ilfracombe, Bideford, Combe Martin, Lynmouth, Croyde.

## Stage 2.5.12
- Solid terrain columns down to common base eliminate floating block gaps.
- Walking climbs 0.5-unit rises; Space jump clears 1-unit rises; larger steps require detours. Gravity and landing, no fall damage yet.

## Stage 2.6.0
- Stylised Taw Bridge and Long Bridge with walkable decks, ramps, parapets, piers and historic arch detailing. Map crossing lines and location names. Approximate alignment; terrain/water fit requires playtesting.

## Stage 2.6.1
- Grid-aligned east–west bridge crossings; simplified solid masonry block arches and concrete piers, terrain clearance and wider decks. Long Bridge reduced to four representative arches at game scale.

## Stage 2.6.2
- Restore diagonal bridge alignments, extended to dry banks, solid rotated masonry geometry and blended approaches.
- Shared exploration fog on both maps; 320-unit reveal radius, fast travel reveals destination only, reset clears exploration.

## Stage 2.6.3
- Extend Long Bridge along its diagonal by 24 units at each end to reach beyond wet terrain cells found in the bank corridor audit.

## Stage 2.6.4
- Reduce Taw Bridge to 56 units and Long Bridge to 22 units; relocate Long Bridge to approximate heritage grid reference SS55773293. Local authored water/bank corridors fit the crossings rather than lengthening decks. Simplified waterfront, not a surveyed river model.

## Stage 2.6.5
- Remove bridge-adjacent terrain cuts and redundant internal deck/rail caps; offset deck slightly above landing.
- Procedural masonry mortar, concrete and walkway variation; per-face normals and time-dependent directional sunlight. No cast shadows yet.

## Stage 2.6.6
- Visible sun, time-dependent local directional shadow map with filtered edges, animated water highlights and approximate sky reflection.
- Optional shadow framebuffer fallback. Browser GPU/shader validation pending.

## Stage 2.6.7
- Roll back 2.6.6 renderer changes after blank green screen report; restore 2.6.5 materials and directional lighting. Version all entry modules to bypass stale cache.

## Stage 2.6.8
- Visible sun using existing shader, vertex format and depth-tested draw path; no extra shader program or shadow framebuffer. Other rendering unchanged. Live browser verification pending.

## Stage 2.6.9
- Water-only shader material with animated normal ripples, sky tint at grazing angles and sun glints. Flat geometry and collisions unchanged. Existing shader and render pass retained; no shadows added.

## Stage 2.7.0
- Baked ambient contact shading near bridge footprints, college and tree bases, using existing RGB vertex attributes. No extra shader or render pass; flat water and animated water material retained. Approximate static shading, not cast shadows.

## Stage 2.7.1
- Camera-centred atmospheric sky using existing shader and vertex layout: horizon gradient, twilight warmth, gentle procedural moving clouds and sun glow. Depth writes disabled for sky only; terrain and navigation unchanged. Browser verification pending.

## Stage 2.8.0
- Barnstaple bus station landmark and interactive preview departure board, selected services based on supplied Devon bus network map. Test shortcut in pause menu. No boarding yet.
- Slow full day/night cycle from 6 to 30 minutes of active gameplay.

## Stage 2.8.1
- Functional bus boarding, arrival points and return/onward services at dry settlement stops. Mission and exploration state retained. Unmapped stops disabled; journey animation deferred.

## Stage 2.8.2
- Eight-second animated bus transition, original synthesized transport music/engine ambience, departure and arrival cues, optional skip.
- Advance cycle clock by estimated route time based on mapped stops, distance and simplified average speed; fixed day/night modes unchanged. Reveal arrival only, retain mission progress.

## Stage 2.8.3a
- Wall-mounted departures, yellow single-decker, station and college signs with stylised leaf emblem; direct arrivals into gameplay and clearer service labels.

## EX34 identity (2.8.3a)
- Renamed the game EX34; redesigned launch/pause interface, HUD, bus journey branding, browser title and documentation. Gameplay and version numbering unchanged.

## Stage 2.8.3b — NDC headquarters
- Expanded campus facade, windows, canopy, stepped roof, reception counter, reports terminal, noticeboard, benches, planters and lamps. Spawn/reset/return face north into the landscape. No new mission logic yet.
