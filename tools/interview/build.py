"""Builds apps/interview.html.

Sources: questions.py (behavioural and HR), problems.js (machine coding, needs node),
and the already built apps: CS CORE, OOPS and DEVOPS interview questions for the technical
round, and SYSTEM DESIGN problems for the design round. Rebuild those apps first if they changed.
"""
import json, os, re, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
APPS = os.path.join(HERE, '..', '..', 'apps')


def read(path):
    with open(path, encoding='utf8') as f:
        return f.read()


def app_data(name):
    html = read(os.path.join(APPS, name + '.html'))
    m = re.search(r'<script id="ATDATA" type="application/json">(.*?)</script>', html, re.S)
    assert m, name + ': data block not found'
    return json.loads(m.group(1))


def design_problems():
    html = read(os.path.join(APPS, 'sdlab.html'))
    start = html.index('window.DATA=') + len('window.DATA=')
    data, _ = json.JSONDecoder().raw_decode(html[start:])
    keep = ['id', 'title', 'difficulty', 'category', 'statement', 'functional', 'nonFunctional', 'clarifying', 'scale', 'constraints', 'hints', 'rubricSDE1', 'rubricSDE2']
    out = []
    for p in data['problems']:
        q = {k: p.get(k) or ([] if k not in ('statement', 'title') else '') for k in keep}
        sol = p.get('solution') or {}
        q['solution'] = {k: sol.get(k, '') for k in ['overview', 'components', 'dataModel', 'apis', 'scaling', 'tradeoffs', 'failures', 'diagram']}
        out.append(q)
    return out


def technical():
    out = []
    for app in ['cscore', 'oops', 'devops']:
        data = app_data(app)
        for sec in data['secs']:
            subject = 'OOP' if app == 'oops' else sec['n']
            for tid in sec['t']:
                topic = data['T'][tid]
                out += [dict(s=subject, t=topic['n'], q=q, a=a) for q, a in topic['iq'] if a.strip()]
    return out


def main():
    scope = {}
    exec(read(os.path.join(HERE, 'questions.py')), scope)
    behavioural = scope['SECTIONS']
    ids = [q['id'] for s in behavioural for q in s['q']]
    assert len(ids) == len(set(ids)), 'duplicate question id'
    problems = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(require(process.argv[1])))', os.path.join(HERE, 'problems.js')]).decode('utf8'))
    data = dict(beh=behavioural, code=problems, design=design_problems(), tech=technical())
    blob = json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    runner = read(os.path.join(HERE, 'runner.js'))
    assert '</script' not in runner.lower()
    html = read(os.path.join(HERE, 'template.html')).replace('/*RUNNER*/', runner).replace('/*DATA*/', blob)
    with open(os.path.join(APPS, 'interview.html'), 'w', encoding='utf8') as f:
        f.write(html)
    print('behavioural', len(ids), 'machine coding', len(problems), 'design', len(data['design']), 'technical', len(data['tech']), 'KB', len(html) // 1024)


if __name__ == '__main__':
    main()
