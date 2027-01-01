import {WebGLRenderer,WebGLRenderTarget,Scene,PerspectiveCamera,Color,Vector2,Vector3,Vector4,Matrix4,Plane,Mesh,Group,Shape,ExtrudeGeometry,PlaneGeometry,SphereGeometry,CylinderGeometry,BoxGeometry,MeshBasicMaterial,MeshPhysicalMaterial,MeshStandardMaterial,ShaderMaterial,PMREMGenerator,PointLight,SpotLight,DirectionalLight,PCFSoftShadowMap,ACESFilmicToneMapping,NoToneMapping,HalfFloatType,LinearSRGBColorSpace,CanvasTexture,AdditiveBlending,NormalBlending} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import SH from './c.json';
// curves in the logo's outline get many more points, corners stay sharp
function refine(o,n=6){const N=o.length,P=i=>o[(i+N)%N],turn=i=>{const a=P(i-1),b=P(i),c=P(i+1),u=[b[0]-a[0],b[1]-a[1]],w=[c[0]-b[0],c[1]-b[1]];return Math.abs(Math.atan2(u[0]*w[1]-u[1]*w[0],u[0]*w[0]+u[1]*w[1]))},soft=o.map((_,i)=>turn(i)<.3),out=[];
 for(let i=0;i<N;i++){const b=P(i),c=P(i+1);out.push(b);const sb=soft[i],sc=soft[(i+1)%N];if(!sb&&!sc)continue;const a=sb?P(i-1):[2*b[0]-c[0],2*b[1]-c[1]],d=sc?P(i+2):[2*c[0]-b[0],2*c[1]-b[1]];
  for(let k=1;k<n;k++){const t=k/n,q=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([q(0),q(1)])}}return out}
export function stage(canvas){
 const R=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.toneMapping=ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=PCFSoftShadowMap;
 const S=new Scene(),BG=new Color('#060708');S.background=BG;
 // ---- the studio the object reflects: large soft boxes that fade at their edges
 const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),d=g.createImageData(128,128);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=Math.abs(x-63.5)/63.5,v=Math.abs(y-63.5)/63.5,s=q=>1-q*q*q*q,k=Math.max(0,s(u))*Math.max(0,s(v)),i=(y*128+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=255*k;d.data[i+3]=255}g.putImageData(d,0,0);return new CanvasTexture(c)})();
 const E=new Scene(),pan=(w,h,x,y,z,i,c='#fff')=>{const m=new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map:soft,blending:AdditiveBlending,depthWrite:false,transparent:true,color:new Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);E.add(m)};
 E.add(new Mesh(new SphereGeometry(60,24,16),new MeshBasicMaterial({color:'#07090a',side:1})));
 pan(11,34,-23,9,7,6.5,'#eef4ff');pan(34,9,-2,26,-4,7.5);pan(8,30,24,7,-10,5,'#cfe0ff');pan(24,8,8,16,22,1.9);pan(16,22,24,3,19,1.15,'#f6f6f4');pan(40,6,0,-3,26,.35,'#ffd9a8');
 const NIGHT=S.environment=new PMREMGenerator(R).fromScene(E,.012).texture;S.environmentIntensity=1;let DAY=null,day=0;
 const dayRoom=()=>{E.children[0].material.color.set('#59636a');pan(60,60,0,2,34,.55,'#eef2f4');pan(80,20,0,-22,10,.9,'#e4eaed');pan(20,44,-34,2,-8,.8,'#ffffff');return new PMREMGenerator(R).fromScene(E,.02).texture};
 // ---- printed material: rounded layers with darker grooves on the sides, fine diagonal passes on top.
 // Every line fades into a satin finish before it gets too small for the screen, so nothing shimmers
 const printed=o=>{const m=new MeshPhysicalMaterial({color:'#BCC2C5',roughness:.36,metalness:.72,clearcoat:.35,clearcoatRoughness:.3,emissive:'#000000',dithering:true,...o});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec3 vWN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(mat3(modelMatrix)*normal);');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vW;varying vec3 vWN;float gSide,gLine,gFade;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 h=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 a=fract(sin(h)*43758.5453),b=fract(sin(h+113.)*43758.5453);vec4 c=mix(a,b,f.z);vec2 d=mix(c.xz,c.yw,f.x);return mix(d.x,d.y,f.y);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
{float up=abs(normalize(vWN).y);gSide=1.-smoothstep(.55,.85,up);float q=vW.y*.31,w=fwidth(q);gFade=1.-smoothstep(.14,.36,w);float t=fract(q)*2.-1.,s=clamp(w*4.5,.3,1.),k=smoothstep(1.-s,1.,abs(t));gLine=t*(1.-k);diffuseColor.rgb*=1.-k*.34*gFade*gSide;}`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=clamp(roughnessFactor+(n3(vW*.045)-.5)*.1+(1.-gFade)*.07*gSide,.08,1.);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 upv=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float r=gLine;normal=normalize(normal+upv*r*.24*gFade*gSide);
float d=(vW.x+vW.z)*.42,dw=fwidth(d),df=(1.-smoothstep(.14,.38,dw))*(1.-gSide);vec3 dv=normalize((viewMatrix*vec4(.707,0.,.707,0.)).xyz);normal=normalize(normal+dv*sin(d*6.28318)*.07*df);}`)};return m};
 const LAMP=new Color('#ffa62e');
 // ---- the lens: amber glass, lit from inside. "flat" turns it into the plain orange that opens on to the films
 const lensM=new ShaderMaterial({toneMapped:false,uniforms:{on:{value:1},flat_:{value:0},lamp:{value:new Color('#ff9f1c')}},
  vertexShader:'varying vec3 vN,vP;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vP=p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec3 vN,vP;uniform float on,flat_;uniform vec3 lamp;
float box(vec2 p,vec2 c,vec2 h,float s){vec2 d=abs(p-c)-h;return (1.-smoothstep(-s,s,d.x))*(1.-smoothstep(-s,s,d.y));}
void main(){vec3 n=normalize(vN),v=normalize(-vP);float f=clamp(dot(n,v),0.,1.);
 vec3 core=vec3(1.,.56,.115),mid=vec3(1.,.335,.012),edge=vec3(.74,.125,.0);
 vec3 c=mix(edge,mid,smoothstep(0.,.62,f));c=mix(c,core,smoothstep(.5,1.,f)*.8);
 float low=smoothstep(.3,-1.,n.y);c=mix(c,core*1.05,low*.35*smoothstep(.05,.5,f));
 vec3 r=reflect(-v,n);float fr=.035+.6*pow(1.-f,4.);
 float hi=box(vec2(atan(r.x,r.z),r.y),vec2(-.62,.62),vec2(.34,.14),.1)*.62+box(vec2(atan(r.x,r.z),r.y),vec2(.75,.3),vec2(.05,.32),.07)*.16;
 c+=vec3(1.,.93,.82)*(hi*(.35+fr)+fr*.22*smoothstep(-.2,.9,r.y));
 c*=.05+.95*on;c=mix(c,lamp,flat_);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
 // ---- glow and floor light, dithered so the dark fades have no visible rings
 const NOISE='float ns(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
 const halo=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({toneMapped:false,transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{a:{value:1},day:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec2 u;uniform float a,day;${NOISE}void main(){float d=length(u),q=max(0.,1.-d),g=q*q*q*q*1.15;vec3 c=mix(vec3(1.,.2,.012),vec3(1.,.4,.05),q)*g*a;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(ns(gl_FragCoord.xy)-.5)/200.*step(.001,g);
 if(day>.5){float w=q*q*q*a;gl_FragColor=vec4(1.,.60,.16,clamp(w*.95+(ns(gl_FragCoord.xy)-.5)/200.*step(.001,w),0.,1.));}}`}));halo.scale.set(430,430,1);halo.renderOrder=2;S.add(halo);
 // ---- the logo as an object: five layers and a lens
 const logo=new Group(),sil=printed({});S.add(logo);
 const layers=SH.p.map(o=>{const s=new Shape(refine(o).map(([x,y])=>new Vector2(x,-y)));let g=new ExtrudeGeometry(s,{depth:63,bevelEnabled:true,bevelSize:2,bevelOffset:-1.2,bevelThickness:2,bevelSegments:5,steps:1});g.translate(0,0,-31.5);g=toCreasedNormals(g,.62);{const P=g.attributes.position,n=g.attributes.normal,q=new Vector3();for(let j=0;j<P.count;j++){const z=P.getZ(j),a=Math.abs(z);if(a>33.49)n.setXYZ(j,0,0,Math.sign(z));else if(a<31.51){q.set(n.getX(j),n.getY(j),0).normalize();n.setXYZ(j,q.x,q.y,0)}}}const m=new Mesh(g,sil);m.position.y=125;m.castShadow=m.receiveShadow=true;logo.add(m);return m});
 const lens=new Mesh(new SphereGeometry(SH.r,128,96),lensM);lens.position.set(SH.cx,125,4);logo.add(lens);
 const L1=new PointLight('#ff9a2a',0,900,2),L2=new PointLight('#ff9a2a',0,520,2);S.add(L1,L2);
 // ---- the print: a tower that turns as it grows
 const tower=new Group();S.add(tower);const N=14,h=14,gap=2.6,slab=new RoundedBoxGeometry(142,h,142,6,3.4);
 const slabs=Array.from({length:N},(_,i)=>{const m=new Mesh(slab,printed({}));m.position.y=8+h/2+i*(h+gap);m.rotation.y=.16+i*1.5/(N-1);m.castShadow=m.receiveShadow=true;tower.add(m);return m});
 const dark=new MeshPhysicalMaterial({color:'#4a545a',roughness:.32,metalness:.88,clearcoat:.25,clearcoatRoughness:.25,dithering:true}),bed=new Mesh(new RoundedBoxGeometry(270,7,230,4,3),dark);bed.position.y=3.5;bed.receiveShadow=true;tower.add(bed);
 const tipM=new MeshBasicMaterial({color:LAMP.clone(),toneMapped:false});
 const head=new Group();{const a=new Mesh(new RoundedBoxGeometry(34,30,30,5,4),dark);a.position.y=36;const b=new Mesh(new CylinderGeometry(9,3,14,48),new MeshStandardMaterial({color:'#d2ab6c',roughness:.24,metalness:.95}));b.position.y=14;const tip=new Mesh(new SphereGeometry(4.2,32,20),tipM);tip.position.y=6;head.add(a,b,tip)}tower.add(head);
 const rail=new Mesh(new RoundedBoxGeometry(330,7,7,3,1.6),dark);tower.add(rail);const posts=[-1,1].map(k=>{const p=new Mesh(new RoundedBoxGeometry(9,330,9,3,2),dark);p.position.set(k*160,165,0);tower.add(p);return p});
 // ---- a polished dark floor with a real, softening reflection
 const RT=new WebGLRenderTarget(16,16,{type:HalfFloatType,samples:0}),mc=new PerspectiveCamera(),TM=new Matrix4();
 const F=new Mesh(new PlaneGeometry(7000,7000),new ShaderMaterial({depthWrite:false,uniforms:{t:{value:RT.texture},m:{value:TM},px:{value:new Vector2()},c:{value:new Vector3()},warm:{value:0},bg:{value:BG},far:{value:900},full:{value:1},day:{value:0}},toneMapped:false,
  vertexShader:'uniform mat4 m;varying vec4 q;varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;q=m*vec4(w,1.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`uniform sampler2D t;uniform vec2 px;uniform vec3 c,bg;uniform float warm,far,full,day;varying vec4 q;varying vec3 w;${NOISE}
void main(){vec2 u=q.xy/q.w;float dist=length(w.xz-c.xz);if(dist>far){gl_FragColor=vec4(bg,1.);
 #include <colorspace_fragment>
 return;}float d=max(0.,w.z-c.z+34.),k=1.+d*.075,K=.34*exp(-d*.0115-dist*dist/160000.);vec3 s=vec3(0.);if(K*full>.004){float a=ns(gl_FragCoord.xy)*6.28318,W=0.;
 for(int i=0;i<9;i++){float r=sqrt((float(i)+.5)/9.),g=a+float(i)*2.39996;vec2 o=vec2(cos(g),sin(g))*r*k*px*vec2(1.,1.9);float e=exp(-r*r*1.6);s+=min(texture2D(t,u+o).rgb,vec3(1.4))*e;W+=e;}
 s/=W;}vec3 pool=vec3(.0105,.0125,.0142)*exp(-dist*dist/90000.)+vec3(.055,.0165,.0015)*warm*exp(-dist*dist/26000.);
 vec3 col=bg+pool+s*K;if(day>.5){float sh=exp(-dist*dist/22000.);col=bg*(1.-.20*sh)+vec3(.0);col=mix(col,s,K*full*.95);col=mix(col,vec3(1.,.42,.06),warm*.30*exp(-dist*dist/30000.));}col=mix(col,bg,smoothstep(far*.45,far,dist));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(ns(gl_FragCoord.xy+7.)-.5)/180.;}`}));F.rotation.x=-Math.PI/2;F.renderOrder=-1;S.add(F);
 // ---- lights
 const K=new SpotLight('#f1f6ff',8.2e5,0,.6,1,2);K.position.set(-420,520,300);K.target.position.set(0,90,0);K.castShadow=true;K.shadow.mapSize.set(2048,2048);K.shadow.camera.near=100;K.shadow.camera.far=1600;K.shadow.bias=-.00025;K.shadow.normalBias=.5;K.shadow.radius=4;S.add(K,K.target);
 const rim=new DirectionalLight('#dbe8ff',1.7);rim.position.set(420,260,-420);S.add(rim);const hand=new PointLight('#e8f1ff',0,900,2);S.add(hand);
 const FOV=24,cam=new PerspectiveCamera(FOV,1,2,5000),tf=Math.tan(FOV*Math.PI/360),v=new Vector3(),A=new Vector3(),B=new Vector3();let W=1,H=1,lite=false;
 const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mx=(a,b,t)=>a+(b-a)*t,eo=t=>1-Math.pow(1-t,4),cold=new Color('#000'),hot=new Color('#ff6a00'),plain=new Color('#BCC2C5'),warm=new Color('#ff7a10'),clip=new Plane(new Vector3(0,1,0),-.5);
 const BIAS=new Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 // the scene seen from under the floor, drawn small and blurred by the floor itself
 function mirror(){mc.copy(cam,false);mc.matrixAutoUpdate=mc.matrixWorldAutoUpdate=false;const M=new Matrix4().makeScale(1,-1,1);mc.matrixWorld.copy(M).multiply(cam.matrixWorld).multiply(new Matrix4().makeScale(1,-1,1));mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mc.projectionMatrix.copy(cam.projectionMatrix);mc.projectionMatrix.elements[9]*=-1;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
  TM.copy(BIAS).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);F.visible=false;const hv=halo.visible,sh=R.shadowMap.autoUpdate;halo.visible=false;R.shadowMap.autoUpdate=false;R.clippingPlanes=[clip];R.toneMapping=NoToneMapping;R.setRenderTarget(RT);R.clear();R.render(S,mc);R.setRenderTarget(null);R.toneMapping=ACESFilmicToneMapping;R.clippingPlanes=[];R.shadowMap.autoUpdate=sh;halo.visible=hv;F.visible=true}
 return{
  // the light version: pale floor and backdrop, a bright room to reflect, and darker metal so the logo still stands out
  day(on){day=on?1:0;if(on&&!DAY)DAY=dayRoom();S.environment=on?DAY:NIGHT;BG.set(on?'#E9EDEF':'#060708');sil.color.set(on?'#4c565d':'#BCC2C5');plain.set(on?'#6a757c':'#BCC2C5');dark.color.set(on?'#343d43':'#4a545a');F.material.uniforms.day.value=halo.material.uniforms.day.value=day;halo.material.blending=on?NormalBlending:AdditiveBlending;halo.material.needsUpdate=true;K.color.set('#f1f6ff')},
  // slow machines: leave out the reflection first, so the logo itself stays sharp
  lite(){lite=true;F.material.uniforms.full.value=0},
  // dpr: how fine the screen is. q: 1 normally, a little lower on slow machines. Ordinary screens are drawn larger and scaled down, which smooths every edge
  size(w,h_,dpr,q=1){W=w;H=h_;const fine=dpr>=1.5,want=fine?Math.min(dpr,w<600?2.5:2):Math.max(1.25,dpr*1.15),fit=Math.sqrt((fine?5.7e6:4.4e6)/(w*h_)),r=Math.max(Math.min(dpr,1),Math.min(want,fit)*q);R.setPixelRatio(r);R.setSize(w,h_,false);cam.aspect=w/h_;const k=Math.min(1,720/Math.max(w,h_));RT.setSize(Math.round(w*k),Math.round(h_*k));F.material.uniforms.px.value.set(1/w,1/h_);return r},
  // slot: where the object sits on the page {x,y,h}. intro 0..1. fly 0..1 through the lens. grow 0..1 for the print
  draw(o){const isC=o.mode==='c';logo.visible=isC;tower.visible=!isC;const sl=o.slot,f=cl(o.fly||0),e=f*f*(3-2*f),sway=Math.sin(o.t*.00035)*.07;
   const tall=isC?262:300,cy=isC?125:142,D=tall/(sl.h/H)/(2*tf);let ret=null;
   if(isC){logo.rotation.y=mx(.42+o.px*.34+sway,0,cl(e*1.6));
    layers.forEach((m,i)=>{const k=eo(cl(o.intro*1.75-i*.16)),s=i%2?1:-1;m.position.x=s*(1-k)*620+Math.sin(o.t*.0006+i*1.3)*2.2*(1-e)+s*e*cl(e*1.5-.35)*170;m.rotation.y=(1-k)*s*.9});
    const on=cl(o.intro*2.6-1.55),fl=on<1&&on>0?(Math.sin(on*40)>-.3?1:.25)*on:on;lensM.uniforms.on.value=fl;lensM.uniforms.flat_.value=cl(e*2.6-.15);halo.material.uniforms.a.value=fl*(1-cl(e*2));halo.scale.setScalar(430);
    logo.updateMatrixWorld();lens.getWorldPosition(v);halo.position.copy(v).add(A.set(0,0,-44));L1.position.copy(v).add(A.set(0,0,20));L1.intensity=8.2e4*fl;L2.position.copy(v).add(A.set(60,0,80));L2.intensity=1.6e4*fl;F.material.uniforms.c.value.set(v.x*.5,0,0);F.material.uniforms.warm.value=fl*(1-e);
    A.set(-40,mx(cy+38,125,e),D);const d=mx(D,SH.r*1.06,1-Math.pow(1-e,2.1));B.set(v.x,v.y,v.z+d);cam.position.lerpVectors(A,B,cl(e*1.8));cam.position.z=v.z+d;
    cam.lookAt(mx(0,v.x,cl(e*1.8)),mx(cy,v.y,cl(e*1.8)),0)}
   else{const g=cl(o.grow)*N,top=Math.min(N-1,Math.floor(g)),fr=g-top;tower.rotation.y=-.5+o.grow*.5+o.px*.25+sway;
    slabs.forEach((m,i)=>{const k=cl(g-i);m.visible=k>.02;m.scale.y=Math.max(.02,k);m.position.y=8+i*(h+gap)+h*k/2;const ht=o.grow>=1&&i===N-1?1:cl(1-(g-i-1)/1.6);m.material.color.lerpColors(plain,warm,cl(ht*3));m.material.metalness=.72*(1-cl(ht*3));m.material.emissive.lerpColors(cold,hot,ht);m.material.emissiveIntensity=1.35*ht});
    const y=8+top*(h+gap)+h*cl(fr)+2,a=o.grow*N*6.283*1.5,sq=q=>{q=((q/6.2832)%1+1)%1*4;const s=q%1*2-1;return q<1?[s,-1]:q<2?[1,s]:q<3?[-s,1]:[-1,-s]},[hx,hz]=sq(a),ry=slabs[top].rotation.y,done=cl((o.grow-.97)/.03);
    head.position.set((hx*Math.cos(ry)+hz*Math.sin(ry))*60*(1-done),y+done*46,(-hx*Math.sin(ry)+hz*Math.cos(ry))*60*(1-done));rail.position.set(0,y+36+done*46,head.position.z-20);posts.forEach(p=>p.position.z=-6);rail.position.z=mx(head.position.z,0,.5);
    tower.updateMatrixWorld();v.set(0,y,0);halo.position.set(0,y,-70);halo.scale.setScalar(430);halo.material.uniforms.a.value=.6;L1.position.set(0,y+44,70);L1.intensity=2.6e4;L2.position.set(0,y-10,150);L2.intensity=8e3;F.material.uniforms.c.value.set(0,0,0);F.material.uniforms.warm.value=.12;cam.position.set(-60,cy+110,D);cam.lookAt(0,cy-6,0)}
   F.material.uniforms.far.value=D*.9+300;hand.position.set(o.px*620,150-o.py*320,330);hand.intensity=isC?3.6e4*(1-e):3e4;
   const c=1-(isC?cl(e*1.5):0),ox=(W/2-sl.x)*c,oy=(H/2-sl.y)*c;cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();F.visible=!o.phone&&e<.9;if(F.visible&&!lite)mirror();R.render(S,cam);
   if(isC){lens.getWorldPosition(v);const d=v.distanceTo(cam.position),p=v.clone().project(cam);ret={x:(p.x+1)/2*W,y:(1-p.y)/2*H,r:SH.r/Math.sqrt(Math.max(1,d*d-SH.r*SH.r))*H/2/tf}}
   return ret}}}
