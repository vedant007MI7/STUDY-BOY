// node verify.js : every reference solution must pass its tests; every starter must not.
const problems = require('./problems.js');
const runTest = require('./runner.js');

let bad = 0;
for (const p of problems) {
  const run = (code) => p.tests.map((t) => {
    const started = Date.now();
    const r = runTest(code, t.b);
    return { t, r, ms: Date.now() - started, ok: !r.err && r.got === JSON.stringify(t.e) };
  });
  const solved = run(p.solution);
  for (const x of solved) {
    if (!x.ok) { bad++; console.log('FAIL solution', p.id, '|', x.t.n, '|', x.r.err || 'got ' + x.r.got + ' expected ' + JSON.stringify(x.t.e)); }
    if (x.ms > 1500) { bad++; console.log('SLOW solution', p.id, x.t.n, x.ms + 'ms'); }
  }
  const starter = run(p.starter);
  const passing = starter.filter((x) => x.ok).length;
  if (passing === p.tests.length) { bad++; console.log('STARTER passes everything', p.id); }
  console.log(p.id.padEnd(16), solved.filter((x) => x.ok).length + '/' + p.tests.length, 'starter', passing + '/' + p.tests.length, 'max', Math.max(...solved.map((x) => x.ms)) + 'ms');
}
const ids = new Set(problems.map((p) => p.id));
if (ids.size !== problems.length) { bad++; console.log('duplicate problem ids'); }
console.log(problems.length, 'problems', bad ? bad + ' PROBLEMS FOUND' : 'all good');
process.exit(bad ? 1 : 0);
