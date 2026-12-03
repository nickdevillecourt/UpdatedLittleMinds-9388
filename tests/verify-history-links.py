# Fetch every curated history resource URL and record status + page title.
import re, json, subprocess, html
src=open('packages/web/src/web/lib/history-resources.ts').read()
urls=sorted(set(re.findall(r'url: "(https://[^"]+)"',src)) | {f'https://whc.unesco.org/en/list/{n}/' for n in re.findall(r'unesco\(\s*(\d+)',src)} | {'https://www.bbc.co.uk/history/'+p for p in re.findall(r'bbcArchive\(\s*"([^"]+)"',src)})
out=[]
for u in urls:
    r=subprocess.run(['curl','-sL','-m','25','-A','Mozilla/5.0 (X11; Linux x86_64) Chrome/120','-o','/tmp/v.html','-w','%{http_code} %{url_effective}',u],capture_output=True,text=True).stdout.split(' ',1)
    try: t=re.search(r'<title[^>]*>([^<]*)',open('/tmp/v.html',errors='ignore').read(),re.I); t=html.unescape(t.group(1)).strip() if t else ''
    except Exception: t=''
    out.append({'url':u,'status':int(r[0]),'final':r[1] if len(r)>1 else '','title':t})
    print(r[0],u,'|',t[:70])
json.dump({'checked':'2026-11-20','results':out},open('tests/history-links-verified.json','w'),indent=2)
print('ok' if all(o['status']==200 for o in out) else 'FAILURES', len(out))
