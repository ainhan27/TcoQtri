import * as T from 'three'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'

const V=(x,y,z)=>new T.Vector3(x,y,z)
const Q=()=>new T.Quaternion()
const {sin,cos,PI}=Math
const mix=T.MathUtils.lerp

// The bind pose faces +Z. Solve each limb in character space, then put
// the resulting rotations back into the joint's parent frame.
function limb(root,upper,lower,end){
  const bones=[upper,lower,end].map(key=>root.getObjectByName(key))
  const [a,b,c]=bones.map(bone=>bone.getWorldPosition(V()))
  const [l1,l2]=[a.distanceTo(b),b.distanceTo(c)]
  const dir1=b.clone().sub(a).normalize(),dir2=c.clone().sub(b).normalize()
  const [q1,q2,q3]=bones.map(bone=>bone.getWorldQuaternion(Q()))
  const parent=bones[0].parent.getWorldQuaternion(Q()).invert()
  return (target,pole,foot=false)=>{
    const axis=target.sub(a)
    const d=T.MathUtils.clamp(axis.length(),Math.abs(l1-l2)+.002,l1+l2-.001)
    axis.normalize()
    const along=(d*d+l1*l1-l2*l2)/(2*d)
    const height=Math.sqrt(Math.max(0,l1*l1-along*along))
    const bend=pole.addScaledVector(axis,-axis.dot(pole)).normalize()
    const joint=axis.clone().multiplyScalar(along).addScaledVector(bend,height)
    const out=axis.multiplyScalar(d).sub(joint).normalize()
    const qa=Q().setFromUnitVectors(dir1,joint.normalize()).multiply(q1)
    const qb=Q().setFromUnitVectors(dir2,out).multiply(q2)
    bones[0].quaternion.copy(parent).multiply(qa)
    bones[1].quaternion.copy(qa).invert().multiply(qb)
    if(foot)bones[2].quaternion.copy(qb).invert().multiply(q3)
    else bones[2].quaternion.copy(qb).invert().multiply(Q().setFromUnitVectors(dir2,out)).multiply(q3)
  }
}

export function actor(models,scene,other=false){
  const model=clone(models.farmer)
  const colors={LightBlue:other?0x675d3d:0x596b36,Beige:0x708046,Brown:0x515833,Brown2:0x1e2520,Red:0x334233,Skin:0xd59564}
  model.traverse(m=>{
    if(!m.isMesh)return
    m.castShadow=m.receiveShadow=true
    m.frustumCulled=false
    m.material=m.material.clone()
    if(colors[m.material.name])m.material.color.set(colors[m.material.name])
    if(m.name.includes('Feet'))m.material.color.set(0x312921)
    if(m.name==='Farmer_Head_2'){
      // Narrow the farm hat brim and round the crown.
      const geom=m.geometry=m.geometry.clone()
      const a=geom.attributes.position
      for(let i=0;i<a.count;i++){
        const y=a.getZ(i)*100
        const k=y>1.78?1.07:1.12
        a.setXYZ(i,a.getX(i)*k,(a.getY(i)+.00065)*k-.00065,a.getZ(i))
      }
      geom.computeVertexNormals()
    }
  })
  model.updateMatrixWorld(true)
  const limbs=['L','R'].map(s=>({
    arm:limb(model,'UpperArm'+s,'LowerArm'+s,'Hand'+s),
    leg:limb(model,'UpperLeg'+s,'LowerLeg'+s,'Foot'+s)
  }))
  const neck=model.getObjectByName('Neck'),base=neck.quaternion.clone()
  const outer=new T.Group(),pivot=new T.Group()
  outer.add(pivot);pivot.add(model);scene.add(outer)
  model.position.y=-.94
  if(!other){
    const pack=models.bag.clone()
    pack.position.set(0,.32,-.11);pack.rotation.y=PI;pack.scale.setScalar(.15)
    pack.traverse(m=>{if(m.isMesh)m.castShadow=true})
    pivot.add(pack)
  }
  const pose=()=>Object.fromEntries(['Head','HandL','HandR','FootL','FootR'].map(k=>[k,model.getObjectByName(k).getWorldPosition(V()).toArray().map(n=>+n.toFixed(2))]))
  let swim=0,dive=0,speed=0,phase=0,yaw=PI
  function move(p,heading,run,wet,deep,dt,t,first){
    const blend=first?1:1-Math.exp(-dt*9)
    swim=mix(swim,wet?1:0,blend)
    dive=mix(dive,deep?1:0,blend)
    speed=mix(speed,run?1:0,blend)
    yaw+=Math.atan2(sin(heading-yaw),cos(heading-yaw))*blend
    phase+=dt*mix(10.8*speed,3.4+speed*1.8,swim)
    outer.position.copy(p)
    outer.rotation.y=yaw
    pivot.rotation.x=mix(.12*speed,(other?.2:1.09+.17*speed+.24*dive),swim)
    pivot.position.y=mix(1.17+Math.abs(sin(phase))*.08*speed+.012*sin(t*4),-.035+.044*sin(t*4)-.61*dive,swim)
    const tilt=Q().setFromAxisAngle(V(1,0,0),-.76*swim)
    neck.quaternion.copy(tilt.multiply(base))
    limbs.forEach(({arm,leg},i)=>{
      const s=i===0?1:-1,a=phase+i*PI
      const stride=sin(a)*speed
      const reach=other?.48:sin(a)*.39
      const hand=V(.23*s,1.08+.14*speed+.08*stride,.13+.018*sin(t*3)-.26*stride)
      hand.lerp(V(s*(.32+.17*sin(a+.5)),1.44+reach,-.04+.24*cos(a)),swim)
      arm(hand,V(s*.55,-1,-1))
      const foot=V(.12*s,.024+.32*Math.max(0,-cos(a))*speed,.06+.36*stride)
      foot.lerp(V(.15*s,.07+.09*sin(a*2),.19*sin(a*2)),swim)
      leg(foot,V(0,0,1),true)
    })
    outer.updateMatrixWorld(true)
  }
  return {outer,move,pose}
}
