"""Run against the managed production server on port 4200 after building."""
from pathlib import Path
from importlib import import_module
from playwright.sync_api import sync_playwright, expect
import re
T=import_module('five-stages')
T.URL='http://127.0.0.1:4200'
bt,label,nav,stored,parent,open_game=[getattr(T,m) for m in ('bt','label','nav','stored','parent','open_game')]
WORKER=Path(__file__).resolve().parents[1]/'packages/web/dist/sw.js'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context();page=c.new_page();page.set_default_timeout(7000)
    errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(T.URL);manifest=page.request.get(T.URL+'/manifest.webmanifest').json();assert manifest['display']=='standalone' and len(manifest['icons'])==3
    page.wait_for_function('Boolean(navigator.serviceWorker.controller)',timeout=15000)
    parent(page);expect(page.locator('.pwa-controls')).to_contain_text('ready for offline use');bt(page,'Add a child').click();label(page,'First name or nickname').fill('Offline Rowan');label(page,'Age').select_option('5');bt(page,'Save profile').click();bt(page,'Lock parent area').click()
    nav(page,'Games & Challenges');open_game(page,'Float or Sink?');label(page,'What did I learn, question or improve?').fill('My water test is saved offline.');bt(page,'Save as explored').click()
    urls=page.evaluate('async()=> (await Promise.all((await caches.keys()).map(async k=>(await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname)))).flat()')
    assert '/index.html' in urls and any(u.endswith('.jpg') for u in urls) and not any(u.startswith('/api') for u in urls),urls
    c.set_offline(True);page.reload(wait_until='domcontentloaded');expect(page.locator('.offline-status')).to_be_visible();expect(page.locator('main h1')).to_contain_text('Offline Rowan')
    assert not page.evaluate("async()=>{try{await fetch('/api/rpc/ping');return true}catch{return false}}")
    nav(page,'Games & Challenges');open_game(page,'Float or Sink?');expect(label(page,'What did I learn, question or improve?')).to_have_value('My water test is saved offline.');bt(page,'Back to activities').click();open_game(page,'Ten-Frame Garden')
    for cell in page.locator('button.frame-cell').all():cell.click()
    bt(page,'Check my number bond').click();expect(page.locator('.feedback')).to_contain_text('You did it')
    nav(page,'History & Wonders');page.locator('.knowledge-card').first.click();page.wait_for_function("document.querySelector('.knowledge-hero img')?.naturalWidth>0")
    page.reload(wait_until='domcontentloaded');assert len(stored(page)['records'])==2
    print('PASS production worker, real offline reload, profile and lab persistence, offline gameplay and cached image; no cached API',flush=True)
    c.set_offline(False);parent(page)
    original=WORKER.read_bytes()
    try:
        WORKER.write_bytes(original+b'\n// Test-only worker revision.\n')
        page.evaluate('async()=>await (await navigator.serviceWorker.getRegistration()).update()')
        page.wait_for_function('async()=>Boolean((await navigator.serviceWorker.getRegistration()).waiting)',timeout=15000)
        update=bt(page,'Apply update & reload');expect(update).to_be_visible(timeout=15000)
        page.once('dialog',lambda d:d.dismiss());update.click();expect(update).to_be_visible()
        with page.expect_navigation(wait_until='domcontentloaded'):
            page.once('dialog',lambda d:d.accept());update.click()
        expect(page.locator('main h1')).to_contain_text('Offline Rowan');assert len(stored(page)['records'])==2
        print('PASS new worker waits, cancelled update stays pending, confirmed update reloads without data loss',flush=True)
    finally: WORKER.write_bytes(original)
    assert not errors,errors
