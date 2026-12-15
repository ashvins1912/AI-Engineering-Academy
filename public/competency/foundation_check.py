"""Run YOUR OWN Python solution in a disposable local environment.
No hosted execution. Never run untrusted submissions on your host.
Usage: python foundation_check.py TOPIC_ID solution.py
Tests are public practice fixtures, not hidden/proctored certification.
"""
import copy
import json
import runpy
import sys
from pathlib import Path

FIXTURES = json.loads(Path(__file__).with_name("foundation_cases.json").read_text(encoding="utf-8"))

def canonical(value):
    if isinstance(value, (tuple, list)):
        return [canonical(v) for v in value]
    if isinstance(value, dict):
        return {k: canonical(v) for k, v in value.items()}
    return value

def equal(actual, expected):
    actual, expected = canonical(actual), canonical(expected)
    if isinstance(expected, bool):
        return type(actual) is bool and actual == expected
    if isinstance(expected, (int,float)):
        return type(actual) in (int,float) and abs(actual-expected)<=1e-8
    if isinstance(expected,list):
        return isinstance(actual,list) and len(actual)==len(expected) and all(equal(a,b) for a,b in zip(actual,expected))
    if isinstance(expected,dict):
        return isinstance(actual,dict) and actual.keys()==expected.keys() and all(equal(actual[k],v) for k,v in expected.items())
    return actual == expected

def check(topic, solution):
    spec=FIXTURES[topic]
    fn=runpy.run_path(str(solution)).get(spec["fn"])
    if not callable(fn):
        return {"topic":topic,"passed":0,"total":len(spec["cases"]),"cases":[{"passed":False,"reason":"Missing required function"}]}
    results=[]
    for i,case in enumerate(spec["cases"],1):
        args=copy.deepcopy(case["args"])
        try:
            actual=fn(*args)
        except Exception as exc:
            ok=case.get("raises")=="ValueError" and isinstance(exc,ValueError)
            results.append({"case":i,"passed":ok,"reason":type(exc).__name__})
        else:
            ok="raises" not in case and equal(actual,case.get("expected")) and ("arg0" not in case or equal(args[0],case["arg0"]))
            results.append({"case":i,"passed":ok,"reason":"Output and required mutation matched" if ok else "Output, exception or mutation mismatch"})
    return {"topic":topic,"passed":sum(r["passed"] for r in results),"total":len(results),"cases":results}

if __name__=="__main__":
    if len(sys.argv)!=3 or sys.argv[1] not in FIXTURES:
        sys.exit("Usage: python foundation_check.py TOPIC_ID solution.py")
    result=check(sys.argv[1],Path(sys.argv[2]))
    print(json.dumps(result,indent=2))
    sys.exit(0 if result["passed"]==result["total"] else 1)
