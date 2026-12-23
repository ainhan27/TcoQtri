'use strict';
const $ = id => document.getElementById(id)
const screenUI = $('screen'), world = $('world'), controls = $('controls')
const paths = {
  sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',
  mute:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
  full:'M3 9V4h5 M16 4h5v5 M3 15v5h5 M16 20h5v-5',
  pause:'M8 5v14 M16 5v14',
  feather:'M3 21 15 9M6 18l1-7 8-8a4.3 4.3 0 0 1 6 6l-4 4h-5l2 2-2 2z',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  pad:'M8 5h8q4 0 5 5l1 6q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-6q1-5 5-5 M6 10h4M8 8v4m7-1h.3m2-2h.3',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  mail:'M2 5h20v14H2z M2 6l10 8L22 6'
}
const icon = key => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
const chapters = []
const letters = [
  'Mẹ ơi, con xin lỗi vì đi mà chưa gặt xong với mẹ.',
  'Con khai thêm một tuổi. Mẹ đừng mắng, ở đây con lớn thật rồi.',
  'Thằng Bảo nhờ con giữ một thứ. Con chưa biết nói với u nó thế nào.',
  'Anh Tâm bảo bỏ dở khó chịu lắm. Nên con sẽ viết cho xong.',
  'Tết này nếu con về muộn, mẹ cứ dọn cơm. Đừng đợi nguội, mẹ nhé. Con của mẹ,'
]
let record, saved, stage, running=false, sound=false, audio, clock=0, last=0
const keys = new Set()
const saveKey = 'la-thu-1'
const clean = s => s.normalize('NFC').trim().replace(/\s+/gu,' ')
const valid = s => s.length<=36 && /^\p{L}[\p{L}\p{M}]*(?:[ ’'\-]\p{L}[\p{L}\p{M}]*)*$/u.test(s)
function save(data){
  saved = {...data}
  try{localStorage.setItem(saveKey,JSON.stringify(saved))}catch{}
}
function beep(freq=392,duration=.16,gain=.04,end=freq){
  if(!sound || !audio)return
  const tone=audio.createOscillator(), vol=audio.createGain(), t=audio.currentTime
  tone.frequency.value=freq
  tone.frequency.exponentialRampToValueAtTime(end,t+duration)
  vol.gain.setValueAtTime(gain,t)
  vol.gain.exponentialRampToValueAtTime(.0001,t+duration)
  tone.connect(vol).connect(audio.destination)
  tone.start(); tone.stop(t+duration)
}
function toggleSound(){
  try{
    audio ||= new AudioContext()
    audio.resume()
    sound=!sound
    $('audio').innerHTML=icon(sound?'sound':'mute')
    $('audio').setAttribute('aria-label',sound?'Tắt âm thanh':'Bật âm thanh')
    beep()
  }catch{$('audio').hidden=true}
}
function boot(){
  addEventListener('resize',resize)
  try{
    const data=JSON.parse(localStorage.getItem(saveKey))
    if(data && typeof data.name==='string' && valid(data.name) && Number.isInteger(data.step) && chapters[data.step])saved=data
  }catch{}
  $('audio').innerHTML=icon('mute')
  $('audio').onclick=toggleSound
  $('full').innerHTML=icon('full')
  $('full').hidden=!document.fullscreenEnabled
  $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}
  }
  $('pause').innerHTML=icon('pause')
  $('pause').onclick=pauseGame
  for(let i=0;i<29;i++){
    const spark=document.createElement('i')
    spark.style.cssText='left:'+((i*47)%100)+'%;top:'+(49+i*23%50)+'%;animation-delay:-'+(i*.81)+'s'
    $('motes').append(spark)
  }
  menu()
  if(location.hash.startsWith('#v11=')){
    const name=clean(new URLSearchParams(location.hash.slice(1)).get('v11'))
    try{history.replaceState(null,'',location.pathname)}catch{}
    if(valid(name))choose(name)
    else signup()
  }
  requestAnimationFrame(tick)
}
function freeze(){
  running=false
  keys.clear()
  stage?.release?.()
  $('pause').hidden=$('game').hidden=true
  screenUI.hidden=false
  screenUI.className=''
}
function show(html){
  screenUI.innerHTML=html
  screenUI.scrollTop=0
}
function menu(){
  freeze()
  stage=null
  $('waterfront').hidden=true
  document.body.className=''
  ctx.clearRect(0,0,world.width,world.height)
  screenUI.className='menu'
  show(`<article class="cover">
    <div class="eyebrow">Quảng Trị · 1972</div>
    <h1><em>Lá thư</em> <span>chưa gửi</span></h1>
    <svg class="swash" viewBox="0 0 300 22" aria-hidden="true"><path d="M0 20Q137 -7 300 5Q168 4 24 19L46 15Z M90 15Q190 2 279 10Q201 6 90 15"/></svg>
    <div class="sub">81 ngày đêm Thành cổ Quảng Trị</div>
    <button class="primary" id="start">${icon('feather')}${saved?'Tiếp tục':'Bắt đầu'} ${icon('arrow')}</button>
    <nav><button id="help">${icon('pad')}Cách chơi</button><b></b><button id="about">${icon('book')}Cốt truyện</button></nav>
    ${saved?'<button id="new">Chơi từ đầu</button>':''}
  </article>`)
  $('help').onclick=()=>panel('Hướng dẫn','Cách chơi',`<p>Chạm hoặc kéo trên cảnh để di chuyển. Trên máy tính, dùng chuột, WASD hoặc phím mũi tên. Đi đến dấu vàng.</p>
    <p>Giữ nút hành động hoặc phím cách theo chỉ dẫn. Nhấn Esc hoặc nút tạm dừng để xem lại cách chơi từng chặng.</p>
    <small>Trò chơi lưu đầu chặng và thư trên trình duyệt này nếu bộ nhớ khả dụng. Âm thanh bắt đầu sau thao tác đầu tiên. Dùng nút loa để bật hoặc tắt.</small>`,[['Trở về',menu]])
  $('about').onclick=()=>panel('Truyện hư cấu · 1972','Lời hứa ngày đi',`<p>Minh, cậu học trò mười bảy tuổi, khai thêm một tuổi để đi cùng Bảo. Trong ba lô là cây bút máy của cha và lá thư chưa kịp gửi cho mẹ.</p><p>Trên đường vào Thành, Minh phải đưa một mệnh lệnh đến tay người nhận. Đường về, cậu còn một lời hứa.</p><small>Nhân vật và tình tiết hư cấu trong bối cảnh 81 ngày đêm ở Thành cổ Quảng Trị.</small>`,[['Trở về',menu]])
  $('start').onclick=()=>saved?resumeSave():signup()
  if(saved)$('new').onclick=()=>panel('Lượt chơi mới','Viết lại từ đầu?', '<p>Tiến độ cũ sẽ được thay khi bạn chọn kỷ vật.</p>',[['Điền tờ khai',signup],['Trở về',menu]])
}
function panel(tag,title,body,actions=[],paper=false){
  freeze()
  show(`<article class="${paper?'paper':'panel'}"><div class="eyebrow">${tag}</div><h2>${title}</h2>${body}<div class="actions"></div></article>`)
  const box=screenUI.querySelector('.actions')
  actions.forEach(([label,fn],i)=>{
    const b=document.createElement('button')
    b.textContent=label
    b.className=i===0?'primary':i===actions.length-1 && actions.length>2?'quiet':''
    b.onclick=fn
    box.append(b)
  })
}
function nameForm(label,button,check){
  const form=document.createElement('form')
  form.innerHTML=`<label for="player">${label}</label><input id="player" placeholder="Họ và tên" maxlength="72" required autocomplete="off" enterkeyhint="go"><div class="error" role="alert"></div><div class="actions"><button class="primary">${icon('feather')}${button}</button></div>`
  screenUI.querySelector('article').insertBefore(form,screenUI.querySelector('.actions'))
  form.onsubmit=e=>{
    e.preventDefault()
    const name=clean($('player').value)
    const error=valid(name)?check(name):'Dùng chữ cái, tối đa 36 ký tự.'
    if(error)form.querySelector('.error').textContent=error
  }
}
function signup(){
  panel('Mở đầu · Mùa hè 1972','Tờ khai','<p>Sân trường. Minh, mười bảy tuổi, dừng bút trước ô năm sinh. Bảo ghé lại.</p><p>“Viết lùi một năm đi, không thì tao đi một mình.”</p>',[['Trở về',menu]])
  screenUI.querySelector('.actions button').className='quiet'
  nameForm('Tên bạn sẽ ký ở cuối thư','Viết xuống',choose)
}
function choose(name){
  function pack(item){
    save({name,item,step:0})
    resumeSave()
  }
  panel('Ngày lên đường','Mang gì theo?',`<p>Nét mực run. Minh đã thành mười tám trên giấy. Bên cạnh cây bút máy của cha, còn vừa một kỷ vật.</p>`,
    [['Sợi chỉ mẹ buộc',()=>pack('thread')],['Tấm ảnh lớp',()=>pack('photo')],['Điền lại tên',signup]])
  inspectItems([
    ['M3 32Q17 32 22 12C24 3 13 1 12 12S32 30 34 20 24 16 27 24L37 36M18 22l-3-4','Sợi chỉ nhỏ như một nét mực. Mẹ dạy Minh thắt nút từ ngày còn đi thả diều.'],
    ['M3 10l32-5 3 25-32 5z M8 13l24-4 2 16-24 4z M12 24l4-7 6 5 4-5 5 4','Mặt sau tấm ảnh còn tên của cả lớp. Bảo đứng hàng cuối, sát bên Minh.']
  ])
}
function resumeSave(){
  record={...saved}
  if(record.won)return letter()
  document.body.className=record.step===0?'dialogue':''
  chapters[record.step].intro()
}
function instruction(){
  const def=chapters[record.step]
  panel('Chặng 0'+(record.step+1)+' · Cách chơi',def.title,def.help(),[['Vào chặng',startStage],['Về menu',menu]])
}
function startStage(){
  record={...saved}
  $('waterfront').hidden=true
  document.body.className='playing'
  resize()
  const def=chapters[record.step]
  $('chapter').textContent='0'+(record.step+1)+' · '+def.title
  controls.replaceChildren()
  $('breath')?.remove()
  controls.className=""
  message('')
  stage=def.create()
  play()
}
function play(){
  screenUI.hidden=true
  $('game').hidden=$('pause').hidden=false
  running=true
  last=performance.now()
  stage.update(0)
}
function pauseGame(){
  if(!running)return
  panel('Tạm dừng',chapters[record.step].title,chapters[record.step].help(),[['Tiếp tục',play],['Chơi lại chặng',startStage],['Về menu',menu]])
}
function fail(reason){
  beep(140,.5,.05,85)
  panel('Chưa hoàn thành','Thử lại nhé', '<p>'+reason+'</p>',[['Chơi lại chặng',startStage],['Xem hướng dẫn',instruction],['Về menu',menu]])
}
function win(){
  record.won=true
  save(record)
  letter()
}
function letter(){
  const def=chapters[record.step]
  panel('Hoàn thành chặng 0'+(record.step+1)+' · '+def.title,'Thư gửi mẹ',
    letters.slice(0,record.step+1).map(t=>'<p>'+t+'</p>').join(''),
    [[def.afterLabel||'Chọn nâng cấp',def.after],['Chơi lại chặng',()=>{save({...record,won:false});resumeSave()}],...(def.after===menu?[]:[['Về menu',menu]])],true)
}
function advance(choice){
  if(!chapters[record.step+1])return menu()
  save({...record,...choice,step:record.step+1,won:false})
  resumeSave()
}
function message(text,alert=false){
  $('prompt').textContent=text
  $('prompt').className=alert?'alert':''
}
function hud(target,stats){
  if($('target').textContent!==target)$('target').textContent=target
  if($('stats').textContent!==stats)$('stats').textContent=stats
}
function control(label,fn){
  const btn=document.createElement('button')
  btn.textContent=label
  btn.onclick=()=>{if(running)fn()}
  controls.append(btn)
  return btn
}
function hold(label,set){
  const b=control(label,()=>{})
  b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId)
    set(true)
  }
  b.oncontextmenu=e=>e.preventDefault()
  b.onlostpointercapture=()=>set(false)
  return b
}
function walker(x,y){
  return {x,y,goal:null,moving:false,walk(dt,speed,block=()=>false){
    const axis=(a,b)=>Number(keys.has(a)||keys.has(b))
    let dx=axis('d','arrowright')-axis('a','arrowleft'), dy=axis('s','arrowdown')-axis('w','arrowup')
    if(dx||dy)this.goal=null
    else if(this.goal){
      dx=this.goal.x-this.x;dy=this.goal.y-this.y
      if(Math.hypot(dx,dy)<.4)this.goal=null
    }
    const len=Math.hypot(dx,dy)
    this.moving=len>0
    if(!len)return
    const k=Math.min(1,dt*speed/len)
    const nx=clamp(this.x+dx*k,1,99),ny=clamp(this.y+dy*k,1,99)
    if(!block(nx,this.y))this.x=nx
    if(!block(this.x,ny))this.y=ny
  }}
}
function aim(e){
  if(!running)return
  if(stage.aim3D?.(e.clientX,e.clientY))return
  const p={x:(e.clientX-view.left)/view.w*100,y:(e.clientY-view.top)/view.h*100}
  if(stage.player)stage.player.goal=p
  else if(e.type==='pointerdown')stage.tap?.(p)
}
world.onpointerdown=e=>{world.setPointerCapture(e.pointerId);aim(e)}
world.onpointermove=e=>{if(world.hasPointerCapture(e.pointerId))aim(e)}
addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(running)pauseGame()
    else if(screenUI.querySelector('h2') && screenUI.querySelector('.eyebrow')?.textContent==='Tạm dừng')play()
    return
  }
  if(e.ctrlKey||e.altKey||e.metaKey||['Control','Alt','Meta'].includes(e.key)){keys.clear();return}
  if(!running)return
  const key=e.key.toLowerCase()
  if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(key))e.preventDefault()
  const opposite={w:'s',s:'w',a:'d',d:'a',arrowright:'arrowleft',arrowleft:'arrowright',arrowup:'arrowdown',arrowdown:'arrowup'}
  keys.delete(opposite[key])
  keys.add(key)
  if(!e.repeat)stage.key?.(key)
})
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
addEventListener('blur',pauseGame)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
function tick(now){
  const dt=clamp((now-last)/1000,0,.1)
  last=now
  if(running&&!window.riverLab?.stopped){
    clock+=dt
    stage.update(dt)
    stage.draw()
  }
  requestAnimationFrame(tick)
}
// Explicit test mode only. The same update and drawing paths serve normal play.
if(new URLSearchParams(location.search).has('lab')){
  window.riverLab={
    stopped:true,
    step(n=1,dt=1/60){
      for(let i=0;i<n&&running;i++){clock+=dt;stage.update(dt)}
      if(running)stage.draw()
    }
  }
}

// UI foley. One soft tap on hover, a pair of wooden knocks and an
// overtone on selection. No recordings are needed for offline play.
function foley(kind){
  if(!audio||!sound)return
  const t=audio.currentTime
  function chime(hz,seconds,level,delay=0){
    const tone=audio.createOscillator(),gain=audio.createGain(),at=t+delay
    tone.frequency.setValueAtTime(hz,at)
    tone.frequency.exponentialRampToValueAtTime(hz*.88,at+seconds)
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(level,at+.004)
    gain.gain.exponentialRampToValueAtTime(.0001,at+seconds)
    tone.connect(gain).connect(audio.destination)
    tone.start(at);tone.stop(at+seconds)
  }
  if(kind==='hover'){chime(1620,.055,.011);return}
  chime(kind==='item'?457:370,.13,.053)
  chime(1780,.065,.023,.014)
  chime(810,.28,.016,.032)
  if(kind==='item')chime(1190,.46,.025,.082)
}
let soundChosen=false
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  if(button.id==='audio'){soundChosen=true;return}
  if(!soundChosen&&!window.riverLab){
    soundChosen=true
    if(!sound)toggleSound()
  }
  if(button.id==='pause'||button.id==='full')return
  foley(button.dataset.detail?'item':'click')
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const rect=button.getBoundingClientRect()
  const pulse=document.createElement('div')
  pulse.className='inkwave'
  pulse.style.left=(e.detail?e.clientX:rect.left+rect.width/2)+'px'
  pulse.style.top=(e.detail?e.clientY:rect.top+rect.height/2)+'px'
  document.body.append(pulse)
  pulse.onanimationend=()=>pulse.remove()
},true)
document.addEventListener('pointerover',e=>{
  const b=e.target.closest('button')
  if(b&&!b.contains(e.relatedTarget)&&e.pointerType==='mouse')foley('hover')
})
function inspectItems(items){
  const box=screenUI.querySelector('.actions')
  const description=document.createElement('div')
  description.className='preview'
  description.setAttribute('aria-live','polite')
  box.before(description)
  const select=(b,item)=>{
    if(b.classList.contains('selected'))return
    for(const el of box.children)el.classList.toggle('selected',el===b)
    description.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="'+item[0]+'"/></svg><small>'+item[1]+'</small>'
  }
  items.forEach((item,i)=>{
    const b=box.children[i]
    b.dataset.detail='item'
    b.onpointerenter=b.onfocus=()=>select(b,item)
  })
  select(box.children[0],items[0])
}

let noiseBuffer
function wash(kind){
  if(!sound||!audio)return
  if(!noiseBuffer){
    noiseBuffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
    const samples=noiseBuffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  }
  const [length,cutoff,volume]={
    wood:[.12,330,.16],water:[.52,1550,.044],boom:[.89,620,.24]
  }[kind]
  const stream=audio.createBufferSource(),filter=audio.createBiquadFilter()
  const gain=audio.createGain(),t=audio.currentTime
  stream.buffer=noiseBuffer
  filter.frequency.setValueAtTime(cutoff,t)
  filter.frequency.exponentialRampToValueAtTime(cutoff*.17,t+length)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(volume,t+(kind==='water'?.06:.008))
  gain.gain.exponentialRampToValueAtTime(.0001,t+length)
  stream.connect(filter).connect(gain).connect(audio.destination)
  stream.start(t,Math.random()*(1-length),length)
}
