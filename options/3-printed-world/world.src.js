import {WebGLRenderer,Scene,PerspectiveCamera,Color,Vector3,Mesh,BoxGeometry,CylinderGeometry,ConeGeometry,SphereGeometry,PlaneGeometry,TorusGeometry,ShapeGeometry,ExtrudeGeometry,Shape,Path,CatmullRomCurve3,BufferGeometry,Float32BufferAttribute,MeshStandardMaterial,MeshBasicMaterial,InstancedMesh,Matrix4,Quaternion,Euler,HemisphereLight,DirectionalLight,PointLight,TextureLoader,SRGBColorSpace,PCFSoftShadowMap,Group,DoubleSide,ACESFilmicToneMapping,NoToneMapping,Fog} from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export function world(canvas,STOPS){
 const R=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=SRGBColorSpace;R.toneMapping=NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=PCFSoftShadowMap;
 const sc=new Scene(),cam=new PerspectiveCamera(32,1,.5,420);
 let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},ran=(a,b)=>a+(b-a)*rnd();
 // printed plastic: faint layer lines that follow height, fading out when they get too fine to see
 const layered=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vWY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWY=(modelMatrix*wpp).y;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vWY;').replace('#include <color_fragment>','#include <color_fragment>\nfloat ly=vWY/.11;float fw=fwidth(ly);float ln=smoothstep(.0,.35,abs(fract(ly)-.5));diffuseColor.rgb*=1.-.13*(1.-ln)*(1.-smoothstep(.25,.75,fw));')};return m};
 const white=layered(new MeshStandardMaterial({color:'#F3F4F8',roughness:.78})),grey=layered(new MeshStandardMaterial({color:'#DDE1EB',roughness:.85})),blue=new MeshStandardMaterial({color:'#2340FF',roughness:.32}),dark=new MeshStandardMaterial({color:'#23252F',roughness:.6}),glow=new MeshBasicMaterial({color:'#FFD48A'}),bulb=new MeshBasicMaterial({color:'#FFFFFF'}),path=new MeshStandardMaterial({color:'#B9C1D6',roughness:.95}),land=new MeshStandardMaterial({color:'#DEE3F0',roughness:.95});const LA=[];
 const W=[],G=[],D=[],GL=[],B=[],PA=[];// merged by material
 const put=(l,g,x=0,y=0,z=0,ry=0,s=1)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');if(s!==1)g.scale(...(Array.isArray(s)?s:[s,s,s]));if(ry)g.rotateY(ry);g.translate(x,y,z);l.push(g);return g};
 const box=(l,w,h,d,x,y,z,ry=0)=>put(l,new BoxGeometry(w,h,d),x,y+h/2,z,ry);
 // ---- the slab
 const rr=(w,h,r)=>{const s=new Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s};
 {const g=new ExtrudeGeometry(rr(132,86,9),{depth:3,bevelEnabled:true,bevelSize:.5,bevelThickness:.5,bevelSegments:2,curveSegments:10});g.rotateX(Math.PI/2);g.translate(0,-.5,0);put(LA,g)}
 const ribbon=(l,c,w,y,n=160)=>{const p=c.getPoints(n),v=[],ix=[];p.forEach((q,i)=>{const t=c.getTangent(i/n),nx=-t.z,nz=t.x,m=Math.hypot(nx,nz)||1;v.push(q.x+nx/m*w/2,y,q.z+nz/m*w/2,q.x-nx/m*w/2,y,q.z-nz/m*w/2);if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}});const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();const nn=g.attributes.normal;if(nn.getY(0)<0){g.index.array.reverse();g.computeVertexNormals()}const h=g.toNonIndexed();l.push(h)};
 const V=(x,z)=>new Vector3(x,0,z);
 const canal=new CatmullRomCurve3([V(-66,-16),V(-48,-9),V(-34,-1),V(-18,4),V(-4,7),V(8,18),V(12,30),V(14,43)]);
 const cp=canal.getPoints(120),road=new CatmullRomCurve3([V(52,-43),V(49,-20),V(47,0),V(42,14),V(28,16),V(12,8),V(8,-6),V(2,-14)]),rp=road.getPoints(120),road2=new CatmullRomCurve3([V(28,43),V(28,16),V(29,0),V(25,-12),V(12,-14)]),rp2=road2.getPoints(80);
 ribbon(B,canal,4,.06);ribbon(PA,road,3,.05);ribbon(PA,road2,2.4,.045);
 // canal banks
 for(const s of[-1,1]){const pts=cp.map((q,i)=>{const t=canal.getTangent(i/120);return new Vector3(q.x-t.z*s*2.25,.1,q.z+t.x*s*2.25)});ribbon(W,new CatmullRomCurve3(pts),.5,.34)}
 const pond=(x,z,a,b,rot)=>{const s=new Shape();const n=40;for(let i=0;i<=n;i++){const t=i/n*Math.PI*2,r=1+.13*Math.sin(3*t+x)+.08*Math.cos(5*t);const px=Math.cos(t)*a*r,py=Math.sin(t)*b*r;i?s.lineTo(px,py):s.moveTo(px,py)}const g=new ShapeGeometry(s);g.rotateX(-Math.PI/2);put(B,g,x,.06,z,rot)};
 pond(-36,22,10,5,.25);pond(-19,29,7,4,-.3);pond(-50,30,5,3.4,.6);
 const near=(P,x,z,d)=>P.some(q=>(q.x-x)**2+(q.z-z)**2<d*d);
 // screens
 const TL=new TextureLoader(),screens=[],F=[];
 STOPS.forEach((s,i)=>{if(!s.at)return;const[x,z]=s.at,ry=s.ry,hs=s.hs,ws=hs*s.ar,n=new Vector3(Math.sin(ry),0,Math.cos(ry)),y0=s.y0??1.5,g=new Group();
  const mat=new MeshBasicMaterial({color:'#22252F'});TL.load(`img/${s.k}.jpg`,t=>{t.colorSpace=SRGBColorSpace;t.anisotropy=8;const a=t.image.width/t.image.height;if(a>s.ar){t.repeat.set(s.ar/a,1);t.offset.x=(1-s.ar/a)*(s.fx??.5)}else{t.repeat.set(1,a/s.ar);t.offset.y=(1-a/s.ar)*(1-(s.fy??.5))}mat.map=t;mat.color.set('#fff');mat.needsUpdate=true});
  const m=new Mesh(new PlaneGeometry(ws,hs),mat);m.position.set(0,y0+hs/2,.27);g.add(m);
  const b=.32,fr=new Mesh(new BoxGeometry(ws+b*2,hs+b*2,.5),white);fr.position.set(0,y0+hs/2,0);fr.castShadow=true;g.add(fr);
  for(const k of[-1,1]){const l=new Mesh(new BoxGeometry(.42,y0+hs*.7,.42),white);l.position.set(k*ws*.33,(y0+hs*.7)/2,-.42);l.castShadow=true;g.add(l);const q=new Mesh(new BoxGeometry(.3,hs*.95,.3),white);q.position.set(k*ws*.33,hs*.42,-1.7);q.rotation.x=.42;q.castShadow=true;g.add(q)}
  g.position.set(x,0,z);g.rotation.y=ry;sc.add(g);screens.push({s,n,c:new Vector3(x,y0+hs/2,z),ws,hs,mat});F.push({x,z,n,ws,hs})});
 const clear=(x,z,r)=>{if(Math.abs(x)>63||Math.abs(z)>40)return false;if(near(cp,x,z,3.1+r)||near(rp,x,z,2+r)||near(rp2,x,z,1.7+r))return false;if(((x+36)/12.5)**2+((z-22)/7)**2<1||((x+19)/9)**2+((z-29)/5.6)**2<1||((x+50)/7)**2+((z-30)/5)**2<1)return false;
  for(const f of F){const dx=x-f.x,dz=z-f.z,a=dx*f.n.x+dz*f.n.z,b=Math.abs(dx*f.n.z-dz*f.n.x);if(a>-3&&a<30&&b<f.ws*.5+2.2+r-(a>14?(a-14)*.16:0))return false}
  for(const[a,b,c]of[[0,-27,9.6],[5.4,2,3.4],[28,16,8.4],[50,28,10],[22,-31,6]])if((x-a)**2+(z-b)**2<(c+r)**2)return false;return true};
 // trees
 const T=[];const tree=(x,z,s)=>T.push([x,z,s]);let g0=0;
 while(T.length<430&&g0++<9000){const r=rnd();let x,z;if(r<.62){x=ran(-62,-2);z=ran(-40,-6)}else if(r<.86){x=ran(-62,2);z=ran(6,41)}else{x=ran(-10,63);z=ran(-41,41)}if(!clear(x,z,.8)||T.some(t=>(t[0]-x)**2+(t[1]-z)**2<2.2))continue;if(x>4&&x<26&&z>-16&&z<6)continue;tree(x,z,ran(.75,1.5))}
 {const a=mergeGeometries([new SphereGeometry(1,9,7).translate(0,2.1,0),new SphereGeometry(.72,8,6).translate(.55,1.5,.3),new CylinderGeometry(.16,.22,1.3,6).translate(0,.6,0)].map(g=>g.toNonIndexed())),c=mergeGeometries([new ConeGeometry(.95,3.1,9).translate(0,2.2,0),new CylinderGeometry(.16,.2,.9,6).translate(0,.4,0)].map(g=>g.toNonIndexed()));
 const h=T.filter((_,i)=>i%4),k=T.filter((_,i)=>!(i%4)),M=new Matrix4(),q=new Quaternion(),e=new Euler();[[a,h],[c,k]].forEach(([g,l])=>{const m=new InstancedMesh(g,white,l.length);l.forEach(([x,z,s],i)=>{e.set(0,rnd()*6,0);q.setFromEuler(e);M.compose(new Vector3(x,0,z),q,new Vector3(s,s*ran(.85,1.15),s));m.setMatrixAt(i,M)});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sc.add(m)})}
 // houses with pitched roofs, and town blocks
 const house=(x,z,w,d,h,ry)=>{box(W,w,h,d,x,0,z,ry);const s=new Shape();s.moveTo(-w/2-.1,0);s.lineTo(w/2+.1,0);s.lineTo(0,w*.42);const g=new ExtrudeGeometry(s,{depth:d+.2,bevelEnabled:false});g.translate(0,0,-(d+.2)/2);put(G,g,x,h,z,ry);const n=Math.max(1,Math.round(d/1.1));for(let i=0;i<n;i++)if(rnd()<.6){const u=-d/2+(i+.5)*d/n;for(const k of[-1,1]){const b=new BoxGeometry(.04,.34,.34);b.translate(k*(w/2+.02),h*.5,u);put(GL,b,x,0,z,ry)}}};
 const block=(x,z,w,d,h,ry=0)=>{box(W,w,h,d,x,0,z,ry);box(G,w*.5,.35,d*.45,x+.2,h,z,ry);for(let y=.9;y<h-.4;y+=.85)for(const[a,b,c]of[[w,d,0],[d,w,Math.PI/2]])for(const k of[-1,1])for(let u=-a/2+.5;u<a/2-.3;u+=.75)if(rnd()<.42){const g=new BoxGeometry(.3,.4,.04);g.translate(u,y,k*(b/2+.02));if(c)g.rotateY(c);put(GL,g,x,0,z,ry)}};
 for(let x=11;x<=26;x+=3.6)for(let z=-11;z<=5;z+=3.7){const a=x+ran(-.4,.4),b=z+ran(-.4,.4);if(!clear(a,b,1.2))continue;const t=rnd();block(a,b,ran(2,2.8),ran(2,2.8),t>.82?ran(8,11):t>.45?ran(3.4,5.6):ran(1.8,3))}
 for(let i=0,n=0;i<1500&&n<95;i++){const x=ran(-8,62),z=ran(-40,40);if(!clear(x,z,1.5)||T.some(t=>(t[0]-x)**2+(t[1]-z)**2<4.4)||W.h?.some(h=>(h[0]-x)**2+(h[1]-z)**2<9))continue;if(x>9&&x<28&&z>-13&&z<7)continue;(W.h??=[]).push([x,z]);house(x,z,ran(1.5,1.9),ran(1.9,3.2),ran(1.1,1.5),Math.round(ran(0,3))*Math.PI/2+ran(-.1,.1));n++}
 // the circus: four curved terraces round the crossing
 for(let q=0;q<4;q++){const s=new Shape(),HT=q<2?2.3:.5,a0=q*Math.PI/2+.3,a1=(q+1)*Math.PI/2-.3;s.absarc(0,0,8,a0,a1,false);s.absarc(0,0,5,a1,a0,true);const g=new ExtrudeGeometry(s,{depth:HT,bevelEnabled:false,curveSegments:12});g.rotateX(-Math.PI/2);if(q<2||q===2)put(W,g,28,0,16);if(q<2)for(let y=.9;y<HT-.3;y+=.9)for(let t=a0+.08;t<a1;t+=.13){const b=new BoxGeometry(.04,.45,.34);b.translate(4.97,y,0);b.rotateY(t);if(rnd()<.75)put(GL,b,28,0,16)}}
 // miniature railway
 const rail=new CatmullRomCurve3([V(-8,-27),V(-5,-33),V(2,-34.5),V(8,-31),V(8.5,-25),V(3,-20.5),V(-4,-21)],true);for(const o of[-.32,.32]){const pts=[...Array(90)].map((_,i)=>{const p=rail.getPoint(i/90),t=rail.getTangent(i/90);return new Vector3(p.x-t.z*o,0,p.z+t.x*o)});ribbon(D,new CatmullRomCurve3(pts,true),.1,.12,200)}
 for(let i=0;i<110;i++){const p=rail.getPointAt(i/110),t=rail.getTangentAt(i/110);const g=new BoxGeometry(1,.06,.14);put(G,g,p.x,.06,p.z,Math.atan2(t.x,t.z))}
 const train=[...Array(9)].map((_,i)=>{const m=new Mesh(new BoxGeometry(.78,i?.55:.85,i?.95:1.35),i?white:blue);m.castShadow=true;sc.add(m);return m});
 // boats
 const boats=[.18,.235,.33,.5,.62,.86].map((u,i)=>{const p=canal.getPointAt(u),t=canal.getTangentAt(u),g=new Group();const h=new Mesh(new BoxGeometry(.95,.5,4.2),i%2?blue:white),c=new Mesh(new BoxGeometry(.75,.45,2.9),i%2?white:grey);h.position.y=.3;c.position.y=.74;h.castShadow=c.castShadow=true;if(i%2)h.material=dark;g.add(h,c);g.position.set(p.x-t.z*1.1,0,p.z+t.x*1.1);g.rotation.y=Math.atan2(t.x,t.z);sc.add(g);return g});
 // Christmas tree
 for(let i=0;i<4;i++)put(W,new ConeGeometry(2.5-i*.5,2.9,14),5.4,2+i*1.55,2);box(D,.5,1,.5,5.4,0,2);
 for(let i=0;i<150;i++){const h=rnd(),a=rnd()*Math.PI*2,r=(1-h)*2.35+.06;put(GL,new SphereGeometry(.075,5,4),5.4+Math.cos(a)*r,.9+h*7,2+Math.sin(a)*r)}put(GL,new SphereGeometry(.36,8,6),5.4,8.5,2);
 // fireworks, frozen mid-burst
 for(const[x,y,z,r,k]of[[18,15,-37,4.2,46],[28,11,-38,3,34],[23,20,-39,2.6,30]])for(let i=0;i<k;i++){const v=new Vector3(ran(-1,1),ran(-1,1),ran(-1,1)).normalize(),l=r*ran(.55,1);const g=new CylinderGeometry(.045,.02,l*.5,4);g.translate(0,l*.72,0);g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0,1,0),v));put(i%3?GL:B,g,x,y,z);put(GL,new SphereGeometry(.1,5,4),x+v.x*l,y+v.y*l,z+v.z*l)}
 // street lamps and cars
 for(let i=6;i<118;i+=7){const p=rp[i],t=road.getTangent(i/120),s=i%2?1:-1,x=p.x-t.z*1.95*s,z=p.z+t.x*1.95*s;if(F.some(f=>{const a=(x-f.x)*f.n.x+(z-f.z)*f.n.z,b=Math.abs((x-f.x)*f.n.z-(z-f.z)*f.n.x);return a>-1&&a<14&&b<f.ws*.55}))continue;put(D,new CylinderGeometry(.05,.07,3,5),x,1.5,z);put(GL,new SphereGeometry(.17,7,6),x,3.08,z)}
 const cars=[...Array(7)].map((_,i)=>{const g=new Group(),b=new Mesh(new BoxGeometry(.85,.42,1.8),i%3?white:blue),c=new Mesh(new BoxGeometry(.72,.36,.95),dark);b.position.y=.36;c.position.y=.72;g.add(b,c);for(const k of[-1,1]){const l=new Mesh(new SphereGeometry(.09,6,5),bulb);l.position.set(k*.28,.38,.92);g.add(l)}b.castShadow=true;sc.add(g);return g});
 // the 3D printer, printing a small drone
 const P=new Group();{const b=(w,h,d,x,y,z,m=white)=>{const q=new Mesh(new BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;P.add(q);return q};b(9,1.1,8,0,.55,0,dark);b(6.6,.22,6.6,0,1.35,.2,grey);b(.8,10,.8,-4.3,5.6,-1.6,dark);b(.8,10,.8,4.3,5.6,-1.6,dark);b(9.4,.7,.8,0,10.6,-1.6,dark);P.beam=b(8,.6,.6,0,5.6,-1.1,white);P.head=b(1.5,1.6,1.4,0,5.1,-.4,blue);P.noz=new Mesh(new ConeGeometry(.28,.5,10),dark);P.noz.rotation.x=Math.PI;P.add(P.noz);
  const parts=[new BoxGeometry(1.5,.8,2.2).translate(0,.75,0),new SphereGeometry(.42,12,10).translate(0,.45,1.1)];for(const a of[-1,1])for(const c of[-1,1]){parts.push(new BoxGeometry(2.3,.26,.4).rotateY(a*c*.75).translate(a*1.25,.98,c*1.15),new CylinderGeometry(.24,.24,.6,12).translate(a*2.05,1.12,c*1.9),new CylinderGeometry(1.02,1.02,.1,26).translate(a*2.05,1.5,c*1.9))}
  const m=new Mesh(mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g)),layered(new MeshStandardMaterial({color:'#2340FF',roughness:.45})));m.position.set(0,1.46,.2);m.castShadow=true;P.add(m);P.drone=m}
 P.position.set(50,0,28);P.rotation.y=-.75;sc.add(P);
 for(const[l,m,c]of[[W,white,1],[G,grey,1],[D,dark,1],[GL,glow,0],[B,blue,0],[PA,path,0],[LA,land,0]])if(l.length){const q=new Mesh(mergeGeometries(l.map(g=>{for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g})),m);q.castShadow=!!c;q.receiveShadow=true;sc.add(q)}
 const hemi=new HemisphereLight('#FFFFFF','#AEB9DE',2.1),sun=new DirectionalLight('#FFF3E2',2.5),pt=new PointLight('#FFFFFF',0,46,1.5);sun.position.set(-52,66,34);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);const c=sun.shadow.camera;c.left=-80;c.right=80;c.top=62;c.bottom=-62;c.near=10;c.far=190;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;sun.shadow.radius=3;sc.add(hemi,sun,pt);
 const day=new Color('#C7D4FA'),nite=new Color('#0B1030'),bg=new Color(),sD=new Color('#FFF3E2'),sN=new Color('#5E74E8'),hD=new Color('#FFFFFF'),hN=new Color('#4458B8'),gD=new Color('#F7E9CC'),gN=new Color('#FFD07A');sc.background=bg;sc.fog=new Fog(bg,110,330);
 let W_=1,H_=1,ph=false;const size=(w,h)=>{W_=w;H_=h;ph=w/h<.8;R.setPixelRatio(Math.min(devicePixelRatio||1,w<760?1.6:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();shots()};
 // where the camera hovers at each stop
 let S=[];const tn=()=>Math.tan(cam.fov*Math.PI/360);
 function shots(){S=STOPS.map(s=>{if(s.at){const q=screens.find(k=>k.s===s),right=new Vector3(q.n.z,0,-q.n.x);const fit=ph?Math.max(q.hs/(2*tn()*.44),q.ws/(2*tn()*cam.aspect*.86)):Math.max(q.hs/(2*tn()*.66),q.ws/(2*tn()*cam.aspect*.52));const d=fit,vh=2*tn()*d,vw=vh*cam.aspect,a=s.side??.2;
   const pos=q.c.clone().addScaledVector(q.n,d*Math.cos(a)).addScaledVector(right,d*Math.sin(a));pos.y=q.c.y+d*.13+(ph?s.up||0:0);const view=q.c.clone().sub(pos).normalize(),r2=new Vector3().crossVectors(view,new Vector3(0,1,0)).normalize();
   const look=q.c.clone();if(ph)look.y-=vh*.2;else{look.addScaledVector(r2,-vw*.175);look.y-=vh*.0}pos.addScaledVector(r2,ph?0:-vw*.12);return{pos,look}}
  if(s.k==='prints'){const v=new Vector3(50,5.4,28),d=ph?54:27,n=new Vector3(Math.sin(-.75-.25),0,Math.cos(-.75-.25)),r=new Vector3(-n.z,0,n.x);const pos=v.clone().addScaledVector(n,d);pos.y=12;const vw=2*tn()*d*cam.aspect,look=v.clone();if(ph)look.y-=6;else look.addScaledVector(r,vw*.2);return{pos,look}}
  const k=ph?Math.max(1,1.05/cam.aspect):Math.max(1.1,1.45/cam.aspect);return s.end?{pos:new Vector3(-40*k,74*k,92*k),look:new Vector3(ph?0:-16,0,ph?26:8)}:{pos:new Vector3(ph?10:18,118*k,(ph?92:104)*k),look:new Vector3(0,0,ph?30:17)}})}
 const p=new Vector3(),l=new Vector3(),e=t=>t*t*t*(t*(t*6-15)+10);let shadowed=0,roll=0;
 function draw(cur,t,mx,my,calm){const i=Math.min(S.length-2,Math.floor(cur)),f=e(Math.min(1,Math.max(0,(cur-i-.14)/.72))),A=S[i],B=S[i+1],arc=Math.sin(Math.PI*f),far=A.pos.distanceTo(B.pos);
  p.lerpVectors(A.pos,B.pos,f);p.y+=arc*Math.min(26,far*.34);l.lerpVectors(A.look,B.look,Math.min(1,f*1.12));
  const dx=B.pos.clone().sub(A.pos).normalize(),v=l.clone().sub(p).normalize(),rt=new Vector3().crossVectors(v,new Vector3(0,1,0)).normalize(),dist=p.distanceTo(l);
  if(!calm){p.addScaledVector(rt,mx*dist*.09+Math.sin(t/3600)*.22);p.y+=-my*dist*.05+Math.sin(t/2700)*.14}
  cam.position.copy(p);cam.lookAt(l);roll=-rt.dot(dx)*arc*.2;if(!calm)cam.rotateZ(roll);
  const n=STOPS[i].n+(STOPS[i+1].n-STOPS[i].n)*f;bg.lerpColors(day,nite,n);sc.fog.color.copy(bg);sc.fog.near=dist+45;sc.fog.far=dist+290;hemi.intensity=1.75-n*.95;hemi.color.lerpColors(hD,hN,n);sun.intensity=2.15-n*1.6;sun.color.lerpColors(sD,sN,n);glow.color.lerpColors(gD,gN,n);if(n<.05)glow.color.set('#D7DCEA');
  const q=screens.find(k=>k.s===STOPS[f<.5?i:i+1]);if(q){pt.position.copy(q.c).addScaledVector(q.n,5);pt.intensity=n*34*(1-arc)}else pt.intensity*=.9;
  const tt=calm?.2:t/38000;train.forEach((m,k)=>{const u=(((tt-(k?.012:0)-k*.0265)%1)+1)%1,a=rail.getPointAt(u),b=rail.getTangentAt(u);m.position.set(a.x,k?.45:.6,a.z);m.rotation.y=Math.atan2(b.x,b.z)});
  cars.forEach((g,k)=>{const u=((t/46000+k/7)%1),w=k%2?1-u:u,a=road.getPointAt(w),b=road.getTangentAt(w),s=k%2?-1:1;g.position.set(a.x-b.z*.62*s,0,a.z+b.x*.62*s);g.rotation.y=Math.atan2(b.x*s,b.z*s)});
  boats.forEach((b,k)=>b.rotation.z=calm?0:Math.sin(t/1400+k)*.018);
  const h=calm?1.2:.5+1.15*(.5-.5*Math.cos(t/9000)),hx=calm?0:Math.sin(t/420)*2.2,hz=calm?0:Math.sin(t/760)*1.6;P.head.position.set(hx,1.46+h+1.35,.2+hz*.5);P.beam.position.y=P.head.position.y+.3;P.noz.position.set(hx,1.46+h+.3,.2+hz*.5);
  if(shadowed<4||(shadowed++%3===0&&W_>760)){R.shadowMap.needsUpdate=true}shadowed++;
  R.render(sc,cam);return{n,f,i,arc,roll,bg:bg.getStyle()}}
 R.shadowMap.autoUpdate=false;return{size,draw}}
