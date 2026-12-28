// Runs one machine-coding test. Used by the browser (inside a Web Worker) and by verify.js.
// The user's code is evaluated fresh for every test, so tests cannot affect each other.
function runTest(code, body) {
  var logs = [];
  var show = function (x) {
    try {
      if (typeof x === 'string') return x;
      var s = JSON.stringify(x, function (k, v) { return v instanceof Map ? Array.from(v) : v instanceof Set ? Array.from(v) : v; });
      return s === undefined ? String(x) : s;
    } catch (e) { return String(x); }
  };
  var fakeConsole = {};
  ['log', 'info', 'warn', 'error', 'debug', 'table'].forEach(function (m) {
    fakeConsole[m] = function () { if (logs.length < 100) logs.push(Array.prototype.map.call(arguments, show).join(' ').slice(0, 500)); };
  });
  var throws = function (fn) { try { fn(); return false; } catch (e) { return true; } };
  var source = '"use strict";\nvar module={exports:{}},exports=module.exports;\n' + String(code).replace(/^[ \t]*export[ \t]+(default[ \t]+)?/gm, '') + '\n;\n' + body;
  try {
    var got = new Function('console', 'throws', source)(fakeConsole, throws);
    return { got: JSON.stringify(got === undefined ? null : got), logs: logs };
  } catch (e) {
    return { err: e && e.name ? e.name + ': ' + e.message : String(e), logs: logs };
  }
}
if (typeof module !== 'undefined') module.exports = runTest;
