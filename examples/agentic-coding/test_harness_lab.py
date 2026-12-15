import unittest
from harness_lab import authorize, render_weather, workflow

class HarnessTests(unittest.TestCase):
    def test_read(self):
        self.assertTrue(authorize("read"))
    def test_denied_write(self):
        self.assertFalse(authorize("write"))
        self.assertEqual(workflow()["artifacts"], {})
        self.assertEqual(workflow()["status"], "denied")
    def test_unknown_action(self):
        self.assertFalse(authorize("network", True))
    def test_strict_approval(self):
        self.assertFalse(authorize("write", "yes"))
    def test_verified_output(self):
        self.assertEqual(workflow(True)["artifacts"], {"report.txt": "Bengaluru: 26 C"})
        self.assertEqual(workflow(True)["status"], "verified")
    def test_invalid_fixture(self):
        for data in ({}, {"temperature": True, "unit": "C"}, {"temperature": float("nan"), "unit": "C"}, {"temperature": 26, "unit": "K"}):
            with self.subTest(data=data):
                self.assertEqual(workflow(True, data)["status"], "invalid_fixture")
                self.assertEqual(workflow(True, data)["artifacts"], {})
    def test_failed_verifier(self):
        result = workflow(True, verifier=lambda _: False)
        self.assertEqual(result["status"], "verification_failed")
        self.assertEqual(result["artifacts"], {})
    def test_city_validation(self):
        with self.assertRaises(ValueError):
            render_weather("", {"temperature": 26, "unit": "C"})

if __name__ == "__main__":
    unittest.main()
