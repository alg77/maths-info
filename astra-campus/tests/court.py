from playwright.sync_api import sync_playwright
from pathlib import Path
import fitz,os
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page()
 p.set_default_timeout(3700)
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)[:160]))
 for mode in ['Couleur','NB']:
  for key in [False,True]:
   p.goto(Path('dist/Tle.html').absolute().as_uri())
   p.evaluate('window.print=()=>{}')
   p.locator('main [data-a=teacher]').evaluate('e=>e.click()')
   p.locator('[data-a=shortNSI]').evaluate('e=>e.click()')
   p.evaluate('''mode=>{document.querySelector('[name=mono]').checked=mode==="NB"}''',mode)
   p.locator('dialog [data-a="paper'+(':yes' if key else '')+'"]').evaluate('e=>e.click()')
   p.emulate_media(media='print');p.evaluate('document.fonts.ready')
   name=('Corrige' if key else 'Carnet')+'-Tle-court-'+mode
   pdf=fitz.open(stream=p.pdf(path='docs/'+name+'.pdf',prefer_css_page_size=True,print_background=True),filetype='pdf')
   gaps=p.evaluate("""[...document.querySelectorAll(".sheet")].map(s=>Math.round((s.querySelector('.base').getBoundingClientRect().top-Math.max(...[...s.querySelectorAll('.exercise,.material')].map(e=>e.getBoundingClientRect().bottom)))/3.78))""")
   print(name,len(pdf),gaps,flush=True)
   if not (len(pdf)==len(gaps)<=4 and min(gaps)>0 and all(abs(pg.rect.width-595)<2 and abs(pg.rect.height-842)<2 and 'SN-' in pg.get_text() for pg in pdf)):errors.append(name)
   p.emulate_media(media='screen')
 b.close()
 assert not errors,errors
