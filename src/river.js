import {effects} from './effects.js'
import {actor} from './actor.js'
import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import farmer from '../assets/cc0/Farmer.glb'
import boat from '../assets/cc0/Boat.glb'
import dock from '../assets/cc0/Dock_Long.glb'
import willow from '../assets/cc0/Willow_2.glb'
import rock from '../assets/cc0/Rock_2.glb'
import grass from '../assets/cc0/Grass.glb'
import wheat from '../assets/cc0/Wheat.glb'
import lily from '../assets/cc0/Lilypad.glb'
import bush from '../assets/cc0/Bush_1.glb'
import bag from '../assets/cc0/Backpack.glb'
import aid from '../assets/cc0/FirstAidKit.glb'

const loader=new GLTFLoader(),models={}
import box from '../assets/cc0/Crate.glb'
import torch from '../assets/cc0/WoodenTorch.glb'
import paddle from '../assets/cc0/Raft_Paddle.glb'
const assets={box,torch,paddle,farmer,boat,dock,willow,rock,grass,wheat,lily,bush,bag,aid}
const load=Promise.all(Object.entries(assets).map(async ([name,data])=>{
  const binary=atob(data.split(',')[1])
  const file=await loader.parseAsync(Uint8Array.from(binary,c=>c.charCodeAt(0)).buffer,'')
  models[name]=file.scene
})).then(()=>true).catch(error=>{console.warn('GLB',error);return false})
const V=(x,y,z)=>new T.Vector3(x,y,z)
const pos=p=>V((p.x-50)*.21,0,(p.y-50)*.24)
const {sin,cos,PI}=Math
const clamp=T.MathUtils.clamp
let seed=1972
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
function create(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.15
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.12,85)
  scene.fog=new T.FogExp2(0x213d58,.046)
  scene.background=new T.Color(0x315975)
  const hemi=new T.HemisphereLight(0x9bc0eb,0x45566e,.95)
  const moon=new T.DirectionalLight(0x94c6ff,1.35)
  moon.position.set(5,8,-12)
  const flare=new T.DirectionalLight(0xffdd99,0)
  flare.castShadow=true
  Object.assign(flare.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:.2,far:55})
  flare.shadow.mapSize.set(1024,1024);flare.shadow.normalBias=.024
  flare.shadow.bias=-.0002
  scene.add(hemi,moon,flare,flare.target)
  function model(key,x,y,z,s,angle=0,parent=scene){
    const obj=models[key].clone()
    obj.position.set(x,y,z);obj.scale.setScalar(s);obj.rotation.y=angle
    obj.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.roughness=.8}})
    parent.add(obj)
    return obj
  }
  function light(parent,x,y,z,power){
    const lamp=new T.PointLight(0xff9f36,power,7)
    lamp.position.set(x,y,z)
    parent.add(lamp)
    return lamp
  }
  const vessel=model('boat',-1.26,-.28,2.4,.56,1.25)
  vessel.scale.x=.43
  const inverse={value:new T.Matrix4()}
  const minh=actor(models,scene),friend=actor(models,scene,true)
  const parcel=model('bag',-3.57,.1,-3.6,.18)
  const anchor=V(),lastPos=V(),facing=V(0,0,-1)
  let first=true
  model('bag',0,1.97,1.6,.56,1,vessel)
  model('aid',0,2,-.1,1.1,.2,vessel)
  light(vessel,.3,3.2,-2.7,12)
  model('torch',.3,1.3,-2.7,.83,0,vessel)
  model('box',-.3,.94,-1.55,8,.05,vessel)
  const oar=model('paddle',1.56,2.05,1.05,.43,.91,vessel)
  oar.rotation.x=.24
  oar.traverse(m=>{if(m.isMesh)m.material.color.set(0x90582d)})
  const animate=effects(scene,vessel,random)
  const fill=light(scene,0,0,0,7)
  fill.color.set(0xffe6b7)
  const time={value:0}
  function scatter(key,points,wind=false){
    models[key].updateMatrixWorld()
    models[key].traverse(m=>{
      if(!m.isMesh)return
      const mat=m.material.clone()
      if(wind){
        mat.color.set(key==='grass'?0x698347:0xc59b59)
        mat.onBeforeCompile=shader=>{
          shader.uniforms.wind=time
          shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
            #include <begin_vertex>
            float sway=sin(wind*2.+instanceMatrix[3].x*1.2+instanceMatrix[3].z*.45);
            transformed.x+=.17*sway*position.y*position.y;
          `)
        }
      }
      const batch=new T.InstancedMesh(m.geometry,mat,points.length)
      points.forEach(([x,y,z,w,h,d,angle],i)=>{
        const matrix=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromAxisAngle(V(0,1,0),angle),V(w,h,d))
        batch.setMatrixAt(i,matrix.multiply(m.matrixWorld))
        batch.setColorAt(i,new T.Color().setScalar(.52+random()*.5))
      })
      batch.castShadow=!wind;batch.receiveShadow=true
      scene.add(batch)
    })
  }
  const field={grass:[],wheat:[],rock:[],bush:[],willow:[],lily:[]}
  for(const sign of [-1,1]){
    const x=sign===1?-5.25:3.78
    const pier=model('dock',x,-.83,sign*11.7,.28)
    pier.scale.x=.34; pier.scale.z=.37
    light(scene,x+1.2,1.65,sign*10,14)
    model('torch',x+1.2,.42,sign*10,.54)
    model('box',x-1,.26,sign*11.5,4.8,.1)
    model('box',x-1.15,.26,sign*12.4,5.6,-.18)
    for(let i=0;i<54;i++){
      let u=i-27,z=sign*(13+.45*sin(u*.65))
      field.rock.push([u,-.88,z,4,2.7,5,random()*6],[u,-.8,z+sign*3,7,3.5,10,random()*6])
      if(Math.abs(u-x)<1.9)continue
      if(i%3===0 && sign<0)field.willow.push([u,.13,z+sign*2,2,2+random(),2,random()*6])
      field.bush.push([u,.13,z,1.3,1+random(),1,random()*6])
      for(let n=0;n<7;n++){
        const h=.5+random()
        field[n%4?'grass':'wheat'].push([u+random(),-.07,z-sign*(.8+random()*1.25),.9,h,1,random()*6])
      }
      if(i%3)field.lily.push([u,0,z-sign*(2+random()*2),.65,.7,.64,random()*6])
    }
  }
  for(const k of [-1,1])for(let i=0;i<32;i++){
    const x=k*(13.4+random()*2),z=i-16
    field.rock.push([x,-1,z,7,3.5,5,z])
    field.bush.push([x,.1,z,1,1,1,z])
    if(i%3===0 && k<0)field.willow.push([x,.24,z,1.8,1.8,1.8,z])
  }
  for(let i=0;i<72;i++){
    const x=7.6+random()*2,z=6.4+random()*1.6
    field[i%3?'grass':'wheat'].push([x,-.15,z,.85,1+random()*.58,1,i])
  }
  for(const k in field)scatter(k,field[k],k==='grass'||k==='wheat')
  const mirror=new T.PerspectiveCamera()
  const rt=new T.WebGLRenderTarget(384,256)
  const reflected={value:new T.Matrix4()},wave={value:V(0,0,0)}
  const wake={value:new T.Vector4()}
  const sea=new T.MeshPhongMaterial({color:0x103a4e,shininess:80,specular:0x7894ae})
  sea.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{lakeTime:time,mirrorTex:{value:rt.texture},reflected,wave,hull:inverse,wake})
    s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`
      #include <worldpos_vertex>
      wp=(modelMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader=`
      varying vec3 wp;
      uniform float lakeTime;
      uniform vec3 wave;
      uniform vec4 wake;
      uniform sampler2D mirrorTex;
      uniform mat4 reflected,hull;
      float hash(vec2 p){return fract(sin(dot(p,vec2(72.13,51.79)))*42137.7);}
      float noise(vec2 p){
        vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }
      float ripples(vec2 p){
        float t=lakeTime;
        return noise(p*vec2(2.,7.)+vec2(-t*.53,t))+.45*noise(p*vec2(4.,17.)-t*.87)+.21*sin(3.*p.x+6.*p.y+t);
      }
    `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 q=(hull*vec4(wp,1.)).xyz;
      if(abs(q.z+.3)<3.55&&abs(q.x)<1.5-.079*(q.z+.3)*(q.z+.3))discard;
      vec2 p=wp.xz;
      float h=ripples(p);
      vec2 offset=vec2(ripples(p+vec2(.04,0.))-h,ripples(p+vec2(0.,.04))-h);
      vec2 diff=p-wave.xz;
      float radius=length(diff);
      offset+=.24*diff*cos(radius*16.-lakeTime*8.)*exp(-radius*1.6);
      normal=normalize(mat3(viewMatrix)*vec3(offset.x*.7,1.,offset.y*.5));
      vec4 coord=reflected*vec4(wp,1.);
      vec2 uv=coord.xy/coord.w*.5+.5+offset*.06;
      vec3 refl=texture2D(mirrorTex,clamp(uv,.002,.998)).rgb;
      float fresnel=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.);
      totalEmissiveRadiance+=refl*(.19+fresnel*.62);
      float along=-dot(diff,wake.xy);
      float across=abs(dot(diff,vec2(-wake.y,wake.x)));
      float ridge=across-.21-.36*along+.09*h;
      float foam=smoothstep(.48,1.26,h)*exp(-abs(ridge)*11.)*smoothstep(-.45,.16,along)*(1.-smoothstep(.45,2.,along));
      totalEmissiveRadiance+=vec3(.43,.81,.91)*foam*wake.z;
      totalEmissiveRadiance+=vec3(.09,.35,.41)*wake.w*exp(-radius*2.7);
    `)
  }
  const water=new T.Mesh(new T.PlaneGeometry(120,120),sea)
  water.rotation.x=-PI/2;water.receiveShadow=true
  scene.add(water)
  let previous=0,previousDistance=0,slowFrames=0,budget=950000,rescale=true
  const controlled=new URLSearchParams(location.search).has('lab')
  function draw(data){
    const {player,target,t,under,flash}=data
    if(data.reset)first=true
    const dt=clamp(t-previous,0,.1)
    previous=t
    time.value=t
    const p=pos(player),goal=pos(target||player)
    wave.value.copy(p)
    const focus=p.clone().lerp(goal,.30)
    const offset=focus.clone().sub(p).clampLength(0,2.72)
    focus.copy(p).add(offset)
    const portrait=innerWidth<innerHeight
    if(portrait){
      focus.x=p.x+clamp((goal.x-p.x)*.45,-2.65,2.65)
      focus.z=p.z+clamp(focus.z-p.z,-2.1,2.1)
    }
    if(first)anchor.copy(focus)
    else anchor.lerp(focus,1-Math.exp(-dt*5))
    focus.copy(anchor.sub(p).clampLength(0,3.15).add(p))
    const aspect=innerWidth/innerHeight
    if(!controlled && !first && budget>320000){
      slowFrames=dt>.046?slowFrames+1:Math.max(0,slowFrames-1)
      if(slowFrames>=12){
        budget=Math.max(320000,budget*.63)
        rescale=true
        slowFrames=0
      }
    }
    if(rescale||cam.aspect!==aspect||canvas.width!==Math.floor(innerWidth*renderer.getPixelRatio())||canvas.height!==Math.floor(innerHeight*renderer.getPixelRatio())){
      rescale=false
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(budget/(innerWidth*innerHeight))))
      renderer.setSize(innerWidth,innerHeight,false)
      cam.aspect=aspect
      cam.fov=aspect<1?52:43
      cam.updateProjectionMatrix()
    }
    if(portrait)focus.x=p.x+clamp(focus.x-p.x,-2.55,2.55)
    const distance=data.close?4.6:portrait?Math.min(18,Math.max(14,Math.abs(goal.x-p.x)*1.48/aspect)):11.4
    if(data.close)focus.copy(p).add(V(0,.9,0))
    previousDistance=first?distance:T.MathUtils.lerp(previousDistance,distance,1-Math.exp(-dt*4))
    cam.position.copy(focus).addScaledVector(V(portrait?.045:.25,.67,.7).normalize(),previousDistance)
    if(data.burst&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      cam.position.x+=sin(t*103)*data.burst*.13
      cam.position.y+=sin(t*81)*data.burst*.09
    }
    cam.lookAt(focus)
    cam.updateMatrixWorld()
    flare.position.copy(focus).add(V(portrait&&focus.x>p.x?7:-7,10,-4))
    flare.target.position.copy(focus);flare.intensity=flash*3.4
    renderer.shadowMap.autoUpdate=flash>0
    vessel.position.y=-.135+.035*sin(t*2)
    vessel.position.z=.77
    vessel.position.x=-1.95
    vessel.rotation.z=(data.rescue?.24:.05)*sin(t*3)
    vessel.updateMatrixWorld(true)
    inverse.value.copy(vessel.matrixWorld).invert()
    if(first)facing.set(0,0,-1)
    if(!first&&p.distanceTo(lastPos)>.001)facing.subVectors(p,lastPos)
    lastPos.copy(p)
    const wet=!((p.z>7.73&&Math.abs(p.x+5.25)<1.35)||(p.z< -7.73&&Math.abs(p.x-3.78)<1.35))
    const forward=facing.clone().normalize()
    wake.value.set(forward.x,forward.z,wet&&player.moving&&!under?1:0,under?1:0)
    fill.position.copy(p).add(V(.3,1.65,.81))
    animate(p,t,flash,data.burst||0,wet,portrait,focus.x-p.x)
    minh.move(p,Math.atan2(facing.x,facing.z),player.moving,wet,under,dt,t,first)
    friend.outer.visible=!!data.rescue
    friend.move(V(3.15,-.42,-.72),-2,false,true,false,dt,t,first)
    parcel.visible=data.rescue||data.letter
    first=false
    mirror.copy(cam)
    mirror.position.y*=-1
    mirror.up.set(0,-1,0)
    mirror.lookAt(focus)
    mirror.updateMatrixWorld()
    reflected.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    water.visible=false
    renderer.setRenderTarget(rt)
    renderer.render(scene,mirror)
    renderer.shadowMap.autoUpdate=false
    water.visible=true
    renderer.setRenderTarget(null)
    renderer.render(scene,cam)
  }
  function project(p,h=0){
    const v=pos(p);v.y=h;v.project(cam)
    return {x:(v.x+1)*.5*innerWidth,y:(1-v.y)*.5*innerHeight}
  }
  function unproject(x,y){
    const ray=new T.Raycaster()
    ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
    const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
    return p?{x:p.x/.21+50,y:p.z/.24+50}:null
  }
  return {pose:minh.pose,draw,project,unproject,renderer}
}
window.River={load,create}
