# Nectar

[Watch or download the MP4](nectar.mp4) · [Standalone SVG](nectar.svg) · [Scene JSON](nectar.json) · [Generator](garden.mjs)

Two butterflies hover over a flower cluster and take flight in this silent five-second scene. The MP4 shows the animation at 1316 × 720 and 30 fps. For interactive playback, download the SVG, open it directly in a browser tab and press **Play**. GitHub previews may disable scripting.

## Rebuild locally

Run these commands from the repository root with Node.js 20 or newer. The compiler requires a fresh output filename.

```sh
node build.mjs examples/nectar/nectar.json preview.svg
```

To regenerate the JSON without overwriting the checked-in scene, use a new working directory.

```sh
mkdir nectar-preview
cd nectar-preview
node ../examples/nectar/garden.mjs
node ../build.mjs nectar.json preview.svg
```

