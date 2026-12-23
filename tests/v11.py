import os
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    for flags in [[],['--disable-webgl']]:
        b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox',*flags])
        t=b.new_page(viewport={'width':800,'height':600})
        errors=[]
        t.on('pageerror',lambda e:errors.append(str(e)))
        t.goto(os.getenv('GAME_URL','http://127.0.0.1:8011/')+'81-ngay-dem-v11.html')
        t.fill('#player11','Lê Văn Minh')
        t.press('#player11','Enter')
        if flags:
            expect(t.locator('h2')).to_have_text('Mang gì theo?',timeout=10000)
        else:
            expect(t.locator('#words')).to_contain_text('Minh',timeout=25000)
        assert not errors,errors
        print(flags,'OK')
        b.close()
