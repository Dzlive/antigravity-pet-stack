// SPDX-License-Identifier: GPL-3.0-only
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { tmpdir } = require('node:os')
const { execFileSync } = require('node:child_process')
const { Script } = require('node:vm')
const { editions } = require('../build.cjs')
const { version, license } = require('../package.json')
const root = path.resolve(__dirname,'..')
const read = file => fs.readFileSync(file,'utf8')
const readJSON = file => JSON.parse(read(file))
const release = 'docs/RELEASE-v'+version+'.md'
assert.equal(license, 'GPL-3.0-only')
assert.match(read(path.join(root,'LICENSE')), /GNU GENERAL PUBLIC LICENSE\s+Version 3, 29 June 2007/)
for (const file of ['README.md','CREDITS.md','CHANGELOG.md','SECURITY.md','DISCLAIMER.md','docs/BUILD.md','docs/INSTALL.md',release]) {
  const text = read(path.join(root,file))
  if (['README.md','CHANGELOG.md',release].includes(file)) assert.ok(text.includes('v'+version),file)
  for (const [,link] of text.matchAll(/(?:\]\(|src=")([^"\s)]+)/g)) {
    if (!/^https:\/\//.test(link)) {
      assert.ok(fs.existsSync(path.resolve(root,path.dirname(file),link.split('#')[0])),file+' → '+link)
    }
  }
}
function list(dir) {
  return fs.readdirSync(dir,{recursive:true}).filter(name=>{
    const stat = fs.lstatSync(path.join(dir,name))
    assert.ok(stat.isDirectory() || stat.isFile(),'Unexpected entry '+name)
    return stat.isFile() && path.basename(name)!=='.DS_Store'
  }).sort()
}
for (const [key,{label}] of Object.entries(editions)) {
  const base = path.join(root,'dist',label)
  const files = list(base)
  const side = path.join(base,'dz-pet-stack','sidecars','pets')
  const plugin = readJSON(path.join(base,'dz-pet-stack','plugin.json'))
  assert.equal(plugin.version,version)
  assert.equal(plugin.name,'dz-pet-stack')
  assert.deepEqual(readJSON(path.join(side,'sidecar.json')).args,['main.mjs'])
  execFileSync(process.execPath,['--check',path.join(side,'main.mjs')])
  for (const script of ['install.sh','launch.sh']) execFileSync('bash',['-n',path.join(base,script)])
  const preview = read(path.join(base,'预览.html')).match(/<script>([\s\S]+)<\/script>/)
  assert.ok(preview)
  for (const code of [preview[1],read(path.join(side,'overlay.js'))]) {
    new Script(code)
    assert.equal(code.includes('function sprite(c,id,t)'),key==='pets')
    assert.equal(code.includes('function instructions(chain)'),key==='pets')
    assert.doesNotMatch(code,/dblclick|\bfetch\s*\(|XMLHttpRequest|new WebSocket|child_process|\.requestSubmit\(/i)
  }
  const source = path.join(base,'source')
  assert.equal(read(path.join(source,'EDITION')).trim(),key)
  assert.equal(readJSON(path.join(source,'package.json')).license,license)
  const tmp = fs.mkdtempSync(path.join(tmpdir(),'ag-release-'))
  try {
    fs.cpSync(source,tmp,{recursive:true})
    execFileSync(process.execPath,['build.cjs'],{cwd:tmp})
    const rebuilt = path.join(tmp,'dist',label)
    assert.deepEqual(list(rebuilt),files)
    for (const name of files) {
      assert.ok(fs.readFileSync(path.join(base,name)).equals(fs.readFileSync(path.join(rebuilt,name))),name)
    }
    console.log(label,files.length,'files rebuilt identically')
  } finally { fs.rmSync(tmp,{recursive:true,force:true}) }
}
