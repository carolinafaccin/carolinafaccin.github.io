---
title: "BrazilPop: Population and Address Grids"
weight: 1
period: "2010, 2022"
summary: "Population and address grids for all of Brazil, at 30 m, 100 m and 1 km, from the 2010 and 2022 censuses."
dataset:
  authors: "Possantti, I.; **Faccin, C. R.** (2026)"
  coverage: "Brazil"
  years: "2010, 2022"
  format: "GeoTIFF; 30 m, 100 m and 1 km grids"
  license: "CC BY 4.0"
  doi: "10.5281/zenodo.22918300"
  code: "https://github.com/iporepos/build-brazilpop"
  code_extension: "https://github.com/carolinafaccin/brazilpop"
---

Raster grids (GeoTIFF) covering all of Brazil with population estimates and address counts for the 2010 and 2022 censuses, derived from the national address register (CNEFE/IBGE). Population is allocated to addresses by dasymetric disaggregation of census tract totals. Layers come in three groups: population, address type and household subtype.

The grids are being extended back to the 1991 and 2000 censuses, on the same three grids and with the same layer names, so the four censuses can be compared cell by cell. The code of the extension and its validation against the census are on GitHub; the 1991 and 2000 grids will be published on Zenodo.

{{< dataset-links >}}

{{< fig src="/img/datasets/brazilpop/population_2010.webp" alt="Map of Brazil in 1 km cells shaded from light to dark orange by people per square kilometer: dense along the coast, the South and Southeast and the large cities, sparse threads along the Amazon rivers; two zooms show São Paulo and Porto Alegre cell by cell" caption="Population in 2010, people per km² (Brazil averaged over 3 × 3 km; zooms at 1 km)." >}}

{{< dataset >}}
