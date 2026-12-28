// The SuperPhone models, built in code from the measurements in the SuperOS 5 Figma sketches (716 x 1476).
// Bundle with: npm i three@0.188 esbuild, then npx esbuild superphones/src/viewer.js --bundle --minify --format=esm --outfile=superphones/viewer.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const W=7.16,H=14.76,R=1.0;
const PX=(x,y)=>[(x-358)/100,(738-y)/100];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// outline of rounded rect: points with outward normals
function outline(w,h,r,seg=40){const P=[];const c=[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,Math.PI/2],[-w/2+r,-h/2+r,Math.PI],[w/2-r,-h/2+r,1.5*Math.PI]];
  for(const [cx,cy,a0] of c)for(let i=0;i<=seg;i++){const a=a0+i/seg*Math.PI/2;P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,Math.cos(a),Math.sin(a)]);}
  return P;}
// sweep profile [{d,z,nd,nz}] round the outline
function sweep(profile,w=W,h=H,r=R,seg=40,filter=null,planar=false){const O=outline(w,h,r,seg);O.push(O[0]);const pos=[],nor=[],uv=[],idx=[];const m=profile.length;let u=0;
  O.forEach((o,i)=>{if(i)u+=Math.hypot(o[0]-O[i-1][0],o[1]-O[i-1][1]);profile.forEach((p,j)=>{pos.push(o[0]-o[2]*p.d,o[1]-o[3]*p.d,p.z);nor.push(o[2]*p.nd,o[3]*p.nd,p.nz);
    if(planar)uv.push((o[0]-o[2]*p.d)/W+.5,(o[1]-o[3]*p.d)/H+.5);else uv.push(u,j/(m-1));});});
  for(let i=0;i<O.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;}
const arc=(cd,cz,r,a0,a1,n=10)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return{d:cd-Math.cos(a)*r,z:cz+Math.sin(a)*r,nd:Math.cos(a),nz:Math.sin(a)}});
export function rrShape(w,h,r){const s=new THREE.Shape();const x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);return s;}
function hole(cx,cy,r){const p=new THREE.Path();p.absarc(cx,cy,r,0,Math.PI*2,true);return p;}
function planarUV(g){const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[2*i]=p.getX(i)/W+.5;u[2*i+1]=p.getY(i)/H+.5;}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;}
function lathe(pts,seg=96){const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);g.rotateX(Math.PI/2);return g;}
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
let Q=2;export const setQuality=q=>{Q=q};
export function tex(c,srgb=true){const t=new THREE.CanvasTexture(c);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;}
let grainT=null;function grain(){if(grainT)return grainT;const c=canvas(512,512),x=c.getContext('2d'),d=x.createImageData(512,512);let s=7;const rnd=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};for(let i=0;i<d.data.length;i+=4){const v=118+rnd()*20;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}x.putImageData(d,0,0);grainT=tex(c,false);grainT.wrapS=grainT.wrapT=THREE.RepeatWrapping;grainT.repeat.set(10,20);return grainT;}

function lensTex(hue){const c=canvas(1024,1024),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);const rg=(cx,cy,r0,r1,st)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);st.forEach(([o,k])=>g.addColorStop(o,k));x.fillStyle=g;x.fillRect(0,0,1024,1024);};
  x.globalCompositeOperation='lighter';
  rg(512,512,0,500,[[0,'#07091a'],[.45,'#060818'],[.62,'#10132c'],[.7,'#04050c'],[1,'#000']]);
  rg(512,400,0,210,[[0,hue?'#5b36a8':'#3a3f9c'],[.5,'#231a55'],[1,'#000']]);
  rg(512,640,0,170,[[0,'#1f6f96'],[.35,'#103a5c'],[1,'#000']]);
  rg(512,650,0,46,[[0,'#d6f3ff'],[.4,'#6fb7dd'],[1,'#000']]);
  x.globalCompositeOperation='source-over';x.lineWidth=5;for(const [r,k] of [[330,'rgba(90,110,190,.35)'],[250,'rgba(60,150,170,.3)'],[180,'rgba(130,90,200,.3)']]){x.strokeStyle=k;x.beginPath();x.arc(512,512,r,0,7);x.stroke();}
  return tex(c);}
export const reflectOnly=(rough=.03,k=1)=>noSpot(new THREE.MeshPhysicalMaterial({color:0,roughness:rough,metalness:0,specularIntensity:k,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
const black=new THREE.MeshPhysicalMaterial({color:0x08080a,roughness:.42,metalness:.6});
const rimMat=new THREE.MeshPhysicalMaterial({color:0x2a2a2e,roughness:.22,metalness:1});
export const noSpot=m=>{m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(/NUM_SPOT_LIGHTS > 0/g,'0 > 1'));};m.customProgramCacheKey=()=>'nospot';return m;};
let LT=null;
function lens(r,z,o={}){ // r outer radius, top surface at z, recessed
  LT=LT||[lensTex(0),lensTex(1)];const g=new THREE.Group();const h=o.h??.07;
  const ring=new THREE.Mesh(lathe([[r*1.0,-.01],[r*1.0,h*.6],[r*.985,h*.85],[r*.955,h],[r*.9,h],[r*.875,h*.8],[r*.87,0],[r*.86,-.05]]),o.rim||rimMat);ring.castShadow=true;g.add(ring);
  const st=[[r*.87,h*.3]];for(let i=0;i<7;i++){const a=.87-.055*i,zz=-.02-.035*i;st.push([r*a,zz],[r*(a-.05),zz-.004]);}st.push([r*.46,-.3]);
  g.add(new THREE.Mesh(lathe(st),black));
  const el=new THREE.Mesh(new THREE.SphereGeometry(r*.78,64,32,0,Math.PI*2,0,.68).rotateX(Math.PI/2).translate(0,0,-r*.78-.12),noSpot(new THREE.MeshPhysicalMaterial({color:0x020206,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.02,iridescence:1,iridescenceIOR:1.9,iridescenceThicknessMinimum:260,iridescenceThicknessMaximum:420,specularColor:new THREE.Color(.75,.7,1),emissive:0xffffff,emissiveMap:LT[o.hue?1:0],emissiveIntensity:o.glow??.55})));
  {const p=el.geometry.attributes.position,u=el.geometry.attributes.uv;const rr=r*.78*Math.sin(.68);for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/rr*.5+.5,p.getY(i)/rr*.5+.5);}
  g.add(el);g.userData.el=el;
  const cov=new THREE.Mesh(new THREE.CircleGeometry(r*.88,64),reflectOnly(.02,.3));cov.position.z=h*.55;cov.renderOrder=5;g.add(cov);g.position.z=z;return g;}
function flash(r,z){const g=new THREE.Group();const c=canvas(256,256),x=c.getContext('2d');const gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#ffd9a8');gr.addColorStop(.3,'#fff0dc');gr.addColorStop(1,'#e9e6e0');x.fillStyle=gr;x.fillRect(0,0,256,256);for(let i=12;i<128;i+=11){x.strokeStyle='rgba(120,110,95,.35)';x.lineWidth=2;x.beginPath();x.arc(128,128,i,0,7);x.stroke();}
  g.add(new THREE.Mesh(lathe([[r,-.02],[r,.02],[r*.93,.03],[r*.9,.015]]),rimMat));
  g.add(new THREE.Mesh(new THREE.CircleGeometry(r*.92,48).translate(0,0,.012),new THREE.MeshPhysicalMaterial({map:tex(c),roughness:.35,clearcoat:1,clearcoatRoughness:.05})));g.position.z=z;return g;}
function disc(r,z,mat){const m=new THREE.Mesh(new THREE.CircleGeometry(r,48),mat);m.position.z=z;return m;}

let DP=null;const display=()=>{if(!DP){const fc=canvas(716*Q,1476*Q);DP={fc,ft:tex(fc)};}return DP;};
export function buildPhone(o){ // o:{pro, back:Image, rail, text, plateau, wordmark}
  const T=o.pro?.80:.84,zb=T/2;const g=new THREE.Group();g.userData={T};
  // sample exact Figma colours
  
  const css=a=>`rgb(${a.map(Math.round).join()})`;
  const cn=o.c;const two=canvas(2,2),tx=two.getContext('2d');cn.forEach((q,i)=>{tx.fillStyle=css(q);tx.fillRect(i%2,i>>1,1,1)});
  const c=canvas(716*Q,1476*Q),x=c.getContext('2d');x.scale(Q,Q);x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(two,.5,.5,1,1,0,0,716,1476);
  // contact shadows
  x.fillStyle='rgba(0,0,0,.42)';const soft=(a,b,r)=>{const g=x.createRadialGradient(a,b,Math.max(0,r-16),a,b,r+20);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.45,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(a,b,r+22,0,7);x.fill();};const L=o.pro?[]:[[131,127,48],[285,127,45],[131,270,43],[395,125,30]];
  if(o.pro)soft(358,345,264);else L.forEach(([a,b,r])=>soft(a,b+3,r+5));
  const word=(ctx,fill)=>{const m=canvas(512,192),y=m.getContext('2d');y.drawImage(o.word,0,0);y.globalCompositeOperation='source-in';y.fillStyle=fill;y.fillRect(0,0,512,192);ctx.save();if(o.pro){ctx.translate(75,1176.5);ctx.rotate(-Math.PI/2);}else ctx.translate(364.5,1237);ctx.drawImage(m,-128,-48,256,96);ctx.restore();};
  word(x,o.text);
  const rc=canvas(716,1476),rx=rc.getContext('2d');const ro=o.pro?.40:.50;rx.fillStyle=`rgb(0,${ro*255|0},0)`;rx.fillRect(0,0,716,1476);word(rx,'rgb(0,36,0)');
  const backMat=new THREE.MeshPhysicalMaterial({map:tex(c),roughnessMap:tex(rc,false),roughness:1,metalness:0,clearcoat:o.pro?.35:.12,clearcoatRoughness:o.pro?.38:.5,bumpMap:grain(),bumpScale:o.pro?.12:.3});
  const rail=new THREE.MeshPhysicalMaterial({color:o.rail,roughness:o.pro?.27:.34,metalness:1,bumpMap:grain(),bumpScale:.15});g.userData.backMat=backMat;g.userData.rail=rail;
  // frame
  const f=.1;const prof=[{d:.16,z:zb-.05,nd:-.7,nz:.7},{d:.115,z:zb-.004,nd:0,nz:1},...arc(f,zb-f,f,Math.PI/2,0),...arc(f,-zb+f,f,0,-Math.PI/2),{d:.115,z:-zb+.004,nd:0,nz:-1},{d:.16,z:-zb+.05,nd:-.7,nz:-.7}];
  const fr=new THREE.Mesh(sweep(prof),rail);fr.material.side=THREE.DoubleSide;fr.castShadow=true;fr.receiveShadow=true;g.add(fr);
  // antenna bands: thin boxes flush with rail
  const band=new THREE.MeshPhysicalMaterial({color:new THREE.Color(o.rail).multiplyScalar(.55),roughness:.6});
  for(const s of [-1,1]){for(const y of [H/2-1.6,-H/2+1.6]){const b=new THREE.Mesh(new RoundedBoxGeometry(.02,.055,T-.06,3,.009),band);b.position.set(s*(W/2-.006),y,0);g.add(b);}
    const b=new THREE.Mesh(new RoundedBoxGeometry(.055,.02,T-.06,3,.009),band);b.position.set(1.9*s,s*(H/2-.006),0);g.add(b);}
  // buttons (right side seen from the front)
  const pill=(w,l,d,bv)=>new THREE.ExtrudeGeometry(rrShape(w-2*bv,l-2*bv,w/2-bv-.001),{depth:d,bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:6,curveSegments:16}).rotateY(-Math.PI/2);
  for(const [y,l] of [[2.55,1.05],[.9,1.05],[-.75,1.0]]){const b=new THREE.Mesh(pill(.25,l,.03,.03),rail);b.position.set(-W/2-.005,y+1,0);b.castShadow=true;g.add(b);const gap=new THREE.Mesh(pill(.29,l+.04,.003,0),new THREE.MeshBasicMaterial({color:0}));gap.position.set(-W/2,y+1,0);g.add(gap);}
  // bottom: USB-C, speaker, mic
  const dark=new THREE.MeshPhysicalMaterial({color:0x020202,roughness:.7});const usb=new THREE.Mesh(new RoundedBoxGeometry(.9,.012,.3,8,.005),dark);usb.geometry=new THREE.ExtrudeGeometry(rrShape(.92,.32,.159),{depth:.004,bevelEnabled:false,curveSegments:16}).rotateX(Math.PI/2);usb.position.y=-H/2;g.add(usb);
  for(const s of [-1,1])for(let i=0;i<6;i++){const d=new THREE.Mesh(new THREE.CircleGeometry(.075,24).rotateX(Math.PI/2),dark);d.position.set(s*(1.05+i*.23),-H/2-.002,0);g.add(d);}
  // back glass
  const gi=.118,ge=.09;const gp=[{d:gi,z:zb-.06,nd:1,nz:0},...arc(gi+ge,zb-.075,ge,0,Math.PI/2,12)];gp.push({d:gi+ge+.01,z:gp.at(-1).z,nd:0,nz:1});const zt=gp.at(-1).z;g.userData.zBack=zt;
  const bs=new THREE.Mesh(sweep([...gp].reverse(),W,H,R,40,null,true),backMat);backMat.side=THREE.DoubleSide;bs.receiveShadow=true;g.add(bs);
  const ins=gi+ge;const s=rrShape(W-2*ins,H-2*ins,R-ins);
  const LP=[[133+80,280+80,45],[281,470,43],[213,233,48],[363,221,70]]; // wide, tele, ultrawide, periscope px
  const isl=PX(358,337);
  if(o.pro)s.holes.push(hole(isl[0],isl[1],2.45));else L.slice(0,3).forEach(([a,b,r])=>s.holes.push(hole(...PX(a,b),r/100*.87)));
  const cap=new THREE.Mesh(planarUV(new THREE.ShapeGeometry(s,40)).translate(0,0,zt),backMat);cap.receiveShadow=true;g.add(cap);
  g.userData.lenses={};
  const mic=new THREE.MeshPhysicalMaterial({color:0x050505,roughness:.6});
  if(o.pro){const hh=.24,I=new THREE.Group();I.position.set(isl[0],isl[1],zt);
    const c2=canvas(512,512),y=c2.getContext('2d');const lg=y.createLinearGradient(100,0,412,512);lg.addColorStop(0,css(o.i[0]));lg.addColorStop(.5,css(o.i[1]));lg.addColorStop(1,css(o.i[2]));y.fillStyle=lg;y.fillRect(0,0,512,512);
    const pm=new THREE.MeshPhysicalMaterial({map:tex(c2),roughness:.34,metalness:.0,clearcoat:.8,clearcoatRoughness:.24});
    const rimI=new THREE.Mesh(lathe([[2.62,-.02],[2.62,.02],[2.6,.05],[2.6,hh-.09],[2.585,hh-.045],[2.55,hh-.012],[2.5,hh],[2.47,hh],[2.455,hh-.02]],160),rail);rimI.castShadow=true;I.add(rimI);
    const sh=new THREE.Shape();sh.absarc(0,0,2.465,0,Math.PI*2);LP.forEach(([a,b,r])=>{const q=PX(a,b);sh.holes.push(hole(q[0]-isl[0],q[1]-isl[1],r/100*.87))});
    const cg=new THREE.ShapeGeometry(sh,96);{const p=cg.attributes.position,u=cg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/5+.5,p.getY(i)/5+.5);}
    const cp=new THREE.Mesh(cg.translate(0,0,hh-.012),pm);cp.receiveShadow=true;I.add(cp);g.userData.islandMat=pm;
    ['wide','tele','ultra','peri'].forEach((n,i)=>{const [a,b,r]=LP[i],q=PX(a,b);const l=lens(r/100,hh-.012,{h:n==='peri'?.12:.08,hue:i%2});l.position.x=q[0]-isl[0];l.position.y=q[1]-isl[1];I.add(l);g.userData.lenses[n]=l;});
    const fl=flash(.3,hh);{const q=PX(518,233);fl.position.x=q[0]-isl[0];fl.position.y=q[1]-isl[1];}I.add(fl);
    const li=new THREE.Group();li.add(new THREE.Mesh(lathe([[.3,-.02],[.3,.015],[.28,.025],[.265,.012]]),rimMat));li.add(disc(.27,.01,new THREE.MeshPhysicalMaterial({color:0x040308,roughness:.08,clearcoat:1})));{const q=PX(518,360);li.position.set(q[0]-isl[0],q[1]-isl[1],hh);}I.add(li);g.userData.lidar=li;
    const mc=disc(.06,hh-.005,mic);{const q=PX(518,298);mc.position.x=q[0]-isl[0];mc.position.y=q[1]-isl[1];}I.add(mc);g.add(I);g.userData.island=I;
  }else{const hh=.0;['ultra','wide','tele'].forEach((n,i)=>{const [a,b,r]=L[i],q=PX(a,b);const l=lens(r/100,zt+hh,{h:.15,hue:i%2,rim:rail});l.position.x=q[0];l.position.y=q[1];g.add(l);g.userData.lenses[n]=l;});
    const fl=flash(.3,zt+.02);[fl.position.x,fl.position.y]=PX(395,125);g.add(fl);const mc=disc(.06,zt+.003,mic);[mc.position.x,mc.position.y]=PX(211,128);g.add(mc);}
  // front glass with live display
  const {fc,ft}=display();g.userData.fc=fc;g.userData.ft=ft;
  const fm=new THREE.MeshPhysicalMaterial({color:0x020203,roughness:.06,metalness:0,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:1,clearcoat:0});noSpot(fm);g.userData.frontMat=fm;fm.side=THREE.DoubleSide;
  const F=new THREE.Group();F.rotation.y=Math.PI;const fs=new THREE.Mesh(sweep([...gp].reverse(),W,H,R,40,null,true),fm);F.add(fs);F.add(new THREE.Mesh(planarUV(new THREE.ShapeGeometry(rrShape(W-2*ins,H-2*ins,R-ins),40)).translate(0,0,zt),fm));g.add(F);
  g.userData.scr=o.pro?[28,24,659,1428]:[34,36,647,1403];g.userData.pro=o.pro;
  return g;}

export function paintFront(ph,draw){const u=ph.userData,c=u.fc,x=c.getContext('2d');x.setTransform(Q,0,0,Q,0,0);x.globalAlpha=1;x.fillStyle='#000';x.fillRect(0,0,716,1476);if(draw){const [X,Y,w,h]=u.scr;x.save();x.beginPath();x.roundRect(X,Y,w,h,73);x.clip();x.translate(X,Y);x.scale(w/402,h/874);draw(x);x.restore();}
  x.fillStyle='#000';x.beginPath();x.arc(358,u.pro?70:82,u.pro?18:22,0,7);x.fill();const cy=u.pro?70:82;const g=x.createRadialGradient(358,cy-2,0,358,cy,9);g.addColorStop(0,'#23305c');g.addColorStop(1,'#05060c');x.fillStyle=g;x.beginPath();x.arc(358,cy,8,0,7);x.fill();u.ft.needsUpdate=true;}
