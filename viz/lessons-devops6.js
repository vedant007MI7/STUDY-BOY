/* DEVOPS: Azure, containers, pipelines, Linux and operations */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'devops', F = H.flow, M = H.map, T = H.tbl;
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }

  M(D, 'az-compute', 'Choosing where code runs', 'More control, or less to manage?', 'hub', [
    ['disc:workload', 'Start from the workload', 'Web app, event job, containers or a legacy server?'],
    ['server:VM / VMSS', 'Virtual machines', 'IaaS: full control, and you patch it.', 'control'],
    ['cloud:App Service', 'App Service', 'PaaS for web apps and APIs, with slots and autoscale.', 'web'],
    ['chip:Functions', 'Functions', 'Serverless, event driven, billed per execution.', 'events'],
    ['box:Container Apps', 'Container Apps', 'Serverless containers with KEDA scaling, no cluster to run.', 'containers'],
    ['cube:AKS', 'AKS', 'Managed Kubernetes for complex container platforms.', 'platform'],
    ['flat:ACI', 'Container Instances', 'One container, quickly, with no orchestration.', 'one-off']
  ], 'Choose the highest level of service that meets the need.', 'COMPUTE');

  F(D, 'az-appservice', 'App Service: slots and swap', 'Release with no downtime.', ['u|person|Users|sky', 'p|box|Production slot|sage', 's|box|Staging slot|gold'], [
    ['The plan is the hardware', 'An App Service plan sets SKU and instance count; several apps can share it.', ['u>p|requests|sky'], ['p|v1|sage'], ['plan = compute']],
    ['Deploy to staging', 'Version 2 goes to the staging slot; users still see v1.', [], ['s|v2 deployed|gold'], ['separate URL']],
    ['Warm up and test', 'The slot starts and you smoke test it.', ['s>s|warm up|gold'], ['s|healthy|sage'], ['no cold start']],
    ['Swap', 'Routing flips: v2 is now production, with no downtime.', ['s>p|swap|terra'], ['p|v2|sage', 's|v1|gold'], ['zero downtime']],
    ['Roll back', 'Something wrong? Swap again and v1 returns.', ['p>s|swap back|terra'], ['p|v1|sage', 's|v2|terra'], ['seconds']],
    ['Scale', '<b>Up</b> = bigger SKU. <b>Out</b> = more instances, manually or by autoscale rules.', ['u>p|more load|sky'], ['p|×3 instances|terra'], ['up vs out']],
    ['Platform features', 'App settings arrive as environment variables. Add VNet integration, private endpoints, custom domains, managed identity and built-in auth.', [], ['p|managed identity|info'], ['configure, not code'], 'Deploy to a slot, test, swap.']
  ], 'APP SERVICE');

  M(D, 'az-databases', 'Azure data services', 'Pick by the shape of the data.', 'hub', [
    ['disc:data', 'What is the data?', 'Relational, document, cache or analytics?'],
    ['db:Azure SQL', 'Azure SQL', 'Relational data with transactions and joins.', 'tables'],
    ['cloud:Cosmos DB', 'Cosmos DB', 'Global NoSQL, paid in RU/s; choose the <b>partition key</b> well. Five consistency levels, strong to eventual.', 'global'],
    ['chip:Redis', 'Azure Cache for Redis', 'In-memory cache and session store.', 'speed'],
    ['server:PostgreSQL', 'Managed PostgreSQL / MySQL', 'Open-source engines, run for you.', 'OSS'],
    ['box:Data Factory', 'Data Factory and Synapse', 'Move and analyse large volumes: ETL and analytics.', 'analytics']
  ], 'The partition key decides how well Cosmos DB scales.', 'DATA');

  F(D, 'az-devops-svc', 'From work item to Azure', 'Boards, Repos, Pipelines, Artifacts.', ['d|person|Developer|sky', 'r|db|Repos + Boards|gold', 'p|server|Pipelines|sage', 'z|cloud|Azure|lilac'], [
    ['Plan', 'A work item on Boards describes the change.', ['d>r|work item|sky'], [], ['track work']],
    ['Code and review', 'A branch and pull request in Repos, linked to the item.', ['d>r|pull request|sky'], ['r|reviewed|sage'], ['Git']],
    ['Pipeline runs', 'On merge, an agent builds and tests: Microsoft-hosted or self-hosted.', ['r>p|trigger|gold'], ['p|agent pool|info'], ['CI']],
    ['Publish artifacts', 'Packages go to Azure Artifacts, images to a registry.', ['p>r|package 1.4.2|sage'], [], ['versioned']],
    ['Deploy', 'A <b>service connection</b> signs in to Azure; prefer workload identity federation (OIDC) to stored secrets.', ['p>z|OIDC deploy|terra'], ['z|updated|sage'], ['no secrets']],
    ['Test Plans and GitHub', 'Test Plans manage manual tests. GitHub Actions is the equivalent pipeline on GitHub.', [], ['p|Actions ≈ Pipelines|info'], ['same ideas'], 'One traceable path: item → commit → build → release.']
  ], 'AZURE DEVOPS');

  F(D, 'az-iac-policy', 'Guard rails for a subscription', 'Policy checks every deployment.', ['d|person|Developer|sky', 'p|lock|Azure Policy|gold', 'r|server|Resources|sage'], [
    ['Set rules once', 'Assign policies at management group or subscription: allowed regions, required tags.', [], ['p|assigned|info'], ['governance']],
    ['Deny', 'A VM with a public IP is blocked before it is created.', ['d>p|VM + public IP|sky', 'p>d|Deny|terra'], ['r|not created|terra'], ['Deny effect']],
    ['Audit', 'A missing cost tag is allowed but reported.', ['d>p|no tag|sky', 'p>r|create|gold'], ['p|non-compliant|terra'], ['Audit effect']],
    ['DeployIfNotExists', 'Policy adds the missing diagnostic settings itself.', ['p>r|add diagnostics|sage'], ['r|logging on|sage'], ['auto-remediate']],
    ['Watch the money', 'Cost Management budgets alert at thresholds; Advisor suggests savings.', ['r>d|80% of budget|terra'], [], ['budgets and alerts']],
    ['Posture and landing zones', 'Defender for Cloud scores security. Landing zones start subscriptions with policy and networking already in place.', [], ['r|secure score|info'], ['baseline'], 'Prevent with Deny, discover with Audit, fix with DeployIfNotExists.']
  ], 'GOVERNANCE');

  M(D, 'az-search-events', 'Other Azure services you meet', 'What each is for.', 'hub', [
    ['disc:buy it', 'Managed instead of built', 'Recognise when a service saves you writing one.'],
    ['box:Logic Apps', 'Logic Apps', 'Low-code workflows with ready-made connectors.', 'workflows'],
    ['cloud:SignalR', 'Azure SignalR Service', 'Real-time messaging at scale.', 'live'],
    ['chip:AI Search', 'AI Search', 'Full-text and vector search.', 'search'],
    ['lock:Bastion', 'Bastion', 'RDP and SSH through the portal, with no public IP on the VM.', 'access'],
    ['server:CDN', 'Content delivery', 'Caches files at the edge, near users (Front Door does this today).', 'edge'],
    ['db:Backup vault', 'Recovery Services and Backup vaults', 'Managed backups with retention.', 'backup']
  ], 'Know what each is for, and when not to build it yourself.', 'SERVICES');

  F(D, 'wa-network', 'Web App networking', 'Who can reach the app, and what it can reach.', ['u|person|Internet|sky', 'f|cloud|Front Door|gold', 'a|server|Web App|sage', 's|db|Private SQL|lilac', 'o|server|On-premises|white'], [
    ['Public by default', 'Anyone who knows the URL can reach the app.', ['u>a|HTTPS|terra'], ['a|public|terra'], ['inbound']],
    ['Access restrictions', 'Allow only listed IPs, a VNet, or your Front Door ID.', ['u>f|HTTPS|sky', 'f>a|allowed|sage'], ['a|others get 403|sage'], ['lock the door']],
    ['Private endpoint', 'Or give the app a private IP only: no public inbound at all.', [], ['a|private IP|sage'], ['inbound private']],
    ['VNet integration', 'This is for <b>outbound</b> calls: the app reaches SQL’s private endpoint.', ['a>s|private|lilac'], ['s|no public access|sage'], ['outbound']],
    ['Fixed outbound IP', 'A NAT Gateway on the integration subnet gives partners one address to allow.', ['a>u|from one IP|gold'], [], ['NAT Gateway']],
    ['Reach on-premises', 'Over VPN or ExpressRoute through the VNet, or Hybrid Connections for a single TCP endpoint.', ['a>o|hybrid conn|terra'], ['o|no VPN needed|info'], ['Hybrid Connections']],
    ['Full isolation', 'An App Service Environment is a single-tenant deployment inside your VNet.', [], ['a|ASE|info'], ['dedicated'], 'Inbound: restrictions or private endpoint. Outbound: VNet integration.']
  ], 'NETWORKING');

  F(D, 'wa-auth-diag', 'Built-in sign-in, and when it breaks', 'Easy Auth, then troubleshooting.', ['u|person|User|sky', 'p|lock|App Service auth|gold', 'e|cloud|Entra ID|lilac', 'a|server|Your app|sage'], [
    ['A request without a session', 'Easy Auth sits in front of your code.', ['u>p|GET /|sky', 'p>e|redirect|gold'], [], ['no code needed']],
    ['Sign in', 'The user signs in with Entra ID (or Google, GitHub and others).', ['u>e|credentials|sky', 'e>p|token|lilac'], [], ['platform handles it']],
    ['Identity arrives as headers', 'The app reads who the user is from injected headers.', ['p>a|X-MS-CLIENT-…|sage'], ['a|knows the user|sage'], ['authorise in code']],
    ['500.30: failed to start', 'ASP.NET Core crashed on start-up. Read stdout and event logs.', ['p>a|request|gold', 'a>u|500.30|terra'], ['a|start failed|terra'], ['check config']],
    ['502 and 503', 'The app crashed, is overloaded or is still starting. Memory exhaustion causes restart loops.', ['a>u|502 / 503|terra'], ['a|restarting|terra'], ['check memory']],
    ['Where to look', '<b>Log stream</b>, <b>Diagnose and solve problems</b>, Application Insights, the <b>Kudu</b> console and memory dumps.', ['u>a|logs|sky'], ['a|found it|sage'], ['evidence first'], 'Auth is configuration; diagnose from logs, not guesses.']
  ], 'EASY AUTH');

  H.graph(D, 'ad-groups', 'Give access to groups, not people', 'Users and guests in, permissions out.', { u: [-3.3, -1.9], v: [-3.3, -.5], g: [-3.3, .9], s: [-.7, -.7], r: [1.4, -.7], x: [3.3, -.7], o: [-.7, 1.7] }, [['u', 's'], ['v', 's'], ['g', 's'], ['s', 'r'], ['r', 'x'], ['v', 'o']], function (q) {
    var a = [['s', 'r'], ['r', 'x']], b = a.concat([['u', 's'], ['v', 's']]), c = b.concat([['g', 's']]);
    q('A role on a resource', 'Assign the role once, to a <b>security group</b>.', { edges: a, hide: ['u', 'v', 'g', 'o'], cur: 's', note: ['group → role → resource'] });
    q('Add members', 'Users get access by joining; removing them removes it.', { edges: b, hide: ['g', 'o'], cur: ['u', 'v'], tree: [['u', 's'], ['s', 'r'], ['r', 'x']], note: ['no per-user grants'] });
    q('Guests', 'External people are invited as B2B guests and can be members too.', { edges: c, hide: ['o'], cur: 'g', note: ['B2B guest'] });
    q('Dynamic membership', 'A rule such as <code>user.department -eq "Eng"</code> adds and removes members automatically.', { edges: c, hide: ['o'], cur: 's', tint: { s: 'gold' }, note: ['rule-based'] });
    q('Microsoft 365 group', 'It also gives a mailbox, Teams and SharePoint: for collaboration.', { edges: c.concat([['v', 'o']]), cur: 'o', note: ['collaboration'] });
    q('Roles and licences', 'Assign licences to groups too. Only <b>role-assignable</b> groups can hold Entra roles. Nesting works for some features, not all.', { edges: c.concat([['v', 'o']]), vis: ['u', 'v', 'g', 's', 'r', 'x', 'o'], note: ['check the limits'], k: 'Manage membership, not individual permissions.' });
  }, { dir: true, text: { u: 'Asha', v: 'Ben', g: 'Guest', s: 'Group', r: 'Role', x: 'App', o: 'M365' }, nt: 'ENTRA ID' });

  F(D, 'oai-basics', 'Azure OpenAI: resource to reply', 'You call a deployment name.', ['a|server|Your app|sky', 'e|lock|Entra ID|gold', 'd|chip|Model deployment|sage'], [
    ['Create the resource', 'In a region, with the security and data handling Azure offers.', [], ['d|resource|info'], ['regional']],
    ['Deploy a model', 'Choose a model and name the deployment, for example <code>chat-prod</code>.', [], ['d|chat-prod|sage'], ['deployment name']],
    ['Authenticate', 'Prefer a managed identity token over an API key.', ['a>e|identity|sky', 'e>a|token|gold'], [], ['no key in code']],
    ['Call the endpoint', 'The request names your deployment, not just the model.', ['a>d|chat-prod|sky', 'd>a|completion|sage'], [], ['endpoint + deployment']],
    ['Capacity: Standard', 'Pay per token, within a quota of tokens and requests per minute.', ['a>d|too many|terra', 'd>a|429|terra'], ['d|TPM quota|terra'], ['pay as you go']],
    ['Capacity: Provisioned', 'Reserved throughput units (PTU) give predictable latency. Model line-ups change often, so check current docs.', [], ['d|PTU|info'], ['predictable'], 'Private networking and identity first, then pick capacity.']
  ], 'AZURE OPENAI');

  F(D, 'oai-api', 'One chat call from .NET', 'Messages in, tokens out.', ['a|server|.NET app|sky', 'm|chip|Model|sage'], [
    ['Build the messages', '<b>system</b> sets behaviour, <b>user</b> asks, <b>assistant</b> holds earlier replies.', [], ['a|system + user|info'], ['3 roles']],
    ['Tokens and the window', 'Input plus output must fit the context window, and both are billed.', ['a>m|messages|sky'], ['m|tokens counted|gold'], ['cost ∝ tokens']],
    ['Settings', '<b>temperature</b>: low is focused. <b>max tokens</b> caps the answer.', [], ['m|temp 0.2|info'], ['control output']],
    ['Streaming', 'Show partial text as it arrives.', ['m>a|The |sage', 'm>a|answer |sage', 'm>a|is…|sage'], [], ['feels faster']],
    ['The history is yours', 'The model keeps nothing between calls: send the earlier turns each time, trimmed.', ['a>m|history + new|sky'], [], ['stateless']],
    ['429: rate limited', 'Wait as Retry-After says, back off exponentially with jitter, then try again.', ['m>a|429|terra', 'a>m|retry later|gold'], ['a|backoff|terra'], ['handle errors'], 'Count tokens, cap output and retry politely.']
  ], 'CHAT CALL');

  F(D, 'oai-safety', 'Layers around the model', 'Security, safety and cost.', ['u|person|User|sky', 'f|lock|Filters + shields|gold', 'm|chip|Model|sage', 'o|db|Monitoring|lilac'], [
    ['Screen the prompt', 'Content filters rate hate, violence, sexual and self-harm content; Prompt Shields look for jailbreaks and injection.', ['u>f|prompt|sky'], ['f|checked|gold'], ['input filter']],
    ['Call privately', 'Private endpoint, key authentication off, role-based access, no secrets in prompts.', ['f>m|allowed|sage'], ['m|private network|sage'], ['lock it down']],
    ['Screen the answer', 'The output is filtered too, and your code treats it as <b>untrusted input</b>.', ['m>f|draft|gold', 'f>u|safe answer|sage'], [], ['validate output']],
    ['Your data', 'It is not used to train the base models.', [], ['m|not for training|info'], ['data handling']],
    ['Watch it', 'Tokens, latency and errors; quotas and alerts. Log carefully: prompts can hold personal data.', ['f>o|metrics|lilac'], ['o|p95, tokens|info'], ['observe']],
    ['Spend less', 'Cache repeats, trim prompts and use a smaller model where it is good enough.', ['u>f|same question|sky', 'f>u|cached|sage'], ['o|cost down|sage'], ['cost control'], 'Filter both ways, stay private, measure everything.']
  ], 'RESPONSIBLE AI');

  F(D, 'dk-debug', 'A container keeps restarting', 'Read the evidence in order.', ['y|person|You|sky', 'd|server|Docker|gold', 'c|box|Container|sage'], [
    ['It exited', '<code>docker ps -a</code> shows the status and exit code.', ['y>d|ps -a|sky', 'd>y|Exited (137)|terra'], ['c|stopped|terra'], ['start here']],
    ['Read the logs', 'What did the app print before dying?', ['y>d|logs|sky', 'd>y|no error line|gold'], [], ['docker logs']],
    ['Inspect', '137 = killed with SIGKILL, often out of memory: check <code>OOMKilled</code>.', ['y>d|inspect|sky', 'd>y|OOMKilled: true|terra'], ['c|needs memory|terra'], ['139 segfault, 1 app error']],
    ['Watch usage and fix', 'Raise the limit or find the leak.', ['y>d|stats|sky', 'y>d|--memory 512m|sage'], ['c|running|sage'], ['docker stats']],
    ['Cannot connect?', 'The app must listen on <code>0.0.0.0</code>, not <code>127.0.0.1</code>, and the port must be published.', ['y>c|curl :8080|sky'], ['c|0.0.0.0:8080|sage'], ['port mapping']],
    ['Still stuck', 'Shell in with <code>docker exec -it</code>. Check entrypoint, environment variables and file permissions.', ['y>c|exec -it sh|sky'], ['c|found it|sage'], ['look inside'], 'Exit code → logs → inspect → inside.']
  ], 'DEBUGGING');

  F(D, 'cd-quality', 'Quality gates in a pipeline', 'A failed gate stops the release.', ['d|person|Developer|sky', 'b|server|Build + test|gold', 's|lock|Security scans|lilac', 'p|cloud|Deploy|sage'], [
    ['Unit tests', 'Fast and many, on every push.', ['d>b|push|sky'], ['b|312 passed|sage'], ['base of the pyramid']],
    ['Static analysis and coverage', 'SonarQube-style checks, SAST and a coverage threshold.', [], ['b|coverage 81%|sage'], ['quality gate']],
    ['Scans', 'Dependencies, container image and leaked secrets.', ['b>s|image|gold'], ['s|1 critical CVE|terra'], ['fails the build']],
    ['Fix and rerun', 'Update the vulnerable package; the gate passes.', ['d>b|bump package|sky', 'b>s|image|gold'], ['s|clean|sage'], ['shift left']],
    ['Integration tests', 'Fewer, against real dependencies, then a few end-to-end.', ['s>p|staging|sage'], ['p|tests pass|sage'], ['test pyramid']],
    ['Smoke test after deploy', 'Check the live service answers; roll back if not.', ['p>p|GET /health|sage'], ['p|200 OK|sage'], ['post-deploy'], 'Automate the checks so people review design, not typos.']
  ], 'GATES');

  F(D, 'iac-bicep', 'Bicep to Azure', 'Declare, preview, deploy.', ['d|person|You|sky', 'b|box|main.bicep|gold', 'r|server|Resource Manager|lilac', 'z|cloud|Resources|sage'], [
    ['Describe the end state', 'Parameters, resources, modules and outputs in Bicep.', ['d>b|write|sky'], [], ['declarative']],
    ['Compile', 'Bicep builds into an ARM JSON template.', ['b>r|ARM JSON|gold'], [], ['same engine']],
    ['what-if', 'Preview what would be created, changed or removed.', ['r>d|+1, ~1|terra'], ['d|review it|info'], ['no surprises']],
    ['Deploy', 'Azure applies it and records the deployment: there is <b>no state file</b> to store.', ['r>z|create|sage'], ['z|ready|sage'], ['Azure tracks it']],
    ['Incremental by default', 'Resources not in the template are left alone. Complete mode would delete them.', [], ['z|others kept|info'], ['know the mode']],
    ['Reuse and scope', 'Modules for reuse; deploy to a resource group or a subscription.', ['d>b|module|sky', 'b>r|subscription|gold'], [], ['same file, many envs'], 'Run what-if before every change to production.']
  ], 'BICEP');

  T(D, 'pkg-versioning', 'Semantic versioning', 'MAJOR.MINOR.PATCH, starting at 1.4.2.', 7, 4, function (t) {
    t.row(0, ['change', 'major', 'minor', 'patch']); t.row(1, ['start', 1, 4, 2]);
    t.step('Version 1.4.2', 'The number tells users how risky an upgrade is.', { cur: cells(1, 1, 3), note: ['1.4.2'] });
    [['bug fix', 1, 4, 3, 'A backward-compatible fix bumps PATCH.', [3]], ['feature', 1, 5, 0, 'A backward-compatible feature bumps MINOR and resets PATCH.', [2, 3]], ['breaking', 2, 0, 0, 'A breaking change bumps MAJOR and resets the rest.', [1, 2, 3]], ['beta', 2, 1, '0-b1', 'A pre-release label such as <code>2.1.0-beta.1</code> sorts before 2.1.0.', [2, 3]]].forEach(function (x, i) {
      t.row(i + 2, x.slice(0, 4)); t.step(x[0] + ' → ' + x[1] + '.' + x[2] + '.' + (i === 3 ? '0-beta.1' : x[3]), x[4], { cur: x[5].map(function (c) { return [i + 2, c]; }), used: [[i + 2, 0]], note: [x[1] + '.' + x[2] + '.' + x[3]] });
    });
    t.step('Publish once', 'Feeds (Azure Artifacts, NuGet) and registries (ACR) should keep versions <b>immutable</b>. Tag images with the build id or commit SHA.', { note: ['immutable'] });
    t.step('Trace it back', 'Keep a changelog, tag releases in Git and record a software bill of materials.', { note: ['SBOM'], k: 'Never overwrite a published version.' });
  }, { nt: 'SEMVER' });

  T(D, 'ln-linux', 'chmod 754, decoded', 'r = 4, w = 2, x = 1.', 4, 5, function (t) {
    t.row(0, ['who', 'r=4', 'w=2', 'x=1', 'digit']); ['owner', 'group', 'others'].forEach(function (w, i) { t.set(i + 1, 0, w); });
    t.step('Three sets of permissions', 'Owner, group and everyone else, each with read, write, execute.', { note: ['ls -l shows them'] });
    [[4, 2, 1, 7, 'Owner: 4+2+1 = 7, read, write and execute.'], [4, '-', 1, 5, 'Group: 4+1 = 5, read and execute.'], [4, '-', '-', 4, 'Others: 4, read only.']].forEach(function (x, i) {
      t.row(i + 1, x.slice(0, 4), 1); t.step(['owner', 'group', 'others'][i] + ' = ' + x[3], x[4], { cur: cells(i + 1, 1, 4), note: [['7', '75', '754'][i]] });
    });
    t.step('Apply it', '<code>chmod 754 deploy.sh</code> sets it; <code>chown</code> changes the owner.', { used: col(4, 1, 3), note: ['rwxr-xr--'] });
    t.step('Processes and disk', '<code>ps</code>, <code>top</code>, <code>kill</code>; <code>df -h</code> for free space, <code>du -sh</code> for a folder’s size.', { note: ['what is running'] });
    t.step('Logs, services, network', '<code>tail -f</code>, <code>journalctl -u app</code>, <code>grep</code>; <code>systemctl status</code>; <code>ss -tulpn</code>, <code>curl</code>, <code>dig</code>.', { note: ['daily toolkit'], k: 'Read the logs and check what is listening.' });
  }, { nt: 'PERMISSIONS' });

  T(D, 'ln-network', 'CIDR: how big is a subnet?', 'Addresses = 2^(32 − prefix).', 5, 4, function (t) {
    t.row(0, ['prefix', 'hosts', 'total', 'Azure']);
    t.step('The prefix fixes the network bits', 'The remaining bits number the addresses.', { note: ['10.0.0.0/24'] });
    [['/24', 8, 256, 251], ['/25', 7, 128, 123], ['/26', 6, 64, 59], ['/28', 4, 16, 11]].forEach(function (x, i) {
      t.row(i + 1, [x[0], x[1] + ' bits', x[2], x[3]]); t.step(x[0] + ' = ' + x[2] + ' addresses', '2^' + x[1] + ' = ' + x[2] + '. Azure reserves 5 in every subnet, leaving ' + x[3] + ' usable.', { cur: cells(i + 1, 0, 3), note: [x[3] + ' usable'] });
    });
    t.step('TCP vs UDP', 'TCP: connection by three-way handshake, ordered and reliable. UDP: no connection, lower delay.', { note: ['reliable vs fast'] });
    t.step('DNS records', 'A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), TXT (text, verification).', { note: ['name → data'] });
    t.step('NAT, TLS, load balancing', 'NAT shares a public IP. TLS verifies the certificate and agrees keys. L4 balances connections, L7 reads requests.', { note: ['layers'], k: 'Each extra prefix bit halves the subnet.' });
  }, { nt: 'NETWORKING' });

  F(D, 'ln-troubleshoot-net', 'The network troubleshooting ladder', 'Climb one rung at a time.', ['y|person|You|sky', 'n|cloud|DNS|gold', 'f|lock|Firewall / NSG|lilac', 's|server|host:443|sage'], [
    ['1 · Name resolves?', '<code>nslookup api.example.com</code> should give an address.', ['y>n|name?|sky', 'n>y|10.1.2.4|gold'], ['n|ok|sage'], ['DNS first']],
    ['2 · Reachable?', '<code>ping</code> or <code>traceroute</code>. Many clouds block ICMP, so silence is not proof.', ['y>s|ping|sky'], [], ['path']],
    ['3 · Port open?', '<code>nc -zv host 443</code> tests the TCP port.', ['y>s|nc -zv 443|sky'], [], ['transport']],
    ['Refused', 'The host answered, but nothing is listening on that port.', ['s>y|refused|terra'], ['s|no listener|terra'], ['check the service']],
    ['Timed out', 'Packets vanish: blocked by a firewall or NSG, or no route.', ['y>f|SYN|sky'], ['f|dropped|terra'], ['check rules and routes']],
    ['4 · TLS and HTTP', '<code>curl -v</code> shows the certificate, status and headers.', ['y>s|curl -v|sky', 's>y|200|sage'], ['s|healthy|sage'], ['application'], 'Refused = nothing listening. Timeout = blocked or unroutable.']
  ], 'LADDER');

  F(D, 'ops-config-env', 'Build once, deploy everywhere', 'Same artifact, different configuration.', ['b|box|Artifact v42|gold', 'd|server|Dev|sky', 't|server|Test|lilac', 'p|server|Production|sage', 'k|lock|Key Vault|white'], [
    ['Build one artifact', 'Compile and test once; give it a version.', [], ['b|v42|gold'], ['immutable']],
    ['Config from the environment', 'Dev reads its own connection string from environment variables.', ['b>d|v42|gold'], ['d|db=dev|info'], ['12-factor']],
    ['Promote the same build', 'Test runs exactly the same files with test settings.', ['b>t|v42|gold'], ['t|db=test|info'], ['no rebuild']],
    ['Secrets from a vault', 'Production pulls secrets from Key Vault at run time.', ['b>p|v42|gold', 'k>p|secret|terra'], ['p|db=prod|sage'], ['nothing in Git']],
    ['Layering in .NET', '<code>appsettings.json</code> &lt; <code>appsettings.{Env}.json</code> &lt; environment variables &lt; Key Vault.', [], ['p|last wins|info'], ['override order']],
    ['Disposable processes', 'Stateless, quick to start and stop, logs written to the output stream; keep dev close to prod.', ['p>p|replace instance|sage'], [], ['dev/prod parity'], 'If only configuration differs, what you tested is what you ship.']
  ], 'TWELVE FACTOR');

  H.arr(D, 'ops-perf', 'Why percentiles, not averages', 'Ten request times in milliseconds, slowest first.', [900, 250, 60, 40, 35, 33, 30, 28, 25, 20], function (c, s) {
    s('Measure first', 'Ten requests, sorted from slowest to fastest.', { note: ['10 samples'] });
    s('The average: 142 ms', 'Two slow requests drag it far above what most users see.', { alt: [0, 1], note: ['avg ≈ 142 ms'] });
    s('p50 (median): 33 ms', 'Half of the requests are this fast or faster: the typical user.', { found: [5], note: ['p50 = 33'] });
    s('p90: 250 ms', '90% are at or under this. One in ten waits longer.', { hi: [1], note: ['p90 = 250'] });
    s('p99: 900 ms', 'The tail, which dashboards track with p95 and p99. A page making many calls is likely to hit it.', { hi: [0], note: ['p99 = 900'] });
    s('Fix the slow part', 'Find the slow query, add the index, cache hot reads, pool connections, queue heavy work.', { done: [2, 3, 4, 5, 6, 7, 8, 9], alt: [0, 1], note: ['attack the tail'] });
    s('Scale and prove it', 'Keep services stateless so you can add instances, and load test (k6, JMeter, Azure Load Testing) before launches.', { done: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], note: ['load test'], k: 'Averages hide the users who suffer.' });
  }, { nt: 'LATENCY', legend: [['looking at', 'terra'], ['typical', 'gold'], ['tail', 'lilac']] });

  M(D, 'ops-cost-compliance', 'Backups, cost and compliance', 'The routine that keeps you out of trouble.', 'cycle', [
    ['db:Back up', 'Back up', 'Schedule it and define how long to keep it.'],
    ['server:Restore', 'Test the restore', 'Only a restore proves a backup works.', 'verify'],
    ['box:Tag', 'Tag and budget', 'Know who owns each resource and alert on spend.', 'see cost'],
    ['chip:Right-size', 'Right-size and reserve', 'Shrink idle resources; reserve steady ones.', 'save'],
    ['lock:Audit', 'Audit and change records', 'Keep audit logs; changes go through pull requests and approvals.', 'prove'],
    ['person:Runbooks', 'Runbooks', 'Written steps for common operations, so anyone on call can act.', 'repeat'],
    ['cube:Comply', 'Compliance basics', 'Know what GDPR asks of personal data and what SOC 2 controls cover.', 'rules']
  ], 'A backup, a budget and an audit trail: check each regularly.', 'OPERATIONS');
})();
