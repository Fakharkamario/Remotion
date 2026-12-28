# Tasks

`[x]` implemented and checked here · `[~]` implemented, needs a device · `[ ]` not started

## Phase 1: foundation
- [x] Environment inspection, project, architecture
- [x] Walk, sprint, crouch, jump, vault, dodge, swim
- [x] Shoulder camera with collision and aim zoom
- [~] Touch controls: stick, look, buttons, custom position/size/opacity
- [~] Bluetooth controller input
- [x] Valley: 1024 m, terrain LOD, lake, river, waterfall, forest, day/night
- [x] Menu, pause, settings
- [x] Low/Medium/High/Ultra, recommendation, dynamic resolution, battery saver
- [~] Installable APK (built and signed; not yet launched on a phone)

## Look and motion (client list, 2026-12-28)
- [x] Instanced forest: 6 tree models, 8,719 trees, undergrowth, distance models
- [x] Scanned colour, roughness and normal maps; noise-mixed mud trail
- [x] Storm sky as light and backdrop
- [x] Wet surfaces, puddles, ripples, rain, foot splashes
- [x] Depth mist with drifting noise
- [x] Film grade
- [x] Follow camera with collision, lag, shake, swing blur
- [x] Planted-foot walk and run
- [~] All of it at a playable frame rate on a phone (never measured)

## Phase 2: the hunt (client direction, 2026-12-28: no guns; bow, spear, gliding, machines, snow)
- [x] Bow with five arrows (hunter, frost, ember, volt, breaker), draw, drop, weak points
- [x] Spear chain, finishing blow on stunned machines, plunge strike, bombs, medkits, focus slow motion
- [x] Slide, energy wing with one burst per flight, glide, knock-down
- [x] Machines: Ravager (boss), Stalker (pack); armour that tears off, bursting canisters, frost/burn/shock
- [x] Eight hunts with waves, results, death and respawn, levels, records, three difficulties
- [x] Whitefall Summit snow map
- [x] Reticle, hit marks, damage numbers, boss bar, minimap, arrow wheel; synthesised sound
- [~] Touch buttons for all of it (laid out and checked in software, never held in a hand)
- [ ] More machine kinds; scan highlight; loot and crafting; first-person aim, gyroscope, aim assist
- Superseded by the client: guns, ammunition, attachments, human soldiers with firearms

## Phase 3: friends against friends on local Wi-Fi (client direction, 2026-12-28: no machines here)
- [x] Host, join, room discovery, typed address, lobby; map, score and time chosen by the host; 2 to 8 hunters
- [x] Host decides all hits; prediction, interpolation, allowance for delay, reconnection, notice when the host leaves
- [x] Free-for-all duel: headshots, frost/ember/volt/breaker effects, spear, plunge, bombs, respawn far away, winner screen
- [x] Cloak and scan powers; no names or map dots for hidden rivals; supply caches to find
- [x] Checked with three separate programs, one on a simulated bad link
- [~] Android network permissions set; never tried between real phones or on a real hotspot
- [ ] Teams, bots to fill a room, host migration, battle royale
- The code can still run machine hunts for a group, but nothing in the menus offers it, as the client asked

## Phase 4: open world
- [x] ~1 km² map with waterfall, outpost, city, research site, temple
- [ ] Streaming, caves, bunkers, wrecks
- [x] Changing weather: clear, cloudy, storm
- [ ] Camps, loot sites, missions, occlusion culling

## Phase 5: visual polish
- [x] Skinned character with procedural movement; scanned vegetation
- [ ] Better face and hair, authored buildings, effects, reflections, music and ambience

## Phase 6: additional features
- [ ] Battle Royale, Team Deathmatch, Squad vs AI, Hunter Mode
- [ ] Vehicles, character customization, progression, achievements, bosses

## Phase 7: release
- [ ] Device matrix, hotspot and interruption tests, profiling, release signing
