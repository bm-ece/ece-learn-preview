"""Audit the source headings against the seven original LaTeX ZIP archives (not stored in this repo).
Usage: python tests/verify-course-alignment.py /path/to/archives
"""
import json
import re
import subprocess
import sys
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
archives = sorted(Path(sys.argv[1]).glob("*.zip"))
assert len(archives) == 7, "Provide exactly seven chapter archives"
data = json.loads(subprocess.check_output(
    ["node", "-e", 'global.window={};require("./courses/linux/concepts/data.js");require("./courses/linux/lessons/data.js");require("./courses/linux/practice/data.js");for(let p=1;p<=7;p++)require("./courses/linux/practice/p"+p+".js");console.log(JSON.stringify({concepts:window.ECE_CONCEPTS,alignment:window.ECE_LINUX_DATA.alignment,practice:window.ECE_PRACTICE}))'],
    cwd=root,
))
def normalize(s):
    s = s.replace("\\&", "&").replace("~", " ")
    for _ in range(3):
        s = re.sub(r"\\[A-Za-z]+\{([^{}]*)\}", r"\1", s)
    return s.strip()

headers = {}
for part, archive in enumerate(archives, 1):
    assert f"chapitre{part}_" in archive.name, f"Unexpected order: {archive.name}"
    with zipfile.ZipFile(archive) as z:
        source = z.read("main.tex").decode()
    lines = []
    for line in source.splitlines():
        m = re.match(r"^\s*\\(chapter|section|subsection|subsubsection)\*?\{(.*)\}\s*$", line)
        if not m:
            continue
        name = normalize(m[2])
        if m[1] == "section" and name.startswith("Lab "):
            break
        lines.append((m[1], name))
    headers[part] = lines

assert len(data["alignment"]) == 79 and len(data["concepts"]) == 42
for a in data["alignment"]:
    section = None
    found = False
    for kind, title in headers[a["part"]]:
        if kind == "section":
            section = title
        if section == a["section"] and title == a["subsection"]:
            found = True
    assert found, f"Unmatched practical source: {a}"
for c in data["concepts"]:
    headings = {title for _, title in headers[c["part"]]}
    for source in [c["source"], *c["additionalSources"]]:
        assert source in headings, f"Unmatched concept source {c['id']}: {source}"
print("PASS: 79 practical cards and 42 concept cards reference real pre-Lab headings in the seven courses.")

assert len(data["practice"]) == 490
concepts = {c["id"]: c for c in data["concepts"]}
for q in data["practice"]:
    source = q.get("source", concepts[q["concept"]]["source"])
    headings = {title for _, title in headers[q["part"]]}
    assert source in headings, f"Unmatched question source {q['id']}: {source}"
print("PASS: 490 formative questions reference pre-Lab course headings.")
