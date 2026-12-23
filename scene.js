'use strict';
let ctx=document.getElementById('world').getContext('2d')
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const {sin,cos,PI}=Math
const view={}
const X=x=>view.left+view.w*x/100, Y=y=>view.top+view.h*y/100
function resize(){
  const w=innerWidth,h=innerHeight,dpr=Math.min(2,devicePixelRatio)
  const compact=h<=540&&w>h, pad=compact?70:w<680?139:120
  const height=Math.max(104,h-pad-(compact?60:135))
  const width=Math.min(w*.86,Math.max(height*1.85,w*.66))
  Object.assign(view,{w:width,h:height,left:(w-width)/2,top:pad,wpx:w,hpx:h,scale:clamp(Math.min(w/730,h/640),.7,1.3)})
  cached=null
  world.width=w*dpr;world.height=h*dpr
  ctx.setTransform(dpr,0,0,dpr,0,0)
  if(stage)stage.draw()
}

function poly(color,...pts){
  ctx.fillStyle=color;ctx.beginPath()
  for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
  ctx.closePath();ctx.fill()
}
function line(color,size,...pts){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath()
  for(let i=0;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1])
  ctx.stroke()
}
function oval(color,x,y,w,h){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,PI*2);ctx.fill()
}
function glow(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  oval(g,x,y,r,r)
}
function gradient(a,b){
  const g=ctx.createLinearGradient(0,0,0,innerHeight)
  g.addColorStop(0,a);g.addColorStop(1,b)
  return g
}
function local(p,draw,size=1,angle=0){
  ctx.save()
  ctx.translate(X(p.x),Y(p.y));ctx.rotate(angle);ctx.scale(view.scale*size,view.scale*size)
  draw()
  ctx.restore()
}
function label(p,text,dy=0,color='#ffdc92'){
  const x=X(p.x),y=Y(p.y)+dy
  ctx.font='500 '+(innerWidth<680?13:15)+'px "Be Vietnam Pro",sans-serif'
  ctx.textAlign='center'
  const w=ctx.measureText(text).width+18,px=clamp(x,w/2+5,innerWidth-w/2-5)
  ctx.fillStyle='#041721ea';ctx.fillRect(px-w/2,y-16,w,27)
  ctx.fillStyle=color;ctx.fillText(text,px,y+3)
}
function mark(p,color='#ffda79'){
  local(p,()=>{
    const r=27+3*sin(clock*4)
    glow(0,0,54,color+'71')
    ctx.lineWidth=2.3;ctx.strokeStyle=color
    ctx.beginPath();ctx.ellipse(0,0,r,r*.58,0,0,PI*2);ctx.stroke()
    poly(color,-8,-47,0,-38,8,-47,0,-58)
  })
}
function person(p,swim=false,hidden=false,walking=false,coat='#758255',crouch=false){
  local(p,()=>{
    if(crouch)ctx.scale(1,.5)
    oval('#04172472',1,1,18,7)
    if(swim){
      for(let i=0;i<3;i++){
        let t=(clock*1.6+i)%3
        ctx.beginPath();ctx.ellipse(0,0,16+t*10,6+t*4,0,0,2*PI)
        ctx.strokeStyle='rgba(188,237,230,'+(.65-t*.19)+')';ctx.lineWidth=1.4;ctx.stroke()
      }
      ctx.translate(0,hidden?33:22+sin(clock*4))
      if(hidden)ctx.globalAlpha=.5
    }else{
      for(const dir of [-1,1]){
        const x=dir*5,y=walking?sin(clock*12)*4*dir:0
        line('#202820',8,x,-17,x,y)
        oval('#121914',x,y,5,3)
      }
    }
    if(!hidden){
      oval('#262f27',0,-20,12,12);oval(coat,0,-22,12,11)
      for(const dir of [-1,1]){
        const a=sin(clock*6)*dir
        const x=dir*(swim?21:13), y=swim?-20+6*a:-13+(walking?a*4:0)
        line('#374332',7,dir*8,-25,x,y)
        oval('#deaa72',x,y,3.2,3.2)
      }
      if(!swim){
        poly('#3a3926',-10,-25,9,-26,10,-13,-10,-11)
        line('#aa9259',5,-11,-23,10,-24)
        line('#584529',2,-6,-26,-5,-13);line('#584529',2,6,-26,6,-14)
      }
    }
    oval('#1b251e',0,-31,14,9)
    oval('#b2ac73',0,-32,13,8)
    oval('#525e3b',0,-34,11,9)
    oval('#838d57',-2,-36,9,6)
    line('#c1bd8b',1,-10,-35,-5,-40,0,-42)
  })
}
function skiff(p,angle=0){
  local(p,()=>{
    oval('#031723a1',0,6,72,16)
    poly('#2d211d',-79,-12,-45,-20,35,-19,77,-12,58,6,21,14,-43,12,-67,4)
    poly('#80523a',-79,-12,-45,-23,35,-23,77,-12,48,0,-46,1)
    poly('#402d24',-69,-11,-43,-20,34,-20,69,-12,44,-4,-45,-3)
    line('#b88b56',2,-78,-12,-46,1,46,0,76,-12)
    for(let i=-2;i<=2;i++)line('#936944',5,i*18,-19,i*18,-3)
    for(let i=0;i<2;i++){
      let x=i*22-20
      poly('#b59261',x,-6,x,-26,x+20,-26,x+20,-6)
      poly('#6d4e31',x,-6,x+20,-6,x+20,-18,x,-18)
      line('#3d3524',2,x+7,-25,x+7,-6)
    }
    glow(46,-15,62,'#ffad38eb');oval('#ffbe53',46,-15,6,8);oval('#fffcd0',46,-16,3,5)
    line('#2e211a',3,-36,-28,-75,25)
  },innerWidth<570?.78:1,angle)
}
let cached
function landscape(draw){
  if(!cached||cached.draw!==draw){
    const layer=document.createElement('canvas')
    layer.width=world.width;layer.height=world.height
    const main=ctx
    ctx=layer.getContext('2d')
    ctx.setTransform(main.getTransform())
    draw()
    ctx=main
    cached={layer,draw}
  }
  ctx.drawImage(cached.layer,0,0,innerWidth,innerHeight)
}
function rand(i){return (sin(i*325.1246)*12579.324)%1*.5+.5}
function river(){
  const w=innerWidth,h=innerHeight
  ctx.fillStyle=gradient('#406e79','#092837');ctx.fillRect(0,0,w,h)
  glow(w*.7,Y(12),h*.69,'#88bcca9c')
  for(let i=0;i<1200;i++){
    const y=(i*71.17)%h,x=(i*127.23+clock*(6+i%11)+sin(i)*80)%w
    ctx.fillStyle=i%3?'#8fc1bf31':'#001d3240'
    ctx.fillRect(x,y,6+sin(clock+i)*5+i%36,1+i%2)
    if(i<190){
      const q=Y(7)+view.h*(i/190),u=sin(i*78+clock*.6)
      ctx.fillStyle=i%5?'#ffdc923c':'#fff2b892'
      ctx.fillRect(X(68)+u*(9+i*.35)+sin(i*97)*22,q,8+i%28,2)
    }
  }
  landscape(banks)
}
function banks(){
  const w=innerWidth,h=innerHeight
  for(const side of [-1,1]){
    const base=Y(side<0?-5:105)
    const edge=x=>base+(x/w-.5)*view.h*.16+8*sin(x/72)
    let points=[0,base+side*h]
    for(let x=0;x<=w+15;x+=15)points.push(x,edge(x))
    points.push(w,base+side*h)
    poly('#182e2c',...points)
    for(let i=0;i<w*1.6;i++){
      const x=rand(i)*w,y=edge(x)+side*(rand(i+31)*116-6)
      oval(['#354837','#536044','#142e29','#1b3834'][i%4],x,y,i%11+2,i%6+1)
      if(i%4===0)line(i%8?'#8a9155':'#495d38',1.5,x,y,x+5,y-i%54)
      if(i%41===0)line('#c3b580',2,x+4,y-32,x+7,y-40)
    }
    for(let i=0;i<w/8;i++){
      const x=w*rand(i+28)
      if((x>X(58)&&x<X(80)&&side<0)||(x>X(16)&&x<X(35)&&side>0))continue
      const y=edge(x)-side*(4+rand(i+12)*29)
      oval('#112f2c99',x,y+2,9,5)
      oval(i%2?'#4b7051':'#38584b',x,y,8,4)
      if(i%12===0)oval('#f4d6a2',x,y-3,3,2)
    }
    for(let i=0;i<100;i++){
      const x=w*rand(i+231),y=edge(x)+side*(45+rand(i+5)*90)
      for(let j=0;j<12;j++){
        const xx=x+26*sin(j),yy=y+15*cos(j)
        oval(['#081e22','#0e2a2a','#18332d','#233c32'][j%4],xx,yy,16,12)
        line('#59694588',1,xx-12,yy-6,xx-1,yy-11,xx+6,yy-10)
      }
    }
  }
  for(let i=0;i<3;i++){
    const y=Y(4)-i*17
    poly('#765339',X(68)-34,y,X(68)+36,y-3,X(68)+28,y-18,X(68)-37,y-15)
    line('#382c27',2,X(68)-33,y,X(68)+36,y-3)
  }
  glow(X(68)+26,Y(3)-19,85,'#ffba44ef');oval('#ffeb96',X(68)+26,Y(3)-19,4,8)
}
// Sloping brick faces in screen space, with a darker return on the right.
function wall(a,b,y,height=30){
  const l=X(a),r=X(b),base=Y(y),d=Math.min(10,view.h*.023),h=height*view.scale
  poly('#151c2099',l,base,r,base,r+22,base+12,l+20,base+12)
  for(let row=0;row<4;row++){
    for(let x=l;x<r;){
      const end=Math.min(x+((row%2&&x===l)?13:29)*view.scale,r)
      const t=base-(row+1)*h/4
      poly(['#794936','#8f5740','#74483a','#995d3d'][Math.floor(rand(x+row)*4)],x,t,end-1,t,end-1,t+h/4-1,x,t+h/4-1)
      if(row===3)poly('#bc865d',x,t,x-d,t-d,end-d,t-d,end-1,t)
      x=end
    }
  }
  poly('#57392e',l,base,l-d,base-d,l-d,base-d-h,l,base-h)
}
function earth(){
  const w=innerWidth,h=innerHeight
  ctx.fillStyle=gradient('#554b42','#292f2d');ctx.fillRect(0,0,w,h)
  for(let i=0;i<(w+h)*.86;i++){
    const x=w*rand(i),y=h*rand(i+564),a=i%13
    poly(['#825544','#806853','#3e3530','#241f1b'][i%4],x,y,x+a,y-4,x+a+7,y+1,x+5,y+6)
  }
}
