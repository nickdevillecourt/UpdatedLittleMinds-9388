from datetime import date
from importlib import import_module
from playwright.sync_api import sync_playwright, expect
import json,re
T=import_module('five-stages')
bt,label,nav,stage,stored,parent,open_game=[getattr(T,m) for m in ('bt','label','nav','stage','stored','parent','open_game')]

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);page=browser.new_page(accept_downloads=True);page.set_default_timeout(5000)
    errors=[];page.on('pageerror',lambda err:errors.append(str(err)))
    legacy={'profiles':[{'id':'legacy','name':'Rowan','age':9,'stage':3,'avatar':0,'preference':'Visual objects'}],'active':'legacy','records':[],'drafts':[],'pin':None,'trails':[{'child':'legacy','day':date.today().isoformat(),'stage':3,'stops':['numbers','reading','story']}], 'workspaces':[{'id':'journal-old','child':'legacy','kind':'journal','title':'Nature Journal · Earlier','time':'2026-11-11T12:00:00Z','stage':3,'fields':{'My thoughts and observations':'Older journal entry.'}, 'favourite':False,'tags':'','sketch':[]}]}
    raw=json.dumps(legacy)
    page.add_init_script(f'if (!localStorage.getItem({T.KEY!r})) localStorage.setItem({T.KEY!r}, {json.dumps(raw)})')
    page.goto(T.URL);expect(page.locator('h1')).to_contain_text('Rowan');expect(page.locator('.trail-stop')).to_have_count(3)
    assert stored(page)['schemaVersion']==2 and stored(page)['trails'][0]['stops'] != legacy['trails'][0]['stops']
    assert page.evaluate(f'localStorage.getItem({(T.KEY+"-recovery")!r})')==raw
    nav(page,'My Journal');label(page,'Filter by category').select_option('Nature Journal');bt(page,re.compile('Nature Journal · Earlier')).click();expect(label(page,'Entry category')).to_have_value('Nature Journal')
    nav(page,'Games & Challenges');open_game(page,'Writing Studio');bt(page,'Explanation').click();label(page,'My plan').fill('Look for stronger evidence.');label(page,'My writing').fill('The marsh has changed.');stage(page,1);open_game(page,'Writing Studio');expect(label(page,'My plan')).to_have_value('Look for stronger evidence.');expect(bt(page,'Explanation')).to_have_class('selected');stage(page,5)
    nav(page,'Essay Studio');bt(page,'Use my own idea').click();label(page,'Workspace title').fill('An evidence-based essay');label(page,'My thesis').fill('Gardens can help city wildlife, but benefits depend on design.');label(page,'Author or organisation').fill('Example Museum');label(page,'Year published').fill('2024');label(page,'Title').fill('Garden records');bt(page,'Add to Sources').click();expect(label(page,'Sources')).to_have_value(re.compile(r'Example Museum.*Garden records'));bt(page,'Check my essay structure').click();expect(page.locator('.essay-checks')).to_be_visible()
    nav(page,'Better Ideas Projects');bt(page,'Use my own idea').click();label(page,'Workspace title').fill('A better school garden');
    for field in ['Understand the problem','Investigate what is known','Identify missing information','Explore possible solutions','Design an approach','Test or simulate','Evaluate the outcome','Improve the solution','Explain what was learned']:
        label(page,field).fill('My notes: '+field)
    expect(page.get_by_text(re.compile('Completed steps: 9 of 9'))).to_be_visible()
    nav(page,'My Portfolio');bt(page,re.compile('A better school garden')).click();expect(page.locator('main')).to_contain_text('My notes: Improve the solution');assert 'Nature Journal · Earlier' not in page.locator('main').inner_text()
    print('PASS safe legacy migration, category recovery, writing draft stage switches, essay citation/checks, all nine project steps and portfolio',flush=True)
    def indus():
        nav(page,'History & Wonders');bt(page,'Civilisations').click();bt(page,'Investigate Indus Valley (Harappan) civilisation').click();return page.get_by_role('region',name='Explore further')
    panel=indus();expect(panel.get_by_role('link')).to_have_count(0);expect(panel).to_contain_text('External links are switched off')
    bt(page,'Indus cities were probably run by councils rather than kings.').click();bt(page,'Check my thinking').click();expect(page.locator('.feedback')).to_contain_text('an interpretation')
    parent(page);label(page,'Allow curated external research').check();bt(page,'Lock parent area').click();panel=indus();link=panel.get_by_role('link',name='Open UNESCO World Heritage Centre');expect(link).to_have_attribute('href','https://whc.unesco.org/en/list/138/');page.once('dialog',lambda d:d.dismiss());link.click();assert len(page.context.pages)==1
    parent(page)
    with page.expect_download() as event:bt(page,'Export private backup').click()
    backup=open(event.value.path(),'rb').read();assert len(json.loads(backup)['workspaces'])==3
    bt(page,'Add a child').click();label(page,'First name or nickname').fill('Test deletion');bt(page,'Save profile').click();page.once('dialog',lambda d:d.accept());bt(page,'Remove this profile & learning data').click();assert len(stored(page)['profiles'])==1
    label(page,'Restore private backup').set_input_files({'name':'backup.json','mimeType':'application/json','buffer':backup});expect(page.get_by_role('heading',name='Replace this browser’s family?')).to_be_visible();bt(page,'Replace family with backup').click();expect(page.locator('.backup-restore')).to_contain_text('Backup restored');assert not stored(page)['profiles'][0]['researchAllowed']
    page.reload();nav(page,'My Portfolio');expect(bt(page,re.compile('An evidence-based essay'))).to_be_visible()
    damaged=browser.new_page();damaged.add_init_script(f'if(!localStorage.getItem({T.KEY!r}))localStorage.setItem({T.KEY!r}, "{{broken")');damaged.goto(T.URL);expect(damaged.get_by_role('alert')).to_contain_text('has not been overwritten');assert damaged.evaluate(f'localStorage.getItem({T.KEY!r})')=='{broken'
    print('PASS civilisation evidence check, research gate/confirmation, private export, profile deletion, restore and corrupt-data protection',flush=True)
    assert not errors,errors
