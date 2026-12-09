---
title: "2024 Floods of Small Cities in RS, Brazil"
date: 2024-09-23T11:00:00+00:00
featured: 3
categories:
  - "Climate & Environment"
draft: false
aliases: ["/projects/floods-in-small-cities/", "/projects/floods-rs-2024/"]
summary: "A rapid geospatial diagnosis, built by a volunteer research task force, of which buildings the May 2024 floods reached in small cities of the Rio Pardo and Taquari valleys, delivered to regional decision-makers."
period: "2024"
location: "Rio Pardo Valley, Taquari Valley and Porto Alegre, Rio Grande do Sul, Brazil"
partners: "Volunteer task force of researchers; report delivered to public managers through COREDE Vale do Rio Pardo"
role: "Co-author of the technical report and the paper; responsible for the geospatial analysis that identified the urban areas and buildings reached by the flood."
data: ["IPH/UFRGS flood extent (6 May 2024)", "Google Open Buildings", "IBGE census tracts (2010, 2022) and addresses (CNEFE 2022)", "BrazilPop population points (2022)", "DAER-RS highways"]
tools: ["QGIS", "Python", "Spatial overlay analysis", "Documentary analysis of planning instruments"]
links:
  - title: "Paper (2025)"
    url: "https://www.rbgdr.net/revista/index.php/rbgdr/article/view/8020"
  - title: "Code on GitHub"
    url: "https://github.com/carolinafaccin/floods-br"
---

{{< lead >}}
In the weeks after the 2024 floods, how could researchers provide small municipalities with a fast, reliable picture of what was hit?
{{< /lead >}}

{{< facts >}}

## The challenge

In May 2024, Rio Grande do Sul faced the worst climate disaster in its history. Small cities in the Rio Pardo and Taquari valleys, many with limited technical staff, had to make emergency decisions without an overview of which neighborhoods and buildings had been reached by the water.

{{< fig src="/img/projects/floods-br/photo_arroio_do_meio.webp" alt="Aerial view of a riverside street covered in mud, lined with destroyed houses, collapsed metal roofs and piles of debris, with the river on the upper left" caption="The Navegantes neighborhood in Arroio do Meio, by the Taquari River, a month after the May 2024 flood." credit="Photo: Ricardo Stuckert/PR, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/), via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:06.06.2024_-_Visita_ao_bairro_de_Navegantes,_em_Arroio_do_Meio_(RS)_(53774452400).jpg)" >}}

## Approach

A volunteer task force of researchers came together to produce a technical report in a few weeks. I led the geospatial analysis, crossing the observed flood extent with building footprints, and the team reviewed the municipalities' existing planning instruments.

{{< flow title="Rapid flood-impact diagnosis" >}}
{{< step label="Flood extent" >}}
Observed flood area of 6 May 2024 (IPH/UFRGS)
{{< /step >}}
{{< step label="Exposure" >}}
Building footprints (Google Open Buildings) and 2010 census tracts (urban or rural)
{{< /step >}}
{{< step label="Overlay" >}}
Buildings inside the flood extent, mapped city by city
{{< /step >}}
{{< step label="Report" accent="true" >}}
Diagnosis and recommendations for public managers
{{< /step >}}
{{< /flow >}}

## Results

- **43,600 buildings** were reached by the floods in the two valleys: 26,633 in the Taquari valley and 16,967 in the Rio Pardo valley, 8.7% of all buildings and 11.6% of those in urban census tracts.
- **Small towns were hit hardest**: the flood reached about half the urban buildings of Marques de Souza (54%) and Muçum (51%), and more than 40% in Roca Sales, Cruzeiro do Sul and Estrela.
- City-scale maps for urban areas in both valleys (including Santa Cruz do Sul, Rio Pardo, Candelária, Lajeado, Estrela, Encantado, Muçum and Roca Sales) showing where flooded buildings concentrate.
- The analysis exposed fragile infrastructure (blocked roads, damaged bridges) and planning instruments that did not account for flood risk.

## Impact

The technical report was delivered directly to public managers through COREDE Vale do Rio Pardo, supporting emergency decision-making and the discussion on climate adaptation. The work was later published as a peer-reviewed article, which stresses that small cities need institutional support from state and federal governments and multi-scale policy coordination.

[Read the paper (EN/PT)](https://www.rbgdr.net/revista/index.php/rbgdr/article/view/8020): Detoni, Faccin, Silveira, Rorato & Machado (2025), *Extreme weather events and their socio-spatial impacts on small cities in Rio Grande do Sul, Brazil*.

I later rebuilt the analysis as an open, reproducible Python pipeline that reproduces the counts published in the paper, and then turned it into a general tool: [floods-br](https://github.com/carolinafaccin/floods-br) takes any flood extent in Brazil and returns, by census tract, neighborhood and municipality, the people, households, census addresses by kind (homes, schools, health facilities, shops) and buildings the water reached.

Run on Porto Alegre with the same flood extent of 6 May 2024, it finds **139,349 people (10.4% of the city)** living at addresses the water reached, along with 244 health facilities and 194 schools. Farrapos, Humaitá and Navegantes were entirely inside the flood extent; Sarandi had the most people reached (26,991, half the neighborhood). In the valleys, the water reached the homes of 63,656 people, up to four in ten residents in Muçum and Cruzeiro do Sul.

## Figures

Produced by the open pipeline above.

{{< fig src="/img/projects/floods-br/porto_alegre_map.webp" alt="Map of Porto Alegre with the flood extent of 6 May 2024 in peach along the Guaíba shore and the islands, census addresses reached in orange concentrated in Humaitá, Sarandi, Menino Deus and the Arquipélago, and health facilities and schools reached marked" caption="Porto Alegre: census addresses, health facilities and schools inside the flood extent." >}}

{{< fig src="/img/projects/floods-br/porto_alegre_reached.webp" alt="Two bar charts for Porto Alegre: people reached by neighborhood, led by Sarandi with 26,991 and Menino Deus with 19,166, and share of addresses reached by kind, from 24% of shops and offices to 11% of homes" caption="Porto Alegre: people reached by neighborhood and addresses reached by kind." >}}

{{< fig src="/img/projects/floods-br/valleys_map.webp" alt="Map of the Rio Pardo and Taquari valleys with the flood extent along the rivers and census addresses reached in orange, densest around Lajeado, Estrela, Encantado and Muçum, with health facilities and schools reached marked" caption="Rio Pardo and Taquari valleys: the same pipeline, with population and addresses." >}}

{{< fig src="/img/projects/floods-br/valleys_reached.webp" alt="Two bar charts for the valleys: people reached by municipality, led by Estrela with 11,156 (35%) and Venâncio Aires with 9,606, and share of addresses reached by kind, around 7 to 10% for most kinds" caption="Rio Pardo and Taquari valleys: people reached by municipality." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_region.webp" alt="Map of the Rio Pardo and Taquari valleys with the flood extent of 6 May 2024 along the rivers, flooded buildings in orange and boxes marking the seven town maps" caption="The flood in the two valleys, with the extent of the town maps." >}}

{{< fig src="/img/projects/floods-br/detoni2025_flooded_by_municipality.webp" alt="Two bar charts of flooded buildings per municipality, split into urban and rural census tracts: Estrela leads the Taquari valley with 6,495 and Venâncio Aires the Rio Pardo valley with 7,502" caption="Flooded buildings by municipality, urban and rural." >}}

{{< fig src="/img/projects/floods-br/detoni2025_share_flooded.webp" alt="Dot chart of the share of buildings flooded in urban and rural census tracts per municipality, with Marques de Souza, Muçum, Roca Sales, Cruzeiro do Sul and Estrela above 40% urban" caption="Share of buildings flooded, urban and rural census tracts." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_lajeado_estrela.webp" alt="Map of Lajeado, Estrela, Arroio do Meio and Cruzeiro do Sul with a wide flood area along the Taquari River and flooded buildings in orange in the riverside cores" caption="Lajeado, Estrela, Arroio do Meio and Cruzeiro do Sul." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_encantado_mucum.webp" alt="Map of Encantado, Roca Sales and Muçum with the flood following the Taquari River and flooded buildings concentrated in the riverside cores of the three towns" caption="Encantado, Roca Sales and Muçum." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_santa_cruz.webp" alt="Map of Santa Cruz do Sul and Vera Cruz with the flood along the Pardinho River west of the city and flooded buildings on its western edge" caption="Santa Cruz do Sul and Vera Cruz." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_rio_pardo.webp" alt="Map of Rio Pardo surrounded by the flood of the Jacuí and Pardo rivers, with flooded buildings in the southwest of the town" caption="Rio Pardo." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_candelaria.webp" alt="Map of Candelária with the flood along the Pardo River east of the town and flooded buildings along the river" caption="Candelária." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_marques_de_souza.webp" alt="Map of Marques de Souza and Travesseiro with the flood along the Forqueta River and flooded buildings in both towns" caption="Marques de Souza and Travesseiro." >}}

{{< fig src="/img/projects/floods-br/detoni2025_map_sinimbu.webp" alt="Map of Sinimbu with a narrow flood area along the Pardinho River and flooded buildings along the main street in the town center" caption="Sinimbu." >}}
