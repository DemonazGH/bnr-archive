# Geography of the archive

The map uses a modern physical reference layer. It does not show political borders, a claimed territory, recognition by other states or administrative control. A line connects documented stops in sequence and does not specify the road or means of transport.

The public-domain vector data comes from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), [release 5.1.2](https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson). Local extracts are part of the repository. No tile server, account, API key or geographic service is required.

- `europe.json` contains the land and lake outlines from `ne_50m_land` and `ne_50m_lakes`, and the major river lines from `ne_50m_rivers_lake_centerlines` (feature class River, scale rank up to 5).
- For each layer the geometry was clipped to −28°…74° E and 25°…78° N, dissolved and simplified with a tolerance of 0.045°. Polygon components of 0.012 square degrees or less and collapsed line segments were removed. The outer polygon rings are clockwise for D3 spherical projections. Coordinates are rounded to 0.001°.
- In `locations.json`, `point` is an approximate city centre from `ne_10m_populated_places_simple` in longitude, latitude order. The `camera` entries set the central longitude, latitude and projection scale on a reference canvas of 960 × 620. City IDs and the first year of each period appear in public links.
- An episode links a city to an explicit event ID in `events.json`. People links are a curated subset of that event’s mentions. The same event can appear at multiple stops. Its source codes, date and reliability labels come from the event record. When adding a city, check the references, the period, both language labels and the corresponding map view.
