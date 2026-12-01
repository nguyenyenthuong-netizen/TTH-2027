#!/usr/bin/env python3
"""E01 audit helper. Run in a full local clone with Node and unzip.
Default: verify in isolated copy, never change repository.
--stage-dir: retain candidate ZIP/build.mjs in a NEW external directory only.
Do not replace source until the pre-change browser baseline is recorded.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import zipfile
import zlib

def sha(b):
    return hashlib.sha256(b).hexdigest()

def build(src, out):
    subprocess.run(["node", str(src / "build.mjs"), str(out)], check=True)
    return (out / "index.html").read_bytes()

def consolidate(src):
    p = src / "build.mjs"
    raw = p.read_bytes()
    text = raw.decode("utf-8")
    pattern = r"const ops=JSON\.parse\(inflateSync\(Buffer\.from\(\[\n(.*?)\n\]\.join\(''\),'base64'\)\)\.toString\('utf8'\)\);"
    m = re.search(pattern, text, re.S)
    if not m or len(re.findall(pattern, text, re.S)) != 1:
        raise ValueError("Unknown or already consolidated patch block")
    chunks = re.findall(r"'([A-Za-z0-9+/=]+)'", m.group(1))
    if not chunks:
        raise ValueError("No encoded patch chunks")
    ops = json.loads(zlib.decompress(base64.b64decode("".join(chunks), validate=True)))
    z = src / "website.zip"
    with zipfile.ZipFile(z) as f:
        old = f.read("index.html")
        old_hash = re.search(r"sha\(previous\)!=='([0-9a-f]{64})'", text)
        new_hash = re.search(r"digest!=='([0-9a-f]{64})'", text)
        new_len = re.search(r"data\.length!==(\d+)", text)
        if not old_hash or not new_hash or not new_len or sha(old) != old_hash[1]:
            raise ValueError("Unexpected base SHA or build structure")
        pieces = []
        for op in ops:
            if isinstance(op, list):
                if len(op) != 2 or any(type(x) is not int or x < 0 for x in op):
                    raise ValueError("Invalid patch slice")
                start, size = op
                if start + size > len(old):
                    raise ValueError("Out-of-bounds patch")
                pieces.append(old[start:start + size])
            else:
                pieces.append(base64.b64decode(op, validate=True))
        data = b"".join(pieces)
        if sha(data) != new_hash[1] or len(data) != int(new_len[1]):
            raise ValueError("Patched base differs from build contract")
        candidate = src / "website.candidate.zip"
        with zipfile.ZipFile(candidate, "w") as out:
            out.comment = f.comment
            for info in f.infolist():
                out.writestr(info, data if info.filename == "index.html" else f.read(info))
    with zipfile.ZipFile(candidate) as f:
        if f.testzip() is not None or f.read("index.html") != data:
            raise ValueError("Candidate ZIP integrity failure")
    start = text.index("const previous=")
    end = text.index("const destination=", start)
    replacement = (
        "const data=execFileSync('unzip',['-p',join(base,'website.zip'),'index.html'],{maxBuffer:64*1024*1024});\n"
        "const sha=x=>createHash('sha256').update(x).digest('hex');\n"
        "const digest=sha(data);\n"
        + f"if(data.length!=={len(data)}||digest!=='{sha(data)}')throw Error('Website release checksum mismatch');\n"
    )
    patched = text[:start] + replacement + text[end:]
    patched = patched.replace("import { inflateSync } from 'node:zlib';\n", "")
    candidate.replace(z)
    p.write_bytes(patched.encode("utf-8"))
    return {"old_base_sha256": sha(old), "consolidated_base_sha256": sha(data), "base_bytes": len(data)}

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("repo", type=Path)
    ap.add_argument("--stage-dir", type=Path)
    args = ap.parse_args()
    repo = args.repo.resolve()
    rel = Path("pages-overrides/catalog/kien-truc-thuong-hieu-final")
    src = repo / rel
    if not (src / "website.zip").is_file():
        raise SystemExit("Full source archive required")
    if args.stage_dir:
        stage = args.stage_dir.resolve()
        if stage.exists() or stage == repo or repo in stage.parents:
            raise SystemExit("Stage directory must be new and outside the repository")
    with tempfile.TemporaryDirectory(prefix="tth-e01-") as td:
        tmp = Path(td)
        clone = tmp / "repo"
        # Preserve relative imports; never mutate the original clone.
        shutil.copytree(repo, clone, ignore=shutil.ignore_patterns(".git", "node_modules", "dist", ".next"))
        work = clone / rel
        before = build(work, tmp / "before")
        result = consolidate(work)
        after = build(work, tmp / "after")
        if before != after:
            raise SystemExit(f"FAIL: output changed {sha(before)} -> {sha(after)}. No candidate exported.")
        result.update(output_sha256=sha(after), output_bytes=len(after), byte_identical=True,
                      browser_regression="NOT RUN", source_changed=False)
        if args.stage_dir:
            stage.mkdir(parents=True, exist_ok=False)
            for name in ("website.zip", "build.mjs"):
                shutil.copy2(work / name, stage / name)
            (stage / "E01_SHA.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        print(json.dumps(result, indent=2))

if __name__ == "__main__":
    main()
