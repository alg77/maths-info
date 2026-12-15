"""Essais navigateur des ateliers, des bonus et des réglages."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as t:
 b=t.chromium.launch(executable_path=os.getenv("CHROME"),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={"width":1024,"height":768},has_touch=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(12000)
 p.goto(Path('dist/index.html').absolute().as_uri())
 def click(key):p.locator('[data-a="'+key+'"]').first.evaluate('e=>e.click()')
 def state():return p.evaluate('JSON.parse(localStorage.getItem("noel-5e.4"))')
 def snap(key):
  if os.getenv("CAPTURE"):p.screenshot(path="../"+key+".png")
 click("new");click("begin:flat");click("bag");click("secrets");click("discover:X3");click("challenge:X3")
 p.locator('[data-n="0"]').fill("9");click("check");assert state()['accessory']=='Lunettes'
 click("close");click("visit:G2");click("open:G2")
 p.get_by_text("Mode repérage").click();p.locator('.solid circle').last.tap();snap('g2')
 assert 'Sommets 1' in p.locator("#viewer").inner_text()
 click("close");click("visit:D1");click("search:D1:0");click("open:D1");click("mass:0:50");click("mass:0:-10")
 assert p.locator('[data-n="0"]').input_value()=="40"
 click("close");click("pause");click("leave");click("teacher")
 p.evaluate('document.querySelector("[data-quantity=solid]").value="0"')
 click("apply");click("test:G2");click("station:work");click("check")
 p.locator("#viewer button").last.click()
 p.wait_for_function('document.querySelector("#viewer input").value==="100"');snap("fold")
 click('close');click('pause');click('leave')
 click("resume");assert state()["accessory"]=="Lunettes"
 click("pause");click("flat");click("map");snap('map')
 click("visit:R2");click("ride:R2");p.wait_for_timeout(1200);snap("ride");click("dismount")
 click('pause');p.on("dialog",lambda d:d.accept());click('skip:D1');click('close')
 click("map");click("visit:R3");click("ride:R3");p.wait_for_timeout(1200);snap("wheel");click("dismount")
 click("pause");click("report")
 with p.expect_download() as dl:click("out:json")
 data=dl.value.path().read_bytes(); r=json.loads(data);assert "D1" in r['terminees']
 click("close");click("pause");click("leave");click("teacher")
 p.locator("#results").set_input_files([dict(name=f"test{i}.json",mimeType="application/json",buffer=data) for i in range(2)])
 p.wait_for_function('document.querySelectorAll("#classTable tr").length===3')
 assert not errors,errors
 print("OK • bonus, accessoire, repérage, balance, pliage, trajet, roue, déblocage, reprise et import groupé")
 b.close()
