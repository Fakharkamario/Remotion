"""bad_link.py LISTEN TARGET [ms] [jitter] [loss%]: a UDP relay that behaves like poor Wi-Fi."""
import heapq, random, select, socket, sys, time
listen, target = int(sys.argv[1]), int(sys.argv[2]); ms, jit, loss = (float(x) for x in (sys.argv[3:6] + ["30", "12", "5"][len(sys.argv) - 3:]))
random.seed(4); a = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); a.bind(("127.0.0.1", listen)); b = {}; q = []; n = 0
while True:
    now = time.time()
    while q and q[0][0] <= now:
        _, _, s, data, to = heapq.heappop(q); s.sendto(data, to)
    for s in select.select([a, *b.values()], [], [], max(0, min(.05, q[0][0] - now)) if q else .05)[0]:
        try: data, who = s.recvfrom(4096)
        except ConnectionError: continue
        if random.random() * 100 < loss: continue
        if s is a:
            if who not in b: b[who] = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); b[who].bind(("127.0.0.1", 0))
            out, to = b[who], ("127.0.0.1", target)
        else: out, to = a, next(k for k, v in b.items() if v is s)
        n += 1; heapq.heappush(q, (time.time() + max(0, random.gauss(ms, jit)) / 1000, n, out, data, to))
