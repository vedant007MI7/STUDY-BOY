/* CS CORE: the remaining OS, networking, DBMS, programming and software topics */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, C = 'cscore', F = H.flow, M = H.map, T = H.tbl;
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }

  /* ---------------- OPERATING SYSTEMS ---------------- */
  F(C, 'os-intro', 'What the OS does when you read a file', 'User mode asks, kernel mode does.', ['a|laptop|App (user mode)|sky', 'k|server|Kernel|gold', 'd|db|Disk|sage'], [
    ['Programs cannot touch hardware', 'Applications run in <b>user mode</b>; only the <b>kernel</b> runs privileged instructions.', [], ['a|user mode|info', 'k|kernel mode|terra'], ['two modes']],
    ['System call', '<code>read(fd, buf, n)</code> traps into the kernel: the CPU switches mode.', ['a>k|read()|sky'], [], ['the only doorway']],
    ['Check and locate', 'The kernel checks permissions and asks the file system which disk blocks hold the data.', [], ['k|allowed?|gold'], ['security + files']],
    ['Start the I/O and switch', 'The driver starts the disk; meanwhile the scheduler runs another process.', ['k>d|read blocks|gold'], ['a|blocked|terra'], ['never idle']],
    ['Interrupt', 'The disk signals that the data is ready.', ['d>k|interrupt|sage'], [], ['hardware → OS']],
    ['Return to the program', 'The kernel copies the data and returns to user mode.', ['k>a|data|gold'], ['a|running|sage'], ['mode switch back']],
    ['The five jobs, and kernel designs', 'Processes, memory, files, I/O and protection. Monolithic (Linux), microkernel, or hybrid (Windows, macOS).', [], [], ['manage + protect'], 'The OS is a referee and a simple interface over hardware.']
  ], 'OS BASICS');

  T(C, 'os-multicore', 'Multiprogramming, time sharing, multiprocessing', 'Job A: 2 CPU, 3 I/O, 2 CPU. Job B: 3 CPU.', 6, 11, function (t) {
    t.set(0, 0, 't'); for (var i = 1; i <= 10; i++) t.set(0, i, i);
    ['1 job', 'multi', 'slice', 'CPU 1', 'CPU 2'].forEach(function (n, r) { t.set(r + 1, 0, n); });
    function fill(r, seq) { seq.forEach(function (v, i) { t.set(r, i + 1, v); }); }
    t.step('Two jobs', 'A does some CPU work, waits for I/O, then computes again. B only computes.', { note: ['A: CPU, I/O, CPU'] });
    fill(1, ['A', 'A', 'idle', 'idle', 'idle', 'A', 'A', 'B', 'B', 'B']);
    t.step('One program at a time', 'The CPU sits <b>idle</b> while A waits for I/O. Total: 10 units.', { cur: cells(1, 3, 5), note: ['10 units, 3 idle'] });
    fill(2, ['A', 'A', 'B', 'B', 'B', 'A', 'A']);
    t.step('Multiprogramming', 'Both jobs are in memory: when A waits, B runs. Total: 7 units.', { cur: cells(2, 3, 5), note: ['7 units, 0 idle'] });
    fill(3, ['A', 'B', 'A', 'B', 'B', 'idle', 'A', 'A']);
    t.step('Time sharing', 'Switch every time slice, so each user sees progress at once: B starts at unit 2, not 3.', { cur: cells(3, 1, 4), note: ['responsive'] });
    fill(4, ['A', 'A', 'idle', 'idle', 'idle', 'A', 'A']); fill(5, ['B', 'B', 'B']);
    t.step('Multiprocessing', 'Two CPUs run A and B at the <b>same instant</b> (SMP: shared memory; NUMA: memory near each CPU).', { cur: cells(4, 1, 2).concat(cells(5, 1, 3)), note: ['true parallelism'] });
    t.step('Real-time systems', 'Here the goal is deadlines, not throughput. Hard: a miss is a failure. Soft: quality drops.', { note: ['hard vs soft'], k: 'Concurrency is interleaving; parallelism needs more than one core.' });
  }, { nt: 'CPU TIMELINE' });

  F(C, 'os-linux-practical', 'Linux internals in one walk', 'Signals, limits, and what to look at.', ['u|person|You|sky', 'p|box|Process 4242|gold', 'k|server|Kernel|sage'], [
    ['SIGTERM (15): please stop', '<code>kill 4242</code>: the process can catch it, flush files and exit cleanly.', ['u>p|SIGTERM|sky'], ['p|cleaning up|info'], ['catchable']],
    ['SIGKILL (9): stop now', '<code>kill -9</code> cannot be caught or ignored; the kernel removes the process with no cleanup.', ['u>k|kill -9|terra', 'k>p|removed|terra'], ['p|gone|terra'], ['last resort']],
    ['Look inside: /proc', 'Everything is a file: <code>/proc/4242/status</code> shows memory and state. <code>nice</code> changes priority.', ['u>k|cat /proc|sky', 'k>u|status|sage'], [], ['lsof: open files']],
    ['Trace it', '<code>strace</code> shows each system call, which explains a hang.', ['p>k|futex, read…|gold'], ['p|waiting|terra'], ['strace']],
    ['Containers', '<b>Namespaces</b> limit what a process sees; <b>cgroups</b> limit what it can use.', ['k>p|limits|sage'], ['p|512 MB cap|info'], ['the basis of Docker']],
    ['Out of memory', 'The <b>OOM killer</b> picks a process and kills it to save the system.', ['k>p|OOM kill|terra'], ['p|killed|terra'], ['check dmesg']],
    ['Load average', 'Tasks running or waiting, averaged over 1, 5 and 15 minutes. Compare it with the number of cores.', [], ['k|load 3.2 / 4 cores|info'], ['above cores = queueing'], 'TERM first, KILL last; measure before guessing.']
  ], 'LINUX');

  H.arr(C, 'os-security', 'Buffer overflow and its defences', 'A 4-byte buffer on the stack, then a canary and the return address.', ['', '', '', '', 'CAN', 'RET'], function (c, s) {
    s('The stack frame', 'Four buffer bytes, then a <b>canary</b> value, then the <b>return address</b>.', { note: ['buf[4] | canary | ret'] });
    c.a[0].v = 'h'; c.a[1].v = 'i'; s('Normal input', '"hi" stays inside the buffer.', { done: [0, 1], note: ['fits'] });
    for (var i = 0; i < 6; i++) c.a[i].v = 'A';
    s('Overflow', 'No length check: six A’s run past the buffer and overwrite the canary and the return address.', { alt: [4, 5], hi: [4, 5], note: ['attacker controls ret'] });
    s('Stack canary', 'Before returning, the program checks the canary. It changed, so it aborts instead of jumping.', { hi: [4], alt: [5], note: ['abort'] });
    s('DEP / NX', 'Data pages are not executable, so bytes injected into the buffer cannot run as code.', { alt: [0, 1, 2, 3], note: ['write XOR execute'] });
    s('ASLR', 'Stack, heap and libraries load at random addresses, so the attacker cannot guess where to jump.', { alt: [5], note: ['random layout'] });
    s('Defence in depth', 'Bounds-checked functions, least privilege, sandboxing and patching: several layers, since any one can fail.', { done: [0, 1, 2, 3, 4, 5], note: ['layers'], k: 'Protection controls access; security survives attackers.' });
  }, { flat: true, nt: 'STACK FRAME', legend: [['written', 'terra'], ['safe', 'sage'], ['attacked', 'lilac']] });

  F(C, 'os-interview-scenarios', 'What happens when you run ./app?', 'The classic scenario question.', ['s|laptop|Shell|sky', 'k|server|Kernel|gold', 'l|box|Loader|lilac', 'p|cube|Process|sage'], [
    ['fork()', 'The shell asks the kernel to copy itself (copy-on-write).', ['s>k|fork()|sky'], ['p|child|info'], ['new PID']],
    ['exec()', 'The child replaces its program with <code>app</code>.', ['p>k|exec("app")|sage'], [], ['same process, new code']],
    ['Load', 'The loader maps code, data and shared libraries into the address space.', ['k>l|map file|gold', 'l>p|code + data|lilac'], [], ['virtual memory']],
    ['Stack and heap', 'Pages are only brought in when first touched.', [], ['p|stack + heap|info'], ['demand paging']],
    ['Scheduled', 'It joins the ready queue and gets the CPU; the shell waits for it to exit.', ['k>p|run|gold'], ['p|running|sage'], ['wait() for exit']],
    ['Segmentation fault', 'Touching memory you do not own (null pointer, stack overflow) makes the kernel send SIGSEGV.', ['p>k|bad address|terra', 'k>p|SIGSEGV|terra'], ['p|crashed|terra'], ['invalid access']],
    ['Leak, stack, heap', 'A leak is heap memory never freed (find it with valgrind or heap profiles). Stack: automatic, per thread, small. Heap: dynamic, shared.', [], ['p|profile it|info'], ['stack vs heap'], 'Tell the story: fork, exec, load, schedule, exit.']
  ], 'RUN A PROGRAM');

  M(C, 'os-types', 'Types of operating systems', 'Each is built around a different goal.', 'hub', [
    ['disc:OS', 'One core job, many goals', 'Manage hardware for programs; the priority differs.'],
    ['box:Batch', 'Batch', 'Jobs queue and run without interaction: payroll, nightly reports.', 'throughput'],
    ['laptop:Time-sharing', 'Time-sharing', 'Interactive use; rapid switching keeps response time low.', 'response'],
    ['server:Distributed', 'Distributed and network OS', 'Many machines cooperate; a distributed OS makes them look like one.', 'many PCs'],
    ['chip:Real-time', 'Real-time', 'Deadlines: airbags (hard), video playback (soft).', 'deadlines'],
    ['cube:Embedded', 'Embedded', 'Small devices with tight memory: washing machines, routers.', 'small'],
    ['person:Mobile', 'Mobile, single or multi-user', 'Android and iOS manage battery and app sandboxes.', 'battery']
  ], 'Ask what the system optimises for.', 'OS TYPES');

  T(C, 'os-sync-practical', 'counter++ with two threads', 'Why it loses updates, and how CAS fixes it.', 8, 4, function (t) {
    t.row(0, ['step', 'thread A', 'thread B', 'memory']); t.set(1, 3, 0);
    t.step('Three hidden steps', '<code>counter++</code> is read, add, write. Another thread can slip in between.', { note: ['counter = 0'] });
    t.row(1, [1, 'read 0', '', 0]); t.step('A reads 0', 'A keeps 0 in a register.', { cur: [[1, 1]] });
    t.row(2, [2, '', 'read 0', 0]); t.step('B reads 0 too', 'B sees the same old value.', { cur: [[2, 2]] });
    t.row(3, [3, 'write 1', '', 1]); t.step('A writes 1', 'Memory is now 1.', { cur: [[3, 1], [3, 3]] });
    t.row(4, [4, '', 'write 1', 1]); t.step('B writes 1: an update is lost', 'Two increments, but the counter is 1. This is a <b>race condition</b>.', { cur: [[4, 2], [4, 3]], note: ['expected 2, got 1'] });
    t.row(5, [5, 'CAS 0→1', '', 1]); t.step('Compare-and-swap', 'Atomically: write 1 only if memory still holds 0. A succeeds.', { cur: [[5, 1], [5, 3]], used: cells(1, 0, 3).concat(cells(2, 0, 3), cells(3, 0, 3), cells(4, 0, 3)) });
    t.row(6, [6, '', 'CAS fail', 1]); t.step('B fails', 'Memory is no longer 0, so B must reread.', { cur: [[6, 2]], alt: [[6, 3]] });
    t.row(7, [7, '', 'CAS 1→2', 2]); t.step('B retries: 2', 'Correct, without a lock. Beware <b>ABA</b> (value changed and changed back), <b>false sharing</b> and memory ordering. Immutability avoids all of this.', { cur: [[7, 2], [7, 3]], note: ['no lost update'], k: 'Make the read-modify-write atomic, or do not share mutable state.' });
  }, { nt: 'ATOMICS' });

  T(C, 'os-pyq', 'Round Robin worked example (quantum 2)', 'Bursts: P1=5, P2=3, P3=1, all arrive at 0.', 9, 10, function (t) {
    t.set(0, 0, 'time'); for (var i = 1; i <= 9; i++) t.set(0, i, i - 1);
    ['P1', 'P2', 'P3'].forEach(function (p, r) { t.set(r + 1, 0, p); });
    function run(p, a, b) { var o = []; for (var i = a; i < b; i++) { t.set(p, i + 1, '■'); o.push([p, i + 1]); } return o; }
    t.step('Set up the chart', 'Ready queue: P1, P2, P3. Each gets at most 2 units, then goes to the back.', { note: ['queue P1 P2 P3'] });
    [[1, 0, 2, 'P1 runs 0–2', 'P2 P3 P1'], [2, 2, 4, 'P2 runs 2–4', 'P3 P1 P2'], [3, 4, 5, 'P3 runs 4–5 and finishes', 'P1 P2'], [1, 5, 7, 'P1 runs 5–7', 'P2 P1'], [2, 7, 8, 'P2 runs 7–8 and finishes', 'P1'], [1, 8, 9, 'P1 runs 8–9 and finishes', 'empty']].forEach(function (x) {
      var c = run(x[0], x[1], x[2]); t.step(x[3], 'Then the next process in the queue.', { cur: c, note: ['queue ' + x[4]] });
    });
    t.row(5, ['proc', 'burst', 'done', 'wait']); t.row(6, ['P1', 5, 9, 4]); t.row(7, ['P2', 3, 8, 5]); t.row(8, ['P3', 1, 5, 4]);
    t.step('Waiting = completion − burst', 'P1 = 4, P2 = 5, P3 = 4. Average <b>13/3 ≈ 4.33</b>.', { cur: col(3, 6, 8), note: ['avg wait 4.33'] });
    t.step('Effective access time', 'TLB hit 90%, TLB 10 ns, memory 100 ns: 0.9×110 + 0.1×210 = <b>120 ns</b>.', { note: ['EAT 120 ns'] });
    t.step('Two more favourites', '32-bit address, 4 KB pages, 4-byte entries: 2²⁰ × 4 B = <b>4 MB</b> page table. Semaphore 7, ten P() and four V(): 7 − 10 + 4 = <b>1</b>.', { note: ['4 MB, value 1'], k: 'Draw the chart first; the numbers follow from it.' });
  }, { nt: 'PRACTICE' });

  /* ---------------- NETWORKS ---------------- */
  var pc = ['a', 'b', 'c', 'd', 'e'], mesh = [];
  pc.forEach(function (x, i) { pc.slice(i + 1).forEach(function (y) { mesh.push([x, y]); }); });
  var star = pc.map(function (x) { return ['h', x]; });
  H.graph(C, 'cn-intro', 'Network topologies', 'The same five computers, wired differently.', { a: [-1.8, -1.9], b: [1.8, -1.9], c: [3, .5], d: [0, 2.1], e: [-3, .5], h: [0, 0] }, mesh.concat(star), function (s) {
    var chain = [['e', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'd']], ringE = chain.concat([['d', 'e']]);
    s('By size', 'PAN (your desk), LAN (a building), MAN (a city), WAN (the world).', { edges: [], hide: ['h'], note: ['PAN < LAN < MAN < WAN'] });
    s('Star: the common one', 'Every machine connects to one switch. Easy to manage; the switch is a single point of failure.', { edges: star, cur: 'h', note: ['n links'] });
    s('Bus', 'One shared line: cheap, but a break splits it and senders collide.', { edges: chain, hide: ['h'], note: ['shared medium'] });
    s('Ring', 'Each node links to two neighbours; a token or a second ring handles failures.', { edges: ringE, hide: ['h'], note: ['n links'] });
    s('Mesh', 'Every pair linked: very reliable, but n(n−1)/2 = <b>10</b> links for 5 nodes. A tree nests stars.', { edges: mesh, hide: ['h'], note: ['10 links'] });
    s('Circuit vs packet switching', 'A phone call reserves one path. The internet splits data into packets that may take different routes.', { edges: ringE, hide: ['h'], tree: [['a', 'b'], ['b', 'c'], ['e', 'a'], ['d', 'e'], ['c', 'd']], cur: ['a', 'c'], note: ['two routes a → c'] });
    s('How we measure it', '<b>Bandwidth</b> capacity, <b>throughput</b> actual rate, <b>latency</b> delay, <b>jitter</b> delay variation, and <b>loss</b>.', { edges: star, vis: ['a', 'b', 'c', 'd', 'e', 'h'], note: ['5 metrics'], k: 'Real networks are mostly stars of switches, joined by routers.' });
  }, { text: { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', h: 'SW' }, nt: 'TOPOLOGY' });

  F(C, 'cn-scenarios', 'You type a URL and press Enter', 'Then the ladder for when it fails.', ['b|laptop|Browser|sky', 'd|cloud|DNS|gold', 's|server|Server|sage', 'q|db|App + DB|lilac'], [
    ['Check the caches', 'HSTS upgrades to HTTPS; a cached copy may answer at once.', [], ['b|cache, HSTS|info'], ['maybe no network']],
    ['DNS lookup', 'Name to IP address, through resolver, root, TLD and authoritative servers.', ['b>d|example.com?|sky', 'd>b|93.184.x.x|gold'], [], ['UDP, cached by TTL']],
    ['TCP handshake', 'ARP finds the gateway’s MAC, then SYN, SYN-ACK, ACK.', ['b>s|SYN|sky', 's>b|SYN-ACK|sage', 'b>s|ACK|sky'], [], ['port 443']],
    ['TLS handshake', 'Verify the certificate and agree on keys.', ['s>b|certificate|sage'], ['b|encrypted|sage'], ['HTTPS']],
    ['Request and work', 'The load balancer forwards to the app, which may query the database.', ['b>s|GET /|sky', 's>q|query|lilac', 'q>s|rows|lilac'], [], ['server side']],
    ['Response and render', 'The browser parses HTML, fetches CSS, JS and images, then paints.', ['s>b|200 + HTML|sage'], ['b|rendered|sage'], ['more requests']],
    ['Troubleshooting ladder', '<code>ip a</code> → ping the gateway → <code>nslookup</code> → <code>traceroute</code> → <code>nc</code> the port → <code>curl -v</code> → firewall or proxy.', [], ['b|bottom up|terra'], ['one layer at a time'], 'Test the layers in order and stop at the first that fails.']
  ], 'URL');

  /* ---------------- DATABASES ---------------- */
  M(C, 'db-intro', 'The three-schema architecture', 'Each level hides the one below.', 'stack', [
    ['person:Views', 'External level', 'What each user or app sees: views with only their columns.'],
    ['box:Logical', 'Logical level', 'Tables, columns, types and constraints. Changing storage should not affect it.'],
    ['db:Physical', 'Physical level', 'Files, pages and indexes on disk. <b>Data independence</b>: change a lower level without touching the one above.'],
    ['server:DBMS', 'What a DBMS adds over files', 'Less redundancy, integrity, concurrency control, recovery and security.'],
    ['flat:SQL', 'Four SQL families', 'DDL (CREATE, ALTER), DML (SELECT, INSERT), DCL (GRANT), TCL (COMMIT, ROLLBACK).']
  ], 'Apps talk to the logical schema, never to the disk layout.', 'DBMS');

  H.graph(C, 'db-er', 'From an ER diagram to tables', 'Students, courses and departments.', { D: [-3.3, -1.4], S: [-1, -1.4], Cn: [2.2, -1.4], En: [.6, .3], Ph: [-2.2, 1.3], Se: [2.6, 1.3] }, [['D', 'S'], ['S', 'Cn'], ['S', 'En'], ['En', 'Cn'], ['S', 'Ph'], ['Cn', 'Se']], function (s) {
    var one = [['D', 'S']], j = [['D', 'S'], ['S', 'En'], ['En', 'Cn']];
    s('Entities and attributes', 'Entities become tables: Department, Student, Course. Each has a primary key.', { edges: [], hide: ['En', 'Ph', 'Se'], q: ['D', 'S', 'Cn'], note: ['entity → table'] });
    s('One to many', 'A department has many students: put <code>dept_id</code> as a foreign key on the <b>N</b> side.', { edges: one, hide: ['En', 'Ph', 'Se'], cur: ['D', 'S'], note: ['FK on Student'] });
    s('Many to many', 'A student takes many courses and a course has many students. A single FK column cannot hold that.', { edges: one.concat([['S', 'Cn']]), hide: ['En', 'Ph', 'Se'], cur: ['S', 'Cn'], note: ['M : N'] });
    s('Junction table', 'Add <code>Enrolment(student_id, course_id, grade)</code>: two foreign keys that together form the primary key.', { edges: j, hide: ['Ph', 'Se'], cur: 'En', note: ['two 1:N links'] });
    s('Multivalued attribute', 'Several phones per student go into <code>StudentPhone(student_id, phone)</code>.', { edges: j.concat([['S', 'Ph']]), hide: ['Se'], cur: 'Ph', note: ['its own table'] });
    s('Weak entity', 'Section 1 means nothing without its course: key = (course_id, section_no).', { edges: j.concat([['S', 'Ph'], ['Cn', 'Se']]), cur: 'Se', note: ['owner’s key inside'] });
    s('Inheritance', 'Generalisation (Person → Student, Teacher) maps to one table, or a table per subtype sharing the key.', { edges: j.concat([['S', 'Ph'], ['Cn', 'Se']]), vis: ['D', 'S', 'Cn', 'En', 'Ph', 'Se'], note: ['model the is-a'], k: '1:N → foreign key. M:N → junction table.' });
  }, { text: { D: 'Dept', S: 'Stud', Cn: 'Course', En: 'Enrol', Ph: 'Phone', Se: 'Sect' }, nt: 'MAPPING' });

  T(C, 'db-keys', 'Keys and referential integrity', 'A student table and a marks table that points to it.', 7, 4, function (t) {
    t.row(0, ['id', 'email', 'roll', 'name']); t.row(1, [1, 'a@x.in', 'R01', 'Asha']); t.row(2, [2, 'b@x.in', 'R02', 'Ben']); t.row(3, [3, 'c@x.in', 'R03', 'Asha']);
    t.row(4, ['stu_id', 'mark']); t.row(5, [1, 88]); t.row(6, [3, 71]);
    t.step('Names repeat', '"Asha" appears twice, so a name cannot identify a row.', { alt: [[1, 3], [3, 3]], note: ['not unique'] });
    t.step('Super key', 'Any set of columns that is unique: (id, name) works, but has a spare column.', { cur: col(0, 1, 3).concat(col(3, 1, 3)), note: ['unique, maybe not minimal'] });
    t.step('Candidate keys', 'Minimal super keys: id, email, roll.', { cur: col(0, 1, 3).concat(col(1, 1, 3), col(2, 1, 3)), note: ['3 candidates'] });
    t.step('Primary and alternate', 'Pick id (a <b>surrogate</b>) as primary: unique and not null. email and roll are alternate keys.', { used: col(0, 1, 3), alt: col(1, 1, 3).concat(col(2, 1, 3)), note: ['PK = id'] });
    t.step('Foreign key', '<code>marks.stu_id</code> must match an existing id (or be null): referential integrity.', { cur: [[5, 0], [6, 0]], used: [[1, 0], [3, 0]], note: ['FK → id'] });
    t.step('Delete student 1', 'RESTRICT refuses, CASCADE deletes his marks too, SET NULL keeps the mark with no owner.', { alt: cells(1, 0, 3).concat(cells(5, 0, 1)), note: ['ON DELETE …'] });
    t.step('Three integrity rules', 'Entity (PK not null), referential (FK matches) and domain (valid values, e.g. mark 0–100).', { note: ['entity, referential, domain'], k: 'Let the database enforce rules; application checks can be bypassed.' });
  }, { nt: 'KEYS' });

  T(C, 'db-algebra', 'Relational algebra step by step', 'Employee rows, then a join with departments.', 8, 5, function (t) {
    var E = [[1, 'Asha', 'IT', 70], [2, 'Ben', 'HR', 40], [3, 'Cara', 'IT', 55], [4, 'Dev', 'HR', 90]];
    t.row(0, ['id', 'name', 'dept', 'sal']); E.forEach(function (r, i) { t.row(i + 1, r); });
    t.row(5, ['dept', 'city']); t.row(6, ['IT', 'Pune']); t.row(7, ['HR', 'Delhi']);
    t.step('Relations are sets of tuples', 'Every operator takes relations and returns a relation, so they compose.', { note: ['Emp, Dept'] });
    t.step('Selection σ sal>50', 'Filters <b>rows</b>.', { cur: cells(1, 0, 3).concat(cells(3, 0, 3), cells(4, 0, 3)), note: ['σ → rows'] });
    t.step('Projection π name', 'Picks <b>columns</b> (and removes duplicates).', { cur: [[1, 1], [3, 1], [4, 1]], note: ['π → columns'] });
    t.step('Cartesian product', 'Emp × Dept pairs every row with every row: 4 × 2 = <b>8</b> tuples.', { alt: col(2, 1, 4).concat(col(0, 6, 7)), note: ['8 pairs'] });
    t.set(0, 4, 'city'); E.forEach(function (r, i) { t.set(i + 1, 4, r[2] === 'IT' ? 'Pune' : 'Delhi'); });
    t.step('Join = product + selection', 'Keep the pairs where the department matches.', { cur: col(4, 1, 4), note: ['Emp ⋈ Dept'] });
    t.step('Push selections down', 'An optimiser filters rows <b>before</b> joining, so fewer pairs are built.', { used: cells(1, 0, 3).concat(cells(3, 0, 3), cells(4, 0, 3)), alt: cells(2, 0, 3), note: ['same result, cheaper'] });
    t.step('The rest', 'Union, intersection and difference need matching columns; rename relabels; <b>division</b> answers "for all".', { note: ['∪ ∩ − ÷ ρ'], k: 'SQL is relational algebra with a friendlier face.' });
  }, { nt: 'ALGEBRA' });

  T(C, 'db-sql-core', 'The order a query really runs', "SELECT cust, SUM(amt) FROM o WHERE st='ok' GROUP BY cust HAVING SUM(amt)>50 …", 7, 6, function (t) {
    var R = [['A', 50, 'ok'], ['B', 20, 'ok'], ['A', 70, 'ok'], ['B', 10, 'no'], ['C', 200, 'ok'], ['C', 5, 'ok']];
    t.row(0, ['cust', 'amt', 'st']); R.forEach(function (r, i) { t.row(i + 1, r); });
    t.step('1 · FROM and JOIN', 'First, gather the rows.', { cur: cells(0, 0, 2), note: ['6 rows'] });
    t.step('2 · WHERE', 'Filter single rows <b>before</b> grouping.', { alt: cells(4, 0, 2), note: ['5 rows left'] });
    t.set(0, 4, 'grp'); t.set(0, 5, 'sum'); [['A', 120], ['B', 20], ['C', 205]].forEach(function (g, i) { t.row(i + 1, g, 4); });
    t.step('3 · GROUP BY', 'One row per customer with its aggregate.', { cur: cells(1, 4, 5).concat(cells(2, 4, 5), cells(3, 4, 5)), dim: cells(4, 0, 2), note: ['A 120, B 20, C 205'] });
    t.step('4 · HAVING', 'Filters <b>groups</b>: B (20) is dropped.', { alt: cells(2, 4, 5), dim: cells(4, 0, 2), note: ['2 groups'] });
    t.step('5 · SELECT and DISTINCT', 'Only now are columns and aliases produced, so WHERE cannot use a SELECT alias.', { cur: cells(1, 4, 5).concat(cells(3, 4, 5)), note: ['project'] });
    t.row(1, ['C', 205], 4); t.row(2, ['A', 120], 4); t.set(3, 4, ''); t.set(3, 5, '');
    t.step('6 · ORDER BY sum DESC', 'Sort the result.', { cur: cells(1, 4, 5).concat(cells(2, 4, 5)), note: ['C, then A'] });
    t.step('7 · LIMIT 1', 'Result: <b>C, 205</b>.', { used: cells(1, 4, 5), alt: cells(2, 4, 5), note: ['C 205'] });
    t.step('NULLs and subqueries', '<code>= NULL</code> is never true: use IS NULL. Aggregates skip NULLs, except COUNT(*). A correlated subquery reruns per outer row; EXISTS can stop early.', { note: ['NULL = unknown'], k: 'FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.' });
  }, { nt: 'PIPELINE' });

  F(C, 'db-views-triggers', 'Views, procedures, triggers and safe queries', 'Logic that lives in the database.', ['a|laptop|App|sky', 'v|box|View / procedure|gold', 't|db|Table|sage', 'u|db|Audit table|lilac'], [
    ['A view is a stored query', 'The app selects from it like a table; the database runs the underlying query.', ['a>v|SELECT|sky', 'v>t|real query|gold'], [], ['virtual table']],
    ['Materialised view', 'The result is stored: fast reads, but it must be refreshed.', ['t>v|refresh|sage'], ['v|cached rows|info'], ['stale until refresh']],
    ['Stored procedure', 'One call runs many statements on the server: fewer round trips and controlled access.', ['a>v|CALL pay()|sky', 'v>t|3 updates|gold'], [], ['precompiled']],
    ['Trigger', 'An update fires it automatically, for auditing. Hidden side effects make it easy to overuse.', ['a>t|UPDATE|sky', 't>u|old + new|lilac'], ['u|logged|sage'], ['BEFORE / AFTER']],
    ['Cursor', 'Processing one row at a time is slow; prefer a single set-based statement.', ['v>t|row by row…|terra'], ['v|slow|terra'], ['think in sets']],
    ['SQL injection', 'Building SQL from input lets <code>\' OR 1=1 --</code> change the query.', ['a>t|\' OR 1=1|terra'], ['t|leaks all|terra'], ['never concatenate']],
    ['Parameterised query', 'The statement and the values travel separately, so input stays data.', ['a>t|? + values|sage'], ['t|safe|sage'], ['the fix'], 'Parameters for safety; triggers and cursors only when needed.']
  ], 'DATABASE CODE');

  F(C, 'db-scenarios', 'DBMS interview scenarios', 'Problem, cause, fix.', ['a|server|App|sky', 'd|db|Database|sage', 'u|person|Two users|gold'], [
    ['Slow query', 'Read the plan with EXPLAIN: a full scan. Add the right index, rewrite, refresh statistics.', ['a>d|EXPLAIN|sky'], ['d|full scan|terra'], ['measure first']],
    ['N+1 queries', '1 query for 100 orders, then 100 more for their customers. Use one join or a batch.', ['a>d|1 + 100 queries|terra'], [], ['fetch together']],
    ['Lost update', 'Both read stock 5 and both write 4. Use a version column, or SELECT … FOR UPDATE.', ['u>a|buy, buy|gold', 'a>d|WHERE version=3|sky'], ['d|2nd rejected|sage'], ['optimistic or pessimistic']],
    ['Deep pagination', 'OFFSET 100000 reads and discards rows. Keyset: <code>WHERE id &gt; last LIMIT 20</code>.', ['a>d|id > 100000|sky'], ['d|index seek|sage'], ['keyset']],
    ['Connection pool', 'Connections are expensive: a small pool per instance beats thousands of them.', ['a>d|20 pooled|sage'], [], ['size by the database']],
    ['Shard key', 'Choose one that spreads load evenly and matches the main query.', [], ['d|hot shard?|terra'], ['hard to change']],
    ['Backups', 'A backup you have never restored is only a hope.', ['d>a|restore test|sage'], ['d|verified|sage'], ['RPO and RTO'], 'Name the cause before the fix.']
  ], 'SCENARIOS');

  /* ---------------- PROGRAMMING AND SOFTWARE ---------------- */
  H.graph(C, 'pf-oop-core', 'References: copy, shallow copy, deep copy', 'a = { list: [1] }', { a: [-3.2, -2], b: [-3.2, -.7], c: [-3.2, .7], d: [-3.2, 2.1], o1: [-.6, -1.4], o2: [-.6, .7], o3: [-.6, 2.1], l1: [2.2, -.3], l2: [2.2, 2.1] }, [['a', 'o1'], ['b', 'o1'], ['o1', 'l1'], ['c', 'o2'], ['o2', 'l1'], ['d', 'o3'], ['o3', 'l2']], function (s) {
    var base = [['a', 'o1'], ['o1', 'l1']], ref = base.concat([['b', 'o1']]), sh = ref.concat([['c', 'o2'], ['o2', 'l1']]), deep = sh.concat([['d', 'o3'], ['o3', 'l2']]);
    s('Variables point to objects', '<code>a</code> refers to an object that holds a list.', { edges: base, hide: ['b', 'c', 'd', 'o2', 'o3', 'l2'], cur: 'a', note: ['value lives on the heap'] });
    s('b = a', 'No copy at all: both names point to one object, so <code>a === b</code>.', { edges: ref, hide: ['c', 'd', 'o2', 'o3', 'l2'], cur: 'b', note: ['same identity'] });
    s('Shallow copy', '<code>c = {...a}</code>: a new outer object that <b>shares</b> the inner list.', { edges: sh, hide: ['d', 'o3', 'l2'], cur: ['c', 'o2'], note: ['shared nested data'] });
    s('Mutate through a', '<code>a.list.push(2)</code> is visible through b <b>and</b> c.', { edges: sh, hide: ['d', 'o3', 'l2'], cur: 'l1', vis: ['a', 'b', 'c'], txt: { l1: '1,2' }, note: ['surprise!'] });
    s('Deep copy', '<code>structuredClone(a)</code> duplicates the nested objects too.', { edges: deep, cur: ['d', 'o3', 'l2'], txt: { l1: '1,2', l2: '1,2' }, note: ['independent'] });
    s('Equality', '<code>==</code> or <code>equals</code> may compare values; identity asks whether it is the same object. d equals a but is not a.', { edges: deep, vis: ['a', 'd'], txt: { l1: '1,2', l2: '1,2' }, note: ['value vs identity'] });
    s('Related ideas', '<b>Immutable</b> objects avoid all of this and are thread-safe. <b>Static</b> = one per class. A <b>closure</b> keeps references to variables of its defining scope.', { edges: deep, vis: ['a', 'b', 'c', 'd', 'o1', 'o2', 'o3', 'l1', 'l2'], txt: { l1: '1,2', l2: '1,2' }, note: ['scope ≠ lifetime'], k: 'Know whether you copied the object or only the reference.' });
  }, { dir: true, text: { a: 'a', b: 'b', c: 'c', d: 'd', o1: 'obj', o2: 'obj2', o3: 'obj3', l1: '1', l2: '1' }, nt: 'MEMORY' });

  T(C, 'pf-bigo', 'How fast do the classes grow?', 'Operations for n = 10, 100 and 1000.', 7, 4, function (t) {
    t.row(0, ['class', '10', '100', '1000']);
    t.step('Count work as n grows', 'Big-O is an upper bound, Ω a lower bound, Θ both. Constants and small terms are dropped.', { note: ['growth, not seconds'] });
    [['O(1)', 1, 1, 1, 'Constant', 'Array index, hash lookup on average.'], ['O(log n)', 3, 7, 10, 'Logarithmic', 'Binary search: each step halves the input.'], ['O(n)', 10, 100, 1000, 'Linear', 'One pass over the data.'], ['O(nlog n)', 33, 664, 9966, 'Linearithmic', 'Good comparison sorts, like merge sort.'], ['O(n²)', 100, '10⁴', '10⁶', 'Quadratic', 'Two nested loops over n: sequential steps add, nested loops multiply.'], ['O(2ⁿ)', 1024, '10³⁰', '10³⁰¹', 'Exponential', 'All subsets. Unusable beyond about n = 40.']].forEach(function (x, i) {
      t.row(i + 1, x.slice(0, 4)); t.step(x[0] + ': ' + x[4], x[5], { cur: cells(i + 1, 0, 3), note: [x[4].toLowerCase()] });
    });
    t.step('Amortised cost', 'A dynamic array append sometimes copies everything, but averaged over many appends it is <b>O(1)</b>.', { used: cells(1, 0, 3), note: ['average over a sequence'] });
    t.step('Master theorem', 'For T(n) = aT(n/b) + f(n). Merge sort: 2T(n/2) + n → Θ(n log n).', { used: cells(4, 0, 3), note: ['divide and conquer'], k: 'Choose the algorithm by the growth at your real input size.' });
  }, { nt: 'BIG-O' });

  T(C, 'pf-concurrency-lang', 'CPU-bound vs I/O-bound', 'Two tasks, one time line.', 7, 7, function (t) {
    t.set(0, 0, 't'); for (var i = 1; i <= 6; i++) t.set(0, i, i);
    ['GIL 1', 'GIL 2', 'proc 1', 'proc 2', 'async A', 'async B'].forEach(function (n, r) { t.set(r + 1, 0, n); });
    function fill(r, v) { var o = []; v.forEach(function (x, i) { if (x) { t.set(r, i + 1, x); o.push([r, i + 1]); } }); return o; }
    t.step('Two kinds of work', 'CPU-bound work needs cores. I/O-bound work mostly waits.', { note: ['choose by the work'] });
    var c = fill(1, ['run', '', 'run', '', 'run']).concat(fill(2, ['', 'run', '', 'run', '', 'run']));
    t.step('Python threads and the GIL', 'Only one thread runs Python bytecode at a time: two 3-unit CPU tasks still take <b>6</b>.', { cur: c, note: ['no speed-up'] });
    c = fill(3, ['run', 'run', 'run']).concat(fill(4, ['run', 'run', 'run']));
    t.step('Processes (or Go, Java threads)', 'Separate interpreters or true parallel threads: done in <b>3</b>.', { cur: c, note: ['parallel'] });
    c = fill(5, ['run', 'wait', 'wait', 'run']).concat(fill(6, ['', 'run', 'wait', 'wait', 'run']));
    t.step('Async / await for I/O', 'One thread starts A, and while A waits it starts B: 5 units instead of 8.', { cur: c, note: ['overlap the waiting'] });
    t.step('JavaScript', 'Single-threaded with an event loop: never block it with CPU work; use worker threads.', { note: ['event loop'] });
    t.step('Three models', 'Shared memory with locks, message passing (Go channels, actors), and futures or promises.', { note: ['share or send'], k: 'Parallelism for CPU, asynchrony for waiting.' });
  }, { nt: 'CONCURRENCY' });

  M(C, 'pf-ds-impl', 'Structures you should be able to build', 'What is inside each one.', 'hub', [
    ['disc:build it', 'Know the insides', 'Interviewers ask how it works, not just how to call it.'],
    ['box:Hash map', 'Hash map', 'Hash to a bucket; chain or probe on collision; rehash past the load factor. O(1) average, O(n) worst.', 'bucket'],
    ['flat:Dynamic array', 'Dynamic array', 'When full, allocate double and copy: O(1) amortised append.', 'double'],
    ['server:Balanced BST', 'AVL / red-black tree', 'Rotations keep the height O(log n); keys stay sorted.', 'rotate'],
    ['cube:Heap', 'Binary heap', 'An array where parent ≤ children: a priority queue with O(log n) push and pop.', 'sift'],
    ['chip:LRU cache', 'LRU cache', 'Hash map plus a doubly linked list: O(1) get, put and evict.', 'order'],
    ['lock:Bloom filter', 'Bloom filter', 'k hashes set bits. May say yes wrongly, never says no wrongly.', 'bits']
  ], 'Each one trades memory or order for speed.', 'STRUCTURES');

  H.graph(C, 'se-design-principles', 'Refactoring a class that does everything', 'Small parts, few links.', { g: [0, 0], s: [0, -1.4], v: [-2.4, .2], r: [0, .9], n: [2.4, .1], m: [1.5, 2], x: [3.4, 1.8], i: [-2.7, -1.8] }, [['s', 'v'], ['s', 'r'], ['s', 'n'], ['i', 'v'], ['m', 'n'], ['x', 'n']], function (s) {
    var split = [['s', 'v'], ['s', 'r'], ['s', 'n']];
    s('One class does it all', 'UserService validates, writes SQL and sends email: every change risks the rest.', { edges: [], hide: ['s', 'v', 'r', 'n', 'm', 'x', 'i'], cur: 'g', note: ['low cohesion'] });
    s('Separate concerns', 'Validator, Repository and Notifier each do one job; the service only coordinates.', { edges: split, hide: ['g', 'm', 'x', 'i'], cur: ['s', 'v', 'r', 'n'], note: ['high cohesion'] });
    s('DRY', 'The import job reuses the same Validator: one source of truth for the rules.', { edges: split.concat([['i', 'v']]), hide: ['g', 'm', 'x'], cur: ['i', 'v'], note: ['change once'] });
    s('Depend on an interface', 'The service knows only <b>Notifier</b>. Email and SMS implement it: swap or add without edits.', { edges: split.concat([['i', 'v'], ['m', 'n'], ['x', 'n']]), hide: ['g'], cur: ['m', 'x', 'n'], note: ['low coupling'] });
    s('Compose, do not inherit', 'Behaviour is plugged in as parts, and <code>a.b().c()</code> chains are avoided (Law of Demeter).', { edges: split.concat([['i', 'v'], ['m', 'n'], ['x', 'n']]), hide: ['g'], tree: split, note: ['has-a'] });
    s('KISS and YAGNI', 'Stop here: no plug-in framework for a second notifier you do not need yet.', { edges: split.concat([['m', 'n']]), hide: ['g', 'x', 'i'], vis: ['s', 'v', 'r', 'n', 'm'], note: ['enough design'] });
    s('Technical debt', 'Pay it down with small refactors backed by tests.', { edges: split.concat([['i', 'v'], ['m', 'n'], ['x', 'n']]), hide: ['g'], vis: ['s', 'v', 'r', 'n', 'm', 'x', 'i'], note: ['tests first'], k: 'Good design makes the next change cheap.' });
  }, { dir: true, text: { g: 'God', s: 'Svc', v: 'Valid', r: 'Repo', n: 'Notify', m: 'Email', x: 'SMS', i: 'Import' }, nt: 'DESIGN' });

  F(C, 'se-api-design-basics', 'A REST API in seven requests', 'Nouns, verbs, status codes.', ['c|laptop|Client|sky', 'g|lock|Gateway|gold', 's|server|API|sage'], [
    ['Read', 'A resource is a noun; GET never changes anything.', ['c>s|GET /users/7|sky', 's>c|200 JSON|sage'], [], ['stateless']],
    ['Create', 'POST returns 201 with the new resource’s address.', ['c>s|POST /orders|sky', 's>c|201 Created|sage'], [], ['not idempotent']],
    ['Retry safely', 'GET, PUT and DELETE are idempotent: repeating them is harmless. For POST send an idempotency key.', ['c>s|PUT /orders/9|sky', 'c>s|PUT again|gold'], ['s|same result|sage'], ['idempotent']],
    ['Page and version', 'Never return everything: <code>?limit=20&amp;cursor=…</code>, under <code>/v1</code>.', ['c>s|?limit=20|sky', 's>c|20 + next|sage'], [], ['pagination']],
    ['Authenticate', 'A session cookie or a bearer token. 401 = who are you? 403 = not allowed.', ['c>g|Bearer token|sky', 'g>c|401 / 403|terra'], [], ['authn vs authz']],
    ['Rate limit', 'Too many calls get 429 with Retry-After.', ['g>c|429|terra'], ['g|100 / min|info'], ['protect the API']],
    ['CORS', 'A browser asks with OPTIONS before some cross-origin calls; the server lists allowed origins.', ['c>s|OPTIONS|gold', 's>c|allowed origin|sage'], [], ['browser rule'], 'Predictable URLs, correct codes, safe retries.']
  ], 'REST');
})();
