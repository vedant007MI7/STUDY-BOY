/* CS CORE lessons (attached to topic ids that already exist in apps/cscore.html) */
(function () {
  var V = window.ARCVIZ; if (!V) return;

  /* ---------- CPU scheduling: Round Robin ---------- */
  var Q = [[0.4, 6.8], [1.2, 6.8], [2.0, 6.8]], DONE = [[6.0, 1.2], [6.8, 1.2], [7.6, 1.2]], PZ = 6, CX = 4, CY = 4;
  function pm(id, slot) { return ['move', id, Q[slot][0], Q[slot][1], PZ]; }
  function dm(id, slot) { return ['move', id, DONE[slot][0], DONE[slot][1], PZ]; }
  V.lesson('cscore', 'os-scheduling', {
    title: 'Round Robin: one CPU, three jobs',
    sub: 'Watch the ready queue rotate as the timer takes the CPU back every 2 ticks.',
    grid: [0, 0, 8, 8],
    legend: [['P1', 'sky'], ['P2', 'sage'], ['P3', 'lilac']],
    learn: [['Why a fixed time slice keeps every job moving', 0], ['What the timer interrupt does', 2], ['How a finished job leaves the queue', 4], ['How to compute waiting and turnaround time', 7]],
    ents: {
      ready: { kind: 'box', x: 1.2, y: 6.8, w: 2.6, d: 1.6, h: PZ, tint: 'cream', label: 'ready queue', lp: 'bottom', show: 1 },
      cpu: { kind: 'chip', x: CX, y: CY, w: 1.9, d: 1.9, h: 9, tint: 'terra', label: 'CPU', lp: 'bottom', show: 1 },
      fin: { kind: 'box', x: 6.8, y: 1.2, w: 2.6, d: 1.6, h: PZ, tint: 'sage', label: 'finished', lp: 'bottom', show: 1 },
      p1: { kind: 'cube', x: Q[0][0], y: Q[0][1], z: PZ, tint: 'sky', label: 'P1', show: 1 },
      p2: { kind: 'cube', x: Q[1][0], y: Q[1][1], z: PZ, tint: 'sage', label: 'P2', show: 1 },
      p3: { kind: 'cube', x: Q[2][0], y: Q[2][1], z: PZ, tint: 'lilac', label: 'P3', show: 1 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['ROUND ROBIN · quantum = 2', 'time  : 0', 'left  : P1=5  P2=3  P3=2'], show: 1 },
      tl: { kind: 'note', x: 16, y: 372, head: 1, lines: ['CPU timeline', '(empty)'], show: 1 }
    },
    lines: { a: { a: 'ready', b: 'cpu', arrow: 1, flow: 1, tint: 'terra', za: 0, zb: -4 }, b: { a: 'cpu', b: 'fin', arrow: 1, dash: 1, za: -4, zb: 0 } },
    steps: [
      { tag: 'Setup', title: 'Three jobs, one CPU', short: 'Three jobs',
        text: 'Three processes arrive at time 0 and wait in the <b>ready queue</b>: <b>P1</b> needs 5 ticks of CPU, <b>P2</b> needs 3, <b>P3</b> needs 2. Round Robin lets each one run for at most a <b>time quantum</b> of 2 ticks, then moves on to the next.',
        key: 'Fair turns: no job can hog the CPU, so every job gets a response quickly.', do: [['glow', 'ready'], ['line', 'a'], ['line', 'b']] },
      { tag: 'Concept', title: 'Dispatch P1', short: 'Dispatch P1',
        text: 'The scheduler takes the job at the <b>head of the queue</b> and the dispatcher loads it onto the CPU. P1 starts running at <b>t = 0</b>.',
        do: [['move', 'p1', CX, CY, 9], pm('p2', 0), pm('p3', 1), ['glow', 'p1', 'cpu'], ['pulse', 'cpu'], ['badge', 'p1', 'running', 'ok'], ['note', 'info', ['ROUND ROBIN · quantum = 2', 'time  : 0', 'left  : P1=5  P2=3  P3=2']]] },
      { tag: 'Detail', title: 'Timer interrupt: P1 is preempted', short: 'Preempt P1',
        text: 'After 2 ticks a <b>timer interrupt</b> fires and the OS takes the CPU back, even though P1 is not done (3 ticks left). P1 goes to the <b>back</b> of the queue, and P2 gets the CPU. The switch itself costs a little time, the <b>context switch</b>.',
        key: 'Preemption is what separates Round Robin from FCFS: the job does not decide when it stops.',
        do: [['badge', 'p1', ''], pm('p1', 2), ['move', 'p2', CX, CY, 9], pm('p3', 0), ['badge', 'p2', 'running', 'ok'], ['glow', 'p2', 'cpu'], ['pulse', 'cpu'], ['note', 'info', ['ROUND ROBIN · quantum = 2', 'time  : 2', 'left  : P1=3  P2=3  P3=2']], ['note', 'tl', ['CPU timeline', 'P1']]] },
      { tag: 'Detail', title: 'Same again for P2', short: 'Preempt P2',
        text: 'At <b>t = 4</b> P2 has had its 2 ticks and still needs 1 more, so it joins the back of the queue. P3 is next.',
        do: [['badge', 'p2', ''], pm('p2', 2), ['move', 'p3', CX, CY, 9], pm('p1', 0), ['badge', 'p3', 'running', 'ok'], ['glow', 'p3', 'cpu'], ['pulse', 'cpu'], ['note', 'info', ['ROUND ROBIN · quantum = 2', 'time  : 4', 'left  : P1=3  P2=1  P3=2']], ['note', 'tl', ['CPU timeline', 'P1 P2']]] },
      { tag: 'Result', title: 'P3 finishes inside its slice', short: 'P3 done',
        text: 'P3 needs exactly 2 ticks, so at <b>t = 6</b> it is <b>finished</b> and leaves the system. It does not rejoin the queue. P1 takes the CPU next.',
        key: 'A job that completes early gives the CPU back immediately; the slice is a maximum, not a guarantee.',
        do: [['badge', 'p3', 'done', 'ok'], dm('p3', 0), ['move', 'p1', CX, CY, 9], pm('p2', 0), ['badge', 'p1', 'running', 'ok'], ['glow', 'p1', 'fin'], ['note', 'info', ['ROUND ROBIN · quantum = 2', 'time  : 6', 'left  : P1=3  P2=1  P3=0']], ['note', 'tl', ['CPU timeline', 'P1 P2 P3']]] },
      { tag: 'Detail', title: 'P1 gets a second turn', short: 'P1 again',
        text: 'P1 runs 2 more ticks (<b>t = 6 to 8</b>) and still has 1 left, so it is preempted again and queues behind P2.',
        do: [['badge', 'p1', ''], pm('p1', 1), ['move', 'p2', CX, CY, 9], ['badge', 'p2', 'running', 'ok'], ['badge', 'p3', ''], ['glow', 'p2', 'cpu'], ['pulse', 'cpu'], ['note', 'info', ['ROUND ROBIN · quantum = 2', 'time  : 8', 'left  : P1=1  P2=1  P3=0']], ['note', 'tl', ['CPU timeline', 'P1 P2 P3 P1']]] },
      { tag: 'Result', title: 'P2 and P1 finish', short: 'All done',
        text: 'P2 needs just 1 tick, so it finishes at <b>t = 9</b>. P1 then runs its last tick and finishes at <b>t = 10</b>. Every job is done.',
        do: [['badge', 'p2', 'done', 'ok'], dm('p2', 1), ['move', 'p1', CX, CY, 9], ['badge', 'p1', 'running', 'ok'], ['badge', 'p2', ''], ['glow', 'p1', 'cpu'], ['note', 'info', ['ROUND ROBIN · quantum = 2', 'time  : 10', 'left  : all done']], ['note', 'tl', ['CPU timeline', 'P1 P2 P3 P1 P2 P1']]] },
      { tag: 'Result', title: 'Count waiting and turnaround time', short: 'The numbers',
        text: '<b>Turnaround</b> = finish time − arrival: P1 = 10, P2 = 9, P3 = 6 (average <b>8.33</b>). <b>Waiting</b> = turnaround − burst: P1 = 5, P2 = 6, P3 = 4 (average <b>5.0</b>). Tune the quantum: too small and context switches eat the CPU, too large and Round Robin turns into FCFS.',
        key: 'Waiting time = time spent in the ready queue, not time spent running.',
        do: [['badge', 'p1', 'done', 'ok'], dm('p1', 2), ['glow', 'fin'], ['note', 'info', ['RESULT (all arrive at 0)', 'turnaround : 10, 9, 6  avg 8.33', 'waiting    :  5, 6, 4  avg 5.00']]] }
    ]
  });
})();
