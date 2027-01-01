import {readFileSync, writeFileSync} from 'node:fs'
import {dirname, resolve, relative, isAbsolute} from 'node:path'
import {realpathSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {player} from './player.mjs'

function check(ok, message) {
  if (!ok) throw new Error(message)
}

function fields(obj, allowed) {
  check(obj && typeof obj === 'object' && !Array.isArray(obj), 'Expected an object')
  for (const key of Object.keys(obj)) check(allowed.includes(key), 'Unknown field ' + key)
}

function escape(value) {
  check(typeof value === 'string' && !/[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFE\uFFFF]/u.test(value), 'Invalid text')
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;').replaceAll('>', '&gt;')
}

function color(value) {
  check(/^(none|#[a-f0-9]{3}|#[a-f0-9]{6})$/i.test(String(value)) && typeof value === 'string', 'Expected hex color or none')
  return value
}

const geometry = {
  group: [], rect: ['width','height','rx'], circle: ['r'], ellipse: ['rx','ry'],
  path: ['d'], text: ['text','size','anchor'], line: ['x2','y2']
}
const motion = ['x','y','rotate','scale','scaleX','scaleY','opacity']

export function compile(scene, directory = '.') {
  fields(scene, ['title','width','height','duration','background','layers','audio','captions'])
  const {width, height, duration, layers, audio = [], captions = []} = scene
  check([width,height,duration].every(v => Number.isFinite(v) && v > 0), 'Invalid dimensions or duration')
  check(Array.isArray(layers) && layers.length, 'Expected layers')
  check(Array.isArray(audio) && Array.isArray(captions), 'Expected cue arrays')
  const within = t => Number.isFinite(t) && t >= 0 && t <= duration
  const tracks = []
  function draw(layer) {
    const type = layer?.type
    check(typeof type === 'string' && Object.hasOwn(geometry,type), 'Invalid layer type')
    fields(layer, ['type','fill','stroke','strokeWidth',...motion,...geometry[type],...(type === 'group' ? ['children'] : [])])
    const track = {}
    for (const key of motion) {
      if (layer[key] === undefined) continue
      const frames = Array.isArray(layer[key]) ? layer[key] : [[0,layer[key]]]
      let previous = -1
      check(frames.length, 'Empty track')
      for (const pair of frames) {
        check(Array.isArray(pair) && pair.length === 2, 'Expected [seconds,value]')
        const [t,v] = pair
        check(within(t) && t > previous && Number.isFinite(v), 'Invalid keyframe for ' + key)
        if (key === 'opacity') check(v >= 0 && v <= 1, 'Invalid opacity')
        previous = t
      }
      track[key] = frames
    }
    const id = tracks.push(track) - 1
    const tag = type === 'group' ? 'g' : type
    let attrs = ' id="layer' + id + '"'
    for (const key of ['fill','stroke']) if (key in layer) attrs += ' ' + key + '="' + color(layer[key]) + '"'
    for (const key of [...geometry[type],'strokeWidth']) {
      const v = layer[key]
      if (key === 'text') continue
      if (v === undefined && ['strokeWidth','size','anchor'].includes(key)) continue
      if (v === undefined && key === 'rx' && type === 'rect') continue
      if (key === 'd') check(typeof v === 'string' && /^[Mm][MmZzLlHhVvCcSsQqTtAaEe0-9.,+\s-]+$/.test(v), 'Invalid path')
      else if (key === 'anchor') check(['start','middle','end'].includes(v), 'Invalid anchor')
      else check(Number.isFinite(v) && (['x2','y2'].includes(key) || v >= 0), 'Invalid ' + key)
      const name = {size:'font-size',anchor:'text-anchor',strokeWidth:'stroke-width'}[key] ?? key
      attrs += ' ' + name + '="' + v + '"'
    }
    let inner = type === 'text' ? escape(layer.text) : ''
    if (type === 'group') {
      check(Array.isArray(layer.children), 'Expected group children')
      inner = layer.children.map(draw).join('')
    }
    return '<' + tag + attrs + '>' + inner + '</' + tag + '>'
  }
  const art = layers.map(draw).join('\n')
  let end = 0
  for (const c of captions) {
    fields(c,['start','end','text'])
    check(within(c.start) && within(c.end) && c.start >= end && c.end > c.start, 'Invalid or overlapping captions')
    escape(c.text)
    end = c.end
  }
  const clips = audio.map(c => {
    fields(c, ['at','gain',...('file' in c ? ['file'] : ['frequency','length'])])
    const {at = 0, gain = 0.25} = c
    check(within(at) && at < duration && Number.isFinite(gain) && gain >= 0 && gain <= 1, 'Invalid audio cue')
    if ('file' in c) {
      const base = realpathSync(directory)
      check(typeof c.file === 'string' && !isAbsolute(c.file) && /\.wav$/i.test(c.file), 'Expected relative WAV path')
      const file = realpathSync(resolve(base,c.file))
      const rel = relative(base,file)
      check(!rel.startsWith('..') && !isAbsolute(rel), 'WAV outside scene directory')
      const data = readFileSync(file)
      check(data.toString('ascii',0,4) === 'RIFF' && data.toString('ascii',8,12) === 'WAVE', 'Invalid WAV header')
      return {at,gain,data:data.toString('base64')}
    }
    check(Number.isFinite(c.frequency) && c.frequency >= 20 && c.frequency <= 20000, 'Invalid frequency')
    check(Number.isFinite(c.length) && c.length > 0 && at + c.length <= duration + 1e-9, 'Invalid sound length')
    return {...c,at,gain}
  })
  const config = JSON.stringify({duration,tracks,clips,captions}).replaceAll('<','\\u003c').replaceAll('>','\\u003e')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" font-family="sans-serif">
<title>${escape(scene.title ?? 'Haghiri SVG')}</title>
<rect width="100%" height="100%" fill="${color(scene.background ?? '#ffffff')}"/>
<g stroke-linecap="round" stroke-linejoin="round">${art}</g>
<text id="caption" x="50%" y="87%" text-anchor="middle" font-size="${height/21}" fill="white" stroke="black" stroke-width="${height/110}" paint-order="stroke"/>
<g id="control" role="button" tabindex="0" cursor="pointer" transform="translate(${width*.025} ${height*.92}) scale(${Math.min(height/500,width/1200)})">
<rect width="166" height="32" rx="16" fill="#101828" stroke="#ffffff"/>
<text id="label" x="83" y="22" font-size="16" fill="white" text-anchor="middle">Play</text>
</g>
<script><![CDATA[
(${player})(${config})
]]></script>
</svg>\n`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [, , input, output] = process.argv
    check(input && output && /\.svg$/i.test(output), 'Usage: node build.mjs scene.json output.svg')
    const svg = compile(JSON.parse(readFileSync(input,'utf8')), dirname(input))
    writeFileSync(output,svg,{flag:'wx'})
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
