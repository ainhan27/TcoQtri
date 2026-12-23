"""Run from the repo root with Python Playwright and Chromium."""
import os
from playwright.sync_api import sync_playwright, expect

URL=os.getenv('GAME_URL','http://127.0.0.1:8011/')
def shot(name):
    if os.getenv('SCREENSHOTS'):
        t.screenshot(path='anh/'+name+'.jpg',quality=88)
def click(text):
    button=t.locator('button:visible').filter(has_text=text).first
    if mobile: button.tap()
    else: button.click()
def point(x,y):
    pos=t.evaluate('([x,y])=>[X(x),Y(y)]',[x,y])
    if mobile:t.touchscreen.tap(*pos)
    else:t.mouse.click(*pos)
def goal(title):
    expect(t.locator('#target')).to_contain_text(title,timeout=9000)
def start():
    t.goto(URL)
    t.evaluate('document.fonts.ready')
    shot('menu'+suffix)
    click('Cách chơi');click('Trở về')
    click('Bắt đầu')
    t.fill('#player','M1nh')
    t.press('#player','Enter')
    expect(t.locator('.error')).to_contain_text('chữ')
    t.fill('#player',' Lê   Văn Minh ')
    if mobile:click('Viết xuống')
    else:t.press('#player','Enter')
    click('Sợi chỉ')
    click('Vòng qua' if mobile else 'Qua dòng')
    click('Vào chặng')
def cross():
    start()
    t.wait_for_timeout(300)
    shot('song'+suffix)
    if not mobile:
        t.keyboard.press('Escape')
        click('Tiếp tục')
        expect(t.locator('h2')).to_have_text('Thử lại nhé',timeout=25000)
        click('Chơi lại chặng')
    if mobile:
        point(79,76);goal('thuyền')
    point(44,60);goal('Kéo')
    shot('cuu'+suffix)
    t.wait_for_function("document.querySelector('#prompt').classList.contains('alert')")
    if mobile:
        box=t.locator('#controls button').bounding_box()
        touch=t.context.new_cdp_session(t)
        touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}]})
    else:t.keyboard.down('Space')
    t.wait_for_function("!document.querySelector('#prompt').classList.contains('alert')")
    if mobile:touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:t.keyboard.up('Space')
    expect(t.locator('#stats')).to_contain_text('3/3')
    point(65,47);goal('Vớt')
    point(33,35);goal('Lên bờ')
    point(68,6)
    click('Viết thư')
    expect(t.locator('.paper')).to_contain_text('gặt xong')
    t.reload();click('Tiếp tục')
    click('Chọn nâng cấp')
    expect(t.locator('h2')).to_have_text('Hành trang qua phố')
    click('Quai đeo' if mobile else 'Khăn lọc')
    expect(t.locator('h2')).to_have_text('Quai đeo' if mobile else 'Khăn lọc khói')
    assert t.evaluate('JSON.parse(localStorage.getItem(saveKey)).gear')==('sling' if mobile else 'cloth')
    print('01 pass',suffix)
def arrive(x,y):
    point(x,y)
    t.wait_for_function('([x,y])=>dist(stage.player,{x,y})<6',arg=[x,y])
def street():
    click('Theo Bảo');click('Vào chặng')
    point(45,83);click('Cõng Bảo')
    point(75,57);goal('bên trái')
    arrive(75,50)
    if not mobile:
        arrive(88,48)
        expect(t.locator('#stats')).to_contain_text('Đã giúp cáng')
    shot('pho'+suffix)
    if not mobile:
        t.wait_for_function("document.querySelector('#prompt').classList.contains('alert')")
        t.keyboard.down('Space')
        t.wait_for_function("!document.querySelector('#prompt').classList.contains('alert')")
        t.keyboard.up('Space')
        expect(t.locator('#stats')).to_contain_text('3/3')
    arrive(26,49)
    point(26,28);goal('Đến hầm')
    arrive(26,22);point(59,10)
    click('Mở lá thư')
    expect(t.locator('.paper')).to_contain_text('lớn thật rồi')
    assert t.evaluate('record.medic')== (not mobile)
    click('Chọn nâng cấp')
    print('02 pass',suffix)
def school():
    click('Ra chốt');click('Vào chặng')
    if not mobile:
        t.keyboard.press('1');click('Qua đợt')
        t.keyboard.press('1');click('Qua đợt')
        click('Chơi lại chặng')
    point(16,50)
    click('Cửa');click('Lớp');click('Qua đợt')
    goal('Đợt 2')
    point(50,30)
    shot('truong'+suffix)
    click('Băng bó')
    click('Sân');click('Cửa');click('Lớp');click('Lớp');click('Qua đợt')
    goal('Đợt 3')
    point(84,52)
    for text in ['Sân']*3+['Cửa']*2+['Lớp']:click(text)
    expect(t.locator('#stats')).to_contain_text('Đạn còn 0')
    click('Qua đợt')
    expect(t.locator('.paper')).to_contain_text('Thằng Bảo')
    assert t.evaluate('record.scout')
    click('Ngồi cạnh')
    print('03 pass',suffix)
def wire():
    click('Lần theo');click('Vào chặng')
    expect(t.locator('#stats')).to_contain_text('1/6' if mobile else '0/6')
    if not mobile:
        t.evaluate('()=>{for(let i=0;i<550&&running;i++)stage.update(.1)}')
        click('Chơi lại chặng')
        t.keyboard.press('1')
    for x,y,n in [(38,72,2),(38,27,1),(62,27,1),(62,72,3),(86,72,1)]:
        for _ in range(n):point(x,y)
        if x==38 and y==27:shot('day'+suffix)
    goal('Đoạn cuối')
    if mobile:
        box=t.locator('#controls button:visible').last.bounding_box()
        touch=t.context.new_cdp_session(t)
        touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':box['x']+12,'y':box['y']+12}]})
    else:
        click('Gọi trạm')
        t.keyboard.down('Space')
    expect(t.locator('h2')).to_contain_text('Nghe rõ')
    if mobile:touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:t.keyboard.up('Space')
    click('Mở lá thư')
    assert t.evaluate('record.operator')==(not mobile)
    expect(t.locator('.paper')).to_contain_text('viết cho xong')
    print('04 pass',suffix)
def run():
    start_at=int(os.getenv('FROM','1'))
    if start_at>1:
        t.goto(URL)
        t.evaluate("""([step,m])=>{save({step,name:'Lê Văn Minh',gear:m?'sling':'cloth',bandage:!m,supply:true,listen:!m});resumeSave()}""",[start_at-1,mobile])
    else:
        cross()
        click('Đi tiếp')
    if start_at<=2:
        street()
        click('Thêm hai' if mobile else 'Băng cứu')
    if start_at<=3:
        school()
        click('Cầm tay' if mobile else 'Gọi đi')
    wire()
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-webgl'])
        for mobile in [False,True]:
            suffix='-dt' if mobile else ''
            t=b.new_page(viewport={'width':390,'height':844} if mobile else {'width':1440,'height':900},has_touch=mobile,is_mobile=mobile)
            errors=[]
            t.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
            t.set_default_timeout(14000)
            run()
            assert not errors,errors
            t.close()
        b.close()
