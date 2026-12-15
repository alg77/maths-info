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
  for i in range(20):
   a("pause");a("close")
  a("map");off=snap();p.wait_for_timeout(1800);assert snap()["frames"]==off["frames"] and off["raf"]==0
  a("close")
  for i in range(4):
   a("pause");a("leave");a("new");a("pet:"+str(i));a("begin:go");a("close");p.wait_for_timeout(300)
  a("pause");a("leave");a("resume")
  c.send('Emulation.setCPUThrottlingRate',{'rate':4})
  p.wait_for_timeout(2700);limited=snap()
  c.send('Emulation.setCPUThrottlingRate',{'rate':1})
  p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'))")
  hidden=snap();p.wait_for_timeout(1900);assert hidden['frames']==snap()['frames'] and not hidden['raf']
  p.evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))")
  duration=int(os.getenv("IDLE",185))
  p.wait_for_timeout(duration*1000)
  end=snap()
  report=dict(start=first,menu=off,limited=limited,hidden_simulated=hidden,idleSeconds=duration,end=end,errors=errors)
  print(json.dumps(report,indent=2),flush=True)
  assert end["raf"]==1 and end['frames']>hidden['frames'] and end["listeners"]==first["listeners"] and not errors
  b.close()
if __name__=="__main__":run()
