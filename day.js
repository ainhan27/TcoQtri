'use strict';
chapters.push({
  title:'Sợi dây',
  intro(){
    panel('Chặng 04 · Mưa xuống','Sợi dây','<p>Mỗi giọt mưa rơi vào chiếc ca nhôm lại làm nó rung lên. Dưới hầm, nước đã tới bụng. “Trong ấy còn ai…” Tiếng gọi tắt giữa câu.</p><p>Tâm trao cuốn sổ thơ. “Anh giữ đầu này. Em đi.”</p>',
      [['Lần theo dây',instruction],['Về menu',menu]])
  },
  help:()=>'<p>Chạm từng mối nối hoặc nhấn phím 1–6 để xoay theo chiều kim đồng hồ. Lần theo đường chấm từ trái sang phải. Dây sáng vàng khi có tín hiệu.</p><p>Khi đủ sáu mối, có thể dùng sáu giây gọi trạm phụ. Giữ hai đầu bằng nút bên dưới hoặc phím cách trong hai giây trước khi ngập.</p><small>'+(record.listen?'Người lính nghe máy giúp thêm 12 giây.':'Người lính đã nối sẵn mối đầu.')+' Tình huống hư cấu, không làm theo.</small>',
  create:wire,
  afterLabel:'Nhận lệnh rút',
  after:()=>advance({})
})
function shelter(){
  ctx.fillStyle=gradient('#263437','#122d35')
  ctx.fillRect(0,0,innerWidth,innerHeight)
  for(let i=-1;i<=11;i++){
    const x=X(i*10),y=Y(0)
    line('#3f372f',view.w*.1,x,y,x+43,innerHeight)
    line('#6f5941',2,x,y,x+43,innerHeight)
  }
  wall(-20,130,4,70)
  for(const p of [{x:1,y:0},{x:99,y:0}]){
    local(p,()=>{
      line('#765030',19,0,45,0,-85)
      line('#9c7442',3,-6,45,-6,-85)
      glow(0,12,95,'#ffb43a9d')
      oval('#ffec98',0,12,6,10)
    })
  }
}
function wire(){
  // Exits are indexed clockwise, starting at the top.
  const nodes=[
    [14,72,1,3],[38,72,0,3],[38,27,1,2],
    [62,27,1,3],[62,72,0,1],[86,72,1,3]
  ].map(([x,y,a,b],i)=>({x,y,a,b,turn:[record.listen?1:0,2,3,1,1,1][i]}))
  const limit=record.listen?54:42
  let time=limit,connected=0,grip=0,held=false,radio=0
  record.operator=false
  function sync(){
    let n=0
    for(const node of nodes){
      if(node.turn%(node.b-node.a===2?2:4)!==0)break
      n++
    }
    if(n>connected)beep(330+n*52,.14)
    connected=n
  }
  function rotate(i){
    if(i<connected||i>=nodes.length||i<0)return
    nodes[i].turn=(nodes[i].turn+1)%4
    beep(230,.08)
    sync()
  }
  const call=control('Gọi trạm phụ · −6s',()=>{
    if(connected===6&&!record.operator&&time>8){
      record.operator=true;time-=6;beep(790,.28)
    }
  })
  const link=hold('Giữ hai đầu',v=>held=v)
  sync()
  return {
    tap(p){
      const i=nodes.findIndex(n=>Math.abs(n.x-p.x)<12&&Math.abs(n.y-p.y)<18)
      if(i>=0)rotate(i)
    },
    key(k){if(/^[1-6]$/.test(k))rotate(+k-1)},
    release(){held=false;grip=0},
    update(dt){
      time-=dt;radio-=dt
      if(radio<=0){
        beep(195+connected*64,.2,.06,80);radio=3
      }
      if(time<=0)return fail('Nước đã ngập mối dây cuối. Xoay từng đoạn theo đường chấm, từ trái sang phải.')
      const ready=connected===6
      call.hidden=!ready||record.operator
      call.disabled=time<=8
      link.hidden=!ready
      grip=ready&&(held||keys.has(' '))?grip+dt:0
      link.classList.toggle('down',grip>0)
      if(grip>=2){
        beep(510,.6,.06,120)
        return panel('Đường dây đã thông','“Nghe rõ.”','<p>Giọng Tâm rất gần. “Nếu anh chưa ra, đưa cuốn sổ cho Hạnh.”</p><p>Rồi chỉ còn tiếng rè.</p>',[['Mở lá thư',win]])
      }
      hud(ready?'Đoạn cuối quá ngắn…':'Xoay mối dây số '+(connected+1),connected+'/6 mối · Còn '+Math.ceil(time)+'s'+(record.operator?' · Đã gọi trạm':''))
      const fragments=['“…còn…?”','“A… lô…”','“Còn ai…”','“…nghe…”','“…nghe rõ…”','“Minh… nghe…”']
      message(ready?(grip?'Giữ tiếp '+(2-grip).toFixed(1)+'s':record.operator?'“Tôi sẽ chỉ đường.” · Giữ hai đầu':'Nắm hai đầu dây trong 2 giây'):fragments[connected]+'  ·  Chạm để xoay',time<10)
    },
    draw(){
      landscape(shelter)
      const water=Y(92*time/limit)
      ctx.fillStyle='#124665c9';ctx.fillRect(0,water,innerWidth,innerHeight)
      line('#88c4d9',2,0,water,innerWidth,water)
      for(let i=0;i<350;i++){
        const x=rand(i)*innerWidth,y=(rand(53+i)*innerHeight+clock*310)%innerHeight
        if(y>water)line('#8fc6d74d',1,x,y,x+16+12*sin(i+clock),y)
        else line('#bee3e440',1,x,y,x-4,y+13)
      }
      const r=clamp(Math.min(view.w*.105,view.h*.17),20,56)
      const ends=[{x:0,y:72},...nodes,{x:100,y:72}]
      for(let i=1;i<ends.length;i++){
        const p=ends[i-1],q=ends[i]
        ctx.setLineDash(i<=connected+1?[]:[5,7])
        line(i<=connected+1?'#f5c362':'#ffe9bd93',4,X(p.x),Y(p.y),X(q.x),Y(q.y))
      }
      ctx.setLineDash([])
      nodes.forEach((n,i)=>{
        const x=X(n.x),y=Y(n.y),c=i<connected?'#ffda81':i===connected?'#f3bc64':'#96baba'
        if(i<=connected)glow(x,y,r*1.7,'#f7c5708c')
        oval(c,x,y,r+2,r+2);oval('#09222b',x,y,r,r)
        for(const direction of [n.a,n.b]){
          const a=(direction+n.turn)*PI/2
          line(i<connected?'#ffcf69':'#d2dede',7,x,y,x+r*sin(a),y-r*cos(a))
        }
        oval(c,x,y,6,6)
        label(n,String(i+1),-r-20,c)
      })
      if(record.operator){
        line('#ffda81',3,X(62),Y(27),X(89),Y(27))
        label({x:89,y:27},'Trạm phụ')
      }
      person({x:86,y:96},true)
      if(grip>0){
        ctx.fillStyle='#ffde98';ctx.fillRect(0,innerHeight-6,innerWidth*grip/2,6)
      }
    }
  }
}
