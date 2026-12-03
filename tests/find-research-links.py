import asyncio,json
from playwright.async_api import async_playwright

queries=['Thomas Edison site:nps.gov biography','Marie Curie site:nobelprize.org biographical','Albert Einstein site:nobelprize.org biographical','Isaac Newton site:cam.ac.uk','Galileo Galilei site:history.aip.org','Leonardo da Vinci site:metmuseum.org','Michelangelo site:metmuseum.org','Vincent van Gogh site:vangoghmuseum.nl life','William Shakespeare site:shakespeare.org.uk life','Christopher Columbus site:loc.gov','Marco Polo site:metmuseum.org','Amelia Earhart site:airandspace.si.edu','Neil Armstrong site:airandspace.si.edu','Cleopatra site:britishmuseum.org','Julius Caesar site:britishmuseum.org']
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True,args=['--no-sandbox']); output=[]
  for query in queries:
   page=await browser.new_page()
   try:
    await page.goto('https://www.google.com/search?q='+query.replace(' ','+'),wait_until='domcontentloaded')
    links=await page.locator('a').evaluate_all('(links)=>links.filter(a=>a.querySelector("h3")).map(a=>({title:a.innerText,url:a.href}))')
    output.append({'query':query,'links':links[:5]})
   except Exception as e: output.append({'query':query,'error':str(e)})
   await page.close()
  await browser.close()
  open('/home/user/little-minds/tests/research-search-results.json','w').write(json.dumps(output,indent=2))
asyncio.run(main())