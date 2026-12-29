"""Check offline delivery against the source tree, without rebuilding or using a server."""
from argparse import ArgumentParser
from base64 import b64decode
import gzip
from hashlib import sha256
import json
from pathlib import Path
import re
from zipfile import ZipFile

from pack import INPUTS, NOTICES, QUICK_START, ROOT, modules, read


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify(path):
    with ZipFile(path) as archive:
        expected = ["campus-walk.html", "使用说明.txt", *NOTICES]
        require(archive.namelist() == expected, "Unexpected file or missing notice in offline package")
        require(archive.read(expected[1]).decode() == QUICK_START, "Outdated quick start")
        for name in NOTICES:
            require(archive.read(name) == (ROOT / name).read_bytes(), "Outdated " + name)
        html = archive.read(expected[0]).decode()

    require('© OpenStreetMap contributors' in html, "Missing data credit")
    for name in ("LICENSE", "vendor/three/LICENSE"):
        require(read(name) in html, "Missing embedded " + name)
    require(not re.search(r'<(?:script|img|link)\b[^>]*\b(?:src|href)="(?!data:)', html),
            "Offline HTML contains an external script, image or stylesheet")
    for sheet in re.findall(r'<link rel="stylesheet" href="\./([\w.-]+\.css)">', read("index.html")):
        require(read(sheet) in html, "Outdated stylesheet " + sheet)
    imports = json.loads(re.search(r'<script type="importmap">(.+?)</script>', html, re.S)[1])
    require(imports == {"imports": dict(modules())}, "Module sources differ from offline code")
    for key, (mime, name) in INPUTS.items():
        match = re.search('id="offline-' + key + r'">data:([^;]+);base64,([^<]+)<', html)
        require(match and match[1] == ("application/gzip" if key == "model" else mime),
                "Missing resource or incorrect MIME type for " + name)
        data = b64decode(match[2], validate=True)
        if key == "model":
            data = gzip.decompress(data)
        require(data == (ROOT / name).read_bytes(), "Outdated embedded " + name)
        print(name, len(data), sha256(data).hexdigest())
    print(len(imports["imports"]), "modules and offline resources verified in", path.name)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, nargs="?", default=ROOT / "downloads/campus-walk.zip")
    verify(parser.parse_args().file)
