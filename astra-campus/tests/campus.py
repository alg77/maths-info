from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1366,height=768),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack[:240],flush=True)))
 p.set_default_timeout(6000)
 p.goto(Path('dist/index.html').absolute().as_uri())
 def a(k):
  p.evaluate('''x=>{let el=document.querySelector((document.querySelector("dialog").open?"dialog ":"")+'[data-a="'+x+'"]');if(!el)throw Error(x);el.click()}''',k)
 def state():return p.evaluate('JSON.parse(localStorage.getItem("noel-5e.4"))')
 try:
  a('teacher');p.evaluate('document.querySelectorAll("[name=active]").forEach(x=>x.checked=x.value==="D1");document.querySelector("#profile").value="Express"');a('apply')
  a('new');a("begin:skip");a('visit:A');assert 'ouvriront' in p.locator('dialog').inner_text();a("close")
  a('map');a('visit:D1');a('station:find0');a('close');a('station:work')
  for i,val in enumerate(['90','30','20']):p.locator('[data-n="'+str(i)+'"]').fill(val)
  a('check');a('close');a('exitRoom')
  for k in ['Q','M','V','A','P','B','L']:
   print('entrée',k,flush=True)
   a("map");a("visit:"+k);p.wait_for_timeout(450);assert state()['room']==k
   a('station:work')
   if k=='Q':
    a("logic:0");a("reply:0:0");a("wardrobe");a("equip:0");assert state()['special']==1
   if k=='M':
    for j in [0,0,0,1,1,2,2]:a('market:'+str(j))
    assert 'Tenue prune' in state()['collection']
   if k=='B':
    for r,cycle in enumerate([[1,0,2],[0,2,2,1],[2,1,2,0]]):
     if r:a('duel:'+str(r))
     for i in cycle:a('fight:'+str((i+2)%3+1))
    assert 'Écharpe givrée' in state()['collection']
   if k=='A':
    for n in range(4):
     a("arc:"+str(n));p.wait_for_timeout(200)
     if n==3:p.locator('[data-card="0"]').tap();assert p.locator('[data-card="0"]').is_disabled()
     else:p.keyboard.press("ArrowRight");p.locator('[data-dir="ArrowLeft"]').tap();assert 'Score' in p.locator('#playbox output').inner_text()
     a("venue:A")
   if k=='P':
    for j in [0,2,0,2]:a('pole:'+str(j))
    assert "impossible" in p.locator('dialog').inner_text()
    for j in [0,1,2,1,0,2,1,0,1,2,0,2]:a('pole:'+str(j))
    assert 'Lunettes de fête' in state()['collection']
   if k=='L':
    a("fabricate:0");p.wait_for_timeout(2200);p.screenshot(path='/tmp/printer.jpg')
    p.wait_for_function('document.querySelector(".objective").textContent.includes("Collecter")',timeout=17000)
    a('station:work');a('collect');assert state()['printed']==["Sapin"]
   else:a("close")
   a("exitRoom");assert not state()['room']
  a("map");a("visit:R2");a("ride:R2");p.wait_for_timeout(1600);p.screenshot(path='/tmp/ride.jpg')
  p.wait_for_function('document.querySelector("#stopName").textContent.includes("À quai · Gare des énigmes")',timeout=22000)
  a("dismount");assert state()['x']==36,state()['x']
  p.reload();a("resume");assert state()['special']==1 and state()['souvenir']
  assert not errors,errors
  print("OK • 7 salles, jeux, Hanoï, compagnon, fabrication, train nord → est, reprise")
 except:
  print(p.locator('dialog').inner_text()[:250]);raise
 finally:b.close()
