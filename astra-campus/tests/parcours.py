"""Depuis la racine du projet, avec Playwright Python et Chromium."""
from playwright.sync_api import sync_playwright
import pathlib,os,json,subprocess
t=sync_playwright().start()
b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
p=b.new_page(viewport=dict(width=1366,height=768),has_touch=True)
errors=[]
p.on('pageerror',lambda e: errors.append(str(e)))
p.set_default_timeout(12000)
p.goto(pathlib.Path('dist/index.html').absolute().as_uri())
def a(x):
 p.locator('[data-a="'+x+'"]').first.evaluate('e=>e.click()')
def fill(i,v):
 p.locator('dialog [data-n="'+str(i)+'"]').evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input"))}',str(v))
def point(pt):
 p.locator('.board').evaluate('''(e,[x,y])=>{let b=e.getBoundingClientRect();e.dispatchEvent(new MouseEvent("click",{clientX:b.x+b.width*(x+.6)/11.2,clientY:b.y+b.height*(y+.6)/11.2}))}''',pt)
def run(profile,ids):
 global bank
 src='import {generate,defaults} from "./scenarios/noel.js"; console.log(JSON.stringify(generate({...defaults,profile:"'+profile+'",tri:[0,1,2,3,4,5,6]})))'
 bank=json.loads(subprocess.check_output(['node','--input-type=module','-e',src]))
 a('teacher')
 p.locator('#profile').select_option(profile)
 p.evaluate('ids=>document.querySelectorAll("[name=active],[name=tri]").forEach(el=>el.checked=el.name=="tri"||ids.includes(el.value))',ids)
 a('apply');a('new');a('begin:flat')
 for id in ids:
  print(profile,id,flush=True)
  a('visit:'+id)
  for n,e in enumerate(bank[id]):
   if 'doc' in e and p.locator('dialog [data-a^=search]').count():a('search:'+id+':'+str((n+6)%3))
   if p.locator('dialog [data-a=combine]').count():a('combine')
   if n==0:a('open:'+id)
   if id=='N1' and n==0:
    for _ in range(3):a('check')
    assert p.locator('#check').is_disabled()
    a('hint');a('close');p.reload();a('resume');a('visit:N1');a('open:N1')
    p.wait_for_function('!document.querySelector("#check").disabled',timeout=6500)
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
   if n<len(bank[id])-1:p.locator('dialog button.primary').last.evaluate('e=>e.click()')
   else:a('close')
 a('visit:F')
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
try:
 run('Standard',['N3','G1','N1','D1','G2','N2','G3'])
 run('Express',['N1','N3'])
 run('Complet',['N2','G2','G1','D1','N3','N1'])
 print('OK')
except:
 print(errors,p.locator('dialog').inner_text());raise
finally:b.close()
