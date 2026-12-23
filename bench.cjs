// node --expose-gc bench.cjs [HTML ...]  (trusted local game builds only)
const fs=require('node:fs'), assert=require('node:assert/strict')
const files=process.argv.slice(2)
if(!files.length)files.push('81-ngay-dem-v11.html')
const read=f=>fs.readFileSync(f,'utf8')
const html=read(files[0])
const T={}
Function('exports','module','!'+html.split('\n').find(l=>l.startsWith('function(t,e){"object"==typeof exports')))(T,{})
let seed=81
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
function section(s,start,end){
 const a=s.indexOf(start),b=s.indexOf(end,a)
 assert(a>=0&&b>a)
 return s.slice(a,b)
}
// Run the game scene builder without a renderer. Only canvas pixels are stubbed.
const {scene,cube,rock,ball}=Function('T','document',`
 const scene=new T.Scene
 ${section(html,'scene.background=new','let angle=0')}
 ${section(html,'// Architectural study','// Batch static props')}
 return {scene,cube,rock,ball}
`)(T,{createElement:()=>({getContext:()=>({fillRect(){}})})})
const geos=[cube,rock,ball]
const variants=files.map(file=>({
 file,run:Function('T','scene','cube','rock','ball',
 section(read(file),'// Batch static props','friend.position.x=1.05')),errors:0
}))
const world=scene.children.slice()
function reset(input){
 scene.children=input.slice()
 for(const o of input)o.parent=scene
}
function check(input,run){
 reset(input)
 const eligible=o=>o instanceof T.Mesh&&geos.includes(o.geometry)&&!o.material.map&&!(o instanceof T.InstancedMesh)
 const kept=input.filter(o=>!eligible(o))
 const groups=geos.map(g=>input.filter(o=>eligible(o)&&o.geometry===g)).filter(a=>a.length)
 run(T,scene,...geos)
 assert.equal(scene.children.length,kept.length+groups.length)
 kept.forEach((o,i)=>assert(o===scene.children[i]&&o.parent===scene))
 groups.forEach((items,j)=>{
  const batch=scene.children[kept.length+j]
  assert(batch.isInstancedMesh&&batch.material.isMeshLambertMaterial&&batch.parent===scene)
  assert(batch.geometry===items[0].geometry&&batch.count===items.length)
  items.forEach((o,i)=>{
   assert.equal(o.parent,null)
   const matrix=new T.Matrix4().compose(o.position,o.quaternion,o.scale)
   assert.deepEqual(batch.instanceMatrix.array.subarray(i*16,i*16+16),Float32Array.from(matrix.elements))
   assert.deepEqual(batch.instanceColor.array.subarray(i*3,i*3+3),Float32Array.from(o.material.color.toArray()))
  })
 })
 const once=scene.children.slice()
 run(T,scene,...geos)
 assert(once.length===scene.children.length&&once.every((o,i)=>o===scene.children[i]))
}
const rand=n=>Math.floor(Math.random()*n)
function sample(k){
 const geo=geos[rand(3)]
 if(k===0)return new T.Group()
 if(k===1)return new T.InstancedMesh(geo,new T.MeshBasicMaterial(),1)
 const o=new T.Mesh(k===2?new T.BoxGeometry():geo,new T.MeshBasicMaterial({color:rand(1<<24)}))
 if(k===3)o.material.map=new T.Texture()
 o.position.set(rand(1e5),-rand(100),Math.random())
 o.rotation.set(Math.random(),rand(9),-2)
 o.scale.set(rand(3)-1,rand(6),1)
 return o
}
const cases=[[],[sample(4)],world,...[0,1,2,3,4].map(k=>Array.from({length:100},()=>sample(k)))]
for(let i=0;i<256;i++)cases.push(Array.from({length:rand(80)},()=>sample(rand(8))))
console.log(process.version,process.platform,process.arch,'Three r'+T.REVISION,'seed=81')
for(const v of variants){
 for(const input of cases)try{check(input,v.run)}catch(e){if(!v.errors++)console.error(e.message.slice(0,200))}
 console.log(v.file,'edge+property errors',v.errors+'/'+cases.length,(100*v.errors/cases.length).toFixed(2)+'%')
}
assert(variants.every(v=>!v.errors))
// Count logical array shifts separately, outside the timed runs.
for(const v of variants){
 reset(world)
 let shifts=0
 scene.children.splice=function(i,n){
  shifts+=this.length-i-n
  return Array.prototype.splice.call(this,i,n)
 }
 v.run(T,scene,...geos)
 console.log(v.file,'child slots shifted by splice (v11)',shifts)
}
function measure(input,v){
 reset(input)
 const before=process.memoryUsage()
 const t=process.hrtime.bigint()
 v.run(T,scene,...geos)
 const ms=Number(process.hrtime.bigint()-t)/1e6
 const after=process.memoryUsage()
 return [ms,(after.heapUsed-before.heapUsed+after.arrayBuffers-before.arrayBuffers)/1024]
}
function bench(input,n){
 for(const v of variants){
  v.data=[]
  for(let i=0;i<6;i++)measure(input,v)
 }
 for(let i=0;i<n;i++){
  global.gc()
  for(let j=0;j<variants.length;j++){
   const v=variants[(i+j)%variants.length]
   v.data.push(measure(input,v))
  }
 }
 function pct(v,k,p){return v.data.map(r=>r[k]).sort((a,b)=>a-b)[Math.ceil(n*p)-1]}
 console.log('static batching | children='+input.length,'runs='+n,'warmup=6 | p50_ms p95_ms median_delta_KiB(heap+buffers) speedup_p50')
 for(const v of variants)console.log(v.file,...[pct(v,0,.5),pct(v,0,.95),pct(v,1,.5)].map(x=>x.toFixed(3)),(pct(variants[0],0,.5)/pct(v,0,.5)).toFixed(2)+'x')
}
bench(world,40)
const props=world.filter(o=>o.isMesh&&geos.includes(o.geometry)&&!o.isInstancedMesh&&!o.material.map)
bench(world.concat(Array.from({length:9},()=>props.map(o=>o.clone())).flat()),20)
