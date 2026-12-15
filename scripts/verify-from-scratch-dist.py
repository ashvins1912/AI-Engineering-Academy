"""Verify generated static distribution against the pinned import inventory."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
catalog = json.loads((root / "src/data/fromScratchCatalog.json").read_text())
pack = root / "dist/from-scratch-source" / catalog["commit"]
inventory = json.loads((pack / "inventory.json").read_text())
assessment = json.loads((pack / "coverage-assessment.json").read_text())
assert inventory["commit"] == assessment["snapshot"] == catalog["commit"]
expected = {l["id"]: l["path"] for p in catalog["phases"] for l in p["lessons"]}
seen = set()
docs = quizzes = 0
for lesson in inventory["lessons"]:
    key = lesson["id"]
    assert key in expected and key not in seen and lesson["path"] == expected[key]
    seen.add(key)
    for rel, name in [("docs/en.md", "lesson.txt"), ("quiz.json", "quiz.txt")]:
        evidence = lesson["reader"][rel]
        if evidence["status"] == "exported":
            data = (pack / key / name).read_bytes()
            assert len(data) == evidence["bytes"]
            assert hashlib.sha256(data).hexdigest() == evidence["sha256"]
            if name == "lesson.txt":
                docs += 1
            else:
                quizzes += 1
assert seen == set(expected)
assert docs == assessment["documents"] == len(expected)
assert quizzes == assessment["quizzes"]
assert (pack / "LICENSE.txt").read_bytes() == (root / "docs/from-scratch/UPSTREAM-LICENSE.txt").read_bytes()
print(f"Offline distribution verified: {docs} documents, {quizzes} quizzes, license and assessment")
