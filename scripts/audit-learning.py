"""Inventory learning evidence after import-from-scratch and assess-from-scratch."""
import csv
import io
import json
import sys
from collections import Counter
from pathlib import Path


def read(path):
    return json.loads(Path(path).read_text())


def data(name):
    return read(f'src/data/{name}.json')


def valid(q, key):
    opts = q.get('options', [])
    return (bool(q.get('question', '').strip()) and 2 <= len(opts) <= 20
            and all(isinstance(o, str) and o.strip() for o in opts)
            and type(q.get(key)) is int and 0 <= q[key] < len(opts)
            and (isinstance(q.get('explanation'), str) if key == 'correct' else bool(q['explanation'].strip())))


source = Path('public/from-scratch-source') / data('fromScratchCatalog')['commit']
inventory = {r['id']: r for r in read(source / 'coverage-assessment.json')['rows']}
cases = data('lessonCases')
links = data('studyLinks')
patterns = data('algorithmPatterns')
cards = {t: c for c in data('indianIntuitionLessons') for t in c['targets']}
agents = {'agentic:' + a['id']: a for a in data('agenticCodingLessons')}
rows = []
questions = Counter()
source_count = 0
notes = data('quizReasons')
academy_only = set(data('academyQuizOnly'))
for path in sorted(Path('content/topics').glob('*/lesson.json')):
    a = read(path)
    k = path.parent.name
    uid = f"stage-{a['topic']['stage']}:{k}"
    assert a['topic']['id'] == k and a['useCase']['scenario']
    assert all(a['explanation'].get(field) for field in ['plainLanguage','limitations','mathMadeSimple']), k
    assert a['architecture']['dataFlow'] and a['visual']['animation']['stages']
    assert a['workedExample']['expectedOutput'] and a['workedExample']['steps']
    assert all(Path(x['path']).exists() and Path(x['testsPath']).exists() for x in a['implementations']), k
    quiz = a['practice']['scenarioQuiz']
    assert quiz and all(valid(q,'correctIndex') for q in quiz)
    questions.update(q['question'] for q in quiz)
    exercise = a['practice']['guidedExercise']['solutionCode']
    note = 'project pointer' if all(l.strip().startswith('#') for l in exercise.splitlines() if l.strip()) else 'project excerpt'
    rows.append([uid,a['topic']['title'],'worked example + math','animation',len(quiz),note,'see project',k,'direct'])

for uid, k in links.items():
    if uid.startswith('fs:'):
        sid = uid[3:]
        meta = inventory[sid]
        assert meta['documents'] and (source / sid / 'lesson.txt').read_text().strip()
        raw = read(source / sid / 'quiz.txt') if meta['quiz'] else []
        quiz = raw if isinstance(raw, list) else raw['questions']
        assert not meta['quiz'] or (1 <= len(quiz) <= 100 and all(valid(q,'correct') for q in quiz)), uid
        source_count += len(quiz)
        gaps = sum(not q['explanation'].strip() for q in quiz)
        reasons = [v for key,v in notes.items() if key.startswith(sid+':')]
        assert len(reasons) == gaps and (sid in academy_only) == (not quiz)
        review = sum(bool(v.get('review')) for v in reasons)
        evidence = 'Text + 4 Academy questions'
        if gaps:
            evidence += f' + {gaps} Academy notes'
        if review:
            evidence += f' ({review} ungraded)'
        rows.append([uid,meta['title'],evidence,'decision + phase lab',len(quiz),meta['codeFiles'],meta['testFiles'],k,'prerequisite'])
    else:
        a = agents[uid]
        assert a['why'] and a['example'] and a['steps'] and a['evidence'] and a['failure']
        assert len(data('agenticCodingVisuals')[int(a['id'])-1]) == 3
        rows.append([uid,a['title'],'task + evidence','3 steps','','example','see project',k,'prerequisite'])

assert {r[0] for r in rows if r[0].startswith('fs:')} == {'fs:'+s for s in inventory}
assert set(cases) == set(cards) == {r[0] for r in rows if r[7] not in ('mcp-transports','mcp-observability')}
for r in rows:
    uid = r[0]
    assert r[7] in patterns and len(patterns[r[7]]['examples']) == 2
    if uid in cases:
        assert all(cards[uid][field] for field in ['scenario','mapping','steps','useCase','practice','limits'])
        assert cases[uid]['why'] and cases[uid]['correct'] != cases[uid]['alternative']
    r.append('yes' if uid in cases else 'canonical only')
for i, d in enumerate(data('architectures')['designs'], 1):
    assert all(d[key] for key in ['when','impact','recovery','verify','metric','followUp','defense','tradeoff'])
    assert 0 <= d['faultIndex'] < len(d['nodes'])
    rows.append([f'design-{i:02}',d['title'],'fault + recovery','Mermaid','simulation','scenario','design-study','','','interview'])
out = io.StringIO()
writer = csv.writer(out, lineterminator='\n')
writer.writerow(['ID','Title','Evidence','Visual','Original questions','Code or file count','Tests or file count','Python pattern','Relationship','Academy case'])
writer.writerows(rows)
report = Path('docs/learning-evidence.csv')
if '--check' in sys.argv:
    assert report.read_text() == out.getvalue(), 'Refresh learning-evidence.csv with scripts/audit-learning.py'
else:
    report.write_text(out.getvalue())
print(len(rows),'rows,',sum(questions.values()),'canonical questions,',len(questions),'distinct,',source_count,'imported questions')
print(Counter(r[5] for r in rows if r[0].startswith('stage-')))
