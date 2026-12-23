# Train and serve a refund router

A support desk wants refund and delivery queries in different queues. Start with a tiny linear classifier so each layer can be inspected. All messages are synthetic. A prediction routes a ticket in this example. It never initiates a refund.

## Run locally

From this directory use Python 3.12 on Linux. The CPU example uses a separate environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip install torch==2.6.0 --index-url https://download.pytorch.org/whl/cpu
python train.py --device cpu > metrics.json
python -m unittest -v
export MODEL_SHA256=$(python -c 'import json; print(json.load(open("metrics.json"))["sha256"])')
python -m uvicorn service:app --host 127.0.0.1 --port 8000
```

In a second terminal run

```sh
curl -fsS http://127.0.0.1:8000/ready
curl -fsS http://127.0.0.1:8000/predict -H 'Content-Type: application/json' -d '{"message":"refund kab"}'
```

Expect the trained digest and a refund route. Try an unknown word and expect review. Stop the process with Ctrl+C.

For GPU practice start with a separate environment containing a compatible CUDA-enabled PyTorch installation and a visible NVIDIA GPU. Run `LAB_DEVICE=cuda python -m unittest -v` then `python train.py --device cuda > metrics.json`. Check the reported device, GPU name, loss and test results. A missing device stops the run. This small batch can run faster on CPU because GPU launches also cost time.

## What changes inside the model?

1. Training se vocabulary banti hai. Each distinct word gets a column. “refund kab” turns on two columns. Repeating a word leaves its bit at one.
2. Multiply the bits by learned weights, add the bias and get a logit. A sigmoid turns the logit into a refund score. Score calibration is untested.
3. Binary cross-entropy compares the logit with the label. Backprop computes weight gradients. SGD subtracts 0.8 times each gradient. Repeat 150 times and check loss.
4. Save vocabulary order, weights and bias as JSON. The separate HTTP process verifies an expected SHA-256 before accepting traffic. Get the expected digest from trusted release evidence.
5. Scores near the decision boundary go to review. Unknown-only messages and a few explicit negations also go to review. These rules sit outside the learned model.

## What went wrong?

In the original CPU exercise the model got 6/6 held-out messages but only 1/2 deliberately difficult messages right. “refund nahi delivery chahiye” contains competing signals. Presence bits lose order and may miss negation. The review rule reduces automatic decisions for a few known phrases. It cannot cover every language or spelling.

Build an independent test set with new paraphrases, typos, negations and mixed intents. Freeze it before training. Compare a keyword baseline, this model and a contextual model. Report per-intent precision and recall, abstentions, p95 latency, cost and uncertainty by language. Do not claim real ticket accuracy from this fixture.

## Container rehearsal

After training, use the same digest environment variable and run

```sh
docker build -t academy-router:lab .
docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges -e MODEL_SHA256 -p 127.0.0.1:8000:8000 academy-router:lab
```

Repeat the HTTP checks. Before a production release, add authenticated ingress, traffic limits, monitoring and a tested rollback to the previous image and digest. This repository provides a local and CI rehearsal. It provisions no hosted endpoint.

## Measure the deployed router

With the CPU environment above activated, Docker available and npm dependencies installed at the repository root, run `sh rehearse.sh` here. It retrains the model, replaces local training outputs, runs a disposable container on loopback port 18080, checks its digest and a known prediction, measures HTTP traffic and removes the container. Import support-http.json in the [playground](../../docs/System-Playground.md#real-experiments). CI also uploads metrics.json and support-http.json together.
