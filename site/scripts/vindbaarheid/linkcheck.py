import os,re,sys,html
from urllib.parse import urlparse,unquote
root='dist'
bad={}
pages=0
for dp,_,fs in os.walk(root):
  for f in fs:
    if not f.endswith('.html'): continue
    pages+=1
    src=os.path.join(dp,f)
    t=open(src,encoding='utf-8',errors='ignore').read()
    for h in re.findall(r'href="([^"]+)"',t):
      h=html.unescape(h)
      if not h.startswith('/') or h.startswith('//'): continue
      p=unquote(urlparse(h).path)
      cands=[root+p, root+p.rstrip('/')+'/index.html', root+p+'.html']
      if p.startswith('/_vercel'): continue
      if not any(os.path.isfile(c) for c in cands):
        bad.setdefault(p,set()).add(src.replace(root,''))
print(pages,'paginas;',len(bad),'kapotte doelen')
for p,s in sorted(bad.items())[:40]: print(p,'<-',sorted(s)[:3])
