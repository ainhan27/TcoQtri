"""Measure Web Audio output of the original selection sounds in Chromium."""
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':840,'height':570})
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.add_init_script("""{
      const connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(dest,...args){
        if(dest===this.context.destination){
          if(!window.meter){
            window.meter=this.context.createAnalyser()
            meter.fftSize=16384
          }
          connect.call(this,meter)
        }
        return connect.call(this,dest,...args)
      }
    }""")
    t.goto(os.getenv('GAME_URL','http://127.0.0.1:8011/'))
    t.click('#start')
    t.fill('#player','Minh')
    t.press('#player','Enter')
    t.wait_for_timeout(650)
    t.locator('[data-detail]').first.click()
    t.wait_for_timeout(120)
    measure="""()=>{const samples=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return samples.reduce((a,b)=>Math.max(a,Math.abs(b)),0)}"""
    peak=t.evaluate(measure)
    print('peak',peak)
    assert 0.005<peak<1
    t.click('#audio')
    t.wait_for_timeout(600)
    t.get_by_text('Qua dòng nước sâu',exact=False).first.click()
    t.wait_for_timeout(140)
    assert t.evaluate(measure)<.001
    print('Muted: OK')
    t.get_by_text('Vào chặng',exact=True).click()
    t.wait_for_function('river3D && clock>0.08',timeout=50000)
    t.keyboard.down('w')
    t.wait_for_function('stage.player.y<89',timeout=55000)
    t.keyboard.up('w')
    t.keyboard.press('Escape')
    print('Real-time',t.evaluate('[clock,stage.player.y,river3D.pose().Head]'))
    assert not t.evaluate('running')
    assert not errors,errors
    b.close()
