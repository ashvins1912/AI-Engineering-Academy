import json
import hashlib
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
CATALOG = json.loads((ROOT / "src/data/fromScratchCatalog.json").read_text(encoding="utf-8"))
RECOMMENDED = [[1,9],[1],[2],[3],[3,12],[4,5],[12],[4],[4,12],[3,4],[4,9],[4,5],[12],[7],[6,12],[8,12],[6,8,12],[9,10,12],[10,12],[11,12]]

def assess(catalog, pack):
    inv = json.loads((pack / "inventory.json").read_text(encoding="utf-8"))
    if inv["commit"] != catalog["commit"]:
        raise ValueError("wrong source commit")
    entries = {r["id"]: r for r in inv["lessons"]}
    if len(entries) != len(inv["lessons"]):
        raise ValueError("duplicate inventory IDs")
    rows = []
    for phase in catalog["phases"]:
        for lesson in phase["lessons"]:
            item = entries.pop(lesson["id"], None)
            if item is None or item["path"] != lesson["path"]:
                raise ValueError("missing or mismatched inventory record: " + lesson["id"])
            files = item["files"]
            if not all(p.startswith(lesson["path"] + "/") for p in files):
                raise ValueError("file outside lesson")
            row = {"id": lesson["id"], "title": lesson["title"], "phase": phase["id"],
                   "sourcePath": lesson["path"], "recommendedAcademyStages": RECOMMENDED[phase["id"]],
                   "indexed": True, "sourceFolder": bool(files), "documents": False, "quiz": False,
                   "codeFiles": sum("/code/" in p for p in files),
                   "testFiles": sum("/tests/" in p or "/test_" in p or p.endswith((".test.ts", "_test.go")) for p in files),
                   "notebookFiles": sum(p.endswith(".ipynb") for p in files),
                   "phaseGuide": True, "sharedPhaseLab": True,
                   "individualAcademyImplementation": "unassessed",
                   "individualAcademyRuntimeVerified": "unassessed",
                   "independentReview": "unassessed"}
            for rel, target, field in [("docs/en.md","lesson.txt","documents"),("quiz.json","quiz.txt","quiz")]:
                record = item["reader"][rel]
                if record["status"] == "exported":
                    data = (pack / lesson["id"] / target).read_bytes()
                    if hashlib.sha256(data).hexdigest() != record["sha256"] or len(data) != record["bytes"]:
                        raise ValueError("content integrity failure: " + lesson["id"] + "/" + target)
                    row[field] = True
            rows.append(row)
    if entries:
        raise ValueError("unexpected inventory entries")
    report = {"snapshot":catalog["commit"],"indexed":len(rows),"sourceFolders":sum(r["sourceFolder"] for r in rows),
              "documents":sum(r["documents"] for r in rows),"quizzes":sum(r["quiz"] for r in rows),
              "withCodeFiles":sum(r["codeFiles"]>0 for r in rows),"withTestFiles":sum(r["testFiles"]>0 for r in rows),
              "withNotebookFiles":sum(r["notebookFiles"]>0 for r in rows),"phaseGuides":20,"sharedPhaseLabs":20,
              "individualAcademyVerifiedCount":None,"rows":rows}
    return report

if __name__ == "__main__":
    pack=ROOT / "public/from-scratch-source" / CATALOG["commit"]
    report=assess(CATALOG,pack)
    (pack / "coverage-assessment.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k!="rows"},indent=2))
    sys.exit(0 if report["documents"]==report["indexed"] and report["sourceFolders"]==report["indexed"] else 1)
