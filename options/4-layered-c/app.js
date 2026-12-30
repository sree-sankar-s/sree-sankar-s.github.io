const root=document.documentElement,hd=$('header'),show=$('#show'),filmsEl=$('#films'),scr=$('#scr'),wipe=$('#wipe'),bars=$$('i',wipe);
$$('[data-ig]').forEach(a=>a.href=IG);$$('[data-yt]').forEach(a=>a.href=YT+'?sub_confirmation=1');$$('[data-tt]').forEach(a=>a.href=TT);
bars.forEach((b,i)=>b.style.top=i*20+'%');
// ---------- films, in order. a: shape of the picture, c: the glow it throws on the room, y: which part to keep
const V=[
{k:'road',a:16/9,c:'#4a3414',h:'Wet road, night',p:'Rain on the tarmac and headlights coming the other way.'},
{k:'cassiobury',a:9/16,c:'#8e6a1e',h:'Golden hour',p:'The last hour of sun over the trees in Cassiobury Park.'},
{k:'railway',a:16/9,c:'#67612b',h:'Miniature railway',p:'A tiny train in the trees at Watford, followed from straight above.'},
{k:'canal',a:9/16,c:'#2c5a34',h:'Narrowboats',p:'Boats tied up along a still, green canal at Rickmansworth Aquadrome.'},
{k:'fireworks',a:16/9,c:'#4a1f18',h:'Fireworks',p:'The Cassiobury display, filmed from the crowd.'},
{k:'lakes',a:.7,c:'#8a5a44',h:'Sunset over the lakes',p:'Water holding on to the light after the sun has gone.'},
{k:'tree',a:16/9,c:'#33433f',h:'Christmas lights',p:"Watford's big tree and the streets around it, after dark."},
{k:'watford',a:16/9,c:'#5b564a',h:'Exploring Watford',p:'The town from above, in under two minutes.'}],N=V.length;
scr.innerHTML=V.map((v,i)=>`<div class="f">${[0,1,2,3,4].map(j=>`<div class="s ${j%2?'r':''}" style="top:${j*20}%"><img src="img/${v.k}.jpg" alt="" style="top:${-j*99.26}%" ${i>1?'loading="lazy"':''} decoding="async"></div>`).join('')}</div>`).join('');
$('#caps').innerHTML=V.map(v=>`<div class="cap"><h2 class="m" style="--k:0"><span>${v.h}</span></h2><div class="m" style="--k:1"><p>${v.p}</p></div><div class="m" style="--k:2"><div class="act"><a class="b" href="${url(v.k)}" data-film="${v.k}" target="_blank" rel="noopener">Play the film</a></div></div></div>`).join('');
$('#ticks').innerHTML=V.map((v,i)=>`<li><button aria-label="${v.h}" data-film-go="${i}"></button></li>`).join('')+'<span id="dot"></span>';
const FE=$$('.f',scr).map(f=>({el:f,s:$$('.s',f)})),CE=$$('.cap'),dot=$('#dot'),amb=$('#amb'),lamp=$('#lamp'),shade=$('#shade'),NL=$$('#nm svg');
// ---------- photos: three rows that slide past each other
const PH=[['watford',1.6],['oxford',1.1],['lakes',1.9],['railway',1.6],['tree',1.3],['cassiobury',1.7],['fireworks',1.6],['canal',1.2],['road',1.8],['concert',1.5]];
$('#rows').innerHTML=[[0,1,2,3,4,5,6],[6,7,8,9,1,0,2],[8,5,1,4,7,0,2]].map(r=>`<div class="row">${r.map(i=>{const[k,a]=PH[i],f=FILMS[k];return`<a href="${f?url(k):IG}" ${f?`data-film="${k}"`:''} target="_blank" rel="noopener" data-t="${f?f.t:'Live, up close'}" aria-label="${f?f.t:'Live, up close'}" style="--a:${a}"><img src="img/${k}-m.jpg" alt="" loading="lazy" decoding="async"></a>`}).join('')}</div>`).join('');
const RW=$$('.row'),ST=$$('.step'),cnt=$('#cnt b');
// ---------- the sun over Watford, worked out from today's date
function sun(d){const r=Math.PI/180,lat=51.656,lng=-.396,J=d/864e5+2440587.5-2451545,n=Math.round(J-.0009+lng/360),Js=n+.0009-lng/360,M=(357.5291+.98560028*Js)*r,C=(1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M))*r,L=M+C+(102.9372+180)*r,Jt=Js+.0053*Math.sin(M)-.0069*Math.sin(2*L),dc=Math.asin(Math.sin(L)*Math.sin(23.4397*r)),w=Math.acos((Math.sin(-.833*r)-Math.sin(lat*r)*Math.sin(dc))/(Math.cos(lat*r)*Math.cos(dc)))/r/360,toD=j=>new Date((j+2451545-2440587.5)*864e5);return[toD(Jt-w),toD(Jt+w)]}
{const hm=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/London'}),noon=o=>{const d=new Date();d.setUTCHours(12,0,0,0);return+d+o*864e5},tick=()=>{const now=Date.now(),[r,s]=sun(noon(0)),up=now>r&&now<s,next=now<r?r:now<s?s:sun(noon(1))[0];$('#sl').textContent=(up?'Sunset':'Sunrise')+' in Watford';$('#st').textContent=hm(next);const a=$('#arc'),p=up?a.getPointAtLength(a.getTotalLength()*(now-r)/(s-r)):{x:now<r?6:170,y:72};$('#sd').setAttribute('cx',p.x);$('#sd').setAttribute('cy',p.y)};tick();setInterval(tick,6e4)}
// ---------- getting around: five layers slide across, the page changes behind them
const OPEN=1.75,STEP=1.05,ys=()=>innerHeight,topOf=e=>e.getBoundingClientRect().top+scrollY;
function yOf(id,film,end){if(id==='top')return 0;if(id==='films')return topOf(show)+(OPEN+.02+(film||0)*STEP)*ys();const e=$('#'+id),t=topOf(e);return end?t+e.offsetHeight-2*ys()+ys()*.98:t+(id==='prints'?ys()*.12:id==='photos'?ys()*.25:0)}
let busy=0;
function go(id,o={}){menu(0);const y=yOf(id,o.film,o.end),jump=()=>{scrollTo({top:y,behavior:'instant'});cur=y;paint(performance.now(),1)};if(calm){jump();return}if(busy)return;
 if(o.soft&&Math.abs(y-scrollY)<ys()*1.6){scrollTo({top:y,behavior:'smooth'});return}busy=1;wipe.style.visibility='visible';const T=(i,a,b)=>bars[i].animate([{transform:`translateX(${a}%)`},{transform:`translateX(${b}%)`}],{duration:520,delay:i*48,easing:'cubic-bezier(.7,0,.2,1)',fill:'both'});
 Promise.all(bars.map((b,i)=>T(i,i%2?102:-102,0).finished)).then(()=>{jump();return new Promise(r=>setTimeout(r,60))}).then(()=>Promise.all(bars.map((b,i)=>T(i,0,i%2?-102:102).finished))).then(()=>{wipe.style.visibility='hidden';busy=0})}
const tog=$('.tog');function menu(v){hd.classList.toggle('menu',!!v);tog.setAttribute('aria-expanded',!!v);tog.setAttribute('aria-label',v?'Close menu':'Menu');root.classList.toggle('locked',!!v)}
tog.onclick=()=>menu(!hd.classList.contains('menu'));
document.addEventListener('click',e=>{const f=e.target.closest('[data-film-go]'),g=e.target.closest('[data-go]');if(f){e.preventDefault();f.blur();go('films',{film:+f.dataset.filmGo,soft:!!f.closest('#reel')})}else if(g){e.preventDefault();g.blur();go(g.dataset.go,{end:'end'in g.dataset})}else if(e.target.closest('nav [data-open]'))menu(0)});
addEventListener('keydown',e=>{if(e.key==='Escape')menu(0);if($('dialog[open]')||e.target.closest('input,textarea'))return;const s=(scrollY-topOf(show))/ys();if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&s<OPEN+N*STEP){const i=Math.round((s-OPEN)/STEP)+(e.key==='ArrowRight'?1:-1);if(i>=0&&i<N){e.preventDefault();go('films',{film:i,soft:1})}}});
// ---------- one loop paints everything
let W=1,H=1,cur=scrollY,last=0,t0=0,mx=0,my=0,sx=0,sy=0,G=null,mob=false,on=-1,M={};
try{G=STAGE.stage($('#c'))}catch(e){root.classList.add('no3')}
function size(){W=root.clientWidth;H=innerHeight;mob=W<=860;G&&G.size(W,H,devicePixelRatio);const o=e=>{const t=topOf(e);return{t,h:e.offsetHeight}};M={show:o(show),ph:o($('#photos')),pr:o($('#prints')),ct:o($('#contact'))};const sl=(id,p)=>{const r=$(id).getBoundingClientRect(),q=$(id).closest(p).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top-q.top+r.height/2,h:Math.min(r.height,r.width*1.05)}};M.s1=sl('#s1','.pin');M.s2=sl('#s2','.pin');M.s3=sl('#s3','section');M.rw=RW.map(r=>r.scrollWidth)}
addEventListener('resize',()=>{size();paint(performance.now(),1)});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/W-.5;my=e.clientY/H-.5}});
const out=t=>1-Math.pow(1-t,3),lerpC=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(mix(v,B[i],t))).join()})`};
const rect=v=>{if(v.a>=1){if(mob){const h=Math.min(H*.6,W*1.05);return[0,66,W,h]}return[0,0,W,H]}if(mob)return[0,0,W,H];const h=H,w=h*Math.max(v.a,.6);return[Math.min(W-w,W*.9-w),0,w,h]};
function paint(t,force){const s=(cur-M.show.t)/H,sm=cur>H*.12;hd.classList.toggle('small',sm);if(sm)hd.classList.remove('draw');
 const inShow=s<OPEN+N*STEP+.4;let lensAt=null;const intro=calm?1:clamp((t-t0)/2300);
 // which 3D scene is in view
 const pr=(cur-M.pr.t)/H,ct=(cur-M.ct.t)/H;
 if(G){if(s<OPEN)lensAt=G.draw({mode:'c',slot:M.s1,intro,fly:calm?(s>.7?1:0):clamp((s-.12)/1.35),phone:mob,px:sx,py:sy,t:calm?0:t});
  else if(pr>-1&&ct<-.55)G.draw({mode:'t',slot:{...M.s2,y:M.s2.y-Math.min(0,pr)*H-Math.max(0,pr-(M.pr.h/H-1))*H},grow:clamp((pr+.25)/2.7,.012,1),phone:mob,px:sx,py:sy,t:calm?0:t});
  else if(ct>=-.55)G.draw({mode:'c',slot:{...M.s3,y:M.s3.y-ct*H},intro:calm?1:clamp((ct+.5)/.45),fly:0,phone:mob,px:sx,py:sy,t:calm?0:t})}
 if(inShow||force){const q=clamp((s-.12)/1.35),op=$('.open');
  // the name leaves in layers
  op.style.visibility=q>.42?'hidden':'';op.style.opacity=1-clamp((q-.2)/.18);NL.forEach((l,i)=>{const a=1-out(clamp(intro*2.1-.25-i*.16)),b=clamp((q-.02-i*.02)/.34);l.style.transform=`translate(${(i%2?1:-1)*b*b*70}%,${a*105}%)`});
  const vis=q>.2;filmsEl.style.visibility=vis?'visible':'hidden';
  if(vis){const f=clamp((s-OPEN)/STEP,0,N-1),i=Math.min(N-2,Math.floor(f)),p=clamp((f-i-.42)/.5);
   // the lens opens on to the first film
   if(lensAt&&s<OPEN&&lensAt.r<Math.hypot(W,H)){filmsEl.style.clipPath=`circle(${lensAt.r+1}px at ${lensAt.x}px ${lensAt.y}px)`}else filmsEl.style.clipPath=G||q>.6?'none':'circle(0)';
   lamp.style.opacity=1-clamp((q-.42)/.34);lamp.style.visibility=q>=.8?'hidden':'';
   const A=rect(V[i]),B=rect(V[i+1]),m=ease(p),z0=i||!mob?1:ease(clamp((q-.72)/.28)),R=A.map((v,k)=>mix(mix([0,0,W,H][k],v,z0),B[k],m));scr.style.transform=`translate(${R[0]}px,${R[1]}px) scale(${1+.12*(1-clamp(q*1.1-.1))})`;scr.style.width=R[2]+'px';scr.style.height=R[3]+'px';
   amb.style.background=`radial-gradient(70% 90% at ${(R[0]+R[2]/2)/W*100}% 55%,${lerpC(V[i].c,V[i+1].c,m)},transparent)`;
   FE.forEach((F,j)=>{const show=j===i||(j===i+1&&p>0);F.el.style.visibility=show?'visible':'hidden';if(!show)return;F.el.style.zIndex=j;F.s.forEach((z,k)=>{const d=k%2?1:-1,o=j===i+1?ease(clamp(p*1.7-k*.17)):1;z.style.transform=`translateX(${(1-o)*d*101}%)`;z.style.setProperty('--e',o>0&&o<1?1:0)})});
   const wide=mix(V[i].a>=1?1:0,V[i+1].a>=1?1:0,m);shade.style.opacity=mob?1:mix(.35,1,wide);
   const n=q<.9?-1:p<.3?i:p>.72?i+1:-1;if(n!==on){on=n;CE.forEach((c,j)=>c.classList.toggle('on',j===n))}
   dot.style.left=f/(N-1)*100+'%';$('#reel').style.opacity=q<.92?0:1;$('#reel').style.visibility=q<.92?'hidden':''}}
 const ph=(cur-M.ph.t)/H;if(ph>-1.1&&ph<M.ph.h/H){const k=clamp((ph+1)/(M.ph.h/H));RW.forEach((r,i)=>{const free=Math.max(0,M.rw[i]-W);r.style.transform=`translateX(${-(i%2?1-k:k)*free}px)`})}
 if(pr>-1){const g=clamp((pr+.25)/2.7,.012,1),L=Math.min(14,Math.floor(g*14)+1);if(cnt.textContent!=L)cnt.textContent=L;const n=pr<-.35?-1:pr<.75?0:pr<2.1?1:2;ST.forEach((e,i)=>e.classList.toggle('on',i===n))}
 const at=pr>-.4&&ct<-.4?'prints':ct>=-.4?'contact':ph>-.4&&pr<=-.4?'photos':s>1.3?'films':'';$$('.mi').forEach(e=>e.classList.toggle('now',e.dataset.s===at))}
function frame(t){requestAnimationFrame(frame);if($('dialog[open]')||document.hidden)return;if(!t0)t0=t;const dt=Math.min(60,t-last)||16;last=t;cur=calm?scrollY:cur+(scrollY-cur)*(1-Math.exp(-dt/110));if(Math.abs(cur-scrollY)<.3)cur=scrollY;sx+=(mx-sx)*.06;sy+=(my-sy)*.06;paint(t)}
size();document.fonts.ready.then(size);addEventListener('load',()=>{size();const h=location.hash.slice(1);if(['films','photos','prints','contact'].includes(h)){scrollTo({top:yOf(h),behavior:'instant'});cur=scrollY}});setTimeout(size,900);
requestAnimationFrame(frame);
