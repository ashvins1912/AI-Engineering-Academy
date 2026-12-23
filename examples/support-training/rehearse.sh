#!/bin/sh
# Run in a prepared CPU training environment with Docker and the root npm dependencies.
set -eu
cd "$(dirname "$0")"
python train.py --device cpu > metrics.json
MODEL_SHA256=$(python -c 'import json; print(json.load(open("metrics.json"))["sha256"])')
export MODEL_SHA256
docker build -t academy-router:lab .
container=$(docker run -d --read-only --cap-drop ALL --security-opt no-new-privileges \
  -e MODEL_SHA256 -p 127.0.0.1:18080:8000 academy-router:lab)
trap 'docker logs "$container"; docker rm -f "$container"' EXIT
curl -fsS --retry 10 --retry-delay 1 --retry-all-errors http://127.0.0.1:18080/ready \
  | python -c 'import json, os, sys; sys.exit(json.load(sys.stdin)["model"] != os.environ["MODEL_SHA256"])'
curl -fsS -H 'Content-Type: application/json' -d '{"message":"refund kab"}' http://127.0.0.1:18080/predict \
  | python -c 'import json, sys; sys.exit(json.load(sys.stdin)["route"] != "refund")'
node --import tsx ../../scripts/playground-lab.ts --container
cat metrics.json
