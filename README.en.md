# Explore Shibata in 3D

[日本語](README.md) · **English**　|　[**Open the interactive map**](https://kumi0708.github.io/shibata-3d-city/)　|　[Developer guide](docs/development.en.md)

Explore central Shibata, Niigata Prefecture, Japan, from just above street level to a bird’s-eye view. This Three.js map opens across the moat from Shibata Castle’s three-story turret. Select a place at the bottom of the screen to jump to the station district, the railway, or another landmark.

The map controls are in Japanese. The tables below match each label to its English meaning.

[![The castle turret, stone walls and pink trees reflected in the moat at dusk](docs/images/castle.jpg)](https://kumi0708.github.io/shibata-3d-city/)

| Building coverage | Unique building records | Viewpoints | Lighting and seasons |
| --- | --- | --- | --- |
| About 49.75 km² of central Shibata | 63,106 | 9 | 4 times of day × 4 seasons |

## A first tour

1. **Look up at the castle.** Drag sideways at 新発田城 to see the overlapping roofs and stonework. Choose 春・桜 (spring blossoms) and 夕暮れ (dusk) to see the reflections in the moat.
2. **Get your bearings.** Select 市街全景 and click the arrow at the upper right to face north. Zoom in to trace the streets between the castle and the station.
3. **Catch a train.** Select 羽越本線 to start a train near the station. Press 停止 to freeze the scene while you move the camera.
4. **Try a winter evening.** At 市役所, select 冬・雪 (winter snow) and 夜 (night) for snowfall and illuminated windows around City Hall.

| Downtown · Summer afternoon | Uetsu Main Line · Autumn dawn |
| --- | --- |
| ![Aerial view of central Shibata](docs/images/city.jpg) | ![Train passing the station in autumn](docs/images/rail.jpg) |
| **Station Avenue · Summer afternoon** | **City Hall · Winter night** |
| ![Street-level view with cars and pedestrians](docs/images/street.jpg) | ![Snow and lights around City Hall](docs/images/winter.jpg) |

## Controls

Open the map in a WebGL 2 browser. No installation or sign-in is needed. The map loads about 49 MB in stages. Selecting dawn or dusk downloads an additional sky texture.

| Action | Desktop | Touchscreen |
| --- | --- | --- |
| Orbit the view | Left drag | Drag with one finger |
| Move horizontally | Right drag or W, A, S, D | Slide two fingers |
| Zoom | Scroll or use ＋ and − | Pinch or use ＋ and − |
| Face north | Click the arrow at the upper right | Tap the arrow |
| Toggle automatic orbit | Click ↻ | Tap ↻ |
| Pause and resume the scene | 停止 and 再生 | Same buttons |

On a narrow screen, swipe the place names horizontally to reveal more destinations. The two menus appear above the destinations on phones and at the upper right on larger screens.

| Menu | Options in display order |
| --- | --- |
| Time of day | 朝焼け Dawn · 昼 Day · 夕暮れ Dusk · 夜 Night |
| Season | 春・桜 Spring blossoms · 夏・新緑 Summer greenery · 秋・紅葉 Autumn foliage · 冬・雪 Winter snow |

## Nine viewpoints

| Button | Destination | What to look for |
| --- | --- | --- |
| 市街全景 | City overview | Downtown blocks, farmland and distant mountains |
| 新発田城 | Shibata Castle | Roof tiles, window grilles, stone walls and reflections |
| 市役所 | City Hall | Photo-textured façades and surrounding blocks |
| 駅前 | Station area | The station district and the Iqnes Shibata complex |
| 羽越本線 | Uetsu Main Line | Railway tracks and a moving train |
| 駅前通り | Station Avenue | Sidewalks, lamps, cars and pedestrians |
| 蔵春閣 | Zōshunkaku | Roof geometry and the surrounding grounds |
| 表門 | Castle main gate | Another perspective on the castle |
| 歴史図書館 | History Library | The library exterior and neighboring buildings |

## What the model represents

**Mapped features.** Building positions, geometry and heights come from the 2025 PLATEAU release. Selected landmarks use photographs supplied with the models. Aerial imagery covers the ground, elevation data shapes the distant hills, and roads and tracks follow mapped centerlines.

**Estimated details.** Generic walls and windows, hip roofs on 5,336 low-rise buildings with roughly rectangular footprints, turret details, stone walls, parts of the moat, sidewalks and traffic signals are approximations. Tree positions are estimated from aerial image colors.

**Limitations.** The urban ground is flat. Coverage is concentrated in the city center. Different survey dates and alignments can cause overlaps. Weather, foliage, traffic and train movements are illustrative. Vehicles do not follow traffic rules or avoid collisions. The viewer is unsuitable for surveying, navigation or live transit information.

## Data and credits

| Source | Use |
| --- | --- |
| [Japan’s Ministry of Land, Infrastructure, Transport and Tourism, Project PLATEAU, Shibata FY2025](https://www.geospatial.jp/ckan/dataset/plateau-15206-shibata-shi-2025) | Converted building 3D Tiles from the LOD2 distribution, which includes LOD1 geometry |
| [Geospatial Information Authority of Japan (GSI) tiles](https://maps.gsi.go.jp/development/ichiran.html) | Processed seamless aerial imagery at zoom levels 16 and 18 and dem_png elevation tiles |
| [GSI experimental vector tiles](https://maps.gsi.go.jp/development/vt.html) | Extracted and joined road and railway centerlines. Road widths are estimated from width classes. |
| Poly Haven | Skies from [Kloppenheim 06](https://polyhaven.com/a/kloppenheim_06), [Spruit Sunrise](https://polyhaven.com/a/spruit_sunrise) and [Venice Sunset](https://polyhaven.com/a/venice_sunset). Masonry from [Stone Wall](https://polyhaven.com/a/stone_wall). |

The sky and stone textures were photographed elsewhere. Check each provider’s terms and attribution requirements before reusing assets.

## Run locally

These commands use Node.js 24 and npm. The repository includes processed assets, so you can launch the viewer without an API key or a separate source-data download.

```sh
git clone https://github.com/kumi0708/shibata-3d-city.git
cd shibata-3d-city
npm ci
npm run dev
```

Open the URL printed by Vite. The [developer guide](docs/development.en.md) covers adding viewpoints, asset formats, browser checks and deployment.

## Troubleshooting and feedback

- **Slow rendering.** Press 停止 and turn off automatic orbit. Camera controls and destination buttons remain available.
- **Blank screen.** Check WebGL 2 and hardware acceleration in your browser, then reload the page.
- **Misaligned buildings or roads.** [Open an issue](https://github.com/kumi0708/shibata-3d-city/issues) with the nearest viewpoint, viewing direction and what looks wrong. For rendering problems, include your device, browser and a screenshot if possible.
