-- Disposable lab. Run in a database where the vector extension is available.
BEGIN;
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TEMP TABLE passages (
  id integer PRIMARY KEY, tenant_id text NOT NULL, namespace text NOT NULL,
  acl_tags text[] NOT NULL, payload jsonb NOT NULL, deleted boolean DEFAULT false,
  embedding vector(3) NOT NULL
);
INSERT INTO passages
SELECT i, CASE WHEN i % 3 = 0 THEN 'other' ELSE 'acme' END, 'handbook',
       ARRAY[CASE WHEN i % 7 = 0 THEN 'legal' ELSE 'staff' END],
       jsonb_build_object('kind', CASE WHEN i%2=0 THEN 'policy' ELSE 'memo' END),
       i%13=0, ARRAY[1.0, i/1000.0, (i%11)/100.0]::vector
FROM generate_series(1,500) i;
CREATE INDEX scope_live ON passages(tenant_id,namespace) WHERE NOT deleted;
CREATE INDEX tags_live ON passages USING gin(acl_tags) WHERE NOT deleted;
CREATE INDEX payload_live ON passages USING gin(payload jsonb_path_ops) WHERE NOT deleted;
ANALYZE passages;
-- Sample trusted scope. Bind these predicates on the server for every leg.
CREATE TEMP VIEW allowed AS SELECT * FROM passages
WHERE tenant_id='acme' AND namespace='handbook' AND NOT deleted
  AND acl_tags && ARRAY['staff'] AND payload @> '{"kind":"policy"}';
-- Exact before any vector index. Smaller is better for all three operators.
CREATE TEMP TABLE truth AS SELECT id FROM allowed
  ORDER BY embedding <=> '[1,0,0]' LIMIT 5;
SELECT id, embedding <=> '[1,0,0]' AS cosine_distance,
  embedding <#> '[1,0,0]' AS negative_inner_product,
  embedding <-> '[1,0,0]' AS l2_distance FROM allowed ORDER BY cosine_distance LIMIT 5;
CREATE INDEX ann_graph ON passages USING hnsw(embedding vector_cosine_ops)
  WITH (m=16, ef_construction=64);
-- Teaching fixture only. Discourage exact scan and sort on this tiny table.
SET LOCAL enable_seqscan = off;
SET LOCAL enable_sort = off;
SET LOCAL hnsw.ef_search = 80;
EXPLAIN SELECT id FROM allowed ORDER BY embedding <=> '[1,0,0]' LIMIT 5;
SELECT count(*)/5.0 AS hnsw_recall FROM truth JOIN
  (SELECT id FROM allowed ORDER BY embedding <=> '[1,0,0]' LIMIT 5) hits USING(id);
DROP INDEX ann_graph;
CREATE INDEX ann_lists ON passages USING ivfflat(embedding vector_cosine_ops) WITH (lists=4);
SET LOCAL ivfflat.probes = 2;
EXPLAIN SELECT id FROM allowed ORDER BY embedding <=> '[1,0,0]' LIMIT 5;
SELECT count(*)/5.0 AS ivf_recall FROM truth JOIN
  (SELECT id FROM allowed ORDER BY embedding <=> '[1,0,0]' LIMIT 5) hits USING(id);
ROLLBACK;
