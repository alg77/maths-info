from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1366,height=768),has_touch=True)
 errors=[]
 p.on('pageerror',lambda e: (errors.append(str(e)),print(e.stack[:260],flush=True)))
 p.set_default_timeout(5800)
 def a(k):
  p.evaluate('''x=>{let el=document.querySelector((document.querySelector("dialog").open?"dialog ":"")+'[data-a="'+x+'"]');if(!el)throw Error(x);el.click()}''',k)
 def act(sel):p.locator(sel).evaluate('e=>e.click()')
 def run(code,ok):
  p.locator('#code').fill(code);act('#run');p.wait_for_function('document.querySelector("#halt").disabled')
  msg=p.locator('.console').inner_text()
  assert (not p.locator('#accept').is_disabled())==ok,(msg,code[:92])
  return msg
 try:
  for level in ['Tle','1re','4e']:
   pack=json.loads(Path('configs/banque-'+level+'.json').read_text())
   p.goto(Path('dist/'+level+'.html').absolute().as_uri())
   a('teacher');p.evaluate('document.querySelectorAll("[name=active]").forEach(x=>x.checked=true)');a('apply')
   a('new');a('begin:skip')
   for id,tasks in pack['bank'].items():
    a('visit:'+id)
    for e in tasks:
     print(level,id,e['title'],flush=True)
     a('station:work')
     if 'lab' in e:
      typ=e['lab'];s=e['solution']
      if typ=='arena':
       run(s.replace('cible.pv =','self.pv ='),False)
       act('#speed');p.wait_for_timeout(1450)
       assert '55 / 100' in p.locator('.inspect').inner_text(),p.locator('.inspect').inner_text()
       run(s.replace('min(self.pv_max, self.pv + quantite)','self.pv + quantite'),False)
       p.locator('#code').fill('while True: pass');act('#run');act('#halt')
       assert 'interrompue' in p.locator('.console').inner_text()
       print('timeout',run('while True: pass',False),flush=True)
       run('import os',False)
       s=s.replace('max(0, cible.pv - self.force)','max(cible.pv - self.force, 0)')
      if typ=='sql':
       run('SELECT * FROM Cadeau',False)
       if e.get('order'):run(s+' DESC',False)
       s=s+'; -- Noël'
      if typ=='hanoi':
       assert 'écraserait' in run('def hanoi(n,a,b,c):\n    deplacer(a,c)\n    deplacer(a,c)',False)
       p.locator('#disks').select_option('5')
      if typ=='web':run('<h1>Noël</h1><script>alert("non")</script>',False)
      if typ in ['cookie','queue','stack','robot','sort','fuel']:run(e['starter'],False)
      run(s,True)
      if typ=='arena':
       p.wait_for_timeout(2180)
       assert '75 / 80' in p.locator('.inspect').inner_text() and p.locator('.stage canvas').count()
       p.screenshot(path='/tmp/arena.jpg')
      act('#accept')
     else:
      for i,v in enumerate(e['answer']):p.locator('[data-n="'+str(i)+'"]').fill(str(v))
      a('check')
     assert 'réussi' in p.locator('dialog').inner_text() or any(v in p.locator('dialog h2').inner_text() for v in ['Bien joué','retrouvé'])
     a('close')
    a('exitRoom');a('map')
   a("visit:F");a("station:work")
   for k in range(3):a('seq:'+str(k))
   a('truth')
   for id in sorted(pack['bank'],key=lambda x:pack['gems'][x][1]):a("set:"+id)
   a("win");a("end")
   with p.expect_download() as dl:a("out:json")
   data=json.loads(dl.value.path().read_bytes());assert data['finale'] and len(data['terminees'])==7
   if level!='4e':assert data['programmes']
   print('OK',level,flush=True)
  assert not errors,errors
 except:
  print(p.locator('dialog').inner_text()[:350]);raise
 finally:b.close()
