"""Bounded handoff with explicit review on missing evidence."""
import json
from pathlib import Path


def route(matches, max_iterations):
    state = "retrieve"
    for _ in range(max_iterations):
        if state == "retrieve":
            state = "verify" if matches else "review"
        elif state == "verify":
            return "cite" if all(m.get("page_no") for m in matches) else "review"
        else:
            return state
    return "review"


if __name__ == "__main__":
    limit = json.loads(Path(__file__).with_name("graph.json").read_text())["max_iterations"]
    assert route([], limit) == route([{}], limit) == "review"
    assert route([{"page_no": 2}], limit) == "cite"
    print("Handoff checks passed")
