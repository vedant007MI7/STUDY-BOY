/* DEVOPS: SQL Server and SSMS */
(function () {
  var V = window.ARCVIZ; if (!V || !V.h) return;
  var H = V.h, D = 'devops', F = H.flow, M = H.map, T = H.tbl;
  function cells(r, c0, c1) { var o = []; for (var i = c0; i <= c1; i++) o.push([r, i]); return o; }
  function col(c, r0, r1) { var o = []; for (var i = r0; i <= r1; i++) o.push([i, c]); return o; }

  H.graph(D, 'sql-ssms', 'SSMS and SQL Server, piece by piece', 'Client, instance, databases, files.', { s: [-3.3, -.2], n: [-1.1, -.2], a: [1.1, -1.4], b: [1.1, 1.1], md: [3.3, -2], lg: [3.3, -.6], ag: [-1.1, 1.9] }, [['s', 'n'], ['n', 'a'], ['n', 'b'], ['a', 'md'], ['a', 'lg'], ['n', 'ag']], function (q) {
    var two = [['s', 'n'], ['n', 'a'], ['n', 'b']], files = two.concat([['a', 'md'], ['a', 'lg']]);
    q('SSMS is the client', 'A GUI for SQL Server and Azure SQL: query editor and Object Explorer.', { edges: [['s', 'n']], hide: ['a', 'b', 'md', 'lg', 'ag'], cur: 's', note: ['connect'] });
    q('An instance hosts databases', 'One running SQL Server service, many databases.', { edges: two, hide: ['md', 'lg', 'ag'], cur: 'n', note: ['server → DBs'] });
    q('Files on disk', 'Each database has data files (<code>.mdf</code>, <code>.ndf</code>) and a transaction log (<code>.ldf</code>).', { edges: files, hide: ['ag'], cur: ['md', 'lg'], note: ['data + log'] });
    q('SQL Server Agent', 'Runs scheduled jobs: backups, index maintenance, alerts.', { edges: files.concat([['n', 'ag']]), cur: 'ag', note: ['jobs'] });
    q('Tools you use in SSMS', 'Execution plans, Activity Monitor and Query Store for tuning.', { edges: files.concat([['n', 'ag']]), vis: ['s'], cur: 'a', note: ['tune and monitor'] });
    q('The wider family', 'SSIS does ETL, SSRS reports, SSAS analytics. For a lighter cross-platform tool use VS Code with the MSSQL extension (Azure Data Studio was retired in 2026).', { edges: files.concat([['n', 'ag']]), vis: ['s', 'n', 'a', 'b', 'md', 'lg', 'ag'], note: ['SSIS, SSRS, SSAS'], k: 'The log is written before the data: it makes commits durable.' });
  }, { dir: true, text: { s: 'SSMS', n: 'Inst', a: 'DB 1', b: 'DB 2', md: '.mdf', lg: '.ldf', ag: 'Agent' }, nt: 'SQL SERVER' });

  T(D, 'sql-datatypes', 'Pick the right type', 'What to avoid and what to use.', 7, 3, function (t) {
    t.row(0, ['data', 'avoid', 'use']);
    t.step('Smallest correct type', 'It saves space and memory, and prevents bad values.', { note: ['right type first'] });
    [['money', 'FLOAT', 'DECIMAL', 'FLOAT is approximate (0.1 + 0.2 is not exactly 0.3). Use <code>DECIMAL(p,s)</code>.'], ['names', 'VARCHAR', 'NVARCHAR', 'NVARCHAR stores Unicode, at 2 bytes per character.'], ['date-time', 'DATETIME', 'DATETIME2', 'DATETIME2 has more precision and a wider range.'], ['with zone', 'DATETIME2', 'DT OFFSET', '<code>DATETIMEOFFSET</code> keeps the offset from UTC.'], ['flag', 'INT', 'BIT', 'BIT holds 0, 1 or NULL.'], ['GUID key', 'NEWID()', 'NEWSEQ…', 'Random GUIDs fragment a clustered index; <code>NEWSEQUENTIALID()</code> as a default grows in order. Or use IDENTITY or a SEQUENCE.']].forEach(function (x, i) {
      t.row(i + 1, x.slice(0, 3)); t.step(x[0] + ': ' + x[2], x[3], { cur: [[i + 1, 2]], alt: [[i + 1, 1]], used: [[i + 1, 0]], k: i === 5 ? 'INT or BIGINT keys, DECIMAL money, NVARCHAR text, DATETIME2 time.' : undefined });
    });
  }, { nt: 'DATA TYPES' });

  F(D, 'sql-keys-constraints', 'Constraints reject bad rows', 'The database is the last line of defence.', ['a|laptop|App|sky', 'o|db|Orders|gold', 'c|db|Customers|sage'], [
    ['Define the rules', '<code>PRIMARY KEY</code> (a unique clustered index by default), <code>FOREIGN KEY</code>, <code>UNIQUE</code>, <code>CHECK</code>, <code>DEFAULT</code>, <code>NOT NULL</code>.', [], ['o|PK, FK, CHECK|info'], ['declared once']],
    ['A good row', 'Order 1 for customer 7 is accepted; DEFAULT fills the status.', ['a>o|insert #1|sky'], ['o|status=new|sage'], ['default applied']],
    ['Duplicate primary key', 'A second order with id 1 is refused.', ['a>o|insert #1|terra'], ['o|PK violation|terra'], ['unique, not null']],
    ['Unknown customer', 'Customer 99 does not exist, so the foreign key fails.', ['a>o|cust 99|terra', 'o>c|exists?|gold'], ['c|no 99|terra'], ['referential integrity']],
    ['CHECK and NOT NULL', 'A negative quantity or a missing date is refused.', ['a>o|qty −2|terra'], ['o|CHECK fails|terra'], ['domain rules']],
    ['Deleting a parent', '<code>ON DELETE CASCADE</code> removes the orders too; <code>SET NULL</code> keeps them; the default refuses.', ['a>c|delete 7|terra', 'c>o|cascade?|gold'], [], ['choose on purpose'], 'Even a buggy app cannot store data that breaks a constraint.']
  ], 'CONSTRAINTS');

  T(D, 'sql-normalization', 'Normalise a messy order table', '1NF, then 2NF, then 3NF.', 8, 6, function (t) {
    t.row(0, ['order', 'prod', 'pname', 'qty', 'cust', 'city']); t.row(1, [1, 'P1,P2', 'Pen,Ink', '2,1', 'Asha', 'Pune']); t.row(2, [2, 'P1', 'Pen', 5, 'Asha', 'Pune']);
    t.step('Not even 1NF', 'Order 1 packs a list into one cell.', { alt: cells(1, 1, 3), note: ['values not atomic'] });
    t.row(1, [1, 'P1', 'Pen', 2, 'Asha', 'Pune']); t.row(2, [1, 'P2', 'Ink', 1, 'Asha', 'Pune']); t.row(3, [2, 'P1', 'Pen', 5, 'Asha', 'Pune']);
    t.step('1NF: atomic values', 'One product per row. The key is now (order, prod).', { cur: cells(1, 0, 3).concat(cells(2, 0, 3)), note: ['key: order + prod'] });
    t.step('Partial dependency', '<code>pname</code> depends only on <code>prod</code>, part of the key, so "Pen" is repeated.', { alt: [[1, 2], [3, 2]], cur: [[1, 1], [3, 1]], note: ['breaks 2NF'] });
    t.set(0, 2, '→ Prod'); [1, 2, 3].forEach(function (r) { t.set(r, 2, ''); });
    t.row(4, ['prod', 'pname']); t.row(5, ['P1', 'Pen']); t.row(6, ['P2', 'Ink']);
    t.step('2NF: move it out', 'A <b>Product</b> table holds each name once.', { used: cells(4, 0, 1).concat(cells(5, 0, 1), cells(6, 0, 1)), note: ['Product(prod, pname)'] });
    t.step('Transitive dependency', '<code>city</code> depends on <code>cust</code>, not on the order.', { alt: col(5, 1, 3), cur: col(4, 1, 3), note: ['breaks 3NF'] });
    t.set(0, 5, '→ Cust'); [1, 2, 3].forEach(function (r) { t.set(r, 5, ''); });
    t.row(4, ['cust', 'city'], 3); t.row(5, ['Asha', 'Pune'], 3);
    t.step('3NF: a Customer table', 'Non-key columns now depend on the key, the whole key and nothing but the key.', { used: cells(4, 3, 4).concat(cells(5, 3, 4)), note: ['Customer(cust, city)'] });
    t.step('Why it matters', 'A move to another city is one update, not many. <b>Denormalise</b> on purpose for reports and caches.', { note: ['no update anomalies'], k: 'Normalise for correctness; denormalise for read speed.' });
  }, { nt: 'NORMAL FORMS' });

  T(D, 'sql-joins', 'Joins, with the rows they return', 'Customers 1–3; orders point to customers 1 and 4.', 9, 8, function (t) {
    t.row(0, ['cid', 'name']); t.row(1, [1, 'Asha']); t.row(2, [2, 'Ben']); t.row(3, [3, 'Cara']);
    t.row(0, ['oid', 'cid'], 3); t.row(1, ['o10', 1], 3); t.row(2, ['o11', 1], 3); t.row(3, ['o12', 4], 3);
    t.step('Two tables', 'Asha has two orders, Ben and Cara none, and o12 points to a missing customer.', { note: ['Customers, Orders'] });
    function res(rows) { for (var i = 1; i <= 8; i++) { t.set(i, 6, ''); t.set(i, 7, ''); } t.row(0, ['name', 'oid'], 6); rows.forEach(function (r, i) { t.row(i + 1, r, 6); }); }
    function out(n) { var o = []; for (var i = 1; i <= n; i++) o.push([i, 6], [i, 7]); return o; }
    res([['Asha', 'o10'], ['Asha', 'o11']]); t.step('INNER JOIN', 'Only the matches.', { cur: out(2), note: ['2 rows'] });
    res([['Asha', 'o10'], ['Asha', 'o11'], ['Ben', 'NULL'], ['Cara', 'NULL']]); t.step('LEFT JOIN', 'Every customer; no order gives NULL. <code>WHERE oid IS NULL</code> finds those without.', { cur: out(4), note: ['4 rows'] });
    res([['Asha', 'o10'], ['Asha', 'o11'], ['Ben', 'NULL'], ['Cara', 'NULL'], ['NULL', 'o12']]); t.step('FULL OUTER JOIN', 'All rows from both sides.', { cur: out(5), note: ['5 rows'] });
    t.step('CROSS JOIN', 'Every pair: 3 × 3 = <b>9</b> rows. A missing join condition does this by accident.', { alt: cells(1, 0, 1).concat(cells(2, 0, 1), cells(3, 0, 1), cells(1, 3, 4), cells(2, 3, 4), cells(3, 3, 4)), note: ['9 rows'] });
    t.step('Self join and APPLY', 'A table can join itself (employee → manager). <code>CROSS/OUTER APPLY</code> runs a subquery or function for each row.', { note: ['top 3 per customer'] });
    t.step('Set operators', '<code>UNION</code> removes duplicates, <code>UNION ALL</code> keeps them and is faster; <code>INTERSECT</code> and <code>EXCEPT</code> compare two result sets.', { note: ['UNION ALL is faster'], k: 'Ask which unmatched rows you need to keep.' });
  }, { nt: 'JOINS' });

  T(D, 'sql-window-cte', 'Window functions keep every row', 'PARTITION BY dept ORDER BY sal DESC.', 6, 7, function (t) {
    var R = [['IT', 'Ann', 90], ['IT', 'Bob', 90], ['IT', 'Cal', 70], ['HR', 'Dee', 60], ['HR', 'Eve', 50]];
    t.row(0, ['dept', 'name', 'sal']); R.forEach(function (r, i) { t.row(i + 1, r); });
    t.step('Rows to rank', 'Unlike GROUP BY, a window function adds a column and keeps all the rows.', { note: ['2 partitions'] });
    function fill(c, head, v) { t.set(0, c, head); v.forEach(function (x, i) { t.set(i + 1, c, x); }); }
    fill(3, 'rn', [1, 2, 3, 1, 2]); t.step('ROW_NUMBER', 'A unique number in each partition; ties are broken arbitrarily.', { cur: col(3, 1, 5), note: ['1 2 3 | 1 2'] });
    fill(4, 'rank', [1, 1, 3, 1, 2]); t.step('RANK', 'Ties share a rank and the next one is skipped: 1, 1, 3.', { cur: col(4, 1, 5), note: ['gaps after ties'] });
    fill(5, 'dense', [1, 1, 2, 1, 2]); t.step('DENSE_RANK', 'No gaps: 1, 1, 2. Use it for the "nth highest".', { cur: col(5, 1, 5), note: ['no gaps'] });
    fill(6, 'sum', [180, 180, 250, 60, 110]); t.step('SUM() OVER: a running total', 'By default tied rows share a total (RANGE frame). Add <code>ROWS UNBOUNDED PRECEDING</code> for 90, 180, 250.', { cur: col(6, 1, 5), alt: [[1, 6], [2, 6]], note: ['mind the frame'] });
    t.step('CTE: filter on the result', 'Window values cannot be used in WHERE, so name the query with <code>WITH</code> and keep <code>rn = 1</code> for the top earner per department.', { used: cells(1, 0, 2).concat(cells(4, 0, 2)), note: ['top 1 per group'] });
    t.step('LAG, LEAD and recursion', '<code>LAG</code> and <code>LEAD</code> read the previous and next row. A recursive CTE walks a hierarchy such as employee → manager.', { note: ['recursive WITH'], k: 'Window functions compare rows without collapsing them.' });
  }, { nt: 'WINDOW' });

  F(D, 'sql-transactions', 'A transfer that must not half happen', 'Move 100 from account A to B.', ['a|server|App|sky', 'd|db|Accounts|gold', 'l|db|Transaction log|lilac', 'o|person|Other session|white'], [
    ['BEGIN TRAN', 'Set <code>XACT_ABORT ON</code> and wrap the work in <code>TRY…CATCH</code>.', ['a>d|BEGIN TRAN|sky'], ['d|A=500 B=200|info'], ['unit of work']],
    ['Debit A', 'The change is written to the log first.', ['a>d|A − 100|sky', 'd>l|log record|lilac'], ['d|A=400|terra'], ['write-ahead log']],
    ['Another session looks', 'It cannot see the uncommitted 400: it waits, or reads the old version when row versioning is on.', ['o>d|read A|gold'], ['o|waits / 500|info'], ['Isolation']],
    ['Error before the credit', 'ROLLBACK undoes the debit.', ['a>d|ROLLBACK|terra'], ['d|A=500 B=200|sage'], ['Atomicity']],
    ['Success path', 'Debit, credit, then COMMIT. The total is still 700.', ['a>d|A−100, B+100|sky', 'a>d|COMMIT|sage'], ['d|A=400 B=300|sage'], ['Consistency']],
    ['Crash after commit', 'On restart the log replays committed work.', ['l>d|redo|lilac'], ['d|still 400/300|sage'], ['Durability']],
    ['Keep it short', 'Long transactions hold locks and block others. Never wait for a user inside one.', [], ['d|locks released|sage'], ['ACID'], 'All or nothing, and once committed it stays.']
  ], 'ACID');

  F(D, 'sql-procs-views', 'Procedures, functions, views, triggers', 'What each one is for.', ['a|server|App|sky', 'p|box|SQL objects|gold', 't|db|Tables|sage'], [
    ['Stored procedure', 'The app sends a name and parameters. The plan is cached, and users need only EXECUTE, not table access.', ['a>p|EXEC GetOrders 7|sky', 'p>t|query|gold', 't>a|result set|sage'], [], ['security boundary']],
    ['View', 'A saved SELECT that hides joins and columns. An <b>indexed view</b> stores its result.', ['a>p|SELECT * FROM v|sky', 'p>t|expands|gold'], [], ['simplify']],
    ['Inline table function', 'Behaves like a parameterised view and optimises well.', ['a>p|FROM fn(7)|sky'], ['p|fast|sage'], ['inline TVF']],
    ['Scalar function', 'Called once per row it can be slow and can block parallelism (newer versions can inline some).', ['p>t|per row…|terra'], ['p|slow|terra'], ['be careful']],
    ['Trigger', 'Runs on INSERT, UPDATE or DELETE, using the <code>inserted</code> and <code>deleted</code> tables. Hidden logic.', ['a>t|UPDATE|sky', 't>p|fires|terra'], ['p|audit row|info'], ['use sparingly']],
    ['Dynamic SQL', 'Use <code>sp_executesql</code> with parameters. Never concatenate user input.', ['a>p|@id param|sage'], ['p|safe|sage'], ['no injection'], 'Keep logic visible; parameterise everything.']
  ], 'SQL OBJECTS');

  T(D, 'sql-temp', 'Temp table, table variable or CTE?', 'Three ways to hold an intermediate result.', 6, 4, function (t) {
    t.row(0, ['aspect', '#temp', '@var', 'CTE']);
    t.step('The same need', 'A step in a larger query needs a named set of rows.', { note: ['3 options'] });
    [['stored', 'tempdb', 'tempdb', 'no', 'Where it lives', 'Temp tables and table variables use tempdb. A CTE is just a name for a subquery.'], ['stats', 'yes', 'no', 'n/a', 'Statistics', 'Only temp tables get column statistics, so the optimiser guesses better with them.'], ['index', 'any', 'inline', 'no', 'Indexes', 'Create any index on a temp table; a table variable only declares them inline.'], ['reuse', 'yes', 'yes', 're-runs', 'Referencing it twice', 'A CTE is not materialised: using it twice can run it twice.'], ['best for', 'large', 'small', 'clarity', 'Which to choose', 'Large intermediate results: temp table with an index. Small sets: table variable. Readability or recursion: CTE.']].forEach(function (x, i) {
      t.row(i + 1, x.slice(0, 4)); t.step(x[4], x[5], { cur: cells(i + 1, 1, 3), used: [[i + 1, 0]], k: i === 4 ? 'Big: #temp. Small: @table. Readable: CTE.' : undefined });
    });
  }, { nt: 'INTERMEDIATE' });

  T(D, 'sql-paging-json', 'Paging, aggregating and pivoting', 'Six sales rows: customer, month, amount.', 7, 7, function (t) {
    var R = [['A', 'Jan', 10], ['A', 'Feb', 20], ['B', 'Jan', 5], ['B', 'Feb', 15], ['C', 'Jan', 30], ['C', 'Feb', 25]];
    t.row(0, ['cust', 'mon', 'amt']); R.forEach(function (r, i) { t.row(i + 1, r); });
    t.step('The rows', 'Ordered by customer and month.', { note: ['6 rows'] });
    t.step('OFFSET … FETCH', '<code>OFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY</code> returns page 2.', { cur: cells(3, 0, 2).concat(cells(4, 0, 2)), note: ['page 2'] });
    t.step('Keyset for deep pages', 'Seek past the last row seen instead of skipping thousands.', { cur: cells(5, 0, 2).concat(cells(6, 0, 2)), used: cells(4, 0, 2), note: ['after (B, Feb)'] });
    t.row(0, ['cust', 'list'], 4); t.row(1, ['A', '10,20'], 4); t.row(2, ['B', '5,15'], 4); t.row(3, ['C', '30,25'], 4);
    t.step('STRING_AGG', 'Joins the values of each group into one string.', { cur: col(5, 1, 3), note: ['one row per cust'] });
    t.row(0, ['cust', 'Jan', 'Feb'], 4); t.row(1, ['A', 10, 20], 4); t.row(2, ['B', 5, 15], 4); t.row(3, ['C', 30, 25], 4);
    t.step('PIVOT', 'Turns month values into columns.', { cur: cells(1, 5, 6).concat(cells(2, 5, 6), cells(3, 5, 6)), note: ['rows → columns'] });
    t.step('JSON', '<code>FOR JSON PATH</code> returns rows as JSON; <code>JSON_VALUE</code> and <code>OPENJSON</code> read it back.', { note: ['JSON in and out'] });
    t.step('MERGE, with care', 'MERGE upserts in one statement but has known pitfalls; many teams write an UPDATE then an INSERT inside a transaction.', { note: ['explicit upsert'], k: 'Page by a key, not by skipping.' });
  }, { nt: 'T-SQL' });

  F(D, 'sql-security', 'Who can see what', 'Login, user, role, then layers of protection.', ['a|server|App|sky', 'e|lock|Entra ID|gold', 's|server|SQL Server|sage', 'd|db|Database|lilac'], [
    ['Authenticate without passwords', 'In Azure the app’s <b>managed identity</b> gets a token from Entra ID.', ['a>e|who am I?|sky', 'e>a|token|gold'], [], ['no secret to leak']],
    ['Login to user', 'A server <b>login</b> maps to a database <b>user</b> (or a contained user directly in the database).', ['a>s|connect (TLS)|sky', 's>d|user|sage'], ['s|encrypted in transit|sage'], ['TLS']],
    ['Roles and least privilege', 'Grant permissions to roles, add users to roles, and give only what is needed.', [], ['d|role: reader|info'], ['never db_owner']],
    ['Row-Level Security', 'A predicate filters rows: each tenant sees only its own.', ['d>a|my rows only|sage'], ['d|filter by tenant|gold'], ['RLS']],
    ['Data masking', 'Shows <code>XXXX-1234</code> to those without permission. It hides, it does not encrypt.', ['d>a|masked|gold'], [], ['not a security boundary']],
    ['Encrypt', '<b>TDE</b> protects files and backups at rest. <b>Always Encrypted</b> keeps columns encrypted from the server itself.', [], ['d|TDE on|sage'], ['at rest, client side']],
    ['Audit', 'Record who did what, and review it.', ['s>e|audit trail|lilac'], ['s|audited|info'], ['detect misuse'], 'Least privilege first; encryption and auditing on top.']
  ], 'SQL SECURITY');

  M(D, 'sql-perf-ops', 'A performance health routine', 'Measure, find, fix, repeat.', 'cycle', [
    ['disc:Waits', 'Start with wait stats', '<code>sys.dm_os_wait_stats</code> shows what the server waits on: disk, locks, CPU.'],
    ['person:Blocking', 'Who is blocking whom', '<code>sys.dm_exec_requests</code> shows running requests and blocking sessions.', 'live'],
    ['chip:Stats', 'Keep statistics fresh', 'Auto-update plus maintenance: stale statistics give bad plans.', 'plans'],
    ['box:Indexes', 'Fragmentation and missing indexes', 'Reorganise or rebuild by threshold; treat missing-index DMVs as hints, not orders.', 'indexes'],
    ['db:tempdb', 'Watch tempdb', 'Contention here slows everything that sorts or spools.', 'temp'],
    ['server:Query Store', 'Keep history', 'Query Store and Extended Events show which plan regressed. Ola Hallengren’s scripts are a common maintenance solution.', 'history']
  ], 'Diagnose with waits before adding indexes or hardware.', 'ROUTINE');

  M(D, 'sql-azure', 'Azure SQL: how much do you manage?', 'From full control to fully managed.', 'stack', [
    ['server:SQL on VM', 'SQL Server on an Azure VM (IaaS)', 'Full control of OS and SQL; you patch and back up (with help).'],
    ['box:Managed Instance', 'Managed Instance', 'Near-full SQL Server compatibility, including Agent and cross-database queries: good for lift and shift.'],
    ['cloud:SQL Database', 'Azure SQL Database (PaaS)', 'A managed single database or an elastic pool sharing resources.'],
    ['chip:DTU or vCore', 'Buying models', 'DTU bundles compute; vCore chooses it. <b>Serverless</b> scales and can pause when idle.'],
    ['db:Hyperscale', 'Hyperscale', 'Very large databases with fast backup and read scale-out.']
  ], 'Pick the most managed option that still supports your features.', 'AZURE SQL');

  T(D, 'sql-design-qs', 'Classic query: gaps and islands', 'Find runs of consecutive login days.', 6, 6, function (t) {
    var days = [1, 2, 3, 5, 6];
    t.row(0, ['day']); days.forEach(function (d, i) { t.set(i + 1, 0, d); });
    t.step('The data', 'A user logged in on days 1, 2, 3, 5 and 6.', { note: ['2 streaks'] });
    t.set(0, 1, 'rn'); days.forEach(function (d, i) { t.set(i + 1, 1, i + 1); });
    t.step('ROW_NUMBER', 'Number the rows in day order.', { cur: col(1, 1, 5) });
    t.set(0, 2, 'day−rn'); days.forEach(function (d, i) { t.set(i + 1, 2, d - (i + 1)); });
    t.step('Subtract', 'Consecutive days grow together with the row number, so the difference stays <b>constant</b>.', { cur: col(2, 1, 5), note: ['0 0 0 1 1'] });
    t.row(0, ['start', 'end', 'len'], 3); t.row(1, [1, 3, 3], 3);
    t.step('GROUP BY the difference', 'Group 0 is one island: MIN, MAX and COUNT.', { cur: cells(1, 3, 5), used: col(2, 1, 3), note: ['days 1–3'] });
    t.row(2, [5, 6, 2], 3); t.step('The second island', 'Group 1: days 5 to 6.', { cur: cells(2, 3, 5), used: col(2, 4, 5), note: ['days 5–6'] });
    t.step('Same toolbox, other questions', 'Top N per group: ROW_NUMBER. Nth highest: DENSE_RANK. Delete duplicates: CTE with <code>rn &gt; 1</code>.', { note: ['window functions'] });
    t.step('And the rest', 'Running total: SUM OVER. Hierarchy: recursive CTE. "No matching row": NOT EXISTS. Rows to columns: PIVOT.', { note: ['learn these 8'], k: 'Most interview queries are one of about eight patterns.' });
  }, { nt: 'QUERY' });
})();
