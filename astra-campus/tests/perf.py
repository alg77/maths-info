from playwright.sync_api import sync_playwright
from pathlib import Path
import statistics,time,json,sys,os
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1366,height=768))
 p.on('pageerror',lambda e: print('error',e))
 p.add_init_script('''window.points=[];window.sample=(info,cpu)=>points.push([performance.now(),info.render.calls,info.render.triangles,info.memory.geometries,info.memory.textures,cpu,world.width,world.height]);''')
 p.goto(Path(sys.argv[1]).absolute().as_uri())
 def click(a):p.locator('[data-a="'+a+'"]').first.evaluate('e=>e.click()')
 click('new');click('begin:go');click('close')
 p.wait_for_timeout(3300)
 result={"browser":b.version}
 def measure(key,n):
  start=p.evaluate('points.length=0;performance.now()');p.wait_for_timeout(n)
  pts,end=p.evaluate('[points,performance.now()]')
  stats={'frames':len(pts),'elapsed_ms':round(end-start)}
  if len(pts)>1:
   intervals=[v[0]-u[0] for u,v in zip(pts,pts[1:])]
   stats.update(fps=round(1000/statistics.mean(intervals),2),ms=round(statistics.mean(intervals),1),p95_ms=round(sorted(intervals)[int(len(intervals)*.95)],1))
   stats.update({k:round(statistics.mean(a),2) for k,a in zip(['calls','triangles','geometries','textures','cpu_submit_ms','width','height'],list(zip(*pts))[1:])})
  print(key,stats,flush=True);result[key]=stats
 measure('village',12500)
 click('map');p.wait_for_timeout(1000);measure('carte',5500)
 click('close');click('pause');p.wait_for_timeout(1000);measure('menu',5500)
 Path(sys.argv[2]).write_text(json.dumps(result,indent=2))
 b.close()
