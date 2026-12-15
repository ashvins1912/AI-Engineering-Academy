import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec=importlib.util.spec_from_file_location("assessment",Path(__file__).with_name("assess-from-scratch.py"))
mod=importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class AssessmentTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.pack=Path(self.tmp.name)
        self.lesson={"id":"00-01","title":"Fixture","path":"phases/00-setup/01-test"}
        self.catalog={"commit":"fixture","phases":[{"id":0,"lessons":[self.lesson]}]}
        self.folder=self.pack/"00-01"
        self.folder.mkdir()
        self.doc=b"Original test lesson"
        (self.folder/"lesson.txt").write_bytes(self.doc)
        self.inventory={"commit":"fixture","lessons":[{"id":"00-01","path":self.lesson["path"],"files":[self.lesson["path"]+"/docs/en.md"],"reader":{"docs/en.md":{"status":"exported","sha256":hashlib.sha256(self.doc).hexdigest(),"bytes":len(self.doc)},"quiz.json":{"status":"missing"}}}]}
    def save(self):
        (self.pack/"inventory.json").write_text(json.dumps(self.inventory))
    def test_assessment(self):
        self.save()
        r=mod.assess(self.catalog,self.pack)
        self.assertEqual(r["documents"],1)
        self.assertEqual(r["quizzes"],0)
        self.assertIsNone(r["individualAcademyVerifiedCount"])
    def test_tampering(self):
        self.save()
        (self.folder/"lesson.txt").write_text("tampered")
        with self.assertRaises(ValueError):
            mod.assess(self.catalog,self.pack)
    def test_missing_inventory(self):
        self.inventory["lessons"]=[]
        self.save()
        with self.assertRaises(ValueError):
            mod.assess(self.catalog,self.pack)
    def test_missing_source(self):
        self.inventory["lessons"][0]["reader"]["docs/en.md"]={"status":"missing"}
        self.save()
        self.assertEqual(mod.assess(self.catalog,self.pack)["documents"],0)
    def test_duplicate(self):
        self.inventory["lessons"].append(self.inventory["lessons"][0])
        self.save()
        with self.assertRaises(ValueError):
            mod.assess(self.catalog,self.pack)
