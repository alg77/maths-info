from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page(viewport=dict(width=1080,height=740))
 p.set_default_timeout(3900)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 for n,level in enumerate(['5e','4e','1re','Tle']):
  p.goto(Path('dist/Jouer.html').absolute().as_uri())
  if not n:p.screenshot(path='/tmp/choix.jpg')
  p.locator('a').nth(n).click()
  base=p.locator('#class').inner_text().split()[-1]
  assert p.locator('#python').count()==int(n>=2)
  assert p.locator('#sqlite').count()==int(n==3)
  p.locator('[data-a=teacher]').click()
  p.locator('#load').set_input_files('configs/'+('Collège' if n==0 else 'seance-'+level)+'.json')
  p.wait_for_timeout(200)
  assert base==p.locator('#class').inner_text().split()[-1]
  p.evaluate('document.querySelector("[name=locked]").checked=true;document.querySelector("[data-a=link]").click()')
  code=p.locator('dialog input').input_value()
  p.goto(p.url.split("#")[0]+"#"+code);p.reload()
  assert not p.locator('[data-a=levels]').count()
  print(level,base,"OK")
 assert not errors,errors
 b.close()
