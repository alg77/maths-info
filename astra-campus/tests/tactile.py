from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox','--disable-webgl'])
 for width,height,zoom,touch in [(1024,768,True,True),(1366,768,False,False),(820,1180,False,True)]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=touch,device_scale_factor=2 if touch else 1)
  p.set_default_timeout(4500);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path("dist/index.html").absolute().as_uri())
  def a(k):p.locator(('dialog ' if p.locator("dialog[open]").count() else "")+'[data-a="'+k+'"]').first.evaluate("e=>e.click()")
  a("teacher")
  p.evaluate('document.querySelectorAll("[name=tri]").forEach(el=>el.checked=el.value==="4")')
  a('apply');a('new');a('begin:flat');a('visit:G3');a('open:G3')
  if zoom:a("magnify")
  def pt(x,y):
   grid=p.locator('dialog .board')
   grid.scroll_into_view_if_needed()
   xy=grid.evaluate('(b,[x,y])=>{let q=new DOMPoint(x,y).matrixTransform(b.getScreenCTM());return [q.x,q.y]}',[x,y])
   (p.touchscreen.tap if touch else p.mouse.click)(*xy)
  pt(3,3);a("tool:move");pt(3,3);pt(3.5,3.5);a('tool:line');pt(2,9);pt(3.5,3.5)
  a('check');assert "Cristal doré" in p.locator("dialog").inner_text(),(p.locator('dialog').inner_text()[:360],errors)
  assert not errors,errors
  print(width,height,zoom,touch,"OK");p.close()
 b.close()
