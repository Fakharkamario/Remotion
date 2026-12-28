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
- [x] Photographed sky as light and backdrop
- Rain, storm sky and wet surfaces were built, then removed at the client's request (0.4.0)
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
- [x] Scan: machines, plates and hearts marked through walls; supply caches to find in solo hunts
- [~] Aim assist (touch and gamepad) and aiming by tilting the phone: written, only a device can judge them
- [ ] More machine kinds; crafting; first-person aim
- Superseded by the client: guns, ammunition, attachments, human soldiers with firearms

## Phase 3: friends against friends on local Wi-Fi (client direction, 2026-12-28: no machines here)
- [x] Host, join, room discovery, typed address, lobby; map, score and time chosen by the host; 2 to 8 hunters
- [x] Host decides all hits; prediction, interpolation, allowance for delay, reconnection, notice when the host leaves
- [x] Free-for-all duel: headshots, frost/ember/volt/breaker effects, spear, plunge, bombs, respawn far away, winner screen
- [x] Cloak and scan powers; no names or map dots for hidden rivals; supply caches to find
- [x] Checked with three separate programs, one on a simulated bad link
- [~] Android network permissions set; never tried between real phones or on a real hotspot
- [x] Closing zone with a visible wall, both circles on the maps, damage outside; it keeps wandering in modes with respawn
- [x] Four games: free for all, two teams, last hunter standing (one life a round), keep the crown
- [x] Computer rivals fill empty seats and give theirs up to people; also playable with nobody else
- [x] Compass, distance marks for friends who are far (host chooses far/always/never), full map with "You are here"
- [x] Power crystals, supply drops, bounties for runs of wins, gestures, watching after a fall
- [ ] Host migration
- The code can still run machine hunts for a group, but nothing in the menus offers it, as the client asked

## Movement and animation (0.4.0)
- [x] Springs carry weight through starts, stops, turns and landings; boots lie along slopes
- [x] Running leap, somersault double jump, FLY from the ground or air with climbing while held, hover board
- [x] Spear blows step in with the whole body; ready stance in a fight; weight shifts and glances when idle

## Phase 4: open world
- [x] ~1 km² map with waterfall, outpost, city, research site, temple
- [ ] Streaming, caves, bunkers, wrecks
- [x] Changing weather: clear and cloudy, no rain
- [x] Launch pads on both maps
- [ ] Camps, loot sites, missions, occlusion culling

## Phase 5: visual polish
- [x] Skinned character with procedural movement; scanned vegetation
- [ ] Better face and hair, authored buildings, effects, reflections
- [x] Two original music loops, calm and fight, that fade into each other

## Phase 6: additional features
- [x] Last hunter standing (the battle royale), two teams; computer rivals
- [x] Hover board (the vehicle), outfit colours opened by level, levels, 13 trophies
- [ ] Squad vs AI waves, Hunter Mode, faces and hair to choose, land vehicles

## Phase 7: release
- [ ] Device matrix, hotspot and interruption tests, profiling, release signing
