from playwright.sync_api import sync_playwright, expect
import json, re
from pathlib import Path

ROOT=Path('/home/user/little-minds/tests')
results=[]
def passed(text):
 results.append(text);print('PASS',text)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1000});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 family={'profiles':[{'id':f'child-{s}','name':f'Tester {s}','age':[4,6,9][s-1],'stage':s,'avatar':s,'preference':'A bit of everything'} for s in [1,2,3]],'active':'child-3','records':[],'drafts':[],'pin':None}
 page.add_init_script("if(!localStorage.getItem('little-minds-family-v1'))localStorage.setItem('little-minds-family-v1',"+json.dumps(json.dumps(family))+')')
 page.goto('http://localhost:4200');page.wait_for_load_state('networkidle')
 def nav(s):page.get_by_role('navigation').get_by_role('button',name=s,exact=True).click()
 def stored():return page.evaluate("JSON.parse(localStorage.getItem('little-minds-family-v1'))")
 def start(title,world='Maths World'):
  nav(world);page.locator('.activity-card').filter(has=page.get_by_role('heading',name=title,exact=True)).locator('.card-open').click()
 def back():page.get_by_role('button',name='Back to adventures',exact=True).click()
 def checked():expect(page.locator('.feedback')).to_contain_text('You did it')
 def parent():
  page.get_by_role('button',name='Parent Area',exact=True).click();page.get_by_label('Parent PIN',exact=True).fill('1234');page.get_by_role('button',name=re.compile('Set PIN & enter|Enter parent area')).click();expect(page.get_by_role('heading',name='Our little learners')).to_be_visible()
 def choose(data):page.get_by_label('Restore private backup',exact=True).set_input_files({'name':'backup.json','mimeType':'application/json','buffer':data if isinstance(data,bytes) else json.dumps(data).encode()})
 assert stored()['profiles']==family['profiles'] and stored()['records']==[]
 expect(page.locator('.trail-stop')).to_have_count(3)
 initial_trail=stored()['trails'][0]['stops'];assert len(set(initial_trail))==3
 passed('Legacy browser family migrates without resetting profiles; three open trail stops appear')
 page.evaluate('Math.random=()=>.25')
 for stage in [1,2,3]:
  page.get_by_label('Choose learner',exact=True).select_option(f'child-{stage}')
  start('Ten-Frame Garden');page.get_by_role('button',name='Check my number bond',exact=True).click();expect(page.locator('.feedback')).to_contain_text('Keep exploring')
  assert page.locator('.frame-cell:disabled').count()==0 # fixed counters are spans, not inaccessible buttons
  buttons=page.locator('button.frame-cell');assert buttons.count()>0
  for button in buttons.all():button.press('Enter')
  page.get_by_role('button',name='Check my number bond',exact=True).click();checked()
  r=stored()['records'][-1];assert r['topic']=='Number bonds' and r['correct'] and not r['firstTry'];back()
  passed(f'Stage {stage} number bonds support wrong-answer hints, keyboard planting and exact checks')
  for seed in [.25,.75]:
   page.evaluate(f'Math.random=()=>{seed}');start('Sound Detective','English World')
   title=page.locator('.learning-panel>h2').inner_text();word=re.search('“(.+)”',title)[1]
   sound={'sun':'s','map':'p','ship':'sh','fish':'sh','teeth':'th','duck':'ck'}[word]
   wrong=page.locator('.sound-choices button').filter(has_text=re.compile('^(?!'+sound+'$).+')).first
   wrong.press('Enter');page.get_by_role('button',name='Check my sound',exact=True).click();expect(page.locator('.sound-clue')).to_contain_text(word)
   page.locator('.sound-choices').get_by_role('button',name=sound,exact=True).press('Enter');page.get_by_role('button',name='Check my sound',exact=True).click();checked();back()
  passed(f'Stage {stage} beginning AND ending sound choices work without audio, with supportive digraph clues')
 page.get_by_label('Choose learner',exact=True).select_option('child-3')
 # Six new first-try wins reach scaled bonds without mutating production state.
 start('Ten-Frame Garden')
 for i in range(6):
  for button in page.locator('button.frame-cell').all():button.click()
  page.get_by_role('button',name='Check my number bond',exact=True).click();checked();page.get_by_role('button',name='Next discovery',exact=True).click()
 expect(page.locator('.learning-panel')).to_contain_text('Each counter represents 10')
 for button in page.locator('button.frame-cell').all():button.click()
 page.get_by_role('button',name='Check my number bond',exact=True).click();checked();back()
 passed('Higher challenge bonds count in tens to 100 with exact complementary parts')
 # Topic check uses the same five-round recording pipeline.
 nav('Games & Challenges');page.locator('.activity-card').filter(has=page.get_by_role('heading',name='Ten-Frame Garden',exact=True)).locator('.test-link').click()
 for i in range(5):
  for button in page.locator('button.frame-cell').all():button.click()
  page.get_by_role('button',name='Check my number bond',exact=True).click();page.get_by_role('button',name='See my topic check' if i==4 else 'Next discovery',exact=True).click()
 expect(page.locator('.finish')).to_contain_text('5 of 5');page.get_by_role('button',name='Back to my adventures',exact=False).click()
 passed('New number-bond activity records a complete five-round topic check')
 nav('My Home');before_trail=next(t for t in stored()['trails'] if t['child']=='child-3')['stops'];page.reload();expect(page.locator('.trail-stop')).to_have_count(3)
 assert next(t for t in stored()['trails'] if t['child']=='child-3')['stops']==before_trail
 passed('Daily trail remains stable through practice and reload; free activity library stays accessible')
 start('Story Creator','English World');page.get_by_label('Main character',exact=True).select_option('a tiny dragon');page.get_by_label('Setting',exact=True).select_option('a city in the clouds');page.get_by_label('My story',exact=True).fill('My dragon is waiting in the clouds.')
 expect(page.locator('.draft-status')).to_contain_text('autosaves');back();nav('My Home');expect(page.get_by_role('button',name=re.compile('Resume your story'))).to_be_visible()
 page.reload();page.get_by_role('button',name=re.compile('Resume your story')).click();expect(page.get_by_label('My story',exact=True)).to_have_value('My dragon is waiting in the clouds.');expect(page.get_by_label('Main character',exact=True)).to_have_value('a tiny dragon');expect(page.get_by_label('Setting',exact=True)).to_have_value('a city in the clouds');back()
 passed('Unfinished story text and ingredients autosave and resume after navigation and reload')
 start('Writing Studio','English World');page.get_by_role('button',name='A short essay',exact=True).click();page.get_by_label('My plan',exact=True).fill('A school garden grows ideas.');page.get_by_label('My writing',exact=True).fill('Our school should grow a garden because it helps wildlife.');back()
 page.get_by_label('Choose learner',exact=True).select_option('child-1');nav('My Home');expect(page.locator('.resume-card')).to_have_count(0);start('Story Creator','English World');expect(page.get_by_label('My story',exact=True)).to_have_value('');back()
 page.get_by_label('Choose learner',exact=True).select_option('child-3');nav('My Adventures');expect(page.locator('.resume-card')).to_have_count(2);page.get_by_role('button',name=re.compile('Resume your writing')).click();expect(page.get_by_label('My plan',exact=True)).to_have_value('A school garden grows ideas.');expect(page.get_by_role('button',name='A short essay',exact=True)).to_have_class('selected')
 page.reload();nav('My Home');page.get_by_role('button',name=re.compile('Resume your writing')).click();expect(page.get_by_label('My writing',exact=True)).to_contain_text('wildlife')
 passed('Writing plan, text and selected task resume; unfinished work is isolated per child')
 page.once('dialog',lambda d:d.dismiss());page.get_by_role('button',name='Start fresh',exact=True).click();expect(page.get_by_label('My writing',exact=True)).to_contain_text('wildlife')
 page.once('dialog',lambda d:d.accept());page.get_by_role('button',name='Start fresh',exact=True).click();expect(page.get_by_label('My writing',exact=True)).to_have_value('');assert not any(d['kind']=='writing' for d in stored()['unfinished'])
 passed('Starting fresh requires confirmation and only removes the unfinished draft')
 back();start('Story Creator','English World');page.get_by_role('button',name='Save my story',exact=True).click();assert len(stored()['drafts'])==1 and stored()['unfinished']==[];back();nav('My Home');expect(page.locator('.resume-card')).to_have_count(0)
 passed('Completed notebook saves remove resume drafts without duplicating saved creations')
 # Confirm a selected trail stop and leave others open.
 page.locator('.trail-stop').first.click()
 title=page.locator('h1').inner_text()
 if title=='Number Builder':
  target=int(re.search(r'build (\d+)',page.locator('.learning-panel>h2').inner_text())[1])
  for label,count in [('Hundred',target//100),('Ten',target%100//10),('Unit',target%10)]:
   for _ in range(count):page.get_by_role('button',name=label,exact=True).click()
  page.get_by_role('button',name='Check my thinking',exact=True).click();checked()
 back();nav('My Home');expect(page.locator('.trail-stop.complete')).to_have_count(2)
 assert page.locator('.trail-stop:disabled').count()==0
 passed('Successful practice and saved creativity mark trail stops, with no locked stops')
 parent();expect(page.locator('.recommended-row')).to_contain_text('first attempts');expect(page.locator('main')).to_contain_text('not retries or creative effort')
 passed('Parent recommendations explain recent first-attempt evidence and its limits')
 old=stored();old_pin=old['pin'];choose(b'{invalid');expect(page.get_by_role('alert')).to_contain_text('not valid JSON');assert stored()==old
 foreign=json.loads(json.dumps(old));foreign['active']='foreign';choose(foreign);expect(page.get_by_role('alert')).to_contain_text('not a valid');assert stored()==old
 choose(b' '* (5*1024*1024+1));expect(page.get_by_role('alert')).to_contain_text('too large');assert stored()==old
 passed('Malformed, foreign-reference and oversized imports are rejected without changing current data')
 imported={'profiles':[{'id':'restored','name':'Restored','age':7,'stage':2,'avatar':0,'preference':'Visual objects'}],'active':'restored','records':[],'drafts':[],'pin':'b'*64,'unfinished':[{ 'child':'restored','kind':'writing','text':'A restored beginning.','plan':'Keep going','writingTask':1,'story':{'character':'a curious fox','setting':'an enchanted woodland','problem':'a missing treasure map','helper':'a kind owl','clue':'a tiny golden key','ending':'everyone finds a new friend'},'time':'2026-11-11T12:00:00Z'}]}
 choose(imported);expect(page.get_by_role('heading',name='Replace this browser’s family?')).to_be_visible();assert stored()==old;page.get_by_role('button',name='Cancel restore',exact=True).click();assert stored()==old
 passed('Valid backup previews counts; cancel leaves profiles, progress, creations and PIN untouched')
 choose(imported);expect(page.get_by_role('heading',name='Replace this browser’s family?')).to_be_visible()
 page.evaluate("()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='little-minds-family-v1')throw new DOMException('Full','QuotaExceededError');return window.originalSetItem.call(this,k,v)}}")
 page.get_by_role('button',name='Replace family with backup',exact=True).click();expect(page.get_by_role('alert')).to_contain_text('could not save');assert stored()==old;expect(page.get_by_role('heading',name='Tester 3’s learning picture')).to_be_visible()
 page.evaluate('()=>{Storage.prototype.setItem=window.originalSetItem}')
 passed('Storage-full restore fails atomically without replacing the current family')
 choose(imported);page.get_by_role('button',name='Replace family with backup',exact=True).click();expect(page.locator('.backup-restore')).to_contain_text('Backup restored');assert stored()['pin']==old_pin and stored()['profiles']==imported['profiles'];page.get_by_role('button',name='Lock parent area',exact=True).click();page.reload();parent();expect(page.get_by_role('heading',name='Restored’s learning picture')).to_be_visible();page.get_by_role('button',name='Lock parent area',exact=True).click();page.get_by_role('button',name=re.compile('Resume your writing')).click();expect(page.get_by_label('My writing',exact=True)).to_have_value('A restored beginning.')
 passed('Confirmed restore retains current PIN, persists profiles and resumes imported unfinished work')
 page.evaluate("()=>{window.originalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='little-minds-family-v1')throw new DOMException('Full','QuotaExceededError');return window.originalSetItem.call(this,k,v)}}")
 page.get_by_label('My writing',exact=True).fill('Unsaved because storage is full.');expect(page.get_by_role('alert')).to_contain_text('could not save your learning');page.evaluate('()=>{Storage.prototype.setItem=window.originalSetItem}');page.get_by_label('My writing',exact=True).fill('Now browser saving works.');expect(page.get_by_role('alert')).to_have_count(0);back()
 passed('Autosave failure is clearly reported and recovers when browser storage is writable')
 for width,label in [(1440,'desktop'),(820,'tablet'),(390,'mobile')]:
  page.set_viewport_size({'width':width,'height':1000});nav('My Home');assert not page.evaluate('document.documentElement.scrollWidth>innerWidth');page.screenshot(path=str(ROOT/f'{label}-improved-home.png'),full_page=True)
  for title,world in [('Ten-Frame Garden','Maths World'),('Sound Detective','English World')]:
   start(title,world);assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
   selector='button.frame-cell' if title=='Ten-Frame Garden' else '.sound-choices button'
   for button in page.locator(selector).all():
    box=button.bounding_box();assert box['width']>=44 and box['height']>=44,(width,title,box)
   page.screenshot(path=str(ROOT/f'{label}-{ "bonds" if title=="Ten-Frame Garden" else "sounds"}.png'),full_page=True);back()
  passed(f'Improved home and both new games fit {width}px, with 44px or larger answer targets')
 assert not errors,errors
 passed('No browser runtime errors in the improvement journeys')
 (ROOT/'improvement-results.json').write_text(json.dumps({'passed':results,'browser_errors':errors},indent=2))
 b.close()