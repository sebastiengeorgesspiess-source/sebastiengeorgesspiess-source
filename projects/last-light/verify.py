"""Check local Cassiopeia A files. --download fetches missing prepared files from the published viewer."""
import argparse
import hashlib
import json
import pathlib
import urllib.request

base = "https://sebastienspiess.ch/letztes-licht/casa/"
root = pathlib.Path(__file__).resolve().parent / "casa"
manifest = json.loads((root / "observations.json").read_bytes())
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--download", action="store_true")
args = parser.parse_args()
images = manifest["images"]
assert [m["id"] for m in images] == [114, 1952, 4638, 9117, 10935, 14229, 14480, 19605, 19606]
for row in images + [manifest["mesh"]]:
    name = str(row["id"]) + ".acis" if "id" in row else "shell.vtkbin"
    if name != row["file"]:
        raise ValueError("Invalid filename")
    path = root / name
    if path.exists():
        raw = path.read_bytes()
    elif args.download:
        with urllib.request.urlopen(urllib.request.Request(base + name, headers={'User-Agent': 'LastLight-DataCheck/1.0 (+https://sebastienspiess.ch/letztes-licht/)'}), timeout=45) as response:
            raw = response.read(row["bytes"] + 1)
    else:
        raise SystemExit(f"Missing {name}. Run with --download to get the data.")
    if len(raw) != row["bytes"] or hashlib.sha256(raw).hexdigest() != row["digest"]:
        raise ValueError("Data mismatch for " + name)
    if "id" in row:
        pos = total = 0
        for _ in range(manifest["size"] ** 2):
            value = raw[pos]
            pos += 1
            if value & 128:
                value = (value & 127) | (raw[pos] << 7)
                pos += 1
            total += value
        if total != row["events"] or pos != len(raw):
            raise ValueError("Invalid image " + name)
    else:
        end = 0
        for layer in row["layers"]:
            if end != layer["offset"]:
                raise ValueError("Invalid layer")
            end += layer["vertices"] * 10 + layer["indices"] * 2
        if end != len(raw):
            raise ValueError("Invalid model")
    if not path.exists():
        with path.open("xb") as f:
            f.write(raw)
    print("OK", name)
