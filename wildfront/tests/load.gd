extends Node
## Times opening each map from cold and counts the pipelines the driver must build.
##   godot res://tests/load.tscn -- [map,map]
const WATCH := {"canvas": Performance.PIPELINE_COMPILATIONS_CANVAS, "mesh": Performance.PIPELINE_COMPILATIONS_MESH, "surface": Performance.PIPELINE_COMPILATIONS_SURFACE, "draw": Performance.PIPELINE_COMPILATIONS_DRAW, "special": Performance.PIPELINE_COMPILATIONS_SPECIALIZATION}
var _was := {}
var _at := 0

func _ready() -> void:
	Settings.path = "user://load_test.json"
	Settings.reload()
	Settings.set_value("dynamic_resolution", false)
	Settings.set_value("graphics_preset", 0)
	Graphics.apply() # reloading settings does not announce them
	_mark("engine")
	var maps := OS.get_cmdline_user_args()[0].split(",")
	Settings.set_value("last_map", maps[0])
	var main := Main.new()
	main.paced = not maps.has("plain")
	main.first_map = maps[0]
	add_child(main)
	var worst := [0]
	var last := [Time.get_ticks_msec()]
	get_tree().process_frame.connect(func() -> void:
		worst[0] = maxi(worst[0], Time.get_ticks_msec() - last[0])
		if Time.get_ticks_msec() - last[0] > 1500:
			print("    froze %d ms at %d%%, 3D %s, pipelines %d + %d" % [Time.get_ticks_msec() - last[0], main._loading.share * 100, "off" if get_viewport().disable_3d else "on",
				Performance.get_monitor(Performance.PIPELINE_COMPILATIONS_SURFACE), Performance.get_monitor(Performance.PIPELINE_COMPILATIONS_SPECIALIZATION)])
		last[0] = Time.get_ticks_msec())
	while main.world == null or main._loading.visible:
		await get_tree().process_frame
	_mark("menu")
	print("  longest freeze %d ms" % worst[0])
	if maps.has("plain"):
		for i in 5:
			await RenderingServer.frame_post_draw
			_mark("frame %d" % i)
		get_tree().quit()
		return
	for map in maps.slice(1):
		if map == "wait":
			while main._ahead or main._plan or not main._sampled:
				await get_tree().process_frame
			for i in 30:
				await get_tree().process_frame
			_mark("menu work done")
			continue
		worst[0] = 0
		last[0] = Time.get_ticks_msec()
		await main.hunt("duel", map)
		main.hunts.stop()
		await RenderingServer.frame_post_draw
		_mark("in " + map)
		print("  longest freeze %d ms, spare: %s, now on %s" % [worst[0], main._spare.map if main._spare else "none", main.world.map])
		main.show_menu()
	get_tree().quit()


func _mark(what: String) -> void:
	var line := "%-18s %6d ms  " % [what, Time.get_ticks_msec() - _at]
	_at = Time.get_ticks_msec()
	for k in WATCH:
		var n := int(Performance.get_monitor(WATCH[k]))
		line += " %s +%d" % [k, n - _was.get(k, 0)]
		_was[k] = n
	print(line)
