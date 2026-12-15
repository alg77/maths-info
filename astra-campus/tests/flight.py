"""Parcours court 3D avec lien de classe et contrôles tactiles simulés."""
import os,pathlib,subprocess
from playwright.sync_api import sync_playwright
s=subprocess.check_output(['node','--input-type=module','-e','import {defaults} from "./scenarios/noel.js";import {encode} from "./src/config.js";console.log(encode({...defaults,active:["D1"],profile:"Express",bonus:false,attractions:false}))']).decode().strip()
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1024,height=768),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(16000)
 p.goto(pathlib.Path('dist/index.html').absolute().as_uri()+'#'+s)
 def a(k):
  p.locator('dialog [data-a="'+k+'"]' if p.locator('dialog[open]').count() else '[data-a="'+k+'"]').first.tap()
 a('new');a('begin:skip')
 assert p.locator('dialog .map button').count()==11
 a('visit:D1');a('station:find0');a('close');a('station:work')
 for i,val in enumerate(['90','30','20']):p.locator('[data-n="'+str(i)+'"]').fill(val)
 a("check");a("visit:F");a('station:work')
 for i in [0,1,2]:a('seq:'+str(i))
 a("truth");a("set:D1");a("win")
 p.wait_for_selector(".cut")
 p.wait_for_function('document.querySelector("#caption")?.textContent.includes("En route")',timeout=42000);p.wait_for_timeout(4500);p.screenshot(path="/tmp/vol.jpg")
 p.wait_for_selector("dialog[open] [data-a=cinema]",timeout=65000)
 a("cinema");p.wait_for_selector(".cut");p.wait_for_timeout(1200)
 a("end")
 assert "Noël est sauvé" in p.locator("dialog").inner_text()
 a("close");a("pause");a("leave")
 for i in range(3):
  a("teacher");a("demos");a("demo:"+str(i))
  if i==0:
   p.locator(".temp input").evaluate('e=>{e.value=2;e.dispatchEvent(new Event("input"))}')
  else:
   for j in ([2,0,1] if i==1 else [1,4,0,3,2]):a("pick:"+str(j))
  a("check")
  assert "Exemple résolu" in p.locator("dialog").inner_text(),(i,errors,p.locator("dialog").inner_text())
  a("close")
 assert not errors,errors
 print("OK • lien de classe, une mission 3D, finale, décollage et trois démonstrations")
 b.close()
