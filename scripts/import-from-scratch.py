"""Export pinned English docs and quizzes as inert text; never execute upstream code."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import os

ROOT = Path(__file__).resolve().parent.parent
CATALOG = json.loads((ROOT / "src/data/fromScratchCatalog.json").read_text(encoding="utf-8"))
LIMIT = 2_000_000

def git(repo, *args):
    return subprocess.check_output(["git", "-C", str(repo), *args])

def export(repo):
    commit = CATALOG["commit"]
    if git(repo, "rev-parse", commit + "^{commit}").decode().strip() != commit:
        raise ValueError("Source commit does not match catalog")
    if git(repo, "rev-parse", commit + ":README.md").decode().strip() != CATALOG["readmeBlob"]:
        raise ValueError("README blob does not match catalog")
    tracked = git(repo, "ls-tree", "-r", "-z", "--name-only", commit).decode("utf-8").split("\0")
    tracked = set(filter(None, tracked))
    destination = ROOT / "public/from-scratch-source" / commit
    destination.parent.mkdir(parents=True, exist_ok=True)
    if destination.exists():
        raise FileExistsError("Remove the existing generated snapshot before re-importing")
    report = []
    with tempfile.TemporaryDirectory(dir=destination.parent) as tmp:
        staging = Path(tmp) / "snapshot"
        staging.mkdir()
        (staging / "LICENSE.txt").write_bytes(git(repo, "show", commit + ":LICENSE"))
        for phase in CATALOG["phases"]:
            for lesson in phase["lessons"]:
                folder = staging / lesson["id"]
                folder.mkdir()
                entry = {"id": lesson["id"], "path": lesson["path"], "files": sorted(p for p in tracked if p.startswith(lesson["path"] + "/")), "reader": {}}
                for relative, output in [("docs/en.md", "lesson.txt"), ("quiz.json", "quiz.txt")]:
                    path = lesson["path"] + "/" + relative
                    if path not in tracked:
                        entry["reader"][relative] = {"status": "missing"}
                        continue
                    content = git(repo, "show", commit + ":" + path)
                    try:
                        text = content.decode("utf-8")
                        if len(content) > LIMIT or not text.strip() or "\x00" in text:
                            raise ValueError("size, empty or binary content")
                    except (UnicodeError, ValueError):
                        entry["reader"][relative] = {"status": "unsupported"}
                        continue
                    (folder / output).write_bytes(content)
                    entry["reader"][relative] = {"status": "exported", "sha256": hashlib.sha256(content).hexdigest(), "bytes": len(content)}
                report.append(entry)
        summary = {"commit": commit, "lessons": report, "trackedFiles": sorted(tracked)}
        (staging / "inventory.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
        os.rename(staging, destination)
    docs = sum(e["reader"]["docs/en.md"]["status"] == "exported" for e in report)
    quizzes = sum(e["reader"]["quiz.json"]["status"] == "exported" for e in report)
    print(f"Indexed {len(report)} lesson folders; exported {docs} English documents and {quizzes} quizzes")
    print(f"Inventory: {destination / 'inventory.json'}")
    return docs == CATALOG["indexedLessons"]

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("checkout", type=Path, help="Local Git checkout of the upstream repository")
    args = parser.parse_args()
    raise SystemExit(0 if export(args.checkout.resolve()) else 1)
