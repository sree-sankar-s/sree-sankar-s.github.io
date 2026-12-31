# pack.py <out> [live]: copies the built site, leaving out sources and unused pictures
import re,os,glob,shutil,sys,json
src='/home/claude/options/layers';out=sys.argv[1];live='live' in sys.argv[2:]
shutil.rmtree(out,ignore_errors=True);shutil.copytree(src,out,ignore=lambda d,n:[x for x in n if x.startswith('_') or x in('build.sh','build.mjs','stage.js')or(x=='live.js' and not live)]);os.chdir(out)
t=''.join(open(f).read() for f in glob.glob('**/*.html',recursive=True)+glob.glob('*.js')+glob.glob('*.css')+['site.webmanifest'])
films='road cassiobury railway canal fireworks lakes tree watford oxford'.split();keep={f'{k}{s}.webp' for k in films for s in('','-p','-m')}|{'switchon-m.webp','railway-4k.webp'};gone=0
for f in os.listdir('img'):
    if f not in t and f not in keep:os.remove('img/'+f);gone+=1
if not live:
    s=open('index.html').read();s=re.sub(r'(<title>.*?</title>)',r'\1\n<meta name="claude:search" content="Draft of a dark, cinematic studio website for drone films, street films and 3D prints. Scroll through full-screen films, sliding photo rows, an About section, a 3D print that grows, and social follow cards. Large 3D logo, orange and night colours.">',s,count=1);open('index.html','w').write(s)
fs=sorted(os.path.relpath(os.path.join(d,f),out) for d,_,x in os.walk(out) for f in x);print(len(fs),'files',sum(os.path.getsize(f) for f in fs)//1024,'KB, left out',gone)
if not live:print(json.dumps([{'as':f,'path':out+'/'+f} for f in fs]))
