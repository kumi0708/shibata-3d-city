# Shibata 3D developer guide

[English README](../README.en.md) · [日本語の開発ガイド](development.md)

## Start a local server

Use Node.js 24 and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev -- --port 5179 --strictPort
```

Open the [local viewer](http://localhost:5179/). Serve the files over HTTP so the browser can fetch the binary assets and imagery. If the port is busy, choose another and pass the matching URL to the browser checks.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [index.html](../index.html) | Japanese interface, menus, responsive layout and attribution |
| [src.js](../src.js) | Three.js setup, viewpoints, building loader, ground, sky and render loop |
| [details.js](../details.js) | Turret roofs and grilles, masonry, moat reflections and foliage |
| [environment.js](../environment.js) | Lighting and fog presets, seasons, snowfall and playback |
| [streets.js](../streets.js) | Road and railway geometry, vehicle routes and pedestrians |
| [public/](../public/) | Processed assets fetched at runtime |
| [dist/](../dist/) | Vite output. Edit the source files and rebuild to update it. |

## Add a viewpoint

Each entry in the viewpoint array in [src.js](../src.js) contains the label, target X and Z, camera offset X, camera height and camera offset Z. Coordinates are in meters. Positive X points east, Y points up and Z points south. Append this example to view City Hall from higher up.

```js
['市役所上空', 5, 228, 90, 160, 120]
```

This places the camera at (95, 160, 348). The go function also adjusts the castle target height and resets the train for the railway view. If you reorder entries, check the initial selection and the button indices in the browser checks.

## Asset formats

Building coordinates were converted from an Earth-centered frame to a local frame. Each building’s base was aligned to the flat urban ground. The repository includes processed web assets. The full conversion pipeline from the original 3D Tiles is not included.

| Asset | Contents |
| --- | --- |
| blocks0.gz / blocks1.gz | Central and outer building triangles grouped into spatial blocks for distance culling |
| 0.bin through 6.bin and matching WebP images | Photo-textured models with interleaved Float32 X, Y, Z, U, V vertices |
| center.jpg / wide.jpg | Aerial imagery used for ground and roof colors |
| ao.png | Grayscale approximation of shading around building bases |
| dem.bin / trees.bin | A Uint16 elevation grid for distant terrain and Int16 X, Z pairs for tree positions |
| routes.json | Width classes and coordinate sequences. The app reserves class 8 for railways. |

After gzip decompression, the first Uint32 gives the number of blocks N. The next N Uint32 values give triangle counts per block. Each triangle contains three Int16 XYZ vertices. Multiply the components by 0.25, 0.01 and 0.25 respectively to recover meters.

## Browser checks

With the development server running and Google Chrome installed, open another terminal.

```sh
node check.mjs http://localhost:5179/
node seasonal.mjs http://localhost:5179/
```

The first script captures the overview, castle and City Hall. The second captures five combinations of locations, seasons and lighting. Inspect /tmp/v*.jpg and /tmp/season*.jpg for blank frames, missing buildings, flickering windows or overlapping controls. The scripts capture screenshots without automatically comparing images.

## Build and deploy

```sh
npm run build
npx vite preview --port 4173
```

Open the [production preview](http://localhost:4173/) or the address printed by Vite if the port changes. GitHub Pages serves the root of the gh-pages branch. Documentation-only changes need just a push to main.

For an application release, maintainers with publishing access can commit the source changes, rebuild, restore the empty .nojekyll file and review the output before publishing.

```sh
touch dist/.nojekyll
git add -f dist
git diff --cached --stat
git commit -m "Update production build"
git push origin main
git subtree push --prefix dist origin gh-pages
```

After the Pages deployment finishes, check the same views on the [live site](https://kumi0708.github.io/shibata-3d-city/).
