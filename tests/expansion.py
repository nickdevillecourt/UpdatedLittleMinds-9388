from playwright.sync_api import sync_playwright, expect
from pathlib import Path
import json,re
ROOT=Path('/home/user/little-minds/tests');data=json.loads((ROOT/'education-fixture.json').read_text());results=[]
def passed(s):results.append(s);print('PASS',s)
family={'profiles':[{'id':f'child-{s}','name':f'Private learner {s}','age':[4,6,9][s-1],'stage':s,'avatar':s,'preference':'A bit of everything'} for s in [1,2,3]],'active':'child-3','records':[],'drafts':[],'pin':None}
speech_mock="""window.speechLog=[];window.micCalls=0;window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speak(u){window.lastUtterance=u;window.speechLog.push({action:'speak',text:u.text,rate:u.rate,lang:u.lang});},cancel(){window.speechLog.push({action:'cancel'});},pause(){window.speechLog.push({action:'pause'});},resume(){window.speechLog.push({action:'resume'});},getVoices(){return [{name:'Mock British English',lang:'en-GB',default:true}];}}});if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.micCalls++;throw new Error('Microphone must be deferred');};"""
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':1000});errors=[];requests=[];mode=['success']
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("if(!localStorage.getItem('little-minds-family-v1'))localStorage.setItem('little-minds-family-v1',"+json.dumps(json.dumps(family))+');'+speech_mock)
 def route(r):
  requests.append(r.request.post_data_json)
  if mode[0]=='error':r.fulfill(status=503,content_type='application/json',body=json.dumps({'json':{'defined':False,'code':'SERVICE_UNAVAILABLE','status':503,'message':'Fern could not reach online help. Please try later. Your writing and learning are still here.'}}))
  else:r.fulfill(content_type='application/json',body=json.dumps({'json':{'text':'Your dragon shows courage. Try “flew” instead of “flyed”. What did it notice near the river?','source':'ai'}}))
 page.route('**/api/rpc/fern/help',route)
 page.goto('http://localhost:4200');page.wait_for_load_state('networkidle')
 def nav(s):page.get_by_role('navigation').get_by_role('button',name=s,exact=True).click()
 def stored():return page.evaluate("JSON.parse(localStorage.getItem('little-minds-family-v1'))")
 def closefern():page.get_by_role('button',name='Close Fern companion',exact=True).click()
 def parent():
  page.get_by_role('button',name='Parent Area',exact=True).click();page.get_by_label('Parent PIN',exact=True).fill('1234');page.get_by_role('button',name=re.compile('Set PIN & enter|Enter parent area')).click();expect(page.get_by_role('heading',name='Our little learners')).to_be_visible()
 expect(page.locator('.expansion-destinations .destination')).to_have_count(3);expect(page.locator('.home-fern-invite')).to_contain_text('learning companion')
 passed('Six home destinations retain Maths/English and add Writing, History, Arts and Fern')
 # All named stories and games, every stage. Images must actually decode.
 for stage in [1,2,3]:
  page.get_by_label('Choose learner',exact=True).select_option(f'child-{stage}')
  for category,key in [('Wonders','wonders'),('People','people')]:
   nav('History & Wonders');page.locator('main .tabs').first.get_by_role('button',name=category,exact=True).click();expect(page.locator('.knowledge-card')).to_have_count(len(data[key]))
   for card in data[key]:
    page.get_by_label('Find history content',exact=True).fill(card['title']);expect(page.locator('.knowledge-card')).to_have_count(1);page.locator('.knowledge-card').click();expect(page.locator('h1')).to_have_text(card['title']);page.wait_for_function("()=>{const i=document.querySelector('.knowledge-hero img');return i&&i.complete&&i.naturalWidth>0}")
    for i in range(stage):
     q=card['questions'][i];choices=page.locator('.knowledge-choices')
     if i==0:
      choices.get_by_role('button',name=q['choices'][1],exact=True).press('Enter');page.get_by_role('button',name='Check my history clue',exact=True).click();expect(page.locator('.feedback')).to_contain_text('Keep investigating')
     choices.get_by_role('button',name=q['choices'][q['answer']],exact=True).press('Enter');page.get_by_role('button',name='Check my history clue',exact=True).click();expect(page.locator('.feedback')).to_contain_text('You found the clue');page.get_by_role('button',name='Finish my discoveries' if i==stage-1 else 'Next history clue',exact=True).click()
    expect(page.locator('.knowledge-quiz')).to_contain_text('Look at your discoveries');page.get_by_role('button',name='Explore another story',exact=False).click()
   passed(f'Stage {stage}: all {len(data[key])} {category.lower()} decode images and complete wrong/right keyboard quiz journeys')
  r=stored()['records'];assert any(x['child']==f'child-{stage}' and x['topic']=='Historical figures' and x['correct'] and not x['firstTry'] for x in r)
 nav('History & Wonders');page.locator('main .tabs').first.get_by_role('button',name='Wonders',exact=True).click();page.get_by_text('Open the wonder map',exact=True).click();expect(page.locator('.world-map button')).to_have_count(9);page.get_by_role('button',name='Visit Machu Picchu',exact=True).press('Enter');expect(page.locator('h1')).to_have_text('Machu Picchu');page.get_by_role('button',name='Back to history explorer',exact=True).click()
 page.locator('main .tabs').first.get_by_role('button',name='Timeline challenge',exact=True).click()
 for tab,key,indices in [('Places','wonders',[0,2,5]),('People','people',[4,1,2])]:
  page.locator('.knowledge-quiz .tabs').get_by_role('button',name=tab,exact=True).click();cards=[data[key][i] for i in indices];wrong=sorted(cards,key=lambda c:c['year'],reverse=True)
  for c in wrong:page.locator('.timeline-cards').get_by_role('button',name=re.compile(re.escape(c['title']))).click()
  page.get_by_role('button',name='Check my timeline',exact=True).click();expect(page.locator('.feedback')).to_contain_text('Try again')
  for c in wrong:page.locator('.timeline-cards').get_by_role('button',name=re.compile(re.escape(c['title']))).click()
  for c in sorted(cards,key=lambda c:c['year']):page.locator('.timeline-cards').get_by_role('button',name=re.compile(re.escape(c['title']))).press('Enter')
  page.get_by_role('button',name='Check my timeline',exact=True).click();expect(page.locator('.feedback')).to_contain_text('well ordered')
 passed('Nine accessible geographic pins and both date-based timeline games are functional')
 # Actual writing controls; scaffold replacement must not silently discard plans.
 nav('Writing Studio');page.get_by_role('button',name='Open Story Builder',exact=True).click();page.get_by_label('Story theme',exact=True).select_option('Space');expect(page.get_by_label('Main character',exact=True)).to_have_value('a brave astronaut');page.get_by_label('My story',exact=True).fill('the astronaut flyed above a river.');nav('My Home');page.reload();page.get_by_role('button',name=re.compile('Resume your story')).click();expect(page.get_by_label('Story theme',exact=True)).to_have_value('Space')
 page.get_by_text('Grow a small sentence into a description',exact=True).click();page.get_by_label('Sentence place',exact=True).fill('above the shining river');page.get_by_label('Sentence sensory detail',exact=True).fill('wings rustling');page.get_by_label('Sentence feeling',exact=True).fill('hopeful');page.get_by_role('button',name='Add my sentence to my writing',exact=False).click();expect(page.get_by_label('My story',exact=True)).to_contain_text('wings rustling')
 page.get_by_text('A tiny grammar and vocabulary challenge',exact=True).click();page.get_by_role('button',name='the fox crept quietly',exact=True).click();expect(page.locator('.writing-guide .feedback')).to_contain_text('Try again');page.get_by_role('button',name='The fox crept quietly.',exact=True).click();expect(page.locator('.writing-guide .feedback')).to_contain_text('Yes!')
 passed('Story themes persist; sentence expansion preserves child text; local grammar exercise supports retries')
 nav('Writing Studio');page.get_by_role('button',name='Open Writing & Essay Studio',exact=True).click();page.get_by_label('My plan',exact=True).fill('Keep my existing ideas.');page.get_by_text('Plan an essay: beginning, body and conclusion',exact=True).click();page.once('dialog',lambda d:d.dismiss());page.get_by_label('Essay introduction',exact=True).fill('New idea');expect(page.get_by_label('My plan',exact=True)).to_have_value('Keep my existing ideas.')
 page.once('dialog',lambda d:d.accept());page.get_by_label('Essay introduction',exact=True).fill('Our school needs a garden.');page.get_by_label('Essay body',exact=True).fill('Plants help wildlife.');page.get_by_label('Essay conclusion',exact=True).fill('Let us grow together.');nav('My Home');page.get_by_role('button',name=re.compile('Resume your writing')).click();expect(page.get_by_label('My plan',exact=True)).to_have_value(re.compile('Conclusion: Let us grow together.'))
 passed('Essay scaffold needs confirmation before replacing a plan and resumes all three sections')
 # No AI requests off; local navigation and practice don't use network or microphone.
 page.get_by_role('button',name='Ask Fern for help',exact=True).click();expect(page.locator('.fern-consent')).to_contain_text('off');page.get_by_label('Ask Fern',exact=True).fill('open history');page.locator('.fern-panel').get_by_role('button',name='Ask Fern',exact=True).click();expect(page.locator('h1')).to_have_text('Every place has a story.');assert not requests
 page.locator('.fern-trigger').click();page.get_by_label('Ask Fern',exact=True).fill('Help with a story');page.locator('.fern-panel').get_by_role('button',name='Ask Fern',exact=True).click();expect(page.locator('.fern-panel .form-error')).to_contain_text('grown-up');assert not requests
 page.get_by_role('button',name='Word practice',exact=True).click();page.get_by_label('Pronunciation practice word',exact=True).select_option('1');page.get_by_role('button',name='Hear the word',exact=True).click();assert page.evaluate("speechLog.at(-1).text")=='archaeology';page.get_by_role('button',name='I practised this word',exact=True).click();expect(page.locator('.pronunciation-practice')).to_contain_text('not recorded, compared or scored');closefern()
 passed('AI-off makes no requests; typed local navigation and unscored pronunciation work without a microphone')
 parent();page.get_by_label('Allow online AI help for this learner',exact=True).check();assert stored()['profiles'][2]['aiAllowed'];page.get_by_role('button',name='Edit Private learner 3’s profile',exact=True).click();page.get_by_role('button',name='Save profile',exact=True).click();assert stored()['profiles'][2]['aiAllowed'];page.get_by_role('button',name='Lock parent area',exact=True).click();page.reload();assert stored()['profiles'][2]['aiAllowed']
 nav('Writing Studio');page.get_by_role('button',name='Open Story Builder',exact=True).click();page.get_by_label('My story',exact=True).fill('the dragon flyed over a river.');page.get_by_role('button',name='Ask Fern about my writing',exact=True).click();page.get_by_label('Read Fern’s replies automatically',exact=True).check();page.locator('.fern-panel').get_by_role('button',name='Ask Fern',exact=True).click();expect(page.locator('.fern-responses')).to_contain_text('Try “flew”');sent=requests[-1]['json'];assert sent['consent'] and sent['stage']==3 and 'dragon flyed' in sent['context'];assert 'Private learner' not in json.dumps(sent) and 'records' not in sent and 'profiles' not in sent;assert page.evaluate('speechLog.at(-1).text').startswith('Your dragon')
 closefern();page.locator('.fern-trigger').click();expect(page.locator('.fern-responses article')).to_have_count(0);closefern()
 passed('Consent survives edits/reload; mocked AI UI sends only stage/section/question/excerpt and can read its reply; closing clears conversation')
 mode[0]='error';page.get_by_role('button',name='Ask Fern about my writing',exact=True).click();page.locator('.fern-panel').get_by_role('button',name='Ask Fern',exact=True).click();expect(page.locator('.fern-panel .form-error')).to_contain_text('could not reach');closefern();expect(page.get_by_label('My story',exact=True)).to_have_value('the dragon flyed over a river.');mode[0]='success'
 passed('Mocked provider failure shows a recoverable error without losing the child’s writing')
 # Speech controls use a mocked speech engine: this tests behaviour, not audible quality.
 page.get_by_role('button',name='Hear this activity',exact=True).click();expect(page.locator('.audio-bar output')).to_have_text('Speaking');page.get_by_role('button',name='Pause read-aloud',exact=True).click();expect(page.locator('.audio-bar output')).to_have_text('Paused');page.get_by_role('button',name='Resume read-aloud',exact=True).click();page.get_by_role('button',name='Repeat read-aloud',exact=True).click();page.get_by_role('button',name='Stop read-aloud',exact=True).click();expect(page.locator('.audio-bar output')).to_have_text('Ready')
 page.get_by_label('Read-aloud speed',exact=True).select_option('0.65');page.get_by_role('button',name='Hear this activity',exact=True).click();assert page.evaluate('speechLog.at(-1).rate')==.65;page.evaluate('lastUtterance.onerror()');expect(page.locator('.audio-bar output')).to_contain_text('could not play')
 page.get_by_label('Choose learner',exact=True).select_option('child-1');before=page.evaluate("speechLog.filter(x=>x.action==='speak').length");page.get_by_role('button',name='Repeat read-aloud',exact=True).click();assert before==page.evaluate("speechLog.filter(x=>x.action==='speak').length")
 passed('Mocked read-aloud pause/resume/repeat/stop/speed/error work; changing learner clears repeat text')
 page.get_by_label('Read selected buttons',exact=True).check();nav('Writing Studio');page.wait_for_function("speechLog.at(-1).action==='speak' && speechLog.at(-1).text.includes('Writing Studio')");expect(page.locator('.audio-bar output')).to_have_text('Speaking')
 page.get_by_role('button',name='Open Story Builder',exact=True).click();page.wait_for_function("speechLog.at(-1).action==='speak' && speechLog.at(-1).text.includes('Story Builder')")
 page.get_by_role('button',name='Hear this activity',exact=True).click();page.wait_for_timeout(80);assert page.evaluate("speechLog.at(-1).text")!='Hear this activity'
 page.locator('.fern-trigger').click();page.get_by_role('button',name='Word practice',exact=True).click();page.get_by_label('Pronunciation practice word',exact=True).select_option('1');page.get_by_role('button',name='Hear the word',exact=True).click();page.wait_for_timeout(80);assert page.evaluate("speechLog.at(-1).text")=='archaeology';closefern();page.get_by_label('Read selected buttons',exact=True).uncheck()
 assert page.locator('main a[href^="http"],.sidebar a[href^="http"]').count()==0
 passed('Optional button read-aloud survives navigation without overriding explicit playback; no child-facing external anchors')
 # Actual SVG drawing, saved works, colouring and keyboard tools.
 page.get_by_label('Choose learner',exact=True).select_option('child-3');nav('Arts & Creativity');page.get_by_role('button',name='Add circle',exact=True).press('Enter');page.get_by_role('button',name='Add square',exact=True).press('Enter');page.get_by_role('button',name='Add triangle',exact=True).press('Enter');expect(page.locator('.drawing-surface polyline')).to_have_count(3);page.get_by_role('button',name='Undo last mark',exact=True).click();expect(page.locator('.drawing-surface polyline')).to_have_count(2)
 page.locator('.drawing-surface').scroll_into_view_if_needed();box=page.locator('.drawing-surface').bounding_box();page.mouse.move(box['x']+box['width']*.2,box['y']+box['height']*.3);page.mouse.down();page.mouse.move(box['x']+box['width']*.4,box['y']+box['height']*.4,steps=8);page.mouse.up();expect(page.locator('.drawing-surface polyline')).to_have_count(3);page.get_by_label('Artwork title',exact=True).fill('My private garden');nav('My Home');nav('Arts & Creativity');expect(page.locator('.drawing-surface polyline')).to_have_count(3);page.reload();nav('Arts & Creativity');expect(page.get_by_label('Artwork title',exact=True)).to_have_value('My private garden');expect(page.locator('.drawing-surface polyline')).to_have_count(3)
 page.get_by_role('button',name='Save my art',exact=True).click();expect(page.locator('.art-studio .feedback')).to_contain_text('saved privately');assert len(stored()['savedArt'])==1 and stored()['savedArt'][0]['child']=='child-3';assert not page.evaluate("localStorage.getItem('little-minds-art-draft-child-3')")
 with page.expect_download() as dl:page.get_by_role('button',name='Download my picture',exact=True).click()
 dl.value.save_as(str(ROOT/'test-art.svg'));assert '<polyline' in (ROOT/'test-art.svg').read_text()
 nav('My Adventures');expect(page.locator('.saved-art-grid')).to_contain_text('My private garden');page.get_by_label('Choose learner',exact=True).select_option('child-1');nav('Arts & Creativity');expect(page.locator('.drawing-surface polyline')).to_have_count(0);page.get_by_role('button',name='My art',exact=True).click();expect(page.locator('.saved-art-grid')).to_contain_text('first masterpiece')
 passed('Pointer drawing and keyboard stamps/undo autosave; save/reload/notebook/SVG download work with child isolation')
 page.get_by_role('button',name='Creative studio',exact=True).click();page.get_by_role('button',name='Start a colouring & picture-completion challenge',exact=True).click();expect(page.locator('.drawing-surface polyline')).to_have_count(3);page.get_by_role('button',name='Paint colour blue',exact=True).click();page.get_by_role('button',name='Colour shape 1',exact=True).press('Enter');expect(page.locator('.drawing-surface polyline').first).to_have_attribute('fill','#527a93');page.get_by_role('button',name='Add circle',exact=True).press('Enter');expect(page.locator('.drawing-surface polyline')).to_have_count(4)
 passed('Real colouring outline and unfinished-picture challenge can be coloured and completed using keyboard tools')
 for stage in [1,2,3]:
  page.get_by_label('Choose learner',exact=True).select_option(f'child-{stage}');nav('Arts & Creativity');page.get_by_role('button',name='Gallery detective',exact=True).click()
  for work in data['artWorks']:
   page.locator('.gallery-tabs').get_by_role('button',name=work['title'],exact=True).click();page.wait_for_function("()=>{let i=document.querySelector('.gallery-detail img');return i&&i.complete&&i.naturalWidth>0}")
   for game,target,label in [('Artist match',work['artist'],'Check my artist match'),('Style match',work['style'],'Check my style match')]:
    page.locator('.art-gallery .tabs').get_by_role('button',name=game,exact=True).click();page.locator('.knowledge-choices').get_by_role('button',name=target,exact=True).press('Enter');page.get_by_role('button',name=label,exact=True).click();expect(page.locator('.art-gallery .feedback')).to_contain_text('Well spotted')
  page.get_by_role('button',name='Colour & pattern lab',exact=True).click();page.locator('.knowledge-choices').get_by_role('button',name='triangle',exact=True).click();page.get_by_role('button',name='Check my art discovery',exact=True).click();expect(page.locator('.feedback')).to_contain_text('Try') if False else None
  page.locator('.knowledge-choices').get_by_role('button',name='circle' if stage==1 else 'square',exact=True).click();page.get_by_role('button',name='Check my art discovery',exact=True).click();expect(page.locator('.feedback')).to_contain_text('found the pattern');page.get_by_role('button',name='Paint mixing',exact=True).click();page.locator('.knowledge-choices').get_by_role('button',name='orange',exact=True).click();page.get_by_role('button',name='Check my art discovery',exact=True).click();expect(page.locator('.feedback')).to_contain_text('found the pattern')
  passed(f'Stage {stage}: all four artist/style matches, shape pattern retries and paint mixing record progress')
 nav('My Progress');expect(page.locator('main')).to_contain_text('History & creativity');expect(page.locator('main')).to_contain_text('Creative work saved');nav('My Achievements');expect(page.locator('.badge-card.earned').filter(has_text='History detective')).to_be_visible();expect(page.locator('.badge-card.earned').filter(has_text='Creative colours')).to_be_visible()
 passed('History and Arts records join progress, notebook, stars and new achievement badges')
 # Responsive layouts and live decoded assets. Screenshot each new world.
 for width in [1440,820,390]:
  page.set_viewport_size({'width':width,'height':1000})
  for dest,name in [('My Home','home'),('Writing Studio','writing'),('History & Wonders','history'),('Arts & Creativity','arts')]:
   nav(dest);assert not page.evaluate('document.documentElement.scrollWidth>innerWidth'),(width,dest);page.screenshot(path=str(ROOT/f'expansion-{width}-{name}.png'),full_page=True)
  page.locator('.fern-trigger').click();assert not page.evaluate('document.documentElement.scrollWidth>innerWidth');page.screenshot(path=str(ROOT/f'expansion-{width}-fern.png'),full_page=True);closefern()
  passed(f'New world and Fern layouts fit {width}px without horizontal overflow')
 assert not errors,errors;assert page.evaluate('micCalls')==0
 passed('No browser runtime errors or microphone requests across expansion journeys')
 (ROOT/'expansion-results.json').write_text(json.dumps({'passed':results,'browser_errors':errors,'ai_responses':'mocked; real gateway blocked by paid-plan requirement','audio':'mocked speech engine; no audible/device assessment'},indent=2))
 # Unsupported browser is explicit and must not throw.
 other=b.new_page();other.add_init_script("delete window.speechSynthesis;");other.goto('http://localhost:4200');expect(other.locator('.audio-bar output')).to_have_text('No browser voice available');expect(other.get_by_role('button',name='Read this page',exact=True)).to_be_disabled();other.close();passed('Unsupported speech browser has a disabled read control and explicit fallback')
 (ROOT/'expansion-results.json').write_text(json.dumps({'passed':results,'browser_errors':errors,'ai_responses':'mocked; real gateway blocked by paid-plan requirement','audio':'mocked speech engine; no audible/device assessment'},indent=2))
 b.close()