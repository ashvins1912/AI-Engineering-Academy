import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
import socket
from pathlib import Path
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from unittest.mock import patch

from train import train, TRAIN, HOLDOUT
from service import load, classify


class TrainingTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.root = tempfile.TemporaryDirectory()
        cls.addClassCleanup(cls.root.cleanup)
        cls.path = Path(cls.root.name) / "model.json"
        cls.run_info = train(os.getenv("LAB_DEVICE", "cpu"), cls.path)
        print(json.dumps(cls.run_info))

    def test_fit(self):
        self.assertFalse({x for x, _ in TRAIN} & {x for x, _ in HOLDOUT})
        self.assertLess(self.run_info["final_loss"], self.run_info["initial_loss"])
        self.assertGreaterEqual(self.run_info["holdout_correct"], 5)
        self.assertEqual(self.run_info["device"], os.getenv("LAB_DEVICE", "cpu"))

    def test_fail_closed(self):
        with patch("torch.cuda.is_available", return_value=False):
            with self.assertRaisesRegex(RuntimeError, "CUDA"):
                train("cuda", self.path)
        with self.assertRaises(ValueError):
            load(self.path, "0"*64)

    def test_export(self):
        model = load(self.path, self.run_info["sha256"])
        for text, y in HOLDOUT:
            score = classify(model, text)["score"]
            self.assertEqual(int(score >= 0.5), y, text)
        self.assertEqual(classify(model, "unseen")["route"], "review")

    def test_local_http(self):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        root = f"http://127.0.0.1:{port}"
        env = dict(os.environ, MODEL_PATH=str(self.path), MODEL_SHA256=self.run_info["sha256"])
        proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "service:app", "--host",
                                 "127.0.0.1", "--port", str(port), "--log-level", "error"],
                                cwd=Path(__file__).parent, env=env)
        try:
            for _ in range(100):
                if proc.poll() is not None:
                    self.fail("Inference process exited")
                try:
                    with urlopen(root+"/ready", timeout=2) as r:
                        self.assertEqual(json.load(r)["model"], self.run_info["sha256"])
                    break
                except OSError:
                    time.sleep(0.1)
            else:
                self.fail("Readiness timeout")

            def post(text):
                body = json.dumps({"message": text}).encode()
                with urlopen(Request(root+"/predict", body, {"Content-Type": "application/json"}), timeout=3) as r:
                    return json.load(r)["route"]
            self.assertEqual(post("refund kab"), "refund")
            self.assertEqual(post("parcel status"), "delivery")
            self.assertEqual(post("refund nahi"), "review")
            with self.assertRaises(HTTPError) as error:
                post(" ")
            self.assertEqual(error.exception.code, 422)
        finally:
            proc.terminate()
            proc.wait(timeout=10)
