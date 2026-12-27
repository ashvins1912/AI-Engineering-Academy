"""Lexical baseline on worker.connect() output."""
import json


def search(db, tenant, groups, query):
    rows = db.execute("SELECT records FROM documents WHERE tenant=? AND deleted=0", (tenant,))
    return [c for row in rows for c in json.loads(row[0])
            if set(groups).intersection(c["acl_tags"]) and query.casefold() in c["text"].casefold()]


if __name__ == "__main__":
    import sqlite3
    with sqlite3.connect(":memory:") as db:
        db.execute("CREATE TABLE documents(tenant,deleted,records)")
        db.execute("INSERT INTO documents VALUES('a',0,?)",
                   (json.dumps([dict(text="Invoice", acl_tags=["staff"])]),))
        assert search(db, "a", ["staff"], "invoice")
        assert not search(db, "b", ["staff"], "invoice")
        assert not search(db, "a", [], "invoice")
        print("Access checks passed")
