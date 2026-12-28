class_name Lan
extends Node
## Finds and joins games on the local Wi-Fi or a phone's hotspot. No internet,
## no accounts, no servers: only devices on the same network ever hear this.

signal joined(peer: int)
signal left(peer: int)
signal received(peer: int, data: PackedByteArray)
signal connected
signal failed # a guest never got through, or lost the host
signal found(rooms: Array)

const PORT := 47811
const CALL_PORT := 47812
const CALL := "WILDFRONT?"
const MAX_PEERS := 16
const KNOCK := 6.0

var hosting := false
var active := false
var room := {} # what a host answers to a call
var rooms := {} # address -> room, seen while searching

var _peer: ENetMultiplayerPeer
var _old: ENetMultiplayerPeer
var _old_left := 0.0
var _ear: PacketPeerUDP # host: listens for calls
var _voice: PacketPeerUDP # guest: calls out
var _call_wait := 0.0
var _sweep := 0
var _targets: Array[String] = []
var _knock := 0.0 # guest: how long the door has not been answered
var _was := MultiplayerPeer.CONNECTION_DISCONNECTED


func host(port := PORT) -> Error:
	close()
	_peer = ENetMultiplayerPeer.new()
	var err := _peer.create_server(port, MAX_PEERS)
	if err != OK:
		_peer = null
		return err
	hosting = true
	active = true
	_wire()
	_ear = PacketPeerUDP.new()
	if _ear.bind(CALL_PORT, "0.0.0.0") != OK: # another host on this device; friends can still type the address
		_ear = null
	return OK


func join(address: String, port := PORT) -> Error:
	close()
	_peer = ENetMultiplayerPeer.new()
	var err := _peer.create_client(address, port)
	if err != OK:
		_peer = null
		return err
	active = true
	_knock = 0.0
	_was = MultiplayerPeer.CONNECTION_CONNECTING
	_wire()
	return OK


func _wire() -> void:
	var mine := _peer
	_peer.peer_connected.connect(func(id: int) -> void:
		if mine != _peer:
			return
		var p := _peer.get_peer(id)
		if p:
			p.set_timeout(32, 4000, 9000)
		if hosting:
			joined.emit(id)
		else:
			_was = MultiplayerPeer.CONNECTION_CONNECTED
			connected.emit())
	_peer.peer_disconnected.connect(func(id: int) -> void:
		if mine == _peer and hosting:
			left.emit(id))


## Sends what is waiting right now, so a goodbye leaves before the door shuts.
func flush() -> void:
	if _peer and _peer.get_connection_status() != MultiplayerPeer.CONNECTION_DISCONNECTED:
		_peer.host.flush()


## A goodbye that arrives together with the disconnect is thrown away by the
## other side, so a leaving connection is kept a moment longer.
func close(linger := false) -> void:
	_bury()
	if _peer:
		flush()
		if linger:
			_old = _peer
			_old_left = 0.4
		else:
			_peer.close()
	_peer = null
	if _ear:
		_ear.close()
	_ear = null
	hosting = false
	active = false


func _bury() -> void:
	if _old:
		_old.close()
	_old = null


func drop(peer: int) -> void:
	if _peer and _peer.get_peer(peer):
		_peer.disconnect_peer(peer)


## peer 0 = everyone. On a guest everything goes to the host.
func send(data: PackedByteArray, reliable: bool, peer := 0) -> void:
	if _peer == null or _peer.get_connection_status() != MultiplayerPeer.CONNECTION_CONNECTED:
		return
	_peer.set_target_peer(peer if hosting else 1)
	_peer.transfer_channel = 0
	_peer.transfer_mode = MultiplayerPeer.TRANSFER_MODE_RELIABLE if reliable else MultiplayerPeer.TRANSFER_MODE_UNRELIABLE_ORDERED
	_peer.put_packet(data)


## Round trip in milliseconds.
func ping(peer := 1) -> int:
	var p := _peer.get_peer(peer) if _peer else null
	return int(p.get_statistic(ENetPacketPeer.PEER_ROUND_TRIP_TIME)) if p else 0


func _process(delta: float) -> void:
	if _old:
		_old_left -= delta
		_old.poll()
		if _old_left <= 0.0:
			_bury()
	if _peer:
		_peer.poll()
		while _peer and _peer.get_available_packet_count() > 0:
			var from := _peer.get_packet_peer()
			received.emit(from, _peer.get_packet())
		if _peer and not hosting and _peer.get_connection_status() == MultiplayerPeer.CONNECTION_DISCONNECTED:
			close()
			failed.emit()
	if _peer and not hosting and _peer.get_connection_status() == MultiplayerPeer.CONNECTION_CONNECTING:
		_knock += delta
		if _knock > KNOCK: # start afresh sooner than the protocol would give up
			close()
			failed.emit()
	if _ear:
		while _ear.get_available_packet_count() > 0:
			var call := _ear.get_packet().get_string_from_utf8()
			if call.begins_with(CALL) and call.length() < 40:
				_ear.set_dest_address(_ear.get_packet_ip(), _ear.get_packet_port())
				_ear.put_packet(JSON.stringify(room.merged({"wildfront": 1, "echo": call.trim_prefix(CALL)})).to_utf8_buffer())
	if _voice:
		_search(delta)


# ---- finding games ----------------------------------------------------------

func search(on: bool) -> void:
	if on == (_voice != null):
		return
	if not on:
		_voice.close()
		_voice = null
		return
	rooms.clear()
	_voice = PacketPeerUDP.new()
	_voice.bind(0, "0.0.0.0")
	_voice.set_broadcast_enabled(true)
	_call_wait = 0.0
	_sweep = 0


## This device's addresses on private networks.
static func addresses() -> Array[String]:
	var out: Array[String] = []
	for a in IP.get_local_addresses():
		var b := a.split(".")
		if b.size() == 4 and (b[0] == "10" or (b[0] == "192" and b[1] == "168") or (b[0] == "172" and int(b[1]) >= 16 and int(b[1]) <= 31)):
			out.append(a)
	return out


## Broadcast first. Many phones and hotspots filter broadcasts, so between
## calls it also asks each address of the local /24 directly, a few per frame.
func _search(delta: float) -> void:
	_call_wait -= delta
	if _call_wait <= 0.0:
		_call_wait = 1.5
		_targets = ["255.255.255.255", "127.0.0.1"]
		for a in addresses():
			_targets.append(a.substr(0, a.rfind(".")) + ".255")
		if _sweep % 4 == 0:
			for a in addresses():
				for i in range(1, 255):
					_targets.append(a.substr(0, a.rfind(".") + 1) + str(i))
		_sweep += 1
		var gone := false
		for a in rooms.keys():
			if _sweep - rooms[a].heard > 4:
				rooms.erase(a)
				gone = true
		if gone:
			found.emit(rooms.values())
	var stamp := (CALL + str(Time.get_ticks_msec())).to_utf8_buffer()
	for i in mini(_targets.size(), 12):
		_voice.set_dest_address(_targets.pop_front(), CALL_PORT)
		_voice.put_packet(stamp)
	while _voice.get_available_packet_count() > 0:
		var raw := _voice.get_packet()
		if raw.size() > 700:
			continue
		var said: Variant = JSON.parse_string(raw.get_string_from_utf8())
		if not said is Dictionary or not said.has("wildfront"):
			continue
		var address := _voice.get_packet_ip()
		if address == "127.0.0.1" and rooms.values().any(func(r: Dictionary) -> bool: return r.address != address and r.key == str(said.get("key", ""))):
			continue
		rooms[address] = {"address": address, "heard": _sweep, "ping": maxi(Time.get_ticks_msec() - int(str(said.get("echo", "0"))), 0), "key": str(said.get("key", "")),
			"name": str(said.get("name", "?")).left(24), "host": str(said.get("host", "?")).left(20), "hunt": str(said.get("hunt", "")).left(40),
			"players": clampi(int(said.get("players", 1)), 1, 99), "max": clampi(int(said.get("max", 8)), 1, 99), "version": str(said.get("version", "")), "port": clampi(int(said.get("port", PORT)), 1, 65535)}
		found.emit(rooms.values())
