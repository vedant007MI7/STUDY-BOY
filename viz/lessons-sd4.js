/* SYSTEM DESIGN batch 2: data structures at scale, consistency, concurrency, messaging, realtime */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow) return;
  var F = function (t, d) { V.flow('sdlab', t, d); };

  /* ---- Consistent hashing ring (graph kit) ---- */
  function ang(deg, r) { var a = deg * Math.PI / 180; return [+(4 + (r || 2.9) * Math.sin(a)).toFixed(2), +(4 - (r || 2.9) * Math.cos(a)).toFixed(2)]; }
  var RN = { A: ang(20), B: ang(140), C: ang(260), D: ang(80), k1: ang(60, 1.7), k2: ang(110, 1.7), k3: ang(200, 1.7), k4: ang(300, 1.7), k5: ang(350, 1.7) };
  if (V.graph) V.graph('sdlab', 'ds-consistent-hash', {
    title: 'Consistent hashing: add a server, move few keys', sub: 'Servers and keys are hashed onto the same ring. A key belongs to the next server clockwise.', nodes: RN, edges: [], noteTitle: 'RING', nw: .8,
    legend: [['server', 'sage'], ['key', 'gold'], ['moved key', 'terra']],
    run: function (c) {
      var own = { k1: 'B', k2: 'B', k3: 'C', k4: 'A', k5: 'A' }, base = { A: 'sage', B: 'sage', C: 'sage', k1: 'gold', k2: 'gold', k3: 'gold', k4: 'gold', k5: 'gold' }, hideD = ['D'];
      function E(o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }); }
      function T(extra) { var t = {}; for (var k in base) t[k] = base[k]; for (k in (extra || {})) t[k] = extra[k]; return t; }
      c.step('Hash servers and keys onto a ring', 'Treat the hash space as a circle (0 to 2³²−1). Place each server at hash(server id) and each key at hash(key). With plain <code>hash(key) % N</code>, changing N remaps <b>almost every key</b>.', { hide: hideD, tint: T(), note: ['servers: A, B, C', 'keys: k1 .. k5'] });
      c.step('Each key walks clockwise to a server', 'k1 and k2 go to <b>B</b>, k3 to <b>C</b>, k4 and k5 wrap around to <b>A</b>. Lookup is a binary search over the sorted server hashes: O(log N).', { hide: hideD, edges: E(own), tint: T(), note: ['k1,k2 -> B', 'k3 -> C', 'k4,k5 -> A'] });
      c.step('Add server D between A and B', 'D lands at an arc that used to belong to B. Only the keys in that arc (between A and D) must move; everything else stays put.', { edges: E(own), tint: T({ D: 'sage' }), note: ['new server D'] });
      var own2 = {}; for (var k in own) own2[k] = own[k]; own2.k1 = 'D';
      c.step('Only k1 moves', 'k1 now finds D first (clockwise), so it moves from B to D. On average only <b>K/N</b> keys move when a server is added or removed, versus nearly all with modulo hashing.', { edges: E(own2), tint: T({ D: 'sage', k1: 'terra' }), cur: 'k1', note: ['moved: k1 (B -> D)', 'moved fraction ~ 1/N'], k: 'The win: adding or removing a node only affects its neighbouring arc.' });
      c.step('Virtual nodes smooth the load', 'With few servers the arcs can be uneven. Give every server <b>many points</b> (e.g. 100-200 virtual nodes) on the ring so load is spread evenly, and a failed server\'s keys scatter across many survivors. Used by Dynamo, Cassandra, memcached clients and CDNs.', { edges: E(own2), tint: T({ D: 'sage' }), note: ['vnodes per server: 100+', 'weights = more vnodes'] });
    }
  });

  /* ---- Merkle tree (graph kit) ---- */
  var MK = { r: [4, .8], l: [2, 3.2], rr: [6, 3.2], a: [.8, 5.8], b: [3.2, 5.8], c2: [4.8, 5.8], d: [7.2, 5.8] }, MKE = [['r', 'l'], ['r', 'rr'], ['l', 'a'], ['l', 'b'], ['rr', 'c2'], ['rr', 'd']];
  if (V.graph) V.graph('sdlab', 'ds-merkle', {
    title: 'Merkle tree: find the differing block fast', sub: 'Every node is a hash of its children. Two replicas compare roots, then walk down only where hashes differ.', nodes: MK, edges: MKE, text: { r: 'H(1-4)', l: 'H(1-2)', rr: 'H(3-4)', a: 'h1', b: 'h2', c2: 'h3', d: 'h4' }, noteTitle: 'MERKLE', nw: 1.05,
    legend: [['hashes match', 'sage'], ['hash differs', 'terra']],
    run: function (c) {
      c.step('Hash the blocks, then hash the hashes', 'Leaves are hashes of data blocks h1..h4. Each parent = hash(left + right). The <b>root</b> summarises all the data: any change anywhere changes the root.', { note: ['4 data blocks', 'root = H(H(h1,h2), H(h3,h4))'] });
      c.step('Two replicas compare roots', 'Replica A and B exchange only the <b>root hash</b> (32 bytes). If equal, they hold identical data and nothing more is sent.', { tint: { r: 'sage', l: 'sage', rr: 'sage', a: 'sage', b: 'sage', c2: 'sage', d: 'sage' }, note: ['roots equal -> in sync'] });
      c.step('Block 3 differs on one replica', 'A write changed block 3 on replica B, so its h3, H(3-4) and the root change: exactly the path from that leaf up to the root.', { tint: { r: 'terra', rr: 'terra', c2: 'terra', l: 'sage', a: 'sage', b: 'sage', d: 'sage' }, note: ['changed path: h3 -> H(3-4) -> root'] });
      c.step('Descend only where hashes differ', 'Roots differ → compare children: H(1-2) matches (skip that whole half), H(3-4) differs → compare h3 vs h4: h3 differs. Found in <b>O(log n)</b> comparisons instead of comparing every block.', { cur: 'c2', tint: { r: 'terra', rr: 'terra', l: 'sage', a: 'sage', b: 'sage', d: 'sage' }, note: ['skip left half', 'go right, then h3'] });
      c.step('Repair only that block', 'Copy just block 3. Used for <b>anti-entropy</b> in Dynamo/Cassandra, Git (commit and tree hashes), Bitcoin (transaction proofs), and certificate transparency. A <b>Merkle proof</b> shows an item belongs with just log n hashes.', { tint: { r: 'sage', l: 'sage', rr: 'sage', a: 'sage', b: 'sage', c2: 'sage', d: 'sage' }, note: ['replicas converge', 'proof size: log n hashes'] });
    }
  });

  /* ---- flow lessons ---- */
  F('fundamentals-client-server', { title: 'Client-server: request, process, respond', sub: 'The basic shape of almost every web system.', noteTitle: 'CYCLE',
    actors: [['c', 'laptop', 'client', 'sky'], ['s', 'server', 'server', 'terra'], ['d', 'db', 'database', 'sage']],
    steps: [
      { t: 'Client sends a request', x: 'The client (browser, app) initiates: it must know the server\'s address (via DNS) and speaks a protocol such as HTTP. The server waits and never starts the conversation (apart from push channels).', m: [['c', 's', 'GET /profile', 'sky']], n: ['client initiates'] },
      { t: 'Server does the work', x: 'The server authenticates, applies business rules and queries storage. It is where shared state and logic live, so many clients can see the same data.', m: [['s', 'd', 'SELECT user', 'terra'], ['d', 's', 'row', 'sage']], n: ['stateless handler', 'state in the DB'] },
      { t: 'Response comes back', x: 'The server returns a status code and body (JSON/HTML). HTTP itself is <b>stateless</b>: each request carries what the server needs (cookie or token).', m: [['s', 'c', '200 OK + JSON', 'terra']], b: [['c', 'render', 'ok']], n: ['stateless protocol'] },
      { t: 'Why this scales (and where it hurts)', x: 'Because requests are independent, you can put many identical servers behind a load balancer. The pressure points are the <b>single database</b>, <b>latency</b> to far-away clients, and <b>server push</b> (needs WebSockets/SSE). Alternatives: peer-to-peer, thick-client with local state.', n: ['scale servers horizontally', 'DB is the usual limit'] }
    ] });

  F('os-context-switch-zero-copy', { title: 'Zero-copy: serving a file without copying it in user space', sub: 'read() + write() copies data four times; sendfile() cuts that to two.', noteTitle: 'COPIES',
    actors: [['dsk', 'disk', 'disk', 'sky'], ['k', 'box', 'kernel page cache', 'gold'], ['app', 'laptop', 'app buffer (user space)', 'terra'], ['nic', 'chip', 'network card', 'sage']],
    steps: [
      { t: 'The naive path: read then write', x: 'A web server calls <code>read(file)</code> then <code>write(socket)</code>. Data goes disk → kernel page cache → <b>user buffer</b> → kernel socket buffer → NIC.', m: [['dsk', 'k', 'DMA copy 1', 'sky'], ['k', 'app', 'copy 2', 'gold'], ['app', 'k', 'copy 3', 'terra'], ['k', 'nic', 'DMA copy 4', 'sage']], n: ['4 copies', '4 context switches'] },
      { t: 'The wasted work', x: 'Copies 2 and 3 only shuttle bytes through user space where the program does nothing with them. Each also costs CPU cycles and a user/kernel mode switch.', b: [['app', 'useless trip', 'bad']], g: ['app'], n: ['CPU copies waste cycles'] },
      { t: 'sendfile(): kernel to kernel', x: '<code>sendfile(socket, file)</code> (Linux; Java <code>FileChannel.transferTo</code>) keeps the data in the kernel. With scatter-gather DMA the NIC reads straight from the page cache.', m: [['dsk', 'k', 'DMA copy 1', 'sky'], ['k', 'nic', 'DMA copy 2', 'sage']], b: [['app', 'bypassed', 'ok']], n: ['2 DMA copies', 'no CPU copies'] },
      { t: 'Where you see it', x: 'Kafka\'s throughput depends on it (log segments streamed to consumers), as do nginx static files and CDNs. It does not apply when you must transform the data (compress or encrypt in user space), which is why TLS offload to the NIC/kernel (kTLS) matters.', n: ['Kafka, nginx, CDN edges'], k: 'Fewer copies and fewer context switches means more throughput per core.' }
    ] });

  F('ds-sketches', { title: 'Count-Min Sketch: approximate counts in tiny memory', sub: 'Several hashed counter rows; the answer is the minimum across rows.', noteTitle: 'COUNTERS',
    actors: [['ev', 'chip', 'event "apple"', 'terra'], ['h', 'box', '3 hash functions', 'gold'], ['t', 'db', '3 x w counters', 'sky']],
    steps: [
      { t: 'The problem', x: 'Counting how often each of billions of items occurs needs a huge hash map. A sketch uses a small fixed 2D array of counters (d rows x w columns) and accepts a small <b>over-estimate</b>.', n: ['memory: d x w, not #items'] },
      { t: 'Update: increment one counter per row', x: 'For each item, hash it with d different functions; each picks one column in its row; add 1 to those d counters.', m: [['ev', 'h', 'apple', 'terra'], ['h', 't', '+1 in each row', 'gold']], n: ['row1[h1]++', 'row2[h2]++', 'row3[h3]++'] },
      { t: 'Collisions only add noise', x: 'Other items sharing a cell make the count too high, never too low. Each row gives an <b>upper bound</b> on the true count.', b: [['t', 'noise only adds', 'warn']], n: ['estimate >= true count'] },
      { t: 'Query: take the minimum', x: 'The <b>min</b> across the d rows is the least-polluted counter, hence the best estimate. Error ≈ ε·N with probability 1−δ for w = e/ε and d = ln(1/δ). Used for <b>heavy hitters / top-K</b>, rate limiting and trending topics. <b>HyperLogLog</b> counts distinct items; <b>Bloom filters</b> test membership, all in the same spirit.', m: [['t', 'ev', 'min(rows)', 'sky']], b: [['ev', 'count ~ exact', 'ok']], n: ['tiny memory, bounded error'] }
    ] });

  F('ds-geo', { title: 'Geohash: turn a location into a sortable string', sub: 'Each extra character halves the cell size; nearby places share a prefix.', noteTitle: 'GEOHASH',
    actors: [['p', 'person', 'lat 37.77, lon -122.42', 'terra'], ['g', 'box', 'geohash', 'gold'], ['db', 'db', 'index by prefix', 'sky']],
    steps: [
      { t: 'Bisect the world', x: 'Alternate halving longitude and latitude. Each bit says "west/east" or "south/north". Group the bits into base-32 characters.', m: [['p', 'g', 'bisect lat/lon', 'terra']], n: ['1 bit per halving', '5 bits per character'] },
      { t: 'The string is a cell', x: 'San Francisco encodes to <b>9q8yy…</b>. A 5-character hash is a cell about 5 km wide; 7 characters about 150 m. Longer = more precise.', m: [['g', 'db', '9q8yy', 'gold']], b: [['g', '9q8yy', 'info']], n: ['5 chars ~ 5 km', '7 chars ~ 150 m'] },
      { t: 'Prefix search finds neighbours', x: 'Points that share a prefix are in the same cell, so "nearby" becomes a normal index range scan on a string column. Query the cell <b>plus its 8 neighbours</b>, because a boundary can split close points into different cells.', m: [['db', 'p', 'prefix 9q8yy*', 'sky']], n: ['search cell + 8 neighbours', 'then filter by true distance'] },
      { t: 'Alternatives', x: '<b>Quadtree</b> splits a cell into 4 only where points are dense (adaptive). <b>S2</b> (Google) and <b>H3</b> (Uber, hexagons) fix geohash distortion near the poles and give uniform neighbour distances. Postgres/PostGIS and Redis GEO do the heavy lifting for you.', n: ['geohash: simple, string index', 'H3/S2: better geometry'] }
    ] });

  F('scale-vertical-horizontal-stateless', { title: 'Scale up vs scale out (and why stateless matters)', sub: 'More power per machine, or more machines?', noteTitle: 'SCALING',
    actors: [['lb', 'box', 'load balancer', 'gold'], ['a', 'server', 'server 1', 'sky'], ['b', 'server', 'server 2', 'sky'], ['st', 'db', 'shared session / DB', 'sage']],
    steps: [
      { t: 'Vertical: buy a bigger box', x: 'Add CPU, RAM, faster disks to one machine. Easy (no code changes) but it hits a <b>hardware ceiling</b>, costs rise steeply, and it remains a <b>single point of failure</b> with downtime to upgrade.', b: [['a', '64 -> 128 cores', 'warn']], n: ['simple, limited, risky'] },
      { t: 'Horizontal: add more machines', x: 'Run many identical servers behind a load balancer. Capacity grows roughly linearly and one failure is survivable, but the application must be designed for it.', m: [['lb', 'a', 'req', 'gold'], ['lb', 'b', 'req', 'gold']], n: ['elastic, resilient', 'needs a distributed design'] },
      { t: 'Problem: server-side session state', x: 'If server 1 keeps your login session in memory, the next request hitting server 2 does not know you. Sticky sessions help but unbalance load and break when that server dies.', b: [['a', 'session in RAM', 'bad'], ['b', 'no session', 'bad']], n: ['state in memory = coupling'] },
      { t: 'Make servers stateless', x: 'Move state out: <b>signed tokens (JWT)</b> carry identity in the request, or sessions live in a shared store (Redis). Now any server can handle any request, so you can add, remove or restart servers freely (autoscaling).', m: [['a', 'st', 'read session', 'sky'], ['b', 'st', 'read session', 'sky']], b: [['a', 'stateless', 'ok'], ['b', 'stateless', 'ok']], n: ['state lives in Redis / DB / token'], k: 'Stateless services are what make horizontal scaling and rolling deploys easy.' }
    ] });

  F('scale-cdn', { title: 'CDN: serve content from the edge', sub: 'Pull CDN: the first request fills the cache; later ones are served nearby.', noteTitle: 'EDGE CACHE',
    actors: [['u', 'laptop', 'user in Mumbai', 'sky'], ['e', 'box', 'edge PoP (Mumbai)', 'gold'], ['o', 'server', 'origin (Virginia)', 'terra']],
    steps: [
      { t: 'First request: cache miss', x: 'DNS routes the user to the nearest edge location. The edge has no copy, so it fetches from the <b>origin</b> (slow, 200+ ms round trip) and stores the object.', m: [['u', 'e', 'GET /logo.png', 'sky'], ['e', 'o', 'miss -> fetch', 'gold'], ['o', 'e', 'file + Cache-Control', 'terra']], b: [['e', 'stored', 'info']], n: ['MISS: ~250 ms'] },
      { t: 'Next requests: cache hit', x: 'Subsequent users nearby get the object from the edge in a few milliseconds, and the origin sees almost no traffic.', m: [['u', 'e', 'GET /logo.png', 'sky'], ['e', 'u', 'HIT', 'gold']], b: [['e', 'hit', 'ok']], n: ['HIT: ~10 ms', 'origin offloaded'] },
      { t: 'Control freshness with headers', x: '<code>Cache-Control: max-age=…</code> sets how long to keep; <b>ETag</b> allows cheap revalidation (304 Not Modified). For assets use <b>fingerprinted names</b> (app.3f9a.js) and a very long max-age: a new deploy simply uses a new URL.', n: ['max-age, ETag, 304', 'versioned filenames'] },
      { t: 'Pull vs push, and purging', x: '<b>Pull</b> CDNs fetch lazily on first miss (default). <b>Push</b> means you upload content ahead of time (big releases, video). When content must change right now, send a <b>purge/invalidate</b> request. Bonus: CDNs absorb DDoS traffic and terminate TLS close to users.', n: ['purge = invalidate'], k: 'A CDN trades a little staleness for big latency and origin-load savings.' }
    ] });

  F('net-graphql', { title: 'GraphQL: ask for exactly the fields you need', sub: 'One request instead of several REST round trips.', noteTitle: 'QUERY',
    actors: [['c', 'laptop', 'mobile client', 'sky'], ['g', 'box', 'GraphQL server', 'gold'], ['u', 'server', 'users service', 'terra'], ['o', 'server', 'orders service', 'sage']],
    steps: [
      { t: 'REST: several endpoints, extra data', x: 'A profile screen needs user, last 3 orders and addresses: that is 3 REST calls, each returning fields the screen never uses (over-fetching), and later calls waiting on earlier ones.', m: [['c', 'u', 'GET /users/1', 'sky'], ['c', 'o', 'GET /users/1/orders', 'sky']], n: ['3 round trips', 'over-fetching'] },
      { t: 'GraphQL: one query describes the shape', x: 'The client posts a single query: <code>{ user(id:1){ name orders(last:3){ total } } }</code>. A typed <b>schema</b> defines what can be asked.', m: [['c', 'g', 'one query', 'sky']], n: ['single endpoint /graphql', 'client picks fields'] },
      { t: 'Resolvers fetch each field', x: 'The server runs a <b>resolver</b> per field, calling back-end services as needed (possibly in parallel), and assembles a response with <b>exactly</b> the requested shape.', m: [['g', 'u', 'user', 'gold'], ['g', 'o', 'orders', 'gold']], n: ['resolvers per field'] },
      { t: 'Costs to remember', x: 'The <b>N+1 problem</b> (one resolver call per list item) needs batching (DataLoader). HTTP caching is harder (all POST to one URL). Expensive or deeply nested queries need <b>depth/complexity limits</b>. Mutations change data; subscriptions stream updates. Great for varied clients; REST stays simpler for plain CRUD.', m: [['g', 'c', 'exact JSON', 'gold']], b: [['c', '1 round trip', 'ok']], n: ['batch with DataLoader', 'limit query depth'] }
    ] });

  F('net-grpc-protobuf', { title: 'gRPC: typed, binary, multiplexed RPC', sub: 'A .proto contract, generated clients, and HTTP/2 streams.', noteTitle: 'GRPC',
    actors: [['c', 'laptop', 'client stub', 'sky'], ['pb', 'box', 'protobuf binary', 'gold'], ['s', 'server', 'server impl', 'terra']],
    steps: [
      { t: 'Start from a contract', x: 'You define services and messages in a <b>.proto</b> file. Code generators produce typed client and server stubs for Go, Java, C#, Python... so calling a remote method looks like a local function call.', n: ['service Users { rpc Get(Id) returns (User) }'] },
      { t: 'Messages are binary and compact', x: '<b>Protocol Buffers</b> encode fields by number, not by name, in a compact binary format: smaller and faster to parse than JSON. Fields can be added later without breaking old readers (backward compatible).', m: [['c', 'pb', 'User{id:1}', 'sky']], b: [['pb', '~5x smaller', 'ok']], n: ['field numbers, not names'] },
      { t: 'HTTP/2 transport with streaming', x: 'Calls ride on <b>HTTP/2</b>: many multiplexed calls over one connection. Four shapes: unary, server-streaming, client-streaming and <b>bidirectional streaming</b>.', m: [['pb', 's', 'HTTP/2 stream', 'gold'], ['s', 'c', 'response / stream', 'terra']], n: ['unary + 3 streaming modes'] },
      { t: 'When to use it', x: 'Great for <b>internal service-to-service</b> calls: low latency, strong typing, deadlines and cancellation built in. Weak points: browsers cannot call it directly (need gRPC-Web), payloads are not human readable, and load balancing needs L7/HTTP2 awareness. Public APIs usually stay REST/JSON.', n: ['internal: gRPC', 'public: REST'] }
    ] });

  F('api-pagination', { title: 'Offset vs cursor pagination', sub: 'Why page 5000 gets slow, and why rows shift under you.', noteTitle: 'PAGING',
    actors: [['c', 'laptop', 'client', 'sky'], ['api', 'server', 'API', 'terra'], ['db', 'db', 'database', 'sage']],
    steps: [
      { t: 'Offset pagination', x: '<code>?page=500&limit=20</code> becomes <code>OFFSET 9980 LIMIT 20</code>. The database must <b>walk past 9980 rows</b> to return 20, so deep pages are slow: cost grows with the offset.', m: [['c', 'api', 'page 500', 'sky'], ['api', 'db', 'OFFSET 9980', 'terra']], b: [['db', 'scans 10,000 rows', 'bad']], n: ['O(offset) cost'] },
      { t: 'Rows shift while you page', x: 'If new items are inserted at the top between page 1 and page 2, offset-based paging shows some items <b>twice</b> (or skips one). Bad for live feeds.', b: [['c', 'duplicate item', 'warn']], n: ['unstable under writes'] },
      { t: 'Cursor (keyset) pagination', x: 'Return a <b>cursor</b> = the last item\'s sort key: <code>?after=2024-05-01_8841</code>. The query becomes <code>WHERE (created_at, id) &lt; (…) ORDER BY … LIMIT 20</code> and uses an index seek: <b>constant time</b> at any depth.', m: [['c', 'api', 'after=cursor', 'sky'], ['api', 'db', 'index seek', 'terra'], ['db', 'c', '20 rows + next cursor', 'sage']], b: [['db', 'index range', 'ok']], n: ['O(log n) per page', 'stable results'] },
      { t: 'Trade-offs', x: 'Cursors cannot jump to "page 37", and need a unique, indexed sort order (add the id as tie-breaker). Offset is fine for small admin tables. Return a <b>next_cursor</b> and keep it opaque (base64) so you can change internals later.', n: ['feeds, infinite scroll: cursor', 'admin grids: offset ok'], k: 'For large or live datasets, page by "where I stopped", not by "how many to skip".' }
    ] });

  F('db-acid-base', { title: 'ACID transaction: all or nothing', sub: 'Transfer 100 from account A to B.', noteTitle: 'TRANSFER',
    actors: [['app', 'laptop', 'app', 'sky'], ['tx', 'box', 'transaction', 'gold'], ['a', 'db', 'account A: 500', 'terra'], ['b', 'db', 'account B: 200', 'sage']],
    steps: [
      { t: 'BEGIN: group the steps', x: 'Two updates must succeed or fail together. A transaction wraps them as one logical unit: <b>Atomicity</b>.', m: [['app', 'tx', 'BEGIN', 'sky']], n: ['A: 500', 'B: 200'] },
      { t: 'Debit A, credit B', x: 'Subtract 100 from A, add 100 to B. Intermediate state (A=400, B=200) exists only <b>inside</b> the transaction. <b>Isolation</b> hides it from other sessions.', m: [['tx', 'a', '-100', 'terra'], ['tx', 'b', '+100', 'sage']], b: [['a', '400 (uncommitted)', 'warn'], ['b', '300 (uncommitted)', 'warn']], n: ['A: 400, B: 300', 'invisible to others'] },
      { t: 'Crash before commit? Roll back', x: 'If the server fails now, the write-ahead log lets recovery <b>undo</b> the partial work: A returns to 500. Nobody ever sees money disappear.', b: [['tx', 'ROLLBACK', 'bad'], ['a', '500', 'ok'], ['b', '200', 'ok']], n: ['atomic: none or all'] },
      { t: 'COMMIT makes it durable', x: 'On commit the log is flushed to disk first (<b>Durability</b>), then the changes are visible. <b>Consistency</b> means constraints (balance ≥ 0, FKs) hold before and after.', m: [['app', 'tx', 'COMMIT', 'sky']], b: [['a', '400', 'ok'], ['b', '300', 'ok']], n: ['A: 400, B: 300', 'survives a crash'] },
      { t: 'BASE for distributed stores', x: 'Many NoSQL systems relax ACID into <b>BASE</b>: Basically Available, Soft state, Eventually consistent. You gain availability and scale and take on reconciliation work in the application (sagas instead of one big transaction).', n: ['ACID: correctness first', 'BASE: availability first'], k: 'ACID = Atomic, Consistent, Isolated, Durable.' }
    ] });

  F('db-wal', { title: 'Write-ahead log: log first, data later', sub: 'How a database survives a crash without losing committed work.', noteTitle: 'WAL',
    actors: [['tx', 'laptop', 'transaction', 'sky'], ['log', 'disk', 'WAL (sequential)', 'gold'], ['buf', 'box', 'buffer pool (RAM)', 'terra'], ['dat', 'db', 'data files', 'sage']],
    steps: [
      { t: 'Change the page in memory', x: 'An UPDATE modifies a page in the <b>buffer pool</b> only. Writing the data file immediately would be a slow random write.', m: [['tx', 'buf', 'UPDATE', 'sky']], b: [['buf', 'dirty page', 'warn']], n: ['data file unchanged yet'] },
      { t: 'Append the change to the log', x: 'Before the commit is acknowledged, a compact record of the change is appended to the <b>write-ahead log</b> and <b>fsync</b>ed: a fast <b>sequential</b> write.', m: [['tx', 'log', 'redo/undo record', 'gold']], b: [['log', 'durable', 'ok']], n: ['LSN 1042: set A=400'], k: 'Rule: the log record must reach disk before the data page does.' },
      { t: 'Acknowledge the commit', x: 'The client is told "committed" once the log is on disk. The dirty page can be written lazily later.', b: [['tx', 'committed', 'ok']], n: ['commit = log flushed'] },
      { t: 'Crash and recovery', x: 'After a crash the buffer pool is gone. Recovery <b>replays the log</b> (REDO committed changes missing from the data files) and <b>undoes</b> uncommitted ones. <b>Checkpoints</b> record how far data files are up to date, so replay is short.', m: [['log', 'dat', 'redo committed', 'sage']], b: [['dat', 'consistent', 'ok']], n: ['ARIES: analysis, redo, undo'] },
      { t: 'The same idea everywhere', x: 'Logs also power <b>replication</b> (ship the WAL), <b>CDC</b>, Kafka (the log is the database), and LSM trees (memtable + WAL). Sequential append is the fastest thing a disk can do.', n: ['replication ships the log'] }
    ] });

  F('db-indexing', { title: 'LSM tree: fast writes by appending', sub: 'Memtable, immutable SSTables and compaction (Cassandra, RocksDB, LevelDB).', noteTitle: 'LSM',
    actors: [['w', 'laptop', 'writes', 'sky'], ['mem', 'box', 'memtable (RAM)', 'terra'], ['wal', 'disk', 'commit log', 'gold'], ['sst', 'db', 'SSTables on disk', 'sage']],
    steps: [
      { t: 'Write: log + memtable', x: 'A write is appended to a <b>commit log</b> (durability) and inserted into an in-memory sorted <b>memtable</b>. No random disk I/O, so writes are very fast.', m: [['w', 'wal', 'append', 'gold'], ['w', 'mem', 'insert', 'terra']], n: ['write path = sequential'] },
      { t: 'Flush to an immutable SSTable', x: 'When the memtable is full it is written to disk as a sorted, <b>immutable</b> file (SSTable) with a sparse index and a <b>Bloom filter</b>. A new empty memtable takes over.', m: [['mem', 'sst', 'flush sorted run', 'sage']], b: [['sst', 'SSTable L0', 'info']], n: ['never modify in place'] },
      { t: 'Read: check newest to oldest', x: 'A read looks in the memtable, then SSTables from newest to oldest. Bloom filters skip files that surely lack the key. Reads can touch several files (<b>read amplification</b>).', m: [['w', 'mem', 'GET key', 'sky'], ['mem', 'sst', 'then files', 'sage']], n: ['Bloom filter prunes files'] },
      { t: 'Compaction merges and cleans', x: 'Background <b>compaction</b> merges SSTables, drops overwritten values and <b>tombstones</b> (deletes), keeping the file count bounded. It costs I/O (<b>write amplification</b>) but keeps reads fast.', g: ['sst'], n: ['merge sort of runs', 'space reclaimed'] },
      { t: 'B+ tree vs LSM', x: '<b>B+ tree</b>: update in place, great read latency, higher write cost (random writes). <b>LSM</b>: great write throughput, more background work and tuning. Pick B+ tree for read-heavy OLTP (Postgres, MySQL); LSM for write-heavy, time-series and log data (Cassandra, HBase, RocksDB).', n: ['read-heavy: B+ tree', 'write-heavy: LSM'], k: 'LSM turns random writes into sequential ones and pays later in compaction.' }
    ] });

  F('db-olap-columnar', { title: 'Row store vs column store', sub: 'Analytics read few columns of many rows.', noteTitle: 'STORAGE',
    actors: [['q', 'laptop', 'SELECT avg(price)', 'terra'], ['row', 'db', 'row store', 'sky'], ['col', 'db', 'column store', 'sage']],
    steps: [
      { t: 'Row store keeps each row together', x: 'Great for OLTP: fetch or update one customer\'s full record with one read. But "average price over 100M rows" must read <b>every column</b> of every row from disk, mostly useless bytes.', m: [['q', 'row', 'scan all columns', 'terra']], b: [['row', 'reads 100% of data', 'bad']], n: ['good: single-row access', 'bad: wide scans'] },
      { t: 'Column store keeps each column together', x: 'Each column is stored as its own contiguous array. The query reads only the <b>price</b> column: for a 20-column table that is roughly 1/20 of the I/O.', m: [['q', 'col', 'read 1 column', 'sage']], b: [['col', 'reads 5% of data', 'ok']], n: ['only needed columns'] },
      { t: 'Compression and vectorised execution', x: 'Values in one column are similar, so they compress extremely well (run-length, dictionary, delta encoding), and the CPU processes them in tight SIMD batches. Typical analytical speed-ups: 10x-100x.', b: [['col', 'compressed', 'ok']], n: ['RLE / dictionary / delta', 'SIMD batches'] },
      { t: 'Trade-offs and the lake', x: 'Single-row inserts and updates are slower in column stores, so data lands via batches/streams. <b>Parquet/ORC</b> are columnar file formats for data lakes; Snowflake, BigQuery, Redshift, ClickHouse are columnar engines. <b>Lakehouse</b> = open file formats on object storage with warehouse-like tables.', n: ['OLTP -> row, OLAP -> column', 'Parquet / ORC files'], k: 'Store data the way you read it.' }
    ] });

  F('cache-eviction', { title: 'Eviction policies: LRU vs LFU vs FIFO', sub: 'Cache of 3 items; access sequence A B C A D. Who gets evicted when D arrives?', noteTitle: 'CACHE (cap 3)',
    actors: [['r', 'laptop', 'requests', 'sky'], ['c', 'box', 'cache', 'gold'], ['v', 'cloud', 'evicted', 'terra']],
    steps: [
      { t: 'The cache is full: [A, B, C]', x: 'A, B, C were loaded in that order, then <b>A was read again</b>, so A is recently and more frequently used. Now D arrives and something must go.', m: [['r', 'c', 'A B C A', 'sky']], b: [['c', 'A(2) B(1) C(1)', 'info']], n: ['A used twice', 'B and C once'] },
      { t: 'FIFO: evict the oldest inserted', x: 'First in, first out: evict <b>A</b>, even though it is the hottest item. Simple, but ignores usage.', m: [['c', 'v', 'A', 'terra']], b: [['v', 'A (bad choice)', 'bad']], n: ['FIFO evicts A'] },
      { t: 'LRU: evict the least recently used', x: 'Last use order: B (oldest), C, A. LRU evicts <b>B</b>. Works well when recent use predicts future use (temporal locality). Implemented with a hash map + doubly linked list in O(1).', m: [['c', 'v', 'B', 'terra']], b: [['v', 'B', 'ok']], n: ['LRU evicts B'] },
      { t: 'LFU: evict the least frequently used', x: 'Counts: A=2, B=1, C=1. LFU evicts one of the count-1 items (B or C, tie broken by age). Great for stable popularity, but old once-popular items linger and it needs aging.', m: [['c', 'v', 'B or C', 'terra']], b: [['v', 'B (tie-break)', 'ok']], n: ['LFU evicts a count-1 item'] },
      { t: 'In practice', x: 'Redis offers allkeys-lru, allkeys-lfu, volatile-ttl; <b>TTL</b> expiry removes stale entries regardless. Modern caches (Caffeine\'s <b>TinyLFU</b>, ARC) mix recency and frequency. Choose by access pattern, and always size the cache so the hit rate justifies it.', n: ['TTL + eviction together', 'measure the hit rate'], k: 'There is no best policy, only the best policy for your access pattern.' }
    ] });

  F('search-typeahead', { title: 'Typeahead: suggest completions as the user types', sub: 'A trie of popular queries, with the top results precomputed at each node.', noteTitle: 'AUTOCOMPLETE',
    actors: [['u', 'laptop', 'user types "ap"', 'sky'], ['cdn', 'box', 'edge / cache', 'gold'], ['svc', 'server', 'suggest service', 'terra'], ['trie', 'db', 'trie + top-k per node', 'sage']],
    steps: [
      { t: 'Offline: count queries, build a trie', x: 'Logs are aggregated (daily or streaming) into query frequencies. A <b>trie</b> stores queries char by char; <b>each node stores its top-k completions</b> so a lookup is just "walk to the prefix node".', m: [['svc', 'trie', 'build from logs', 'terra']], n: ['node "ap": top 5 queries'] },
      { t: 'User types, debounce requests', x: 'The client waits ~100-200 ms after the last keystroke (<b>debounce</b>) and cancels stale requests, to avoid a request per character.', m: [['u', 'cdn', 'GET /suggest?q=ap', 'sky']], n: ['debounce + cancel'] },
      { t: 'Serve from cache, else the trie', x: 'Short prefixes are hugely repeated, so the CDN/Redis answers most of them. On a miss the service walks the trie to node "ap" and returns its precomputed list in <b>O(prefix length)</b>.', m: [['cdn', 'svc', 'miss', 'gold'], ['svc', 'trie', 'node "ap"', 'terra'], ['trie', 'u', 'apple, app store, apartments…', 'sage']], b: [['u', 'suggestions', 'ok']], n: ['latency < 100 ms'] },
      { t: 'Ranking and freshness', x: 'Rank by popularity with <b>recency</b> and personalisation; filter offensive terms. Update the trie periodically (rebuild and swap) and patch trending queries faster. Shard the trie by prefix range for scale; keep it in memory.', n: ['shard by first letters', 'rebuild + atomic swap'], k: 'Precompute the answers so reads are a single lookup.' }
    ] });

  F('dist-consistency-models', { title: 'Consistency models: what a read may return', sub: 'Strong, sequential, causal, eventual: weaker guarantees are cheaper.', noteTitle: 'READS',
    actors: [['w', 'laptop', 'writer', 'sky'], ['p', 'db', 'primary', 'terra'], ['r', 'db', 'replica', 'gold'], ['rd', 'laptop', 'reader', 'sage']],
    steps: [
      { t: 'Write acknowledged on the primary', x: 'The writer sets x = 5 and gets an OK. The primary ships the change to the replica <b>asynchronously</b>, taking some milliseconds.', m: [['w', 'p', 'x = 5', 'sky'], ['p', 'r', 'replicating…', 'terra']], b: [['p', 'x=5', 'ok'], ['r', 'x=4 (old)', 'warn']], n: ['replica lags'] },
      { t: 'Eventual consistency', x: 'A reader hitting the replica right now may still see <b>x = 4</b>. If no more writes happen, all replicas <b>eventually</b> converge. Fast and available, but stale reads are possible.', m: [['rd', 'r', 'read x', 'sage'], ['r', 'rd', '4 (stale)', 'gold']], n: ['allowed under eventual'] },
      { t: 'Stronger: read-your-writes and monotonic reads', x: '<b>Read-your-writes</b>: after you write, you see your write (route your reads to the primary or track a version). <b>Monotonic reads</b>: you never go back in time to older data.', m: [['rd', 'p', 'read x', 'sage'], ['p', 'rd', '5', 'terra']], b: [['rd', 'sees own write', 'ok']], n: ['session guarantees'] },
      { t: 'Causal and strong (linearizable)', x: '<b>Causal</b>: if B depends on A, everyone sees A before B (comment replies after the post). <b>Linearizable</b>: operations appear to happen in one global real-time order, as if there were one copy; needs consensus or quorums, adding latency.', n: ['strong = slowest, safest', 'eventual = fastest'], k: 'Choose the weakest model your feature can tolerate; payments need strong, likes counts do not.' }
    ] });

  F('dist-logical-clocks', { title: 'Lamport timestamps: order events without a shared clock', sub: 'Each process keeps a counter; messages carry it and receivers jump ahead.', noteTitle: 'COUNTERS',
    actors: [['p1', 'chip', 'process P1', 'sky'], ['p2', 'chip', 'process P2', 'sage']],
    steps: [
      { t: 'Wall clocks cannot be trusted', x: 'Machines disagree about the time (clock skew), so "which happened first?" cannot use timestamps. Lamport clocks capture only <b>causal order</b> ("happened-before").', b: [['p1', 'L = 0', 'info'], ['p2', 'L = 0', 'info']], n: ['each process: counter L'] },
      { t: 'Local event: increment', x: 'Before each local event or send, the process does <b>L = L + 1</b>. P1 does two events: L becomes 2.', b: [['p1', 'L = 2', 'ok'], ['p2', 'L = 0', 'info']], n: ['P1: L=2'] },
      { t: 'Send carries the timestamp', x: 'P1 sends a message stamped <b>2</b> (after incrementing to 3, stamp 3).', m: [['p1', 'p2', 'msg, L=3', 'sky']], b: [['p1', 'L = 3', 'ok']], n: ['message carries L=3'] },
      { t: 'Receive: take the max, then +1', x: 'P2 had L = 0. On receive: <b>L = max(local, msg) + 1 = 4</b>. So the receive is stamped after the send.', b: [['p2', 'L = 4', 'ok']], n: ['P2: max(0, 3) + 1 = 4'], k: 'If A happened-before B then L(A) < L(B). The reverse does not hold.' },
      { t: 'Limits and vector clocks', x: 'Equal-or-less timestamps do not prove ordering: Lamport cannot tell whether two events are <b>concurrent</b>. <b>Vector clocks</b> keep one counter per process and can detect concurrent updates (conflicts), as Dynamo-style stores do. <b>Hybrid logical clocks</b> combine wall time and counters.', n: ['vector clock: [n1, n2, n3]', 'detects concurrency'] }
    ] });

  F('dist-locks', { title: 'Distributed lock and the fencing token', sub: 'A lock with a lease can expire while its holder is paused.', noteTitle: 'LOCK',
    actors: [['c1', 'laptop', 'client 1', 'sky'], ['lk', 'lock', 'lock service', 'gold'], ['c2', 'laptop', 'client 2', 'terra'], ['st', 'db', 'storage', 'sage']],
    steps: [
      { t: 'Client 1 takes a lease', x: 'A lock service (ZooKeeper, etcd, Redis) grants client 1 the lock with a <b>TTL</b> so a crashed holder cannot block everyone forever.', m: [['c1', 'lk', 'acquire (TTL 10s)', 'sky'], ['lk', 'c1', 'granted, token 33', 'gold']], n: ['lease = TTL', 'token 33'] },
      { t: 'Client 1 stalls', x: 'A long garbage-collection pause (or network delay) freezes client 1 longer than the TTL. The lease <b>expires</b> while client 1 still believes it owns the lock.', b: [['c1', 'paused (GC)', 'warn'], ['lk', 'lease expired', 'bad']], n: ['client 1 thinks it holds the lock'] },
      { t: 'Client 2 gets the lock', x: 'The service grants the lock to client 2 with a <b>higher token (34)</b>. Client 2 writes to storage.', m: [['c2', 'lk', 'acquire', 'terra'], ['lk', 'c2', 'granted, token 34', 'gold'], ['c2', 'st', 'write (token 34)', 'terra']], n: ['token 34 accepted'] },
      { t: 'Client 1 wakes up and writes', x: 'Without protection client 1 would overwrite client 2\'s data. With <b>fencing tokens</b> storage remembers the highest token seen (34) and <b>rejects</b> token 33.', m: [['c1', 'st', 'write (token 33)', 'sky']], b: [['st', 'reject: stale token', 'ok']], n: ['storage checks token >= max'], k: 'A lock alone is not safe; the resource must verify a monotonically increasing token.' },
      { t: 'Practical advice', x: 'Prefer avoiding locks: use idempotent operations, optimistic concurrency (version columns) or a single-writer queue. If you need leader election or mutual exclusion, use a consensus-backed service (etcd/ZooKeeper), not a single Redis node.', n: ['avoid locks when possible'] }
    ] });

  F('dist-clock-skew', { title: 'Clock skew breaks last-write-wins', sub: 'Two nodes disagree about time; the "newer" write loses data.', noteTitle: 'TIMESTAMPS',
    actors: [['a', 'laptop', 'client A', 'sky'], ['n1', 'db', 'node 1 (clock +2s)', 'terra'], ['n2', 'db', 'node 2 (accurate)', 'sage'], ['b', 'laptop', 'client B', 'gold']],
    steps: [
      { t: 'LWW picks the highest timestamp', x: 'Many replicated stores resolve conflicting writes by <b>last-write-wins</b>: the value with the larger timestamp survives.', n: ['rule: keep max(timestamp)'] },
      { t: 'A writes first, via a fast clock', x: 'Client A writes x = "red" at real time 10:00:00 through node 1 whose clock is 2 s ahead: stamped <b>10:00:02</b>.', m: [['a', 'n1', 'x=red @10:00:02', 'sky']], n: ['real 10:00:00', 'stamped 10:00:02'] },
      { t: 'B writes later, via an accurate clock', x: 'Client B writes x = "blue" at real time 10:00:01 through node 2: stamped <b>10:00:01</b>, which is a <b>smaller</b> number even though it happened later.', m: [['b', 'n2', 'x=blue @10:00:01', 'gold']], n: ['real 10:00:01', 'stamped 10:00:01'] },
      { t: 'The newer write is silently discarded', x: 'On merge, "red" (…:02) beats "blue" (…:01). B\'s later update is <b>lost</b> with no error.', b: [['n1', 'x = red', 'bad'], ['n2', 'x = red', 'bad']], n: ['lost update'] },
      { t: 'Mitigations', x: 'Run <b>NTP</b>/PTP and monitor skew; use <b>vector clocks</b> or version numbers to detect conflicts; use <b>CRDTs</b> that merge deterministically; or use <b>TrueTime</b> style bounded uncertainty (Spanner) and wait out the uncertainty window. Never rely on wall clocks for ordering across machines.', n: ['logical clocks > wall clocks'], k: 'Time is not a reliable ordering across machines.' }
    ] });

  F('dist-hinted-handoff-read-repair', { title: 'Hinted handoff and read repair', sub: 'How Dynamo-style stores heal after a node was down.', noteTitle: 'HEALING',
    actors: [['c', 'laptop', 'client', 'sky'], ['co', 'box', 'coordinator', 'gold'], ['n2', 'db', 'replica 2 (down)', 'terra'], ['n3', 'db', 'replica 3', 'sage']],
    steps: [
      { t: 'A replica is down during a write', x: 'The key should live on 3 replicas. Replica 2 is unreachable. With a write quorum of 2 the write can still succeed.', m: [['c', 'co', 'write k', 'sky'], ['co', 'n3', 'write', 'gold'], ['co', 'n2', 'timeout', 'terra']], b: [['n2', 'down', 'bad']], n: ['W = 2 of 3 satisfied'] },
      { t: 'Hinted handoff', x: 'The coordinator (or a neighbour) stores a <b>hint</b>: "this write belongs to replica 2". When replica 2 comes back the hint is <b>replayed</b> to it, closing the gap quickly.', b: [['co', 'hint for n2', 'info']], n: ['hint buffered with TTL'] },
      { t: 'Replica returns: replay hints', x: 'Once replica 2 is healthy again, hints are delivered. Hints are best-effort (they expire), so they are not the only repair mechanism.', m: [['co', 'n2', 'replay hint', 'gold']], b: [['n2', 'caught up', 'ok']], n: ['hints delivered'] },
      { t: 'Read repair on the read path', x: 'A read asks several replicas. If one returns an <b>older version</b>, the coordinator returns the newest to the client and writes it back to the stale replica in the background.', m: [['c', 'co', 'read k', 'sky'], ['co', 'n3', 'v2', 'sage'], ['co', 'n2', 'v1 (stale)', 'terra']], b: [['n2', 'repaired to v2', 'ok']], n: ['newest version wins'] },
      { t: 'Anti-entropy for the rest', x: 'Rarely read data is never repaired by reads, so a background job compares replicas with <b>Merkle trees</b> and syncs differences. Together these three mechanisms give <b>eventual consistency</b> without blocking writes.', n: ['hints + read repair + Merkle sync'] }
    ] });

  F('dist-crdts', { title: 'CRDT counter: merge without conflicts', sub: 'Replicas update independently and still converge. Example: a grow-only counter (G-Counter).', noteTitle: 'G-COUNTER',
    actors: [['a', 'db', 'replica A [A:0, B:0]', 'sky'], ['b', 'db', 'replica B [A:0, B:0]', 'sage']],
    steps: [
      { t: 'Each replica owns one slot', x: 'The counter is a vector with one entry per replica. A replica only ever <b>increments its own slot</b>, so replicas never write the same cell.', b: [['a', '[A:0, B:0]', 'info'], ['b', '[A:0, B:0]', 'info']], n: ['value = sum of slots'] },
      { t: 'Concurrent increments while partitioned', x: 'A does +2 and B does +3 with no communication. Neither needs to coordinate or lock.', b: [['a', '[A:2, B:0]', 'ok'], ['b', '[A:0, B:3]', 'ok']], n: ['A value 2', 'B value 3'] },
      { t: 'Merge = element-wise maximum', x: 'When they exchange state, each takes the <b>max of every slot</b>: [A:2, B:3]. The merge is commutative, associative and idempotent, so order and duplicate deliveries do not matter.', m: [['a', 'b', 'state', 'sky'], ['b', 'a', 'state', 'sage']], b: [['a', '[A:2, B:3]', 'ok'], ['b', '[A:2, B:3]', 'ok']], n: ['value = 5 on both'], k: 'A CRDT merge is a join in a semilattice, which guarantees convergence.' },
      { t: 'Richer CRDTs', x: '<b>PN-Counter</b> (two G-counters) supports decrements; <b>OR-Set</b> handles add/remove; <b>LWW-Register</b> and sequence CRDTs (RGA, Yjs, Automerge) power collaborative editing. Trade-off: metadata growth and limited semantics versus the freedom to work offline and merge later.', n: ['used in Redis Enterprise, Riak,', 'Figma, collaborative editors'] }
    ] });

  F('dist-unique-ids', { title: 'Snowflake IDs: unique, sortable, no coordination', sub: 'A 64-bit ID built from time, machine and sequence.', noteTitle: 'BITS',
    actors: [['t', 'chip', 'timestamp (41 bits)', 'sky'], ['m', 'chip', 'machine id (10 bits)', 'gold'], ['s', 'chip', 'sequence (12 bits)', 'sage'], ['id', 'box', '64-bit ID', 'terra']],
    steps: [
      { t: 'Why not auto-increment?', x: 'A single DB counter is a bottleneck and single point of failure; UUIDv4s are unique but 128 bits, random and ruin index locality. We want IDs that are unique across machines, compact and <b>roughly time-sortable</b>.', n: ['unique + sortable + fast'] },
      { t: 'Compose the ID from three parts', x: '41 bits of <b>milliseconds since a custom epoch</b> (about 69 years), 10 bits of <b>machine ID</b> (1024 workers), 12 bits of <b>per-millisecond sequence</b> (4096 IDs per ms per machine).', m: [['t', 'id', 'time', 'sky'], ['m', 'id', 'worker', 'gold'], ['s', 'id', 'counter', 'sage']], n: ['41 + 10 + 12 = 63 bits + sign'] },
      { t: 'Generate locally, no network', x: 'Each machine takes current time, its own worker ID and increments the sequence within the same millisecond. If the sequence overflows it waits for the next millisecond. No coordination means high throughput.', b: [['id', '4M IDs/s per node', 'ok']], n: ['local generation'] },
      { t: 'Gotchas', x: 'IDs sort by time because time is in the high bits, which keeps B-tree inserts mostly sequential. Danger: <b>clock going backwards</b> (NTP step) can duplicate IDs, so the generator must refuse or wait. Worker IDs must be assigned uniquely (ZooKeeper, config). Variants: ULID, UUIDv7, Instagram/Discord IDs.', n: ['guard against clock rollback', 'assign worker ids carefully'] }
    ] });

  F('conc-worker-pools', { title: 'Thread pool: reuse workers, bound concurrency', sub: 'A queue of tasks and a fixed set of workers.', noteTitle: 'POOL',
    actors: [['c', 'laptop', 'submit tasks', 'sky'], ['q', 'box', 'task queue', 'gold'], ['w1', 'chip', 'worker 1', 'terra'], ['w2', 'chip', 'worker 2', 'sage']],
    steps: [
      { t: 'Thread per request does not scale', x: 'Creating a thread per task costs memory (MBs of stack) and creation time, and thousands of threads thrash the scheduler.', n: ['unbounded threads = overload'] },
      { t: 'Fixed pool of workers', x: 'Start N workers once (often ≈ number of cores for CPU work). Tasks are placed in a <b>queue</b>.', m: [['c', 'q', 'task 1..6', 'sky']], b: [['q', '6 queued', 'info']], n: ['N = 2 workers'] },
      { t: 'Workers pull and run', x: 'Each idle worker takes the next task, runs it and returns for another. Concurrency never exceeds N, protecting the CPU and downstream services.', m: [['q', 'w1', 'task 1', 'gold'], ['q', 'w2', 'task 2', 'gold']], b: [['w1', 'running', 'ok'], ['w2', 'running', 'ok']], n: ['2 running, 4 waiting'] },
      { t: 'Sizing and rejection', x: 'CPU-bound: threads ≈ cores. I/O-bound: more threads (cores × (1 + wait/compute)) or use async I/O. Choose a <b>bounded queue</b> and a rejection policy (block, drop, run in caller) to apply <b>back pressure</b> instead of running out of memory. Separate pools per workload (<b>bulkhead</b>) so one slow dependency cannot starve others.', b: [['q', 'bounded + reject', 'warn']], n: ['bounded queue', 'one pool per workload'] }
    ] });

  F('conc-race-mutex', { title: 'Race condition and the mutex fix', sub: 'Two threads increment a counter: read, add, write is not atomic.', noteTitle: 'counter',
    actors: [['t1', 'chip', 'thread 1', 'sky'], ['m', 'cube', 'counter = 5', 'gold'], ['t2', 'chip', 'thread 2', 'terra'], ['lk', 'lock', 'mutex', 'ink']],
    steps: [
      { t: 'Both read 5', x: '<code>counter++</code> is really three steps: read, add 1, write. Both threads read the value 5 before either writes.', m: [['m', 't1', 'read 5', 'gold'], ['m', 't2', 'read 5', 'gold']], n: ['T1 has 5', 'T2 has 5'] },
      { t: 'Both write 6: one update lost', x: 'Each computes 6 and writes 6. The correct result is 7. This is a <b>race condition</b>: the outcome depends on thread timing, and it appears only sometimes, which makes it hard to debug.', m: [['t1', 'm', 'write 6', 'sky'], ['t2', 'm', 'write 6', 'terra']], b: [['m', '6 (should be 7)', 'bad']], n: ['lost update'] },
      { t: 'Protect the critical section with a mutex', x: 'Only the thread holding the <b>mutex</b> may run the read-modify-write. Thread 2 must wait until thread 1 unlocks.', m: [['t1', 'lk', 'lock', 'sky']], b: [['t1', 'in critical section', 'ok'], ['t2', 'blocked', 'warn']], n: ['mutual exclusion'] },
      { t: 'Result is correct, with a cost', x: 'The two increments now run one after the other: 5 → 6 → 7. Locks serialise work (contention) and bring <b>deadlock</b> risks. Alternatives: <b>atomic operations</b> (fetch-and-add), immutable data, message passing, or thread-local state with a final merge. A <b>semaphore</b> allows N holders; a <b>monitor</b> bundles lock + condition variables.', m: [['t2', 'lk', 'lock after unlock', 'terra']], b: [['m', '7', 'ok']], n: ['atomics for simple counters'] }
    ] });

  F('conc-deadlock', { title: 'Deadlock from lock ordering', sub: 'Two threads each hold one lock and wait for the other.', noteTitle: 'LOCKS',
    actors: [['t1', 'chip', 'thread 1', 'sky'], ['la', 'lock', 'lock A', 'gold'], ['lb', 'lock', 'lock B', 'gold'], ['t2', 'chip', 'thread 2', 'terra']],
    steps: [
      { t: 'Each takes a different lock first', x: 'Thread 1 locks A; thread 2 locks B. So far fine.', m: [['t1', 'la', 'lock A', 'sky'], ['t2', 'lb', 'lock B', 'terra']], b: [['la', 'held by T1', 'info'], ['lb', 'held by T2', 'info']], n: ['T1: A', 'T2: B'] },
      { t: 'Each now wants the other', x: 'Thread 1 requests B (held by 2) and thread 2 requests A (held by 1). Neither can proceed and neither will release.', m: [['t1', 'lb', 'wants B', 'sky'], ['t2', 'la', 'wants A', 'terra']], b: [['t1', 'waiting', 'bad'], ['t2', 'waiting', 'bad']], n: ['circular wait'] },
      { t: 'The four conditions (Coffman)', x: 'Deadlock needs all of: <b>mutual exclusion</b>, <b>hold and wait</b>, <b>no preemption</b>, <b>circular wait</b>. Break any one and it cannot happen.', n: ['break one condition'] },
      { t: 'Prevention in practice', x: '<b>Lock ordering</b>: always take A before B in every code path (breaks circular wait). <b>tryLock with timeout</b> and back off. Hold locks for the shortest time, never call unknown code while holding one. Databases detect cycles and abort a victim transaction. <b>Livelock</b> = threads keep reacting but make no progress; <b>starvation</b> = one thread never gets the resource.', b: [['t1', 'A then B', 'ok'], ['t2', 'A then B', 'ok']], n: ['global lock order'], k: 'Consistent lock ordering is the simplest deadlock prevention.' }
    ] });

  F('conc-producer-consumer', { title: 'Producer-consumer with a bounded buffer', sub: 'Decouple fast producers from slow consumers, and push back when full.', noteTitle: 'BUFFER',
    actors: [['p', 'chip', 'producer', 'sky'], ['q', 'box', 'bounded queue (cap 3)', 'gold'], ['c', 'chip', 'consumer', 'terra']],
    steps: [
      { t: 'Producer adds items', x: 'The producer puts work items into a shared queue, and the consumer takes them out. The queue absorbs bursts so the two do not have to run at the same speed.', m: [['p', 'q', 'item', 'sky']], b: [['q', '1 / 3', 'info']], n: ['size 1 of 3'] },
      { t: 'Consumer is slower', x: 'The queue fills up: 3 of 3.', m: [['p', 'q', 'item', 'sky'], ['p', 'q', 'item', 'sky']], b: [['q', '3 / 3 FULL', 'warn']], n: ['size 3 of 3'] },
      { t: 'Back pressure: producer blocks', x: 'A <b>bounded</b> queue forces the producer to <b>wait</b> (or get an error) until space frees up. That slows the source to match capacity instead of exhausting memory.', b: [['p', 'blocked', 'warn']], n: ['block / drop / reject'] },
      { t: 'Consumer frees a slot, producer resumes', x: 'The consumer takes an item, signalling "not full"; the producer wakes. Implementation: a mutex plus <b>two condition variables</b> (not-full, not-empty) or two semaphores. In distributed systems this role is played by Kafka/SQS with consumer lag as the signal.', m: [['q', 'c', 'item', 'gold']], b: [['p', 'running', 'ok'], ['q', '2 / 3', 'info']], n: ['signals: not-full / not-empty'], k: 'Unbounded queues just move the failure from "slow" to "out of memory".' }
    ] });

  F('conc-locking', { title: 'Optimistic vs pessimistic locking', sub: 'Lock first, or check at commit time?', noteTitle: 'ROW (version 7)',
    actors: [['a', 'laptop', 'user A', 'sky'], ['db', 'db', 'row: stock=10, v=7', 'gold'], ['b', 'laptop', 'user B', 'terra']],
    steps: [
      { t: 'Pessimistic: lock the row', x: '<code>SELECT … FOR UPDATE</code> locks the row until commit. User B must <b>wait</b>. Safe when conflicts are common, but it holds locks across user think-time and risks deadlocks and low throughput.', m: [['a', 'db', 'SELECT FOR UPDATE', 'sky']], b: [['b', 'waits for lock', 'warn']], n: ['assume conflict'] },
      { t: 'Optimistic: read the version, no lock', x: 'Both users read stock = 10 with <b>version 7</b> and edit locally. Nothing is blocked.', m: [['db', 'a', 'stock=10, v=7', 'gold'], ['db', 'b', 'stock=10, v=7', 'gold']], n: ['assume no conflict'] },
      { t: 'First writer wins', x: 'A updates with a guard: <code>UPDATE … SET stock=9, v=8 WHERE id=1 AND v=7</code>. One row changed → success; version is now 8.', m: [['a', 'db', 'UPDATE … WHERE v=7', 'sky']], b: [['db', 'stock=9, v=8', 'ok']], n: ['1 row affected'] },
      { t: 'Second writer is rejected and retries', x: 'B runs the same guarded update with v=7. <b>Zero rows</b> match, so B knows someone else changed the data: re-read and retry (or tell the user). No lost update, and no long-held locks.', m: [['b', 'db', 'UPDATE … WHERE v=7', 'terra']], b: [['b', '0 rows: conflict', 'bad']], n: ['retry with v=8'], k: 'Use optimistic locking when conflicts are rare; pessimistic when they are frequent and costly to redo.' }
    ] });

  F('conc-mvcc', { title: 'MVCC: readers do not block writers', sub: 'Keep multiple versions of each row; every transaction reads a consistent snapshot.', noteTitle: 'VERSIONS',
    actors: [['r', 'laptop', 'reader txn (snapshot t=10)', 'sky'], ['row', 'db', 'row versions', 'gold'], ['w', 'laptop', 'writer txn (t=12)', 'terra']],
    steps: [
      { t: 'The reader takes a snapshot', x: 'Transaction R starts at time 10 and will see only data committed <b>up to time 10</b>. The row currently has one version: balance = 100 (created at t=5).', m: [['r', 'row', 'read balance', 'sky']], b: [['row', 'v1: 100 (t=5)', 'info']], n: ['R snapshot = 10'] },
      { t: 'A writer creates a new version', x: 'Writer W updates balance to 150. Instead of overwriting, the database adds <b>version 2</b> (created t=12) and marks version 1 as superseded. No lock on the old version.', m: [['w', 'row', 'set 150', 'terra']], b: [['row', 'v1: 100, v2: 150', 'info']], n: ['v2 created at t=12'] },
      { t: 'The reader still sees its snapshot', x: 'R reads again and gets <b>100</b>: version 2 is newer than its snapshot, so it is invisible. R was never blocked and sees a consistent view (<b>snapshot isolation</b>).', m: [['row', 'r', '100 (v1)', 'gold']], b: [['r', 'sees 100', 'ok']], n: ['readers never wait'] },
      { t: 'Cleanup and conflicts', x: 'Old versions are garbage-collected when no snapshot needs them (<b>VACUUM</b> in Postgres, undo logs in InnoDB), so long transactions bloat storage. Two writers changing the same row still conflict (first-committer-wins). MVCC powers Postgres, MySQL InnoDB, Oracle and CockroachDB.', n: ['VACUUM removes dead versions', 'write skew still possible'], k: 'Readers and writers do not block each other; the price is version storage and cleanup.' }
    ] });

  F('conc-lockfree-immutable', { title: 'Compare-and-swap: update without a lock', sub: 'CAS succeeds only if the value is still what you expected.', noteTitle: 'ATOMIC',
    actors: [['t1', 'chip', 'thread 1', 'sky'], ['v', 'cube', 'shared value = 5', 'gold'], ['t2', 'chip', 'thread 2', 'terra']],
    steps: [
      { t: 'Read the current value', x: 'Both threads read 5 and plan to write 6. No lock is taken.', m: [['v', 't1', 'read 5', 'gold'], ['v', 't2', 'read 5', 'gold']], n: ['expected = 5'] },
      { t: 'Thread 1: CAS(5, 6) succeeds', x: 'The CPU instruction atomically checks "is it still 5?" and, if so, writes 6. It was, so thread 1 wins.', m: [['t1', 'v', 'CAS(5 -> 6)', 'sky']], b: [['v', '6', 'ok'], ['t1', 'success', 'ok']], n: ['value = 6'] },
      { t: 'Thread 2: CAS(5, 6) fails', x: 'The value is no longer 5, so the CAS fails <b>without changing anything</b>.', m: [['t2', 'v', 'CAS(5 -> 6)', 'terra']], b: [['t2', 'failed: value is 6', 'bad']], n: ['no write happened'] },
      { t: 'Retry loop', x: 'Thread 2 re-reads (6) and retries CAS(6, 7). This <b>lock-free</b> retry loop never blocks other threads, so a stalled thread cannot hold everyone up. Caveats: the <b>ABA problem</b> (value changes 5 → 9 → 5 and the CAS is fooled; fix with version stamps), contention under heavy load, and trickiness of lock-free structures. Also consider <b>immutable</b> data: nothing to lock if nothing changes.', m: [['t2', 'v', 'CAS(6 -> 7)', 'terra']], b: [['v', '7', 'ok']], n: ['AtomicInteger, ConcurrentQueue'], k: 'Atomics beat locks for small shared values; keep complex state immutable or confined to one thread.' }
    ] });
})();
