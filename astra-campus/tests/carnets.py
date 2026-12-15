from playwright.sync_api import sync_playwright
from pathlib import Path
import fitz,os
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page()
 p.set_default_timeout(3700)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)[:160]))
 for level in ['4e','1re','Tle']:
  p.goto(Path('dist/'+level+'.html').absolute().as_uri())
  p.evaluate('window.print=()=>{}');baseline=p.locator('#class').inner_text().split()[-1]
  for mode in ['Couleur','NB','max']:
   for key in [False,True]:
    p.locator('main [data-a=teacher]').evaluate('e=>e.click()')
    p.evaluate('''mode=>{document.querySelector('[name=mono]').checked=mode==="NB"; if(mode==="max")document.querySelectorAll('[name=active]').forEach(x=>x.checked=true)}''',mode)
    p.locator('dialog [data-a="paper'+(':yes' if key else '')+'"]').evaluate('e=>e.click()')
    p.emulate_media(media='print');p.evaluate('document.fonts.ready')
    name=('Corrige' if key else 'Carnet')+'-'+level+'-'+mode
    pdf=fitz.open(stream=p.pdf(path='docs/'+name+'.pdf' if mode!='max' else None,prefer_css_page_size=True,print_background=True),filetype='pdf')
    gaps=p.evaluate("""[...document.querySelectorAll(".sheet")].map(s=>Math.round((s.querySelector('.base').getBoundingClientRect().top-Math.max(...[...s.querySelectorAll('.exercise,.material')].map(e=>e.getBoundingClientRect().bottom)))/3.78))""")
    print(name,len(pdf),gaps,flush=True)
    if not (len(pdf)==len(gaps)<=4 and min(gaps)>0 and all(abs(pg.rect.width-595)<2 and abs(pg.rect.height-842)<2 and ('SN-' if mode=='max' else baseline) in pg.get_text() for pg in pdf)):errors.append(name)
    p.emulate_media(media='screen')
 b.close()
 assert not errors,errors
