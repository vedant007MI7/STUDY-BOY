/* SYSTEM DESIGN batch 4: design patterns, OOP, GenAI/ML, payments, data, misc */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow) return;
  var F = function (t, d) { V.flow('sdlab', t, d); };

  F('patterns-singleton-factory', { title: 'Singleton and Factory Method', sub: 'Control how objects are created.', noteTitle: 'CREATION',
    actors: [['c1', 'laptop', 'caller 1', 'sky'], ['c2', 'laptop', 'caller 2', 'sky'], ['f', 'box', 'getInstance() / create()', 'gold'], ['o', 'cube', 'object', 'terra']],
    steps: [
      { t: 'Singleton: exactly one instance', x: 'The class hides its constructor and exposes <code>getInstance()</code>. The first call creates the object; every later call returns the <b>same</b> one (config, logger, connection pool).', m: [['c1', 'f', 'getInstance()', 'sky'], ['f', 'o', 'create once', 'gold'], ['c2', 'f', 'getInstance()', 'sky'], ['f', 'c2', 'same object', 'gold']], n: ['one shared instance'] },
      { t: 'Singleton pitfalls', x: 'It is global state in disguise: hard to test, hidden dependencies, thread-safety needed (lazy init with locks or an eagerly created static). Prefer <b>dependency injection</b> with a single-lifetime registration.', b: [['o', 'global state', 'warn']], n: ['prefer DI container singleton'] },
      { t: 'Factory Method: subclass decides the type', x: 'Client code calls <code>createTransport()</code> and gets a Truck or Ship object without naming the class. A creator class defers instantiation to subclasses.', m: [['c1', 'f', 'createTransport()', 'sky'], ['f', 'o', 'Truck or Ship', 'gold']], n: ['client depends on an interface'] },
      { t: 'Abstract Factory and when to use', x: '<b>Abstract Factory</b> creates a whole <i>family</i> of related objects (a UI toolkit: Windows buttons + Windows menus vs Mac versions). Use factories when the exact class varies by configuration or you want to swap implementations; skip them when <code>new</code> is enough.', n: ['family of products'], k: 'Factories decouple "what I need" from "which class provides it".' }
    ] });

  F('patterns-builder-prototype', { title: 'Builder and Prototype', sub: 'Create complex objects step by step, or by cloning.', noteTitle: 'CREATION',
    actors: [['c', 'laptop', 'client', 'sky'], ['b', 'box', 'builder', 'gold'], ['p', 'cube', 'product', 'terra'], ['pr', 'cube', 'prototype', 'sage']],
    steps: [
      { t: 'The telescoping constructor problem', x: 'A constructor with 8 optional parameters is unreadable and error-prone: <code>new Pizza(true, false, 2, null, …)</code>.', n: ['too many params'] },
      { t: 'Builder: set only what you need, then build', x: 'A fluent builder collects settings: <code>Pizza.builder().size(12).cheese().olives().build()</code>. <code>build()</code> validates and returns an immutable product. Readable, flexible, and enforces required fields.', m: [['c', 'b', '.size(12).cheese()', 'sky'], ['b', 'p', 'build()', 'gold']], n: ['readable, immutable result'] },
      { t: 'Prototype: copy an existing object', x: 'When creating from scratch is expensive (DB load, parsing), keep a configured <b>prototype</b> and <code>clone()</code> it, then tweak the copy. Beware <b>shallow vs deep</b> copies: shared nested objects are mutated by both.', m: [['pr', 'p', 'clone()', 'sage']], n: ['deep copy nested data'] },
      { t: 'Where you meet them', x: 'Builders: <code>StringBuilder</code>, HTTP request builders, Lombok <code>@Builder</code>, test data builders. Prototypes: JavaScript\'s prototype chain, game entity templates, copying document templates.', n: ['builder: construction', 'prototype: duplication'] }
    ] });

  F('patterns-adapter-facade-proxy', { title: 'Adapter, Facade and Proxy', sub: 'Three wrappers with different purposes.', noteTitle: 'WRAPPERS',
    actors: [['c', 'laptop', 'client', 'sky'], ['w', 'box', 'wrapper', 'gold'], ['s', 'server', 'wrapped system(s)', 'terra']],
    steps: [
      { t: 'Adapter: make interfaces fit', x: 'Your code expects <code>pay(amount)</code>, but a vendor SDK offers <code>makeTransaction(cents, currency)</code>. The adapter implements your interface and translates calls. Used to integrate legacy or third-party code.', m: [['c', 'w', 'pay(10.00)', 'sky'], ['w', 's', 'makeTransaction(1000,"USD")', 'gold']], n: ['changes the interface'] },
      { t: 'Facade: one simple entry point', x: 'A facade hides a complex subsystem (inventory, payment, shipping) behind a single method: <code>placeOrder()</code>. Clients stop depending on many internals.', m: [['c', 'w', 'placeOrder()', 'sky'], ['w', 's', 'calls 4 subsystems', 'gold']], n: ['simplifies, same capabilities'] },
      { t: 'Proxy: same interface, controlled access', x: 'A proxy stands in for the real object and adds behaviour without the client noticing: <b>lazy loading</b>, <b>caching</b>, <b>access control</b>, logging, or a <b>remote proxy</b> for a service on another machine (RPC stubs).', m: [['c', 'w', 'getReport()', 'sky'], ['w', 's', 'only if allowed / not cached', 'gold']], n: ['same interface, extra control'] },
      { t: 'Telling them apart', x: '<b>Adapter</b> converts one interface into another. <b>Facade</b> defines a new, simpler interface for many classes. <b>Proxy</b> keeps the <i>same</i> interface and controls access. <b>Decorator</b> (next topic) also keeps the interface but adds responsibilities.', n: ['adapter: convert', 'facade: simplify', 'proxy: control'], k: 'Ask "what does the wrapper change: the interface, the complexity, or the access?"' }
    ] });

  F('patterns-composite-bridge-flyweight', { title: 'Composite, Bridge and Flyweight', sub: 'Tree structures, decoupled hierarchies, shared state.', noteTitle: 'STRUCTURE',
    actors: [['f', 'box', 'Folder (composite)', 'gold'], ['a', 'cube', 'File', 'sky'], ['b', 'cube', 'File', 'sky'], ['sub', 'box', 'Folder', 'gold']],
    steps: [
      { t: 'Composite: treat one and many alike', x: 'Files and folders share the interface <code>size()</code>. A folder\'s size is the sum of its children, which can themselves be folders. Clients call <code>size()</code> on any node without checking its type.', m: [['f', 'a', 'size()', 'gold'], ['f', 'b', 'size()', 'gold'], ['f', 'sub', 'size() recurses', 'gold']], n: ['part-whole tree', 'uniform interface'] },
      { t: 'Bridge: separate abstraction from implementation', x: 'Instead of a class explosion (RedCircle, BlueCircle, RedSquare…), keep two hierarchies, <b>Shape</b> and <b>Renderer</b> (raster, vector), and let a shape <i>hold</i> a renderer. Add shapes or renderers independently.', n: ['M + N classes, not M x N', 'composition over inheritance'] },
      { t: 'Flyweight: share intrinsic state', x: 'A text editor with a million characters does not create a million glyph objects. Shared <b>intrinsic</b> data (font shape) lives in a few flyweights; per-use <b>extrinsic</b> data (position) is passed in. Saves memory in games (trees in a forest) and string interning.', b: [['a', 'shared', 'ok']], n: ['share the heavy, pass the light'] },
      { t: 'Summary', x: '<b>Composite</b>: recursive structures (UI trees, org charts). <b>Bridge</b>: two dimensions of variation. <b>Flyweight</b>: huge numbers of similar objects. All are structural patterns about how objects fit together.', n: ['structure patterns'] }
    ] });

  F('patterns-decorator', { title: 'Decorator: stack behaviour by wrapping', sub: 'Add features at runtime without subclasses.', noteTitle: 'WRAPPING',
    actors: [['c', 'laptop', 'client', 'sky'], ['d2', 'box', 'Encrypt decorator', 'gold'], ['d1', 'box', 'Compress decorator', 'terra'], ['core', 'db', 'FileWriter', 'sage']],
    steps: [
      { t: 'The base component', x: 'A <code>FileWriter</code> implements <code>write(data)</code>. We want optional compression and encryption in any combination, without creating CompressedEncryptedWriter, EncryptedWriter, … subclasses.', b: [['core', 'write(data)', 'info']], n: ['combinatorial subclass explosion'] },
      { t: 'Wrap it in decorators', x: 'Each decorator implements the <b>same interface</b>, holds another writer, does its own work, then <b>delegates</b>. <code>new Encrypt(new Compress(new FileWriter()))</code>.', m: [['c', 'd2', 'write(data)', 'sky'], ['d2', 'd1', 'encrypted', 'gold'], ['d1', 'core', 'compressed', 'terra']], n: ['order matters: compress then encrypt'] },
      { t: 'Choose combinations at runtime', x: 'Wrap only what is needed, in any order. This follows the <b>open/closed principle</b>: add behaviour by new classes, not by editing existing ones.', n: ['flexible composition'] },
      { t: 'Where you see it', x: 'Java I/O (<code>BufferedReader(new InputStreamReader(...))</code>), middleware chains, logging/caching wrappers, UI scroll decorators. Downsides: many small objects and harder debugging of deep stacks.', n: ['Java streams, ASP.NET middleware'], k: 'Decorator = inheritance\'s flexibility through composition.' }
    ] });

  F('patterns-state', { title: 'State pattern: behaviour depends on state', sub: 'A vending machine without giant if/else blocks.', noteTitle: 'STATE',
    actors: [['ctx', 'box', 'VendingMachine (context)', 'gold'], ['s1', 'chip', 'NoCoin', 'sky'], ['s2', 'chip', 'HasCoin', 'sage'], ['s3', 'chip', 'Dispensing', 'terra']],
    steps: [
      { t: 'The if/else mess', x: 'Methods like <code>insertCoin</code>, <code>pressButton</code> each need <code>if (state == NO_COIN) … else if …</code>. Every new state touches every method.', n: ['scattered conditionals'] },
      { t: 'Each state is a class', x: 'Create a class per state implementing the same actions. The machine holds the <b>current state object</b> and <b>delegates</b> every call to it.', m: [['ctx', 's1', 'insertCoin()', 'gold']], b: [['s1', 'current', 'ok']], n: ['context -> state.handle()'] },
      { t: 'States switch the context\'s state', x: 'In <b>NoCoin</b>, insertCoin() moves the machine to <b>HasCoin</b>; pressing the button there moves it to <b>Dispensing</b>. The transitions live next to the behaviour they belong to.', m: [['s1', 's2', 'coin inserted', 'sky'], ['s2', 's3', 'button', 'sage']], b: [['s2', 'now current', 'ok']], n: ['explicit transitions'] },
      { t: 'Compare with Strategy', x: 'Same structure as <b>Strategy</b>, different intent: strategies are chosen by the client and rarely change themselves; states change <b>themselves</b> as the object runs. Use State for workflows (orders, TCP connections, document review). For many states consider a table-driven state machine or a library.', n: ['state: self-transitioning', 'strategy: caller-chosen'], k: 'Replace "if state ==" chains with polymorphism.' }
    ] });

  F('patterns-command-memento', { title: 'Command and Memento: undo/redo', sub: 'Represent actions as objects; snapshot state to restore it.', noteTitle: 'HISTORY',
    actors: [['ui', 'laptop', 'editor UI', 'sky'], ['cmd', 'chip', 'Command objects', 'gold'], ['h', 'box', 'history stack', 'terra'], ['doc', 'db', 'document', 'sage']],
    steps: [
      { t: 'Action as an object', x: 'Instead of calling <code>doc.insert("A")</code> directly, create an <code>InsertCommand("A")</code> with <code>execute()</code> and <code>undo()</code>. The command knows what it changed.', m: [['ui', 'cmd', 'new InsertCommand', 'sky'], ['cmd', 'doc', 'execute()', 'gold']], n: ['request = object'] },
      { t: 'Push to history', x: 'After executing, push the command on a <b>history stack</b>. Because commands are objects they can also be queued, logged, serialised or scheduled.', m: [['cmd', 'h', 'push', 'terra']], b: [['h', '2 commands', 'info']], n: ['queue, log, replay'] },
      { t: 'Undo = pop and call undo()', x: 'Ctrl+Z pops the last command and calls <code>undo()</code>; push it to a redo stack. Redo executes it again. Macros are just lists of commands.', m: [['h', 'cmd', 'pop', 'terra'], ['cmd', 'doc', 'undo()', 'gold']], n: ['undo stack / redo stack'] },
      { t: 'Memento: snapshot instead', x: 'When reversing is hard, save a <b>memento</b>, a snapshot of the object\'s state (taken by the object itself, so encapsulation holds), and restore it later. Cheaper alternatives: store only diffs, or use immutable state. Event sourcing is the same idea at system scale.', b: [['doc', 'snapshot saved', 'ok']], n: ['command: operations', 'memento: state'], k: 'Command stores what to do; Memento stores what it looked like.' }
    ] });

  F('patterns-template-chain', { title: 'Template Method and Chain of Responsibility', sub: 'Fixed skeleton with variable steps; pass a request along handlers.', noteTitle: 'FLOW',
    actors: [['req', 'cloud', 'request', 'sky'], ['h1', 'chip', 'Auth handler', 'gold'], ['h2', 'chip', 'RateLimit handler', 'terra'], ['h3', 'chip', 'Business handler', 'sage']],
    steps: [
      { t: 'Template Method: algorithm skeleton', x: 'A base class defines the algorithm\'s steps in order (<code>read() → process() → save()</code>) and subclasses override only the varying steps. Control flow stays in the parent ("Hollywood principle: don\'t call us, we\'ll call you").', n: ['parent: order of steps', 'child: details'] },
      { t: 'Chain: request visits a pipeline of handlers', x: 'Each handler either handles the request or <b>passes it to the next</b>. Auth, rate-limit, validation and business handlers are decoupled and reorderable.', m: [['req', 'h1', 'request', 'sky'], ['h1', 'h2', 'next', 'gold'], ['h2', 'h3', 'next', 'terra']], n: ['loose coupling'] },
      { t: 'Any handler can stop the chain', x: 'The rate-limit handler may reject with 429 and not call next. This is exactly how <b>middleware</b> in Express/ASP.NET and servlet filters work.', b: [['h2', 'stop: 429', 'warn']], n: ['short-circuit allowed'] },
      { t: 'Choosing between them', x: '<b>Template Method</b> uses inheritance to vary parts of a fixed algorithm. <b>Strategy</b> swaps a whole algorithm via composition. <b>Chain of Responsibility</b> decides at runtime which of several handlers acts, and the sender does not know which.', n: ['template: inheritance', 'chain: dynamic handling'] }
    ] });

  F('patterns-iterator-mediator-visitor', { title: 'Iterator, Mediator and Visitor', sub: 'Traversal, coordination and new operations over structures.', noteTitle: 'BEHAVIOUR',
    actors: [['a', 'chip', 'component A', 'sky'], ['m', 'box', 'Mediator', 'gold'], ['b', 'chip', 'component B', 'sage'], ['c', 'chip', 'component C', 'terra']],
    steps: [
      { t: 'Iterator: traverse without exposing internals', x: 'A collection offers <code>hasNext()/next()</code> (or <code>for…of</code>, <code>IEnumerable</code>). Clients walk a tree, a list or a database cursor the same way, and several iterations can run independently. Generators are iterators written as functions.', n: ['uniform traversal'] },
      { t: 'Mediator: components talk through a hub', x: 'If every dialog control references every other (A↔B↔C), it becomes a tangle. With a mediator each component only knows the mediator, which coordinates them: a chat room, an air-traffic tower, a form controller.', m: [['a', 'm', 'event', 'sky'], ['m', 'b', 'update', 'gold'], ['m', 'c', 'update', 'gold']], n: ['N-to-N becomes N-to-1'] },
      { t: 'Visitor: add operations without editing classes', x: 'An AST has node classes (Number, Add, Call). A <b>visitor</b> object implements one operation (print, evaluate, type-check) with a method per node type; nodes just <code>accept(visitor)</code>. <b>Double dispatch</b> picks the right method.', n: ['new operation = new visitor', 'adding node types is costly'] },
      { t: 'Trade-offs', x: 'Mediator can grow into a "god object" if overloaded. Visitor suits stable class hierarchies with changing operations (compilers); pattern matching on sealed types is a modern alternative. Iterator is built into almost every language, so rarely hand-written.', n: ['mind the god mediator'], k: 'Behavioural patterns decide who does what and who knows whom.' }
    ] });

  F('oop-solid', { title: 'SOLID in one diagram: the five principles', sub: 'Guidelines that keep object-oriented code easy to change.', noteTitle: 'SOLID',
    actors: [['s', 'box', 'S: single reason to change', 'sky'], ['o', 'box', 'O: open for extension', 'gold'], ['l', 'box', 'L: substitutable subtypes', 'sage'], ['i', 'box', 'I: small interfaces', 'terra'], ['d', 'box', 'D: depend on abstractions', 'lilac']],
    steps: [
      { t: 'S - Single Responsibility', x: 'A class should have <b>one reason to change</b>. An <code>Invoice</code> that also formats PDFs and sends emails changes for three different reasons: split them.', g: ['s'], n: ['Invoice, PdfRenderer, Mailer'] },
      { t: 'O - Open/Closed', x: 'Open for extension, closed for modification: add a new discount type by adding a class implementing <code>Discount</code>, not by editing a growing <code>switch</code>. Strategy and decorator support this.', g: ['o'], n: ['extend by adding, not editing'] },
      { t: 'L - Liskov Substitution', x: 'A subclass must work wherever its parent is expected without surprising callers. A <code>Square</code> that extends <code>Rectangle</code> but breaks <code>setWidth</code> violates LSP. Do not strengthen preconditions or weaken guarantees.', g: ['l'], n: ['subtype = behaves like the base'] },
      { t: 'I - Interface Segregation', x: 'Prefer several small, focused interfaces over one fat one. A read-only client should not depend on <code>save()</code> and <code>delete()</code> it never calls.', g: ['i'], n: ['clients see only what they need'] },
      { t: 'D - Dependency Inversion', x: 'High-level policy should depend on <b>abstractions</b>, not concrete low-level details. Inject a <code>MessageSender</code> interface rather than constructing <code>SmtpClient</code> inside the service. Enables testing with fakes and swapping implementations.', g: ['d'], n: ['constructor injection'], k: 'SOLID reduces coupling so a change in one place does not ripple everywhere. Treat it as guidance, not law.' }
    ] });

  F('genai-llm-prompting', { title: 'How an LLM call works', sub: 'Tokens in, probabilities out, one token at a time.', noteTitle: 'GENERATION',
    actors: [['u', 'laptop', 'prompt', 'sky'], ['tk', 'chip', 'tokenizer', 'gold'], ['m', 'server', 'LLM (transformer)', 'terra'], ['o', 'box', 'output tokens', 'sage']],
    steps: [
      { t: 'Text becomes tokens', x: 'The tokenizer splits text into <b>tokens</b> (word pieces, about 3/4 of a word). Pricing and limits are measured in tokens; the <b>context window</b> caps prompt + answer together.', m: [['u', 'tk', '"Explain DNS"', 'sky']], n: ['~1 token = 0.75 word', 'context window limit'] },
      { t: 'The model predicts the next token', x: 'A transformer computes a <b>probability distribution</b> over the vocabulary for the next token, using attention over all previous tokens. It does not "look up" facts; it generates likely continuations.', m: [['tk', 'm', 'token ids', 'gold']], n: ['p(next | all previous)'] },
      { t: 'Sampling and temperature', x: 'A token is sampled from the distribution. <b>Temperature</b> 0 picks the most likely (deterministic, good for extraction/code); higher values add variety (creative writing). <b>top-p</b> limits sampling to the most probable mass.', m: [['m', 'o', 'next token', 'terra']], n: ['temperature: randomness', 'top-p / top-k'] },
      { t: 'Loop until done', x: 'The new token is appended and the process repeats until an end token or a length limit. A <b>KV cache</b> avoids recomputing earlier tokens, which is why the first token is slow (prefill) and later ones stream quickly.', m: [['o', 'm', 'append, repeat', 'sage']], n: ['streaming output', 'KV cache'] },
      { t: 'Prompting that works', x: 'Be explicit: role, task, constraints, output format (JSON schema), and a few <b>examples</b> (few-shot). Provide needed facts in the prompt (the model has a knowledge cutoff), ask for step-by-step reasoning on hard problems, and <b>evaluate</b> prompts on a test set instead of guessing. Hallucinations are plausible-sounding but false text: ground answers with retrieval.', n: ['role + task + format + examples', 'ground with retrieved facts'], k: 'The model completes text; the prompt decides which text it completes.' }
    ] });

  F('genai-vector-hybrid', { title: 'Embeddings and vector search', sub: 'Find meaning, not just matching words.', noteTitle: 'RETRIEVAL',
    actors: [['q', 'laptop', 'query', 'sky'], ['em', 'chip', 'embedding model', 'gold'], ['vdb', 'db', 'vector index (HNSW)', 'terra'], ['res', 'box', 'top-k results', 'sage']],
    steps: [
      { t: 'Text becomes a vector', x: 'An embedding model maps text to a list of numbers (say 768 dims) so that <b>similar meaning = nearby points</b>. "car" and "automobile" land close together; "banana" is far away.', m: [['q', 'em', '"cheap flights to Goa"', 'sky']], n: ['768-d vector'] },
      { t: 'Index the documents ahead of time', x: 'Every document chunk is embedded once and stored with its text in a <b>vector database</b> (pgvector, Pinecone, Qdrant) using an ANN index such as <b>HNSW</b> for fast approximate nearest-neighbour search.', b: [['vdb', 'millions of vectors', 'info']], n: ['offline: embed + index'] },
      { t: 'Search by similarity', x: 'The query vector is compared (cosine similarity / dot product) to find the top-k closest chunks in milliseconds, even when they share no keywords with the query.', m: [['em', 'vdb', 'query vector', 'gold'], ['vdb', 'res', 'nearest k', 'terra']], n: ['approximate, very fast'] },
      { t: 'Hybrid search beats either alone', x: 'Vectors miss exact terms (error codes, SKUs, names); <b>BM25 keyword search</b> misses paraphrases. Run both and merge with <b>reciprocal rank fusion</b>, then <b>rerank</b> the top results with a cross-encoder for precision. This retrieval step feeds RAG.', m: [['res', 'q', 'fused + reranked', 'sage']], n: ['vector + keyword + rerank'], k: 'Use semantic search for meaning and keyword search for exactness; combine them.' }
    ] });

  F('genai-serving-cache-gateway', { title: 'LLM gateway: cache, route, protect', sub: 'The layer between your apps and model providers.', noteTitle: 'GATEWAY',
    actors: [['app', 'laptop', 'apps', 'sky'], ['gw', 'box', 'LLM gateway', 'gold'], ['sc', 'db', 'semantic cache', 'sage'], ['llm', 'server', 'model providers', 'terra']],
    steps: [
      { t: 'One entry point for all LLM calls', x: 'Instead of each app calling providers directly, a gateway centralises <b>API keys, auth, quotas per team, logging and cost tracking</b>.', m: [['app', 'gw', 'prompt', 'sky']], n: ['central policy + visibility'] },
      { t: 'Semantic cache', x: 'Embed the prompt and look for a <b>very similar</b> previous prompt; if found, return its answer instantly with no model cost. Works for FAQs; set a high similarity threshold and never cache personalised or sensitive responses.', m: [['gw', 'sc', 'similar prompt?', 'gold'], ['sc', 'gw', 'hit: cached answer', 'sage']], b: [['sc', 'cache hit', 'ok']], n: ['saves cost + latency'] },
      { t: 'Route and fail over', x: 'On a miss route by task: a cheap small model for classification, a large model for hard reasoning. Fall back to another provider on errors or rate limits; apply <b>timeouts and retries with backoff</b>.', m: [['gw', 'llm', 'chosen model', 'terra'], ['llm', 'gw', 'response', 'terra']], n: ['model routing', 'provider fallback'] },
      { t: 'Guard and optimise serving', x: 'Add input/output <b>guardrails</b> (PII redaction, prompt-injection checks, policy filters), token budgets and streaming. On the serving side: <b>batching</b> requests, <b>KV-cache</b> reuse, quantisation, and speculative decoding raise throughput per GPU.', n: ['guardrails', 'continuous batching'], k: 'Treat LLM calls like any expensive, unreliable dependency: cache, limit, fall back, observe.' }
    ] });

  F('ml-recommendation-systems', { title: 'Recommendations: retrieve candidates, then rank', sub: 'Two stages narrow millions of items to the few you see.', noteTitle: 'FUNNEL',
    actors: [['u', 'laptop', 'user opens home page', 'sky'], ['cg', 'box', 'candidate generation', 'gold'], ['rk', 'server', 'ranking model', 'terra'], ['out', 'box', 'feed (top 20)', 'sage']],
    steps: [
      { t: 'Too many items to score them all', x: 'A catalogue of 10 million items cannot be scored by a heavy model per request (latency budget ~100 ms). Use a <b>funnel</b>.', n: ['10M items -> 20 results'] },
      { t: 'Stage 1: candidate generation', x: 'Cheap, high-recall retrieval pulls ~500-1000 candidates: <b>two-tower</b> embeddings + ANN search, collaborative filtering ("people like you"), popular/trending, recently watched. Multiple sources are merged.', m: [['u', 'cg', 'user id + context', 'sky'], ['cg', 'rk', '~1000 candidates', 'gold']], n: ['recall matters here'] },
      { t: 'Stage 2: ranking', x: 'A richer model (gradient-boosted trees or a deep net) uses many features (user history, item stats, context, time of day) to predict <b>click/watch probability</b> for each candidate, then sorts them.', g: ['rk'], n: ['precision matters here', 'features from a feature store'] },
      { t: 'Re-ranking, feedback and cold start', x: 'Final pass applies business rules: diversity, freshness, de-duplication, ads, safety. Impressions and clicks flow back as <b>training data</b>. <b>Cold start</b> (new users/items) falls back to popularity and content-based features. Measure with online <b>A/B tests</b> (CTR, watch time), not just offline accuracy.', m: [['rk', 'out', 'top 20', 'terra'], ['out', 'u', 'feed', 'sage']], n: ['A/B test every change'], k: 'Cheap and broad first, expensive and precise second.' }
    ] });

  F('pay-double-entry-ledger', { title: 'Double-entry ledger: every movement has two sides', sub: 'Move 100 from a customer to a merchant; totals must always balance.', noteTitle: 'LEDGER',
    actors: [['tx', 'laptop', 'transfer 100', 'sky'], ['d', 'db', 'debit: customer wallet', 'terra'], ['c', 'db', 'credit: merchant wallet', 'sage'], ['fee', 'db', 'credit: fee account', 'gold']],
    steps: [
      { t: 'A balance column is not enough', x: 'Updating <code>balance = balance - 100</code> in place loses history and is easy to corrupt. Finance systems store <b>immutable ledger entries</b> and derive balances from them.', n: ['append-only entries'] },
      { t: 'Every transaction has equal debits and credits', x: 'The transfer creates entries: customer −100, merchant +97, fee account +3. The entries of one transaction <b>sum to zero</b>, so money is never created or lost; an invariant you can check.', m: [['tx', 'd', '-100', 'terra'], ['tx', 'c', '+97', 'sage'], ['tx', 'fee', '+3', 'gold']], n: ['-100 + 97 + 3 = 0'], k: 'The ledger must always sum to zero; any other result is a bug.' },
      { t: 'Never edit or delete: reverse', x: 'A mistake is fixed by a new <b>reversing transaction</b>, keeping a full audit trail. Entries are written in one database transaction with an <b>idempotency key</b> so retries cannot post twice.', b: [['d', 'immutable', 'ok']], n: ['corrections = new entries'] },
      { t: 'Derive balances, use integers', x: 'Balance = sum of entries (cached/materialised for speed, reconcilable at any time). Store money as <b>integer minor units</b> (cents) with a currency code; never floating point. Reconcile your ledger against bank/PSP statements daily.', n: ['amount: 9700 cents', 'currency: INR'] }
    ] });

  F('pay-state-machine', { title: 'Payment lifecycle as a state machine', sub: 'Only certain transitions are legal.', noteTitle: 'STATES',
    actors: [['c', 'chip', 'CREATED', 'sky'], ['a', 'chip', 'AUTHORIZED', 'gold'], ['cap', 'chip', 'CAPTURED', 'sage'], ['r', 'chip', 'REFUNDED / FAILED', 'terra']],
    steps: [
      { t: 'Start at CREATED', x: 'The customer begins checkout; no money has moved. The order stores an explicit <b>status</b> and every transition is validated and logged.', b: [['c', 'current', 'ok']], n: ['status = CREATED'] },
      { t: 'AUTHORIZED: funds are held', x: 'The card network confirms the funds and <b>reserves</b> them (an authorisation hold), but the merchant has not been paid yet. Authorisations expire after a few days.', m: [['c', 'a', 'authorize', 'gold']], b: [['a', 'current', 'ok']], n: ['hold on the card'] },
      { t: 'CAPTURED: money is claimed', x: 'When goods ship, <b>capture</b> converts the hold into a real charge. Splitting auth and capture lets you ship before billing or cancel without charging.', m: [['a', 'cap', 'capture', 'sage']], b: [['cap', 'current', 'ok']], n: ['settles to merchant later'] },
      { t: 'Failures and refunds are transitions too', x: 'AUTHORIZED can go to VOIDED or FAILED; CAPTURED can go to REFUNDED (full or partial). Illegal moves (REFUNDED → CAPTURED) are rejected in code. Because gateways answer late or twice, drive transitions from <b>webhooks</b> and make handlers idempotent; reconcile stuck payments with periodic status polls.', m: [['cap', 'r', 'refund', 'terra']], b: [['r', 'terminal', 'info']], n: ['validate transitions', 'idempotent webhook handlers'], k: 'Model money flows as explicit states so every payment is always in exactly one known state.' }
    ] });

  F('pay-webhooks-exactly-once', { title: 'Webhooks: verify, dedupe, acknowledge fast', sub: 'The provider retries, so your handler must be safe to run twice.', noteTitle: 'HANDLER',
    actors: [['psp', 'cloud', 'payment provider', 'sky'], ['h', 'server', 'webhook endpoint', 'gold'], ['db', 'db', 'events table (unique id)', 'sage'], ['q', 'box', 'work queue', 'terra']],
    steps: [
      { t: 'Provider sends an event', x: 'After a payment completes, the provider POSTs a signed JSON event with a unique <b>event id</b> to your endpoint.', m: [['psp', 'h', 'POST /webhook (id=evt_9)', 'sky']], n: ['event id: evt_9'] },
      { t: 'Verify the signature', x: 'Check the HMAC signature header with your shared secret over the raw body (and timestamp to stop replays). Reject anything unsigned: anyone can POST to a public URL.', b: [['h', 'signature ok', 'ok']], n: ['HMAC over raw body'] },
      { t: 'Deduplicate by event id', x: 'Insert the event id into a table with a <b>unique constraint</b>. If it already exists, this is a retry: return 200 and do nothing. This turns <b>at-least-once delivery into exactly-once effects</b>.', m: [['h', 'db', 'INSERT evt_9', 'gold']], b: [['db', 'new (or duplicate)', 'info']], n: ['unique key = idempotency'] },
      { t: 'Acknowledge fast, process asynchronously', x: 'Respond <b>2xx within a couple of seconds</b>, putting the real work on a queue; slow handlers cause timeouts and endless retries. Events can arrive <b>out of order</b>, so fetch the latest object state or compare versions instead of trusting arrival order.', m: [['h', 'q', 'enqueue work', 'terra'], ['h', 'psp', '200 OK', 'gold']], n: ['ack fast, work later', 'handle out-of-order events'], k: 'Assume every message is delivered more than once and sometimes late.' }
    ] });

  F('data-etl-pipelines-orchestration', { title: 'An orchestrated data pipeline (Airflow-style DAG)', sub: 'Tasks with dependencies, retries and backfills.', noteTitle: 'DAG',
    actors: [['ex', 'chip', 'extract (API, DB)', 'sky'], ['tr', 'chip', 'transform / clean', 'gold'], ['ld', 'chip', 'load to warehouse', 'terra'], ['ck', 'chip', 'quality checks', 'sage']],
    steps: [
      { t: 'A DAG of tasks', x: 'An orchestrator (Airflow, Dagster, Prefect, ADF) defines the pipeline as a <b>directed acyclic graph</b>: extract → transform → load → validate, scheduled (hourly/daily) or triggered by events.', m: [['ex', 'tr', 'raw files', 'sky'], ['tr', 'ld', 'clean data', 'gold'], ['ld', 'ck', 'loaded', 'terra']], n: ['dependencies, not scripts'] },
      { t: 'Retries and alerts', x: 'Each task can retry with backoff, has timeouts and SLAs, and alerts on failure. A failed task does not run its downstream tasks.', b: [['tr', 'failed: retry 2/3', 'warn']], n: ['isolate failures'] },
      { t: 'Make tasks idempotent', x: 'A task re-run for the same date must give the <b>same result</b>: write by partition (overwrite that day) or use MERGE/upsert, not blind appends. This makes retries and <b>backfills</b> (re-running past dates) safe.', b: [['ld', 'overwrite partition', 'ok']], n: ['idempotent loads'] },
      { t: 'ETL vs ELT, and data quality', x: '<b>ETL</b> transforms before loading; <b>ELT</b> loads raw data into a cloud warehouse first and transforms there with SQL (dbt), which is simpler and re-runnable. Add <b>data-quality tests</b> (row counts, nulls, uniqueness, freshness) and lineage so bad data stops before dashboards use it.', m: [['ck', 'ld', 'tests pass', 'sage']], n: ['ELT + dbt tests'], k: 'Pipelines are production software: monitor, test and make them re-runnable.' }
    ] });

  F('data-lambda-kappa', { title: 'Lambda vs Kappa architecture', sub: 'Serving both fresh and accurate analytics.', noteTitle: 'LAYERS',
    actors: [['src', 'cloud', 'event stream', 'sky'], ['bt', 'server', 'batch layer', 'gold'], ['sp', 'server', 'speed layer', 'terra'], ['sv', 'db', 'serving layer', 'sage']],
    steps: [
      { t: 'Lambda: two paths for the same data', x: 'Raw events feed a <b>batch layer</b> (recomputes accurate views over all history, slow) and a <b>speed layer</b> (incremental real-time views, approximate). Queries merge both.', m: [['src', 'bt', 'all data', 'sky'], ['src', 'sp', 'recent events', 'sky'], ['bt', 'sv', 'batch view', 'gold'], ['sp', 'sv', 'real-time view', 'terra']], n: ['accurate + fresh'] },
      { t: 'Lambda\'s cost', x: 'You write and maintain the <b>same logic twice</b> (two code bases, two sets of bugs) and reconcile their results.', b: [['bt', 'duplicate logic', 'bad'], ['sp', 'duplicate logic', 'bad']], n: ['operational burden'] },
      { t: 'Kappa: one streaming pipeline', x: 'Keep the immutable log (Kafka) as the source of truth. One stream-processing job computes views. To fix a bug or change logic, <b>replay the log</b> through a new version of the job and swap the output.', m: [['src', 'sp', 'log (replayable)', 'sky'], ['sp', 'sv', 'views', 'terra']], n: ['one code path', 'reprocess = replay'] },
      { t: 'Choosing', x: 'Kappa is simpler when your stream engine handles full-history reprocessing and event-time correctness (Flink, Spark Structured Streaming). Lambda remains when batch tooling is far cheaper for huge historic recomputes. Modern <b>lakehouse</b> tables (Delta, Iceberg) blur the line by supporting both batch and streaming on one copy.', n: ['simplicity vs cost of replay'] }
    ] });

  F('deep-redis', { title: 'Redis: single-threaded, in-memory, data-structure server', sub: 'Why it is so fast and what you can do with it.', noteTitle: 'REDIS',
    actors: [['c', 'laptop', 'clients', 'sky'], ['ev', 'box', 'event loop (1 thread)', 'gold'], ['m', 'db', 'in-memory data structures', 'terra'], ['d', 'disk', 'AOF / RDB persistence', 'sage']],
    steps: [
      { t: 'In-memory + one thread = no locks', x: 'Data lives in RAM and commands execute on a single thread via an I/O event loop, so every command is <b>atomic</b> with no lock overhead. Typical latency is sub-millisecond; 100k+ ops/s per core.', m: [['c', 'ev', 'GET, INCR, ZADD…', 'sky'], ['ev', 'm', 'execute one at a time', 'gold']], n: ['atomic commands'] },
      { t: 'More than key-value', x: 'Strings, <b>hashes</b>, <b>lists</b>, <b>sets</b>, <b>sorted sets</b> (leaderboards, rate limiters), <b>streams</b>, <b>HyperLogLog</b>, bitmaps, geo indexes, pub/sub. Pick the structure that makes your operation O(1) or O(log n).', n: ['ZADD leaderboard 100 alice', 'ZRANGE top 10'] },
      { t: 'Persistence options', x: '<b>RDB</b> snapshots (compact, can lose recent writes) and <b>AOF</b> append-only log (fsync every second or every write). Many cache uses need neither; data stores that must survive restarts use AOF.', m: [['m', 'd', 'snapshot / log', 'terra']], n: ['durability vs speed'] },
      { t: 'Scale and caveats', x: '<b>Replication</b> for read scaling and failover (Sentinel); <b>Cluster</b> shards keys across 16384 hash slots. A single slow command (<code>KEYS *</code>, huge sets) blocks everyone, memory is the cost driver, and eviction policy (LRU/LFU, TTLs) must be set for caches. Use Lua scripts or transactions for multi-step atomicity.', n: ['16384 slots', 'avoid O(n) commands'], k: 'Redis is fast because it is simple: memory, one thread, good data structures.' }
    ] });

  F('search-bm25', { title: 'TF-IDF and BM25: scoring relevance', sub: 'Rare words that appear often in a document matter most.', noteTitle: 'SCORING',
    actors: [['q', 'laptop', 'query: "kafka retries"', 'sky'], ['ix', 'db', 'inverted index', 'gold'], ['sc', 'chip', 'scorer', 'terra'], ['r', 'box', 'ranked results', 'sage']],
    steps: [
      { t: 'Term frequency (TF)', x: 'A document mentioning "kafka" 5 times is probably more about it than one mentioning it once. But 100 mentions is not 20x better, so BM25 <b>saturates</b> TF (diminishing returns).', m: [['q', 'ix', 'look up terms', 'sky']], n: ['tf: how often in this doc'] },
      { t: 'Inverse document frequency (IDF)', x: 'Common words ("the", "retries" in a DevOps corpus) say little; <b>rare terms are more informative</b>. IDF = log(N / df): "kafka" appearing in 1% of docs outweighs "retries" in 40%.', b: [['ix', 'kafka: rare', 'ok'], ['ix', 'retries: common', 'info']], n: ['idf: how rare overall'] },
      { t: 'Length normalisation', x: 'A match in a short note is more significant than the same count in a 50-page document, so BM25 penalises long documents using parameter <b>b</b>; <b>k1</b> controls TF saturation.', n: ['k1 ~ 1.2, b ~ 0.75'] },
      { t: 'Combine and rank', x: 'Score = Σ over query terms of IDF x saturated, length-normalised TF. Elasticsearch/Lucene use BM25 by default. Boost titles, fields and recency; for semantic matching combine with embeddings (hybrid search) and a learned reranker.', m: [['ix', 'sc', 'postings', 'gold'], ['sc', 'r', 'sorted by score', 'terra']], n: ['BM25 default in Lucene'], k: 'Relevance = how often, how rare, and how focused.' }
    ] });

  F('search-elasticsearch', { title: 'Elasticsearch: shards, replicas and a search request', sub: 'A distributed Lucene index.', noteTitle: 'CLUSTER',
    actors: [['c', 'laptop', 'client', 'sky'], ['co', 'box', 'coordinating node', 'gold'], ['s1', 'db', 'shard 1', 'terra'], ['s2', 'db', 'shard 2', 'sage']],
    steps: [
      { t: 'An index is split into shards', x: 'Documents are routed to a primary <b>shard</b> by <code>hash(id) % shards</code>; each shard is an independent Lucene index. <b>Replicas</b> are copies on other nodes for failover and read capacity.', b: [['s1', 'primary 1 + replica', 'info'], ['s2', 'primary 2 + replica', 'info']], n: ['shard count fixed at creation'] },
      { t: 'Scatter: query every shard', x: 'The coordinating node broadcasts the query to one copy of each shard; each shard scores its documents locally and returns the top-N ids and scores.', m: [['c', 'co', 'search', 'sky'], ['co', 's1', 'query', 'gold'], ['co', 's2', 'query', 'gold']], n: ['query phase'] },
      { t: 'Gather: merge and fetch', x: 'The coordinator merges the shard results into a global top-N, then fetches the full documents for just those ids (<b>fetch phase</b>) and returns them.', m: [['s1', 'co', 'top ids', 'terra'], ['s2', 'co', 'top ids', 'sage'], ['co', 'c', 'results', 'gold']], n: ['deep paging is expensive'] },
      { t: 'Near-real-time and caveats', x: 'New documents become searchable after a periodic <b>refresh</b> (~1 s), not instantly; durability comes from the translog. Elasticsearch is a <b>search index, not a primary database</b>: keep the source of truth elsewhere and index via CDC. Mind mapping explosions and heap sizing.', n: ['refresh ~1s', 'not your system of record'], k: 'Scatter to all shards, gather and merge the best.' }
    ] });

  F('geo-proximity-search', { title: 'Proximity search: find places near me', sub: 'Index by cell, query neighbours, then filter by exact distance.', noteTitle: 'NEARBY',
    actors: [['u', 'laptop', 'user (lat, lon)', 'sky'], ['svc', 'server', 'search service', 'gold'], ['ix', 'db', 'cell index (geohash/H3)', 'terra'], ['out', 'box', 'results', 'sage']],
    steps: [
      { t: 'Naive search scans everything', x: '<code>WHERE distance(lat, lon, …) &lt; 5km</code> over millions of rows is a full scan: no index can help a distance function.', b: [['ix', 'full scan', 'bad']], n: ['O(n) per query'] },
      { t: 'Convert location to a cell ID', x: 'Index each business under its <b>geohash/H3/S2 cell</b>. Compute the user\'s cell and the <b>neighbouring cells</b> covering the radius.', m: [['u', 'svc', 'lat, lon, 5 km', 'sky'], ['svc', 'ix', 'cells: c0 + 8 neighbours', 'gold']], n: ['pick cell size ~ radius'] },
      { t: 'Fetch candidates, then rank precisely', x: 'The index returns the few hundred points in those cells quickly. Compute the exact <b>haversine distance</b>, filter beyond the radius, and sort by distance, rating or relevance.', m: [['ix', 'svc', 'candidates', 'terra'], ['svc', 'out', 'top 20 by distance', 'sage']], n: ['approximate then exact'] },
      { t: 'Moving objects and scale', x: 'For static places precompute and cache by cell. For moving drivers (Uber) keep positions in memory (Redis GEO) and update cells on each ping. Shard by region; use <b>quadtrees</b> for uneven density (city centres vs countryside).', n: ['static: DB index', 'moving: in-memory grid'], k: 'Turn a 2-D distance problem into a 1-D index lookup plus a small exact filter.' }
    ] });

  F('devops-feature-flags', { title: 'Feature flags: deploy is not release', sub: 'Ship code dark, then turn it on gradually.', noteTitle: 'ROLLOUT',
    actors: [['dev', 'laptop', 'developer', 'sky'], ['fl', 'box', 'flag service', 'gold'], ['app', 'server', 'app (new code, flag off)', 'terra'], ['u', 'person', 'users', 'sage']],
    steps: [
      { t: 'Deploy with the feature OFF', x: 'The new code is merged and deployed behind <code>if (flags.newCheckout)</code>. Users see no change, so deployment risk is separated from release risk and you avoid long-lived branches.', m: [['dev', 'app', 'deploy', 'sky']], b: [['app', 'flag: off', 'info']], n: ['trunk-based development'] },
      { t: 'Turn on for the team, then 1%', x: 'Flags can target by user, tenant or percentage. Enable internally first, then 1% of users, watching error rates and latency.', m: [['fl', 'app', 'flag: on for 1%', 'gold'], ['u', 'app', 'requests', 'sage']], n: ['progressive delivery'] },
      { t: 'Problem? Kill switch', x: 'If metrics degrade, switch the flag off in seconds with no redeploy or rollback. This is the fastest incident mitigation available.', b: [['fl', 'flag: off', 'bad'], ['app', 'old path', 'ok']], n: ['instant rollback'] },
      { t: 'Ramp to 100% and clean up', x: 'Increase gradually (5, 25, 50, 100%), then <b>remove the flag and dead code</b>: stale flags are technical debt and a source of untested combinations. Types: release flags (short-lived), ops flags (kill switches), experiment flags (A/B), permission flags. Tools: LaunchDarkly, Unleash, Azure App Configuration.', n: ['delete flags after rollout'], k: 'Decouple deploying code from exposing it to users.' }
    ] });

  F('net-rest', { title: 'REST: resources, verbs and status codes', sub: 'A request to a resource URL with a standard method.', noteTitle: 'REST',
    actors: [['c', 'laptop', 'client', 'sky'], ['api', 'server', 'API', 'terra'], ['db', 'db', 'orders table', 'sage']],
    steps: [
      { t: 'Nouns in URLs, verbs in methods', x: 'Model <b>resources</b> (<code>/orders</code>, <code>/orders/42</code>) and use HTTP methods: GET read, POST create, PUT replace, PATCH partial update, DELETE remove. Avoid verbs in paths like /createOrder.', m: [['c', 'api', 'GET /orders/42', 'sky'], ['api', 'db', 'SELECT', 'terra'], ['api', 'c', '200 + JSON', 'terra']], n: ['GET is safe + idempotent'] },
      { t: 'Create with POST', x: 'POST to the collection creates a resource and returns <b>201 Created</b> with a <code>Location</code> header. POST is not idempotent, so use an <b>idempotency key</b> for retries.', m: [['c', 'api', 'POST /orders', 'sky'], ['api', 'c', '201 Created, Location: /orders/43', 'terra']], n: ['201 + Location'] },
      { t: 'Use status codes meaningfully', x: '2xx success; <b>400</b> bad input, <b>401</b> not authenticated, <b>403</b> not allowed, <b>404</b> not found, <b>409</b> conflict, <b>422</b> validation, <b>429</b> rate limited; 5xx server faults. Return a consistent error body (RFC 7807 problem+json).', b: [['api', '404 / 409 / 429', 'info']], n: ['errors are part of the contract'] },
      { t: 'Statelessness, caching, versioning', x: 'Each request carries everything needed (no server session). GETs can be cached (ETag, Cache-Control). Evolve the API without breaking clients: additive changes, a version in the path or header (<code>/v2/</code>), and deprecation notices. HATEOAS (links in responses) is the theoretical ideal, rarely used fully.', n: ['stateless', 'cacheable', 'versioned'], k: 'REST is a convention for predictable APIs, so consistency matters more than purity.' }
    ] });

  F('api-versioning', { title: 'API versioning without breaking clients', sub: 'Make changes backward compatible; version only when you must.', noteTitle: 'COMPAT',
    actors: [['old', 'laptop', 'old client (v1)', 'sky'], ['new', 'laptop', 'new client (v2)', 'sage'], ['gw', 'box', 'API', 'gold']],
    steps: [
      { t: 'Safe (additive) changes', x: 'Adding an optional field, a new endpoint or a new enum value clients ignore is <b>backward compatible</b>: old clients keep working. Make clients tolerant readers (ignore unknown fields).', m: [['old', 'gw', 'v1 request', 'sky'], ['gw', 'old', 'extra field ignored', 'gold']], b: [['gw', 'additive', 'ok']], n: ['add, do not remove'] },
      { t: 'Breaking changes', x: 'Removing or renaming a field, changing a type, tightening validation or changing semantics breaks existing clients silently. These need a new version.', b: [['old', 'breaks', 'bad']], n: ['rename = remove + add'] },
      { t: 'Where to put the version', x: '<b>URL path</b> <code>/v2/orders</code> (simplest, cache-friendly), <b>header</b> (<code>Accept: …v2</code>), or query param. Run both versions side by side during migration; share business logic behind both.', m: [['new', 'gw', '/v2/orders', 'sage']], n: ['v1 + v2 in parallel'] },
      { t: 'Deprecate with a timeline', x: 'Announce deprecation, return <code>Deprecation</code>/<code>Sunset</code> headers, track who still calls v1 from logs, contact them, then retire. For mobile apps old versions live for years, so plan long overlap. <b>Consumer-driven contract tests</b> catch accidental breaks before release.', n: ['measure v1 usage', 'contract tests in CI'], k: 'Prefer evolving one API compatibly over multiplying versions.' }
    ] });

  F('devops-cicd', { title: 'CI/CD pipeline stages', sub: 'From commit to production, automatically.', noteTitle: 'PIPELINE',
    actors: [['dev', 'laptop', 'commit', 'sky'], ['ci', 'server', 'CI: build + test', 'gold'], ['art', 'box', 'artifact registry', 'terra'], ['cd', 'server', 'CD: deploy', 'sage']],
    steps: [
      { t: 'Continuous integration', x: 'Every push triggers a build: compile, unit tests, lint, static analysis and dependency scans. Fast feedback (minutes) catches breakage before it reaches main.', m: [['dev', 'ci', 'push', 'sky']], n: ['fail fast'] },
      { t: 'Build once, store the artifact', x: 'Produce one immutable, versioned artifact (container image, package) and push it to a registry. The <b>same artifact</b> moves through all environments; never rebuild per environment.', m: [['ci', 'art', 'image:1.4.2', 'gold']], n: ['build once, deploy many'] },
      { t: 'Deploy to staging and test', x: 'CD deploys the artifact to staging with environment-specific config, then runs integration, smoke and end-to-end tests.', m: [['art', 'cd', 'pull', 'terra'], ['cd', 'cd', 'staging tests', 'sage']], n: ['config outside the artifact'] },
      { t: 'Production: gated and progressive', x: 'Approval gates where required, then a safe rollout (rolling, blue-green, canary) with automated health checks and <b>automatic rollback</b> on failure. Continuous <b>delivery</b> = always releasable with a manual go; continuous <b>deployment</b> = every passing change ships automatically.', b: [['cd', 'canary 5%', 'info']], n: ['health-gated rollout'], k: 'Automate the path to production so releases are boring.' }
    ] });

  F('devops-containers-k8s', { title: 'From Dockerfile to a running pod', sub: 'Image, registry, cluster, pod.', noteTitle: 'FLOW',
    actors: [['df', 'laptop', 'Dockerfile + code', 'sky'], ['img', 'box', 'image', 'gold'], ['reg', 'db', 'registry', 'terra'], ['k', 'server', 'Kubernetes pod', 'sage']],
    steps: [
      { t: 'Build an image', x: '<code>docker build</code> turns the Dockerfile into layers: base OS, dependencies, your app. Layers are cached so rebuilds are quick when only code changed.', m: [['df', 'img', 'docker build', 'sky']], n: ['layered, immutable'] },
      { t: 'Push to a registry', x: 'Tag the image with a version and push it to a registry (ACR, ECR, Docker Hub) so every environment can pull exactly the same bits.', m: [['img', 'reg', 'push myapp:1.4.2', 'gold']], n: ['never use :latest in prod'] },
      { t: 'Kubernetes pulls and runs it', x: 'A Deployment manifest says "run 3 replicas of myapp:1.4.2". The scheduler places pods on nodes, the kubelet pulls the image and starts the container.', m: [['reg', 'k', 'pull', 'terra']], b: [['k', 'running', 'ok']], n: ['desired state: 3 replicas'] },
      { t: 'Self-healing and scaling', x: 'If a pod dies, the controller starts another to restore the desired count. Services give stable networking, probes route traffic only to ready pods, and the HPA scales replicas on CPU or custom metrics.', g: ['k'], n: ['declarative: describe, do not script'], k: 'You declare desired state; Kubernetes continuously reconciles reality to it.' }
    ] });
})();
