import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {compile} from './build.mjs'

const scene = JSON.parse(readFileSync(new URL('examples/sonar.json',import.meta.url)))
test('compile a deterministic single document', () => {
  const svg = compile(scene)
  assert.equal(svg,compile(scene))
  assert.doesNotMatch(svg,/href=|fetch\(/)
  assert.match(svg,/role="button"/)
})

test('keep markup and CDATA terminators inside text', () => {
  const text = ']]></script><script>alert(1)</script>'
  const svg = compile({...scene,layers:[{type:'text',text}],captions:[{start:0,end:1,text}]})
  assert.equal(svg.split('<script>').length,2)
  assert.equal(svg.split(']]>').length,2)
  assert.match(svg,/&lt;script&gt;/)
})

test('reject invalid timing, attributes, paths and unknown properties', () => {
  for (const patch of [
    {duration:0}, {audio:[{at:4,frequency:400,length:1}]},
    {layers:[{type:'circle',r:5,x:[[1,0],[1,2]]}]},
    {layers:[{type:'path',d:'M0 0" onclick="alert(1)'}]},
    {layers:[{type:'text',text:'x',fill:'url(https://example.org)'}]},
    {captions:[{start:1,end:3,text:'a'},{start:2,end:4,text:'b'}]},
    {audio:[{file:'/outside.wav'}]}, {unexpected:1}
  ]) assert.throws(() => compile({...scene,...patch}))
})

test('audio timestamps drive transforms and captions even after skipped frames', async () => {
  const nodes = new Map()
  const document = {getElementById(id) {
    if (!nodes.has(id)) nodes.set(id,{
      setAttribute(k,v) { this[k] = v },
      addEventListener(k,v) { this[k] = v }
    })
    return nodes.get(id)
  }}
  let frame, clock
  const starts = []
  class AudioContext {
    constructor() { clock = this; this.currentTime = 10 }
    resume() {}
    createGain() {
      return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}
    }
    createOscillator() {
      return {frequency:{}, connect(node){ return node }, start(t){ starts.push(t) },stop(){}}
    }
  }
  const script = compile(scene).split('<![CDATA[')[1].split(']]>')[0]
  runInNewContext(script,{document,AudioContext,requestAnimationFrame(fn){ frame = fn }})
  await nodes.get('control').click()
  assert.deepEqual(starts,[11.08,13.08])
  clock.currentTime = starts[1]
  frame()
  assert.match(nodes.get('caption').textContent,/West/)
  assert.match(nodes.get('layer8').transform,/rotate\(180\)/)
  clock.currentTime += 1
  frame()
  assert.equal(nodes.get('label').textContent,'Replay')
})
