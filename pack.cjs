// Produce an offline copy, leaving the editable site untouched.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(f,'utf8')
// Three's embedded GLSL strings include stray blanks after preprocessor lines.
const bundle='river.bundle.js'
fs.writeFileSync(bundle,read(bundle).replace(/[ \t]+$/gm,''))
const html=read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>{
    const css=read(file).replace(/url\(([^)]+)\)/g,(_,name)=>{
      const mime=name.endsWith('.woff2')?'font/woff2':'image/webp'
      return 'url(data:'+mime+';base64,'+fs.readFileSync(path.join(path.dirname(file),name)).toString('base64')+')'
    })
    return '<style>'+css+'</style>'
  })
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/la-thu-chua-gui.html','<!--\n'+['assets/three-LICENSE.txt',...fs.readdirSync('assets/fonts').filter(f=>f.endsWith('.txt')).map(f=>'assets/fonts/'+f)].map(read).join('\n').replace(/--/g,'- -')+'\n-->\n'+html)
