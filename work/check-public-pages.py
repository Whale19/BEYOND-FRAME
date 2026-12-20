from pathlib import Path
import urllib.request,urllib.error,concurrent.futures
import sys
root=Path('docs')
url='https://whale19.github.io/BEYOND-FRAME/'
files=['index.html','mark.svg','qr.png']
for slug,mid in zip(('ice','orbit','ink','gold','neon'),(24,19,26,26,29)):
    files.extend([slug+'/'+f for f in ('index.html','cover.webp','thumb.webp',f'p{mid}.webp','p0.bin',f'f{mid//6}.bin','original.png')])
def test(f):
    page=f.endswith('index.html')
    u=url+(f[:-len('index.html')] if page else f)
    p=root/f
    try:
        req=urllib.request.Request(u,headers={'User-Agent':'SpatialPoster-PublicCheck','Accept-Encoding':'identity'},method='GET' if page or f=='qr.png' or f.endswith('.bin') else 'HEAD')
        with urllib.request.urlopen(req,timeout=28) as res:
            if res.status!=200 or res.url!=u:return (f,res.status,res.url)
            if req.method=='GET':
                if res.read()!=p.read_bytes():return (f,'different bytes')
            elif 'Content-Length' in res.headers and int(res.headers['Content-Length'])!=p.stat().st_size:return (f,'size mismatch')
    except Exception as e:return (f,str(e))
    return None
error=test('index.html')
if error:print(error);sys.exit(1)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    errors=[e for e in pool.map(test,files[1:]) if e]
print(len(files)-len(errors),'of',len(files),'passed',errors)
sys.exit(int(bool(errors)))
