import {WebGLRenderer,Scene,PerspectiveCamera,Color,Vector2,Vector3,Mesh,Group,Shape,ExtrudeGeometry,PlaneGeometry,SphereGeometry,CylinderGeometry,BoxGeometry,MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,PMREMGenerator,PointLight,SpotLight,DirectionalLight,Fog,PCFSoftShadowMap,ACESFilmicToneMapping,Sprite,SpriteMaterial,CanvasTexture,AdditiveBlending} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import SH from './c.json';
export function stage(canvas){
 const R=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.toneMapping=ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=PCFSoftShadowMap;
 const S=new Scene();S.background=new Color('#060708');S.fog=new Fog('#060708',900,1900);
 const E=new Scene(),pan=(w,h,x,y,z,i,c='#fff')=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color:new Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
 E.add(new Mesh(new SphereGeometry(60,16,8),new MeshBasicMaterial({color:'#050607',side:1})));pan(4,30,-22,8,4,9);pan(26,3,0,24,-6,11);pan(3,24,22,6,-12,5,'#cfe0ff');pan(14,2,6,20,16,2);
 S.environment=new PMREMGenerator(R).fromScene(E,.02).texture;S.environmentIntensity=.9;
 const printed=(o)=>{const m=new MeshPhysicalMaterial({color:'#A9B1B6',roughness:.42,metalness:.55,emissive:'#000000',...o});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying float vY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).y;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vY;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nfloat q=vY*.55;float fd=1.-smoothstep(.3,.8,fwidth(q));normal=normalize(normal+vec3(0.,sin(q*6.28318)*.16*fd,0.));')};return m};
 const LAMP=new Color('#ffa62e'),lampM=()=>new MeshBasicMaterial({color:LAMP.clone(),toneMapped:false});
 // ---- the logo as an object: five layers and a lens
 const logo=new Group(),sil=printed({});S.add(logo);
 const layers=SH.p.map(o=>{const s=new Shape(o.map(([x,y])=>new Vector2(x,-y))),g=new ExtrudeGeometry(s,{depth:64,bevelEnabled:true,bevelSize:1.6,bevelThickness:1.6,bevelSegments:3});g.translate(0,0,-32);const m=new Mesh(g,sil);m.position.y=125;m.castShadow=m.receiveShadow=true;logo.add(m);return m});
 const lens=new Mesh(new SphereGeometry(SH.r,64,48),lampM());lens.position.set(SH.cx,125,4);logo.add(lens);
 const gc=document.createElement('canvas');gc.width=gc.height=256;{const g=gc.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(255,150,40,1)');r.addColorStop(.35,'rgba(255,130,20,.35)');r.addColorStop(1,'rgba(255,110,0,0)');g.fillStyle=r;g.fillRect(0,0,256,256)}
 const halo=new Sprite(new SpriteMaterial({map:new CanvasTexture(gc),blending:AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}));halo.scale.set(246,246,1);S.add(halo);
 const L1=new PointLight('#ff9a2a',0,900,2),L2=new PointLight('#ff9a2a',0,520,2);S.add(L1,L2);
 // ---- the print: a tower that turns as it grows
 const tower=new Group();S.add(tower);const N=14,h=14,gap=2.6,slab=new RoundedBoxGeometry(142,h,142,4,3);
 const slabs=Array.from({length:N},(_,i)=>{const m=new Mesh(slab,printed({}));m.position.y=8+h/2+i*(h+gap);m.rotation.y=.16+i*1.5/(N-1);m.castShadow=m.receiveShadow=true;tower.add(m);return m});
 const dark=new MeshStandardMaterial({color:'#3a4349',roughness:.35,metalness:.8}),bed=new Mesh(new RoundedBoxGeometry(270,7,230,3,3),dark);bed.position.y=3.5;bed.receiveShadow=true;tower.add(bed);
 const head=new Group();{const a=new Mesh(new RoundedBoxGeometry(34,30,30,4,3),dark);a.position.y=36;const b=new Mesh(new CylinderGeometry(9,3,14,24),new MeshStandardMaterial({color:'#c9a46a',roughness:.3,metalness:.9}));b.position.y=14;const tip=new Mesh(new SphereGeometry(4.2,20,14),lampM());tip.position.y=6;head.add(a,b,tip)}tower.add(head);
 const rail=new Mesh(new BoxGeometry(330,7,7),dark);tower.add(rail);const posts=[-1,1].map(k=>{const p=new Mesh(new BoxGeometry(9,330,9),dark);p.position.set(k*160,165,0);tower.add(p);return p});
 // ---- floor and lights
 const F=new Mesh(new PlaneGeometry(7000,7000),new MeshPhysicalMaterial({color:'#0c0e10',roughness:.36,metalness:.4,envMapIntensity:.12}));F.rotation.x=-Math.PI/2;F.receiveShadow=true;S.add(F);
 const K=new SpotLight('#eef4ff',9.5e5,0,.6,.9,2);K.position.set(-420,520,240);K.target.position.set(0,90,0);K.castShadow=true;K.shadow.mapSize.set(1024,1024);K.shadow.camera.near=100;K.shadow.camera.far=1600;K.shadow.bias=-.0004;K.shadow.normalBias=.6;K.shadow.radius=5;S.add(K,K.target);
 const rim=new DirectionalLight('#dbe8ff',2.2);rim.position.set(420,260,-420);S.add(rim);const hand=new PointLight('#e8f1ff',0,900,2);S.add(hand);
 const FOV=24,cam=new PerspectiveCamera(FOV,1,2,5000),tf=Math.tan(FOV*Math.PI/360),v=new Vector3(),A=new Vector3(),B=new Vector3();let W=1,H=1;
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mx=(a,b,t)=>a+(b-a)*t,eo=t=>1-Math.pow(1-t,4),cold=new Color('#000'),hot=new Color('#ff6a00'),plain=new Color('#A9B1B6'),warm=new Color('#ff7a10');
 return{size(w,h_,dpr,q=1){W=w;H=h_;R.setPixelRatio(Math.min(dpr,w<800?1.5:1.6)*q);R.setSize(w,h_,false);cam.aspect=w/h_},
  // slot: where the object sits on the page {x,y,h}. intro 0..1. fly 0..1 through the lens. grow 0..1 for the print
  draw(o){const isC=o.mode==='c';logo.visible=isC;tower.visible=!isC;const sl=o.slot,f=cl(o.fly||0),e=f*f*(3-2*f),sway=Math.sin(o.t*.00035)*.07;
   const tall=isC?262:300,cy=isC?125:142,D=tall/(sl.h/H)/(2*tf);let ret=null;S.fog.near=D+220;S.fog.far=D+1250;F.visible=!o.phone;K.castShadow=!o.phone||!isC;
   if(isC){logo.rotation.y=mx(.42+o.px*.34+sway,0,cl(e*1.6));
    layers.forEach((m,i)=>{const k=eo(cl(o.intro*1.75-i*.16)),s=i%2?1:-1;m.position.x=s*(1-k)*620+Math.sin(o.t*.0006+i*1.3)*2.2*(1-e)+s*e*cl(e*1.5-.35)*170;m.rotation.y=(1-k)*s*.9});
    const on=cl(o.intro*2.6-1.55),fl=on<1&&on>0?(Math.sin(on*40)>-.3?1:.25)*on:on;lens.material.color.copy(LAMP).multiplyScalar(.05+.95*fl);halo.material.opacity=.9*fl*(1-cl(e*2));
    logo.updateMatrixWorld();lens.getWorldPosition(v);halo.position.copy(v).add(A.set(0,0,-44));L1.position.copy(v).add(A.set(0,0,20));L1.intensity=9e4*fl;L2.position.copy(v).add(A.set(60,0,80));L2.intensity=2.2e4*fl;
    A.set(-40,mx(cy+38,125,e),D);const d=mx(D,SH.r*1.06,1-Math.pow(1-e,2.1));B.set(v.x,v.y,v.z+d);cam.position.lerpVectors(A,B,cl(e*1.8));cam.position.z=v.z+d;
    cam.lookAt(mx(0,v.x,cl(e*1.8)),mx(cy,v.y,cl(e*1.8)),0)}
   else{const g=cl(o.grow)*N,top=Math.min(N-1,Math.floor(g)),fr=g-top;tower.rotation.y=-.5+o.grow*.5+o.px*.25+sway;
    slabs.forEach((m,i)=>{const k=cl(g-i);m.visible=k>.02;m.scale.y=Math.max(.02,k);m.position.y=8+i*(h+gap)+h*k/2;const heat=cl(1-(g-i-1)/1.6)*(o.grow>=1&&i===N-1?1:1);const ht=o.grow>=1&&i===N-1?1:heat;m.material.color.lerpColors(plain,warm,ht);m.material.metalness=.55*(1-ht);m.material.emissive.lerpColors(cold,hot,ht);m.material.emissiveIntensity=1.5*ht});
    const y=8+top*(h+gap)+h*cl(fr)+2,a=o.grow*N*6.283*1.5,sq=q=>{q=((q/6.2832)%1+1)%1*4;const s=q%1*2-1;return q<1?[s,-1]:q<2?[1,s]:q<3?[-s,1]:[-1,-s]},[hx,hz]=sq(a),ry=slabs[top].rotation.y,done=cl((o.grow-.97)/.03);
    head.position.set((hx*Math.cos(ry)+hz*Math.sin(ry))*60*(1-done),y+done*46,(-hx*Math.sin(ry)+hz*Math.cos(ry))*60*(1-done));rail.position.set(0,y+36+done*46,head.position.z-20);posts.forEach(p=>p.position.z=-6);rail.position.z=mx(head.position.z,0,.5);
    tower.updateMatrixWorld();v.set(0,y,0);halo.position.set(0,y,-70);halo.material.opacity=.5;L1.position.set(0,y+44,70);L1.intensity=3.2e4;L2.position.set(0,y-10,150);L2.intensity=1e4;cam.position.set(-60,cy+110,D);cam.lookAt(0,cy-6,0)}
   hand.position.set(o.px*620,150-o.py*320,330);hand.intensity=isC?5e4*(1-e):4e4;
   const c=1-(isC?cl(e*1.5):0),ox=(W/2-sl.x)*c,oy=(H/2-sl.y)*c;cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();R.render(S,cam);
   if(isC){lens.getWorldPosition(v);const d=v.distanceTo(cam.position),p=v.clone().project(cam);ret={x:(p.x+1)/2*W,y:(1-p.y)/2*H,r:SH.r/Math.sqrt(Math.max(1,d*d-SH.r*SH.r))*H/2/tf}}
   return ret}}}
