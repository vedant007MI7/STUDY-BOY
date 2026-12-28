/* SYSTEM DESIGN batch 3: architecture, reliability, security, patterns, data, GenAI */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow) return;
  var F = function (t, d) { V.flow('sdlab', t, d); };

  F('msg-brokers', { title: 'Queue vs topic: RabbitMQ, SQS and SNS', sub: 'Point-to-point work queues vs publish/subscribe fan-out.', noteTitle: 'ROUTING',
    actors: [['p', 'laptop', 'producer', 'sky'], ['q', 'box', 'queue', 'gold'], ['w1', 'chip', 'worker 1', 'terra'], ['w2', 'chip', 'worker 2', 'sage']],
    steps: [
      { t: 'A queue: each message goes to ONE consumer', x: 'Producers enqueue jobs. Competing workers pull from the same queue; every message is handled by exactly one of them. This spreads work and absorbs bursts.', m: [['p', 'q', 'job 1..4', 'sky'], ['q', 'w1', 'job 1, 3', 'gold'], ['q', 'w2', 'job 2, 4', 'gold']], n: ['competing consumers', 'load levelling'] },
      { t: 'Ack, retry, dead-letter', x: 'A worker <b>acks</b> after finishing; if it crashes, the broker redelivers (<b>at-least-once</b>), so handlers must be idempotent. After N failures a message moves to a <b>dead-letter queue</b>.', b: [['w1', 'ack', 'ok'], ['w2', 'crash: redeliver', 'warn']], n: ['visibility timeout (SQS)'] },
      { t: 'A topic: every subscriber gets a copy', x: 'With <b>pub/sub</b> (SNS, RabbitMQ fanout exchange) one event goes to many independent subscribers: email service, analytics, search indexer each get all messages.', m: [['p', 'q', 'OrderPlaced', 'sky'], ['q', 'w1', 'copy', 'gold'], ['q', 'w2', 'copy', 'gold']], n: ['fan-out'] },
      { t: 'Combine them', x: 'Common pattern: SNS topic → several SQS queues, one per consumer service, so each service scales and retries independently. RabbitMQ adds flexible routing (direct, topic, headers exchanges); Kafka keeps an ordered replayable log instead of deleting on consume.', n: ['topic -> queue per service'], k: 'Queue = share the work; topic = share the news.' }
    ] });

  F('msg-stream-batch', { title: 'Batch vs stream processing', sub: 'Compute on yesterday\'s data in bulk, or on each event as it arrives.', noteTitle: 'MODES',
    actors: [['src', 'cloud', 'events', 'sky'], ['b', 'server', 'batch job (hourly)', 'gold'], ['s', 'server', 'stream processor', 'terra'], ['out', 'db', 'results', 'sage']],
    steps: [
      { t: 'Batch: collect, then process', x: 'Events pile up in storage; a scheduled job (Spark, SQL) processes the whole chunk. High throughput and easy to re-run, but results are <b>minutes to hours old</b>.', m: [['src', 'b', 'accumulated data', 'sky'], ['b', 'out', 'report', 'gold']], n: ['latency: minutes-hours', 'simple, exact'] },
      { t: 'Stream: process every event', x: 'A stream processor (Flink, Kafka Streams) updates state as each event arrives: fraud alerts, live dashboards in <b>milliseconds-seconds</b>.', m: [['src', 's', 'event', 'sky'], ['s', 'out', 'updated metric', 'terra']], n: ['latency: ms-seconds', 'stateful, trickier'] },
      { t: 'Event time, windows and late data', x: 'Streams group events into <b>windows</b> (tumbling, sliding, session) by <b>event time</b>, not arrival time. <b>Watermarks</b> decide when a window is complete; late events are dropped or update the result.', g: ['s'], n: ['windows + watermarks'] },
      { t: 'Choosing and combining', x: 'Use batch when freshness is not critical and correctness/backfills matter; stream when you must react quickly. <b>Lambda</b> architecture runs both (duplicate logic); <b>Kappa</b> uses one streaming pipeline and replays the log to reprocess.', n: ['lambda: batch + speed layer', 'kappa: stream only'] }
    ] });

  F('msg-cdc', { title: 'Change data capture: stream database changes', sub: 'Turn the database transaction log into an event stream, without dual writes.', noteTitle: 'CDC',
    actors: [['app', 'laptop', 'app', 'sky'], ['db', 'db', 'database + WAL', 'gold'], ['cdc', 'chip', 'CDC connector (Debezium)', 'terra'], ['k', 'box', 'Kafka topic', 'sage']],
    steps: [
      { t: 'The app writes only to the database', x: 'Writing to the DB <b>and</b> publishing an event separately risks inconsistency if one fails (the dual-write problem). With CDC the app only writes to the DB.', m: [['app', 'db', 'INSERT order', 'sky']], n: ['single source of truth'] },
      { t: 'The log already records every change', x: 'Databases write each committed change to a transaction log (Postgres WAL, MySQL binlog) for recovery and replication.', b: [['db', 'WAL has the change', 'info']], n: ['row-level changes in order'] },
      { t: 'The connector tails the log', x: 'A CDC connector reads the log (no queries on tables, minimal load) and converts each change to an event with <b>before</b> and <b>after</b> images.', m: [['db', 'cdc', 'log stream', 'gold'], ['cdc', 'k', 'orders.changes', 'terra']], n: ['order preserved per key'] },
      { t: 'Many consumers, one source', x: 'Search indexes, caches, analytics warehouses and other services subscribe and stay in sync. CDC also powers the <b>outbox pattern</b> and zero-downtime migrations. Cautions: schema changes must be handled, events are at-least-once (dedupe), and initial snapshots take care.', m: [['k', 'app', 'to cache / search / DW', 'sage']], n: ['near real-time sync'], k: 'Let the database log be the event source instead of writing twice.' }
    ] });

  F('realtime-presence', { title: 'Presence: who is online?', sub: 'Heartbeats with expiry, fanned out only to interested friends.', noteTitle: 'PRESENCE',
    actors: [['u', 'laptop', 'user client', 'sky'], ['gw', 'box', 'WebSocket gateway', 'gold'], ['r', 'db', 'Redis (TTL keys)', 'terra'], ['f', 'laptop', 'friend', 'sage']],
    steps: [
      { t: 'Connect and announce', x: 'On connect the gateway marks the user online and stores <code>presence:42 = online</code> in Redis with a <b>TTL (e.g. 30 s)</b>.', m: [['u', 'gw', 'connect', 'sky'], ['gw', 'r', 'SET presence:42 EX 30', 'gold']], n: ['TTL = safety net'] },
      { t: 'Heartbeats keep it alive', x: 'The client sends a heartbeat every ~10 s; each one refreshes the TTL. This is cheaper and more robust than relying on TCP close events.', m: [['u', 'gw', 'heartbeat', 'sky'], ['gw', 'r', 'refresh TTL', 'gold']], n: ['every ~10 s'] },
      { t: 'Notify friends (selectively)', x: 'Push the change only to <b>online friends</b> subscribed via pub/sub; for large audiences (celebrities) do not fan out, let clients poll or fetch on view.', m: [['gw', 'f', 'friend is online', 'sage']], n: ['fan-out only to relevant users', 'limit for huge friend lists'] },
      { t: 'Crash or network loss', x: 'No more heartbeats, so the key <b>expires</b> and the user turns offline automatically. Add small grace periods to avoid flapping on brief disconnects. "Typing…" indicators use the same idea with a ~3 s TTL and are never persisted.', b: [['r', 'key expired: offline', 'ok']], n: ['expiry = offline'] }
    ] });

  F('realtime-ot-crdt', { title: 'Operational transform: merging concurrent edits', sub: 'Two users edit "AB" at the same time.', noteTitle: 'DOC',
    actors: [['a', 'laptop', 'user A: insert X at 0', 'sky'], ['s', 'server', 'server doc "AB"', 'gold'], ['b', 'laptop', 'user B: delete index 1', 'terra']],
    steps: [
      { t: 'Concurrent operations', x: 'Document is "AB". A inserts "X" at position 0; B deletes the character at position 1 ("B"). Both act on the same starting version.', b: [['s', '"AB"', 'info']], n: ['A: ins(0, X)', 'B: del(1)'] },
      { t: 'Naive application breaks', x: 'If the server applies A first the doc becomes "XAB". Then applying B\'s <code>del(1)</code> unchanged deletes "A" (the wrong character), because A\'s insert shifted positions.', m: [['a', 's', 'ins(0,X)', 'sky'], ['b', 's', 'del(1)', 'terra']], b: [['s', '"XB" wrong', 'bad']], n: ['positions shifted'] },
      { t: 'Transform the operation', x: 'OT <b>transforms</b> B\'s operation against A\'s: since an insert happened before index 1, it becomes <code>del(2)</code>. Result: "XA", which matches B\'s intent.', b: [['s', '"XA" correct', 'ok']], n: ['del(1) -> del(2)'] },
      { t: 'OT vs CRDT', x: '<b>OT</b> (Google Docs) needs a central server to order operations and complex transform functions. <b>CRDTs</b> (Yjs, Automerge) give every character a unique ID so operations commute and merge anywhere, enabling peer-to-peer and offline, at the cost of metadata overhead.', n: ['OT: server-ordered', 'CRDT: any order'], k: 'Both guarantee all replicas converge to the same document.' }
    ] });

  F('realtime-webrtc', { title: 'WebRTC: peer-to-peer audio and video', sub: 'Signal via a server, discover paths with STUN, relay with TURN as a last resort.', noteTitle: 'CALL SETUP',
    actors: [['a', 'laptop', 'peer A', 'sky'], ['sig', 'server', 'signalling server', 'gold'], ['stun', 'cloud', 'STUN / TURN', 'terra'], ['b', 'laptop', 'peer B', 'sage']],
    steps: [
      { t: 'Signalling: exchange offers', x: 'Browsers cannot find each other alone. A sends an <b>SDP offer</b> (codecs, capabilities) through your signalling server (WebSocket); B replies with an <b>answer</b>. WebRTC does not define signalling.', m: [['a', 'sig', 'offer', 'sky'], ['sig', 'b', 'offer', 'gold'], ['b', 'sig', 'answer', 'sage'], ['sig', 'a', 'answer', 'gold']], n: ['SDP offer / answer'] },
      { t: 'ICE: find a route through NAT', x: 'Each peer asks a <b>STUN</b> server "what is my public address?" and shares these <b>ICE candidates</b> through signalling. Peers try candidate pairs until one works.', m: [['a', 'stun', 'my public addr?', 'sky'], ['b', 'stun', 'my public addr?', 'sage']], n: ['ICE candidates'] },
      { t: 'Direct encrypted media', x: 'If a path exists, audio/video flows <b>directly</b> peer to peer (SRTP over UDP), with low latency and no media-server cost. Data channels can carry arbitrary data.', m: [['a', 'b', 'media (SRTP)', 'sky'], ['b', 'a', 'media (SRTP)', 'sage']], b: [['a', 'P2P', 'ok']], n: ['DTLS-SRTP encrypted'] },
      { t: 'TURN relay and group calls', x: 'Strict NATs/firewalls (about 10-20% of users) need a <b>TURN</b> relay that forwards the media. For group calls, pure mesh does not scale (N² streams), so use an <b>SFU</b> (selective forwarding unit) that receives each stream once and forwards it to others.', m: [['a', 'stun', 'relay via TURN', 'terra']], n: ['mesh: small calls', 'SFU: larger calls'] }
    ] });

  F('realtime-live-streaming', { title: 'Live streaming: ingest, transcode, segment, deliver', sub: 'From camera to thousands of viewers with adaptive bitrate.', noteTitle: 'PIPELINE',
    actors: [['cam', 'laptop', 'streamer (RTMP)', 'sky'], ['tr', 'server', 'transcoder', 'terra'], ['pk', 'box', 'packager (HLS/DASH)', 'gold'], ['cdn', 'cloud', 'CDN', 'sage']],
    steps: [
      { t: 'Ingest', x: 'The streamer pushes one high-quality stream (RTMP/SRT/WebRTC) to the nearest ingest point.', m: [['cam', 'tr', '1080p source', 'sky']], n: ['single high-quality input'] },
      { t: 'Transcode to a bitrate ladder', x: 'The transcoder produces several renditions (1080p, 720p, 480p, 240p) so viewers on any network can watch. This is CPU/GPU heavy.', g: ['tr'], n: ['ladder: 5 Mbps ... 400 kbps'] },
      { t: 'Cut into short segments', x: 'Each rendition is chopped into 2-6 second <b>segments</b> and described by a <b>playlist/manifest</b> (HLS .m3u8, DASH .mpd). Plain HTTP files, so a normal CDN can serve them.', m: [['tr', 'pk', 'renditions', 'terra'], ['pk', 'cdn', 'segments + manifest', 'gold']], n: ['segments are cacheable'] },
      { t: 'Adaptive bitrate playback', x: 'The player downloads the manifest and fetches segments, <b>switching renditions</b> as measured bandwidth changes, trading quality for no buffering. Latency is segment length x a few (10-30 s for classic HLS); <b>LL-HLS/WebRTC</b> cut it to 2-5 s or below at higher cost.', m: [['cdn', 'cam', 'segment n', 'sage']], n: ['ABR: pick quality per segment'], k: 'Segmenting turns a live stream into cacheable HTTP files.' }
    ] });

  F('arch-monolith-vs-microservices', { title: 'Monolith vs microservices', sub: 'One deployable unit versus many small services.', noteTitle: 'TRADE-OFFS',
    actors: [['m', 'box', 'monolith', 'sky'], ['c', 'laptop', 'client', 'terra'], ['s1', 'server', 'orders svc', 'gold'], ['s2', 'server', 'users svc', 'sage']],
    steps: [
      { t: 'Monolith: simple to start', x: 'One codebase and one deploy. Calls between modules are in-process function calls, transactions are local, and debugging is easy. Ideal for small teams and new products.', m: [['c', 'm', 'request', 'terra']], n: ['fast, simple, consistent'] },
      { t: 'Pain as it grows', x: 'Big teams collide in one repo, builds and deployments get slow, and a bug or memory leak anywhere can take everything down. You must scale the whole app even if only one part is hot.', b: [['m', 'one deploy for all', 'warn']], n: ['coordination cost grows'] },
      { t: 'Microservices: independent services', x: 'Each service owns its data and deploys independently; teams move in parallel and scale parts separately. Calls now cross the network.', m: [['c', 's1', 'req', 'terra'], ['s1', 's2', 'RPC / event', 'gold']], b: [['s1', 'own DB', 'info'], ['s2', 'own DB', 'info']], n: ['independent deploy + scale'] },
      { t: 'The bill for distribution', x: 'Network failures and latency, <b>distributed transactions</b> (sagas), versioned APIs, tracing, service discovery, much more operational tooling. Middle path: a <b>modular monolith</b> with clear boundaries you can split later. Rule of thumb: split along team and domain boundaries, not just for fashion.', n: ['start modular', 'split when the pain is real'], k: 'Microservices solve an organisational scaling problem and create a technical one.' }
    ] });

  F('arch-serverless-event-driven', { title: 'Serverless functions in an event flow', sub: 'Code runs only when an event arrives; the platform scales it.', noteTitle: 'EVENT',
    actors: [['u', 'laptop', 'user uploads image', 'sky'], ['st', 'db', 'object storage', 'gold'], ['fn', 'chip', 'function (thumbnail)', 'terra'], ['q', 'box', 'queue / DB', 'sage']],
    steps: [
      { t: 'An event happens', x: 'Uploading a file to storage emits an <b>ObjectCreated</b> event. No server of yours is waiting for it.', m: [['u', 'st', 'upload photo.jpg', 'sky']], n: ['event source'] },
      { t: 'The platform starts a function', x: 'The cloud (Lambda, Azure Functions) launches a container with your function on demand. A first call may suffer a <b>cold start</b> (100 ms to seconds); later calls reuse a warm instance.', m: [['st', 'fn', 'event', 'gold']], b: [['fn', 'cold start', 'warn']], n: ['scale from 0'] },
      { t: 'Do the work, emit the next event', x: 'The function makes a thumbnail, stores it and writes metadata or publishes another event. Chains of small functions linked by events form an <b>event-driven</b> pipeline.', m: [['fn', 'st', 'thumbnail', 'terra'], ['fn', 'q', 'ImageProcessed', 'sage']], n: ['short, stateless, idempotent'] },
      { t: 'Pay per use, with limits', x: 'You pay per invocation and run time and get automatic scaling, no servers to patch. Limits: execution time caps, cold starts, no local state, vendor lock-in, and surprise costs at very high steady load (containers can be cheaper). Make handlers <b>idempotent</b>, as events can be delivered twice.', n: ['great for spiky, event-driven work'] }
    ] });

  F('arch-layered-hexagonal', { title: 'Hexagonal architecture: the core does not know the outside', sub: 'Ports are interfaces the core owns; adapters plug real technology in.', noteTitle: 'DEPENDENCIES',
    actors: [['ui', 'laptop', 'REST controller (adapter)', 'sky'], ['core', 'box', 'domain + use cases', 'terra'], ['port', 'chip', 'port: OrderRepository', 'gold'], ['db', 'db', 'SQL adapter', 'sage']],
    steps: [
      { t: 'Layered: dependencies point down', x: 'In classic N-tier (UI → business → data) the business layer depends on the data layer, so business logic ends up tied to a specific database and framework.', n: ['UI -> BLL -> DAL', 'domain depends on DB'] },
      { t: 'Invert the dependency', x: 'The core defines <b>ports</b> (interfaces it needs, like <code>OrderRepository</code>). Outer <b>adapters</b> implement them. All source-code dependencies point <b>inward</b> toward the domain.', m: [['ui', 'core', 'calls use case', 'sky'], ['core', 'port', 'uses', 'terra']], n: ['dependency inversion'] },
      { t: 'Adapters are swappable', x: 'A SQL adapter implements the port in production; an in-memory adapter implements it in tests. Swapping the database, adding a queue-driven entry point or a gRPC API means writing a new adapter, not touching the core.', m: [['port', 'db', 'implemented by', 'gold']], b: [['db', 'replaceable', 'ok']], n: ['test with fakes'] },
      { t: 'Same family, different names', x: '<b>Hexagonal</b> (ports and adapters), <b>Clean Architecture</b> (entities, use cases, interface adapters, frameworks) and <b>Onion</b> share one rule: the domain is independent of frameworks, UI and databases. Cost: more interfaces and mapping code, worthwhile when the domain is complex and long-lived.', n: ['domain at the centre'], k: 'Depend on abstractions you own, not on frameworks you rent.' }
    ] });

  F('arch-ddd', { title: 'Domain-driven design: bounded contexts', sub: 'The same word means different things in different parts of a business.', noteTitle: 'CONTEXTS',
    actors: [['sa', 'box', 'Sales context: Customer = buyer', 'sky'], ['sh', 'box', 'Shipping context: Customer = address', 'gold'], ['bi', 'box', 'Billing context: Customer = payer', 'sage'], ['ev', 'cloud', 'domain events', 'terra']],
    steps: [
      { t: 'One model for everything fails', x: 'A single giant "Customer" class collects fields for sales, shipping and billing and becomes a tangle. Different teams want it to change in different ways.', n: ['one big model = coupling'] },
      { t: 'Split into bounded contexts', x: 'Each <b>bounded context</b> has its own model and <b>ubiquitous language</b>, agreed with domain experts. "Customer" is a buyer in Sales, a delivery address in Shipping, a payer in Billing.', b: [['sa', 'own model', 'ok'], ['sh', 'own model', 'ok'], ['bi', 'own model', 'ok']], n: ['language is local'] },
      { t: 'Inside a context: aggregates', x: 'An <b>aggregate</b> (e.g. Order with its OrderLines) is a consistency boundary with one <b>root</b>. All changes go through the root, so rules (total, stock) hold; transactions do not span aggregates.', n: ['aggregate root', 'one transaction per aggregate'] },
      { t: 'Contexts talk through contracts', x: 'Contexts communicate with <b>domain events</b> (OrderPlaced) or APIs, translated at the boundary by an <b>anti-corruption layer</b>. Contexts often become microservices. DDD pays off for complex business logic, not simple CRUD.', m: [['sa', 'ev', 'OrderPlaced', 'sky'], ['ev', 'sh', 'ship it', 'gold'], ['ev', 'bi', 'invoice it', 'sage']], n: ['events between contexts'] }
    ] });

  F('arch-mesh-strangler-bff', { title: 'Strangler fig: replace a monolith gradually', sub: 'Route traffic through a facade and move one capability at a time.', noteTitle: 'MIGRATION',
    actors: [['c', 'laptop', 'clients', 'sky'], ['fa', 'box', 'routing facade / gateway', 'gold'], ['old', 'server', 'legacy monolith', 'terra'], ['new', 'server', 'new service', 'sage']],
    steps: [
      { t: 'Put a facade in front', x: 'Insert a gateway/proxy so all traffic flows through one place. At first it forwards <b>everything</b> to the legacy system. Nothing changes for users.', m: [['c', 'fa', 'all requests', 'sky'], ['fa', 'old', 'forward all', 'gold']], n: ['100% legacy'] },
      { t: 'Build one slice as a new service', x: 'Pick a small, valuable capability (say <b>search</b>) and implement it as a new service with its own data.', b: [['new', 'search v2', 'info']], n: ['new slice built'] },
      { t: 'Route that slice to the new service', x: 'Change routing for <code>/search</code> to the new service (use a <b>feature flag</b> or canary percentage first). Compare results; roll back instantly if needed.', m: [['fa', 'new', '/search', 'gold'], ['fa', 'old', 'everything else', 'gold']], n: ['gradual traffic shift'] },
      { t: 'Repeat until the old system is empty', x: 'Each slice moves over, the monolith shrinks and is finally retired. Lower risk than a big-bang rewrite. Related: <b>BFF</b> (backend-for-frontend: one tailored API per client type) and <b>service mesh</b> (sidecar proxies handling retries, mTLS and metrics for service-to-service calls).', b: [['old', 'retired', 'ok']], n: ['strangle, do not rewrite'], k: 'Migrate incrementally behind a routing layer instead of rewriting everything at once.' }
    ] });

  F('rel-rate-limit-windows', { title: 'Rate limiting windows: fixed vs sliding', sub: 'Limit: 5 requests per minute. Which windowing rule?', noteTitle: 'COUNTERS',
    actors: [['c', 'laptop', 'client', 'sky'], ['rl', 'box', 'rate limiter', 'gold'], ['api', 'server', 'API', 'terra']],
    steps: [
      { t: 'Fixed window counter', x: 'Count requests per calendar minute; reset at :00. Simple and cheap (one counter), but allows a <b>burst at the boundary</b>: 5 requests at 12:00:59 and 5 more at 12:01:00 means <b>10 in two seconds</b>.', m: [['c', 'rl', '5 at :59 + 5 at :01', 'sky']], b: [['rl', '2x burst', 'bad']], n: ['O(1) memory', 'boundary bursts'] },
      { t: 'Sliding window log', x: 'Store each request\'s timestamp in a sorted set and count those within the last 60 s. <b>Exact</b>, but memory grows with the limit and every check prunes the log.', m: [['c', 'rl', 'request', 'sky'], ['rl', 'api', 'allowed (4 in last 60s)', 'gold']], n: ['exact', 'O(limit) memory per user'] },
      { t: 'Sliding window counter', x: 'Keep the current and previous window counts and weight the previous by how much of it still overlaps: <code>count = prev x (1 − elapsed) + curr</code>. Near-exact with two numbers; used by Cloudflare-style limiters.', n: ['approximate, tiny memory'] },
      { t: 'Token bucket for bursts, and where to enforce', x: '<b>Token bucket</b> refills at a steady rate and allows bursts up to the bucket size; <b>leaky bucket</b> smooths output. Enforce at the API gateway with counters in Redis (atomic INCR/Lua), key by user/API key/IP, return <b>429</b> with <code>Retry-After</code> headers.', m: [['rl', 'c', '429 Too Many Requests', 'gold']], n: ['Redis atomic counters', '429 + Retry-After'], k: 'Pick fixed for simplicity, sliding for fairness, token bucket for controlled bursts.' }
    ] });

  F('rel-load-shedding', { title: 'Load shedding and graceful degradation', sub: 'When overloaded, drop low-value work deliberately so important work survives.', noteTitle: 'OVERLOAD',
    actors: [['c', 'laptop', 'clients', 'sky'], ['lb', 'box', 'admission control', 'gold'], ['s', 'server', 'service at 100% CPU', 'terra']],
    steps: [
      { t: 'Overload without protection', x: 'Traffic exceeds capacity. Queues grow, latency explodes, clients time out and <b>retry</b>, adding more load: a <b>retry storm</b> that keeps the system down even after the spike ends.', m: [['c', 's', '3x traffic', 'sky']], b: [['s', 'latency 10s, errors', 'bad']], n: ['all requests suffer'] },
      { t: 'Shed load early and cheaply', x: 'Admission control rejects excess requests <b>fast</b> (503 with Retry-After) before they consume resources, so the accepted ones still finish quickly.', m: [['c', 'lb', 'requests', 'sky'], ['lb', 's', 'only what fits', 'gold']], b: [['lb', 'reject 30%', 'warn']], n: ['fail fast'] },
      { t: 'Prioritise what to keep', x: 'Drop by importance: keep <b>checkout and login</b>, shed analytics, recommendations and batch jobs. Use separate queues/limits per priority class and per tenant so one noisy client cannot starve others.', b: [['s', 'critical first', 'ok']], n: ['priority classes'] },
      { t: 'Degrade gracefully', x: 'Serve stale cache, hide non-essential widgets, return fewer results, switch off expensive features with <b>feature flags</b>. Add <b>backoff with jitter</b> on clients, <b>circuit breakers</b>, and autoscaling for real capacity. Result: the product gets worse, not unavailable.', n: ['serve stale, disable extras'], k: 'A system that sheds 10% of load is better than one that fails 100% of it.' }
    ] });

  F('rel-dr-chaos', { title: 'Disaster recovery: RPO, RTO and failover', sub: 'How much data can you lose, and how long can you be down?', noteTitle: 'TARGETS',
    actors: [['p', 'server', 'primary region', 'sky'], ['r', 'db', 'replication', 'gold'], ['s', 'server', 'standby region', 'sage'], ['dns', 'cloud', 'DNS / traffic manager', 'terra']],
    steps: [
      { t: 'Define RPO and RTO', x: '<b>RPO</b> (recovery point objective): maximum acceptable <b>data loss</b> measured in time (e.g. 5 s). <b>RTO</b> (recovery time objective): maximum acceptable <b>downtime</b> (e.g. 15 min). Cost rises steeply as both approach zero.', n: ['RPO = data you can lose', 'RTO = time you can be down'] },
      { t: 'Replicate to another region', x: 'Data is copied continuously to a second region (async: low latency, RPO &gt; 0; sync: RPO = 0 but slower writes). Backups (point-in-time) protect against corruption and human error, which replication would copy too.', m: [['p', 'r', 'replicate', 'sky'], ['r', 's', 'copy', 'gold']], n: ['replication != backup'] },
      { t: 'The primary region fails', x: 'Health checks detect the outage. Depending on the strategy the standby is already running or must be started.', b: [['p', 'region down', 'bad']], g: ['dns'], n: ['detect + decide'] },
      { t: 'Fail over', x: 'Promote the standby database and switch traffic with DNS or a global load balancer. Strategies: <b>backup and restore</b> (hours), <b>pilot light</b>, <b>warm standby</b>, <b>active-active</b> (near-zero RTO, hardest).', m: [['dns', 's', 'traffic now here', 'terra']], b: [['s', 'serving', 'ok']], n: ['promote + reroute'] },
      { t: 'Practise it', x: 'An untested DR plan is a hope. Run <b>game days</b> and <b>chaos experiments</b> (kill instances, block a zone, inject latency) to prove failover works, automate runbooks, and rehearse restoring from backups.', n: ['test failover regularly'], k: 'Backups and failover only count if you have actually restored from them.' }
    ] });

  F('obs-logging', { title: 'Centralised structured logging', sub: 'From log lines on many machines to one searchable place.', noteTitle: 'PIPELINE',
    actors: [['app', 'server', 'services (JSON logs)', 'sky'], ['ag', 'chip', 'agent (Fluent Bit)', 'gold'], ['kf', 'box', 'buffer (Kafka)', 'terra'], ['ix', 'db', 'index (Elasticsearch/Loki)', 'sage']],
    steps: [
      { t: 'Log structured JSON', x: 'Instead of free text write JSON with fields: <code>{level, ts, service, trace_id, user_id, msg}</code>. Fields become filterable; a <b>trace/correlation ID</b> ties one request across services.', b: [['app', 'trace_id=ab12', 'info']], n: ['stdout, structured'] },
      { t: 'An agent ships the logs', x: 'A lightweight agent on each node tails stdout/files, adds metadata (pod, region) and forwards. Apps never block on log delivery.', m: [['app', 'ag', 'log lines', 'sky']], n: ['decouple apps from log storage'] },
      { t: 'Buffer, parse, index', x: 'A queue absorbs bursts; a pipeline parses and enriches; the store indexes it. <b>ELK</b> indexes full text (powerful, costly); <b>Loki</b> indexes only labels (cheaper).', m: [['ag', 'kf', 'ship', 'gold'], ['kf', 'ix', 'index', 'terra']], n: ['retention + cost controls'] },
      { t: 'Search and cost control', x: 'Query "trace_id=ab12" to see one request\'s path through every service. Control cost with <b>levels</b> (no DEBUG in production), sampling, retention tiers, and <b>never log secrets or PII</b>. Logs tell you <i>what</i> happened; metrics tell you <i>that</i> it is happening; traces tell you <i>where</i>.', m: [['ix', 'app', 'search results', 'sage']], n: ['mask PII'] }
    ] });

  F('obs-metrics', { title: 'Metrics: counters, gauges, histograms', sub: 'Prometheus scrapes numbers; cardinality is the thing to watch.', noteTitle: 'TYPES',
    actors: [['app', 'server', 'service /metrics', 'sky'], ['pr', 'db', 'Prometheus (TSDB)', 'gold'], ['gf', 'laptop', 'Grafana + alerts', 'sage']],
    steps: [
      { t: 'Three core types', x: '<b>Counter</b>: only goes up (requests_total); use <code>rate()</code> to get per-second. <b>Gauge</b>: goes up and down (queue length, memory). <b>Histogram</b>: counts observations in buckets so you can compute <b>percentiles</b> (p99 latency).', b: [['app', 'counter, gauge, histogram', 'info']], n: ['counter: rate()', 'gauge: current value', 'histogram: p50/p99'] },
      { t: 'Pull model: scrape on an interval', x: 'Prometheus pulls <code>/metrics</code> from each target (found via service discovery) every 15 s and stores time series, each identified by a name plus <b>labels</b>.', m: [['pr', 'app', 'scrape /metrics', 'gold']], n: ['http_requests_total{route="/pay"}'] },
      { t: 'Query and alert', x: 'PromQL aggregates over time and labels, for example the 99th percentile latency per service. Alert rules fire on symptoms (error rate, latency) and notify via Alertmanager; dashboards show the golden signals.', m: [['pr', 'gf', 'PromQL', 'sage']], n: ['alert on symptoms, not causes'] },
      { t: 'Beware high cardinality', x: 'Every unique label combination is a new time series. Putting <b>user_id</b> or full URLs in labels creates millions of series and kills the database. Keep labels bounded (route, status class, region); put per-user detail in logs/traces.', b: [['pr', 'cardinality explosion', 'bad']], n: ['bounded label values only'], k: 'Metrics are cheap because they are aggregated; do not turn them into logs.' }
    ] });

  F('obs-alerting-health', { title: 'Golden signals and health checks', sub: 'Latency, traffic, errors, saturation, and how probes use them.', noteTitle: 'SIGNALS',
    actors: [['lb', 'box', 'load balancer', 'gold'], ['s', 'server', 'service instance', 'terra'], ['mon', 'laptop', 'monitoring', 'sky']],
    steps: [
      { t: 'Four golden signals', x: '<b>Latency</b> (how long, split success vs error), <b>Traffic</b> (demand), <b>Errors</b> (rate of failures), <b>Saturation</b> (how full: CPU, queue depth). If you can measure only four things, measure these. RED (rate, errors, duration) suits services; USE (utilisation, saturation, errors) suits resources.', n: ['L - T - E - S'] },
      { t: 'Liveness vs readiness', x: '<b>Liveness</b>: "is the process stuck? restart it". <b>Readiness</b>: "can it take traffic right now?" (warming up, dependency down). A failing readiness check removes it from the load balancer <b>without</b> killing it.', m: [['lb', 's', 'GET /ready', 'gold'], ['s', 'lb', '503 not ready', 'terra']], b: [['s', 'out of rotation', 'warn']], n: ['liveness -> restart', 'readiness -> route away'] },
      { t: 'Alert on user pain', x: 'Page a human for symptoms users feel (error budget burn, high p99) and urgent; ticket for slow-burn issues. Use <b>burn-rate alerts</b> against an SLO instead of raw thresholds to avoid noise.', m: [['mon', 's', 'probe', 'sky']], b: [['mon', 'alert: SLO burn', 'bad']], n: ['alert fatigue is a bug'] },
      { t: 'Runbooks and post-mortems', x: 'Every alert should link to a <b>runbook</b> with first steps. After incidents, hold <b>blameless post-mortems</b> and fix the system, the alert and the docs so the same issue is caught earlier next time.', n: ['actionable alerts only'], k: 'An alert is useful only if a human can act on it.' }
    ] });

  F('cloud-network-dns', { title: 'VPC basics: public and private subnets', sub: 'What lives where inside a cloud network.', noteTitle: 'VPC',
    actors: [['net', 'cloud', 'internet', 'sky'], ['igw', 'box', 'internet gateway + LB', 'gold'], ['web', 'server', 'web tier (public subnet)', 'terra'], ['db', 'db', 'database (private subnet)', 'sage']],
    steps: [
      { t: 'A VPC is your private network', x: 'A <b>VPC</b> is an isolated address space (e.g. 10.0.0.0/16) in a region, split into <b>subnets</b> across several <b>availability zones</b> for resilience.', n: ['10.0.0.0/16', 'subnets per AZ'] },
      { t: 'Public subnet: reachable from outside', x: 'The load balancer and web tier sit behind an <b>internet gateway</b>. A <b>security group</b> (stateful firewall) allows only ports 80/443 from the internet.', m: [['net', 'igw', 'HTTPS', 'sky'], ['igw', 'web', '443 only', 'gold']], n: ['SG: allow 443 in'] },
      { t: 'Private subnet: no direct route', x: 'The database has <b>no public IP</b>; its security group allows port 5432 <b>only from the web tier\'s group</b>. Even if someone knows its address they cannot reach it.', m: [['web', 'db', '5432 (from web SG)', 'terra']], b: [['db', 'not internet reachable', 'ok']], n: ['least-privilege network'] },
      { t: 'Outbound access and DNS', x: 'Private instances reach the internet for updates through a <b>NAT gateway</b> (outbound only). <b>Route 53/Azure DNS</b> maps names to load balancers (with health-checked, latency-based or weighted routing). <b>Network ACLs</b> add stateless subnet rules; <b>VPC peering/private link</b> connect networks privately.', n: ['NAT: outbound only', 'DNS routing policies'] }
    ] });

  F('tenancy-isolation', { title: 'Multi-tenant data isolation models', sub: 'How customers share (or do not share) infrastructure.', noteTitle: 'MODELS',
    actors: [['a', 'laptop', 'tenant A', 'sky'], ['app', 'server', 'shared app', 'gold'], ['sh', 'db', 'shared tables + tenant_id', 'sage'], ['own', 'db', 'dedicated DB per tenant', 'terra']],
    steps: [
      { t: 'Shared database, shared schema', x: 'All tenants live in the same tables with a <code>tenant_id</code> column. Cheapest and simplest to operate and scale to many small tenants. Risk: one missing <code>WHERE tenant_id=…</code> leaks data, so enforce it centrally (ORM filters, Postgres <b>row-level security</b>).', m: [['a', 'app', 'req', 'sky'], ['app', 'sh', 'WHERE tenant_id=A', 'gold']], n: ['lowest cost', 'highest leak risk'] },
      { t: 'Schema per tenant', x: 'Each tenant gets a schema in a shared database: better separation and per-tenant migrations/backups, but thousands of schemas strain the database.', n: ['medium isolation'] },
      { t: 'Database (or stack) per tenant', x: 'Strongest isolation, per-tenant encryption keys, custom SLAs and easy data deletion or residency. Cost and operations grow linearly with tenants; common for large enterprise customers.', m: [['app', 'own', 'tenant A DB', 'gold']], b: [['own', 'isolated', 'ok']], n: ['highest cost', 'strongest isolation'] },
      { t: 'Mix tiers', x: 'Real products pool small tenants and give big or regulated tenants dedicated resources (a <b>silo</b> vs <b>pool</b> hybrid). Always carry tenant context through every layer: requests, logs, caches, queues and background jobs.', n: ['tenant context everywhere'], k: 'Isolation level is a business decision: cost vs risk vs compliance.' }
    ] });

  F('tenancy-noisy-quotas-cells', { title: 'Noisy neighbours and cell-based architecture', sub: 'Limit the blast radius of one tenant or one failure.', noteTitle: 'CELLS',
    actors: [['r', 'box', 'cell router', 'gold'], ['c1', 'server', 'cell 1 (tenants A-F)', 'sky'], ['c2', 'server', 'cell 2 (tenants G-M)', 'sage'], ['n', 'person', 'noisy tenant', 'terra']],
    steps: [
      { t: 'One tenant hogs shared resources', x: 'A tenant runs a huge export; CPU, DB connections and queue throughput are consumed and <b>everyone</b> slows down: the <b>noisy neighbour</b> problem.', m: [['n', 'c1', 'massive load', 'terra']], b: [['c1', 'saturated', 'bad']], n: ['shared pool exhausted'] },
      { t: 'Quotas and fair queuing', x: 'Per-tenant <b>rate limits, concurrency caps and storage quotas</b>; separate queues or weighted fair scheduling so a heavy tenant cannot starve light ones; resource limits (cgroups) per workload.', b: [['c1', 'tenant capped', 'ok']], n: ['quota per tenant', 'fair share'] },
      { t: 'Cells: independent copies of the stack', x: 'Deploy the whole system as several identical <b>cells</b>; each tenant is pinned to one cell. A router maps tenant → cell.', m: [['r', 'c1', 'tenants A-F', 'gold'], ['r', 'c2', 'tenants G-M', 'gold']], n: ['cell = full stack + data'] },
      { t: 'Blast radius = one cell', x: 'A bad deploy, poison message or runaway tenant can take down <b>only its cell</b> (e.g. 5% of customers), not the whole service. Roll out changes cell by cell, and add cells to scale. AWS uses this for several core services.', b: [['c1', 'failed', 'bad'], ['c2', 'unaffected', 'ok']], n: ['deploy to 1 cell first'], k: 'Partition the system so failures cannot spread.' }
    ] });

  F('sec-authn-sessions', { title: 'Session cookie vs token authentication', sub: 'Where does "who are you" live between requests?', noteTitle: 'AUTH',
    actors: [['b', 'laptop', 'browser', 'sky'], ['s', 'server', 'server', 'terra'], ['st', 'db', 'session store', 'gold']],
    steps: [
      { t: 'Login verifies credentials', x: 'Authentication (<b>who are you?</b>) checks the password (hashed with bcrypt/argon2) and maybe a second factor. Authorization (<b>what may you do?</b>) comes later.', m: [['b', 's', 'POST /login', 'sky']], n: ['authn first, authz after'] },
      { t: 'Session: server remembers you', x: 'The server stores a session record and sends an opaque <b>session ID cookie</b> (<code>HttpOnly; Secure; SameSite</code>). Each request looks the ID up. Easy to <b>revoke</b>, but needs a shared store for many servers.', m: [['s', 'st', 'create session', 'terra'], ['s', 'b', 'Set-Cookie: sid=…', 'terra']], n: ['stateful', 'instant logout'] },
      { t: 'Token: the client carries signed claims', x: 'A <b>JWT</b> contains user id, roles and expiry, signed by the server. Any service can verify it without a database lookup, which scales and suits APIs and microservices. Harder to revoke before expiry.', m: [['s', 'b', 'JWT (signed)', 'terra'], ['b', 's', 'Authorization: Bearer …', 'sky']], n: ['stateless', 'revoke = short TTL + denylist'] },
      { t: 'Practical guidance', x: 'Browser apps: HttpOnly secure cookies (safe from XSS theft) with CSRF protection. APIs and mobile: short-lived <b>access tokens</b> (5-15 min) plus rotating <b>refresh tokens</b>. Never store tokens in localStorage if XSS is a concern; always use HTTPS.', n: ['access + refresh tokens'], k: 'Sessions are easy to revoke; tokens are easy to scale. Short expiry bridges the gap.' }
    ] });

  F('sec-rbac-abac', { title: 'RBAC vs ABAC authorisation', sub: 'Decide access by role, or by attributes and context.', noteTitle: 'DECISION',
    actors: [['u', 'person', 'user: Priya (role: editor)', 'sky'], ['pdp', 'box', 'policy decision', 'gold'], ['r', 'db', 'document (owner: Priya, dept: HR)', 'sage']],
    steps: [
      { t: 'RBAC: permissions come from roles', x: 'Users get roles (viewer, editor, admin); roles hold permissions (<code>doc:edit</code>). Simple to reason about and audit. It breaks down with many special cases: "role explosion" (editor-for-HR-in-EU-only).', m: [['u', 'pdp', 'edit doc?', 'sky'], ['pdp', 'u', 'editor can edit: allow', 'gold']], n: ['role -> permission'] },
      { t: 'ABAC: evaluate attributes', x: 'Policies use attributes of the <b>user</b> (department), <b>resource</b> (owner, classification), <b>action</b> and <b>context</b> (time, IP, device): "allow edit if user.dept == doc.dept and doc.state != locked".', m: [['u', 'pdp', 'edit doc?', 'sky'], ['r', 'pdp', 'dept=HR, owner=Priya', 'sage']], n: ['rule over attributes'] },
      { t: 'ReBAC: relationships', x: 'Google Zanzibar-style systems (OpenFGA, SpiceDB) store relations like "Priya is an editor of folder F; the doc is inside F", which suits sharing models (Docs, Drive, GitHub).', n: ['relationship tuples'] },
      { t: 'Enforcement rules', x: 'Enforce on the <b>server</b> for every request (never just hide a button), default <b>deny</b>, least privilege, centralise decisions in one policy engine (OPA, Cedar), and log decisions for audit. Combine: RBAC for coarse roles + ABAC for fine rules.', b: [['pdp', 'default deny', 'ok']], n: ['central policy, local enforcement'] }
    ] });

  F('sec-encryption-tls', { title: 'TLS 1.3 handshake in one round trip', sub: 'Agree on keys, prove the server\'s identity, then encrypt everything.', noteTitle: 'HANDSHAKE',
    actors: [['c', 'laptop', 'client', 'sky'], ['s', 'server', 'server (certificate)', 'terra'], ['ca', 'cloud', 'trusted CA', 'gold']],
    steps: [
      { t: 'ClientHello with a key share', x: 'The client sends supported ciphers and its half of an <b>ephemeral Diffie-Hellman</b> key exchange (and the server name via SNI).', m: [['c', 's', 'ClientHello + key share', 'sky']], n: ['ECDHE public value'] },
      { t: 'ServerHello and certificate', x: 'The server replies with its key share, so both can now derive the <b>same shared secret</b> without ever sending it. It then sends its <b>certificate</b> and a signature proving it holds the private key.', m: [['s', 'c', 'ServerHello + cert + signature', 'terra']], n: ['shared secret derived', 'rest is encrypted'] },
      { t: 'Verify the certificate chain', x: 'The client checks the signature chain up to a <b>trusted root CA</b> in its trust store, the hostname match, expiry and revocation. Failure shows a warning: this is what stops man-in-the-middle attacks.', m: [['c', 'ca', 'validate chain', 'gold']], b: [['c', 'trusted', 'ok']], n: ['name + chain + dates'] },
      { t: 'Encrypted application data', x: 'Both sides switch to fast <b>symmetric encryption</b> (AES-GCM or ChaCha20) with session keys. <b>Forward secrecy</b>: ephemeral keys mean recorded traffic stays safe even if the server key leaks later. <b>mTLS</b> makes the client present a certificate too (service-to-service). Asymmetric crypto only bootstraps; symmetric does the bulk work.', m: [['c', 's', 'encrypted HTTP', 'sky']], b: [['s', 'AEAD encrypted', 'ok']], n: ['1 RTT (0-RTT on resume)'], k: 'Asymmetric crypto for identity and key exchange, symmetric crypto for the data.' }
    ] });

  F('sec-owasp-cors', { title: 'Injection and XSS: validate input, encode output', sub: 'The classic OWASP issues and their standard defences.', noteTitle: 'ATTACKS',
    actors: [['atk', 'person', 'attacker', 'terra'], ['app', 'server', 'web app', 'gold'], ['db', 'db', 'database', 'sage'], ['v', 'laptop', 'victim browser', 'sky']],
    steps: [
      { t: 'SQL injection', x: 'Input <code>\' OR 1=1 --</code> concatenated into a query changes its meaning and returns every row. <b>Fix: parameterised queries / prepared statements</b> so data can never become code; least-privilege DB accounts.', m: [['atk', 'app', "name=' OR 1=1 --", 'terra'], ['app', 'db', 'SELECT … WHERE name=\'\' OR 1=1', 'gold']], b: [['db', 'dumps all rows', 'bad']], n: ['use bind parameters'] },
      { t: 'Cross-site scripting (XSS)', x: 'If you echo user input into HTML unescaped, a comment like <code>&lt;script&gt;steal()&lt;/script&gt;</code> runs in other users\' browsers and can steal sessions. <b>Fix: output encoding</b> by context, a strict <b>Content-Security-Policy</b>, HttpOnly cookies, avoid innerHTML.', m: [['atk', 'app', 'comment with <script>', 'terra'], ['app', 'v', 'page includes script', 'gold']], b: [['v', 'script runs', 'bad']], n: ['encode output + CSP'] },
      { t: 'CSRF', x: 'A malicious site makes your browser send a request to the bank using your cookies. <b>Fix: SameSite cookies, CSRF tokens, checking Origin</b>, and requiring re-authentication for sensitive actions.', n: ['SameSite=Lax/Strict'] },
      { t: 'The rest of the Top 10 in one view', x: '<b>Broken access control</b> (check authorisation on the server, per object), <b>cryptographic failures</b> (TLS, strong hashing), <b>insecure design</b>, <b>vulnerable dependencies</b> (SCA scanning), <b>misconfiguration</b>, <b>SSRF</b>, logging failures. <b>CORS</b> only relaxes the browser\'s same-origin rule; it is not authentication, so allow explicit origins only.', n: ['defence in depth'], k: 'Treat all input as hostile and keep data and code separate.' }
    ] });

  F('sec-ddos-secrets-zerotrust', { title: 'Zero trust: never trust the network', sub: 'Authenticate and authorise every request, inside or outside the perimeter.', noteTitle: 'PRINCIPLES',
    actors: [['u', 'laptop', 'user + device', 'sky'], ['px', 'box', 'identity-aware proxy', 'gold'], ['svc', 'server', 'internal service', 'terra'], ['sv', 'lock', 'secrets vault', 'sage']],
    steps: [
      { t: 'The old castle-and-moat model', x: 'Traditional security trusted anything inside the corporate network (VPN = access to everything). One stolen laptop or phished account then lets an attacker roam freely (<b>lateral movement</b>).', b: [['svc', 'trusts "internal"', 'bad']], n: ['perimeter = single wall'] },
      { t: 'Verify every request explicitly', x: 'Each request is authenticated (strong MFA, device health) and authorised against policy at an <b>identity-aware proxy</b>, regardless of network location.', m: [['u', 'px', 'identity + device posture', 'sky'], ['px', 'svc', 'allowed: least privilege', 'gold']], b: [['px', 'check every time', 'ok']], n: ['never trust, always verify'] },
      { t: 'Service identity and secrets', x: 'Services prove who they are with short-lived credentials (<b>mTLS certificates</b>, workload identity) and fetch secrets from a <b>vault</b> at runtime; secrets are never in source control, images or env files, and are <b>rotated</b>.', m: [['svc', 'sv', 'authenticate, fetch DB password', 'terra']], n: ['no long-lived secrets'] },
      { t: 'Assume breach, limit the blast', x: '<b>Micro-segmentation</b> and network policies allow only needed paths; encrypt in transit and at rest; audit logs and anomaly detection. For DDoS: absorb with a CDN/anycast, WAF rules, rate limiting and autoscaling.', n: ['least privilege + segmentation', 'monitor everything'], k: 'Assume the attacker is already inside and design so that does not matter.' }
    ] });
})();
