"""Fit a tiny ticket classifier and export portable JSON weights."""
import argparse
import hashlib
import json
import math
from pathlib import Path

import torch

# Training and evaluation use different messages, with shared vocabulary.
TRAIN = [
    ("refund pending", 1), ("return money", 1), ("refund chahiye", 1),
    ("paise wapas", 1), ("money wapas", 1), ("refund status", 1),
    ("parcel pending", 0), ("order track", 0), ("delivery status", 0),
    ("parcel kab", 0), ("order kab", 0), ("delivery chahiye", 0)
]
HOLDOUT = [
    ("money pending", 1), ("paise wapas kab", 1), ("refund kab", 1),
    ("parcel status", 0), ("delivery kab", 0), ("order pending", 0)
]
# Deliberately hard examples illustrate why the small holdout is insufficient.
CHALLENGE = [("refund nahi delivery chahiye", 0), ("parcel refund chahiye", 1)]


def train(device, destination):
    if device not in ("cpu", "cuda"):
        raise ValueError("Choose cpu or cuda")
    if device == "cuda" and not torch.cuda.is_available():
        raise RuntimeError("CUDA requested but unavailable. No CPU fallback.")
    torch.set_num_threads(1)
    torch.manual_seed(21)
    words = sorted({word for text, _ in TRAIN for word in text.split()})

    def batch(rows):
        x = [[float(w in text.split()) for w in words] for text, _ in rows]
        return (torch.tensor(x, device=device),
                torch.tensor([y for _, y in rows], dtype=torch.float32, device=device))

    model = torch.nn.Linear(len(words), 1).to(device)
    optimizer = torch.optim.SGD(model.parameters(), lr=0.8)
    criterion = torch.nn.BCEWithLogitsLoss()
    features, labels = batch(TRAIN)

    def loss():
        return criterion(model(features).flatten(), labels)

    initial = loss().item()
    for _ in range(150):
        optimizer.zero_grad()
        error = loss()
        error.backward()
        optimizer.step()
    model.eval()
    with torch.inference_mode():
        final = loss().item()
        x, y = batch(HOLDOUT)
        decisions = model(x).flatten() >= 0
        correct = int((decisions == y).sum().item())
        cx, cy = batch(CHALLENGE)
        challenge = int(((model(cx).flatten() >= 0) == cy).sum().item())
    if not math.isfinite(final) or final >= initial:
        raise RuntimeError("Loss did not improve")
    artifact = dict(version=1, words=words, weights=model.weight.detach().flatten().tolist(),
                    bias=model.bias.item(), labels=["delivery", "refund"])
    payload = json.dumps(artifact, allow_nan=False, sort_keys=True).encode()
    path = Path(destination)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_bytes(payload)
    tmp.replace(path)
    return dict(device=model.weight.device.type, torch=str(torch.__version__),
                hardware=torch.cuda.get_device_name() if device == "cuda" else "CPU",
                train_rows=len(TRAIN), steps=150, initial_loss=initial, final_loss=final,
                holdout_correct=correct, holdout_total=len(HOLDOUT),
                challenge_correct=challenge, challenge_total=len(CHALLENGE),
                sha256=hashlib.sha256(payload).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--device", choices=("cpu", "cuda"), required=True)
    parser.add_argument("--out", default="model.json")
    args = parser.parse_args()
    print(json.dumps(train(args.device, args.out), indent=2))
