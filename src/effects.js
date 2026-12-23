import * as T from 'three'

// Procedural light and vapour, no image textures.
function sprite(parent,color,strength,size,smoke=false){
  const uniforms={tint:{value:new T.Color(color)},power:{value:strength},age:{value:0}}
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    blending:smoke?T.NormalBlending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;
      void main(){
        v=uv;
        vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
        center.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 v;
      uniform float power,age;
      uniform vec3 tint;
      void main(){
        vec2 q=v-.5;
        float d=2.*length(q);
        float a=pow(max(0.,1.-d),3.);
        ${smoke?`
        float w=sin(q.x*23.+age)*cos(q.y*24.-age)+sin(q.y*41.-q.x*32.+age*.4)*.45;
        a=smoothstep(0.,.85,1.-d+w*.09)*(.71+w*.18);`:''}
        gl_FragColor=vec4(tint,a*power);
      }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(),material)
  mesh.scale.setScalar(size);mesh.frustumCulled=false
  parent.add(mesh)
  return mesh
}
export function effects(scene,vessel,random){
  function lamp(parent,x,y,z,size){
    const halo=sprite(parent,0xff9a45,.94,size)
    const flame=sprite(parent,0xffec98,3,size*.13)
    flame.scale.y*=1.7
    halo.position.set(x,y,z);flame.position.copy(halo.position)
  }
  lamp(vessel,.3,3.12,-2.7,7)
  lamp(scene,-4.04,1.43,10,4)
  lamp(scene,5,1.43,-10,4)
  const flareLight=new T.PointLight(0xffb46e,0,8)
  scene.add(flareLight)
  const flash=sprite(scene,0xffb35f,1,7)
  const core=sprite(scene,0xffeea4,2,1.1)
  const fog=Array.from({length:21},(_,i)=>{
    const m=sprite(scene,i%2?0x7d98a5:0x5b6d7d,.26,10,true)
    m.scale.y=2+random()*2
    return m
  })
  const smoke=Array.from({length:8},()=>sprite(scene,0xcfab83,.5,3,true))
  const ripples=Array.from({length:4},()=>{
    const m=new T.Mesh(new T.RingGeometry(.963,1,64),new T.MeshBasicMaterial({
      color:0xadf7ff,transparent:true,depthWrite:false,side:T.DoubleSide}))
    m.rotation.x=-Math.PI/2;scene.add(m)
    return m
  })
  const spots=new T.BufferGeometry()
  const array=new Float32Array(180*3)
  spots.setAttribute('position',new T.BufferAttribute(array,3))
  const stars=new T.Points(spots,new T.PointsMaterial({size:.045,color:0xffd587,transparent:true,opacity:.9}))
  stars.frustumCulled=false
  scene.add(stars)
  return (p,t,power,burst,wet,portrait,dx)=>{
    flash.position.set(p.x+(portrait?(dx>0?1.8:-1.8):-1.7)+.32*Math.sin(t),2.05+power*.76,p.z+.8)
    flareLight.position.copy(flash.position);flareLight.intensity=power*16
    core.position.copy(flash.position)
    flash.material.uniforms.power.value=power*1.31
    core.material.uniforms.power.value=power*3
    fog.forEach((m,i)=>{
      m.position.set((i*7.06+t*.38)%38-19,.58+.28*Math.sin(i+t*.5),i*19.3%24-13)
      m.material.uniforms.age.value=t*.45+i
    })
    smoke.forEach((m,i)=>{
      const k=(t*.42+i/8)%1
      m.position.copy(flash.position)
      m.position.y+=k*1.5
      m.position.x+=k*1.9
      m.scale.setScalar(1+3*k)
      m.material.uniforms.age.value=t+i
      m.material.uniforms.power.value=(power+burst)*.92*(1-k)
    })
    ripples.forEach((m,i)=>{
      const k=(t*.61+i/4)%1
      if(k<m.userData.prev||!m.userData.prev)m.position.set(p.x,.022,p.z)
      m.userData.prev=k
      m.visible=wet
      m.scale.setScalar(.23+k*1.2)
      m.material.opacity=.38*(1-k)
    })
    for(let i=0;i<180;i++){
      const k=(i*.782+t*.54)%1
      const spark=i<65
      array[3*i]=spark?flash.position.x+Math.cos(i*34)*k*1.8:(i*3.74+.27*t)%32-16
      array[3*i+1]=spark?(power>0?flash.position.y-2.2*k*k:-8):.8+.54*Math.sin(i*25+t)
      array[3*i+2]=spark?flash.position.z+Math.sin(i*34)*k*1.8:i*1.68%26-13
    }
    spots.attributes.position.needsUpdate=true
  }
}
