# Haghiri-SVG

Compile a JSON scene into one interactive animated SVG with local audio, captions and playback controls. The compiler uses Node.js 20+ built-ins. The player uses SVG and Web Audio. No package installation, model, server or network connection is required after checkout.

## Try it

```sh
node build.mjs examples/sonar.json sonar.svg
node --test test.mjs
```

Open the generated file directly in a modern browser tab and select **Play**. The sweep reaches east at one second and west at three seconds. Use the same button to pause, resume or replay. Keyboard activation works with Enter or Space. Image tags and many preview panes disable scripts. The CLI refuses to replace an existing file.

## Scene format

