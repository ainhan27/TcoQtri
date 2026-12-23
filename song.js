'use strict';
let river3D=null, ready3D=false
window.River?.load.then(loaded=>ready3D=loaded)
$('waterfront').addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  river3D=null
  ready3D=false
  $('waterfront').hidden=true
  document.body.classList.remove('river')
})
function openRiver(){
  const canvas=$('waterfront')
  if(!ready3D||!canvas.getContext('webgl2',{antialias:true}))return
  try{
    river3D ||= River.create(canvas)
    document.body.classList.add('river')
    canvas.hidden=false
  }catch(error){console.warn('Dùng bản Canvas',error);river3D=null}
}
chapters.push({
  title:'Sông không ngủ',
  intro(){
    panel('Chặng 01 · Bờ Thạch Hãn','Sông không ngủ',
      '<p>Xe qua đồng. Mẹ quay lại, tay còn nắm bó mạ. “Tết con về!” Đó là lần cuối Minh thấy mẹ.</p><p>Đêm ấy, Lụa hỏi: “Em mấy tuổi?”<br>“Mười tám.”</p><p>Chị đưa đoạn dây. “Buộc mệnh lệnh lên đầu. Người ướt được, giấy thì không.”</p>'+
      (record.item==='thread'?'<small>Nhìn sợi chỉ, Minh nhớ nút buộc của mẹ.</small>':'<small>Minh gói ảnh lớp vào cùng lá thư.</small>'),
      [['Qua dòng nước sâu · Pháo mau',()=>route(false)],['Vòng qua bãi lau · Xa hơn',()=>route(true)],['Về menu',menu]])
    function route(detour){save({...record,detour,won:false});record={...saved};instruction()}
  },
  help:()=>'<p>Chạm vào dấu vàng hoặc dùng WASD / phím mũi tên để bơi. Tới gần để tự kéo người và vớt thư.</p><p>Khi thấy “Lặn ngay”, giữ nút Lặn hoặc phím cách qua quầng sáng. Thả ra để lấy hơi. Ba lần bị lộ sẽ phải bơi lại.</p><small>Đi qua '+(record.detour?'bãi lau rồi tới ':'')+'thuyền tiếp tế. Khi đò chao, cứu người rồi giữ thư trước khi hết giờ.</small>',
  create:crossing,
  after(){
    panel('Bên kia sông · Nâng cấp','Hành trang qua phố','<p>Người tiếp tế vừa được cứu sửa lại quai túi cho Minh. “Còn phải đi xa đấy.”</p>',[['Khăn lọc khói · Nhìn xa hơn',()=>upgrade('cloth')],['Quai đeo · Cõng nhanh hơn',()=>upgrade('sling')]])
    inspectItems([
      ['M7 8l22-3 5 24-21 5zM12 12l14-2 3 15-13 3z M13 34v3m5-4v3m4-4v3m5-4v3m5-5v3','Thấm nước, gấp đôi. Tầm nhìn trong khói sẽ rộng hơn.'],
      ['M10 35C0 12 16 1 29 7S38 26 22 34l-2-4C44 13 14 1 12 21l3 12zM6 21l8-2 2 6-9 2z','Chia đều sức nặng hai bên vai. Cõng Bảo qua phố nhanh hơn.']
    ])
    function upgrade(gear){
      record.gear=gear
      save(record)
      panel('Đã nâng cấp',gear==='cloth'?'Khăn lọc khói':'Quai đeo',gear==='cloth'?'<p>Khăn thấm nước. Qua màn khói, Minh sẽ nhìn xa hơn.</p>':'<p>Quai vừa vai. Khi cõng bạn, Minh sẽ đi nhanh hơn.</p>',[
        ...(chapters[1]?[['Đi tiếp',()=>advance({gear})]]:[]),['Về menu',menu]])
    }
  }
})
function crossing(){
  openRiver()
  const player=walker(25,94)
  let reset=true,burst=0,marker=null,stroke=0
  const close=new URLSearchParams(location.search).get('show')==='char'
  const route=[
    ...(record.detour?[{x:79,y:76,title:'Bơi vòng qua bãi lau'}]:[]),
    {x:44,y:60,title:'Bơi đến thuyền tiếp tế'},
    {x:65,y:47,title:'Kéo người lên khỏi nước'},
    {x:33,y:35,title:'Vớt bọc thư của Minh'},
    {x:68,y:6,title:'Lên bờ trao mệnh lệnh'}
  ]
  let index=0,gas=4,life=3,flare=record.detour?7:5,pressure=24,held=false,under=false,warn=false
  const dive=hold('Lặn · Giữ',v=>held=v)
  if(river3D)dive.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v10m-5-5 5 5 5-5M2 16q3 3 6 0t6 0 7 0M2 20q3 3 6 0t6 0 7 0"/></svg>Lặn · Giữ'
  const rescue=route.length-3
  const meter=document.createElement('div')
  meter.id='breath'
  $('mission').append(meter)
  function markerPosition(target){
    const v=river3D.project(target)
    const ceiling=innerHeight<500?102:205
    const floor=innerHeight-(innerHeight<500?82:156)
    return {x:clamp(v.x,53,innerWidth-53),y:clamp(v.y,Math.min(v.x<380?ceiling:140,floor),floor)}
  }
  return {
    aim3D(x,y){
      if(!river3D)return false
      const target=route[index]
      if(!target)return false
      const m=marker||markerPosition(target)
      player.goal=Math.abs(x-m.x)<56&&y>m.y-80&&y<m.y+36 ? target : river3D.unproject(x,y)
      return true
    },
    get destination(){return route[index]},
    get marker(){return marker},
    player,release(){held=false;player.goal=null},
    update(dt){
      const active=index>=rescue
      const want=held||keys.has(' ')
      under=want&&gas>0
      gas=clamp(gas+dt*(want?-1:1.7),0,4)
      meter.style.setProperty('--air',gas*25+'%')
      dive.classList.toggle('down',under)
      player.walk(dt,under?10:18)
      stroke-=dt
      if(player.moving&&stroke<=0&&!under){
        const walking=player.y>88||player.y<12
        wash(walking?'wood':'water')
        stroke=walking?.29:.61
      }
      burst=Math.max(0,burst-dt*2.6)
      flare-=dt
      if(flare<=1.65&&!warn){warn=true;beep(500,.92,.075,1120)}
      if(flare<=0){
        if(!under && --life===0)return fail('Pháo sáng đã rọi trúng ba lần. Đợi lời báo “Lặn ngay” rồi giữ đến khi ánh sáng tắt.')
        burst=1
        wash('boom')
        beep(115,.42,.11,43)
        warn=false
        flare=active?(record.detour?4.8:3.8):(record.detour?7:5)
      }
      if(active && index<=rescue+1 && (pressure-=dt)<=0)return fail('Bọc thư bị nước cuốn mất. Hãy tới chỗ người tiếp tế rồi quay sang trái vớt thư.')
      if(dist(player,route[index])<5.5){
        beep(660)
        index++
        marker=null
        if(index===rescue)flare=Math.min(flare,2.6)
        if(index===route.length){
          record.supply=true
          return panel('Bờ sông Thạch Hãn','Mệnh lệnh đã tới','<p>Người tiếp tế đã lên đò. Bọc thư vẫn khô.</p><p>Lụa quay thuyền đón tốp sau. “Lúc về, chị đợi ở đây.”</p>',[['Viết thư cho mẹ',win]])
        }
      }
      hud(route[index].title,'Sức '+life+'/3  ·  Hơi '+Math.ceil(gas*25)+'%'+(index>=rescue&&index<=rescue+1?'  ·  Thư '+Math.ceil(pressure)+'s':''))
      const near=flare<=1.65
      message(!gas?'Hết hơi · Thả nút Lặn':near?(under?'Giữ đến khi hết sáng':'Lặn ngay!')+' · '+flare.toFixed(1)+'s':(index===rescue?'Đò chao! “Túm lấy dây!” · ':'')+'Pháo sáng sau '+Math.ceil(flare)+'s',near||!gas)
    },
    draw(){
      const target=route[index]
      if(!target)return
      if(river3D){
        const flash=Math.min(1,Math.max(0,(1.65-flare)*.78)+burst)
        river3D.draw({player,target,t:clock,flash,under,burst,reset,close,rescue:index===rescue,letter:index===rescue+1})
        reset=false
        ctx.clearRect(0,0,innerWidth,innerHeight)
        if(close)return
        marker=markerPosition(target)
        const x=marker.x,y=marker.y
        const words=['Bãi lau','Thuyền','Cứu người','Bọc thư','Trao lệnh'][5-route.length+index]
        ctx.save()
        ctx.translate(x,y)
        const r=25+3*sin(clock*4)
        ctx.strokeStyle='#ffde8b';ctx.lineWidth=2
        ctx.shadowBlur=10;ctx.shadowColor='#ffa040'
        ctx.beginPath();ctx.ellipse(0,0,r,r*.44,0,0,PI*2);ctx.stroke()
        ctx.translate(0,-27+sin(clock*3)*3)
        poly('#ffe69f',-6,-7,0,-15,6,-7,0,1)
        ctx.font='500 15px Lora,serif'
        ctx.textAlign='center';ctx.shadowColor='#001317';ctx.shadowBlur=6
        ctx.lineWidth=4;ctx.strokeStyle='#061622b0'
        ctx.strokeText(words,0,-24);ctx.fillStyle='#fff2d7';ctx.fillText(words,0,-24)
        ctx.restore()
        if(under){
          const here=river3D.project(player)
          glow(here.x,here.y,24,'#92efffa8')
        }
        return
      }
      river()
      const boat=route[rescue-1]
      skiff(boat,.12+sin(clock*4)*(index===rescue?.24:.05))
      if(record.detour) local(route[0],()=>{
        for(let i=0;i<28;i++)line(i%2?'#999848':'#597253',2,i*2-28,0,i*2-23,-30+sin(i)*10)
      })
      if(index===rescue)person(route[index],true,false,false,'#c4a66d')
      if(index>=rescue&&index<=rescue+1)local(route[rescue+1],()=>{
        poly('#ffebbd',-14,-8,14,-8,14,8,-14,8);line('#855338',1,-14,-8,0,3,14,-8)
      },1,.16*sin(clock*3))
      if(target)mark(target)
      person(player,true,under)
      if(target)label(target,['Bãi lau','Thuyền','Cứu người','Bọc thư','Trao lệnh'][5-route.length+index],target.y<15?35:-65*view.scale)
      if(flare<1.65){
        glow(X(43),Y(15),innerHeight*1.2,'rgba(255,225,167,'+(.65-flare*.32)+')')
        line('#ffe5a5',4,0,2,innerWidth,2)
      }
    }
  }
}
