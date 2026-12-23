'use strict';
chapters.push({
  title:'Giữ trường Bồ Đề',
  intro(){
    panel('Chặng 03 · Phòng học','Giữ trường Bồ Đề',
      '<p>Tường lỗ chỗ. Tâm, anh tiểu đội trưởng từng là sinh viên năm ba, lau kính nứt. Anh nhặt mẩu gạch giải nốt phép tính trên bảng. “Bỏ dở khó chịu lắm.”</p>'+
      (record.item==='photo'?'<p>Minh lật tấm ảnh lớp, tìm lại chỗ mình ngồi.</p>':'')+
      '<p>Đêm, anh đọc cho cả tiểu đội một bài thơ chưa có câu kết. Bụi phấn rơi xuống vai áo. “Còn mấy viên?”</p>',
      [['Ra chốt',instruction],['Về menu',menu]])
  },
  help:()=>'<p>Qua ba đợt, giữ độ bền trường trên 0. Chạm một chốt hoặc nhấn 1, 2, 3 để Tâm đỡ tối đa 2 điểm ở đó. Chọn lại để đổi chốt.</p><p>Dùng các nút bên dưới cấp đạn cho phần còn thiếu. Mỗi viên chặn 1 điểm. Bấm lại khi đủ để rút đạn. Mỗi điểm còn thiếu trừ 1 độ bền khi qua đợt.</p><small>Đạn dùng rồi không lấy lại. Đợt hai có thể băng bó đồng đội.</small>',
  create:school,
  afterLabel:'Ngồi cạnh người lính',
  after(){
    panel('Dưới chân bảng','Tiếng gọi mẹ','<p>Một chiến sĩ trẻ gục đầu lên đầu gối. “Mẹ ơi…”</p><p>Tâm khép sổ. Minh ngồi xuống. Cậu sẽ nói gì?</p>',[
      ['“Gọi đi, tớ nghe.” · Thêm giờ',()=>advance({listen:true})],
      ['“Cầm tay tớ.” · Giúp nối dây',()=>advance({listen:false})]])
  }
})
const posts=[{x:16,y:50},{x:50,y:30},{x:84,y:52}]
function schoolyard(){
  earth()
  wall(-20,15,13,65);wall(18,78,13,50);wall(82,120,13,70)
  local({x:50,y:9},()=>{
    ctx.fillStyle='#865337';ctx.fillRect(-64,-37,128,46)
    ctx.fillStyle='#1e3934';ctx.fillRect(-61,-34,122,40)
    ctx.fillStyle='#f7efd3';ctx.font='20px "Dancing Script"';ctx.textAlign='center';ctx.fillText('17 + 1 = 18',0,-8)
  },.95,-.04)
  for(const p of posts){
    local(p,()=>{
      for(let i=-2;i<=2;i++){
        const y=i*i*4
        oval('#4c3b26',i*21,y,14,9);oval('#ae9361',i*21,y-3,13,7)
        line('#dbc48a',1,i*21-8,y-5,i*21+5,y-7)
      }
    },innerWidth<520?.85:1)
  }
  for(let i=0;i<8;i++)local({x:10+(i%4)*26,y:83+Math.floor(i/4)*19},()=>{
    poly('#3a251c',-36,0,36,0,36,15,30,15,30,5,-30,5,-30,15,-36,15)
    poly('#98623e',-42,-14,32,-14,36,0,-36,0)
    line('#d29553',2,-42,-14,32,-14)
  },.92,sin(i)*.3)
}
function school(){
  const waves=[[2,1,1],[1,3,2],[3,2,3]],names=['Sân','Cửa','Lớp']
  let wave=0,ammo=record.bandage?12:14,hp=3,guard=-1,loaded=[0,0,0],hint=''
  record.scout=false
  const need=i=>Math.max(0,waves[wave][i]-(i===guard?2:0))
  const stock=()=>ammo-loaded.reduce((a,b)=>a+b,0)
  const gap=i=>need(i)-loaded[i]
  function assign(i){
    guard=i
    loaded[i]=Math.min(loaded[i],need(i))
    hint='';beep(320)
  }
  const buttons=names.map((name,i)=>control(name,()=>{
    if(!gap(i))loaded[i]=0
    else if(stock())loaded[i]++
    else if(loaded[i])loaded[i]=0
    else hint='Hết đạn · Chạm nơi đã cấp để thu lại'
    beep(550)
  }))
  const treat=control('Băng bó',()=>{
    if(!record.bandage&&stock()<2){hint='Cần đổi 2 viên lấy băng';return}
    if(!record.bandage)ammo-=2
    record.scout=true
    hp=Math.min(3,hp+1)
    hint='“Đêm nay, tớ cầm đèn cho.”'
    beep(700)
  })
  control('Qua đợt',()=>{
    if(guard<0){hint='Hãy chọn một chốt cho Tâm';return}
    ammo=stock()
    const harm=gap(0)+gap(1)+gap(2)
    hp-=harm
    beep(155,.4,.1,48)
    if(hp<=0)return fail('Trường không còn đủ sức giữ. Chọn chốt chịu sức ép lớn nhất rồi chia đạn cho chỗ còn thiếu.')
    if(wave===2)return win()
    wave++;guard=-1;loaded=[0,0,0]
    hint=wave===1?'Một người bị thương · Có thể băng bó':'Đợt cuối · Giữ lấy trường!'
  })
  controls.className='tactics'
  return {
    tap(p){
      const i=posts.findIndex(q=>Math.abs(q.x-p.x)<16&&Math.abs(q.y-p.y)<21)
      if(i>=0)assign(i)
    },
    key(k){if(['1','2','3'].includes(k))assign(+k-1)},
    update(){
      hud('Đợt '+(wave+1)+'/3 · '+(guard<0?'Chọn chốt cho Tâm':'Tâm giữ '+names[guard]),'Độ bền '+hp+'/3 · Đạn còn '+stock())
      message(hint||(guard<0?'Chạm một chốt trên sân trường':'Cấp đạn · Còn thiếu '+(gap(0)+gap(1)+gap(2))))
      buttons.forEach((b,i)=>{b.textContent=names[i]+' '+loaded[i]+'/'+need(i)})
      treat.hidden=wave!==1||record.scout
      treat.textContent=record.bandage?'Băng bó':'Băng bó (−2 đạn)'
    },
    draw(){
      landscape(schoolyard)
      posts.forEach((p,i)=>{
        const q={x:p.x,y:p.y+6}
        if(i===guard)mark(q)
        person(q,false,false,false,i===guard?'#c6a962':'#808458')
        label(p,names[i]+' · '+waves[wave][i],-48*view.scale)
        label(p,gap(i)?'Thiếu '+gap(i):'Đủ',38*view.scale,gap(i)?'#ffb28e':'#a8efd5')
      })
      if(wave===1&&!record.scout)label({x:50,y:78},'Cần băng bó',0,'#ffb28e')
    }
  }
}
