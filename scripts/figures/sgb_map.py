"""Data of the interactive map ({{< sgb-map >}}) on the SGB susceptibility maps page.

Joins the catalog of sgb-susceptibility-br (docs/selecao.csv and docs/itens_rigeo.csv, next to
this repository in ~/Repositories) to the 2024 IBGE municipal boundaries, in the simplified
version published by geobr (IPEA), and writes one TopoJSON with every municipality of Brazil,
already projected (SIRGAS 2000 / Brazil Polyconic, EPSG:5880), in meters.

Properties, short to keep the file small:
  c  IBGE code     n  name     u  state (UF)
  d  date of the map (YYYY or YYYY-MM)     s  scale     h  RIGEO handle
  p  processes in the dataset, sum of the bits in PROCESSES
  r  on the SGB portal but not in the dataset: key of the reason in REASONS

Usage: python scripts/figures/sgb_map.py   (needs geopandas, pyarrow and Node.js, for mapshaper)
"""
import json
import subprocess
import tempfile
import urllib.request
from pathlib import Path

import geopandas as gpd
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
CATALOG = ROOT.parent / "sgb-susceptibility-br" / "docs"
OUT = ROOT / "assets" / "data" / "sgb-map.json"
MESH = ("https://github.com/ipea/geobr_prep_data/releases/download/v2.0.0/"
        "municipalities_2024_simplified.parquet")
MAPSHAPER = "mapshaper@0.8.37"
KEEP = "interval=600"        # simplification, in meters
QUANTIZATION = 15000         # about 300 m per step

PROCESSES = {"inundacao": 1, "enxurrada": 2, "movimento_massa": 4, "corrida_massa": 8,
             "bacias_corrida_enxurrada": 16}

# Coverage table of the sgb-susceptibility-br README, by IBGE code
REASONS = {
    "nozip": ["the item in RIGEO has no GIS files",
              "o item no RIGEO não tem os arquivos SIG"],
    "wrongzip": ["the item in RIGEO holds the GIS files of another municipality",
                 "o item no RIGEO traz os arquivos SIG de outro município"],
    "error": ["RIGEO returns an error when downloading the GIS files",
              "o RIGEO dá erro ao baixar os arquivos SIG"],
    "mdb": ["the GIS files are in a format that was not read (.mdb)",
            "os arquivos SIG estão num formato que não foi lido (.mdb)"],
    "nolink": ["the SGB portal lists the municipality without a link to the map",
               "o portal do SGB lista o município, mas sem link para a carta"],
    "novector": ["the GIS files do not include the susceptibility areas",
                 "os arquivos SIG não incluem as áreas de suscetibilidade"],
    "otherlink": ["the SGB portal links to the map of another municipality",
                  "o link do portal do SGB leva à carta de outro município"],
}
LEFT_OUT = {
    "3201001": "nozip", "4204558": "nozip", "4204806": "nozip", "3529005": "nozip",
    "1503101": "wrongzip", "1506708": "wrongzip", "4216800": "wrongzip", "3522158": "wrongzip",
    "4203709": "error", "4204509": "error", "3542602": "error",
    "1100379": "mdb", "1100049": "mdb", "1100098": "mdb",
    "3107109": "nolink", "5102504": "nolink", "3553609": "nolink",
    "3203346": "novector", "3547304": "novector",
    "3116001": "otherlink", "4220000": "otherlink",
}
# Presidente Nereu: RIGEO has 2006-06 as the date, but the citation of the same item says June 2026
DATES = {"4214102": "2026-06"}


def catalog():
    """One dict of properties per municipality on the SGB portal."""
    used = pd.read_csv(CATALOG / "selecao.csv", dtype=str)
    used = used[used["situacao"] == "usada"]
    items = pd.read_csv(CATALOG / "itens_rigeo.csv", dtype=str)
    scale = items.drop_duplicates("handle").set_index("handle")["escala"]
    out = {}
    for cd, g in used.groupby("cd_mun"):
        if g["handle"].nunique() > 1:
            raise SystemExit(f"{cd}: one map per theme, which the page does not show")
        r = g.iloc[0]
        bits = sum(PROCESSES[p] for p in set("|".join(g["processos"]).split("|")))
        out[cd] = {"n": r["nm_mun"], "d": DATES.get(cd, r["data_carta"]), "h": r["handle"], "p": bits}
        if isinstance(scale.get(r["handle"]), str):
            out[cd]["s"] = scale[r["handle"]]
    rows = items.set_index("cd_mun")
    for cd, reason in LEFT_OUT.items():
        if cd in out:
            raise SystemExit(f"{cd} is now in the dataset: take it out of LEFT_OUT")
        out[cd] = {"r": reason}
        if cd in rows.index and isinstance(rows.loc[cd, "handle"], str):
            out[cd] |= {"n": rows.loc[cd, "nm_mun"], "h": rows.loc[cd, "handle"], "d": rows.loc[cd, "data"][:7]}
    missing = {c for v in items["cd_mun"].dropna() for c in v.split("|")} - set(out)
    if missing:
        raise SystemExit(f"on the portal, but neither in the dataset nor in LEFT_OUT: {sorted(missing)}")
    return out


def main():
    maps = catalog()
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        urllib.request.urlretrieve(MESH, tmp / "mesh.parquet")
        mesh = gpd.read_parquet(tmp / "mesh.parquet")
        mesh["c"] = mesh["code_muni"].astype(int).astype(str)
        mesh = mesh[~mesh["c"].isin(["4300001", "4300002"])]  # Lagoa Mirim and Lagoa dos Patos
        if set(maps) - set(mesh["c"]):
            raise SystemExit(f"codes not in the boundaries: {sorted(set(maps) - set(mesh['c']))}")
        mesh = mesh.rename(columns={"name_muni": "n", "abbrev_state": "u"})[["c", "n", "u", "geometry"]].to_crs(5880)
        mesh.to_file(tmp / "mesh.json", driver="GeoJSON", COORDINATE_PRECISION=0, RFC7946="NO")
        subprocess.run(["npx", "--yes", MAPSHAPER, "-i", tmp / "mesh.json", "snap-interval=60", "-clean",
                        "-simplify", "visvalingam", "weighted", "keep-shapes", KEEP, "-clean",
                        "-o", tmp / "topo.json", "format=topojson", f"quantization={QUANTIZATION}"], check=True)
        topo = json.loads((tmp / "topo.json").read_text())
    name = next(iter(topo["objects"]))
    shapes = topo["objects"][name]["geometries"]
    if len(shapes) != len(mesh) or any(not g.get("arcs") for g in shapes):
        raise SystemExit("the simplification lost municipalities")
    for g in shapes:
        g["properties"] |= maps.get(g["properties"]["c"], {})
    # where to write the abbreviation of each state
    states = mesh.assign(geometry=mesh.simplify(2000).buffer(0)).dissolve("u").geometry
    main_part = states.map(lambda s: max(getattr(s, "geoms", [s]), key=lambda p: p.area))
    labels = {u: [round(v) for v in p.representative_point().coords[0]] for u, p in main_part.items()}
    n_in = sum("p" in m for m in maps.values())
    out = {"transform": topo["transform"], "arcs": topo["arcs"], "shapes": shapes, "states": labels, "reasons": REASONS}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(shapes)} municipalities, {n_in} in the dataset, "
          f"{len(maps) - n_in} left out, {OUT.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
