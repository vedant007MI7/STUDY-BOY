/* CS CORE batch 2: OS, networks, DB, architecture, programming fundamentals */
(function () {
  var V = window.ARCVIZ; if (!V || !V.flow) return;
  var F = function (t, d) { V.flow('cscore', t, d); };

  /* ---------- OS ---------- */
  F('os-threads', { title: 'Threads share a process, each has its own stack', sub: 'Threads of one process share code, heap and files; registers and stack are private.', noteTitle: 'PROCESS',
    actors: [['p', 'box', 'process (code, heap, files)', 'sky'], ['t1', 'chip', 'thread 1 (stack, regs)', 'terra'], ['t2', 'chip', 'thread 2 (stack, regs)', 'gold'], ['cpu', 'server', 'CPU core', 'sage']],
    steps: [
      { t: 'One process, shared resources', x: 'A <b>process</b> owns an address space: code, global data, the heap and open files. A <b>thread</b> is a flow of execution inside it.', b: [['p', 'shared', 'info']], n: ['shared: code, heap, files', 'private: stack, registers, PC'] },
      { t: 'Create two threads cheaply', x: 'Creating a thread needs only a new stack and register set, not a new address space, so it is much cheaper than creating a process.', m: [['p', 't1', 'spawn', 'sky'], ['p', 't2', 'spawn', 'sky']], b: [['t1', 'own stack', 'info'], ['t2', 'own stack', 'info']] },
      { t: 'The scheduler time-slices them on a core', x: 'A <b>context switch between threads</b> of one process skips the memory-map switch, so it is cheaper than switching processes.', m: [['t1', 'cpu', 'run', 'terra'], ['t2', 'cpu', 'run', 'gold']], g: ['cpu'], n: ['thread switch: save regs', 'same page tables'] },
      { t: 'Shared heap means shared bugs', x: 'Both threads can touch the same heap object. Without <b>locks</b> that gives <b>race conditions</b>. A crash in one thread kills the whole process.', m: [['t1', 'p', 'write x', 'terra'], ['t2', 'p', 'write x', 'gold']], b: [['p', 'race!', 'bad']], k: 'Threads are cheap and fast to share data; the price is synchronisation.' }
    ] });

  F('os-memory-basics', { title: 'Logical to physical address: base and limit', sub: 'The MMU adds a base and checks a limit on every memory access.', noteTitle: 'MMU',
    actors: [['cpu', 'chip', 'CPU (logical addr 300)', 'terra'], ['mmu', 'box', 'MMU: base 14000, limit 1200', 'gold'], ['ram', 'db', 'physical memory', 'sky']],
    steps: [
      { t: 'Programs use logical addresses', x: 'Each process thinks memory starts at address 0. The CPU emits a <b>logical (virtual) address</b>; the OS decides where the process really lives.', b: [['cpu', 'addr 300', 'info']], n: ['logical = 300'] },
      { t: 'The MMU checks the limit', x: 'First compare against the <b>limit register</b> (the process size, 1200). 300 &lt; 1200, so the access is legal. An address ≥ 1200 raises a <b>protection fault</b>.', m: [['cpu', 'mmu', '300', 'terra']], b: [['mmu', '300 < 1200 ok', 'ok']], n: ['300 < limit 1200: legal'] },
      { t: 'Then adds the base', x: 'Physical address = <b>base + logical</b> = 14000 + 300 = <b>14300</b>. Moving the process in RAM only means changing the base.', m: [['mmu', 'ram', '14300', 'gold']], b: [['ram', 'byte 14300', 'info']], n: ['physical = 14000 + 300', '= 14300'] },
      { t: 'Why this matters', x: 'Isolation (a bad address cannot reach another process) and relocation. Real systems generalise this with <b>paging</b> and <b>segmentation</b> because one contiguous block causes fragmentation.', b: [['mmu', 'isolation', 'ok']], n: ['contiguous alloc -> fragmentation', 'fix: paging'] }
    ] });

  F('os-vm', { title: 'Virtual memory: demand paging and the page fault', sub: 'Pages are loaded from disk only when first touched.', noteTitle: 'PAGE TABLE',
    actors: [['cpu', 'chip', 'CPU', 'terra'], ['mmu', 'box', 'page table + TLB', 'gold'], ['ram', 'db', 'RAM frames', 'sky'], ['dsk', 'disk', 'disk (swap/file)', 'lilac']],
    steps: [
      { t: 'The program touches virtual page 7', x: 'Each process has a huge virtual address space split into pages. The page table says which are in RAM. Page 7 has valid bit = <b>0</b> (not loaded yet).', m: [['cpu', 'mmu', 'load page 7', 'terra']], b: [['mmu', 'page 7: not present', 'bad']], n: ['page 7 valid = 0'] },
      { t: 'Trap: page fault', x: 'The MMU raises a <b>page fault</b>. The OS handler checks the access is legitimate (not a bad pointer) and finds a free frame.', g: ['mmu'], b: [['cpu', 'trap to OS', 'warn']], n: ['OS: find free frame'] },
      { t: 'Read the page from disk', x: 'The OS starts a disk read for the page. The process is <b>blocked</b> and another process runs meanwhile; a disk read is ~100,000x slower than RAM.', m: [['dsk', 'ram', 'page 7 data', 'lilac']], b: [['dsk', 'slow I/O', 'warn']], n: ['disk read ~ms'] },
      { t: 'Update the table and retry', x: 'The OS sets <b>frame number and valid = 1</b> in the page table, then restarts the faulting instruction. This time it hits RAM.', m: [['ram', 'mmu', 'frame 3, valid=1', 'gold'], ['cpu', 'ram', 'retry load', 'terra']], b: [['mmu', 'page 7 -> frame 3', 'ok']], n: ['page 7 valid = 1', 'frame 3'] },
      { t: 'Why it works: locality', x: 'Programs touch a small <b>working set</b> repeatedly, so faults are rare. If the working set exceeds RAM you get <b>thrashing</b>: constant faults and almost no progress.', b: [['ram', 'working set fits', 'ok']], n: ['fault rate low normally', 'thrashing if RAM too small'] }
    ] });

  /* page replacement as a table */
  if (V.table) V.table('cscore', 'os-page-replace', {
    rows: 4, cols: 8, title: 'Page replacement: FIFO vs LRU on a reference string', sub: 'Reference string 7 0 1 2 0 3 0 4, 3 frames, LRU. Columns are time; rows 1-3 are frames; row 0 shows the page requested.', noteTitle: 'LRU, 3 frames', blank: '',
    run: function (t) {
      var refs = [7, 0, 1, 2, 0, 3, 0, 4], fr = [], last = {}, faults = 0, i, f;
      refs.forEach(function (p, c) { t.set(0, c, p); });
      t.step('Page requests across the top', 'Row 0 is the reference string. Each column below shows the 3 frames after that request. A <b>fault</b> means the page was not in a frame; when frames are full, a <b>victim</b> must be evicted. LRU evicts the page unused for the longest time.', { note: ['frames: 3', 'policy: LRU'] });
      refs.forEach(function (p, c) {
        var hit = fr.indexOf(p) >= 0, ev = null;
        if (!hit) { faults++; if (fr.length < 3) fr.push(p); else { var lru = fr.reduce(function (a, b) { return last[a] < last[b] ? a : b; }); ev = lru; fr[fr.indexOf(lru)] = p; } }
        last[p] = c;
        for (f = 0; f < 3; f++) t.set(f + 1, c, fr[f] == null ? '' : fr[f]);
        t.step('Request ' + p + (hit ? ': hit' : ': fault'), hit ? 'Page ' + p + ' is already in a frame: <b>no fault</b>. Its "last used" time is refreshed.' : (ev == null ? 'Free frame available: load ' + p + '. <b>Fault #' + faults + '</b>.' : 'All frames full. LRU victim = <b>' + ev + '</b> (oldest use), replace it with ' + p + '. <b>Fault #' + faults + '</b>.'), { cur: [[0, c]], alt: hit ? [[1 + fr.indexOf(p), c]] : [], note: ['faults so far: ' + faults] });
      });
      t.step('6 faults out of 8', 'FIFO evicts the <b>oldest loaded</b> page and can suffer <b>Belady\'s anomaly</b> (more frames, more faults). LRU and <b>Optimal</b> (evict the page used farthest in the future; impossible in practice, used as a benchmark) never do. Real OSes approximate LRU with the <b>clock</b> algorithm and a reference bit.', { note: ['faults: ' + faults + ' / 8', 'hit ratio: ' + Math.round((8 - faults) / 8 * 100) + '%'] });
    }
  });

  F('os-disk', { title: 'Disk scheduling: order requests to cut seek time', sub: 'Head at cylinder 53; queue 98, 183, 37, 122, 14, 124, 65, 67. Compare FCFS with SSTF.', noteTitle: 'SEEK DISTANCE',
    actors: [['q', 'note', 'queue', 'cream', 0], ['h', 'disk', 'disk head at 53', 'terra'], ['r', 'box', 'requests', 'gold']],
    steps: [
      { t: 'Seek time dominates', x: 'A hard disk spends most of its time <b>moving the head</b> (seek). The OS reorders pending requests to cut total head movement. (SSDs have no seek; this matters for HDDs.)', b: [['h', 'cyl 53', 'info']], n: ['queue: 98 183 37 122', '14 124 65 67'] },
      { t: 'FCFS: serve in arrival order', x: 'Simple and fair, but the head swings back and forth: 53→98→183→37→122→14→124→65→67 = <b>640 cylinders</b> of movement.', m: [['h', 'r', 'long swings', 'terra']], n: ['FCFS total = 640'] },
      { t: 'SSTF: nearest request first', x: 'Always jump to the closest pending request: 53→65→67→37→14→98→122→124→183 = <b>236</b>. Far fewer moves, but distant requests can <b>starve</b>.', m: [['h', 'r', 'nearest', 'gold']], n: ['SSTF total = 236', 'risk: starvation'] },
      { t: 'SCAN (elevator)', x: 'Sweep the head in one direction serving everything on the way, then reverse. Bounded waiting and good throughput. <b>C-SCAN</b> sweeps one way only and jumps back, giving uniform waits. LOOK variants turn around at the last request instead of the disk edge.', m: [['h', 'r', 'sweep', 'sage']], n: ['SCAN: no starvation', 'C-SCAN: uniform wait'], k: 'Pick the policy by load: SSTF for light load, SCAN/C-SCAN for heavy load.' }
    ] });

  F('os-fs', { title: 'A file system: path, inode, data blocks', sub: 'How open("/home/a.txt") becomes disk reads.', noteTitle: 'LOOKUP',
    actors: [['app', 'laptop', 'open("/home/a.txt")', 'terra'], ['dir', 'box', 'directory blocks', 'gold'], ['ino', 'chip', 'inode', 'sage'], ['dat', 'db', 'data blocks', 'sky']],
    steps: [
      { t: 'Walk the path one component at a time', x: 'The root directory maps names to <b>inode numbers</b>. Look up "home" in "/", then "a.txt" inside "home".', m: [['app', 'dir', 'lookup home, a.txt', 'terra']], b: [['dir', 'name -> inode #', 'info']], n: ['dir entry: a.txt = inode 42'] },
      { t: 'The inode holds the metadata', x: 'Inode 42 stores owner, permissions, size, timestamps and <b>pointers to data blocks</b>. The file <b>name</b> is not in the inode, which is why one inode can have many hard links.', m: [['dir', 'ino', 'inode 42', 'gold']], b: [['ino', 'size, perms, ptrs', 'info']], n: ['name -> inode', 'inode -> blocks'] },
      { t: 'Follow block pointers', x: 'Small files use <b>direct pointers</b>; larger files use single, double and triple <b>indirect</b> blocks that point to blocks of pointers. Contiguous, linked (FAT) and indexed (inode) are the classic allocation methods.', m: [['ino', 'dat', 'blocks 90, 91, 92', 'sage']], n: ['direct ptrs: first 12 blocks', 'indirect for the rest'] },
      { t: 'Return a file descriptor', x: 'The OS gives the process a small integer <b>fd</b> pointing at its open-file table entry (offset, mode). Reads advance the offset; the page cache serves repeated reads from RAM.', m: [['dat', 'app', 'fd = 3', 'sky']], b: [['app', 'fd 3', 'ok']], n: ['fd 3 -> inode 42, offset 0'] }
    ] });

  F('os-segmentation', { title: 'Segmentation: memory split by meaning', sub: 'A logical address is (segment number, offset). A table maps segments to base and limit.', noteTitle: 'SEGMENT TABLE',
    actors: [['cpu', 'chip', 'CPU: (seg 2, off 100)', 'terra'], ['st', 'box', 'segment table', 'gold'], ['ram', 'db', 'physical memory', 'sky']],
    steps: [
      { t: 'Programs have natural parts', x: 'Code, stack, heap and data are separate <b>segments</b> of different sizes. The address is the pair <b>(segment, offset)</b>.', b: [['cpu', '(2, 100)', 'info']], n: ['seg 0 code', 'seg 1 stack', 'seg 2 heap'] },
      { t: 'Look up the segment', x: 'The table row for segment 2 has <b>base = 6000</b> and <b>limit = 400</b>. The offset 100 is below the limit, so access is allowed.', m: [['cpu', 'st', 'seg 2', 'terra']], b: [['st', 'base 6000, limit 400', 'info']], n: ['100 < 400: ok'] },
      { t: 'Physical = base + offset', x: '6000 + 100 = <b>6100</b>. An offset of 450 would exceed the limit and trap.', m: [['st', 'ram', '6100', 'gold']], b: [['ram', 'byte 6100', 'ok']], n: ['physical = 6100'] },
      { t: 'Pros and cons', x: 'Segments match how programs are structured and allow per-segment protection (code read-only). But different sizes cause <b>external fragmentation</b>. Modern systems use <b>paging</b>, sometimes with segments on top (segmented paging).', n: ['+ protection, sharing', '- external fragmentation'] }
    ] });

  F('os-allocators', { title: 'Buddy allocator: split and merge power-of-two blocks', sub: 'Request 5 KB from a 32 KB region.', noteTitle: 'FREE LISTS',
    actors: [['r', 'cloud', 'request 5 KB', 'terra'], ['a', 'box', '32 KB', 'sky'], ['b', 'box', '16 + 16', 'gold'], ['c', 'box', '8 + 8 + 16', 'sage']],
    steps: [
      { t: 'Round up to a power of two', x: '5 KB rounds up to <b>8 KB</b>. The buddy system only hands out sizes 2^k, which makes splitting and merging simple (cost: internal fragmentation, 3 KB wasted here).', b: [['r', 'need 8 KB', 'info']], n: ['5 KB -> 8 KB block'] },
      { t: 'Split a big block in half', x: 'No 8 KB block is free, so split 32 KB into two 16 KB <b>buddies</b>.', m: [['a', 'b', 'split', 'sky']], b: [['a', '32', 'info'], ['b', '16 + 16', 'info']], n: ['32 -> 16 + 16'] },
      { t: 'Split again', x: 'Split one 16 KB into two 8 KB buddies. Hand out one; the other stays on the free list.', m: [['b', 'c', 'split', 'gold']], b: [['c', '8 used, 8 free, 16 free', 'info']], n: ['16 -> 8 + 8', 'allocate one 8'] },
      { t: 'On free, merge with the buddy', x: 'When the 8 KB block is freed and its buddy is also free, they <b>coalesce</b> back into 16 KB. A block\'s buddy address is found by flipping one bit, so merging is O(1). Linux uses buddy pages plus <b>slab</b> caches for small kernel objects; <b>malloc</b> uses size-class bins on top.', m: [['c', 'a', 'merge back', 'sage']], b: [['a', '32 whole again', 'ok']], n: ['no external fragmentation', 'some internal waste'] }
    ] });

  F('os-priority-inv', { title: 'Priority inversion', sub: 'A low-priority task holds a lock a high-priority task needs; a medium task steals the CPU.', noteTitle: 'TASKS',
    actors: [['lo', 'chip', 'LOW (holds lock)', 'sage'], ['hi', 'chip', 'HIGH (needs lock)', 'terra'], ['md', 'chip', 'MEDIUM', 'gold'], ['lk', 'lock', 'mutex', 'ink']],
    steps: [
      { t: 'LOW takes the lock', x: 'The low-priority task enters a critical section and locks the mutex.', m: [['lo', 'lk', 'lock', 'sage']], b: [['lo', 'running', 'ok']], n: ['mutex held by LOW'] },
      { t: 'HIGH arrives and blocks', x: 'HIGH preempts LOW but immediately needs the same mutex, so it <b>blocks</b> waiting for LOW to release.', m: [['hi', 'lk', 'lock?', 'terra']], b: [['hi', 'blocked', 'bad']], n: ['HIGH waits for LOW'] },
      { t: 'MEDIUM preempts LOW', x: 'MEDIUM does not need the lock and has higher priority than LOW, so it runs. LOW cannot finish, so it cannot release the lock: HIGH is stuck behind MEDIUM. This is the <b>inversion</b> (it crashed the Mars Pathfinder).', b: [['md', 'running', 'ok'], ['lo', 'starved', 'bad'], ['hi', 'blocked', 'bad']], g: ['md'], n: ['effective order:', 'MEDIUM > HIGH (wrong)'] },
      { t: 'Fix: priority inheritance', x: 'While HIGH waits, LOW temporarily <b>inherits HIGH\'s priority</b>, outranks MEDIUM, finishes, releases the lock, then drops back. Priority <b>ceiling</b> protocols are the alternative.', c: [['lo', 'terra']], b: [['lo', 'boosted', 'ok'], ['hi', 'waiting', 'warn']], n: ['LOW runs at HIGH priority', 'then releases'] }
    ] });

  F('os-signals', { title: 'Interrupts, exceptions and signals', sub: 'Three ways normal execution gets interrupted.', noteTitle: 'KINDS',
    actors: [['dev', 'chip', 'keyboard / timer', 'gold'], ['cpu', 'server', 'CPU running a program', 'terra'], ['os', 'box', 'kernel handler', 'sky'], ['pr', 'laptop', 'user process', 'sage']],
    steps: [
      { t: 'Hardware interrupt (asynchronous)', x: 'A device raises an <b>interrupt</b> at any time: key press, packet arrived, timer tick. The CPU finishes the current instruction, saves state and jumps to the <b>interrupt handler</b>.', m: [['dev', 'cpu', 'IRQ', 'gold'], ['cpu', 'os', 'save state, run ISR', 'terra']], n: ['async, from hardware', 'e.g. timer tick'] },
      { t: 'Exception / trap (synchronous)', x: 'The running instruction itself causes it: divide by zero, page fault, or a deliberate <b>system call</b> trap. It happens at a predictable point, and the handler may fix and retry (page fault) or kill the process.', m: [['cpu', 'os', 'trap: page fault', 'terra']], n: ['sync, from the instruction', 'syscall = deliberate trap'] },
      { t: 'Signal (software, to a process)', x: 'The kernel (or another process via <code>kill</code>) sends a <b>signal</b> such as SIGINT (Ctrl+C) or SIGSEGV. The process runs its handler, or takes the default action (usually terminate). SIGKILL cannot be caught.', m: [['os', 'pr', 'SIGTERM', 'gold']], b: [['pr', 'handler runs', 'info']], n: ['user-space notification'] },
      { t: 'Keep handlers short', x: 'Interrupt handlers disable further interrupts or run at high priority, so they only do urgent work and defer the rest (<b>top half / bottom half</b>). Signal handlers should only call async-signal-safe functions.', n: ['top half: minimal', 'bottom half: deferred work'], k: 'Interrupt = from a device, exception = from the instruction, signal = to a process.' }
    ] });

  F('os-threading-models', { title: 'User threads vs kernel threads', sub: 'Who schedules the thread: the library or the OS?', noteTitle: 'MODELS',
    actors: [['ut', 'chip', 'user threads (many)', 'gold'], ['lib', 'box', 'thread library', 'sky'], ['kt', 'chip', 'kernel threads', 'terra'], ['cpu', 'server', 'CPU cores', 'sage']],
    steps: [
      { t: 'Many-to-one', x: 'Many user threads map to <b>one</b> kernel thread. Switching is fast (no kernel), but one blocking call blocks all and only one core is used.', m: [['ut', 'lib', 'T1 T2 T3', 'gold'], ['lib', 'kt', '1 kernel thread', 'sky']], n: ['no parallelism', 'a blocking syscall stalls all'] },
      { t: 'One-to-one (Linux, Windows, JVM)', x: 'Each user thread has its own kernel thread. The OS can run them in parallel on several cores and one can block alone. Cost: more kernel memory and heavier creation.', m: [['ut', 'kt', 'T1->K1 T2->K2', 'terra'], ['kt', 'cpu', 'parallel', 'sage']], n: ['true parallelism', 'cost per thread ~ MBs stack'] },
      { t: 'Many-to-many (hybrid)', x: 'N user threads multiplexed onto M kernel threads, the model behind <b>Go goroutines</b> and Java virtual threads: cheap to create (KBs), yet parallel.', m: [['ut', 'lib', 'N tasks', 'gold'], ['lib', 'kt', 'M workers', 'sky'], ['kt', 'cpu', 'parallel', 'sage']], n: ['millions of tasks possible', 'scheduler in the runtime'], k: 'Pick based on how many concurrent tasks you need and whether they block.' }
    ] });

  F('os-virtualization', { title: 'Virtual machines vs containers', sub: 'Both isolate workloads. They differ in what is shared.', noteTitle: 'STACKS',
    actors: [['hw', 'server', 'hardware', 'cream'], ['hyp', 'box', 'hypervisor', 'gold'], ['vm', 'box', 'VM: own guest OS', 'sky'], ['ct', 'box', 'container: shared kernel', 'sage']],
    steps: [
      { t: 'Virtual machine', x: 'A <b>hypervisor</b> slices the hardware into virtual machines. Each VM boots its <b>own full OS kernel</b>. Strong isolation, but gigabytes of RAM and slow boot (tens of seconds).', m: [['hw', 'hyp', 'CPU, RAM', 'gold'], ['hyp', 'vm', 'virtual hardware', 'sky']], n: ['isolation: strong', 'boot: seconds-minutes', 'size: GBs'] },
      { t: 'Container', x: 'Containers share the <b>host kernel</b> and are just isolated processes: <b>namespaces</b> hide other processes/network/filesystems; <b>cgroups</b> limit CPU and memory. Start in milliseconds, images are MBs.', m: [['hw', 'ct', 'host kernel shared', 'sage']], n: ['isolation: process-level', 'boot: ms', 'size: MBs'] },
      { t: 'The trade-off', x: 'A kernel exploit in a container can reach the host, and you cannot run a Windows container on a Linux kernel. For hostile multi-tenant code use VMs (or microVMs like Firecracker); for packaging apps and density use containers.', b: [['vm', 'strong wall', 'ok'], ['ct', 'light & fast', 'ok']], n: ['often combined:', 'containers inside VMs'] }
    ] });

  /* ---------- Networks ---------- */
  F('cn-osi', { title: 'Encapsulation down the layers', sub: 'Each layer wraps the data from the layer above with its own header.', noteTitle: 'PACKET',
    actors: [['app', 'laptop', 'application data', 'sky'], ['tcp', 'box', 'transport: TCP', 'gold'], ['ip', 'box', 'network: IP', 'sage'], ['eth', 'chip', 'data link: Ethernet', 'terra'], ['wire', 'cloud', 'physical: bits', 'cream']],
    steps: [
      { t: 'Application layer: HTTP message', x: 'The browser builds an HTTP request. This is just bytes: <code>GET /index.html</code>.', b: [['app', 'HTTP', 'info']], n: ['[HTTP data]'] },
      { t: 'Transport layer adds ports', x: 'TCP adds a header with <b>source and destination ports</b>, sequence numbers and flags. The unit is now a <b>segment</b>.', m: [['app', 'tcp', 'data', 'sky']], b: [['tcp', 'ports, seq', 'info']], n: ['[TCP|HTTP data]', 'segment'] },
      { t: 'Network layer adds IP addresses', x: 'IP adds source and destination <b>IP addresses</b> so routers can forward it across networks. Now it is a <b>packet</b>.', m: [['tcp', 'ip', 'segment', 'gold']], b: [['ip', 'src/dst IP', 'info']], n: ['[IP|TCP|HTTP data]', 'packet'] },
      { t: 'Data link adds MAC addresses', x: 'Ethernet adds <b>MAC addresses</b> for the next hop and a CRC trailer. The unit is a <b>frame</b>. At every router the frame is stripped and rebuilt for the next link; the IP packet stays.', m: [['ip', 'eth', 'packet', 'sage']], b: [['eth', 'MAC + CRC', 'info']], n: ['[Eth|IP|TCP|data|CRC]', 'frame'] },
      { t: 'Physical layer sends bits; receiver unwraps', x: 'Bits travel as signals. The receiver reverses the process, each layer removing its header. Remember TCP/IP\'s 4 layers vs OSI\'s 7: <i>Please Do Not Throw Sausage Pizza Away</i> (Physical to Application).', m: [['eth', 'wire', 'bits', 'terra']], n: ['decapsulation at receiver', 'layers talk to peers'] }
    ] });

  F('cn-devices', { title: 'Hub vs switch vs router', sub: 'Three devices, three layers, three behaviours.', noteTitle: 'DEVICE',
    actors: [['a', 'laptop', 'PC A', 'sky'], ['d', 'box', 'device', 'gold'], ['b', 'laptop', 'PC B', 'sage'], ['c', 'laptop', 'PC C', 'lilac']],
    steps: [
      { t: 'Hub (layer 1): repeat to everyone', x: 'A hub copies every incoming signal out of <b>all other ports</b>. All devices share one collision domain, so it is slow and insecure. Basically obsolete.', m: [['a', 'd', 'frame', 'sky'], ['d', 'b', 'copy', 'sky'], ['d', 'c', 'copy', 'sky']], n: ['no addressing', 'one collision domain'] },
      { t: 'Switch (layer 2): learns MAC addresses', x: 'A switch builds a <b>MAC address table</b> (port → MAC) from the source addresses it sees. Known destinations get the frame on <b>one port only</b>; unknown ones are flooded once.', m: [['a', 'd', 'to B', 'sky'], ['d', 'b', 'only port 2', 'sage']], b: [['d', 'learns A at port 1', 'info']], n: ['MAC table', 'collision domain per port'] },
      { t: 'Router (layer 3): between networks', x: 'A router reads the <b>IP destination</b>, consults its routing table and forwards to the next hop. It separates <b>broadcast domains</b> and connects your LAN to other networks (NAT often happens here).', m: [['a', 'd', 'to 8.8.8.8', 'sky'], ['d', 'c', 'next hop', 'lilac']], n: ['routing table', 'broadcast domain boundary'] },
      { t: 'Gateway and others', x: 'A <b>gateway</b> translates between different protocols/networks (your home router acts as the default gateway). <b>Firewalls</b> filter by rules; <b>access points</b> bridge Wi-Fi to Ethernet.', n: ['default gateway = exit route'], k: 'Hub repeats bits, switch forwards frames by MAC, router forwards packets by IP.' }
    ] });

  F('cn-datalink', { title: 'Data link: framing, CRC and shared media', sub: 'Turn a bit stream into frames, detect corruption, and share the wire.', noteTitle: 'FRAME',
    actors: [['tx', 'laptop', 'sender', 'sky'], ['wire', 'cloud', 'noisy link', 'cream'], ['rx', 'laptop', 'receiver', 'sage']],
    steps: [
      { t: 'Frame the data', x: 'The sender wraps the packet in a <b>frame</b>: preamble, destination MAC, source MAC, type, payload, then a <b>CRC</b> trailer. Framing lets the receiver know where each message starts and ends.', b: [['tx', 'build frame', 'info']], n: ['[dst MAC|src MAC|type|payload|CRC]'] },
      { t: 'Compute the CRC', x: 'The CRC is the remainder of dividing the frame\'s bits (as a polynomial) by an agreed generator. It catches all burst errors up to the CRC length and most random errors.', m: [['tx', 'wire', 'frame + CRC', 'sky']], n: ['CRC-32 in Ethernet'] },
      { t: 'The receiver re-checks', x: 'The receiver divides again. A remainder of 0 means the frame is probably intact; otherwise it is <b>silently dropped</b> and higher layers (TCP) recover. CRC detects errors but cannot correct them (ECC/Hamming codes can).', m: [['wire', 'rx', 'frame', 'sky']], b: [['rx', 'CRC ok', 'ok']], n: ['detect, not correct'] },
      { t: 'Sharing a medium: CSMA', x: 'On shared wires/Wi-Fi nodes <b>listen before sending</b>. Ethernet (CSMA/CD) detects collisions, stops, and retries after a random <b>exponential backoff</b>. Wi-Fi (CSMA/CA) avoids collisions with random waits and acknowledgements. Switches have mostly replaced shared Ethernet.', g: ['wire'], n: ['listen, send, back off'] }
    ] });

  F('cn-ip', { title: 'Subnetting: what /24 and /26 mean', sub: 'The prefix length says how many leading bits are the network part.', noteTitle: '192.168.1.0/26',
    actors: [['ip', 'box', 'address 192.168.1.70/26', 'sky'], ['mask', 'chip', 'mask 255.255.255.192', 'gold'], ['net', 'cloud', 'network 192.168.1.64', 'sage']],
    steps: [
      { t: 'Prefix length = network bits', x: '<b>/26</b> means the first 26 of 32 bits identify the network; the last 6 bits identify the <b>host</b> inside it. 6 host bits give 2⁶ = 64 addresses.', b: [['ip', '26 net + 6 host', 'info']], n: ['/26 -> 6 host bits', '64 addresses'] },
      { t: 'Write the mask', x: '26 ones then 6 zeros: 11111111.11111111.11111111.<b>11000000</b> = 255.255.255.192. The 192 is why subnets are 64 apart (256 − 192).', m: [['ip', 'mask', 'AND', 'gold']], n: ['mask = 255.255.255.192', 'block size = 64'] },
      { t: 'AND the address with the mask', x: '70 = 01000110; AND with 11000000 = 01000000 = <b>64</b>. So 192.168.1.70 is in network <b>192.168.1.64</b>. First address = network ID, last (127) = broadcast.', m: [['mask', 'net', 'net = 64', 'sage']], n: ['network: .64', 'broadcast: .127', 'hosts: .65 - .126 (62)'] },
      { t: 'Usable hosts and CIDR', x: 'Usable hosts = 2^h − 2 (minus network and broadcast) = <b>62</b>. <b>CIDR</b> replaced fixed A/B/C classes, and lets ISPs aggregate routes (route summarisation). Two hosts talk directly only if the AND results match; otherwise they go via the default gateway.', n: ['usable = 2^6 - 2 = 62', 'same network? AND both with mask'], k: 'To find the subnet: block size = 256 − mask octet; the network is the multiple of it at or below the address.' }
    ] });

  F('cn-transport', { title: 'Ports and multiplexing: TCP vs UDP', sub: 'The IP address picks the machine; the port picks the program.', noteTitle: 'SOCKETS',
    actors: [['cl', 'laptop', 'client :50123', 'sky'], ['srv', 'server', 'server 203.0.113.5', 'terra'], ['p80', 'chip', 'web app :443 (TCP)', 'gold'], ['p53', 'chip', 'DNS :53 (UDP)', 'sage']],
    steps: [
      { t: 'Ports pick the application', x: 'A <b>socket</b> is IP + port (+ protocol). The client uses a random <b>ephemeral port</b>; the server listens on a well-known port (443 for HTTPS, 53 for DNS). The OS hands arriving data to the right process.', m: [['cl', 'srv', 'dst port 443', 'sky'], ['srv', 'p80', 'deliver', 'gold']], n: ['5-tuple identifies a connection', 'src IP/port, dst IP/port, proto'] },
      { t: 'TCP: connection, order, reliability', x: 'TCP sets up a connection (3-way handshake), numbers every byte, retransmits losses, reorders and applies <b>flow</b> and <b>congestion control</b>. A reliable byte stream, but with latency from setup and head-of-line blocking.', m: [['cl', 'p80', 'stream', 'sky']], b: [['p80', 'reliable, ordered', 'ok']], n: ['web, email, SSH, databases'] },
      { t: 'UDP: just send datagrams', x: 'UDP adds only ports and a checksum: no connection, no retransmission, no ordering. Tiny header, minimal delay. The application decides what to do about loss.', m: [['cl', 'p53', 'query', 'sage']], b: [['p53', 'best effort', 'warn']], n: ['DNS, video calls, games, QUIC'] },
      { t: 'Choosing', x: 'Use TCP when every byte must arrive in order. Use UDP when fresh data matters more than perfect data (a late video frame is useless) or when you build your own reliability on top, as <b>QUIC</b> (HTTP/3) does.', n: ['TCP header 20 B', 'UDP header 8 B'] }
    ] });

  F('cn-udp-quic', { title: 'QUIC: faster setup and no head-of-line blocking', sub: 'HTTP/3 runs over UDP to fix limits of TCP + TLS.', noteTitle: 'SETUP',
    actors: [['c', 'laptop', 'client', 'sky'], ['s', 'server', 'server', 'terra']],
    steps: [
      { t: 'TCP + TLS needs several round trips', x: 'A new HTTPS connection over TCP costs 1 RTT for the TCP handshake and 1-2 more for TLS before the first request. On a 100 ms link that is 200-300 ms of waiting.', m: [['c', 's', 'SYN', 'sky'], ['s', 'c', 'SYN-ACK', 'terra'], ['c', 's', 'TLS hello', 'sky']], n: ['TCP + TLS: 2-3 RTT'] },
      { t: 'QUIC combines transport and crypto', x: 'QUIC (on UDP) performs the handshake <b>and</b> TLS 1.3 together in <b>1 RTT</b>; resumed connections can send data in <b>0-RTT</b>.', m: [['c', 's', 'hello + request', 'sky'], ['s', 'c', 'keys + data', 'terra']], b: [['c', '1 RTT', 'ok']], n: ['QUIC: 1 RTT (0 on resume)'] },
      { t: 'Streams without head-of-line blocking', x: 'Over TCP one lost packet stalls <b>every</b> multiplexed HTTP/2 stream behind it. QUIC streams are independent: a loss delays only its own stream.', m: [['s', 'c', 'stream A, B, C', 'terra']], b: [['c', 'loss only blocks A', 'info']], n: ['independent streams'] },
      { t: 'Connection migration', x: 'A QUIC connection is identified by a <b>connection ID</b>, not the IP/port tuple, so it survives a switch from Wi-Fi to cellular. Costs: UDP is sometimes blocked, and the stack runs in user space (more CPU).', n: ['moves between networks', 'always encrypted'] }
    ] });

  F('cn-security', { title: 'Firewall and man-in-the-middle', sub: 'What a firewall blocks, and what TLS protects against.', noteTitle: 'DEFENCE',
    actors: [['u', 'laptop', 'user', 'sky'], ['fw', 'box', 'firewall', 'gold'], ['atk', 'person', 'attacker', 'terra'], ['srv', 'server', 'server', 'sage']],
    steps: [
      { t: 'Firewall rules at the edge', x: 'A firewall allows or drops traffic by <b>IP, port and protocol</b> (stateful ones also track connections). Default stance: <b>deny everything, allow what is needed</b>.', m: [['u', 'fw', 'port 443', 'sky'], ['fw', 'srv', 'allowed', 'sage'], ['atk', 'fw', 'port 23 telnet', 'terra']], b: [['fw', 'drop 23', 'bad']], n: ['allow 443', 'deny rest'] },
      { t: 'Man-in-the-middle', x: 'On an open network an attacker can sit between you and the server, reading or changing traffic (via rogue Wi-Fi or ARP spoofing). Plain HTTP is fully exposed.', m: [['u', 'atk', 'password', 'sky'], ['atk', 'srv', 'forwards copy', 'terra']], b: [['atk', 'reads everything', 'bad']], n: ['HTTP = plaintext'] },
      { t: 'TLS defeats it', x: 'With TLS the traffic is <b>encrypted</b> and the server proves its identity with a <b>certificate</b> signed by a trusted CA. A middleman cannot read or modify the data without causing a certificate warning.', m: [['u', 'srv', 'encrypted', 'sage']], b: [['atk', 'sees noise', 'ok'], ['srv', 'cert verified', 'ok']], n: ['confidentiality', 'integrity', 'authentication'] },
      { t: 'Other common attacks', x: '<b>DoS/DDoS</b>: flood to exhaust capacity (mitigate with rate limits, CDNs). <b>Phishing</b> and <b>DNS spoofing</b> fake the destination (use DNSSEC/DoH, check the domain). Defence in depth: firewall + TLS + patching + least privilege.', n: ['no single control is enough'] }
    ] });

  F('cn-wireless', { title: 'Wi-Fi: avoiding collisions with CSMA/CA', sub: 'Radios cannot hear collisions while transmitting, so Wi-Fi avoids them.', noteTitle: 'CHANNEL',
    actors: [['a', 'laptop', 'station A', 'sky'], ['ap', 'box', 'access point', 'gold'], ['b', 'laptop', 'station B (hidden)', 'lilac']],
    steps: [
      { t: 'Listen, then wait a random time', x: 'Before sending, A senses the channel. If idle it still waits a <b>random backoff</b> so two stations rarely start together.', b: [['a', 'sensing', 'info']], n: ['carrier sense', 'random backoff'] },
      { t: 'Hidden terminal problem', x: 'A and B can both reach the AP but <b>cannot hear each other</b>, so they might transmit at once and collide at the AP.', m: [['a', 'ap', 'data', 'sky'], ['b', 'ap', 'data', 'lilac']], b: [['ap', 'collision', 'bad']], n: ['A cannot hear B'] },
      { t: 'RTS / CTS reservation', x: 'A sends a short <b>RTS</b>; the AP replies <b>CTS</b>, which B hears, so B stays quiet for that duration. Cheaper to lose a tiny RTS than a big frame.', m: [['a', 'ap', 'RTS', 'sky'], ['ap', 'a', 'CTS (B hears it)', 'gold'], ['ap', 'b', 'wait', 'lilac']], b: [['b', 'defers', 'warn']], n: ['channel reserved'] },
      { t: 'Send and acknowledge', x: 'Every frame is <b>ACKed</b>; a missing ACK means retry with a larger backoff. Beyond this, Wi-Fi uses channels (2.4 / 5 / 6 GHz), WPA2/WPA3 encryption and roaming between APs; cellular networks add handoff between cells.', m: [['a', 'ap', 'DATA', 'sky'], ['ap', 'a', 'ACK', 'gold']], b: [['a', 'delivered', 'ok']], n: ['ACK or retry'] }
    ] });

  /* ---------- Databases ---------- */
  F('db-fd', { title: 'Functional dependencies and closure', sub: 'If two rows agree on X, they must agree on Y: X → Y. Compute everything a set of attributes determines.', noteTitle: 'CLOSURE',
    actors: [['r', 'db', 'R(A, B, C, D)', 'sky'], ['fd', 'note', 'A→B, B→C, C→D', 'gold', 0], ['cl', 'box', 'closure of {A}', 'sage']],
    steps: [
      { t: 'What a dependency says', x: 'Given the FDs <b>A→B, B→C, C→D</b>: knowing A fixes B; knowing B fixes C; knowing C fixes D. FDs come from business rules, not from the data you happen to have.', b: [['r', 'A→B, B→C, C→D', 'info']], n: ['A→B', 'B→C', 'C→D'] },
      { t: 'Start the closure with {A}', x: 'The closure X⁺ is everything X determines. Start with the attribute set itself: <b>{A}</b>.', b: [['cl', '{A}', 'info']], n: ['A+ = {A}'] },
      { t: 'Apply FDs until nothing new appears', x: 'A→B adds B: {A, B}. B→C adds C: {A, B, C}. C→D adds D: {A, B, C, D}.', m: [['r', 'cl', 'apply FDs', 'gold']], b: [['cl', '{A,B,C,D}', 'ok']], n: ['A+ = {A, B, C, D}'] },
      { t: 'Closure finds keys', x: 'Since A⁺ is <b>all attributes</b>, A is a <b>candidate key</b> (and minimal because it is one attribute). Closure is also how you test whether an FD follows, and it drives normalisation: BCNF requires every determinant to be a key.', b: [['cl', 'A is a key', 'ok']], n: ['A+ = all attributes -> key'], k: 'To test X→Y, compute X⁺ and check Y ⊆ X⁺.' }
    ] });

  F('db-normal', { title: 'Normalisation removes update anomalies', sub: 'Splitting one wide table into focused tables.', noteTitle: 'ANOMALIES',
    actors: [['big', 'db', 'Orders(id, cust, city, item)', 'terra'], ['c', 'db', 'Customers(cust, city)', 'sage'], ['o', 'db', 'Orders(id, cust, item)', 'sky']],
    steps: [
      { t: 'One wide table repeats facts', x: 'City is stored on every order of the same customer. That repetition causes anomalies: <b>update</b> (change a city in one row only), <b>insert</b> (cannot add a customer with no order), <b>delete</b> (deleting the last order erases the customer).', b: [['big', 'redundant city', 'bad']], n: ['cust -> city repeated', 'update anomaly'] },
      { t: 'Find the dependency', x: '<b>cust → city</b>: the city depends only on the customer, not on the whole key (order id). That is a partial/transitive dependency, violating 2NF/3NF.', g: ['big'], n: ['cust -> city', 'not determined by id alone'] },
      { t: 'Split into two tables', x: 'Move the repeated fact to its own table keyed by customer and keep only the customer reference in Orders. Each fact is now stored <b>once</b>.', m: [['big', 'c', 'Customers', 'sage'], ['big', 'o', 'Orders', 'sky']], b: [['big', 'decompose', 'info']], n: ['lossless join on cust'] },
      { t: 'Normal forms in one line each', x: '<b>1NF</b>: atomic values. <b>2NF</b>: no partial dependency on part of a key. <b>3NF</b>: no non-key depends on another non-key. <b>BCNF</b>: every determinant is a key. Decomposition must be <b>lossless</b> (join restores the original) and ideally dependency preserving. Denormalise on purpose for read speed.', b: [['c', 'one fact once', 'ok'], ['o', 'no repetition', 'ok']], n: ['3NF is the usual target'] }
    ] });

  F('db-storage', { title: 'How rows live on disk: pages and buffer pool', sub: 'Databases read and write fixed-size pages, not single rows.', noteTitle: 'PAGE',
    actors: [['q', 'laptop', 'query', 'terra'], ['bp', 'box', 'buffer pool (RAM)', 'gold'], ['dsk', 'disk', 'data file', 'sky']],
    steps: [
      { t: 'Data is organised in pages', x: 'A table file is a sequence of <b>pages</b> (often 8 KB). A page holds many rows plus a <b>slot directory</b> mapping slot numbers to row offsets, so rows can move inside a page without changing their ID.', b: [['dsk', '8 KB pages', 'info']], n: ['page: header, rows, slots', 'row id = (page, slot)'] },
      { t: 'A query needs a row', x: 'The engine asks the <b>buffer pool</b> for page 17. If it is cached (a hit) there is no disk I/O.', m: [['q', 'bp', 'get page 17', 'terra']], n: ['check the cache first'] },
      { t: 'Miss: read a page from disk', x: 'On a miss the page is read from disk (the expensive part) into a frame; if the pool is full, a victim page is evicted (written back first if <b>dirty</b>).', m: [['bp', 'dsk', 'read', 'gold'], ['dsk', 'bp', 'page 17', 'sky']], b: [['bp', 'cached', 'ok']], n: ['LRU-style eviction', 'dirty pages flushed'] },
      { t: 'File organisation matters', x: '<b>Heap files</b> store rows anywhere (fast inserts, scan to find). <b>Sorted/clustered</b> files keep key order (fast ranges). <b>Indexes</b> map keys to page IDs. Goal of every design: <b>minimise page reads</b>.', n: ['cost model = number of page I/Os'], k: 'Disk I/O, not CPU, is the usual database bottleneck.' }
    ] });

  F('db-index', { title: 'Why an index makes lookups fast', sub: 'Scanning 1,000,000 rows vs walking a 3-level B+ tree.', noteTitle: 'LOOKUP',
    actors: [['q', 'laptop', 'WHERE id = 742', 'terra'], ['ix', 'box', 'B+ tree index', 'gold'], ['tb', 'db', 'table pages', 'sky']],
    steps: [
      { t: 'Without an index: full table scan', x: 'The engine reads <b>every page</b> and tests every row: O(n). For a million rows that can be tens of thousands of page reads.', m: [['q', 'tb', 'scan everything', 'terra']], b: [['tb', 'read all pages', 'bad']], n: ['cost: O(n)'] },
      { t: 'With an index: descend the tree', x: 'The index keeps keys in sorted order in a wide tree (root → internal → leaf). Each level narrows the search by a factor of hundreds.', m: [['q', 'ix', 'id = 742', 'terra']], b: [['ix', '3 levels', 'info']], n: ['height ~ 3', 'cost: O(log n)'] },
      { t: 'Leaf gives a pointer to the row', x: 'The leaf entry holds the row location (or, in a <b>clustered</b> index, the row itself). One more page read fetches the row.', m: [['ix', 'tb', 'row pointer', 'gold']], b: [['tb', '1 page read', 'ok']], n: ['total ~ 4 page reads'] },
      { t: 'The price of indexes', x: 'Every INSERT/UPDATE/DELETE must also maintain the indexes, and they cost disk space. Index the columns used in <b>WHERE, JOIN and ORDER BY</b>; put the most selective column first in composite indexes; avoid indexing low-cardinality columns like booleans. Types: <b>clustered</b> (one per table), <b>non-clustered</b>, <b>covering</b>, <b>hash</b> (equality only).', n: ['reads faster, writes slower'], k: 'An index is a trade: faster reads for slower writes and extra space.' }
    ] });

  F('db-hashing', { title: 'Extendible hashing: a directory that doubles', sub: 'Hash index that grows without rehashing everything.', noteTitle: 'DIRECTORY',
    actors: [['k', 'chip', 'insert key (hash 0110…)', 'terra'], ['dir', 'box', 'directory (global depth 1)', 'gold'], ['b0', 'db', 'bucket 0', 'sky'], ['b1', 'db', 'bucket 1 (full)', 'sage']],
    steps: [
      { t: 'Hash then use the first bits', x: 'Compute <b>hash(key)</b> and use its first <i>d</i> bits (the <b>global depth</b>) to index a small directory. Each entry points to a bucket (a disk page).', m: [['k', 'dir', 'first 1 bit = 0', 'terra'], ['dir', 'b0', 'bucket 0', 'gold']], n: ['global depth = 1', '2 directory entries'] },
      { t: 'A bucket overflows', x: 'Many keys with a leading 1 fill bucket 1. We would normally rehash a whole static hash table, but here we only need to fix this bucket.', b: [['b1', 'overflow', 'bad']], g: ['b1'], n: ['bucket 1 full'] },
      { t: 'Double the directory, split one bucket', x: 'Raise global depth to 2 (directory 4 entries). Split only bucket 1 into <b>10</b> and <b>11</b> using the next hash bit; bucket 0 keeps being shared by entries 00 and 01.', m: [['dir', 'b1', 'split on bit 2', 'gold']], b: [['dir', 'depth 2', 'ok']], n: ['global depth = 2', 'bucket 0 local depth 1'] },
      { t: 'Lookups stay one or two I/Os', x: 'Directory in memory + one bucket read = <b>O(1)</b> equality lookup, and the table grows gracefully. Weakness: no range queries (hash order is random) and a skewed hash can make the directory big. <b>Linear hashing</b> grows by splitting buckets round-robin with no directory.', n: ['equality: O(1)', 'ranges: use B+ tree'] }
    ] });

  F('db-nosql', { title: 'Picking a data model', sub: 'Same user profile stored four different ways.', noteTitle: 'MODELS',
    actors: [['app', 'laptop', 'app', 'terra'], ['kv', 'db', 'key-value (Redis)', 'gold'], ['doc', 'db', 'document (MongoDB)', 'sky'], ['gr', 'db', 'graph (Neo4j)', 'sage']],
    steps: [
      { t: 'Key-value: get by key, fast', x: 'Store a blob under a key: <code>user:42 → …</code>. Sub-millisecond reads, trivial sharding. No queries except by key. Sessions, caches, counters.', m: [['app', 'kv', 'GET user:42', 'terra']], n: ['simplest, fastest'] },
      { t: 'Document: nested JSON per entity', x: 'One document holds the user plus embedded addresses and preferences, so a profile loads in a single read. Flexible schema; joins are weak, and duplicated data must be kept consistent.', m: [['app', 'doc', 'find user 42', 'terra']], n: ['good for aggregates', 'schema flexibility'] },
      { t: 'Graph: relationships are first-class', x: 'Nodes and edges let you ask "friends of friends who like X" without expensive joins. Social networks, fraud rings, recommendations.', m: [['app', 'gr', 'traverse 2 hops', 'terra']], n: ['relationship-heavy queries'] },
      { t: 'SQL vs NoSQL: choose by access pattern', x: '<b>Relational</b>: strong schema, joins, ACID transactions; scale up first, shard with effort. <b>NoSQL</b> usually trades joins and sometimes consistency for horizontal scale and flexible schemas. Also: <b>wide-column</b> (Cassandra, huge write volume), <b>time-series</b>, <b>search</b>. Many systems use several (polyglot persistence).', n: ['start from queries, not hype'], k: 'Decide by access patterns, consistency needs and scale, not by fashion.' }
    ] });

  F('db-cap', { title: 'CAP theorem: what happens during a partition', sub: 'When nodes cannot talk, you must choose between consistency and availability.', noteTitle: 'PARTITION',
    actors: [['c', 'laptop', 'client', 'sky'], ['n1', 'db', 'node 1', 'sage'], ['n2', 'db', 'node 2', 'gold']],
    steps: [
      { t: 'Healthy: replicas agree', x: 'A write to node 1 is copied to node 2, so both hold <b>x = 1</b>. Reads from either are correct.', m: [['c', 'n1', 'write x=1', 'sky'], ['n1', 'n2', 'replicate', 'sage']], b: [['n1', 'x=1', 'ok'], ['n2', 'x=1', 'ok']], n: ['no partition'] },
      { t: 'The network splits', x: 'The link between the nodes fails: a <b>partition</b>. Partitions will happen in any distributed system, so you cannot give up P.', b: [['n1', 'cut off', 'warn'], ['n2', 'cut off', 'warn']], n: ['n1 <-X-> n2'] },
      { t: 'CP: stay consistent, refuse some requests', x: 'The client writes x=2 to node 1. Node 1 cannot reach node 2, so it <b>rejects</b> the write (or node 2 rejects reads). No stale data, but the system is <b>unavailable</b> to some clients. Examples: ZooKeeper, etcd, HBase.', m: [['c', 'n1', 'write x=2', 'sky']], b: [['n1', 'error: no quorum', 'bad']], n: ['consistent, not available'] },
      { t: 'AP: stay available, accept divergence', x: 'Node 1 accepts x=2 and node 2 still serves x=1. Everyone gets an answer, but reads may be <b>stale</b> until the partition heals and replicas <b>reconcile</b> (last-write-wins, vector clocks, CRDTs). Examples: Cassandra, DynamoDB, Riak.', m: [['c', 'n1', 'write x=2', 'sky']], b: [['n1', 'x=2', 'ok'], ['n2', 'x=1 (stale)', 'warn']], n: ['available, eventually consistent'], k: 'CAP is about the moment of a partition. PACELC adds: otherwise you still trade latency vs consistency.' }
    ] });

  F('db-warehouse', { title: 'OLTP vs OLAP and the ETL flow', sub: 'Operational databases serve transactions; warehouses answer analytical questions.', noteTitle: 'PIPELINE',
    actors: [['app', 'laptop', 'apps / users', 'sky'], ['oltp', 'db', 'OLTP database', 'terra'], ['etl', 'chip', 'ETL job', 'gold'], ['dw', 'db', 'data warehouse', 'sage']],
    steps: [
      { t: 'OLTP: many small transactions', x: 'The production database handles thousands of short <b>reads and writes per second</b> (place order, update profile). Row-oriented, normalised, strict ACID, indexed for point lookups.', m: [['app', 'oltp', 'INSERT / UPDATE', 'sky']], n: ['row store', 'millisecond transactions'] },
      { t: 'Extract', x: 'A scheduled or streaming job <b>extracts</b> changed data (batch queries or change-data-capture) without slowing the live system.', m: [['oltp', 'etl', 'changes', 'terra']], n: ['E: pull new/changed rows'] },
      { t: 'Transform', x: 'Clean, deduplicate, convert types and <b>reshape into a star schema</b>: a central <b>fact table</b> (sales) joined to <b>dimension tables</b> (date, product, customer).', g: ['etl'], n: ['T: clean + model', 'fact + dimensions'] },
      { t: 'Load and analyse', x: 'Load into a <b>column-oriented</b> warehouse (Snowflake, BigQuery, Redshift, Synapse): queries scanning a few columns over billions of rows are fast thanks to compression and vectorised scans. <b>ELT</b> loads raw data first and transforms inside the warehouse.', m: [['etl', 'dw', 'load', 'gold']], b: [['dw', 'GROUP BY at scale', 'ok']], n: ['OLAP: big scans, aggregates', 'column store'], k: 'Keep analytics off the OLTP database so reports never slow down customers.' }
    ] });

  /* ---------- Architecture ---------- */
  if (V.table) V.table('cscore', 'co-number', {
    rows: 3, cols: 8, title: 'Two\'s complement: negative numbers in binary', sub: 'Represent -5 in 8 bits: write 5, invert every bit, add 1.', noteTitle: 'BITS (MSB left)', blank: '',
    run: function (t) {
      var b = [0, 0, 0, 0, 0, 1, 0, 1], i;
      for (i = 0; i < 8; i++) t.set(0, i, b[i]);
      t.step('Start with +5 = 00000101', 'The top row is 5 in 8-bit binary. Weights from the left: 128, 64, 32, 16, 8, 4, 2, 1. The leftmost bit is the <b>sign bit</b> (0 = positive).', { note: ['+5 = 00000101'] });
      var inv = b.map(function (x) { return 1 - x; });
      for (i = 0; i < 8; i++) t.set(1, i, inv[i]);
      t.step('Invert every bit (one\'s complement)', 'Flip 0↔1 to get <b>11111010</b>. On its own this is the one\'s complement, which has two zeros (+0 and −0) and is awkward.', { alt: [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7]], note: ['~5 = 11111010'] });
      var r = inv.slice(), c = 1; for (i = 7; i >= 0; i--) { var s = r[i] + c; r[i] = s & 1; c = s >> 1; }
      for (i = 0; i < 8; i++) t.set(2, i, r[i]);
      t.step('Add 1: that is −5', '11111010 + 1 = <b>11111011</b>. Check: 5 + (−5) = 00000101 + 11111011 = 1 00000000, and the carry out is discarded, leaving <b>0</b>. The same adder circuit handles addition and subtraction.', { cur: [[2, 5], [2, 6], [2, 7]], note: ['-5 = 11111011', '5 + (-5) = 0'], k: 'Two\'s complement lets one adder do signed and unsigned arithmetic.' });
      t.step('Range and overflow', 'n bits represent <b>−2^(n−1) to 2^(n−1) − 1</b>: for 8 bits −128..127 (one extra negative number). Adding two positives that exceed 127 wraps to a negative value: <b>overflow</b>. Also remember floating point (IEEE 754): sign, exponent, mantissa, which is why 0.1 + 0.2 ≠ 0.3.', { note: ['8 bits: -128 .. 127'] });
    }
  });

  F('co-logic', { title: 'From gates to an adder', sub: 'A half adder adds two bits using XOR and AND; chain them to add numbers.', noteTitle: 'HALF ADDER',
    actors: [['a', 'chip', 'input A', 'sky'], ['b', 'chip', 'input B', 'sky'], ['x', 'box', 'XOR gate', 'gold'], ['n', 'box', 'AND gate', 'sage']],
    steps: [
      { t: 'Gates are the building blocks', x: 'AND outputs 1 only if both inputs are 1; OR if either is; XOR if exactly one is; NOT flips. <b>NAND</b> and <b>NOR</b> are universal: every circuit can be built from just one of them.', n: ['AND  OR  XOR  NOT', 'NAND is universal'] },
      { t: 'Add two bits: 1 + 1', x: 'The inputs A = 1 and B = 1 go to both gates in parallel.', m: [['a', 'x', '1', 'sky'], ['b', 'x', '1', 'sky'], ['a', 'n', '1', 'sky'], ['b', 'n', '1', 'sky']], n: ['A = 1, B = 1'] },
      { t: 'XOR gives the sum bit, AND gives the carry', x: '1 XOR 1 = <b>0</b> (sum), 1 AND 1 = <b>1</b> (carry). Binary 1 + 1 = 10, so sum 0 with a carry of 1.', b: [['x', 'sum = 0', 'ok'], ['n', 'carry = 1', 'ok']], n: ['sum = A xor B', 'carry = A and B'] },
      { t: 'Chain into a ripple-carry adder', x: 'A <b>full adder</b> adds a third input (carry-in) using two half adders and an OR. Chain 32 of them for a 32-bit adder. Real CPUs use <b>carry-lookahead</b> to avoid waiting for the carry to ripple. <b>Flip-flops</b> add memory: registers and counters are arrays of them driven by a clock.', n: ['combinational: gates', 'sequential: flip-flops + clock'] }
    ] });

  if (V.table) V.table('cscore', 'co-pipeline', {
    rows: 4, cols: 8, title: 'Pipelining: overlap the stages of instructions', sub: 'Five-stage pipeline (F D E M W). Rows are 4 instructions; columns are clock cycles.', noteTitle: 'PIPELINE', blank: '', legend: [['stage running', 'terra'], ['stall / bubble', 'gold'], ['done', 'sage']],
    run: function (t) {
      var S = ['F', 'D', 'E', 'M', 'W'], r, c, ins = [0, 1, 2, 3];
      t.step('Without pipelining', 'An unpipelined CPU finishes one instruction (5 cycles) before starting the next: 4 instructions take <b>20 cycles</b>. Hardware for each stage sits idle most of the time.', { note: ['4 instr x 5 stages = 20 cycles'] });
      for (c = 0; c < 8; c++) {
        var cur = [];
        ins.forEach(function (i) { var s = c - i; if (s >= 0 && s < 5) { t.set(i, c, S[s]); cur.push([i, c]); } });
        t.step('Cycle ' + (c + 1), cur.length + ' instruction' + (cur.length > 1 ? 's are' : ' is') + ' in flight, each in a different stage: ' + cur.map(function (p) { return 'I' + (p[0] + 1) + ':' + S[c - p[0]]; }).join('  ') + '.', { cur: cur, note: ['cycle ' + (c + 1) + ' of 8'] });
      }
      t.step('8 cycles instead of 20', 'Once the pipe is full, one instruction <b>completes every cycle</b>: throughput up to 5x. Latency of a single instruction is unchanged. The enemies are <b>hazards</b>: <b>structural</b> (two stages need the same unit), <b>data</b> (an instruction needs a result not yet written; fixed by forwarding or a stall bubble) and <b>control</b> (a branch: the CPU may fetch wrong instructions, so it uses branch prediction).', { note: ['ideal CPI = 1', 'hazards add stalls'], k: 'Pipelining improves throughput, not the latency of one instruction.' });
    }
  });

  F('co-io-bus', { title: 'I/O: polling, interrupts and DMA', sub: 'Three ways to move data between a device and memory.', noteTitle: 'METHOD',
    actors: [['cpu', 'chip', 'CPU', 'terra'], ['dev', 'disk', 'device', 'gold'], ['dma', 'box', 'DMA controller', 'sage'], ['ram', 'db', 'memory', 'sky']],
    steps: [
      { t: 'Polling: CPU keeps asking', x: 'The CPU repeatedly reads the device\'s status register until it is ready. Simple but wastes the CPU while the device is slow.', m: [['cpu', 'dev', 'ready?', 'terra'], ['dev', 'cpu', 'not yet', 'gold']], n: ['busy waiting'] },
      { t: 'Interrupt-driven I/O', x: 'The CPU starts the operation and <b>does other work</b>. The device raises an interrupt when ready, and the CPU copies the data in the handler. Better, but one interrupt per byte/word is costly for big transfers.', m: [['cpu', 'dev', 'start', 'terra'], ['dev', 'cpu', 'IRQ: done', 'gold']], n: ['CPU free in between'] },
      { t: 'DMA: the device writes memory directly', x: 'The CPU programs the <b>DMA controller</b> (address, length) and goes away. DMA moves the whole block between device and RAM over the bus, then raises <b>one</b> interrupt at the end.', m: [['cpu', 'dma', 'set up block', 'terra'], ['dev', 'ram', 'block via DMA', 'gold'], ['dma', 'cpu', 'one IRQ', 'sage']], n: ['bulk transfers: disk, NIC', 'CPU not involved'] },
      { t: 'Buses carry it all', x: 'A <b>bus</b> is shared wiring with address, data and control lines. Bandwidth = width x clock rate. Modern systems use point-to-point links (PCIe) rather than one shared bus because shared buses become the bottleneck.', n: ['address / data / control lines'], k: 'Polling burns CPU, interrupts react to events, DMA moves bulk data without the CPU.' }
    ] });

  /* ---------- Programming fundamentals / SE ---------- */
  F('pf-memory', { title: 'Where variables live: stack, heap, static', sub: 'Process memory layout and what goes where.', noteTitle: 'LAYOUT',
    actors: [['code', 'flat', 'code (text)', 'cream'], ['dat', 'box', 'static / globals', 'gold'], ['hp', 'db', 'heap (grows up)', 'sky'], ['stk', 'box', 'stack (grows down)', 'terra']],
    steps: [
      { t: 'Four regions', x: '<b>Code</b>: compiled instructions (read-only). <b>Static/global</b>: variables that live for the whole program. <b>Heap</b>: dynamic allocations. <b>Stack</b>: function calls and locals.', n: ['text | data | heap -> <- stack'] },
      { t: 'Calling a function pushes a frame', x: 'Each call pushes a <b>stack frame</b> with its locals, parameters and return address. Allocation is just moving a pointer, so it is extremely fast, and it is freed automatically on return.', m: [['code', 'stk', 'call f(int x)', 'terra']], b: [['stk', 'frame: x, return addr', 'info']], n: ['LIFO, automatic'] },
      { t: 'new / malloc uses the heap', x: 'Objects whose size or lifetime is not known at compile time go on the <b>heap</b>. The stack variable holds only a <b>pointer</b>. The heap is slower (allocator bookkeeping) and must be freed manually (C/C++) or by a <b>garbage collector</b> (Java, C#, JS).', m: [['stk', 'hp', 'ptr -> object', 'sky']], b: [['hp', 'object', 'info']], n: ['pointer on stack, data on heap'] },
      { t: 'Classic bugs', x: '<b>Stack overflow</b>: recursion too deep. <b>Memory leak</b>: heap data never freed. <b>Dangling pointer</b>: using freed memory. <b>Use after return</b>: returning a pointer to a local variable. <b>Fragmentation</b> in long-running heaps.', b: [['stk', 'overflow if too deep', 'bad'], ['hp', 'leak if not freed', 'bad']], n: ['stack ~ MBs, heap ~ GBs'] }
    ] });

  F('se-sdlc', { title: 'A sprint in Scrum', sub: 'Plan, build, review, improve, in short fixed cycles.', noteTitle: 'SPRINT',
    actors: [['po', 'person', 'product owner', 'terra'], ['bl', 'note', 'product backlog', 'gold'], ['tm', 'laptop', 'dev team', 'sky'], ['inc', 'box', 'working increment', 'sage']],
    steps: [
      { t: 'The product owner orders the backlog', x: 'The <b>product backlog</b> is a prioritised list of user stories. The product owner decides <b>what</b> is most valuable; the team decides <b>how</b>.', m: [['po', 'bl', 'prioritise', 'terra']], n: ['backlog = ordered wishes'] },
      { t: 'Sprint planning', x: 'The team pulls as many top stories as it can finish in a <b>1-4 week sprint</b> into the sprint backlog and agrees on a sprint goal.', m: [['bl', 'tm', 'top stories', 'gold']], n: ['sprint goal', 'capacity ~ velocity'] },
      { t: 'Daily stand-up and building', x: 'Every day a 15-minute stand-up: what I did, what I will do, what blocks me. Work is tracked on a board (To do, Doing, Done).', g: ['tm'], n: ['inspect + adapt daily'] },
      { t: 'Review and retrospective', x: 'The team demos the <b>working increment</b> to stakeholders (sprint review), then holds a <b>retrospective</b> on how to work better. Then the next sprint starts.', m: [['tm', 'inc', 'demo', 'sky']], b: [['inc', 'shippable', 'ok']], n: ['review = the product', 'retro = the process'] },
      { t: 'Versus waterfall', x: '<b>Waterfall</b> does requirements, design, build, test, deploy once, in order: predictable but late feedback. <b>Agile</b> delivers small slices and adapts; <b>Kanban</b> limits work-in-progress instead of using sprints. Pair this with CI/CD so every increment is releasable.', n: ['agile = feedback loops'], k: 'Short cycles surface wrong assumptions early, when they are cheap to fix.' }
    ] });

  F('se-testing', { title: 'The test pyramid', sub: 'Many fast unit tests, fewer integration tests, very few end-to-end tests.', noteTitle: 'PYRAMID',
    actors: [['u', 'cube', 'unit tests (many)', 'sage'], ['i', 'box', 'integration tests', 'gold'], ['e', 'chip', 'end-to-end UI tests', 'terra'], ['ci', 'server', 'CI pipeline', 'sky']],
    steps: [
      { t: 'Unit tests: one function, no I/O', x: 'Test a small piece of logic in isolation using mocks/stubs for dependencies. Run in milliseconds, so you can have thousands and run them on every save.', m: [['u', 'ci', 'ms each', 'sage']], b: [['u', 'fast, cheap', 'ok']], n: ['hundreds-thousands'] },
      { t: 'Integration tests: real pieces together', x: 'Check that your code works with a real database, queue or HTTP layer. Slower and a bit flakier, but they catch wiring and SQL mistakes that unit tests cannot.', m: [['i', 'ci', 'seconds each', 'gold']], n: ['dozens-hundreds'] },
      { t: 'End-to-end tests: the whole system', x: 'Drive the real UI/API like a user. They give the most confidence per test but are <b>slow, brittle and expensive</b>, so keep them for critical journeys (login, checkout).', m: [['e', 'ci', 'minutes each', 'terra']], b: [['e', 'slow, flaky risk', 'warn']], n: ['a handful'] },
      { t: 'Good test habits', x: 'Arrange-Act-Assert, one behaviour per test, deterministic (no sleeping, no random, no real clock). <b>TDD</b>: red, green, refactor. Measure coverage but do not worship it. Other types: <b>regression</b>, <b>smoke</b>, <b>load</b>, <b>security</b>, <b>contract</b> tests, plus <b>black-box</b> (spec-based) vs <b>white-box</b> (code-based) techniques.', n: ['fast feedback beats big suites'], k: 'Shape your suite like a pyramid, not an ice-cream cone of slow UI tests.' }
    ] });

  F('se-git-review', { title: 'Branch, pull request, review, merge', sub: 'The everyday Git workflow with code review.', noteTitle: 'FLOW',
    actors: [['dev', 'laptop', 'developer', 'sky'], ['br', 'box', 'feature branch', 'gold'], ['pr', 'note', 'pull request', 'terra'], ['main', 'db', 'main branch', 'sage']],
    steps: [
      { t: 'Branch from main', x: '<code>git switch -c feature/login</code> creates an isolated line of work so <b>main</b> stays releasable.', m: [['main', 'br', 'branch', 'sage']], n: ['main always deployable'] },
      { t: 'Commit small, push', x: 'Make focused commits with clear messages, then <code>git push</code>. Small changes are easier to review and revert.', m: [['dev', 'br', 'commits', 'sky']], n: ['atomic commits'] },
      { t: 'Open a pull request', x: 'The PR proposes merging the branch. CI runs build, tests and linters automatically, and teammates review the diff.', m: [['br', 'pr', 'open PR', 'gold']], b: [['pr', 'CI running', 'info']], n: ['automated checks + humans'] },
      { t: 'Review and iterate', x: 'Reviewers comment on correctness, design, tests and readability. Address feedback with more commits. Review is for catching bugs and sharing knowledge, not for style (let formatters do that).', m: [['pr', 'dev', 'comments', 'terra']], n: ['approve when ready'] },
      { t: 'Merge', x: 'Merge, squash-merge or rebase-merge into main, then delete the branch. <b>Merge</b> keeps history as-is; <b>rebase</b> rewrites your commits on top of main for a linear history (never rebase shared branches).', m: [['pr', 'main', 'merge', 'sage']], b: [['main', 'updated', 'ok']], n: ['resolve conflicts if any'], k: 'Short-lived branches and small PRs keep merges painless.' }
    ] });
})();
