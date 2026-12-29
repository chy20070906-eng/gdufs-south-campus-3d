"""Extract the teaching-area subset from a local OSM API 0.6 XML map."""

import argparse
from datetime import date, datetime, timezone
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET


BBOX = "113.3800,23.0580,113.4000,23.0740"
LON, LAT = 113.3925, 23.0668
DEFAULT_OUTPUT = Path(__file__).resolve().parents[1] / "data" / "campus.json"

# Only these features enter the model. No residential buildings or POIs.
AREAS = [
    ("A", "building", "way/1410412694"),
    ("B", "building", "relation/19299171"),
    ("C", "building", "way/1410412691"),
    ("D", "building", "relation/19299170"),
    ("teaching", "building", "relation/4105730"),
    ("lab", "building", "relation/4105911"),
    ("library", "building", "way/307250998"),
    ("hall", "building", "way/307250997"),
    ("art", "building", "way/1389970391"),
    ("b8", "building", "way/651642991"),
    ("AB", "bridge", "way/1410412692"),
    ("CD", "bridge", "way/1410412690"),
    ("lake", "water", "relation/19177031"),
]
# Inclusive OSM node IDs instead of fragile array indices. None uses the full way.
ROADS = {
    1389859458: (12864943178, 12864943141),
    1389880224: (12865122231, 12865122243),
    1389981429: None,
    1389981430: None,
    1389981431: None,
    1389981432: (12865982374, 12866752417),
}
# Survey anchors and paths remain separate from building polygons. In
# particular, a point is not evidence of the dimensions of a shop or gate.
POINTS = {
    "southwest": (12866752417, "barrier", "gate"),
    "copy": (12958944874, "shop", "copyshop"),
    "crossing": (13341705183, "highway", "crossing"),
}
FOOTWAYS = (1410302044, 1410302050)

# Linearize WGS84 at the local origin using prime vertical and meridian radii.
A = 6_378_137.0
F = 1 / 298.257223563
E2 = F * (2 - F)
PHI = math.radians(LAT)
W = math.sqrt(1 - E2 * math.sin(PHI) ** 2)
DX = math.radians(A * math.cos(PHI) / W)
DY = math.radians(A * (1 - E2) / W**3)


def local_xy(node):
    return [round((float(node.attrib["lon"]) - LON) * DX, 2),
            round((float(node.attrib["lat"]) - LAT) * DY, 2)]


def refs(way):
    return [int(nd.attrib["ref"]) for nd in way.findall("nd")]


def ring(parts, nodes, clockwise=False):
    """Join consecutive ways by shared endpoints. Each call expects a single ring."""
    chain, *unused = parts
    chain = chain.copy()
    while unused:
        for i, part in enumerate(unused):
            if chain[-1] == part[-1]:
                part = part[::-1]
            if chain[-1] == part[0]:
                chain.extend(part[1:])
                unused.pop(i)
                break
        else:
            raise ValueError("Disconnected ways. Review the selected OSM relation.")
    if chain[0] != chain[-1] or len(chain) < 4:
        raise ValueError(f"Unclosed or degenerate ring starting at node {chain[0]}")
    points = [nodes[n] for n in chain[:-1]]
    area2 = sum(x * v - y * u for (x, y), (u, v) in zip(points, points[1:] + points[:1]))
    if not area2 or len(set(map(tuple, points))) != len(points):
        raise ValueError(f"Degenerate ring starting at node {chain[0]}")
    if (area2 < 0) != clockwise:
        points.reverse()
    return points


def extract(path, retrieved):
    root = ET.parse(path).getroot()
    bounds = root.find("bounds")
    keys = ("minlon", "minlat", "maxlon", "maxlat")
    if bounds is None or [float(bounds.attrib[k]) for k in keys] != list(map(float, BBOX.split(","))):
        raise ValueError(f"Expected an OSM API XML map for bbox={BBOX}")

    nodes = {int(n.attrib["id"]): local_xy(n) for n in root.findall("node")}
    objects = {f"{e.tag}/{e.attrib['id']}": e for e in root if e.tag in ("way", "relation")}
    features = []
    selection = AREAS + [(f"r{i}", "road", f"way/{i}") for i in ROADS]
    for key, kind, osm in selection:
        obj = objects[osm]
        tags = {t.attrib["k"]: t.attrib["v"] for t in obj.findall("tag")}
        feature = {
            "id": key, "name": tags.get("name", ""), "kind": kind,
            "osm": osm, "version": int(obj.attrib["version"]),
            "levels": int(tags["building:levels"]) if "building:levels" in tags else None,
            "ways": [], "holes": [],
        }
        if kind == "road":
            if tags.get("highway") != "service":
                raise ValueError(f"Review change to {osm}")
            line = refs(obj)
            limits = ROADS[int(obj.attrib["id"])]
            if limits:
                start, end = map(line.index, limits)
                if start >= end:
                    raise ValueError(f"Review endpoint order for {osm}")
                line = line[start:end + 1]
            feature["endNodes"] = [line[0], line[-1]]
            feature["outer"] = [nodes[n] for n in line]
        elif obj.tag == "way":
            feature["outer"] = ring([refs(obj)], nodes)
        else:
            outer_parts = []
            for member in obj.findall("member"):
                role = member.attrib["role"]
                if member.attrib["type"] != "way" or role not in ("inner", "outer"):
                    raise ValueError(f"Review unsupported member in {osm}")
                way_id = "way/" + member.attrib["ref"]
                way = objects[way_id]
                feature["ways"].append({
                    "osm": way_id, "version": int(way.attrib["version"]), "role": role,
                })
                if role == "outer":
                    outer_parts.append(refs(way))
                else:
                    # Each courtyard in this selection is a single closed way.
                    feature["holes"].append(ring([refs(way)], nodes, clockwise=True))
            feature["outer"] = ring(outer_parts, nodes)
        features.append(feature)

    anchors = {}
    for key, (number, field, expected) in POINTS.items():
        node = root.find(f"node[@id='{number}']")
        tags = {t.get("k"): t.get("v") for t in node.findall("tag")}
        if tags.get(field) != expected:
            raise ValueError("Review point " + key)
        anchors[key] = {
            "osm": f"node/{number}", "version": int(node.get("version")),
            "point": nodes[number],
            "tags": {k: tags[k] for k in ("name", "alt_name", field, "access", "entrance") if k in tags},
        }
    paths = []
    for number in FOOTWAYS:
        way = objects[f"way/{number}"]
        tags = {t.get("k"): t.get("v") for t in way.findall("tag")}
        if tags.get("highway") != "footway":
            raise ValueError(f"Review footway {number}")
        paths.append({
            "osm": f"way/{number}", "version": int(way.get("version")),
            "line": [nodes[i] for i in refs(way)],
            "tags": {k: tags[k] for k in ("highway", "layer", "informal") if k in tags},
        })
    return {
        "source": {
            "attribution": "© OpenStreetMap contributors",
            "copyright": "https://www.openstreetmap.org/copyright",
            "license": "ODbL-1.0",
            "licenseUrl": "https://opendatacommons.org/licenses/odbl/1-0/",
            "url": f"https://api.openstreetmap.org/api/0.6/map?bbox={BBOX}",
            "retrieved": retrieved.isoformat(),
            "changes": "Selected features, trimmed roads, assembled rings and projected to local metres.",
        },
        "coordinates": {
            "originLonLat": [LON, LAT], "axes": ["east", "north"], "unit": "m",
            "method": "First-order WGS84 local approximation at origin, rounded to 0.01 m",
            "metresPerDegree": [round(DX, 6), round(DY, 6)],
        },
        "features": features, "anchors": anchors, "footways": paths,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("xml", type=Path, help="OSM XML map, bbox=" + BBOX)
    parser.add_argument("--retrieved", type=date.fromisoformat,
                        help="YYYY-MM-DD, defaults to XML file modification date (UTC)")
    parser.add_argument("-o", "--output", default=DEFAULT_OUTPUT, type=Path)
    args = parser.parse_args()
    day = args.retrieved or datetime.fromtimestamp(args.xml.stat().st_mtime, timezone.utc).date()
    data = extract(args.xml, day)
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
