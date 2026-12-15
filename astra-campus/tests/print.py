"""Contrôle du format réel PDF et des marges sous Chromium."""
import os,pathlib,fitz
from playwright.sync_api import sync_playwright
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-webgl'])
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(pathlib.Path('dist/index.html').absolute().as_uri())
 p.evaluate('window.print=()=>{}')
 baseline=p.locator("#class").inner_text().split()[-1]
 for name,profile,mono,alltasks,manual in [('Couleur','Collège',False,False,False),('NB','Collège',True,False,False),('Standard','Standard',False,False,False),('Express','Express',True,False,False),('Max','Complet',False,True,True),('Libre','Libre',True,True,False),('Sans1','Complet',False,True,True),('Sans2','Complet',False,True,True),('Court','Collège',False,False,False)]:
  for teacher in [False,True]:
   p.evaluate('document.querySelector("[data-a=teacher]").click()')
   p.locator('#profile').select_option(profile)
   p.evaluate("""([mono,full,manual,short])=>{
    document.querySelector('[name=mono]').checked=mono;
    document.querySelectorAll('[name=active],[name=tri]').forEach(x=>x.checked=full||(x.name==='tri'?['0','4'].includes(x.value):short?x.value==='N3':true));
    document.querySelectorAll('[name=printBonus]').forEach(x=>x.checked=manual&&['G1-0','G1-1','G2-1'].includes(x.value));
    if(full){document.querySelector('#writing').value='Guidée';document.querySelector('#difficulty').value='Défi';document.querySelector('#seed').value='W'.repeat(40)}
   }""",[mono,alltasks,manual,name=='Court'])
   if name.startswith('Sans'):
    p.evaluate('n=>document.querySelectorAll("[name=active]").forEach(x=>x.checked=!(n==1?["N1","G1"]:["N1","G1","N2","G2"]).includes(x.value))',int(name[-1]))
   p.locator('dialog [data-a="paper'+(':yes' if teacher else '')+'"]').evaluate('e=>e.click()')
   p.emulate_media(media='print')
   p.evaluate('document.fonts.ready')
   title=('Corrige' if teacher else 'Carnet')+'-5e-'+name
   path='docs/'+title+'.pdf' if name in ['Couleur','NB'] else None
   doc=fitz.open(stream=p.pdf(path=path,prefer_css_page_size=True,print_background=True),filetype='pdf')
   gaps=p.evaluate("""[...document.querySelectorAll(".sheet")].map(s=>Math.round((s.querySelector('.base').getBoundingClientRect().top-s.querySelector('.material').getBoundingClientRect().bottom)/3.78))""")
   print(title,len(doc),gaps,flush=True)
   if path:assert all(baseline in pg.get_text() for pg in doc),baseline
   if not (1<=len(doc)==len(gaps)<=4 and min(gaps)>0 and all(abs(pg.rect.width-595)<2 and abs(pg.rect.height-842)<2 and 'SN-' in pg.get_text() for pg in doc)):errors.append((title,len(doc),gaps))
   p.emulate_media(media='screen')
 b.close()
 assert not errors, errors
