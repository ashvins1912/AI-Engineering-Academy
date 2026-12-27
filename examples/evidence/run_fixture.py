"""Read a downloaded lesson config and run repository-owned code only."""
import ast
import json
from pathlib import Path
import sys

patterns = json.loads((Path(__file__).parents[2] / "src/data/algorithmPatterns.json").read_text())
config = json.loads(Path(sys.argv[1]).read_text())
lab = patterns[config["lesson"].split(":")[-1]]
namespace = {}
exec(lab["code"], namespace)
if not config["cases"]:
    raise ValueError("no cases")
for case in config["cases"]:
    actual = namespace["solve"](ast.literal_eval(case["value"]))
    if actual != ast.literal_eval(case["expected"]):
        raise SystemExit(f"Mismatch: {actual!r}")
print("Checks passed")
