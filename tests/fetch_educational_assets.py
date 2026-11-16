import json,re,subprocess
from PIL import Image
from io import BytesIO
from urllib.parse import urlencode
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
ROOT=Path('/home/user/little-minds')
OUT=ROOT/'packages/web/public/education';OUT.mkdir(parents=True,exist_ok=True)
titles=['Great Pyramid of Giza','Great Wall of China','Machu Picchu','Petra','Colosseum','Taj Mahal','Stonehenge','Babylon','Hanging Gardens of Babylon','Grand Canyon','Nikola Tesla','Thomas Edison','Marie Curie','Albert Einstein','Isaac Newton','Galileo Galilei','Leonardo da Vinci','Michelangelo','Vincent van Gogh','William Shakespeare','Christopher Columbus','Marco Polo','Amelia Earhart','Neil Armstrong','Cleopatra','Julius Caesar','Mona Lisa','The Starry Night','The Great Wave off Kanagawa','Water Lilies (Monet series)']
def get(url,params=None):
 return subprocess.check_output(['curl','-fsSL','--max-time','60',url+('?' + urlencode(params) if params else '')])
data=json.loads(get('https://en.wikipedia.org/w/api.php',{'action':'query','format':'json','titles':'|'.join(titles),'prop':'pageimages|extracts','pithumbsize':960,'exintro':1,'explaintext':1,'exlimit':'max','redirects':1}))
pages=list(data['query']['pages'].values()); filenames=[x['pageimage'] for x in pages if 'pageimage' in x]
meta=json.loads(get('https://commons.wikimedia.org/w/api.php',{'action':'query','format':'json','titles':'|'.join('File:'+f for f in filenames),'prop':'imageinfo','iiprop':'extmetadata|url'}))
metadata={x['title'].removeprefix('File:'):x.get('imageinfo',[{}])[0] for x in meta['query']['pages'].values()}
def strip(v):return re.sub('<[^>]+>','',v).strip()
def download(page):
 title=page['title'];slug=re.sub('[^a-z0-9]+','-',title.lower()).strip('-');info=metadata.get(page.get('pageimage','').replace('_',' '),{});ext=info.get('extmetadata',{})
 licence=strip(ext.get('LicenseShortName',{}).get('value','Unknown'))
 record={'title':title,'source':'https://en.wikipedia.org/wiki/'+title.replace(' ','_'),'description':page.get('extract',''),'image':'','artist':strip(ext.get('Artist',{}).get('value','')),'license':licence,'creditUrl':info.get('descriptionurl','')}
 if 'thumbnail' in page and any(x in licence.lower() for x in ['public domain','cc by','cc0']):
  url=info['url'].split('?')[0]
  if title=='The Starry Night':url=page['thumbnail']['source'].replace('https://thumb.wikimedia.org','https://upload.wikimedia.org').split('?')[0]
  try:
   path=OUT/(slug+'.jpg')
   if not path.exists():
    try:image=Image.open(BytesIO(get(url))).convert('RGB')
    except Image.DecompressionBombError:
     image=Image.open(BytesIO(get(page['thumbnail']['source'].replace('https://thumb.wikimedia.org','https://upload.wikimedia.org').split('?')[0]))).convert('RGB')
    image.thumbnail((1100,1100));image.save(path,quality=87)
   record['image']='/education/'+path.name
  except subprocess.CalledProcessError:pass
 print(title,licence,'downloaded' if record['image'] else 'no licensed image')
 return record
with ThreadPoolExecutor(max_workers=4) as pool:records=list(pool.map(download,pages))
(OUT/'credits.json').write_text(json.dumps(records,indent=2,ensure_ascii=False))
(ROOT/'education-source-extracts.json').write_text(json.dumps(records,indent=2,ensure_ascii=False))