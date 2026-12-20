// SPDX-License-Identifier: GPL-3.0-only
// Build from a fixed list. No installation, downloads, or user profile access.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const {version} = require('./package.json')
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8')
const editions = {
  intro: {
    label:'开场版', modules:['intro-only.js'], styles:['intro-only.css','opening.css'],
    description:'周期表、晶片与粒子旋涡。启动时播放一次，按 Esc 跳过。'
  },
  pets: {
    label:'开场和宠物版', modules:['pets.js','community-route.js','main.js'], styles:['style.css','opening.css'],
    description:'启动时播放一次。拖动宠物排序或叠放，接力顺序只写入可见草稿。'
  }
}
function build(key) {
  if(!Object.hasOwn(editions,key)) throw Error('Use intro or pets')
  const {label,modules,styles,description}=editions[key]
  const dest=path.join(__dirname,'dist',label)
  const write=(p,v)=>{
    const filename=path.join(dest,p)
    fs.mkdirSync(path.dirname(filename),{recursive:true})
    fs.writeFileSync(filename,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n')
  }
  const files=['intro.js','sound.js',...modules,...styles]
  const js=['sound.js','intro.js',...modules].map(f=>read('src/'+f)).join('\n')
  const style=styles.map(f=>read('src/'+f)).join('\n')
  const code=live=>'(()=>{\n// SPDX-License-Identifier: GPL-3.0-only\nconst style='+JSON.stringify(style)+';\n'+js+
    (live?'\nreturn mount(true,!!window.dzPlayOnce)})()':'\nreturn mount(false,true)})()')
  const title='反重力 · '+label
  const folder='dz-pet-stack/sidecars/pets/'
  write('dz-pet-stack/plugin.json',{name:'dz-pet-stack',displayName:title,description,version})
  write(folder+'sidecar.json',{command:'node',args:['main.mjs'],restart_policy:'always',display_name:label,description})
  write(folder+'main.mjs',read('plugin/main.mjs'))
  write(folder+'overlay.js',code(true))
  write('预览.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><body style="margin:0;background:#080c15"><script>'+code(false)+'</script></body></html>')
  for(const script of ['install.sh','launch.sh'])write(script,read('scripts/'+script))
  const docs=['LICENSE','CREDITS.md','DISCLAIMER.md','CHANGELOG.md','SECURITY.md']
  for(const f of docs)write(f,read(f))
  const manual=read('docs/INSTALL.md')
  write('使用说明.md','# '+title+' · v'+version+'\n\n'+description+'\n\n'+manual)
  // A recipient can rebuild this edition without checking out the repository.
  const inputs=['build.cjs','plugin/main.mjs','docs/INSTALL.md','scripts/install.sh','scripts/launch.sh',...docs,...files.map(f=>'src/'+f)]
  for(const f of inputs)write('source/'+f,read(f))
  write('source/package.json',{...require('./package.json'),scripts:{build:'node build.cjs'}})
  write('source/EDITION',key+'\n')
  write('source/README.md','# '+title+' · v'+version+'\n\n这是本包对应的源码。使用 Node.js 22 或更高版本，在本目录运行 `node build.cjs`，即可在 `dist/'+label+'/` 重建同版插件与预览。无需安装依赖。此处保留单版编译所需文件，发布和测试工具在完整仓库中。\n\n参阅 [许可](LICENSE)、[致谢](CREDITS.md) 和 [声明](DISCLAIMER.md)。\n')
  console.log(title+' v'+version)
}
if(require.main===module){
  const local=fs.existsSync(path.join(__dirname,'EDITION'))?read('EDITION').trim():null
  for(const k of (local?[local]:Object.keys(editions)))build(k)
}
module.exports={editions}
