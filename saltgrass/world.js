// ---------- Helpers ----------
const T=THREE,TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},R=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const hsh=(x,z,i=0)=>{let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(i|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);h=Math.imul(h^(h>>>16),2246822519);return((h^(h>>>13))>>>0)/4294967296};
const vn=(x,z,s=0)=>{const a=Math.floor(x),b=Math.floor(z);let u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hsh(a,b,s),hsh(a+1,b,s),u),lerp(hsh(a,b+1,s),hsh(a+1,b+1,s),u),v)};
const fbm=(x,z,s=0)=>vn(x,z,s)*.55+vn(x*2.1,z*2.1,s+1)*.3+vn(x*4.3,z*4.3,s+2)*.15;
const touch=matchMedia('(pointer:coarse)').matches;
// ---------- Renderer ----------
const cv=document.getElementById('cv');let no3d=false;
const ren=(()=>{if(window.PIXEL)return{shadowMap:{},info:{render:{}},setPixelRatio(){},setSize(){},render(){typeof drawPixel==='function'&&drawPixel()}};try{return new T.WebGLRenderer({canvas:cv,antialias:!touch,powerPreference:'high-performance'})}catch(e){no3d=true;return{shadowMap:{},info:{render:{}},setPixelRatio(){},setSize(){},render(){}}}})();// without WebGL the island still runs, only undrawn
ren.setPixelRatio(Math.min(devicePixelRatio||1,touch?1.6:2));
const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.06,1400);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new T.FogExp2('#a9d0dc',.0022);
const hemi=new T.HemisphereLight('#cfe6f2','#8a7d5a',1.6),sun=new T.DirectionalLight('#fff1d6',2.6);scene.add(hemi,sun,sun.target);
ren.shadowMap.enabled=!touch;ren.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=!touch;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:260});sun.shadow.bias=-.0008;sun.shadow.normalBias=.06;
const lamps=[0,1,2,3].map(()=>{const l=new T.PointLight('#ffb15a',0,16,1.6);scene.add(l);return l});
const ML=new T.MeshLambertMaterial({vertexColors:true}),MB=new T.MeshBasicMaterial({vertexColors:true});
// ---------- Geometry from part lists ----------
const _c=new T.Color(),_m=new T.Matrix4(),_q=new T.Quaternion(),_e=new T.Euler(),_v=new T.Vector3(),_s=new T.Vector3();
const prim={b:(a,b,c)=>new T.BoxGeometry(a,b,c),c:(a,b,c)=>new T.CylinderGeometry(a,b,c,a>1?20:8),s:(a)=>new T.SphereGeometry(a,8,6),k:(a,b,c)=>new T.ConeGeometry(a,b,c||8),i:(a)=>new T.IcosahedronGeometry(a,0)};
function geo(parts,shade){const P=[],N=[],C=[];for(const p of parts){const[t,a,b,c,col,x=0,y=0,z=0,rx=0,ry=0,rz=0]=p;let g=prim[t](a,b,c);if(g.index)g=g.toNonIndexed();
 if(t==='s')g.scale(1,b||1,c||1);_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(1,1,1));g.applyMatrix4(_m);if(t==='i'||t==='k')g.computeVertexNormals();
 const q=g.attributes.position.array,n=g.attributes.normal.array;_c.set(col);for(let i=0;i<q.length;i+=3){P.push(q[i],q[i+1],q[i+2]);N.push(n[i],n[i+1],n[i+2]);const k=shade?(.72+.2*n[i+1]+.08*n[i]):1;C.push(_c.r*k,_c.g*k,_c.b*k)}g.dispose()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const gc={};const cgeo=(k,f)=>gc[k]||(gc[k]=geo(f()));
const mesh=(g,m=ML)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o};
const SHAPE={blade:c=>[['k',.006,.28,3,c,0,.1,0,.2,0,0]],grain:c=>[['i',.006,1,1,c]],heap:c=>[['i',.09,1,1,c],['i',.06,1,1,c,.06,-.02,.03]],stick:c=>[['c',.018,.024,.7,c,0,0,0,0,0,1.4]],leaf:c=>[['b',.12,.01,.3,c,0,0,0,.2,0,0]],log:c=>[['c',.1,.11,2.4,c,0,0,0,1.571,0,0],['c',.085,.085,2.42,'#c79f68',0,0,0,1.571,0,0]],plank:c=>[['b',.24,.05,2.4,c]],rock:c=>[['i',.12,1,1,c]],shell:c=>[['k',.07,.1,6,c,0,0,0,1.2,0,0]],ball:c=>[['s',.09,1,1,c]],coil:c=>[['c',.09,.09,.05,c],['c',.05,.05,.06,'#6b5a35']],bowl:c=>[['c',.14,.08,.1,c]],shroom:c=>[['c',.02,.025,.1,'#efe6d0',0,-.03,0],['s',.06,.6,1,c,0,.03,0]],flower:c=>[['c',.005,.005,.24,'#4c8a3a',0,-.06,0],...[0,1,2,3,4].map(i=>['s',.03,.4,1,c,Math.cos(i*1.257)*.035,.07,Math.sin(i*1.257)*.035]),['s',.018,1,1,'#f7d94c',0,.08,0]],fish:c=>[['s',.08,1.1,2.4,c],['k',.08,.12,3,c,0,0,.22,-1.571,0,0]],jar:c=>[['c',.08,.09,.16,c],['c',.06,.06,.04,'#d9c79a',0,.1,0]],cup:c=>[['c',.05,.04,.1,'#f3efe6'],['c',.044,.044,.02,c,0,.046,0]],bottle:c=>[['c',.04,.045,.17,c],['c',.015,.025,.07,c,0,.11,0]],sheet:c=>[['b',.16,.012,.22,c]],knife:c=>[['b',.025,.03,.13,'#7a5633',0,0,.08],['b',.012,.05,.18,c,0,0,-.08]],axe:c=>[['c',.018,.02,.62,'#7a5633'],['b',.03,.14,.2,c,0,.24,-.08]],pick:c=>[['c',.018,.02,.62,'#7a5633'],['b',.04,.05,.5,c,0,.28,0]],shovel:c=>[['c',.018,.018,.7,'#7a5633'],['b',.16,.22,.02,c,0,.42,0]],hammer:c=>[['c',.018,.02,.42,'#7a5633'],['b',.08,.08,.2,c,0,.2,0]],spear:c=>[['c',.012,.018,1.7,c],['k',.03,.14,4,'#4a4f55',0,.9,0]],torch:c=>[['c',.025,.02,.5,c],['c',.045,.03,.12,'#c9a765',0,.28,0]],bag:c=>[['b',.28,.34,.16,c],['b',.2,.14,.05,c,0,-.05,.1]],box:c=>[['b',.24,.16,.2,c]],cone:c=>[['k',.04,.14,8,'#d79a4a',0,-.05,0,3.14,0,0],['s',.05,1,1,c,0,.04,0]],guitar:c=>[['s',.15,1.1,.35,c,0,-.2,0],['s',.11,1,.4,c,0,0,0],['b',.04,.5,.03,'#3a2a1c',0,.3,0]],board:c=>[['b',.5,.06,1.9,c],['b',.06,.065,1.9,'#1d7f86']],figure:c=>[['c',.05,.08,.18,c],['s',.06,1,1,c,0,.14,0]]};
const itemGeo=id=>gc['it_'+id]||(gc['it_'+id]=I[id].parts?geo(I[id].parts):geo((SHAPE[I[id].sh]||SHAPE.box)(I[id].c)).scale(...Array(3).fill(I[id].big?I[id].big/.09:1)));
// ---------- Terrain ----------
const POND={x:26,z:34,r:11,y:4.6};
const LAND={n:252,cell:1.25,half:157.5};LAND.H=new Float32Array((LAND.n+1)**2);LAND.B=new Float32Array((LAND.n+1)**2);LAND.D=new Uint8Array((LAND.n+1)**2);// D: 0 natural 1 dug 2 burnt 3 paved
const ang=(x,z)=>{const a=Math.atan2(z,x);return 92+26*fbm(Math.cos(a)*1.4+7,Math.sin(a)*1.4+3,5)};
function genH(x,z){const r=Math.hypot(x,z),t=1-r/ang(x,z);let h=t<0?Math.max(-9,t*20):t*7+sst(.12,.4,t)*4*fbm(x*.03+9,z*.03+4,9);
 const g=Math.exp(-((x+38)**2+(z+40)**2)/900);h+=g*24*sst(0,.12,t)+g*5*fbm(x*.11,z*.11,20)*sst(0,.15,t);
 const p=Math.hypot(x-POND.x,z-POND.z);if(p<POND.r)h=POND.y-2.1*(1-(p/POND.r)**2)-.05;else if(p<POND.r+11)h=lerp(POND.y+.25,Math.max(h,POND.y+.4),sst(POND.r,POND.r+11,p));return h}
const vi=(i,j)=>j*(LAND.n+1)+i;
function groundH(x,z){const u=(x+LAND.half)/LAND.cell,v=(z+LAND.half)/LAND.cell;if(u<0||v<0||u>=LAND.n||v>=LAND.n)return-9;const i=u|0,j=v|0,a=u-i,b=v-j,H=LAND.H,h00=H[vi(i,j)],h11=H[vi(i+1,j+1)];
 return a+b<1?h00+(H[vi(i+1,j)]-h00)*a+(H[vi(i,j+1)]-h00)*b:h11+(H[vi(i,j+1)]-h11)*(1-a)+(H[vi(i+1,j)]-h11)*(1-b)}
const slope=(x,z)=>Math.hypot(groundH(x+.8,z)-groundH(x-.8,z),groundH(x,z+.8)-groundH(x,z-.8))/1.6;
const mark=(x,z)=>{const i=Math.round((x+LAND.half)/LAND.cell),j=Math.round((z+LAND.half)/LAND.cell);return i<0||j<0||i>LAND.n||j>LAND.n?0:LAND.D[vi(i,j)]};
function gtype(x,z){const h=groundH(x,z),m=mark(x,z);if(m===3)return'paved';if(m===2)return'ash';if(h<1.15+fbm(x*.15,z*.15,40)*.8)return'sand';if(m===1)return'dirt';if(slope(x,z)>1.05)return'rock';if(h>21)return'rock';return'grass'}
const CT={sand:['#e6d3a3','#d8c08c'],grass:['#5d8f3c','#7ba648'],rock:['#8b857a','#a39c8e'],dirt:['#7a5637','#6a4a2f'],ash:['#2d2a27','#3b3631'],paved:['#a8a294','#9c9688']};for(const k in CT)CT[k]=CT[k].map(c=>new T.Color(c));
function tint(i,j){const x=i*LAND.cell-LAND.half,z=j*LAND.cell-LAND.half,t=gtype(x,z),k=fbm(x*.09,z*.09,60),a=CT[t];_c.copy(a[0]).lerp(a[1],k);if(LAND.H[vi(i,j)]<.35)_c.multiplyScalar(.72);const C=LAND.col;const q=vi(i,j)*3;C[q]=_c.r;C[q+1]=_c.g;C[q+2]=_c.b}
function normal(i,j){const H=LAND.H,n=LAND.n,x=H[vi(Math.max(0,i-1),j)]-H[vi(Math.min(n,i+1),j)],z=H[vi(i,Math.max(0,j-1))]-H[vi(i,Math.min(n,j+1))],y=2*LAND.cell,l=Math.hypot(x,y,z),q=vi(i,j)*3;LAND.nor[q]=x/l;LAND.nor[q+1]=y/l;LAND.nor[q+2]=z/l}
function buildLand(){const n=LAND.n,N=(n+1)**2,pos=LAND.pos=new Float32Array(N*3),uv=new Float32Array(N*2);LAND.nor=new Float32Array(N*3);LAND.col=new Float32Array(N*3);
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const q=vi(i,j),x=i*LAND.cell-LAND.half,z=j*LAND.cell-LAND.half;LAND.B[q]=LAND.H[q]=genH(x,z);pos.set([x,LAND.H[q],z],q*3);uv.set([x/3,z/3],q*2)}
 const ix=new Uint32Array(n*n*6);let k=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=vi(i,j),b=vi(i+1,j),c=vi(i,j+1),d=vi(i+1,j+1);ix.set([a,c,b,b,c,d],k);k+=6}
 const g=LAND.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(LAND.nor,3));g.setAttribute('color',new T.BufferAttribute(LAND.col,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ix,1));
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<16384;i++){const v=205+Math.random()*50;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 const m=mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:t}));m.castShadow=false;m.frustumCulled=false;scene.add(m);refreshLand(0,0,n,n)}
function refreshLand(a,b,c,d){const n=LAND.n;a=clamp(a-1,0,n);b=clamp(b-1,0,n);c=clamp(c+1,0,n);d=clamp(d+1,0,n);for(let j=b;j<=d;j++)for(let i=a;i<=c;i++){LAND.pos[vi(i,j)*3+1]=LAND.H[vi(i,j)];normal(i,j);tint(i,j)}for(const k of['position','normal','color'])LAND.g.attributes[k].needsUpdate=true;grassDirty=true}
function eachV(x,z,r,f){const i0=Math.max(0,Math.ceil((x-r+LAND.half)/LAND.cell)),i1=Math.min(LAND.n,Math.floor((x+r+LAND.half)/LAND.cell)),j0=Math.max(0,Math.ceil((z-r+LAND.half)/LAND.cell)),j1=Math.min(LAND.n,Math.floor((z+r+LAND.half)/LAND.cell));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)f(vi(i,j),i*LAND.cell-LAND.half,j*LAND.cell-LAND.half);refreshLand(i0,j0,i1,j1)}
const dig=(x,z,amt,r=1.5)=>eachV(x,z,r,(q,a,b)=>{const k=1-Math.hypot(a-x,b-z)/(r+.3);if(k>0){LAND.H[q]=clamp(LAND.H[q]+amt*k*1.6,-8,45);if(LAND.D[q]!==3)LAND.D[q]=1}});
const paint=(x,z,r,m)=>eachV(x,z,r,(q,a,b)=>{if(Math.hypot(a-x,b-z)<=r&&LAND.D[q]!==3)LAND.D[q]=m});
const flatten=(x,z,w,h,m=3)=>eachV(x,z,w/2+3.5,(q,a,b)=>{const o=Math.max(Math.abs(a-x),Math.abs(b-z))-w/2;if(LAND.D[q]===3&&o>.7)return;const k=1-sst(.8,3.5,o);LAND.H[q]=lerp(LAND.H[q],h,k);if(o<.9)LAND.D[q]=m});
// ---------- Sea, pond, sky ----------
const U={t:{value:0},sun:{value:new T.Vector3(0,1,0)},day:{value:1},fogC:{value:new T.Color()},fogD:{value:.0022},top:{value:new T.Color()},hor:{value:new T.Color()},cloud:{value:.3},wind:{value:1},pp:{value:new T.Vector3()},wave:{value:.12}};
const WV='varying vec3 w;uniform float t,wave;void main(){vec4 p=modelMatrix*vec4(position,1.);float d=distance(p.xz,cameraPosition.xz);p.y+=(sin(p.x*.22+t*1.1)+sin(p.z*.31-t*.9)+.6*sin((p.x+p.z)*.13+t*.6))*wave*smoothstep(600.,60.,d);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}';
const WF=`varying vec3 w;uniform float t,day,fogD;uniform vec3 sun,fogC,top,hor;uniform vec3 deep,shal;uniform float al;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 V=normalize(cameraPosition-w);float d=distance(cameraPosition,w);float k=1./(1.+d*.03);vec2 p=w.xz*.55;float e=.25;float a=n(p+t*.35)+n(p*2.3-t*.5)*.5,b=n(p+vec2(e,0)+t*.35)+n((p+vec2(e,0))*2.3-t*.5)*.5,c=n(p+vec2(0,e)+t*.35)+n((p+vec2(0,e))*2.3-t*.5)*.5;
vec3 N=normalize(vec3((a-b)*k*1.3,1.,(a-c)*k*1.3));float f=pow(1.-max(dot(V,N),0.),4.);vec3 col=mix(mix(shal,deep,smoothstep(8.,120.,d)),mix(hor,top,.35),clamp(f*.75,0.,1.))*1.;col*=mix(.16,1.,day);
float s=pow(max(dot(reflect(-V,N),sun),0.),180.);col+=vec3(1.,.9,.7)*s*1.6*day;col=mix(col,fogC,1.-exp(-fogD*fogD*d*d));gl_FragColor=vec4(col,mix(al,1.,smoothstep(20.,130.,d)));
#include <colorspace_fragment>
}`;
const wmat=(deep,shal,al)=>new T.ShaderMaterial({vertexShader:WV,fragmentShader:WF,transparent:true,uniforms:{...U,deep:{value:new T.Color(deep)},shal:{value:new T.Color(shal)},al:{value:al}},side:T.DoubleSide});
const sea=new T.Mesh(new T.PlaneGeometry(2600,2600,130,130).rotateX(-Math.PI/2),wmat('#0f5f7d','#35b0ae',.72));sea.frustumCulled=false;scene.add(sea);
const pond=new T.Mesh(new T.CircleGeometry(POND.r+.6,32).rotateX(-Math.PI/2),(()=>{const m=wmat('#2f7a72','#4fa58f',.66);m.uniforms={...m.uniforms,wave:{value:.008}};return m})());pond.position.set(POND.x,POND.y,POND.z);scene.add(pond);
const sky=new T.Mesh(new T.SphereGeometry(1200,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:`varying vec3 d;uniform vec3 sun,top,hor;uniform float t,day,cloud;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 c=mix(hor,top,pow(y,.5));float s=dot(D,sun);c+=vec3(1.,.75,.45)*(pow(max(s,0.),700.)*4.+pow(max(s,0.),12.)*.18)*smoothstep(-.12,.05,sun.y);
float m=dot(D,-sun);c+=vec3(.8,.85,.95)*smoothstep(.9992,.9995,m)*(1.-day);vec2 q=floor(D.xz/(abs(D.y)+.4)*170.);c+=vec3(step(.9965,h(q)))*(1.-day)*(1.-cloud)*smoothstep(0.,.2,D.y)*(.6+.4*sin(t*2.+h(q)*50.));
if(D.y>0.02){vec2 p=D.xz/(D.y+.12)*1.5+t*.006;float k=n(p)*.55+n(p*2.2)*.28+n(p*4.7)*.17;float a=smoothstep(.72-cloud*.5,.95-cloud*.35,k)*smoothstep(.02,.2,D.y);c=mix(c,mix(vec3(.06,.07,.1),mix(vec3(1.),vec3(.42,.46,.5),cloud*cloud),day)*(.35+.65*max(day,.2)),a*.85);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
// ---------- Grass: every blade near you is one real, separately stored blade ----------
const BPC=46,NEAR=touch?8:9.5,FAR=touch?34:46;let grassDirty=true,plucked=new Map(),gx=1e9,gz=1e9,fx0=1e9,fz0=1e9;
const SPEC=['ryegrass','sea fescue','bent grass','saltgrass','sweet vernal'],bk=(x,z)=>x+','+z;
const GV=`attribute vec4 a;attribute vec4 b;varying vec3 vc;varying float vd;uniform float t,wind;uniform vec3 pp;void main(){float y=position.y;float H=a.w;vec3 p=vec3(position.x*b.w,0.,position.z*b.w);float cs=cos(b.x),sn=sin(b.x);p.xz=mat2(cs,sn,-sn,cs)*p.xz;float bend=b.y*y*y;p.x+=cos(b.x+1.57)*bend*H;p.z+=sin(b.x+1.57)*bend*H;p.y=y*H*(1.-.25*b.y*y);
float g=sin(t*2.+a.x*.6+a.z*.4)+.5*sin(t*5.1+a.x*2.);p.xz+=vec2(.09,.05)*g*wind*y*y*H;vec3 w=a.xyz+p;vec2 q=w.xz-pp.xz;float r=length(q);p.xz+=normalize(q+.001)*max(0.,.55-r)*.6*y;p.y*=1.-max(0.,.5-r)*.9;w=a.xyz+p;vc=mix(vec3(.05,.13,.025),mix(vec3(.16,.34,.06),vec3(.42,.5,.13),b.z),y);if(b.z>1.5)vc=mix(vec3(.1,.25,.05),b.z>3.5?vec3(.9,.7,.1):b.z>2.5?vec3(.85,.85,.95):vec3(.85,.2,.42),smoothstep(.72,.8,y));vec4 mv=viewMatrix*vec4(w,1.);vd=-mv.z;gl_Position=projectionMatrix*mv;}`;
const GF=`varying vec3 vc;varying float vd;uniform float day,fogD;uniform vec3 fogC,sunC;void main(){vec3 c=vc*sunC;gl_FragColor=vec4(mix(c,fogC,1.-exp(-fogD*fogD*vd*vd)),1.);
#include <colorspace_fragment>
}`;
U.sunC={value:new T.Color(1,1,1)};
const gmat=new T.ShaderMaterial({vertexShader:GV,fragmentShader:GF,uniforms:U,side:T.DoubleSide});
function bladeGeo(max,pos,idx){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(T.DynamicDrawUsage));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;const m=new T.Mesh(g,gmat);m.frustumCulled=false;scene.add(m);return m}
const B1=[-1,0,0,1,0,0,-.8,.45,0,.8,.45,0,-.45,.8,0,.45,.8,0,0,1,0],B1i=[0,1,2,1,3,2,2,3,4,3,5,4,4,5,6];
const near=bladeGeo(16000,B1,B1i);
const tf=[],ti=[];for(let k=0;k<7;k++){const a=k*.9,x=Math.cos(a*2.3)*22*((k%3)/2+.2),z=Math.sin(a*2.3)*22*((k%3)/2+.2),c=Math.cos(a)*2.4,s=Math.sin(a)*2.4,h=.7+.3*(k%4)/3,o=tf.length/3;tf.push(x-c,0,z-s,x+c,0,z+s,x+c*.3,h,z+s*4);ti.push(o,o+1,o+2)}
const far=bladeGeo(15000,tf,ti);
// blade i of cell (cx,cz) -> {x,y,z,h,yaw,lean,hue,kind}; identical every time it is asked for
function blade(cx,cz,i){const x=cx+hsh(cx,cz,i*7+1),z=cz+hsh(cx,cz,i*7+2),k=hsh(cx,cz,i*7+3),patch=fbm(cx*.13,cz*.13,80);let kind=0;if(k>.985-(patch>.55?.05:0))kind=2+(hsh(cx,cz,i*7+6)*3|0);return{cx,cz,i,x,z,h:(.12+.3*hsh(cx,cz,i*7+4)*(.5+patch))*(kind?1.25:1),yaw:hsh(cx,cz,i*7+5)*TAU,lean:.15+.6*k,hue:kind||clamp(patch*.8+hsh(cx,cz,i*7+6)*.4-.1),kind}}
const GROW=48;// hours for a plucked blade to grow back
function bladeScale(cx,cz,i){const c=plucked.get(bk(cx,cz));if(!c||c[i]===undefined)return 1;const k=(W.t-c[i])/GROW;if(k>=1){delete c[i];return 1}return k<.05?0:k}
function grassAt(x,z){return gtype(x,z)==='grass'&&!inPond(x,z)}
const inPond=(x,z)=>Math.hypot(x-POND.x,z-POND.z)<POND.r+.4&&groundH(x,z)<POND.y;
function updGrass(force){const px=U.pp.value.x,pz=U.pp.value.z;if(force||grassDirty||Math.hypot(px-gx,pz-gz)>1.2){gx=px;gz=pz;const A=near.geometry.attributes.a.array,B=near.geometry.attributes.b.array;let n=0;
 for(let cx=Math.floor(px-NEAR);cx<=px+NEAR;cx++)for(let cz=Math.floor(pz-NEAR);cz<=pz+NEAR;cz++){const d=Math.hypot(cx+.5-px,cz+.5-pz);if(d>NEAR||!grassAt(cx+.5,cz+.5))continue;const pl=plucked.has(bk(cx,cz));for(let i=0;i<BPC&&n<15999;i++){const b=blade(cx,cz,i),s=pl?bladeScale(cx,cz,i):1;if(!s)continue;const q=n*4;A[q]=b.x;A[q+1]=groundH(b.x,b.z)-.01;A[q+2]=b.z;A[q+3]=b.h*s;B[q]=b.yaw;B[q+1]=b.lean;B[q+2]=b.hue;B[q+3]=b.kind?.012:.007+.004*b.lean;n++}}
 near.geometry.instanceCount=n;near.geometry.attributes.a.needsUpdate=near.geometry.attributes.b.needsUpdate=true}
 if(force||grassDirty||Math.hypot(px-fx0,pz-fz0)>5){fx0=px;fz0=pz;const A=far.geometry.attributes.a.array,B=far.geometry.attributes.b.array;let n=0;for(let cx=Math.floor(px-FAR);cx<=px+FAR;cx++)for(let cz=Math.floor(pz-FAR);cz<=pz+FAR;cz++){const d=Math.hypot(cx-px,cz-pz);if(d<NEAR-2.5||d>FAR||n>14996||!grassAt(cx+.5,cz+.5))continue;for(let i=0;i<(d<FAR*.6?3:1);i++){const x=cx+hsh(cx,cz,900+i),z=cz+hsh(cx,cz,910+i),q=n*4,p=fbm(cx*.13,cz*.13,80);if(gtype(x,z)!=='grass')continue;A[q]=x;A[q+1]=groundH(x,z)-.02;A[q+2]=z;A[q+3]=.22+.3*p;B[q]=hsh(cx,cz,920+i)*TAU;B[q+1]=.3;B[q+2]=clamp(p*.8+.1);B[q+3]=.013;n++}}
 far.geometry.instanceCount=n;far.geometry.attributes.a.needsUpdate=far.geometry.attributes.b.needsUpdate=true}grassDirty=false}
// The blade nearest a ray, or null
function pickBlade(o,d,maxT){let best=null,bs=.085;const seen=new Set();for(let t=.2;t<maxT;t+=.25){const cx=Math.floor(o.x+d.x*t),cz=Math.floor(o.z+d.z*t);if(o.y+d.y*t>groundH(o.x+d.x*t,o.z+d.z*t)+.6)continue;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const k=bk(cx+a,cz+b);if(seen.has(k))continue;seen.add(k);if(!grassAt(cx+a+.5,cz+b+.5))continue;for(let i=0;i<BPC;i++){const s=bladeScale(cx+a,cz+b,i);if(!s)continue;const g=blade(cx+a,cz+b,i),y=groundH(g.x,g.z)+g.h*s*.6,rx=g.x-o.x,ry=y-o.y,rz=g.z-o.z,u=rx*d.x+ry*d.y+rz*d.z;if(u<.2||u>maxT)continue;const m=Math.hypot(rx-d.x*u,ry-d.y*u,rz-d.z*u)+u*.004;if(m<bs){bs=m;best=g;g.t=u;g.y=y;g.s=s}}}}return best}
const hiB=mesh(geo([['k',.012,1,4,'#fff3a0',0,.5,0]]),MB);hiB.castShadow=false;hiB.visible=false;scene.add(hiB);
// ---------- Trees and other instanced scenery ----------
class Inst{constructor(g,max,m=ML){this.m=new T.InstancedMesh(g,m,max);this.m.count=0;this.m.frustumCulled=false;this.m.castShadow=this.m.receiveShadow=true;this.free=[];scene.add(this.m);const c=new T.Color(1,1,1);for(let i=0;i<max;i++)this.m.setColorAt(i,c);this.max=max}
 q(i,x,y,z,q,s=1){_m.compose(_v.set(x,y,z),q,_s.set(s,s,s));this.m.setMatrixAt(i,_m);this.m.instanceMatrix.needsUpdate=true}
 add(x,y,z,ry=0,s=1){const i=this.free.length?this.free.pop():this.m.count<this.max?this.m.count++:-1;if(i>=0){this.color(i,'#fff');this.set(i,x,y,z,ry,s)}return i}
 set(i,x,y,z,ry=0,s=1,tilt=0){if(i<0)return;_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(tilt,ry,0)),_s.set(s,s,s));this.m.setMatrixAt(i,_m);this.m.instanceMatrix.needsUpdate=true}
 color(i,c){if(i<0)return;this.m.setColorAt(i,_c.set(c));this.m.instanceColor.needsUpdate=true}
 del(i){if(i<0)return;this.set(i,0,-99,0,0,.0001);this.free.push(i)}}
const palmG=()=>{const p=[];for(let i=0;i<7;i++)p.push(['c',.15-.012*i,.17-.012*i,1,i%2?'#8a6a45':'#7a5c3a',.02*i*i,.45+i*.88,0,0,0,-.05*i]);for(let i=0;i<9;i++){const a=i*.698,c=i%2?'#4c8f3a':'#5ea544';p.push(['b',.42,.04,1.5,c,.95+Math.sin(a)*.72,6.35,Math.cos(a)*.72,.18,a,0],['b',.3,.04,1.4,c,.95+Math.sin(a)*1.95,5.95,Math.cos(a)*1.95,.62,a,0])}return p};
const TREES={palm:{n:'palm tree',g:palmG,h:6.6,r:.32,logs:3,wood:'#7a5c3a'},oak:{n:'sea-almond tree',h:6,r:.38,logs:4,wood:'#5d4a35',g:()=>[['c',.2,.34,3,'#5d4a35',0,1.5,0],['c',.08,.12,1.6,'#5d4a35',.5,3,.2,.2,0,-.7],['i',1.7,1,1,'#3f7a34',0,4.4,0],['i',1.25,1,1,'#4c8c3c',1.2,3.8,.4],['i',1.2,1,1,'#376b2e',-1.1,3.9,-.5],['i',1,1,1,'#5a9a45',.2,5.4,.3],['i',.9,1,1,'#447f38',-.2,3.7,1.2]]},pine:{n:'ironwood pine',h:8,r:.3,logs:4,wood:'#6b4e36',g:()=>[['c',.1,.28,6,'#6b4e36',0,3,0],...[0,1,2,3,4].map(i=>['k',1.9-.33*i,1.9,7,i%2?'#2f5f3a':'#386d42',0,2.4+i*1.25,0])]}};
const INS={};function initInst(){for(const k in TREES)INS[k]=new Inst(geo(TREES[k].g()),230);
 INS.coco=new Inst(geo([['s',.15,1,1,'#7a5633']]),500);INS.stump=new Inst(geo([['c',.28,.36,.45,'#5d4a35',0,.2,0],['c',.25,.25,.02,'#c79f68',0,.43,0]]),300);
 INS.rock=new Inst(geo([['i',1,1,1,'#8b867c'],['i',.7,1,1,'#9a948a',.6,-.2,.3]]),160);INS.orerock=new Inst(geo([['i',1,1,1,'#7d776e'],['i',.35,1,1,'#b0603a',.5,.5,.3],['i',.3,1,1,'#c4754a',-.5,.4,.5],['i',.3,1,1,'#b0603a',.1,.3,-.8]]),40);
 INS.bush=new Inst(geo([['i',.6,1,1,'#3d7336',0,.4,0],['i',.45,1,1,'#4c873f',.45,.35,.1],['i',.42,1,1,'#44793a',-.35,.35,.3]]),160);INS.berry=new Inst(geo([0,1,2,3,4,5,6,7].map(i=>['s',.05,1,1,'#c4264a',Math.cos(i*2.4)*.55,.45+.3*hsh(i,1),Math.sin(i*2.4)*.5])),160);
 INS.flame=new Inst(geo([['k',.28,.9,6,'#ff7a1c',0,.45,0],['k',.16,.6,5,'#ffd84a',.03,.32,.05]]),220,MB);INS.smoke=new Inst(geo([['i',.3,1,1,'#77736e']]),120,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.28,depthWrite:false}))}
