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
