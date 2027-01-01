// This function is embedded verbatim. Keep it independent of module scope.
export function player({duration,tracks,clips,captions}) {
  const get = id => document.getElementById(id)
  const nodes = tracks.map((_,i) => get('layer'+i))
  const button = get('control')
  const label = get('label')
  let context, origin, state = 'Play'
  function display(name) {
    state = name
    label.textContent = name
    button.setAttribute('aria-label',name)
  }
  function paint(t) {
    tracks.forEach((track,i) => {
      function sample(key, fallback = 0) {
        const frames = track[key]
        if (!frames) return fallback
        const j = frames.findIndex(([time]) => time >= t)
        if (j < 0) return frames[frames.length-1][1]
        if (j === 0) return frames[0][1]
        const [a,x] = frames[j-1], [b,y] = frames[j]
        return x + (y-x)*(t-a)/(b-a)
      }
      const s = sample('scale',1)
      const transform = 'translate('+sample('x')+' '+sample('y')+') rotate('+sample('rotate')+') scale('+s*sample('scaleX',1)+' '+s*sample('scaleY',1)+')'
      nodes[i].setAttribute('transform',transform)
      nodes[i].setAttribute('opacity',sample('opacity',1))
    })
    get('caption').textContent = captions.find(c => t >= c.start && t < c.end)?.text ?? ''
  }
  function tick() {
    if (state !== 'Pause') return
    const t = Math.max(0,context.currentTime-origin)
    paint(Math.min(t,duration))
    if (t >= duration) display('Replay')
    else requestAnimationFrame(tick)
  }
  async function activate() {
    if (state === 'Loading') return
    const before = state
    display('Loading')
    try {
      if (before === 'Pause') {
        await context.suspend()
        display('Resume')
        return
      }
      context ??= new AudioContext()
      await context.resume()
      if (before !== 'Resume') {
        await Promise.all(clips.map(async c => {
          if (c.data && !c.buffer) {
            const bytes = Uint8Array.from(atob(c.data), ch => ch.charCodeAt(0))
            c.buffer = await context.decodeAudioData(bytes.buffer)
          }
        }))
        origin = context.currentTime + 0.08
        for (const c of clips) {
          const start = origin + c.at
          const source = c.buffer ? context.createBufferSource() : context.createOscillator()
          const level = context.createGain()
          if (c.buffer) {
            source.buffer = c.buffer
            level.gain.value = c.gain
          } else {
            source.frequency.value = c.frequency
            level.gain.setValueAtTime(0,start)
            level.gain.linearRampToValueAtTime(c.gain,start+Math.min(.008,c.length/2))
            level.gain.exponentialRampToValueAtTime(.00001,start+c.length)
          }
          source.connect(level).connect(context.destination)
          source.start(start)
          source.stop(Math.min(origin+duration,start+(c.length ?? c.buffer.duration)))
        }
      }
      display('Pause')
      tick()
    } catch (error) {
      console.error(error)
      await context?.close()
      context = null
      display('Retry audio')
    }
  }
  button.addEventListener('click',activate)
  button.addEventListener('keydown',event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) activate()
    }
  })
  paint(0)
  display('Play')
}
