"""Run repository-owned examples as isolated Python programs. CI only."""
import ast
import json
import subprocess
import sys
import tempfile
from pathlib import Path

data = Path('src/data')
patterns = json.loads((data / 'algorithmPatterns.json').read_text())
topics = {p.parent.name for p in Path('content/topics').glob('*/lesson.json')}
assert set(patterns) == topics | set(json.loads((data / 'studyTerms.json').read_text()))
checks = []
for name, lab in patterns.items():
    assert len(lab['examples']) == 2
    assert len({e['expected'] for e in lab['examples']}) == 2, name
    for e in lab['examples']:
        x, y = e['value'], e['expected']
        ast.literal_eval(x)
        ast.literal_eval(y)
        checks.append(f"""{lab['code']}
actual = solve({x})
if actual != {y}:
    print({name!r}, repr(actual), 'expected', repr({y}))
    failures += 1
""")
with tempfile.TemporaryDirectory() as work:
    subprocess.run([sys.executable, '-I', '-B', '-'], cwd=work, env={},
                   input='failures = 0\n' + '\n'.join(checks) + '\nassert failures == 0',
                   text=True, timeout=20, check=True)
print(f'{len(patterns)} patterns, {len(checks)} outputs matched')

# Independent checks for teaching examples where rounding or denominators matter.
from math import exp, tanh
from fractions import Fraction

def expected(key):
    return [ast.literal_eval(e['expected']) for e in patterns[key]['examples']]

def loss(weight, target):
    return 0.5 * (1 / (1 + exp(-weight * .8 - .1)) - target) ** 2

eps = 1e-5
for label, answer in zip([1, 0], expected('backprop')):
    approx = (loss(.4+eps, label)-loss(.4-eps, label))/(2*eps)
    assert abs(approx-answer) < 5e-7
assert expected('calculus') == [2*(w-3) for w in (1, 4)]
assert expected('naive-bayes') == [round(float(r),3) for r in (Fraction(224,236), Fraction(56,74))]
assert expected('rag-eval')[0] == (4/10, 4/5, 1/2)
assert expected('attention')[1] == [1/2, 2/2]
assert expected('sequence')[0][1] == round(tanh(tanh(1)/2), 3)
for key, text in [('sequence','h₂≈0.363'),('rag-eval','Recall@5 = 4/10 = 0.4')]:
    lesson = json.loads(Path(f'content/topics/{key}/lesson.json').read_text())
    assert text in lesson['workedExample']['expectedOutput']
print('Independent gradient, probability, retrieval, attention and recurrence checks passed')
