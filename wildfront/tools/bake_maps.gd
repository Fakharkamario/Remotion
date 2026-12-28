extends Node
## Works out ahead of time what a phone should not have to: how each map's
## plants are arranged, the landmarks' geometry, and which files a map needs.
## Run after changing a map, Sites, Kit or a mesh (tools/build_apk.sh does):
##   godot --headless res://tools/bake_maps.tscn


func _ready() -> void:
	for map: String in TerrainField.MAPS:
		var dir: String = TerrainField.MAPS[map].dir
		_store(dir + "cover.bin", TerrainField.cover_source(dir).get_data())
		var field := TerrainField.new(map)
		_store(field.dir + "layout.bin", Vegetation.arrange(field))
		if not field.snowy:
			var sites := Sites.new()
			sites.design(field)
			_store(field.dir + "sites.bin", sites.made)
			sites.free()
	for map: String in TerrainField.MAPS:
		var main := Main.new()
		main.first_map = map
		add_child(main)
		main.hunts.start(Hunts.for_map(map)[0], main.combat, main.world.field)
		var files := _files("res://assets").filter(func(f: String) -> bool: return ResourceLoader.has_cached(f))
		var out := FileAccess.open(main.world.field.dir + "files.json", FileAccess.WRITE)
		out.store_string(JSON.stringify(files, "\t"))
		print(map, ": ", files.size(), " files")
		main.queue_free()
		Scans.forget()
		Sounds.forget()
		await get_tree().process_frame
		await get_tree().process_frame
	get_tree().quit()


func _store(path: String, data: Variant) -> void:
	var file := FileAccess.open_compressed(path, FileAccess.WRITE, FileAccess.COMPRESSION_ZSTD)
	file.store_var(data)
	file.close()
	print(path, " ", FileAccess.get_file_as_bytes(path).size() / 1024, " KB")


func _files(dir: String) -> Array:
	var out := []
	for f in DirAccess.get_files_at(dir):
		if f.ends_with(".import"):
			out.append(dir.path_join(f.trim_suffix(".import")))
	for d in DirAccess.get_directories_at(dir):
		out.append_array(_files(dir.path_join(d)))
	return out
