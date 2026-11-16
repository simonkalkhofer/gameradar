"""Incremental graphify update for GameRadar. No LLM, no API key, no PyPI.

Run from the project root (or anywhere, the path is resolved from this file):
    G:/Claude/Tools/graphify-venv/Scripts/python.exe scripts/graphify/update_graph.py

Steps:
  1. Detect new/changed/deleted files since the last run (graphify manifest).
  2. Code files: graphify AST extraction (deterministic).
  3. Markdown/text docs: structural extraction (file node, headings, backtick
     references to unambiguous code symbols). Replaces LLM concepts of changed docs.
  4. Config files (docker/**, docker-compose*.yml, .github/workflows/*.yml):
     structural extraction (file node, services/jobs/stages).
  5. Merge into graphify-out/graph.json, re-cluster, keep curated community names
     where node overlap allows, rewrite GRAPH_REPORT.md, .graphify_labels.json, graph.html.
"""

import json
import os
import re
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path

VENV_PY = r"G:\Claude\Tools\graphify-venv\Scripts\python.exe"
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "graphify-out"
GRAPH = OUT / "graph.json"
LABELS = OUT / ".graphify_labels.json"
OLD_SNAPSHOT = OUT / ".graphify_old.json"
EXCLUDED_DIRS = {"node_modules", "dist", "coverage", ".git", "graphify-out", "data"}
EXCLUDED_FILES = {"package-lock.json"}
DOC_SUFFIXES = {".md", ".txt"}


def _reexec_in_venv():
    if os.environ.get("GRAPHIFY_UPDATE_CHILD") == "1":
        return
    if Path(sys.executable).resolve() == Path(VENV_PY).resolve():
        return
    env = dict(os.environ, GRAPHIFY_UPDATE_CHILD="1")
    sys.exit(subprocess.call([VENV_PY, str(Path(__file__).resolve())], env=env, cwd=str(ROOT)))


_reexec_in_venv()
os.chdir(ROOT)

from graphify.analyze import god_nodes, suggest_questions, surprising_connections  # noqa: E402
from graphify.build import build_merge  # noqa: E402
from graphify.cluster import cluster, score_all  # noqa: E402
from graphify.detect import detect_incremental, save_manifest  # noqa: E402
from graphify.export import to_json  # noqa: E402
from graphify.extract import extract  # noqa: E402
from graphify.paths import out_path  # noqa: E402
from graphify.report import generate  # noqa: E402
from graphify.watch import _read_build_excludes, _read_build_gitignore  # noqa: E402


def rel(p) -> str:
    return Path(p).resolve().relative_to(ROOT).as_posix()


def is_excluded(relpath: str) -> bool:
    parts = relpath.split("/")
    return parts[-1] in EXCLUDED_FILES or any(p in EXCLUDED_DIRS for p in parts[:-1])


def slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def make_node(nid, label, file_type, source_file, line):
    return {"id": nid, "label": label, "file_type": file_type, "source_file": source_file,
            "source_location": f"L{line}", "_origin": "structural"}


def make_edge(src, tgt, relation, source_file, line):
    return {"source": src, "target": tgt, "relation": relation, "confidence": "EXTRACTED",
            "confidence_score": 1.0, "source_file": source_file, "source_location": f"L{line}",
            "weight": 1.0, "_origin": "structural"}


HEADING = re.compile(r"^(#{1,3})\s+(.+?)\s*#*\s*$")
TICK = re.compile(r"`([^`\n]+)`")
REFS = []  # (source node id, token, source file, line), resolved after the merge


def extract_markdown(relpath: str, text: str):
    fid = f"file_{slug(relpath)}"
    nodes = [make_node(fid, Path(relpath).name, "document", relpath, 1)]
    edges = []
    stack = []
    seen = {}
    current = fid
    in_fence = False
    for i, line in enumerate(text.splitlines(), 1):
        if line.lstrip().startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = HEADING.match(line)
        if m:
            level, title = len(m.group(1)), m.group(2).strip()
            base = f"{fid}_{slug(title)}"
            seen[base] = seen.get(base, 0) + 1
            sid = base if seen[base] == 1 else f"{base}_{seen[base]}"
            nodes.append(make_node(sid, title, "document", relpath, i))
            while stack and stack[-1][0] >= level:
                stack.pop()
            edges.append(make_edge(stack[-1][1] if stack else fid, sid, "contains", relpath, i))
            stack.append((level, sid))
            current = sid
            continue
        for tok in TICK.findall(line):
            REFS.append((current, tok, relpath, i))
    return nodes, edges


def extract_yaml(relpath: str, text: str):
    fid = f"file_{slug(relpath)}"
    nodes = [make_node(fid, Path(relpath).name, "config", relpath, 1)]
    edges = []
    group = None
    for i, line in enumerate(text.splitlines(), 1):
        top = re.match(r"^([A-Za-z_][\w-]*):", line)
        if top:
            group = top.group(1) if top.group(1) in ("services", "jobs") else None
            continue
        if group:
            m = re.match(r"^  ([A-Za-z_][\w.-]*):\s*$", line)
            if m:
                sid = f"{fid}_{group}_{slug(m.group(1))}"
                nodes.append(make_node(sid, m.group(1), "config", relpath, i))
                edges.append(make_edge(fid, sid, "contains", relpath, i))
    return nodes, edges


def extract_dockerfile(relpath: str, text: str):
    fid = f"file_{slug(relpath)}"
    nodes = [make_node(fid, Path(relpath).name, "config", relpath, 1)]
    edges = []
    for i, line in enumerate(text.splitlines(), 1):
        m = re.match(r"^\s*FROM\s+(\S+)(?:\s+AS\s+(\S+))?", line, re.IGNORECASE)
        if m:
            stage = m.group(2) or m.group(1)
            sid = f"{fid}_stage_{slug(stage)}_{i}"
            nodes.append(make_node(sid, stage, "config", relpath, i))
            edges.append(make_edge(fid, sid, "contains", relpath, i))
    return nodes, edges


def config_files() -> list:
    found = []
    docker = ROOT / "docker"
    if docker.is_dir():
        found += [p for p in docker.rglob("*") if p.is_file()]
    found += list(ROOT.glob("docker-compose*.yml"))
    wf = ROOT / ".github" / "workflows"
    if wf.is_dir():
        found += list(wf.glob("*.yml")) + list(wf.glob("*.yaml"))
    return sorted({rel(p) for p in found if not is_excluded(rel(p))})


def extract_config(relpath: str):
    text = (ROOT / relpath).read_text(encoding="utf-8", errors="replace")
    name = Path(relpath).name
    if name.endswith((".yml", ".yaml")):
        return extract_yaml(relpath, text)
    if name.startswith("Dockerfile"):
        return extract_dockerfile(relpath, text)
    return [make_node(f"file_{slug(relpath)}", name, "config", relpath, 1)], []


def main():
    if not GRAPH.exists():
        print("ERROR: graphify-out/graph.json missing. Run the full graphify build first.")
        return 1
    shutil.copyfile(GRAPH, OLD_SNAPSHOT)
    old = json.loads(GRAPH.read_text(encoding="utf-8"))
    old_nodes = {n["id"]: n for n in old["nodes"]}
    # Only curated names are carried over; generated "Cluster ..." fallbacks are recomputed.
    old_names = {nid: d["community_name"] for nid, d in old_nodes.items()
                 if d.get("community_name") and not str(d["community_name"]).startswith("Cluster ")}

    inc = detect_incremental(ROOT, extra_excludes=_read_build_excludes(out_path()),
                             gitignore=_read_build_gitignore(out_path()))
    new_files = inc.get("new_files", {})
    code = sorted({rel(p) for p in new_files.get("code", []) if not is_excluded(rel(p))})
    docs = sorted({rel(p) for p in new_files.get("document", []) if Path(p).suffix.lower() in DOC_SUFFIXES})
    other = [rel(p) for t in ("paper", "image", "video") for p in new_files.get(t, [])]
    if other:
        print(f"WARNING: non-text files need the LLM path and were skipped: {other}")
    deleted = [str(p) for p in inc.get("deleted_files", [])]

    configs = config_files()
    stale_config = sorted({d["source_file"] for d in old_nodes.values()
                           if d.get("file_type") == "config" and d.get("source_file")
                           and d["source_file"] not in configs})
    prune = deleted + [str(ROOT / p) for p in stale_config]

    ast = extract([ROOT / p for p in code], cache_root=ROOT, root=ROOT) if code else {"nodes": [], "edges": []}
    nodes, edges = list(ast["nodes"]), list(ast["edges"])
    # A changed doc that already has LLM (semantic) nodes is NOT re-extracted structurally:
    # that would drop its concept nodes. It stays as is and is reported as stale.
    stale_semantic_docs = []
    for p in docs:
        owners = [d for d in old_nodes.values() if d.get("source_file") == p]
        if any(d.get("_origin") != "structural" for d in owners):
            stale_semantic_docs.append(p)
            continue
        text = (ROOT / p).read_text(encoding="utf-8", errors="replace")
        n, e = extract_markdown(p, text)
        nodes += n
        edges += e
    for p in configs:
        n, e = extract_config(p)
        nodes += n
        edges += e

    extraction = {"nodes": nodes, "edges": edges, "hyperedges": [], "input_tokens": 0, "output_tokens": 0}
    G = build_merge([extraction], graph_path=str(GRAPH), prune_sources=prune or None,
                    root=str(ROOT), directed=False)

    # Resolve doc -> code references, only when the symbol name is unambiguous.
    label_index = {}
    for nid, d in G.nodes(data=True):
        if d.get("file_type") == "code" and d.get("label"):
            label_index.setdefault(d["label"].rstrip("()").strip(), []).append(nid)
    added_refs = 0
    for src, tok, relpath, line in REFS:
        name = tok.strip().rstrip("()").strip()
        targets = label_index.get(name, [])
        if len(targets) != 1 or not G.has_node(src) or G.has_edge(src, targets[0]):
            continue
        G.add_edge(src, targets[0], relation="references", confidence="EXTRACTED", confidence_score=1.0,
                   source_file=relpath, source_location=f"L{line}", weight=1.0, _origin="structural")
        added_refs += 1

    communities = cluster(G)
    cohesion = score_all(G, communities)

    claims = {cid: Counter(old_names[m] for m in members if m in old_names)
              for cid, members in communities.items()}
    pairs = sorted(((cnt, cid, name) for cid, votes in claims.items() for name, cnt in votes.items()),
                   reverse=True)
    labels, used = {}, set()
    for _cnt, cid, name in pairs:
        if cid not in labels and name not in used:
            labels[cid] = name
            used.add(name)
    for cid, members in communities.items():
        if cid not in labels:
            # Name new communities after their most connected symbol (not a file name).
            symbols = [m for m in members if "." not in str(G.nodes[m].get("label", ""))] or members
            top = max(symbols, key=lambda m: G.degree(m))
            base = f"Cluster {str(G.nodes[top].get('label', top)).rstrip('()')}"
            name, k = base, 2
            while name in used:
                name, k = f"{base} {k}", k + 1
            labels[cid] = name
            used.add(name)

    gods = god_nodes(G)
    surprises = surprising_connections(G, communities)
    questions = suggest_questions(G, communities, labels)
    detection = {"files": inc.get("files", {}), "total_files": inc.get("total_files", 0),
                 "total_words": inc.get("total_words", 0), "skipped_sensitive": inc.get("skipped_sensitive", [])}

    wrote = to_json(G, communities, str(GRAPH), force=bool(prune), community_labels=labels)
    if not wrote:
        print("ERROR: to_json refused to shrink the graph. Check deletions; nothing was written.")
        return 1
    report = generate(G, communities, cohesion, labels, gods, surprises, detection,
                      {"input": 0, "output": 0}, str(ROOT), suggested_questions=questions)
    (OUT / "GRAPH_REPORT.md").write_text(report, encoding="utf-8")
    LABELS.write_text(json.dumps({str(k): v for k, v in labels.items()}, ensure_ascii=False), encoding="utf-8")
    subprocess.run([VENV_PY, "-m", "graphify", "export", "html", "--graph", str(GRAPH),
                    "--labels", str(LABELS)], check=True, cwd=str(ROOT))

    all_files = {t: [str(p) for p in fl] for t, fl in inc.get("files", {}).items()}
    scan = {f for fl in all_files.values() for f in fl}
    doc_abs = {str(ROOT / d) for d in docs} | {f for f in scan if Path(f).suffix.lower() in DOC_SUFFIXES}
    save_manifest(all_files, root=ROOT, scan_corpus=scan, clear_semantic=doc_abs or None)

    old_ids, new_ids = set(old_nodes), set(G.nodes())
    print(f"Changed code files: {len(code)}, changed docs: {len(docs)}, config files: {len(configs)}, "
          f"deleted: {len(deleted)}, stale config removed: {len(stale_config)}")
    print(f"Doc-to-code references added: {added_refs}")
    if stale_semantic_docs:
        print(f"STALE (changed, LLM nodes kept, need semantic re-extraction): {stale_semantic_docs}")
    print(f"Before: {len(old_ids)} nodes, {len(old.get('links', old.get('edges', [])))} links")
    print(f"After:  {G.number_of_nodes()} nodes, {G.number_of_edges()} edges, {len(communities)} communities")
    print(f"Nodes added: {len(new_ids - old_ids)}, removed: {len(old_ids - new_ids)}")
    OLD_SNAPSHOT.unlink(missing_ok=True)
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    finally:
        OLD_SNAPSHOT.unlink(missing_ok=True)
