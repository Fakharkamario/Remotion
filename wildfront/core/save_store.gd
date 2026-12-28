class_name SaveStore
extends RefCounted
## Crash-safe local persistence. Each file is {"sha256", "data"}; the previous
## good copy is kept as .bak and damaged files are quarantined, never loaded.


static func write(path: String, data: Dictionary) -> Error:
	var body := JSON.stringify(data)
	var tmp := path + ".tmp"
	var f := FileAccess.open(tmp, FileAccess.WRITE)
	if f == null:
		return FileAccess.get_open_error()
	f.store_string(JSON.stringify({"sha256": body.sha256_text(), "data": body}))
	f.close()
	# Only a file that still validates may replace the backup.
	if not _read_valid(path).is_empty():
		DirAccess.rename_absolute(path, path + ".bak")
	return DirAccess.rename_absolute(tmp, path)


static func read(path: String) -> Dictionary:
	var data := _read_valid(path)
	if not data.is_empty():
		return data
	if FileAccess.file_exists(path):
		push_warning("Save %s is damaged; trying the backup" % path)
		DirAccess.rename_absolute(path, path + ".corrupt")
	return _read_valid(path + ".bak")


static func _read_valid(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var parser := JSON.new()
	if parser.parse(FileAccess.get_file_as_string(path)) != OK or not parser.data is Dictionary:
		return {}
	var body = parser.data.get("data")
	if not body is String or body.sha256_text() != parser.data.get("sha256"):
		return {}
	if parser.parse(body) != OK or not parser.data is Dictionary:
		return {}
	return parser.data
