# Haghiri-SVG

Compile a JSON scene into one interactive animated SVG with local audio, captions and playback controls. The compiler uses Node.js 20+ built-ins. The player uses SVG and Web Audio. No package installation, model, server or network connection is required after checkout.

## Try it

```sh
node build.mjs examples/sonar.json sonar.svg
node --test test.mjs
```

Open the generated file directly in a modern browser tab and select **Play**. The sweep reaches east at one second and west at three seconds. Use the same button to pause, resume or replay. Keyboard activation works with Enter or Space. Image tags and many preview panes disable scripts. The CLI refuses to replace an existing file.

Explore [Nectar](examples/nectar/), a butterfly animation with a procedural generator, editable JSON, standalone SVG and [MP4 preview](examples/nectar/nectar.mp4).

## Scene format

Use positive numeric width and height in SVG units and duration in seconds. Add a nonempty layers array in drawing order. Optional fields are title, background (defaults to white), audio and captions. See [the complete scene](examples/sonar.json).

| Layer type | Geometry in local coordinates |
| --- | --- |
| group | children array with local origin at (0,0) |
| circle | r |
| ellipse | rx, ry |
| rect | width, height, optional rx |
| line | x2, y2 from the origin |
| path | d string starting with M or m |
| text | text string, optional size and anchor (start, middle or end) |

Use fill, stroke and strokeWidth for styling. Colors accept three or six hexadecimal digits after #, or none. SVG defaults apply, so specify a stroke on lines. Fonts use the browser's sans-serif family. Use trusted local scenes and valid SVG path geometry. The compiler checks the path alphabet but does not implement the entire path grammar.

### Motion

Each layer accepts x, y, rotate (degrees), scale, scaleX, scaleY and opacity (0–1). Use a number or a list of [seconds, value] pairs in strictly increasing time order. Values interpolate linearly and hold outside the keyed interval. Scale is applied first, followed by rotation around local zero and translation. Nest a shape inside a group to put the pivot at a hinge.

### Audio and captions

```json
{
  "audio": [
    {"file":"voice.wav","at":0,"gain":0.8},
    {"frequency":840,"at":1,"length":0.4,"gain":0.1}
  ],
  "captions": [{"start":0,"end":1.5,"text":"First contact"}]
}
```

Use browser-decodable RIFF WAV recordings under the scene directory. PCM WAV is recommended. The complete file is embedded as base64, including any metadata. Only share recordings you intend to distribute. The browser decodes clips before starting playback. Large recordings increase file size and memory use.

An audio cue takes either file or frequency in Hz (20–20000) with a positive length in seconds. Default at is zero and default gain is 0.25 (range 0–1). Tones decay exponentially and must fit the scene. WAVs stop at the scene boundary. Overlapping cues mix, so reserve headroom. Captions must be ordered and non-overlapping. Each is a single line visible from start inclusive to end exclusive.

### Timing and scope

The player schedules sound against AudioContext.currentTime. Each frame samples the same clock, so dropped frames skip ahead. Pausing suspends the context. The output contains JavaScript and is intended for standalone playback. This is an independent scene compiler inspired by [Qwen-SVG](https://github.com/QwenLM/Qwen-SVG). It does not generate imagery from prompts or implement the Qwen audio codec.

[Companion Codex skill](https://github.com/prp-e/Haghiri-SVG-Skill) · [MIT license](LICENSE)
