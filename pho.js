'use strict';
chapters.push({
  title:'Phố không còn số nhà',
  intro(){
    panel('Chặng 02 · Phố đổ','Phố không còn số nhà',
      '<p>Minh và Bảo bò qua chỗ trước kia là một con phố. Mỗi đứa nửa phong lương khô. Bảo kể chuyện cưới cô hàng xóm, rồi chuyện cái ao sau nhà.</p><p>“Tao về, tao tát ao. Mày chỉ việc hứng.”</p>',
      [['Theo Bảo qua phố',instruction],['Về menu',menu]])
  },
  help:()=>'<p>Chạm hoặc dùng phím di chuyển đến từng dấu vàng. Sau khi hầm sập, cõng Bảo qua hai khe tường. Có thể ghé dấu xanh để giúp người cáng thương.</p><p>Giữ Nấp hoặc phím cách khi có cảnh báo, thả khi yên. Tránh bị vùi ba lần và đến hầm trước khi khói phủ kín.</p><small>'+(record.gear==='cloth'?'Khăn lọc khói giúp nhìn xa hơn.':'Quai đeo giúp cõng Bảo nhanh hơn.')+'</small>',
  create:street,
  after(){
    panel('Chuẩn bị · Trường Bồ Đề','Chiếc túi còn trống','<p>Bên cửa hầm có người nhờ chuyển đồ lên trường. Minh buộc lại khăn đất. Túi còn vừa một gói.</p>',[['Băng cứu thương',()=>advance({bandage:true})],['Thêm hai viên đạn',()=>advance({bandage:false})]])
  }
})
function ruins(){
  earth()
  for(const [y,g] of [[65,75],[36,26]]){
    wall(-20,g-12,y);wall(g+12,120,y)
    wall(-20,g-18,y-6,21);wall(g+18,120,y-6,21)
  }
  for(const x of [10,78]){
    wall(x,x+14,12,60);wall(x-5,x+7,18)
  }
  const x=X(59),y=Y(10)
  poly('#161b1a',x-38,y,x-35,y-29,x,y-48,x+38,y-28,x+40,y)
  line('#987451',6,x-38,y,x-38,y-29,x,y-48,x+38,y-29,x+38,y)
  glow(x,y-20,65,'#ffcf7477')
  line('#fff2d3',5,x-10,y-20,x+10,y-20);line('#fff2d3',5,x,y-30,x,y-10)
}
function street(){
  const player=walker(29,96), helper={x:88,y:48}
  const dest=[{x:45,y:83},{x:75,y:57},{x:26,y:28},{x:59,y:10}]
  const tasks=['Bò đến bên Bảo','Khe tường bên phải','Khe tường bên trái','Đến hầm cứu thương']
  let next=0,held=false,down=false,life=3,blast=6,left=48,notice=0,quiet=0
  record.medic=false
  const shelter=hold('Nấp · Giữ',v=>held=v)
  function block(x,y){
    return (Math.abs(y-65)<3&&Math.abs(x-75)>11)||(Math.abs(y-36)<3&&Math.abs(x-26)>11)
  }
  return {
    player,release(){held=false;player.goal=null},
    update(dt){
      if(quiet){
        quiet-=dt
        if(quiet<=0)panel('Hầm cứu thương','“Bảo, đến rồi.”','<p>Bảo đã im. Minh đặt nửa miếng lương khô còn lại bên tay bạn. Trong khăn là một nắm đất quê.</p>',[['Mở lá thư',win]])
        return
      }
      down=held||keys.has(' ')
      shelter.classList.toggle('down',down)
      if(!down)player.walk(dt,next?(record.gear==='sling'?20:15):13,block)
      if(next){
        left-=dt
        blast-=dt
        if(left<=0)return fail('Khói phủ kín lối. Theo khe bên phải trước, rồi sang trái để tới hầm.')
        if(blast<1.7 && blast+dt>=1.7)beep(290,1,.08,690)
        if(blast<=0){
          if(!down&&--life===0)return fail('Gạch vỡ đã chắn lối. Giữ Nấp khi nghe tiếng rít cho đến khi hết cảnh báo.')
          beep(96,.5,.16,39);blast=6
        }
        if(!record.medic && dist(player,helper)<7){record.medic=true;notice=2;beep(720)}
      }
      if(dist(player,dest[next])<5.5){
        player.goal=null
        next++
        if(next===1){
          beep(160,.65,.16,35)
          return panel('Phố đổ · Hầm sập','Một loạt pháo','<p>Khói tan bớt. Bảo vẫn cười, nhưng không đứng dậy được. Nó dúi cho Minh chiếc khăn.</p><p>“Giữ hộ tao. Đừng nói với u tao là tao đau.”</p>',[['Cõng Bảo',play]])
        }
        if(next===dest.length){
          quiet=3.2
          $('game').hidden=$('pause').hidden=true
          return
        }
      }
      notice-=dt
      hud(tasks[next],next?'Sức '+life+'/3 · Khói '+Math.ceil(left)+'s'+(record.medic?' · Đã giúp cáng':''):'Chạm đích hoặc dùng phím mũi tên')
      const alert=blast<1.7
      message(!next?'“Đợi tao với, Bảo.”':alert?(down?'Nằm yên':'Nấp ngay!')+' · '+blast.toFixed(1)+'s':notice>0?'“Đêm rút, để tôi đỡ cáng.”':'Loạt pháo sau '+Math.ceil(blast)+'s',alert)
    },
    draw(){
      landscape(ruins)
      if(next===0)person(dest[0])
      if(!record.medic&&next){
        person(helper,false,false,false,'#bead8d');mark(helper,'#93edd8')
      }
      if(next){
        const x=X(player.x),y=Y(player.y),r=Math.max(64,Math.min(view.h,view.w)*(.19+.39*left/48+(record.gear==='cloth'?.21:0)))
        const fog=ctx.createRadialGradient(x,y,r*.36,x,y,r)
        fog.addColorStop(0,'#aaa39900');fog.addColorStop(1,'#2e3438e8')
        ctx.fillStyle=fog;ctx.fillRect(0,0,innerWidth,innerHeight)
        for(let i=0;i<60;i++)oval('#eaddb00f',(i*97+clock*25)%innerWidth,innerHeight*rand(i),65,26)
      }
      local(player,()=>{
        if(down)ctx.scale(1,.5)
        if(next){
          line('#26372a',8,-24,-9,-20,-27,15,-36)
          line('#96935f',11,-20,-27,15,-36)
          oval('#c99773',16,-36,8,8);oval('#363825',16,-41,8,5)
        }
      })
      person(player,false,false,!down&&player.moving,'#758255',down)
      if(next===2&&!record.medic)label(helper,'Đỡ cáng',26,'#93edd8')
      if(next<dest.length){
        mark(dest[next])
        label(dest[next],['Bảo','Khe phải','Khe trái','Hầm cứu thương'][next],next===3?36:-52*view.scale)
      }else{
        ctx.fillStyle='#02121ccb';ctx.fillRect(0,0,innerWidth,innerHeight)
      }
    }
  }
}
