from playwright.sync_api import sync_playwright, expect
from decimal import Decimal
import json, re

URL='http://localhost:4200'
KEY='little-minds-family-v1'
GROUPS=[
 ('Number Builder','Ten-Frame Garden','Word Woodland','Sound Detective','Float or Sink?','Museum of Everyday Things','Colour Mixing Bench','Daily Observation'),
 ('Number Line Adventure','Groups & Sharing','Little Supermarket','Reading Adventures','Nature Detective','Before, During, After','Pattern & Music Studio','Reflection & Perspective'),
 ('Number Detective','Maths Made Easier','Fraction Kitchen','Logic & Probability Laboratory','The Editor’s Workshop','Shadow Survey','Archaeological Detective','Design & Build Studio','Plan a Calmer Afternoon'),
 ('Mathematical Architect','Literary Detective','Experimental Laboratory','Lost Civilisations','Poster Accessibility Lab','Decision Under Uncertainty'),
 ('Real-World Economics','Persuasion Lab','Ecosystem Architect','Historical Evidence Lab','Invention Workshop','Thought Experiments'),
]
SHARED={'Story Creator','Writing Studio'}
CLASSICS=set(GROUPS[0][:4]+GROUPS[1][:4]+GROUPS[2][:3])|SHARED

def bt(page,n): return page.get_by_role('button',name=n,exact=isinstance(n,str))
def label(page,n): return page.get_by_label(n,exact=isinstance(n,str))
def nav(page,n): bt(page.get_by_role('navigation'),n).click()
def open_game(page,title):
    page.locator('.activity-card').filter(has=page.get_by_role('heading',name=title,exact=True)).locator('.card-open').click()
    expect(page.locator('main h1')).to_have_text(title)
def stored(page): return page.evaluate(f'JSON.parse(localStorage.getItem({KEY!r}))')
def parent(page):
    bt(page,'Parent Area').click(); label(page,'Parent PIN').fill('1234'); bt(page,re.compile('Set PIN & enter|Enter parent area')).click()
    expect(page.get_by_role('heading',name='Our little learners')).to_be_visible()
def stage(page,n): label(page,'Explore a learning stage').select_option(str(n))
def fits(page): assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),page.locator('main h1').all_inner_texts()
def scn(page,title,learner):
    before=stored(page)
    def answer(n): label(page,'My answer').fill(str(n))
    def check(): bt(page,'Check my thinking').click()
    h=page.locator('.learning-panel>h2')
    if title=='Number Builder':
        check(); expect(page.locator('.feedback')).to_contain_text('Let’s try another way')
        for _ in range(int(re.search(r'build (\d+)',h.inner_text())[1])): bt(page,'Unit').click()
        check()
    elif title=='Ten-Frame Garden':
        bt(page,'Check my number bond').click(); expect(page.locator('.feedback')).to_contain_text('Keep exploring')
        for cell in page.locator('button.frame-cell').all(): cell.press('Enter')
        bt(page,'Check my number bond').click()
    elif title=='Word Woodland':
        word=page.locator('.word-prompt h3').inner_text()
        bt(page,'Check my word').click(); expect(page.locator('.feedback')).to_contain_text('Say')
        for part in list(word): bt(page.locator('.letter-bank'),part).first.click()
        bt(page,'Check my word').click()
    elif title=='Sound Detective':
        word=re.search('“(.+)”',h.inner_text())[1]; sound={'sun':'s','map':'p'}[word]
        page.locator('.sound-choices button').filter(has_text=re.compile('^(?!'+sound+'$).+')).first.click()
        bt(page,'Check my sound').click(); expect(page.locator('.sound-clue')).to_contain_text(word)
        bt(page.locator('.sound-choices'),sound).click(); bt(page,'Check my sound').click()
    elif title=='Number Line Adventure':
        text=h.inner_text(); a,b=map(int,re.findall(r'\d+',text)); minus='back' in text
        for _ in range(b): bt(page,'Step back' if minus else 'Step forward').click()
        answer(a-b if minus else a+b);check()
    elif title=='Groups & Sharing':
        count=page.locator('.basket-target').count()
        for i in range(count):
            for _ in range(3): bt(page,f'Add seed to basket {i+1}').click()
        answer(3 if h.inner_text().startswith('Share') else 3*count);check()
    elif title=='Little Supermarket':
        budget=Decimal(re.search(r'£(\d+\.\d{2})',h.inner_text())[1]);bt(page,'Add Storybook').click()
        label(page,'My change in pounds').fill('0');bt(page,'Pay & check').click()
        expect(page.locator('.feedback')).to_contain_text('different items')
        bt(page,'Add Apple').click();total=Decimal(re.search(r'£(\d+\.\d{2})',page.locator('.receipt').get_by_text('Total',exact=True).locator('..').inner_text())[1]);
        label(page,'My change in pounds').fill(str(budget-total));bt(page,'Pay & check').click()
    elif title=='Reading Adventures':
        for n in ['Arun wants to empty the cloudy pond.','The children observe the stream and map changes.','They investigate plants that might slow the soil.']:bt(page.locator('.sequence-bank'),n).click()
        bt(page,'Check the story order').click();bt(page,'It revealed connections their first solution ignored.').click();check()
    elif title=='Number Detective':
        values=page.locator('.number-path>div').all_inner_texts();a,b=map(int,values[:2]);answer(a+3*(b-a));check()
    elif title=='Maths Made Easier':
        a,b=map(int,re.search(r'solve (\d+) \+ (\d+)',h.inner_text()).groups())
        for kind in [None,'Make a friendly ten']:
            if kind: bt(page,kind).click()
            for _ in range(2): bt(page,'Show the next jump').click()
            expect(page.locator('.jump-line')).to_contain_text(str(a+b))
        answer(a+b);check()
    elif title=='Fraction Kitchen':
        n=int(re.search(r'(\d+)/\d+',h.inner_text())[1]);
        for i in range(n): bt(page,f'Slice {i+1}').press('Enter')
        check()
    elif title=='Story Creator':
        label(page,'Main character').select_option('a tiny dragon');label(page,'My story').fill('A dragon found a garden and shared it with a friend.');bt(page,'Save my story').click()
    elif title=='Writing Studio':
        label(page,'My plan').fill('Describe the woodland.');label(page,'My writing').fill('The owl lands on a branch.');bt(page,'Help me review').click();bt(page,'Save my writing').click()
    if title in SHARED:
        expect(page.locator('.feedback')).to_contain_text('Saved'); assert len(stored(page)['drafts'])==len(before['drafts'])+1
    else: expect(page.locator('.feedback')).to_contain_text('You did it')
    assert stored(page)['records'][-1]['child']==learner
    bt(page,'Back to adventures').click()

def lab(page,title,learner):
    panel=page.locator('.lab-panel'); before=stored(page)
    if title=='Float or Sink?':
        for group in panel.locator('fieldset').all(): bt(group,'Float').click()
        bt(page,'Reveal observations').click(); expect(panel).to_contain_text('traps air')
    elif title=='Museum of Everyday Things':
        bt(page,'Someone made food').click();bt(page,'Flour on the table').click();bt(page,'Test my museum label').click();expect(panel).to_contain_text('support your idea')
    elif title=='Before, During, After':
        names=panel.locator('ol ~ button').all_inner_texts()[:3]
        for i in (1,2,0):bt(panel,names[i]).click()
        panel.get_by_role('button',name=re.compile('Check')).click();expect(panel).to_contain_text('journey makes sense')
    elif title=='Colour Mixing Bench':
        label(page,'Amount of second colour').fill('70');bt(page,'Keep this colour').click();expect(panel.locator('.palette-strip span')).to_have_count(1)
    elif title=='Shadow Survey':
        label(page,'Sun angle').fill('45');bt(page,'Record measurement').click();expect(panel.locator('output')).to_contain_text('2.00 m')
    elif title=='Poster Accessibility Lab':
        label(page,'Ink colour').fill('#000000');label(page,'Paper colour').fill('#ffffff');expect(panel.locator('output')).to_contain_text('21.00:1')
    elif title=='Decision Under Uncertainty':
        panel.locator('button').filter(has_text=re.compile(r'· \d credits?$')).first.click();expect(panel.locator('output')).not_to_have_text('4 evidence credits left')
    elif title=='Plan a Calmer Afternoon':
        panel.locator('button[aria-pressed]').first.click();expect(panel.locator('output')).not_to_contain_text('0 minutes planned · 50 minutes free')
    elif title=='Pattern & Music Studio':
        panel.locator('.beat-grid button').first.click();bt(page,'Play one pattern').click();expect(panel).to_contain_text('One pattern scheduled')
    elif title=='Experimental Laboratory':
        s=label(page,'Choose an investigation');s.select_option(label='Dissolving and saturation (chemistry)');label(page,'Solute added (g)').fill('100');bt(page,'Record this trial').click();expect(panel).to_contain_text('the solution is saturated');s.select_option(label='Planetary orbits (astronomy)');expect(panel).to_contain_text('Kepler’s third law')
    elif title=='Ecosystem Architect':
        bt(page,'Advance one model step').click();expect(panel).to_contain_text('One model step recorded')
    else:
        knobs=panel.locator('input[type=range],select,button[aria-pressed]');
        if knobs.count():
            knob=knobs.first; tag=knob.evaluate('el=>el.tagName');
            if tag=='INPUT':knob.press('ArrowRight')
            elif tag=='SELECT':knob.select_option(index=1)
            else:knob.click()
        note=panel.locator('textarea').first;note.fill(f'My evidence notes for {title}.')
        action=panel.get_by_role('button',name=re.compile('^(Review|Reveal|Run|Draw|Test|Record|Compare|Check|Simulate)')).first
        if action.count() and action.is_enabled(): action.click()
    label(page,'What did I learn, question or improve?').fill(f'My reflection on {title}.')
    bt(page,'Save as explored').click();expect(panel.get_by_text('Save as explored',exact=True)).to_have_count(0)
    after=stored(page);w=[w for w in after['workspaces'] if w['title']==title and w['child']==learner]
    assert len(w)==1 and w[0]['fields']['completed']=='yes' and len(w[0]['fields'])>=3,(title,w)
    assert len(after['records'])==len(before['records'])+1 and after['records'][-1]['topic']==f'Lab: {title}' and after['records'][-1]['stars']==0
    bt(page,'Back to activities').click();open_game(page,title)
    expect(label(page,'What did I learn, question or improve?')).to_have_value(f'My reflection on {title}.')
    expect(page.get_by_text('Saved to your portfolio. You can keep working on it.')).to_be_visible();bt(page,'Back to activities').click()

def main():
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=b.new_context(viewport={'width':1440,'height':1000});page=c.new_page();page.set_default_timeout(4000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(URL);expect(page.locator('h1')).to_contain_text('Explorer')
    parent(page)
    for name,age,n in [('Ada',5,1),('Sam',15,5)]:
        bt(page,'Add a child').click();label(page,'First name or nickname').fill(name);label(page,'Age').select_option(str(age));expect(label(page,'Learning stage')).to_have_value(str(n));bt(page,'Save profile').click()
        expect(page.get_by_role('heading',name=f'{name}’s learning picture')).to_be_visible()
    ids={p['name']:p['id'] for p in stored(page)['profiles']}; bt(page,'Lock parent area').click()
    label(page,'Choose learner').select_option(ids['Ada']);expect(label(page,'Explore a learning stage')).to_have_value('1');stage(page,4)
    assert next(p for p in stored(page)['profiles'] if p['id']==ids['Ada'])['stage']==1
    parent(page);page.locator('.profile-card').filter(has_text='Sam').click();bt(page,'Edit Sam’s profile').click();label(page,'First name or nickname').fill('Sami');label(page,'Learning stage').select_option('4');bt(page,'Save profile').click();bt(page,'Lock parent area').click()
    expect(label(page,'Choose learner')).to_have_value(ids['Sam']);expect(label(page,'Explore a learning stage')).to_have_value('4')
    stage(page,2);page.reload();expect(label(page,'Explore a learning stage')).to_have_value('4');expect(label(page,'Choose learner').locator('option:checked')).to_have_text('Sami')
    label(page,'Choose learner').select_option(ids['Ada']);expect(label(page,'Explore a learning stage')).to_have_value('1')
    nav(page,'My Journal');bt(page,'Free write').click();label(page,'Workspace title').fill('Private oak sketch');label(page,'My thoughts and observations').fill('The oak has new leaves.');label(page,'Favourite entry').check();label(page,re.compile('Sketch area')).press('ArrowRight');label(page,re.compile('Sketch area')).press('ArrowDown')
    assert len(stored(page)['workspaces'][-1]['sketch'])>=2
    label(page,'Choose learner').select_option(ids['Sam']);expect(page.get_by_text('Private oak sketch')).to_have_count(0)
    label(page,'Choose learner').select_option(ids['Ada']);label(page,'Search saved work').fill('new leaves');bt(page,re.compile('Private oak sketch')).click();expect(label(page,'My thoughts and observations')).to_have_value('The oak has new leaves.')
    nav(page,'My Portfolio');expect(page.get_by_text('Private oak sketch')).to_have_count(0)
    print('PASS profile creation, switch paths, stage independence, rename, reload and journal isolation',flush=True)
    nav(page,'Games & Challenges');seen=set();page.evaluate('Math.random=()=>0.25')
    for n,group in enumerate(GROUPS,1):
        stage(page,n); visible=set(page.locator('.activity-card h3').all_inner_texts()); assert visible==set(group)|SHARED,(n,visible);assert not seen.intersection(group);seen.update(group)
        for subject in ['Maths','English','Science & Nature','History','Arts','Personal Discovery']:
            bt(page.locator('main'),subject).click();assert page.locator('.activity-card').count()>0
        bt(page,'All adventures').click()
        for title in group+tuple(sorted(SHARED))*(n==1):
            open_game(page,title);fits(page)
            (scn if title in CLASSICS else lab)(page,title,ids['Ada'])
            print(f'PASS Stage {n}: {title}',flush=True)
    for width in [390,820]:
        page.set_viewport_size({'width':width,'height':900});
        for n,group in enumerate(GROUPS,1):
            stage(page,n);fits(page)
            for title in group:
                open_game(page,title);fits(page);bt(page,'Back to adventures' if title in CLASSICS else 'Back to activities').click()
        print(f'PASS all stage-specific activity layouts at {width}px',flush=True)
    page.reload();expect(label(page,'Explore a learning stage')).to_have_value('1');nav(page,'My Portfolio');expect(page.get_by_role('button',name=re.compile('Historical Evidence Lab'))).to_be_visible()
    assert not errors,errors
    c.close();b.close()

if __name__=='__main__': main()
