/* DEVOPS: backend APIs and C#/.NET */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'devops', F = H.flow, M = H.map, T = H.tbl;
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }

  /* ---------------- APIs ---------------- */
  F(D, 'api-rest', 'REST: verbs on resources', 'One noun, /orders, and five verbs.', ['c|laptop|Client|sky', 's|server|API|gold', 'd|db|Database|sage'], [
    ['Resources are nouns', '<code>/orders</code> is a collection and <code>/orders/42</code> one item. No verbs in paths.', [], ['s|/orders|info'], ['plural nouns']],
    ['Read', 'GET returns the item and changes nothing.', ['c>s|GET /orders/42|sky', 's>d|select|gold', 's>c|200 + JSON|sage'], [], ['cacheable']],
    ['Create', 'POST to the collection; the server picks the id and answers 201 with its location.', ['c>s|POST /orders|sky', 's>d|insert|gold', 's>c|201 /orders/43|sage'], ['d|43 new|sage'], ['201 Created']],
    ['Replace or patch', 'PUT sends the whole resource; PATCH sends only the changes.', ['c>s|PATCH /orders/43|sky', 's>d|update|gold', 's>c|200|sage'], [], ['PUT vs PATCH']],
    ['Delete', 'DELETE removes it; 204 means done, nothing to return.', ['c>s|DELETE /orders/43|terra', 's>d|delete|terra', 's>c|204|sage'], ['d|43 gone|terra'], ['204 No Content']],
    ['Stateless', 'The server keeps no session between calls: each request carries its token, so any instance can serve it.', ['c>s|GET + token|sky'], ['s|any instance|sage'], ['scale out freely'], 'Predictable URLs, standard verbs, no server session.']
  ], 'REST');

  T(D, 'api-http-verbs', 'Safe and idempotent', 'What may a client or gateway retry?', 8, 4, function (t) {
    t.row(0, ['method', 'safe', 'idem', 'retry?']);
    t.step('Two properties', '<b>Safe</b>: changes nothing. <b>Idempotent</b>: repeating it leaves the same end state.', { note: ['safe ⊂ idempotent'] });
    [['GET', '✓', '✓', 'yes', 'Reading twice changes nothing.'], ['HEAD', '✓', '✓', 'yes', 'A GET without the body.'], ['OPTIONS', '✓', '✓', 'yes', 'Asks what is allowed (used by CORS).'], ['PUT', '✗', '✓', 'yes', 'Sets the whole resource: doing it twice gives the same result.'], ['DELETE', '✗', '✓', 'yes', 'Gone is gone. The second call may answer 404, but the state is the same.'], ['POST', '✗', '✗', 'no', 'Each call may create another order. Add an Idempotency-Key.'], ['PATCH', '✗', '?', 'no', '"Set price 5" is idempotent; "add 1 to quantity" is not. Never assume it.']].forEach(function (x, i) {
      t.row(i + 1, x.slice(0, 4)); t.step(x[0], x[4], { cur: cells(i + 1, 0, 3), note: [x[3] === 'yes' ? 'safe to retry' : 'retry needs a key'], k: i === 6 ? 'Retry automatically only what is idempotent.' : undefined });
    });
  }, { nt: 'HTTP METHODS' });

  F(D, 'api-status-codes', 'Which status code?', 'One situation per step.', ['c|laptop|Client|sky', 'g|lock|Gateway|gold', 's|server|API|sage', 'd|db|Database|lilac'], [
    ['2xx: it worked', '200 OK, 201 Created (with Location), 202 Accepted for async work, 204 No Content.', ['s>c|201 Created|sage'], [], ['success']],
    ['3xx: look elsewhere', '301 and 302 redirect. 304 Not Modified says your cached copy is still good.', ['s>c|304|gold'], ['c|use cache|info'], ['redirects and caching']],
    ['400 and 422: bad input', 'Malformed request, or well formed but failing validation.', ['c>s|POST bad data|sky', 's>c|422|terra'], [], ['client’s fault']],
    ['401 vs 403', '401: I do not know who you are. 403: I know, and you may not.', ['g>c|401|terra', 's>c|403|terra'], [], ['authn vs authz']],
    ['404 and 409', 'Not found; or a conflict, such as a duplicate or a stale version.', ['s>c|409|terra'], ['d|version clash|terra'], ['state problem']],
    ['429: slow down', 'Too many requests; send Retry-After.', ['g>c|429|terra'], ['g|limit hit|terra'], ['rate limit']],
    ['500: our bug', 'An unhandled error in the app.', ['s>c|500|terra'], ['s|exception|terra'], ['server’s fault']],
    ['502, 503, 504', '502: the gateway got a bad answer. 503: unavailable or overloaded. 504: the upstream was too slow.', ['g>s|forward|gold', 'g>c|504|terra'], ['s|no reply|terra'], ['gateway errors'], '4xx: fix the request. 5xx: fix the server, maybe retry.']
  ], 'STATUS CODES');

  F(D, 'api-versioning', 'Changing an API without breaking clients', 'Additive is safe; rename and remove are not.', ['o|laptop|Old client|gold', 'n|laptop|New client|sky', 's|server|API|sage'], [
    ['Version 1', 'The old app reads <code>id</code> and <code>name</code>.', ['o>s|GET /v1/users/7|gold', 's>o|id, name|sage'], [], ['contract']],
    ['Add an optional field', 'Old clients ignore <code>email</code>: not breaking.', ['s>o|id, name, email|sage', 's>n|id, name, email|sage'], ['o|still works|sage'], ['additive']],
    ['Rename a field', '<code>name</code> → <code>fullName</code> would break every old client.', ['s>o|fullName?|terra'], ['o|broken|terra'], ['breaking']],
    ['So publish v2', 'Keep v1 running and put the change in v2.', ['n>s|GET /v2/users/7|sky', 's>n|fullName|sage', 's>o|v1: name|sage'], ['o|still works|sage'], ['side by side']],
    ['Where the version lives', 'URL <code>/v2</code>, a header <code>api-version</code>, or the media type. URL is the most visible.', [], ['s|v1 + v2|info'], ['3 strategies']],
    ['Deprecate with dates', 'Announce it, send a <code>Sunset</code> header, watch who still calls v1, then remove it.', ['s>o|Sunset header|terra'], ['o|plan upgrade|gold'], ['never surprise'], 'Prefer changes that old clients can ignore.']
  ], 'VERSIONING');

  H.arr(D, 'api-pagination', 'Offset vs keyset pagination', 'Newest first, 3 per page.', [9, 8, 7, 6, 5, 4, 3, 2], function (c, s) {
    s('Rows, newest first', 'The list is sorted by id.', { note: ['size = 3'] });
    s('Page 1', '<code>OFFSET 0 LIMIT 3</code> returns 9, 8, 7.', { hi: [0, 1, 2], note: ['9 8 7'] });
    [10, 9, 8, 7, 6, 5, 4, 3].forEach(function (v, i) { c.a[i].v = v; });
    s('A new row arrives', 'Id 10 is inserted at the top, so everything shifts by one.', { found: [0], note: ['shifted'] });
    s('Page 2 with offset', '<code>OFFSET 3</code> now returns 7, 6, 5: <b>7 is shown twice</b>. And the database still reads the skipped rows.', { hi: [3, 4, 5], alt: [0, 1, 2], note: ['duplicate: 7'] });
    s('Page 2 with a cursor', '<code>WHERE id &lt; 7 ORDER BY id DESC LIMIT 3</code> returns 6, 5, 4. An index jumps straight there.', { done: [4, 5, 6], note: ['after = 7'] });
    s('Return a token', 'Send <code>next</code> with the response, cap the page size, and give a total only if it is cheap.', { done: [4, 5, 6], note: ['next = after 4'], k: 'Cursor pages are stable and fast; offset is only simple.' });
  }, { nt: 'PAGING', legend: [['this page', 'terra'], ['cursor page', 'sage'], ['new row', 'gold']] });

  F(D, 'api-errors', 'One error shape: ProblemDetails', 'Exceptions are mapped in one place.', ['c|laptop|Client|sky', 'm|lock|Error middleware|gold', 'h|server|Endpoint|sage', 'l|db|Logs|lilac'], [
    ['A request fails', 'The endpoint cannot find order 42.', ['c>m|GET /orders/42|sky', 'm>h|next()|gold'], [], ['pipeline']],
    ['Throw a meaningful exception', '<code>OrderNotFoundException</code> travels back up.', ['h>m|exception|terra'], ['h|threw|terra'], ['domain error']],
    ['Map it once', 'The handler turns it into status 404: no try/catch in every endpoint.', [], ['m|→ 404|gold'], ['one place']],
    ['Log the details', 'Stack trace and correlation id go to the log, not to the client.', ['m>l|trace + id|lilac'], ['l|corr: a1f3|info'], ['never leak internals']],
    ['Reply with ProblemDetails', 'RFC 7807: <code>type, title, status, detail, instance</code>.', ['m>c|404 problem+json|sage'], ['c|a1f3|info'], ['same shape always']],
    ['Validation errors', 'Add an <code>errors</code> extension listing each bad field.', ['m>c|422 + errors|gold'], [], ['field: message'], 'Consistent for clients, detailed only in your logs.']
  ], 'ERRORS');

  F(D, 'api-idempotency', 'Idempotency keys: pay once', 'A lost response must not mean a second charge.', ['c|laptop|Client|sky', 's|server|API|gold', 'k|db|Key store|lilac', 'p|server|Payment|sage'], [
    ['Send a unique key', 'The client creates a key for this attempt and reuses it on retries.', ['c>s|POST key=abc|sky'], [], ['Idempotency-Key']],
    ['Claim the key', 'Insert <code>abc</code> with a unique constraint. It is new, so proceed.', ['s>k|insert abc|gold'], ['k|abc: running|terra'], ['atomic claim']],
    ['Do the work', 'Charge once.', ['s>p|charge 500|gold'], ['p|charged|sage'], ['side effect']],
    ['Store the result', 'Save status and body under the key.', ['s>k|abc → 201|gold'], ['k|abc: 201|sage'], ['remember']],
    ['The response is lost', 'The client times out and cannot tell what happened.', ['s>c|201 ✗ lost|terra'], ['c|timeout|terra'], ['unknown outcome']],
    ['Retry with the same key', 'The server finds <code>abc</code> and returns the saved 201. No second charge.', ['c>s|POST key=abc|sky', 's>k|lookup|gold', 's>c|201 (saved)|sage'], ['p|1 charge only|sage'], ['same key, same answer']],
    ['Two at once', 'The unique constraint lets only one in; the other gets 409 and retries later.', ['c>s|key=abc twice|sky'], ['k|duplicate|terra'], ['expire old keys'], 'Make retries harmless: store key → result.']
  ], 'IDEMPOTENCY');

  T(D, 'api-rate-limit', 'Token bucket', 'Holds 5 tokens, refills 1 each second.', 7, 6, function (t) {
    t.row(0, ['second', 'tokens', 'asked', 'allowed', '429', 'left']);
    t.step('The rule', 'A request takes one token. No token, no service. Unused tokens pile up to the capacity, allowing short bursts.', { note: ['capacity 5, +1/s'] });
    var have = 5; [3, 4, 0, 0, 6, 1].forEach(function (ask, i) {
      var had = i ? Math.min(5, have + 1) : 5, ok = Math.min(ask, had), no = ask - ok; have = had - ok;
      t.row(i + 1, [i, had, ask, ok, no, have]); t.step('Second ' + i + ': ' + ask + ' asked', no ? '<b>' + no + ' rejected</b> with 429 and Retry-After.' : ask ? 'All served.' : 'Quiet: the bucket refills.', { cur: cells(i + 1, 0, 5), alt: no ? [[i + 1, 4]] : [], note: [have + ' tokens left'] });
    });
    t.step('Other algorithms', 'Fixed window (simple, allows double bursts at the edge), sliding window (smoother), leaky bucket (constant output rate).', { note: ['4 algorithms'] });
    t.step('Where to enforce', 'At the gateway or API Management, per key or IP; in ASP.NET Core with the RateLimiter middleware.', { note: ['edge first'], k: 'Token bucket: bursts allowed, average rate capped.' });
  }, { nt: 'BUCKET' });

  F(D, 'api-grpc-graphql', 'REST, gRPC, GraphQL, WebSockets, SSE', 'Same two machines, five styles.', ['c|laptop|Client|sky', 's|server|Server|sage'], [
    ['REST', 'Text JSON over HTTP: simple, cacheable, works everywhere.', ['c>s|GET /users/7|sky', 's>c|JSON|sage'], [], ['default choice']],
    ['gRPC', 'Binary Protobuf over HTTP/2 with a typed contract. Fast between services; browsers need gRPC-Web.', ['c>s|GetUser (binary)|gold', 's>c|binary|gold'], [], ['service to service']],
    ['gRPC streaming', 'One call, many messages in either direction.', ['s>c|item 1|gold', 's>c|item 2|gold'], [], ['streams']],
    ['GraphQL', 'The client names exactly the fields it needs from one endpoint. Guard against N+1 and costly queries.', ['c>s|{ user { name } }|lilac', 's>c|name only|lilac'], [], ['client shapes data']],
    ['WebSockets / SignalR', 'A long-lived connection; both sides send at any time.', ['c>s|message|sky', 's>c|message|sage'], ['c|connected|sage'], ['chat, dashboards']],
    ['Server-Sent Events', 'The server pushes over plain HTTP; the client only listens.', ['s>c|event|terra', 's>c|event|terra'], [], ['one-way push'], 'Choose by who talks, how often and who must understand it.']
  ], 'PROTOCOLS');

  H.graph(D, 'api-microservices', 'Monolith to microservices', 'Orders, payments and inventory.', { m: [0, -.8], md: [0, 1.2], o: [-2.6, -1.1], p: [0, -1.1], i: [2.6, -1.1], od: [-2.6, 1.1], pd: [0, 1.1], id: [2.6, 1.1] }, [['m', 'md'], ['o', 'od'], ['p', 'pd'], ['i', 'id'], ['o', 'p'], ['p', 'i']], function (s) {
    var own = [['o', 'od'], ['p', 'pd'], ['i', 'id']], all = own.concat([['o', 'p'], ['p', 'i']]), M1 = ['m', 'md'], S3 = ['o', 'p', 'i', 'od', 'pd', 'id'];
    s('One deployable', 'A monolith: one codebase, one database, simple to build and debug.', { edges: [['m', 'md']], hide: S3, cur: 'm', note: ['ship it all together'] });
    s('Split by business capability', 'Each service owns its data and deploys on its own.', { edges: own, hide: M1, q: ['o', 'p', 'i'], note: ['database per service'] });
    s('Scale one part', 'Only payments needs more instances.', { edges: own, hide: M1, cur: 'p', txt: { p: 'Pay ×3' }, note: ['independent scaling'] });
    s('Calls cross the network', 'They can be slow or fail: you need timeouts, retries and tracing.', { edges: all, hide: M1, tree: [['o', 'p'], ['p', 'i']], note: ['new failure modes'] });
    s('No shared transaction', 'An order is paid, then inventory says "out of stock". There is no single rollback.', { edges: all, hide: M1, vis: ['o', 'p'], cur: 'i', note: ['step 3 fails'] });
    s('Saga: compensate', 'Undo the earlier steps with new actions: refund the payment, cancel the order.', { edges: all, hide: M1, cur: ['p', 'o'], alt: ['i'], txt: { p: 'refund', o: 'cancel' }, note: ['compensation'] });
    s('The middle path', 'A modular monolith: clear modules in one deployment. Split a module out when a real need appears.', { edges: [['m', 'md']], hide: S3, vis: ['m'], txt: { m: 'modules' }, note: ['start simple'], k: 'Microservices buy independence and charge for it in operations.' });
  }, { dir: true, text: { m: 'App', md: 'DB', o: 'Order', p: 'Pay', i: 'Stock', od: 'DB', pd: 'DB', id: 'DB' }, nt: 'ARCHITECTURE' });

  F(D, 'api-observability', 'Follow one request across services', 'Logs, metrics, traces.', ['c|laptop|Client|sky', 'a|server|API|gold', 'o|server|Orders|sage', 'l|db|Telemetry|lilac'], [
    ['A trace id is born', 'The first service creates it for the request.', ['c>a|GET /checkout|sky'], ['a|trace 7f2a|info'], ['correlation id']],
    ['It travels with every call', 'Sent in a header (W3C <code>traceparent</code>), so both logs can be joined.', ['a>o|7f2a|gold'], ['o|trace 7f2a|info'], ['context propagation']],
    ['Structured logs', 'JSON with fields, not free text: <code>{traceId, orderId, ms}</code>.', ['o>l|log line|lilac', 'a>l|log line|lilac'], [], ['searchable']],
    ['Metrics', 'Numbers over time: latency percentiles, error rate, saturation. These drive alerts.', ['a>l|p95, errors|lilac'], ['l|alert on p95|terra'], ['cheap to store']],
    ['Distributed trace', 'Spans show where the time went: API 20 ms, Orders 480 ms.', ['o>l|span 480 ms|terra'], ['o|slow one|terra'], ['OpenTelemetry']],
    ['Health checks', '<code>/health/live</code>: restart me if this fails. <code>/health/ready</code>: send me traffic only when this passes.', ['c>a|/health/ready|sky', 'a>o|dependency ok?|gold'], ['a|ready|sage'], ['live vs ready']],
    ['Keep secrets out', 'Never log passwords, tokens or personal data.', ['a>l|masked|sage'], ['l|no secrets|sage'], ['safe logs'], 'Metrics say something is wrong; traces say where; logs say why.']
  ], 'OBSERVABILITY');

  F(D, 'api-security', 'Attacks on an API', 'And the server-side check that stops each.', ['u|person|Attacker|terra', 's|server|API|gold', 'd|db|Data|sage'], [
    ['Broken object level authorization', 'Change <code>/orders/42</code> to <code>/orders/43</code> and read a stranger’s order.', ['u>s|GET /orders/43|terra'], ['s|owner? no → 404|sage'], ['check every object']],
    ['Mass assignment', 'Send <code>"isAdmin": true</code> with a profile update.', ['u>s|isAdmin:true|terra'], ['s|bind a DTO|sage'], ['accept named fields only']],
    ['Excessive data exposure', 'Returning the whole entity leaks fields the screen never shows.', ['s>u|password hash!|terra'], ['s|return a DTO|sage'], ['shape the output']],
    ['Injection', 'Input that becomes part of the SQL.', ['u>s|\' OR 1=1|terra', 's>d|parameters|sage'], ['d|input stays data|sage'], ['parameterise']],
    ['Brute force', 'Thousands of password guesses.', ['u>s|guess ×1000|terra', 's>u|429|sage'], ['s|rate limit|info'], ['limit and lock']],
    ['Secrets and transport', 'HTTPS everywhere, secrets in Key Vault, least privilege for the app’s identity.', ['s>d|managed identity|sage'], [], ['no keys in code'], 'Never trust the client: authorise and validate on the server.']
  ], 'API SECURITY');

  /* ---------------- C# / .NET ---------------- */
  T(D, 'cs-collections', 'Choosing a .NET collection', 'Average cost of the common operations.', 8, 3, function (t) {
    t.row(0, ['type', 'find', 'add']);
    t.step('Ask how you will read it', 'By position, by key, in order, or first in first out?', { note: ['pick by access'] });
    [['List', 'O(n)', 'O(1)', 'List&lt;T&gt;', 'A dynamic array: index in O(1), search O(n), insert in the middle O(n).'], ['Dictionary', 'O(1)', 'O(1)', 'Dictionary&lt;K,V&gt;', 'A hash table: find by key.'], ['HashSet', 'O(1)', 'O(1)', 'HashSet&lt;T&gt;', 'Unique items and fast Contains.'], ['Queue', '-', 'O(1)', 'Queue&lt;T&gt;', 'First in, first out.'], ['Stack', '-', 'O(1)', 'Stack&lt;T&gt;', 'Last in, first out.'], ['SortedDict', 'O(log n)', 'O(log n)', 'SortedDictionary', 'A tree: keys stay sorted.'], ['Concurrent', 'O(1)', 'O(1)', 'ConcurrentDictionary', 'Safe across threads. Also ConcurrentQueue and Channel&lt;T&gt;; immutable collections for shared state.']].forEach(function (x, i) {
      t.row(i + 1, x.slice(0, 3)); t.step(x[3], x[4], { cur: cells(i + 1, 0, 2), note: ['find ' + x[1]], k: i === 6 ? 'Dictionary and List cover most code; choose others for a reason.' : undefined });
    });
  }, { nt: 'COLLECTIONS' });

  M(D, 'cs-generics', 'Generics: type safety without boxing', 'ArrayList compared with List<T>.', 'hub', [
    ['disc:List<T>', 'Write once for any type', 'The type is checked at <b>compile time</b>: a string cannot go into a <code>List&lt;int&gt;</code>.'],
    ['box:ArrayList', 'The old way', 'Stores <code>object</code>: anything goes in, and errors show up at run time.', 'before'],
    ['lock:boxing', 'Boxing', 'Each int added to an ArrayList is wrapped in a heap object and cast back when read.', 'cost'],
    ['chip:no boxing', 'No boxing', 'The runtime keeps real type information (reification) and stores values directly.', 'reified'],
    ['server:where T', 'Constraints', '<code>where T : class, IComparable&lt;T&gt;, new()</code> says what T must be able to do.', 'limits'],
    ['cube:out T', 'Covariance (out)', 'An <code>IEnumerable&lt;string&gt;</code> can be used as <code>IEnumerable&lt;object&gt;</code>: T only comes out.', 'output'],
    ['flat:in T', 'Contravariance (in)', 'An <code>Action&lt;object&gt;</code> can be used as <code>Action&lt;string&gt;</code>: T only goes in.', 'input']
  ], 'Write once, type-checked for every T.', 'GENERICS');

  T(D, 'cs-config', 'Layered configuration: the last one wins', 'Four providers, read in order.', 6, 4, function (t) {
    t.row(0, ['source', 'Timeout', 'DbHost', 'DbPass']);
    t.step('Providers stack up', 'Each later provider overrides keys from the earlier ones.', { note: ['read top to bottom'] });
    t.row(1, ['json', '30', 'local', 'dev']); t.step('appsettings.json', 'Defaults, committed to Git. No real secrets here.', { cur: cells(1, 0, 3) });
    t.row(2, ['Prod.json', '', 'sql-prod', '']); t.step('appsettings.Production.json', 'Overrides only the host.', { cur: [[2, 2]] });
    t.row(3, ['env var', '60', '', '']); t.step('Environment variables', '<code>Timeout=60</code> set on the server. Nested keys use a double underscore.', { cur: [[3, 1]] });
    t.row(4, ['Key Vault', '', '', '••••']); t.step('Azure Key Vault', 'The secret comes from the vault, never from the repo.', { cur: [[4, 3]] });
    t.row(5, ['result', '60', 'sql-prod', '••••']); t.step('The effective configuration', 'Timeout from the env var, host from Production, password from the vault.', { cur: cells(5, 0, 3), used: [[3, 1], [2, 2], [4, 3]], note: ['last wins'] });
    t.step('Options pattern', 'Bind a section to a class: <code>IOptions</code> (read once), <code>IOptionsSnapshot</code> (per request), <code>IOptionsMonitor</code> (live changes).', { used: cells(5, 0, 3), note: ['typed settings'], k: 'Same build everywhere; configuration differs by environment.' });
  }, { nt: 'CONFIG' });

  F(D, 'cs-linq-ef-tx', 'Optimistic concurrency in EF Core', 'Two users edit the same product.', ['a|person|User A|sky', 'b|person|User B|lilac', 'd|db|Products|sage'], [
    ['Both read', 'Stock 5, rowversion 1.', ['d>a|5, v1|sky', 'd>b|5, v1|lilac'], ['d|5, v1|info'], ['[Timestamp] column']],
    ['A saves first', 'EF sends <code>UPDATE … WHERE Id=7 AND Version=1</code>: 1 row.', ['a>d|set 4 where v1|sky'], ['d|4, v2|sage', 'a|saved|sage'], ['version moves on']],
    ['B saves', 'The same WHERE clause now matches <b>0 rows</b>.', ['b>d|set 3 where v1|lilac'], ['d|0 rows|terra'], ['stale version']],
    ['EF throws', '<code>DbUpdateConcurrencyException</code> instead of silently overwriting A.', ['d>b|conflict|terra'], ['b|exception|terra'], ['no lost update']],
    ['Reload and retry', 'Read the new row, reapply the change or ask the user, then save.', ['d>b|4, v2|lilac', 'b>d|set 3 where v2|lilac'], ['d|3, v3|sage'], ['retry or merge']],
    ['Transactions', '<code>SaveChanges</code> is already one transaction. Use <code>BeginTransactionAsync</code> to span several calls; the DbContext is the unit of work.', [], ['d|atomic|sage'], ['unit of work'], 'Detect conflicts with a rowversion; do not lock while a user thinks.']
  ], 'CONCURRENCY');

  M(D, 'cs-records-patterns', 'Modern C#: records, nullability, patterns', 'Less code, fewer bugs.', 'hub', [
    ['disc:modern C#', 'Aim', 'Say what you mean, and let the compiler check it.'],
    ['box:record', 'Records', '<code>record Money(decimal Amt, string Cur)</code>: two with equal values are equal.', 'value equality'],
    ['cube:with', 'Non-destructive change', '<code>m with { Amt = 5 }</code> makes a copy; the original stays.', 'copy'],
    ['lock:string?', 'Nullable reference types', 'The compiler warns before a possible null is dereferenced.', 'warnings'],
    ['flat:switch', 'Switch expressions', '<code>amt switch { &lt; 0 =&gt; "bad", 0 =&gt; "free", _ =&gt; "paid" }</code>', 'patterns'],
    ['chip:init', 'init setters', 'Set properties in the initialiser, then read only.', 'immutable'],
    ['server:Span<T>', 'Less allocation', 'Span slices memory without copying; primary constructors and collection expressions cut boilerplate.', 'faster']
  ], 'Prefer immutable data and exhaustive matching.', 'C# FEATURES');

  F(D, 'cs-exceptions', 'How an exception travels', 'Repository → service → global handler.', ['h|lock|Global handler|gold', 's|server|Service|sky', 'r|db|Repository|sage'], [
    ['Something goes wrong', 'The database call fails deep in the repository.', ['s>r|Save()|sky'], ['r|throws|terra'], ['exceptional']],
    ['Cleanup always runs', '<code>using</code> and <code>finally</code> close the connection while unwinding.', [], ['r|disposed|sage'], ['no leaks']],
    ['Catch only what you can handle', '<code>catch (SqlException e) when (e.Number == 2627)</code> turns a duplicate key into a domain error.', ['r>s|SqlException|terra'], ['s|filter matches|gold'], ['specific + filter']],
    ['Rethrow correctly', '<code>throw;</code> keeps the stack trace. <code>throw ex;</code> resets it to this line.', [], ['s|use throw;|info'], ['keep the trace']],
    ['Handle at the boundary', 'One global handler logs it and returns ProblemDetails.', ['s>h|DuplicateOrder|terra'], ['h|409 + log|sage'], ['one place']],
    ['Not for control flow', 'For an expected miss use <code>TryParse</code> or a result, not throw and catch.', [], ['s|TryParse|info'], ['exceptions are costly'], 'Throw when the contract is broken; catch where you can act.']
  ], 'EXCEPTIONS');

  H.graph(D, 'cs-solid-patterns', 'Layers and patterns in a .NET app', 'API → Application → Domain ← Infrastructure.', { api: [-3.1, 0], app: [-.8, 0], dom: [1.5, 0], inf: [3, 1.8], di: [-.8, -1.9], mw: [-3.1, -1.9] }, [['api', 'app'], ['app', 'dom'], ['inf', 'dom'], ['di', 'app'], ['mw', 'api']], function (s) {
    var core = [['api', 'app'], ['app', 'dom'], ['inf', 'dom']];
    s('Dependencies point inward', 'The domain knows nothing about the web or the database.', { edges: core, hide: ['di', 'mw'], cur: 'dom', note: ['clean architecture'] });
    s('Dependency inversion', 'The domain declares <code>IOrderRepository</code>; infrastructure implements it.', { edges: core, hide: ['di', 'mw'], cur: ['inf', 'dom'], note: ['interface inward'] });
    s('Dependency injection', 'The container passes the implementation into constructors at run time.', { edges: core.concat([['di', 'app']]), hide: ['mw'], cur: 'di', vis: ['inf'], note: ['AddScoped'] });
    s('Chain of Responsibility', 'Middleware: each step handles the request or passes it on.', { edges: core.concat([['di', 'app'], ['mw', 'api']]), cur: 'mw', note: ['app.Use…'] });
    s('Factory, Mediator, Unit of Work', '<code>IHttpClientFactory</code> creates clients, MediatR routes commands to handlers, <code>DbContext</code> tracks changes and saves them together.', { edges: core.concat([['di', 'app'], ['mw', 'api']]), cur: ['app', 'inf'], note: ['patterns you already use'] });
    s('Abstractions', 'Code against <code>ILogger</code> and your own interfaces, so tests can swap them.', { edges: core.concat([['di', 'app'], ['mw', 'api']]), vis: ['api', 'app', 'dom', 'inf', 'di', 'mw'], note: ['testable'], k: 'Business rules in the middle; details at the edges.' });
  }, { dir: true, text: { api: 'API', app: 'App', dom: 'Domain', inf: 'Infra', di: 'DI', mw: 'Midw' }, nt: 'LAYERS' });

  F(D, 'cs-testing', 'Unit test, integration test, CI', 'Arrange, act, assert.', ['t|person|Test|sky', 's|server|OrderService|gold', 'f|cube|Fake repo|lilac', 'd|db|Test database|sage'], [
    ['Arrange', 'Build the service with a fake repository (Moq or NSubstitute).', ['t>f|returns order 42|sky'], ['f|set up|info'], ['no real database']],
    ['Act', 'Call the one behaviour under test.', ['t>s|Cancel(42)|sky', 's>f|Get, Save|gold'], [], ['unit test']],
    ['Assert', 'Check the outcome, not which private methods ran.', ['s>t|status Cancelled|sage'], ['t|pass|sage'], ['behaviour, not implementation']],
    ['Integration test', '<code>WebApplicationFactory</code> boots the real app in memory.', ['t>s|POST /orders|sky'], ['s|real pipeline|info'], ['fewer, slower']],
    ['Real database', 'Testcontainers starts a throwaway SQL Server, so queries are truly exercised.', ['s>d|SQL|gold'], ['d|container|sage'], ['no mocks of SQL']],
    ['In the pipeline', 'Every push runs the tests and publishes coverage; a failure blocks the merge.', [], ['t|CI gate|terra'], ['fast feedback'], 'Many unit tests, some integration tests, few end-to-end.']
  ], 'TESTING');
})();
