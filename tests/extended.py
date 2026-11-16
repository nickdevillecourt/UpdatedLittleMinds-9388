from playwright.sync_api import sync_playwright, expect
import json,re
from pathlib import Path

results=[]
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1000});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 family={'profiles':[{'id':f'child-{s}','name':f'Tester {s}','age':[4,6,9][s-1],'stage':s,'avatar':s,'preference':'A bit of everything'} for s in [1,2,3]],'active':'child-3','records':[],'drafts':[],'pin':None}
 page.add_init_script("if(!localStorage.getItem('little-minds-family-v1'))localStorage.setItem('little-minds-family-v1',"+json.dumps(json.dumps(family))+')')
 page.goto('http://localhost:4200');page.wait_for_load_state('networkidle')
 def nav(s):page.get_by_role('navigation').get_by_role('button',name=s,exact=True).click()
 def start(title,world='Maths World'):
  nav(world);page.locator('.activity-card').filter(has=page.get_by_role('heading',name=title,exact=True)).locator('.card-open').click()
 def checked():expect(page.locator('.feedback')).to_contain_text('You did it')
 def back():page.get_by_role('button',name='Back to adventures',exact=True).click()
 def stored():return page.evaluate("JSON.parse(localStorage.getItem('little-minds-family-v1'))")
 page.evaluate('Math.random=()=>.25')
 start('Number Builder');target=int(re.search(r'build (\d+)',page.locator('.learning-panel>h2').inner_text())[1])
 for label,count in [('Hundred',target//100),('Ten',target%100//10),('Unit',target%10)]:
  for _ in range(count):page.get_by_role('button',name=label,exact=True).click()
 page.get_by_role('button',name='Check my thinking',exact=True).click();checked();back()
 results.append('Hundreds, tens and units build a three-digit number correctly')
 for stage in [2,3]:
  page.get_by_label('Choose learner',exact=True).select_option(f'child-{stage}')
  for seed in [.25,.75]:
   page.evaluate(f'Math.random=()=>{seed}');start('Groups & Sharing');n=page.locator('.basket-target').count();unit=3 if stage==2 else 5
   for i in range(n):
    for _ in range(unit):page.get_by_role('button',name=f'Add seed to basket {i+1}',exact=True).click()
   div=page.locator('.learning-panel>h2').inner_text().startswith('Share')
   page.get_by_label('My answer',exact=True).fill(str(unit if div else n*unit));page.get_by_role('button',name='Check my thinking',exact=True).click();checked();back()
  results.append(f'Stage {stage} multiplication AND division checked using equal groups')
  start('Little Supermarket')
  page.get_by_role('button',name='Add Storybook',exact=True).click();page.get_by_role('button',name='Add Milk',exact=True).click()
  budget=1000 if stage==2 else 2000
  page.get_by_label('My change in pounds',exact=True).fill(str((budget-425-145)/100));page.get_by_role('button',name='Pay & check',exact=True).click();checked();back()
  results.append(f'Stage {stage} shopping uses decimal prices and exact change')
  start('Reading Adventures','English World')
  for i in [0,1,2]:page.locator('.sequence-bank>button').nth([2,0,1].index(i)).click()
  page.get_by_role('button',name='Check the story order',exact=True).click()
  page.locator('.reading-choices').get_by_role('button',name='To check it was safe' if stage==2 else 'Someone is thanking Fern for her kindness',exact=True).click()
  page.get_by_role('button',name='Check my thinking',exact=True).click();checked();back()
  results.append(f'Stage {stage} reading includes comprehension or inference')
 page.get_by_label('Choose learner',exact=True).select_option('child-3')
 page.evaluate('Math.random=()=>.25');start('Word Woodland','English World')
 page.get_by_role('button',name='Show a visual word clue',exact=True).click()
 expect(page.locator('.word-prompt')).to_contain_text('because')
 for letter in 'because':page.locator('.letter-bank>button:enabled').filter(has_text=re.compile('^'+letter+'$')).first.click()
 page.get_by_role('button',name='Check my word',exact=True).click();checked();back();results.append('Older spelling word with duplicate letters works without audio')
 start('Writing Studio','English World');page.get_by_label('My plan',exact=True).fill('A woodland should be protected. Trees shelter wildlife.')
 page.get_by_label('My writing',exact=True).fill('Protect the woodland because animals need homes.')
 page.get_by_role('button',name='Save my writing',exact=True).click()
 assert 'My plan:' in stored()['drafts'][-1]['text'];back();results.append('Writing plan is saved alongside original writing')
 for width,label in [(820,'tablet'),(390,'mobile')]:
  page.set_viewport_size({'width':width,'height':1000})
  for title,world in [('Number Builder','Maths World'),('Number Detective','Maths World'),('Maths Made Easier','Maths World'),('Number Line Adventure','Maths World'),('Groups & Sharing','Maths World'),('Little Supermarket','Maths World'),('Fraction Kitchen','Maths World'),('Ten-Frame Garden','Maths World'),('Sound Detective','English World'),('Word Woodland','English World'),('Reading Adventures','English World'),('Story Creator','English World'),('Writing Studio','English World')]:
   start(title,world)
   assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(label,title)
   if title=='Little Supermarket':assert page.get_by_role('button',name='Add Apple').bounding_box()['width']>=44
   if title=='Fraction Kitchen':page.screenshot(path=f'/home/user/little-minds/tests/{label}-fractions.png',full_page=True)
   back()
  results.append(f'All 13 activity layouts have no horizontal overflow at {width}px; shopping controls meet 44px')
 page.set_viewport_size({'width':1440,'height':1000});page.get_by_role('button',name='Parent Area',exact=True).click();page.get_by_label('Parent PIN',exact=True).fill('1234');page.get_by_role('button',name='Set PIN & enter',exact=True).click()
 with page.expect_download() as download:
  page.get_by_role('button',name='Export private backup',exact=True).click()
 data=json.loads(Path(download.value.path()).read_text());assert len(data['profiles'])==3 and data['drafts'];results.append('Private backup download contains stored family progress and writing')
 page.once('dialog',lambda d:d.dismiss());page.get_by_role('button',name='Remove this profile & learning data',exact=True).click();assert len(stored()['profiles'])==3
 page.once('dialog',lambda d:d.accept());page.get_by_role('button',name='Remove this profile & learning data',exact=True).click();assert len(stored()['profiles'])==2 and not any(r['child']=='child-3' for r in stored()['records']) and not stored()['drafts']
 results.append('Profile deletion requires confirmation; removes only selected child records and writing')
 assert not errors,errors
 Path('/home/user/little-minds/tests/extended-results.json').write_text(json.dumps({'passed':results,'errors':errors},indent=2))
 for r in results:print('PASS',r)
 b.close()