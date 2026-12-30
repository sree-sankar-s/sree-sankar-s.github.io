/* The films, the player, the film list and the enquiry form. */
const LIVE=/(^|\.)cinedriftstudios\.com$|\.github\.io$/.test(location.hostname);
const FORM='https://formspree.io/f/xrevrgwg';
const YT='https://www.youtube.com/@CineDriftStudios',IG='https://www.instagram.com/cinedriftstudios/',TT='https://www.tiktok.com/@cinedriftstudios';
const FILMS={
 lakes:{id:'NK5NdoYjd2E',t:'Sunset over the lakes',w:'Drone, Short',short:1},
 cassiobury:{id:'qgdcca7JpFU',t:'Golden hour, Cassiobury Park',w:'Drone, Short',short:1},
 canal:{id:'7irN50yvl2g',t:'Narrowboats, Rickmansworth Aquadrome',w:'Drone, Short',short:1},
 watford:{id:'8Jnl4t9TaQ4',t:'Exploring Watford',w:'Drone, 1 min 44'},
 railway:{id:'DWp6GS7k-w0',t:'Watford Miniature Railway',w:'Drone, 1 min 37'},
 fireworks:{id:'Ewm_z0Q4UzA',t:'Cassiobury fireworks',w:'iPhone 17 Pro Max, 2 min 10'},
 tree:{id:'6ltEBGM6EKM',t:'Watford Christmas lights',w:'iPhone 17 Pro Max, 2 min 35'},
 oxford:{id:'eSLOizDmHFU',t:'Christmas at Oxford Circus',w:'iPhone 17 Pro Max, Short',short:1},
 road:{id:'-W_JdiW3kmA',t:'Night lights, wet road',w:'iPhone 17 Pro Max, Short',short:1}};
const url=k=>FILMS[k].short?`https://www.youtube.com/shorts/${FILMS[k].id}`:`https://www.youtube.com/watch?v=${FILMS[k].id}`;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

document.body.insertAdjacentHTML('beforeend',`
<dialog class="d-film" aria-label="Film player"><button class="x" data-close aria-label="Close">Close</button><div class="player"></div></dialog>
<dialog class="d-list" aria-labelledby="dl"><button class="x" data-close>Close</button><h2 id="dl">All films</h2><ul>${Object.entries(FILMS).map(([k,f])=>`<li><a href="${url(k)}" data-film="${k}" target="_blank" rel="noopener"><img src="img/${k}-s.jpg" alt="" loading="lazy" width="240" height="135"><span>${f.t}</span><small>${f.w}</small></a></li>`).join('')}</ul></dialog>
<dialog class="d-hire" aria-labelledby="dh"><button class="x" data-close>Close</button><h2 id="dh">Tell me what you have in mind</h2><p>I'm Sree. I film with a drone and an iPhone 17 Pro Max, and I'm based in Watford. You can ask about 3D prints here too.</p>
<form action="${FORM}" method="POST"><label>Your name<input name="name" autocomplete="name" required></label><label>Your email<input name="email" type="email" autocomplete="email" required></label><label class="wide">What would you like, and where?<textarea name="message" rows="4" required></textarea></label><input class="hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">Send message</button><p class="say" role="status"></p></form></dialog>`);
const D={film:$('.d-film'),list:$('.d-list'),hire:$('.d-hire')};
const open_=d=>{d.showModal();document.documentElement.classList.add('locked')};
$$('dialog').forEach(d=>{d.addEventListener('close',()=>{if(!$('dialog[open]'))document.documentElement.classList.remove('locked');if(d===D.film)$('.player').innerHTML=''});
 d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})});
function play(k){const f=FILMS[k];$('.player').className='player'+(f.short?' tall':'');$('.player').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&rel=0&playsinline=1" title="${f.t}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;open_(D.film)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-film],[data-open]');if(!a)return;
 if(a.dataset.open){e.preventDefault();open_(D[a.dataset.open]);return}
 if(LIVE&&!e.metaKey&&!e.ctrlKey){e.preventDefault();play(a.dataset.film)}});
$('.d-hire form').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,s=$('.say',f);
 if(!LIVE){s.textContent='This is a preview, so nothing was sent.';return}
 s.textContent='Sending…';try{const r=await fetch(FORM,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}});if(!r.ok)throw 0;f.reset();s.textContent="Sent. I'll reply by email."}catch{s.textContent="That didn't send. Check your connection and try again."}});
