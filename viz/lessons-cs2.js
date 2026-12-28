/* CS CORE lessons, part 2: TCP, deadlock, paging */
(function () {
  var V = window.ARCVIZ; if (!V) return;

  /* ---------- TCP three-way handshake ---------- */
  V.lesson('cscore', 'cn-tcp', {
    title: 'TCP three-way handshake',
    sub: 'Two packets are not enough: both sides must prove they can send and receive.',
    grid: [0, 0, 8, 8],
    legend: [['client', 'sky'], ['server', 'terra'], ['packet', 'gold']],
    learn: [['Why TCP needs a handshake before data', 0], ['What SYN, SYN-ACK and ACK carry', 1], ['What sequence numbers are for', 3], ['How the connection closes', 5]],
    ents: {
      cl: { kind: 'laptop', x: 1.2, y: 4, tint: 'sky', label: 'client', lp: 'bottom', show: 1 },
      sv: { kind: 'server', x: 6.8, y: 4, w: 1.3, d: 1.3, n: 3, tint: 'terra', label: 'server :80', lp: 'bottom', show: 1 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['STATES', 'client : CLOSED', 'server : LISTEN'], show: 1 },
      seq: { kind: 'note', x: 16, y: 372, head: 1, lines: ['SEGMENTS', '(none yet)'], show: 1 }
    },
    lines: { w: { a: 'cl', b: 'sv', dash: 1, flow: 1, za: 4, zb: 4 } },
    steps: [
      { tag: 'Setup', title: 'Before any data: agree on a connection', short: 'Why',
        text: 'TCP is <b>connection-oriented</b> and reliable. Before sending a byte, the two ends must agree that both can send and receive, and pick starting <b>sequence numbers</b> so lost or reordered data can be detected. The server is already <b>listening</b> on its port.',
        key: 'A handshake costs one round trip before the first byte of data moves.', do: [['line', 'w'], ['glow', 'sv']] },
      { tag: 'Concept', title: 'Step 1: SYN', short: 'SYN',
        text: 'The client sends a <b>SYN</b> segment with its initial sequence number (say <b>x</b>) and moves to <b>SYN_SENT</b>. It means "I want to talk, and I start counting at x".',
        do: [['send', 'cl', 'sv', { label: 'SYN seq=x', tint: 'gold' }], ['badge', 'cl', 'SYN_SENT', 'warn'], ['note', 'info', ['STATES', 'client : SYN_SENT', 'server : LISTEN']], ['note', 'seq', ['SEGMENTS', '1  C→S  SYN  seq=x']]] },
      { tag: 'Concept', title: 'Step 2: SYN-ACK', short: 'SYN-ACK',
        text: 'The server replies with <b>SYN + ACK</b>: its own initial number <b>y</b> and an acknowledgement <b>ack = x + 1</b>. It moves to <b>SYN_RCVD</b>. Now the client knows the server can hear it and answer.',
        do: [['send', 'sv', 'cl', { label: 'SYN-ACK seq=y ack=x+1', tint: 'terra', delay: 150 }], ['badge', 'sv', 'SYN_RCVD', 'warn'], ['note', 'info', ['STATES', 'client : SYN_SENT', 'server : SYN_RCVD']], ['note', 'seq', ['SEGMENTS', '1  C→S  SYN  seq=x', '2  S→C  SYN+ACK  seq=y ack=x+1']]] },
      { tag: 'Concept', title: 'Step 3: ACK', short: 'ACK',
        text: 'The client sends a final <b>ACK</b> with <b>ack = y + 1</b> and becomes <b>ESTABLISHED</b>. When the server receives it, it is established too. Only now does the server know the client can hear it.',
        key: 'Each SYN consumes one sequence number, which is why the acknowledgement is the next number plus 1.',
        do: [['send', 'cl', 'sv', { label: 'ACK ack=y+1', tint: 'sage' }], ['badge', 'cl', 'ESTABLISHED', 'ok'], ['badge', 'sv', 'ESTABLISHED', 'ok'], ['tint', 'sv', 'sage'], ['note', 'info', ['STATES', 'client : ESTABLISHED', 'server : ESTABLISHED']], ['note', 'seq', ['SEGMENTS', '1  C→S  SYN  seq=x', '2  S→C  SYN+ACK  seq=y ack=x+1', '3  C→S  ACK  ack=y+1']]] },
      { tag: 'Result', title: 'Data can flow both ways', short: 'Data',
        text: 'The connection is open. Data segments now carry sequence numbers; the receiver acknowledges what it got, and anything unacknowledged is <b>retransmitted</b>. This is where TCP gets its reliability and ordering.',
        do: [['send', 'cl', 'sv', { label: 'GET / (seq=x+1)', tint: 'gold' }], ['send', 'sv', 'cl', { label: '200 OK', tint: 'sage', delay: 900 }], ['glow', 'cl', 'sv']] },
      { tag: 'Detail', title: 'Closing: FIN from each side', short: 'Close',
        text: 'Each direction is closed separately. One side sends <b>FIN</b>, the other <b>ACKs</b> it and later sends its own FIN, which is why teardown takes four segments. The side that closes first waits in <b>TIME_WAIT</b> so late packets cannot confuse a new connection.',
        key: 'Open: 3 segments. Close: 4 segments (FIN, ACK, FIN, ACK).',
        do: [['send', 'cl', 'sv', { label: 'FIN', tint: 'terra' }], ['send', 'sv', 'cl', { label: 'ACK', tint: 'sage', delay: 700 }], ['badge', 'cl', 'FIN_WAIT', 'warn'], ['badge', 'sv', 'CLOSE_WAIT', 'warn'], ['note', 'info', ['STATES', 'client : FIN_WAIT', 'server : CLOSE_WAIT']]] }
    ]
  });

  /* ---------- Deadlock ---------- */
  V.lesson('cscore', 'os-deadlock', {
    title: 'Deadlock: a circular wait',
    sub: 'Two processes each hold what the other needs. Nobody can move.',
    grid: [0, 0, 8, 8],
    legend: [['process', 'sky'], ['resource', 'gold'], ['holds', 'sage'], ['waits for', 'terra']],
    learn: [['What "hold and wait" means', 1], ['How a wait cycle forms', 3], ['The four Coffman conditions', 4], ['How lock ordering prevents it', 5]],
    ents: {
      r1: { kind: 'disc', x: 4, y: 1.6, w: 1.3, h: 8, tint: 'gold', label: 'R1 (lock A)', lp: 'top', show: 1 },
      r2: { kind: 'disc', x: 4, y: 6.4, w: 1.3, h: 8, tint: 'gold', label: 'R2 (lock B)', lp: 'bottom', show: 1 },
      p1: { kind: 'cube', x: 1.4, y: 4, h: 16, tint: 'sky', label: 'P1', show: 1 },
      p2: { kind: 'cube', x: 6.6, y: 4, h: 16, tint: 'lilac', label: 'P2', show: 1 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['STATE', 'P1 holds: -', 'P2 holds: -'], show: 1 }
    },
    lines: {
      h1: { a: 'r1', b: 'p1', arrow: 1, tint: 'sage', za: 4, zb: 8 }, h2: { a: 'r2', b: 'p2', arrow: 1, tint: 'sage', za: 4, zb: 8 },
      w1: { a: 'p1', b: 'r2', arrow: 1, dash: 1, tint: 'terra', za: 8, zb: 4 }, w2: { a: 'p2', b: 'r1', arrow: 1, dash: 1, tint: 'terra', za: 8, zb: 4 }
    },
    steps: [
      { tag: 'Setup', title: 'Two processes, two locks', short: 'Setup',
        text: 'P1 and P2 both need <b>both</b> locks to finish their work. Each lock can be held by only one process at a time (<b>mutual exclusion</b>).',
        do: [['glow', 'r1', 'r2']] },
      { tag: 'Concept', title: 'Each grabs one lock', short: 'Hold',
        text: 'P1 locks <b>R1</b>. P2 locks <b>R2</b>. Both are fine so far. Each now <b>holds</b> one resource and will ask for another: <b>hold and wait</b>.',
        do: [['line', 'h1'], ['line', 'h2'], ['badge', 'p1', 'holds R1', 'ok'], ['badge', 'p2', 'holds R2', 'ok'], ['note', 'info', ['STATE', 'P1 holds: R1', 'P2 holds: R2']]] },
      { tag: 'Concept', title: 'P1 asks for R2, P2 asks for R1', short: 'Request',
        text: 'P1 now requests R2, which P2 owns, so P1 blocks. P2 requests R1, which P1 owns, so P2 blocks. Neither releases what it holds while waiting.',
        do: [['line', 'w1'], ['line', 'w2'], ['badge', 'p1', 'waiting R2', 'warn'], ['badge', 'p2', 'waiting R1', 'warn'], ['note', 'info', ['STATE', 'P1 holds: R1  wants: R2', 'P2 holds: R2  wants: R1']]] },
      { tag: 'Result', title: 'The cycle is the deadlock', short: 'Deadlock',
        text: 'P1 → R2 → P2 → R1 → P1 is a <b>cycle in the wait-for graph</b>. Nobody can proceed, nobody will release anything, and the OS will not break it on its own.',
        key: 'No cycle, no deadlock. With a single instance of each resource, a cycle means deadlock for certain.',
        do: [['tint', 'p1', 'terra'], ['tint', 'p2', 'terra'], ['badge', 'p1', 'BLOCKED', 'bad'], ['badge', 'p2', 'BLOCKED', 'bad'], ['glow', 'p1', 'p2', 'r1', 'r2']] },
      { tag: 'Concept', title: 'Four conditions must all hold', short: 'Coffman',
        text: 'Deadlock needs all four <b>Coffman conditions</b>: (1) mutual exclusion, (2) hold and wait, (3) no preemption (locks cannot be taken away), (4) circular wait. Remove any one and deadlock cannot happen.',
        do: [['note', 'info', ['COFFMAN CONDITIONS', '1 mutual exclusion', '2 hold and wait', '3 no preemption', '4 circular wait']]] },
      { tag: 'Result', title: 'Fix: acquire locks in one global order', short: 'Prevent',
        text: 'If every process must take <b>R1 before R2</b>, a cycle is impossible: P2 would have to wait for R1 while holding nothing, so P1 finishes and releases both. This breaks circular wait, the cheapest condition to break in practice. Other options: timeouts with retry, avoidance (Banker\'s algorithm), or detect and kill a victim.',
        key: 'Lock ordering is the standard practical answer in interviews.',
        do: [['unline', 'w2'], ['unline', 'h2'], ['tint', 'p1', 'sage'], ['tint', 'p2', 'sky'], ['badge', 'p1', 'runs', 'ok'], ['badge', 'p2', 'waits R1', 'warn'], ['line', 'h1'], ['note', 'info', ['WITH ORDERING R1 → R2', 'P1 got R1 then R2', 'P2 waits for R1 holding nothing']]] }
    ]
  });

  /* ---------- Paging and page fault ---------- */
  var PX = 1.3, FX = 6.7, ys = [1.2, 3, 4.8, 6.6];
  V.lesson('cscore', 'os-paging', {
    title: 'Paging: from virtual page to physical frame',
    sub: 'The page table translates every address, and a missing page triggers a page fault.',
    grid: [0, 0, 8, 8],
    legend: [['page', 'sky'], ['frame', 'sage'], ['on disk', 'ink']],
    learn: [['Pages vs frames', 0], ['How the page table translates', 1], ['What a page fault is', 3], ['Why this costs time', 5]],
    ents: {
      pg0: { kind: 'cube', x: PX, y: ys[0], h: 10, tint: 'sky', label: 'page 0', lp: 'left', show: 1 },
      pg1: { kind: 'cube', x: PX, y: ys[1], h: 10, tint: 'sky', label: 'page 1', lp: 'left', show: 1 },
      pg2: { kind: 'cube', x: PX, y: ys[2], h: 10, tint: 'sky', label: 'page 2', lp: 'left', show: 1 },
      pg3: { kind: 'cube', x: PX, y: ys[3], h: 10, tint: 'ink', label: 'page 3', lp: 'left', show: 1 },
      fr0: { kind: 'flat', x: FX, y: ys[0], w: 1.2, d: 1.2, tint: 'sage', label: 'frame 0', lp: 'right', show: 1 },
      fr1: { kind: 'flat', x: FX, y: ys[1], w: 1.2, d: 1.2, tint: 'cream', label: 'frame 1 (free)', lp: 'right', show: 1 },
      fr2: { kind: 'flat', x: FX, y: ys[2], w: 1.2, d: 1.2, tint: 'sage', label: 'frame 2', lp: 'right', show: 1 },
      fr3: { kind: 'flat', x: FX, y: ys[3], w: 1.2, d: 1.2, tint: 'sage', label: 'frame 3', lp: 'right', show: 1 },
      disk: { kind: 'db', x: 4, y: 7.4, w: 1.1, h: 26, tint: 'cream', label: 'disk (swap)', lp: 'bottom', show: 1 },
      pt: { kind: 'note', x: 300, y: 14, head: 1, lines: ['PAGE TABLE', 'page 0 → frame 2', 'page 1 → frame 0', 'page 2 → frame 3', 'page 3 → not present'], show: 1 },
      info: { kind: 'note', x: 16, y: 372, head: 1, lines: ['CPU', 'ready'], show: 1 }
    },
    lines: {},
    steps: [
      { tag: 'Setup', title: 'Virtual pages, physical frames', short: 'Setup',
        text: 'A process sees a contiguous <b>virtual</b> address space cut into fixed-size <b>pages</b>. RAM is cut into frames of the same size. Pages can sit in any frame, so memory need not be contiguous, and there is no external fragmentation.',
        key: 'A virtual address = (page number, offset). Only the page number gets translated.', do: [['glow', 'pg0', 'pg1', 'pg2', 'pg3']] },
      { tag: 'Concept', title: 'Translating an access to page 1', short: 'Hit',
        text: 'The CPU issues an address in <b>page 1</b>. The MMU looks up page 1 in the <b>page table</b>: present, frame 0. It replaces the page number with 0 and keeps the offset. The access completes with no OS involvement.',
        do: [['send', 'pg1', 'fr0', { label: 'page 1 → frame 0', tint: 'gold', ms: 1100 }], ['glow', 'pg1', 'fr0'], ['note', 'info', ['CPU', 'access page 1', 'page table: present → hit']]] },
      { tag: 'Concept', title: 'Now an access to page 3', short: 'Miss',
        text: 'The CPU now touches <b>page 3</b>. The page table entry says <b>not present</b> (its valid bit is 0): the page is on disk, not in RAM. The hardware cannot translate it and raises a trap.',
        do: [['glow', 'pg3'], ['badge', 'pg3', 'not present', 'bad'], ['note', 'info', ['CPU', 'access page 3', 'valid bit = 0 → TRAP']]] },
      { tag: 'Concept', title: 'Page fault: the OS steps in', short: 'Fault',
        text: 'The OS page-fault handler checks the access is legal, finds a <b>free frame</b> (frame 1), and starts a disk read of page 3 into it. If no frame were free, it would first <b>evict</b> a victim (LRU or similar), writing it back if dirty. The process sleeps meanwhile.',
        key: 'A page fault is not an error. It is the OS loading a page on demand.',
        do: [['send', 'disk', 'fr1', { label: 'read page 3', tint: 'terra', ms: 1300, arc: 30 }], ['glow', 'disk', 'fr1'], ['note', 'info', ['OS', 'page fault handler', 'loading page 3 → frame 1']]] },
      { tag: 'Result', title: 'Update the table and retry', short: 'Retry',
        text: 'When the disk read finishes, the OS sets page 3 → <b>frame 1</b>, marks it present, and <b>restarts the faulting instruction</b>. This time the lookup hits.',
        do: [['tint', 'fr1', 'sage'], ['label', 'fr1', 'frame 1'], ['tint', 'pg3', 'sky'], ['badge', 'pg3', 'present', 'ok'], ['note', 'pt', ['PAGE TABLE', 'page 0 → frame 2', 'page 1 → frame 0', 'page 2 → frame 3', 'page 3 → frame 1  (new)']], ['note', 'info', ['CPU', 'instruction restarted', 'page table: present → hit']]] },
      { tag: 'Result', title: 'Why it matters: speed', short: 'Cost',
        text: 'A RAM access takes about 100 ns; a disk read takes milliseconds, <b>tens of thousands of times slower</b>. A few faults are fine; too many causes <b>thrashing</b>, where the system spends more time swapping than computing. A <b>TLB</b> caches recent translations so even the hit path avoids a second memory read.',
        key: 'Effective access time = (1 − p) × memory + p × fault time, so even a tiny p dominates.',
        do: [['glow', 'disk']] }
    ]
  });
})();
