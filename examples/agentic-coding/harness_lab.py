"""Offline teaching fixture, not a real agent, sandbox, or weather provider."""
import json

def authorize(action, approved=False):
    if action == "read":
        return True
    if action == "write":
        return approved is True
    return False

def render_weather(city, data):
    if not isinstance(city, str) or not city.strip():
        raise ValueError("city required")
    if not isinstance(data, dict) or set(data) != {"temperature", "unit"}:
        raise ValueError("invalid fixture shape")
    if type(data["temperature"]) not in (int, float):
        raise ValueError("invalid temperature")
    import math
    if not math.isfinite(data["temperature"]) or data["unit"] not in ("C", "F"):
        raise ValueError("invalid forecast")
    return f'{city}: {data["temperature"]} {data["unit"]}'

def workflow(approved=False, fixture=None, verifier=lambda output: output == "Bengaluru: 26 C"):
    trace = [{"action": "read", "allowed": authorize("read")}]
    artifacts = {}
    allowed = authorize("write", approved)
    trace.append({"action": "write", "allowed": allowed})
    if not allowed:
        return {"status": "denied", "trace": trace, "artifacts": artifacts}
    try:
        output = render_weather("Bengaluru", {"temperature": 26, "unit": "C"} if fixture is None else fixture)
    except ValueError:
        return {"status": "invalid_fixture", "trace": trace, "artifacts": artifacts}
    verified = verifier(output) is True
    trace.append({"action": "verify", "passed": verified})
    if not verified:
        return {"status": "verification_failed", "trace": trace, "artifacts": artifacts}
    artifacts["report.txt"] = output
    return {"status": "verified", "trace": trace, "artifacts": artifacts}

if __name__ == "__main__":
    print(json.dumps({"denied": workflow(), "approved": workflow(approved=True)}, indent=2))
