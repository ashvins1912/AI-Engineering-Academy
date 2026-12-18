"""Recalculate numerical practice keys from the givens, without running lesson code."""
import ast
import json
from math import exp, hypot, log, prod, sqrt
from pathlib import Path
from statistics import mean

cases = json.loads(Path('src/data/lessonCases.json').read_text())


def percent(x):
    return f'{x:.0%}'


def shape(*axes):
    return '×'.join(map(str, axes))


def slope(f, x):
    h = 1e-5
    return round((f(x+h) - f(x-h))/(2*h), 5)


def check(key, computed):
    entry = cases[key]
    if isinstance(computed, (int, float, list)):
        expected = ast.literal_eval(entry['correct'])
        assert computed == expected, (key, computed, expected)
    else:
        assert computed == entry['correct'], (key, computed, entry)
    assert entry['correct'] != entry['alternative']


source = {
    '00-13': [2,3]*2,
    '01-01': hypot(2*3,2*4), '01-02': shape(2,4), '01-03': (3*1+0*0)/1,
    '01-04': slope(lambda x:x**3,2), '01-05': slope(lambda x:(3*x)**2,1),
    '01-06': percent(.5**2), '01-07': percent(4/(4+6)), '01-08': 4-.25*2,
    '01-09': sum(p*log(p/p) for p in [.2,.8]), '01-11': max(5,1),
    '01-12': [3,prod([2,3])//3], '01-13': f'{max(1001,1000)} from both',
    '01-14': sum(map(abs,[3,4])), '01-17': (7+1)/2, '01-19': abs(3+4j),
    '01-20': f'{round(1/.02)} Hz', '01-21': len('ABC')-1,
    '02-02': (2*3+1-9)**2, '02-03': 1/(1+exp(0)),
    '02-09': percent(6/(6+4)), '02-17': percent(0/1),
    '03-01': int(-.1>=0), '03-02': 3*2+1, '03-03': sum([2,5]),
    '03-04': ' and '.join(str(max(0,x)) for x in [-4,2]), '03-05': mean([2**2,4**2]),
    '03-09': .01*50/100, '03-10': slope(lambda x:x+x,3), '03-12': slope(lambda x:x*x,4),
    '04-02': shape(*[5-3+1]*2), '04-06': 1/(1+1-1), '04-14': (32//8)**2,
    '04-15': f'About {round(1000/30)} ms', '04-23': slope(lambda t:2+3*t,.5),
    '05-02': log(12/12), '05-14': 1/1, '05-19': len(['ab','c']),
    '06-01': 16000*2, '06-09': 4*60/120, '06-11': f'{20*5} ms',
    '06-13': f'{50*8} bps', '06-17': percent((2+1)/10),
    '07-02': mean([2,10]), '07-03': 256/4, '07-09': 16+1, '07-10': 100/2,
    '07-11': 100*2, '07-15': 10-4+1, '08-07': f'1 to {(512//64)**2}',
    '08-13': .5*2+.5*8, '09-03': 2+1*3, '09-08': min(1.5,1+.2),
    '10-04': [2,4,6,8][1:], '10-11': f'{8_000_000*4//8//10**6} MB',
    '10-15': percent(3/5), '10-16': .8-.5*.6, '12-03': len(range(32)),
    '12-09': 10*2, '13-36': f'Try {next(x for x in [2,3] if x*x!=2*x)}',
    '15-13': 12-9, '16-09': f'{max(2,4,6)} seconds', '16-16': mean([90,100]),
    '17-08': f'{(600-200)//(5-1)} ms', '17-27': f'₹{600//4}',
    '19-03': f'{100+200+150} ms', '19-31': len(range(0,10-4+1,2)),
    '19-32': len([a+b for a,b in zip([1]*8,[2]*8,strict=True)]),
    '19-33': shape(2,4,3,3), '19-35': shape(10,500), '19-38': len(range(3)),
    '19-46': 8*4, '19-58': 8*8*3, '19-59': (49+1)**2, '19-60': 4*6,
    '19-61': shape(3,5), '19-66': len(list(zip(['query']*10,range(10)))),
    '19-68': percent(3/4), '19-71': round(2*.8*.8/(.8+.8),6),
    '19-73': exp(log(4)), '19-76': sum([2,3]), '19-78': f'{8//4} GB',
    '19-84': percent(4/20),
}
core = {
    '1:vectors': 1*2+2*(-1), '1:probability': percent(10/25),
    '1:calculus': slope(lambda w:(w-3)**2,3), '1:optimization': (1-2*2*1)**2,
    '1:numpy-pandas': mean(v for v in [2,4,6] if v>3),
    '2:linear-regression': f'₹{40+8*5}', '2:clustering': mean([2,4,9]),
    '2:pca': percent(15/20), '2:metrics': percent(3/(3+1)),
    '2:data-preparation': (14-10)/2, '2:naive-bayes': .2*.5,
    '2:ensemble-learning': mean([2,5,8]), '2:boosting': 15-11,
    '2:gmm': round(1-.7,6), '2:validation': 100-100//5, '2:hyperparameter-tuning': 3*4,
    '3:perceptron': int(2*(-1)+3>=0), '3:forward': 2*4+3,
    '3:backprop': slope(lambda w:2*(3*w),1), '3:cnn': (7-3)//2+1,
    '3:training': f'Epoch {min(enumerate([.6,.4,.5],1),key=lambda x:x[1])[0]}',
    '4:tokenization': f'{len(range(3))} tokens', '4:embeddings': shape(5,32),
    '4:attention': 16/sqrt(64), '4:multihead': 6*16, '4:decoder': sum(i<=0 for i in range(4)),
    '4:finetuning': 2*(6+4), '5:chunking': 2*(50-10), '5:rag-embeddings': .6**2+.8**2,
    '5:rag-eval': percent(4/5), '6:planning': f'{max(2,3)+4} sec',
    '9:data-pipeline': 100-8, '9:serving': f'{70+80} ms',
    '10:tracing': f'{max(100,80)} ms', '10:slos': 500-500*.99,
    '10:cost': f'₹{240//12}', '12:ai-red-team': percent(2/40),
    '12:inference-performance': f'{100//5} tokens/s',
}
for key,value in source.items():
    check('fs:'+key,value)
for key,value in core.items():
    check('stage-'+key,value)
print(len(source)+len(core),'decision keys match numerical and shape checks')
