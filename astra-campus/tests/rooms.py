"""Contrôle du cycle de vie, à lancer à la racine du projet."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright
def run():
 with sync_playwright() as t:
  b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
  p=b.new_page(viewport=dict(width=1024,height=768),has_touch=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.add_init_script('''{
   let raf=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window),active=new Set();
   window.requestAnimationFrame=f=>{let k=raf(time=>{active.delete(k);f(time)});active.add(k);return k};
   window.cancelAnimationFrame=k=>{active.delete(k);cancel(k)};
   window.snapshot=()=>({frames,geometries,textures,raf:active.size});
   let frames=0,geometries=0,textures=0;
   window.sample=(info,cpu)=>{frames++;geometries=info.memory.geometries;textures=info.memory.textures}
   }''')
  p.goto(Path('dist/index.html').absolute().as_uri())
  c=p.context.new_cdp_session(p)
  def snap():
   s=p.evaluate("snapshot()")
   s["listeners"]=sum(c.send("Runtime.evaluate",{"expression":"getEventListeners("+x+") && Object.values(getEventListeners("+x+")).reduce((a,b)=>a+b.length,0)","includeCommandLineAPI":True,"returnByValue":True})["result"]["value"] for x in ["document","window","world"])
   return s
  def a(x):p.evaluate('''x=>{let el=document.querySelector((document.querySelector("dialog").open?"dialog ":"")+'[data-a="'+x+'"]');if(!el)throw Error(x);el.click()}''',x)
  a("new");a("begin:go");a("close");p.wait_for_timeout(1600)
  first=snap();assert first["raf"]==1,first
  states=[]
  for j,i in enumerate(["D1"]*20+["N1","G1","N2","G2","D1","N3","G3"]*3):
   a("map");a("visit:"+i);p.wait_for_timeout(145)
   assert p.locator('.objective').count(),(i,errors)
   a("station:work");f=snap();p.wait_for_timeout(85);assert snap()["frames"]==f["frames"] and not f['raf']
   a("close");a("exitRoom");p.wait_for_timeout(120)
   if j in [0,9,19,26,33,40]:states.append(snap())
  assert len(set(s["listeners"] for s in states))==1 and states[-1]["geometries"]==states[-2]["geometries"] and all(s["raf"]==1 for s in states)
  a("map");a("visit:D1");a("station:find0");a("close");a("station:work")
  for i,v in enumerate(["270","90","60"]):p.locator('[data-n="'+str(i)+'"]').fill(v)
  a("check");a("close");a("station:staff0");a("offer:D1-0");a("accept:D1-0")
  p.locator('[data-n="0"]').fill("360");a("check");assert "Badge" in p.locator("dialog").inner_text()
  a('close');a('pause');a('leave')
  def saved():return p.evaluate('localStorage.getItem("noel-5e.4")')
  previous=saved();assert json.loads(previous)['quests']['D1-0']=="done"
  for i in ["N1","G1","N2","G2","D1","N3","G3","F"]:
   for state in [0,1,2,3]:
    a("teacher")
    if i=="G3":p.evaluate('document.querySelector("[name=active][value=G3]").checked=true');a("apply")
    p.evaluate('i=>document.querySelector("#previewRoom").value=i',i);a("preview:"+str(state))
    if state==3:
     assert p.locator('dialog [data-a^=offer]').count()>=2,(errors,i)
     a("close")
    p.wait_for_timeout(180)
    if state==2 and os.getenv('CAPTURE'):p.screenshot(path='../room'+i+'.png')
    a("pause");a("leave")
    assert saved()==previous
  a("resume");p.wait_for_timeout(350);assert p.locator("#tagstaff0").count()
  a("pause")
  with p.expect_download() as dl:a("perfJSON")
  diag=json.loads(dl.value.path().read_bytes())
  print(json.dumps(dict(roundTrips=41,previews=32,snapshots=states,errors=errors,diagnostic=diag),indent=2))
  assert diag["scene"]=="D1" and not errors,errors
  b.close()
if __name__=="__main__":run()
