"""Inference on the exported artifact, with no training dependency."""
import hashlib
import json
import math
import os
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from pydantic import BaseModel, ConfigDict, Field


class Ticket(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    message: str = Field(min_length=1, max_length=512)


def load(path, digest):
    data = Path(path).read_bytes()
    if not digest or hashlib.sha256(data).hexdigest() != digest:
        raise ValueError("Missing or incorrect artifact digest")
    obj = json.loads(data)
    words, weights = obj["words"], obj["weights"]
    if (obj["version"] != 1 or obj["labels"] != ["delivery", "refund"]
            or not isinstance(words, list) or not isinstance(weights, list)
            or not words or not all(isinstance(w, str) and w for w in words)
            or len(set(words)) != len(words) or len(weights) != len(words)
            or not all(type(x) in (float, int) and math.isfinite(x)
                       for x in [*weights, obj["bias"]])):
        raise ValueError("Invalid classifier format")
    return dict(zip(words, weights)), obj["bias"]


def classify(model, text):
    weights, bias = model
    tokens = set(text.lower().split())
    matched = sorted(tokens.intersection(weights))
    if not matched or tokens.intersection({"not", "nahi", "mat"}):
        return {"route": "review", "score": None}
    logit = bias + sum(weights[w] for w in matched)
    score = 1 / (1 + math.exp(-max(-60, min(60, logit))))
    route = "refund" if score >= 0.65 else "delivery" if score <= 0.35 else "review"
    return {"route": route, "score": round(score, 6)}


@asynccontextmanager
async def lifespan(app):
    app.state.digest = os.environ["MODEL_SHA256"]
    app.state.model = load(os.getenv("MODEL_PATH", "model.json"), app.state.digest)
    yield


app = FastAPI(lifespan=lifespan)


@app.get("/ready")
def ready():
    return {"model": app.state.digest}


@app.post("/predict")
def predict(ticket: Ticket):
    return classify(app.state.model, ticket.message)
