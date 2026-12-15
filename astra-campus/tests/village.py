from playwright.sync_api import sync_playwright
import pathlib,os
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1366,height=768),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(12000)
 p.goto(pathlib.Path('dist/index.html').absolute().as_uri())
 def tap(key):p.locator('[data-a="'+key+'"]').first.tap()
 def state():return p.evaluate('JSON.parse(localStorage.getItem("noel-5e.4"))')
 tap('new');tap('pet:0');tap('begin:go');tap('close')
 p.wait_for_selector('.joy')
 for k in ['z','w','ArrowUp']:
  p.keyboard.down(k);p.wait_for_timeout(750);p.keyboard.up(k)
 p.keyboard.press('m');tap('close')
 assert 2<=state()['z']<6,state()['z']
 tap('map');p.locator('dialog .map [data-a="visit:T"]').tap()
 tap('bell');p.locator('#bell').fill('8');tap('soundBell');p.locator('dialog [data-a=map]').tap()
 p.locator('dialog .map [data-a="visit:G1"]').tap()
 tap('station:work');tap('close');tap('bag');tap('close')
 p.set_viewport_size(dict(width=1024,height=768))
 p.reload();tap('resume');tap('map');p.locator('dialog .map [data-a="visit:G1"]').tap();tap('station:work')
 for _ in range(1):
  central=p.locator('.board text').all_text_contents()[0]=='O'
  p.get_by_text('Centrale' if central else 'Axiale',exact=True).tap()
  tap('check');p.locator('dialog [data-a="station:work"]').tap()
 for x,y in [(2,8),(5,6),(8,9)]:
  r=p.locator('.board').bounding_box()
  p.touchscreen.tap(r['x']+(x+.6)*r['width']/11.2,r['y']+(y+.6)*r['width']/11.2)
 tap('check')
 assert 'Bien joué' in p.locator('dialog').inner_text(),p.locator('dialog').inner_text()
 assert not errors,errors
 print('Village, reprise et tactile OK')
 b.close()
