---
title: "BrazilPop: grades de população e de endereços"
weight: 1
period: "2010, 2022"
summary: "Grades de população e de endereços de todo o Brasil, em 30 m, 100 m e 1 km, a partir dos censos de 2010 e 2022."
dataset:
  authors: "Possantti, I.; **Faccin, C. R.** (2026)"
  coverage: "Brasil"
  years: "2010, 2022"
  format: "GeoTIFF; grades de 30 m, 100 m e 1 km"
  license: "CC BY 4.0"
  doi: "10.5281/zenodo.22918300"
  code: "https://github.com/iporepos/build-brazilpop"
  code_extension: "https://github.com/carolinafaccin/brazilpop"
---

Grades raster (GeoTIFF) de todo o Brasil com estimativas de população e contagens de endereços dos censos de 2010 e 2022, a partir do Cadastro Nacional de Endereços para Fins Estatísticos (CNEFE/IBGE). A população é distribuída pelos endereços por desagregação dasimétrica dos totais dos setores censitários. As camadas formam três grupos: população, tipo de endereço e subtipo de domicílio.

As grades estão sendo estendidas para trás, até os censos de 1991 e 2000, nas mesmas três grades e com os mesmos nomes de camada, para que os quatro censos possam ser comparados célula a célula. O código da extensão e a validação contra o censo estão no GitHub; as grades de 1991 e 2000 serão publicadas no Zenodo.

{{< dataset-links >}}

{{< fig src="/img/datasets/brazilpop/population_2010.webp" alt="Mapa do Brasil em células de 1 km coloridas do laranja claro ao escuro pela população por quilômetro quadrado: denso no litoral, no Sul e Sudeste e nas grandes cidades, rarefeito em fios ao longo dos rios da Amazônia; dois recortes mostram São Paulo e Porto Alegre célula a célula" caption="População em 2010, habitantes por km² (Brasil em média de 3 × 3 km; recortes em 1 km)." >}}

{{< dataset >}}
