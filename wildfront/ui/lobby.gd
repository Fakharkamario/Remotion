class_name Lobby
extends Control
## Hosting and joining on the local network, and the room friends wait in.

var main: Main
var _body: VBoxContainer
var _scroll: ScrollContainer
var _title: Label
var _foot: HBoxContainer
var _page := ""
var _map := "summit"
var _seats := 4
var _name_box: LineEdit
var _room_box: LineEdit
var _address: LineEdit


func _init(owner_: Main) -> void:
	main = owner_
	set_anchors_preset(Control.PRESET_FULL_RECT)
	visible = false


func _ready() -> void:
	var shade := ColorRect.new()
	shade.color = Color(UiTheme.INK, 0.78)
	shade.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(shade)
	_title = UiTheme.label("", 44)
	_title.position = Vector2(80, 44)
	add_child(_title)
	var scroll := ScrollContainer.new()
	_scroll = scroll
	scroll.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	scroll.offset_left = 80
	scroll.offset_right = -80
	scroll.offset_top = 124
	scroll.offset_bottom = -110
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	add_child(scroll)
	_body = VBoxContainer.new()
	_body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_body.add_theme_constant_override("separation", 10)
	scroll.add_child(_body)
	_foot = HBoxContainer.new()
	_foot.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	_foot.offset_left = 80
	_foot.offset_top = -90
	_foot.offset_bottom = -26
	_foot.add_theme_constant_override("separation", 16)
	add_child(_foot)
	main.session.roster_changed.connect(func() -> void:
		if visible and _page in ["room", "joining"]:
			open_room())
	main.session.lan.found.connect(func(_rooms: Array) -> void:
		if visible and _page == "join":
			_fill_rooms())


func _show(page: String, title: String) -> void:
	var stay: int = _scroll.scroll_vertical if page == _page else 0
	_page = page
	main.session.lan.search(page == "join")
	main._menu.visible = false
	main._results.visible = false
	visible = true
	_title.text = title
	for box in [_body, _foot]:
		for c in box.get_children():
			box.remove_child(c)
			c.queue_free()
	_scroll.set_deferred.call_deferred("scroll_vertical", stay)


func _button(text: String, action: Callable, wide := 240) -> Button:
	var b := UiTheme.button(text, action)
	b.custom_minimum_size.x = wide
	return b


func _field(caption: String, value: String, hint: String, length: int) -> LineEdit:
	_body.add_child(UiTheme.label(caption, 19, UiTheme.MUTED))
	var e := LineEdit.new()
	e.text = value
	e.placeholder_text = hint
	e.max_length = length
	e.custom_minimum_size = Vector2(460, 56)
	e.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	_body.add_child(e)
	return e


func _keep_name() -> void:
	if is_instance_valid(_name_box):
		Settings.set_value("hunter_name", _name_box.text.strip_edges())
		Settings.save()


func open_host() -> void:
	_show("host", "Fight friends: host")
	_name_box = _field("Your name", Settings.get_value("hunter_name"), "Hunter", 16)
	_room_box = _field("Room name", "", "My hunt", 24)
	_body.add_child(UiTheme.label("Hunters", 19, UiTheme.MUTED))
	var seats := HBoxContainer.new()
	seats.add_theme_constant_override("separation", 10)
	var group := ButtonGroup.new()
	for n in [2, 3, 4, 6, 8]:
		var b := _button(str(n), func() -> void: _seats = n, 74)
		b.toggle_mode = true
		b.button_group = group
		b.button_pressed = n == _seats
		seats.add_child(b)
	_body.add_child(seats)
	_body.add_child(UiTheme.label("Friends must be on the same Wi-Fi, or on this phone's hotspot. No internet is needed.", 19, UiTheme.MUTED))
	_foot.add_child(_button("Back", back))
	_foot.add_child(_button("Open the room", func() -> void:
		_keep_name()
		var err := main.session.host(_room_box.text, _seats)
		if err == OK:
			open_room()
		else:
			say("The room could not be opened (%s). Is another game already being hosted on this device?" % error_string(err)), 320))


func open_room() -> void:
	var s := main.session
	var hosting := s.role == Session.Role.HOST
	if not s.on():
		return
	_show("room", s.room if s.room != "" else "Joining…")
	if hosting:
		var at := Lan.addresses()
		_body.add_child(UiTheme.label("Address for friends who cannot see the room:  " + ", ".join(at) if at.size() else "No Wi-Fi or hotspot is on, so only the computer can join.", 19, UiTheme.MUTED))
	_body.add_child(UiTheme.label("Hunters   %d / %d" % [s.roster.size(), s.limit], 22, UiTheme.ACCENT))
	for id in s.roster:
		var r: Dictionary = s.roster[id]
		var state := "host" if id == 1 else ("%d ms" % r.ping if r.here else "reconnecting…")
		var tint: Color = Session.bright(int(id))
		if r.get("bot", false):
			state = "computer"
		var line := "%s     %s%s" % [r.name, state, "     you" if id == s.me else ""]
		if hosting and s.arena.mode() == "teams":
			var b := UiTheme.button(line + "     %s     tap to switch sides" % Arena.TEAM_NAMES[s.arena.team(id)], func() -> void:
				r.team = 3 - s.arena.team(id)
				r.chosen = true
				s._send_roster())
			b.add_theme_color_override("font_color", tint)
			b.custom_minimum_size.y = 46
			_body.add_child(b)
		else:
			_body.add_child(UiTheme.label(line, 24, tint))
	var a := s.arena
	if hosting:
		var keep := func(key: String, redo := false) -> Callable:
			return func(v: Variant) -> void:
				a.rules[key] = v
				Settings.set_value("arena", a.rules.duplicate())
				Settings.save()
				if key in ["bots", "mode"]:
					a.seat_bots()
				if key == "mode":
					a.rules.goal = Arena.MODES[v].goals[1]
				s._send_roster()
				if redo:
					open_room()
		var modes := {}
		for m: String in Arena.MODES:
			modes[m] = Arena.MODES[m].title
		_choices("The game", modes, a.mode(), keep.call("mode", true), 260)
		_body.add_child(UiTheme.label(Arena.MODES[a.mode()].brief, 19, UiTheme.MUTED))
		_choices("The map", {"valley": TerrainField.MAPS.valley.title, "summit": TerrainField.MAPS.summit.title}, _map, func(v: Variant) -> void: _map = v, 300)
		var goals := {}
		for g: int in Arena.MODES[a.mode()].goals:
			goals[g] = str(g)
		_choices("To win (%s)" % Arena.MODES[a.mode()].unit, goals, a.rules.goal, keep.call("goal"), 90)
		_choices("Time", {5: "5 min", 10: "10 min", 15: "15 min", 30: "30 min"}, a.rules.minutes, keep.call("minutes"), 130)
		_choices("Closing zone: keeps everyone together", {"off": "Off", "slow": "Slow", "normal": "Normal", "fast": "Fast"}, a.rules.zone, keep.call("zone"), 130)
		_choices("Marks showing where friends are", {"far": "When far away", "always": "Always", "never": "Never"}, a.rules.marks, keep.call("marks"), 200)
		_choices("Computer rivals", {0: "None", 1: "1", 2: "2", 3: "3", 5: "5", 7: "7"}, a.rules.bots, keep.call("bots", true), 90)
		_choices("Their skill", {0: "Gentle", 1: "Fair", 2: "Sharp"}, a.rules.skill, keep.call("skill"), 130)
		_choices("Power crystals and supply drops", {true: "On", false: "Off"}, a.rules.orbs, keep.call("orbs"), 110)
	else:
		_body.add_child(UiTheme.label("%s     to %d     zone: %s" % [Arena.MODES[a.mode()].title, a.rules.goal, a.rules.zone], 24, UiTheme.ACCENT))
		_body.add_child(UiTheme.label(Arena.MODES[a.mode()].brief, 19, UiTheme.MUTED))
		_body.add_child(UiTheme.label("Waiting for the host to start…", 22, UiTheme.MUTED))
	_foot.add_child(_button("Leave", back))
	if hosting:
		var start := _button("Start the fight", func() -> void: main.hunt("duel", _map), 320)
		start.disabled = s.roster.size() < 2
		start.text = "Start the fight" if s.roster.size() > 1 else "Waiting for a friend…"
		_foot.add_child(start)


## Straight into a fight against the computer, no friends or Wi-Fi needed.
func practise() -> void:
	var err := main.session.host("Practice", 4)
	if err != OK:
		say("The practice room could not be opened (%s)." % error_string(err))
		return
	if main.session.arena.rules.bots == 0:
		main.session.arena.rules.bots = 3
		main.session.arena.seat_bots()
	open_room()


func _choices(caption: String, options: Dictionary, now: Variant, pick: Callable, wide: int) -> void:
	_body.add_child(UiTheme.label(caption, 20, UiTheme.ACCENT))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	var group := ButtonGroup.new()
	for value in options:
		var b := _button(options[value], func() -> void: pick.call(value), wide)
		b.toggle_mode = true
		b.button_group = group
		b.button_pressed = value == now
		row.add_child(b)
	_body.add_child(row)


func open_join() -> void:
	_show("join", "Fight friends: join")
	_name_box = _field("Your name", Settings.get_value("hunter_name"), "Hunter", 16)
	_body.add_child(UiTheme.label("Rooms on this network", 22, UiTheme.ACCENT))
	var list := VBoxContainer.new()
	list.name = "Rooms"
	list.add_theme_constant_override("separation", 8)
	_body.add_child(list)
	_address = _field("Or type the host's address", "", "192.168.1.20", 45)
	_body.add_child(_button("Join this address", func() -> void: _join(_address.text.strip_edges(), Lan.PORT)))
	_foot.add_child(_button("Back", back))
	_fill_rooms()


func _fill_rooms() -> void:
	var list := _body.get_node_or_null("Rooms")
	if list == null:
		return
	for c in list.get_children():
		c.queue_free()
	var rooms: Array = main.session.lan.rooms.values()
	if rooms.is_empty():
		list.add_child(UiTheme.label("Looking…", 21, UiTheme.MUTED))
	for r: Dictionary in rooms:
		var quality := "good" if r.ping < 40 else ("fair" if r.ping < 110 else "poor")
		var note := "" if r.version == Session.VERSION else "   ·   different version"
		var b := UiTheme.button("%s     %s   ·   %s   ·   %d / %d   ·   %s%s" % [r.name, r.host, r.hunt, r.players, r.max, quality, note], func() -> void: _join(r.address, r.port))
		b.disabled = r.players >= r.max or note != ""
		list.add_child(b)


func _join(address: String, port: int) -> void:
	_keep_name()
	if not address.is_valid_ip_address():
		say("That is not an address. It looks like 192.168.1.20.")
		return
	if main.session.join(address, port) != OK:
		say("The network is not available.")
		return
	_show("joining", "Joining…")
	_foot.add_child(_button("Cancel", back))


func say(text: String) -> void:
	_show("note", "")
	var l := UiTheme.label(text, 30)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_body.add_child(l)
	_foot.add_child(_button("Back", back))


func back() -> void:
	main.session.lan.search(false)
	visible = false
	main.show_menu()
