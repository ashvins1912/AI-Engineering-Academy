CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE IF NOT EXISTS document_chunks (
  chunk_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  document_id TEXT NOT NULL,
  version INT NOT NULL,
  page_number INT NOT NULL CHECK (page_number > 0),
  content_sha256 CHAR(64) NOT NULL,
  parser_version TEXT NOT NULL,
  acl_tags TEXT[] NOT NULL,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  embedding vector(1024)
);
CREATE INDEX IF NOT EXISTS idx_chunks_tenant_active
  ON document_chunks (tenant_id) WHERE is_deleted = FALSE;
CREATE INDEX IF NOT EXISTS idx_chunks_acl ON document_chunks USING gin(acl_tags);
CREATE INDEX IF NOT EXISTS idx_chunks_cosine ON document_chunks
  USING hnsw(embedding vector_cosine_ops) WHERE NOT is_deleted;
-- Bind tenant and groups from authenticated server context.
PREPARE permitted(text, text[], vector) AS
  SELECT chunk_id FROM document_chunks
  WHERE tenant_id = $1 AND acl_tags && $2 AND NOT is_deleted
  ORDER BY embedding <=> $3 LIMIT 10;
DEALLOCATE permitted;
