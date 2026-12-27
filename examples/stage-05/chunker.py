"""Offline lesson. Token offsets count non-whitespace runs, character offsets count Unicode code points."""
from bisect import bisect_left, bisect_right
from dataclasses import dataclass
from hashlib import sha256
import json
import math
from pathlib import Path
import re


@dataclass(frozen=True)
class ChunkRecord:
    chunk_id: str
    doc_id: str
    version: str
    tenant_id: str
    acl_tags: tuple[str, ...]
    strategy: str
    heading_path: str
    char_start: int
    char_end: int
    token_start: int
    token_end: int
    text: str
    contextual_text: str
    content_sha256: str
    parent_id: str | None
    is_atomic: bool


def load_config():
    # JSON syntax is a subset of YAML 1.2. No third-party parser needed.
    return json.loads(Path(__file__).with_name("chunking.config.yaml").read_text())


def windows(size, overlap):
    if type(size) is not int or type(overlap) is not int or not 0 <= overlap < size:
        raise ValueError("require integer size > overlap >= 0")


class Source:
    def __init__(self, text, doc_id, version, tenant_id, acl_tags,
                 template="{text}", max_line_chars=10000):
        if not all(isinstance(v, str) and v.strip() for v in (doc_id, version, tenant_id)):
            raise ValueError("document, version and tenant required")
        if not acl_tags or isinstance(acl_tags, str) or any(
                not isinstance(t, str) or not t.strip() for t in acl_tags):
            raise ValueError("nonempty ACL required")
        if any(len(line) > max_line_chars for line in text.splitlines()):
            raise ValueError("line too long")
        self.text, self.identity = text, (doc_id, version, tenant_id, tuple(sorted(set(acl_tags))))
        self.template = template
        spans = [m.span() for m in re.finditer(r"\S+", text)]
        self.starts = [a for a, _ in spans]
        self.ends = [b for _, b in spans]

    def record(self, start, end, strategy, heading="Document", parent=None, atomic=False):
        raw = self.text[start:end]
        heading = " ".join(re.sub(r"[\x00-\x1f\x7f]", " ", heading).split())
        digest = sha256(raw.encode()).hexdigest()
        context = self.template.format(doc_id=self.identity[0], version=self.identity[1],
                                       heading_path=heading, text=raw)
        key = json.dumps([self.identity, strategy, start, end, digest, parent, context])
        return ChunkRecord(sha256(key.encode()).hexdigest(), *self.identity, strategy, heading,
                           start, end, bisect_right(self.ends, start), bisect_left(self.starts, end),
                           raw, context, digest, parent, atomic)

    def spans(self, start, end, size, overlap, separators=()):
        """Try the strongest separator first. Fall back to smaller units and finally tokens."""
        windows(size, overlap)
        i, stop = bisect_right(self.ends, start), bisect_left(self.starts, end)
        while i < stop:
            j = min(stop, i + size)
            if j == stop:
                yield start, end
                return
            limit = self.starts[j]
            for sep in separators:
                pos = self.text.rfind(sep, start, limit)
                if pos < 0:
                    continue
                cut = pos + (1 if sep.startswith("\n#") else len(sep))
                boundary = bisect_left(self.starts, cut)
                if i + overlap < boundary <= j and self.ends[boundary - 1] <= cut:
                    j = boundary
                    break
            yield start, self.starts[j]
            i = j - overlap
            start = self.starts[i]


def chunk_fixed_chars(text, *, chunk_size=240, overlap=40, heading_path="Document", **meta):
    windows(chunk_size, overlap)
    src = Source(text, **meta)
    result = []
    for start in range(0, len(text), chunk_size - overlap):
        end = min(len(text), start + chunk_size)
        result.append(src.record(start, end, "fixed", heading_path))
        if end == len(text):
            break
    return result


def blocks(text):
    """Scan ATX headings, backtick/tilde fences and contiguous pipe-delimited rows."""
    lines = text.splitlines(keepends=True)
    offsets = [0]
    for line in lines:
        offsets.append(offsets[-1] + len(line))
    i = 0
    while i < len(lines):
        first = i
        line = lines[i].strip()
        i += 1
        fence = re.match(r"(```+|~~~+)", line)
        heading = re.match(r"^(#{1,6})\s+(.+)", line)
        if fence:
            kind = "code"
            marker = fence[1]
            while i < len(lines) and not re.fullmatch(
                    re.escape(marker[0]) + "{%d,}" % len(marker), lines[i].strip()):
                i += 1
            if i == len(lines):
                raise ValueError("unclosed code fence")
            i += 1
        elif line.startswith("|") and line.endswith("|"):
            kind = "table"
            while i < len(lines) and lines[i].strip().startswith("|") and lines[i].strip().endswith("|"):
                i += 1
        else:
            kind = "heading" if heading else "text"
        yield offsets[first], offsets[i], kind, heading


def sections(text):
    stack, start, path, parts = [], 0, "Document", []
    for a, b, kind, heading in blocks(text):
        if kind == "heading":
            if a > start:
                yield start, a, path, parts
            start, parts = a, []
            level = len(heading[1])
            while stack and stack[-1][0] >= level:
                stack.pop()
            stack.append((level, heading[2]))
            path = " > ".join(t for _, t in stack)
        parts.append((a, b, kind))
    if start < len(text):
        yield start, len(text), path, parts


def chunk_recursive(text, *, target_tokens=450, overlap_tokens=60,
                    separators=("\n\n", "\n", ". ", " "), strategy="recursive", **meta):
    windows(target_tokens, overlap_tokens)
    if not separators or any(not isinstance(s, str) or not s for s in separators):
        raise ValueError("nonempty separator chain required")
    src = Source(text, **meta)
    return [src.record(i, j, strategy, path) for a, b, path, _ in sections(text)
            for i, j in src.spans(a, b, target_tokens, overlap_tokens, separators)]


def chunk_parent_child(markdown_text, *, parent_max_tokens=1400, child_target_tokens=320,
                       child_overlap_tokens=40, keep_tables_atomic=True,
                       keep_code_blocks_atomic=True, prepend_breadcrumb=True, **meta):
    windows(child_target_tokens, child_overlap_tokens)
    windows(parent_max_tokens, 0)
    if child_target_tokens > parent_max_tokens:
        raise ValueError("child budget exceeds parent")
    if prepend_breadcrumb:
        meta.setdefault("template", "[{heading_path}] {text}")
    else:
        meta["template"] = "{text}"
    src = Source(markdown_text, **meta)
    parents, children = [], []
    for a, b, path, parts in sections(markdown_text):
        # Isolate atomic blocks before applying either budget. Each gets a dedicated parent.
        cursor = a
        for left, right, kind in parts + [(b, b, "end")]:
            if not (kind == "end" or (kind == "code" and keep_code_blocks_atomic)
                    or (kind == "table" and keep_tables_atomic)):
                continue
            for lo, hi in src.spans(cursor, left, parent_max_tokens, 0):
                parent = src.record(lo, hi, "parent", path)
                parents.append(parent)
                for x, y in src.spans(lo, hi, child_target_tokens, child_overlap_tokens):
                    children.append(src.record(x, y, "child", path, parent.chunk_id))
            if kind != "end":
                parent = src.record(left, right, "parent", path, atomic=True)
                if parent.token_end - parent.token_start > parent_max_tokens:
                    raise ValueError("oversized atomic block needs manual splitting")
                parents.append(parent)
                children.append(src.record(left, right, "atomic_block", path, parent.chunk_id, True))
            cursor = right
    return parents, children


def expand(child, parents, tenant, groups):
    parent = next((p for p in parents if p.chunk_id == child.parent_id), None)
    if (not parent or tenant != child.tenant_id or tenant != parent.tenant_id
            or (child.doc_id, child.version, child.acl_tags) != (parent.doc_id, parent.version, parent.acl_tags)
            or not set(groups).intersection(parent.acl_tags)
            or not parent.char_start <= child.char_start < child.char_end <= parent.char_end):
        raise PermissionError("unauthorized or stale parent")
    return parent


def chunk_semantic(sentences, embed_fn, *, similarity_threshold=.55, breakpoint_percentile=None,
                   min_chunk_tokens=1, max_chunk_tokens=600, heading_path="Document", **meta):
    """Pass the original string for source offsets. A sequence defines a new single-space source."""
    if not 1 <= min_chunk_tokens <= max_chunk_tokens or not -1 <= similarity_threshold <= 1:
        raise ValueError("invalid semantic limits")
    text = sentences if isinstance(sentences, str) else " ".join(sentences)
    src = Source(text, **meta)
    if not src.starts:
        return []
    cuts = [0] + [m.end() for m in re.finditer(r"(?<=[.!?।])\s+(?=\S)", text)] + [len(text)]
    spans = [pair for a, b in zip(cuts, cuts[1:]) for pair in src.spans(a, b, max_chunk_tokens, 0)]
    vecs = list(embed_fn([text[a:b] for a, b in spans]))
    if len(vecs) != len(spans) or len({len(v) for v in vecs}) != 1:
        raise ValueError("embedding shape mismatch")
    norms = [math.hypot(*v) for v in vecs]
    if not all(math.isfinite(n) and n > 0 for n in norms):
        raise ValueError("invalid embedding")
    drops = [1 - sum((x/norms[i])*(y/norms[i+1]) for x, y in zip(v, vecs[i+1]))
             for i, v in enumerate(vecs[:-1])]
    if breakpoint_percentile is not None:
        if not 0 < breakpoint_percentile <= 100:
            raise ValueError("invalid percentile")
        if drops:
            threshold = sorted(drops)[math.ceil(len(drops)*breakpoint_percentile/100)-1]
    result, start = [], 0
    for i, (a, b) in enumerate(spans[1:]):
        first = bisect_right(src.ends, start)
        eligible = bisect_left(src.starts, a) - first >= min_chunk_tokens
        split = (drops[i] > 1 - similarity_threshold if breakpoint_percentile is None
                 else drops[i] > 0 and drops[i] >= threshold)
        if (eligible and split) or bisect_left(src.starts, b) - first > max_chunk_tokens:
            result.append(src.record(start, a, "semantic", heading_path))
            start = a
    return result + [src.record(start, len(text), "semantic", heading_path)]


def chunk(text, config, *, embed_fn=None, **meta):
    mode = config["strategy_default"]
    policy = config["provenance"]
    if config["version"] != 1 or not all(policy[k] is True for k in
            ("require_tenant_id", "inherit_acl_from_parent", "sanitize_headings")):
        raise ValueError("unsupported policy")
    meta["max_line_chars"] = policy["max_line_length_chars"]
    if mode == "fixed":
        f = config["fixed"]
        return chunk_fixed_chars(text, chunk_size=f["chunk_size_chars"], overlap=f["overlap_chars"], **meta)
    if mode == "semantic" and embed_fn is not None:
        return chunk_semantic(text, embed_fn, **config["semantic"], **meta)
    if mode in ("parent_child", "contextual") and config["contextual"]["enabled"]:
        meta["template"] = config["contextual"]["template"]
    if mode == "parent_child":
        return chunk_parent_child(text, **config[mode], **meta)
    if mode == "recursive" or (mode == "contextual" and "template" in meta):
        return chunk_recursive(text, strategy=mode, **config["recursive"], **meta)
    raise ValueError("unknown or disabled strategy, or missing semantic encoder")


if __name__ == "__main__":
    print(chunk("## Refunds\nReturns accepted within 30 days.", load_config(),
                tenant_id="acme", acl_tags=["staff"], doc_id="policy", version="v1"))
