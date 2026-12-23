"""Test real pointer/keyboard events in a controlled game clock, including offline."""
import os
from playwright.sync_api import sync_playwright,expect

root=os.getenv('GAME_URL','http://127.0.0.1:8011/')
offline=root+'dist/la-thu-chua-gui.html'
def shot(label):
    if os.getenv('SCREENSHOTS'):
        t.wait_for_timeout(480)
        t.screenshot(path='anh/'+label+suffix+'.jpg',quality=92,timeout=60000)
def click(label):
    btn=t.locator('button:visible').filter(has_text=label).first
    if mobile:btn.tap()
    else:btn.click()
def step(n=1):
    t.evaluate('n=>riverLab.step(n)',n)
def mark():
    x,y=t.evaluate('()=>[stage.marker.x,stage.marker.y]')
    if mobile:t.touchscreen.tap(x,y)
    else:t.mouse.click(x,y)
    assert t.evaluate('stage.player.goal===stage.destination')
def approach(title):
    mark()
    t.evaluate('''()=>{let goal=stage.destination
      for(let i=0;i<350&&running&&goal===stage.destination;i++){clock+=1/60;stage.update(1/60)}
    }''')
    step()
    if title:expect(t.locator('#target')).to_contain_text(title)
def play():
    t.goto((offline if mobile else root)+'?lab')
    t.evaluate('document.fonts.ready')
    assert t.evaluate('River.load')
    click('Bắt đầu')
    t.fill('#player','Lê Văn Minh')
    t.press('#player','Enter')
    shot('ky-vat')
    click('Sợi chỉ')
    shot('chan-dung')
    click('Vòng qua' if mobile else 'Qua dòng')
    click('Vào chặng')
    step()
    assert t.evaluate("!!river3D && !$('waterfront').hidden && !!river3D.renderer.getContext()")
    shot('ben-3d')
    assert t.evaluate('river3D.pose().Head[1]')>1.6
    if not mobile:
        t.keyboard.down('w');step(10);t.keyboard.up('w')
        assert t.evaluate('stage.player.y')<94
        step(930)
        expect(t.locator('h2')).to_have_text('Thử lại nhé')
        click('Chơi lại chặng');step()
    else:approach('thuyền')
    approach('Kéo')
    for _ in range(4):step(15)
    shot('dau-hieu')
    step(54)
    shot('phao-sang')
    if mobile:
        box=t.locator('#controls button').bounding_box()
        touch=t.context.new_cdp_session(t)
        touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':box['x']+40,'y':box['y']+40}]})
    else:t.keyboard.down('Space')
    for _ in range(3):step(12)
    assert t.evaluate('river3D.pose().Head[1]')<0,t.evaluate('river3D.pose()')
    expect(t.locator('#stats')).to_contain_text('3/3')
    if mobile:touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:t.keyboard.up('Space')
    approach('Vớt')
    approach('Lên bờ')
    approach(None)
    click('Viết thư')
    expect(t.locator('.paper')).to_contain_text('gặt xong')
    click('Chọn nâng cấp')
    click('Khăn lọc')
    click('Đi tiếp')
    expect(t.locator('h2')).to_contain_text('Phố')
    assert not errors,errors
    if mobile:assert requests==[offline+'?lab'],requests
    print('3D PASS',suffix or 'desktop',t.evaluate("performance.getEntriesByType('resource').filter(e=>!e.name.startsWith('data:')).length"))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    for mobile in ([True] if os.getenv("MOBILE") else [False,True]):
        suffix='-dt' if mobile else ''
        t=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1280,'height':800},has_touch=mobile,is_mobile=mobile)
        errors,requests=[],[]
        t.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
        t.on('console',lambda m:errors.append(m.text[:250]) if m.type=='error' else None)
        t.on('request',lambda r:requests.append(r.url) if r.url.startswith('http') else None)
        play()
        t.close()
    b.close()
