/* SYSTEM DESIGN lessons */
(function () {
  var V = window.ARCVIZ; if (!V) return;

  /* ---------- Load balancing ---------- */
  V.lesson('sdlab', 'scale-load-balancing', {
    title: 'Load balancer: one entry, many servers',
    sub: 'Spread requests, survive a failed server, and scale by adding machines.',
    grid: [0, 0, 8, 8],
    legend: [['request', 'gold'], ['healthy', 'sky'], ['down', 'ink']],
    learn: [['Why one server is a bottleneck and a single point of failure', 0], ['What the load balancer does', 1], ['Round robin vs least connections', 2], ['Health checks and failover', 4]],
    ents: {
      us: { kind: 'person', x: 0.8, y: 4, tint: 'cream', label: 'users', lp: 'bottom', show: 1 },
      lb: { kind: 'box', x: 3.4, y: 4, w: 1.4, d: 2, h: 14, tint: 'terra', label: 'load balancer', lp: 'bottom', show: 0 },
      s1: { kind: 'server', x: 7, y: 1.6, w: 1.2, d: 1.2, n: 2, tint: 'sky', label: 'server 1', lp: 'right', show: 1 },
      s2: { kind: 'server', x: 7, y: 4, w: 1.2, d: 1.2, n: 2, tint: 'sky', label: 'server 2', lp: 'right', show: 0 },
      s3: { kind: 'server', x: 7, y: 6.4, w: 1.2, d: 1.2, n: 2, tint: 'sky', label: 'server 3', lp: 'right', show: 0 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['STATE', '1 server, no balancer'], show: 1 }
    },
    lines: { l0: { a: 'us', b: 's1', dash: 1, za: 6, zb: 6 }, l1: { a: 'us', b: 'lb', flow: 1, za: 6, zb: 6 }, l2: { a: 'lb', b: 's1', flow: 1, za: 6, zb: 6 }, l3: { a: 'lb', b: 's2', flow: 1, za: 6, zb: 6 }, l4: { a: 'lb', b: 's3', flow: 1, za: 6, zb: 6 } },
    steps: [
      { tag: 'Setup', title: 'The problem: one server', short: 'Problem',
        text: 'All traffic goes to one server. Once it hits its CPU or connection limit, users see slowness, and if it dies the whole site is down: a <b>single point of failure</b>. Buying a bigger machine (vertical scaling) has a ceiling.',
        do: [['line', 'l0'], ['glow', 's1'], ['badge', 's1', 'overloaded', 'bad'], ['send', 'us', 's1', { label: 'req', tint: 'gold' }], ['send', 'us', 's1', { label: 'req', tint: 'gold', delay: 250 }], ['send', 'us', 's1', { label: 'req', tint: 'gold', delay: 500 }]] },
      { tag: 'Concept', title: 'Add a load balancer and more servers', short: 'Add LB',
        text: 'Clients now talk to <b>one address</b>: the load balancer. It forwards each request to one of several identical servers behind it. To handle more traffic you simply add servers: <b>horizontal scaling</b>.',
        key: 'Servers should be stateless (session data in a shared store), so any server can handle any request.',
        do: [['unline', 'l0'], ['show', 'lb', 's2', 's3'], ['badge', 's1', ''], ['line', 'l1'], ['line', 'l2'], ['line', 'l3'], ['line', 'l4'], ['glow', 'lb'], ['note', 'info', ['STATE', 'LB + 3 servers', 'policy: round robin']]] },
      { tag: 'Concept', title: 'Round robin', short: 'Round robin',
        text: '<b>Round robin</b> hands requests to servers in rotation: 1, 2, 3, 1, 2, 3. It is simple and works well when requests cost about the same. <b>Weighted</b> round robin gives bigger machines a larger share.',
        do: [['send', 'us', 'lb', { label: 'req 1', tint: 'gold', ms: 600 }], ['send', 'lb', 's1', { label: 'req 1', tint: 'gold', delay: 600, ms: 700 }], ['send', 'us', 'lb', { label: 'req 2', tint: 'gold', ms: 600, delay: 700 }], ['send', 'lb', 's2', { label: 'req 2', tint: 'gold', delay: 1300, ms: 700 }], ['send', 'us', 'lb', { label: 'req 3', tint: 'gold', ms: 600, delay: 1400 }], ['send', 'lb', 's3', { label: 'req 3', tint: 'gold', delay: 2000, ms: 700 }]] },
      { tag: 'Detail', title: 'Smarter policies', short: 'Policies',
        text: '<b>Least connections</b> sends to the server with the fewest active requests, which suits long or uneven requests. <b>IP hash</b> / consistent hashing keeps the same client on the same server (useful for caches or sticky sessions). A <b>layer-7</b> balancer can also route by URL path or header.',
        do: [['glow', 'lb'], ['note', 'info', ['POLICIES', 'round robin', 'least connections', 'ip hash', 'weighted']]] },
      { tag: 'Result', title: 'Health checks: a server dies', short: 'Failover',
        text: 'The balancer pings each server (for example <b>GET /health</b>) every few seconds. Server 2 stops answering, so it is marked <b>unhealthy</b> and removed from rotation. Users never see the failure; remaining servers absorb the traffic.',
        key: 'Remember: the load balancer itself must not become the new single point of failure, so run it as a redundant pair.',
        do: [['tint', 's2', 'ink'], ['badge', 's2', 'DOWN', 'bad'], ['unline', 'l3'], ['send', 'lb', 's2', { label: '/health', tint: 'lilac', ms: 700 }], ['send', 'us', 'lb', { label: 'req', tint: 'gold', delay: 900, ms: 600 }], ['send', 'lb', 's3', { label: 'req', tint: 'gold', delay: 1500, ms: 700 }], ['note', 'info', ['STATE', 'server 2 unhealthy', 'traffic → server 1, 3']]] }
    ]
  });

  /* ---------- Cache-aside ---------- */
  V.lesson('sdlab', 'cache-levels-strategies', {
    title: 'Cache-aside: read path and write path',
    sub: 'The app asks the cache first, falls back to the database, and keeps the cache honest on writes.',
    grid: [0, 0, 8, 8],
    legend: [['app', 'sky'], ['cache', 'gold'], ['database', 'lilac']],
    learn: [['What a cache hit and miss are', 1], ['How the app fills the cache', 2], ['Why we invalidate on write', 4], ['What TTL is for', 5]],
    ents: {
      app: { kind: 'server', x: 1.4, y: 4, w: 1.3, d: 1.3, n: 2, tint: 'sky', label: 'app', lp: 'bottom', show: 1 },
      ca: { kind: 'box', x: 4.6, y: 1.8, w: 1.6, d: 1.6, h: 12, tint: 'gold', label: 'cache (Redis)', lp: 'top', show: 1 },
      db: { kind: 'db', x: 6.8, y: 6.2, w: 1.5, h: 32, tint: 'lilac', label: 'database', lp: 'bottom', show: 1 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['CACHE', '(empty)'], show: 1 },
      lg: { kind: 'note', x: 16, y: 372, head: 1, lines: ['LAST OP', 'none'], show: 1 }
    },
    lines: { a1: { a: 'app', b: 'ca', flow: 1, za: 6, zb: 6 }, a2: { a: 'app', b: 'db', dash: 1, za: 6, zb: 10 } },
    steps: [
      { tag: 'Setup', title: 'Why a cache', short: 'Why',
        text: 'Reading from the database is slow (disk, network, queries). A cache keeps hot data in <b>memory</b>, so repeated reads are answered in about a millisecond. In <b>cache-aside</b> (lazy loading) the <b>application</b> manages the cache; the cache and database never talk to each other.',
        do: [['line', 'a1'], ['line', 'a2'], ['glow', 'ca']] },
      { tag: 'Concept', title: 'First read: cache miss', short: 'Miss',
        text: 'The app wants <b>user:42</b>. It asks the cache first and gets <b>nothing</b>: a <b>cache miss</b>.',
        do: [['send', 'app', 'ca', { label: 'GET user:42', tint: 'gold', ms: 800 }], ['send', 'ca', 'app', { label: 'miss', tint: 'terra', delay: 850, ms: 700 }], ['badge', 'ca', 'MISS', 'bad'], ['note', 'lg', ['LAST OP', 'GET user:42 → miss']]] },
      { tag: 'Concept', title: 'Load from the DB and fill the cache', short: 'Fill',
        text: 'The app reads the row from the <b>database</b>, then <b>writes it into the cache</b> (usually with a TTL), then returns it to the caller. The next read will hit.',
        key: 'The first request pays full price; later ones are cheap.',
        do: [['badge', 'ca', ''], ['send', 'app', 'db', { label: 'SELECT', tint: 'lilac', ms: 800 }], ['send', 'db', 'app', { label: 'row', tint: 'lilac', delay: 850, ms: 800 }], ['send', 'app', 'ca', { label: 'SET user:42', tint: 'gold', delay: 1700, ms: 800 }], ['note', 'info', ['CACHE', 'user:42 = {...}  TTL 300s']], ['note', 'lg', ['LAST OP', 'DB read, then cache SET']]] },
      { tag: 'Result', title: 'Second read: cache hit', short: 'Hit',
        text: 'The same key is now in memory. The app gets it from the cache and <b>never touches the database</b>. A good cache absorbs most reads, so the DB is free for the rest. Watch the <b>hit ratio</b>.',
        do: [['send', 'app', 'ca', { label: 'GET user:42', tint: 'gold', ms: 800 }], ['send', 'ca', 'app', { label: 'hit', tint: 'sage', delay: 850, ms: 700 }], ['badge', 'ca', 'HIT', 'ok'], ['glow', 'ca'], ['note', 'lg', ['LAST OP', 'GET user:42 → hit']]] },
      { tag: 'Detail', title: 'Writes: update the DB, then invalidate', short: 'Write',
        text: 'When user:42 changes, the app <b>writes to the database</b> (the source of truth) and then <b>deletes</b> the cached key. The next read misses and reloads fresh data. Deleting is safer than updating the cache, because racing writers could leave a stale value behind.',
        key: 'Order matters: write DB first, then invalidate the cache.',
        do: [['badge', 'ca', ''], ['send', 'app', 'db', { label: 'UPDATE', tint: 'lilac', ms: 800 }], ['send', 'app', 'ca', { label: 'DEL user:42', tint: 'terra', delay: 900, ms: 800 }], ['note', 'info', ['CACHE', '(user:42 removed)']], ['note', 'lg', ['LAST OP', 'DB UPDATE, cache DEL']]] },
      { tag: 'Result', title: 'TTL: a safety net', short: 'TTL',
        text: 'Every entry gets a <b>time to live</b>. Even if an invalidation is missed (a crash, a bug, another writer), stale data expires on its own. Short TTL = fresher but more misses; long TTL = faster but staler. Also plan for a <b>cache stampede</b>, many requests missing the same expired key at once.',
        do: [['glow', 'ca'], ['note', 'info', ['CACHE', 'every key has a TTL', 'stale data self-heals']]] }
    ]
  });

  /* ---------- Sharding ---------- */
  V.lesson('sdlab', 'db-sharding', {
    title: 'Sharding: split the data, not just the copies',
    sub: 'A shard key decides which database owns each row.',
    grid: [0, 0, 8, 8],
    legend: [['app / router', 'terra'], ['shard', 'lilac']],
    learn: [['Why one database stops scaling', 0], ['How a shard key routes a row', 2], ['Why a hot key is a problem', 3], ['Costs: cross-shard queries and resharding', 4]],
    ents: {
      app: { kind: 'box', x: 1.2, y: 4, w: 1.4, d: 1.6, h: 14, tint: 'terra', label: 'app + router', lp: 'bottom', show: 1 },
      big: { kind: 'db', x: 6, y: 4, w: 1.8, h: 44, tint: 'lilac', label: 'one big DB', lp: 'bottom', show: 1 },
      sh0: { kind: 'db', x: 6.6, y: 1.4, w: 1.2, h: 28, tint: 'lilac', label: 'shard 0', lp: 'right', show: 0 },
      sh1: { kind: 'db', x: 6.6, y: 4, w: 1.2, h: 28, tint: 'lilac', label: 'shard 1', lp: 'right', show: 0 },
      sh2: { kind: 'db', x: 6.6, y: 6.6, w: 1.2, h: 28, tint: 'lilac', label: 'shard 2', lp: 'right', show: 0 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['STATE', '1 database', 'all rows, all traffic'], show: 1 }
    },
    lines: { b: { a: 'app', b: 'big', flow: 1, za: 6, zb: 10 }, r0: { a: 'app', b: 'sh0', dash: 1, za: 6, zb: 8 }, r1: { a: 'app', b: 'sh1', dash: 1, za: 6, zb: 8 }, r2: { a: 'app', b: 'sh2', dash: 1, za: 6, zb: 8 } },
    steps: [
      { tag: 'Setup', title: 'One database hits its ceiling', short: 'Limit',
        text: 'Replicas help with <b>reads</b>, but every write still goes to one primary, and the data must fit on one machine. When storage or write throughput runs out, you must <b>partition</b> the data across machines.',
        do: [['line', 'b'], ['glow', 'big'], ['badge', 'big', 'full', 'bad']] },
      { tag: 'Concept', title: 'Split into shards', short: 'Split',
        text: 'Rows are divided among several independent databases called <b>shards</b>. Each holds a subset, so storage and write load are spread out. The application (or a proxy) must know where each row lives.',
        do: [['unline', 'b'], ['hide', 'big'], ['show', 'sh0', 'sh1', 'sh2'], ['line', 'r0'], ['line', 'r1'], ['line', 'r2'], ['note', 'info', ['STATE', '3 shards', 'shard = user_id % 3']]] },
      { tag: 'Concept', title: 'The shard key routes each request', short: 'Route',
        text: 'With <b>shard = user_id % 3</b>: user 7 → 7 % 3 = <b>1</b> → shard 1. User 9 → <b>0</b> → shard 0. The same key always lands on the same shard, so a lookup by key touches exactly one database.',
        key: 'Pick a shard key with high cardinality that appears in most queries.',
        do: [['send', 'app', 'sh1', { label: 'user 7', tint: 'gold', ms: 1000 }], ['send', 'app', 'sh0', { label: 'user 9', tint: 'terra', delay: 600, ms: 1000 }], ['glow', 'sh0', 'sh1']] },
      { tag: 'Detail', title: 'Hot shards', short: 'Hot key',
        text: 'A bad key creates a <b>hot shard</b>: sharding by country puts most users on one shard; sharding by date sends all of today\'s writes to one. Hash-based keys spread load evenly, range-based keys keep range scans cheap but risk hotspots.',
        do: [['tint', 'sh1', 'terra'], ['badge', 'sh1', 'hot', 'bad'], ['send', 'app', 'sh1', { label: 'req', tint: 'gold' }], ['send', 'app', 'sh1', { label: 'req', tint: 'gold', delay: 250 }], ['send', 'app', 'sh1', { label: 'req', tint: 'gold', delay: 500 }]] },
      { tag: 'Result', title: 'What you pay for', short: 'Costs',
        text: 'Sharding adds real complexity: <b>cross-shard queries and joins</b> are slow or impossible, transactions across shards need 2PC or sagas, and <b>resharding</b> (adding a shard) moves data, since % 3 becomes % 4. <b>Consistent hashing</b> limits how much moves. Shard only when simpler options (indexes, caching, replicas, bigger machine) are exhausted.',
        key: 'Sharding is a last resort for scale, not a first step.',
        do: [['tint', 'sh1', 'lilac'], ['badge', 'sh1', ''], ['glow', 'sh0', 'sh1', 'sh2']] }
    ]
  });
})();
