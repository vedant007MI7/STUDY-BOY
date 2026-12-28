/* DEVOPS lessons */
(function () {
  var V = window.ARCVIZ; if (!V) return;

  /* ---------- CI/CD pipeline ---------- */
  V.lesson('devops', 'cd-basics', {
    title: 'From commit to production',
    sub: 'Follow one change through a CI/CD pipeline.',
    grid: [0, 0, 9, 6],
    legend: [['change', 'gold'], ['stage', 'sky'], ['gate', 'terra']],
    learn: [['What CI does on every commit', 1], ['Why tests gate the pipeline', 2], ['Delivery vs deployment', 4], ['How failures stop the line', 5]],
    ents: {
      dev: { kind: 'laptop', x: 0.8, y: 3, tint: 'sky', label: 'commit', lp: 'bottom', show: 1 },
      bld: { kind: 'chip', x: 2.6, y: 3, w: 1.3, d: 1.3, h: 8, tint: 'sky', label: 'build', lp: 'bottom', show: 1 },
      tst: { kind: 'chip', x: 4.2, y: 3, w: 1.3, d: 1.3, h: 8, tint: 'sky', label: 'test', lp: 'bottom', show: 1 },
      stg: { kind: 'server', x: 5.8, y: 3, w: 1.1, d: 1.1, n: 1, tint: 'sky', label: 'staging', lp: 'bottom', show: 1 },
      gate: { kind: 'lock', x: 7, y: 3, tint: 'gold', label: 'approval', lp: 'top', show: 0 },
      prd: { kind: 'server', x: 8.3, y: 3, w: 1.1, d: 1.1, n: 2, tint: 'terra', label: 'production', lp: 'bottom', show: 1 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['PIPELINE', 'idle'], show: 1 }
    },
    lines: { l1: { a: 'dev', b: 'bld', arrow: 1, za: 6, zb: 6 }, l2: { a: 'bld', b: 'tst', arrow: 1, za: 6, zb: 6 }, l3: { a: 'tst', b: 'stg', arrow: 1, za: 6, zb: 6 }, l4: { a: 'stg', b: 'prd', arrow: 1, za: 6, zb: 6 } },
    steps: [
      { tag: 'Setup', title: 'A pipeline automates the path to production', short: 'Pipeline',
        text: 'Instead of building, testing and copying files by hand, a <b>pipeline</b> runs the same stages for every change. That makes releases repeatable, frequent and low-risk.',
        do: [['line', 'l1'], ['line', 'l2'], ['line', 'l3'], ['line', 'l4']] },
      { tag: 'Concept', title: 'CI: commit triggers a build', short: 'Build',
        text: 'A <b>push</b> to the repository starts the pipeline. The build stage restores dependencies, compiles and produces an <b>artifact</b> (a package or container image), tagged with the commit ID.',
        key: 'Continuous Integration = merge often, and verify every merge automatically.',
        do: [['send', 'dev', 'bld', { label: 'git push', tint: 'gold', ms: 900 }], ['glow', 'bld'], ['pulse', 'bld'], ['badge', 'bld', 'artifact v42', 'ok'], ['note', 'info', ['PIPELINE', 'build ✔']]] },
      { tag: 'Concept', title: 'Automated tests', short: 'Test',
        text: 'The artifact goes through <b>unit and integration tests</b> (plus linting and security scans). If anything fails, the pipeline <b>stops</b> and the author is told. Broken code never gets any further.',
        do: [['send', 'bld', 'tst', { label: 'v42', tint: 'gold', ms: 900 }], ['glow', 'tst'], ['pulse', 'tst'], ['badge', 'tst', 'tests pass', 'ok'], ['note', 'info', ['PIPELINE', 'build ✔', 'test ✔']]] },
      { tag: 'Concept', title: 'Deploy to staging', short: 'Staging',
        text: 'The same artifact is deployed to <b>staging</b>, an environment that mirrors production, for smoke tests and acceptance checks. <b>Build once, deploy the same artifact everywhere</b>, so what you tested is what you ship.',
        do: [['send', 'tst', 'stg', { label: 'v42', tint: 'gold', ms: 900 }], ['glow', 'stg'], ['badge', 'stg', 'v42', 'ok'], ['note', 'info', ['PIPELINE', 'build ✔', 'test ✔', 'staging ✔']]] },
      { tag: 'Result', title: 'Delivery or Deployment?', short: 'Gate',
        text: '<b>Continuous Delivery</b>: every change is releasable, but a human <b>approves</b> the push to production (the gate). <b>Continuous Deployment</b>: no gate, every passing change goes live automatically. Choose by risk appetite and test confidence.',
        key: 'The only difference is the manual approval before production.',
        do: [['show', 'gate'], ['glow', 'gate'], ['pulse', 'gate'], ['note', 'info', ['PIPELINE', 'build ✔  test ✔  staging ✔', 'waiting for approval']]] },
      { tag: 'Result', title: 'Release to production', short: 'Release',
        text: 'Approved. The artifact rolls out to production, ideally with a <b>safe strategy</b> (rolling, blue-green or canary), health checks, and a quick <b>rollback</b> path. Because the pipeline is automated, rolling back is just deploying the previous artifact.',
        do: [['hide', 'gate'], ['send', 'stg', 'prd', { label: 'v42', tint: 'gold', ms: 1000 }], ['badge', 'prd', 'v42 live', 'ok'], ['glow', 'prd'], ['note', 'info', ['PIPELINE', 'all stages ✔', 'v42 in production']]] }
    ]
  });

  /* ---------- Kubernetes Service ---------- */
  V.lesson('devops', 'k8s-services', {
    title: 'Kubernetes Service: a stable address for changing Pods',
    sub: 'Pods come and go with new IPs. The Service keeps a fixed name and finds them by label.',
    grid: [0, 0, 8, 8],
    legend: [['client', 'sky'], ['service', 'terra'], ['pod', 'sage']],
    learn: [['Why Pod IPs cannot be relied on', 0], ['What a Service and selector are', 1], ['How traffic is spread across Pods', 2], ['What happens when a Pod is replaced', 3]],
    ents: {
      cl: { kind: 'laptop', x: 0.9, y: 4, tint: 'sky', label: 'client Pod', lp: 'bottom', show: 1 },
      sv: { kind: 'box', x: 3.4, y: 4, w: 1.3, d: 2.2, h: 14, tint: 'terra', label: 'Service web (10.96.0.12)', lp: 'bottom', show: 0 },
      p1: { kind: 'cube', x: 6.8, y: 1.6, h: 18, tint: 'sage', label: 'pod a  10.1.0.5', lp: 'right', show: 1 },
      p2: { kind: 'cube', x: 6.8, y: 4, h: 18, tint: 'sage', label: 'pod b  10.1.0.6', lp: 'right', show: 1 },
      p3: { kind: 'cube', x: 6.8, y: 6.4, h: 18, tint: 'sage', label: 'pod c  10.1.0.7', lp: 'right', show: 1 },
      info: { kind: 'note', x: 16, y: 14, head: 1, lines: ['SELECTOR', 'app=web'], show: 1 }
    },
    lines: { c: { a: 'cl', b: 'sv', flow: 1, za: 6, zb: 6 }, e1: { a: 'sv', b: 'p1', dash: 1, za: 6, zb: 9 }, e2: { a: 'sv', b: 'p2', dash: 1, za: 6, zb: 9 }, e3: { a: 'sv', b: 'p3', dash: 1, za: 6, zb: 9 } },
    steps: [
      { tag: 'Setup', title: 'Pods are ephemeral', short: 'Problem',
        text: 'A Deployment runs three identical <b>Pods</b>, each with its own IP. But Pods are replaced on every rollout, crash or reschedule, and the new Pod gets a <b>different IP</b>. A client cannot hard-code them.',
        do: [['glow', 'p1', 'p2', 'p3']] },
      { tag: 'Concept', title: 'A Service gives one stable address', short: 'Service',
        text: 'A <b>Service</b> has a fixed virtual IP (ClusterIP) and a DNS name (<b>web</b>) that never change. Clients call the Service; Kubernetes forwards to a healthy Pod behind it.',
        key: 'Service = stable name + load balancing for a set of Pods.',
        do: [['show', 'sv'], ['line', 'c'], ['glow', 'sv'], ['pulse', 'sv']] },
      { tag: 'Concept', title: 'Selector finds the Pods by label', short: 'Selector',
        text: 'The Service does not list Pods by hand. Its <b>label selector</b> (app=web) matches every Pod with that label, and only <b>Ready</b> Pods become endpoints. kube-proxy then spreads connections across them.',
        do: [['line', 'e1'], ['line', 'e2'], ['line', 'e3'], ['send', 'cl', 'sv', { label: 'GET web', tint: 'gold', ms: 700 }], ['send', 'sv', 'p2', { label: 'GET', tint: 'gold', delay: 700, ms: 700 }], ['glow', 'p2']] },
      { tag: 'Result', title: 'A Pod dies and is replaced', short: 'Self-heal',
        text: 'Pod b crashes. The Deployment starts a new one with the <b>same labels</b> but a new IP (10.1.0.9). The Service updates its endpoints automatically, so the client keeps calling the same name and notices nothing.',
        key: 'Clients bind to the Service name, never to a Pod IP.',
        do: [['tint', 'p2', 'ink'], ['badge', 'p2', 'crashed', 'bad'], ['unline', 'e2'], ['label', 'p2', 'pod d  10.1.0.9'], ['tint', 'p2', 'sage'], ['badge', 'p2', 'new, Ready', 'ok'], ['line', 'e2'], ['send', 'cl', 'sv', { label: 'GET web', tint: 'gold', ms: 700, delay: 300 }], ['send', 'sv', 'p2', { label: 'GET', tint: 'gold', delay: 1000, ms: 700 }]] },
      { tag: 'Detail', title: 'Service types', short: 'Types',
        text: '<b>ClusterIP</b> (default): reachable only inside the cluster. <b>NodePort</b>: also opens a port on every node. <b>LoadBalancer</b>: asks the cloud for an external load balancer. For HTTP routing by host/path, put an <b>Ingress</b> in front of Services.',
        do: [['badge', 'p2', ''], ['note', 'info', ['SERVICE TYPES', 'ClusterIP   internal', 'NodePort    node:port', 'LoadBalancer cloud LB']]] }
    ]
  });
})();
