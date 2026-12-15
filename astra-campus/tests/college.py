"""Depuis la racine du projet, avec Playwright Python et Chromium."""
from playwright.sync_api import sync_playwright
import pathlib,os,json,subprocess
t=sync_playwright().start()
b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
p=b.new_page(viewport=dict(width=1366,height=768),has_touch=True)
errors=[]
p.on('pageerror',lambda e: errors.append(str(e)))
p.set_default_timeout(10000)
p.goto(pathlib.Path('dist/index.html').absolute().as_uri())
def a(x):
 p.locator(('dialog ' if p.locator("dialog[open]").count() else "")+'[data-a="'+x+'"]').first.evaluate('e=>e.click()')
def fill(i,v):
 p.locator('dialog [data-n="'+str(i)+'"]').evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input"))}',str(v))
def point(pt):
 p.locator('.board').evaluate('''(e,[x,y])=>{let b=e.getBoundingClientRect();e.dispatchEvent(new MouseEvent("click",{clientX:b.x+b.width*(x+.6)/11.2,clientY:b.y+b.height*(y+.6)/11.2}))}''',pt)

bank=json.loads(subprocess.check_output(['node','--input-type=module','-e','import {generate,defaults} from "./scenarios/noel.js";console.log(JSON.stringify(generate(defaults)))']))
try:
 a('new');p.locator('#size').select_option("4");a("pet:2");assert p.locator('#size').input_value()=="4";a("begin:skip")
 ids=['N1','G1','G2','D1','N2','N3','G3']
 for id in ids:
  print(id,flush=True)
  a("visit:"+id);p.wait_for_timeout(280)
  if id=="N1":
   p.keyboard.down('ArrowUp');p.wait_for_timeout(490);p.keyboard.up("ArrowUp");a("pause");a("close")
   assert p.evaluate('JSON.parse(localStorage.getItem("noel-5e.4")).z')<4.75
  for n,e in enumerate(bank[id]):
   if "doc" in e:a("station:find"+str((n+6)%3));a("close")
   a("station:work")
   if p.locator('dialog [data-a=combine]').count():a('combine')
   ans=e['answer']
   if e['type']=='steps':
    for i,j in enumerate(e['order']):
     a('op:'+str(j));fill(0,ans[i]);a('check')
   else:
    if e['type']=='values':
     for i,v in enumerate(ans):fill(i,v)
    elif e['type']=='tiles':
     tiles=e['tiles'].copy()
     for val in ans:
      j=tiles.index(val);tiles[j]=None;a('pick:'+str(j))
     if e.get('result')!=None:fill(0,e['result'])
    elif e['type']=='grid':
     for v in ans:point(v)
     a('tool:line')
     for u,v in e.get('edges',list(zip(ans,ans[1:]+ans[:1])) if e.get('lines') else []):point(u);point(v)
     if e.get('circle'):a('circle')
    a('check')
   assert any(k in p.locator('dialog h2').inner_text() for k in ['Bien joué','retrouvé','dorée']),(e,p.locator('dialog').inner_text())

   if n==len(bank[id])-1:assert "Élève 4" in p.locator("dialog").inner_text()
   a('close')
  a('station:chief');assert p.locator("dialog [data-a^=offer]").count()>=2
  a('close');a("exitRoom");a("map")
 a("visit:F");a("station:work")
 for i in [0,1,2]:a('seq:'+str(i))
 a('truth')
 for id in ['N3','G1','G2','N1','G3','N2','D1']:
  if id in ids:a('set:'+id)
 a('win');a('end')
 for typ in ['csv','json']:
  with p.expect_download() as dl:a('out:'+typ)
  assert dl.value.path().stat().st_size>100
 a('close');a('pause');a('leave')
 assert not errors,errors

 print("OK • profil Collège, 4 élèves, 7 ateliers en 3D, finale et bilans")
except:
 print(errors,p.locator("dialog").inner_text()[:520]);raise
finally:b.close()
