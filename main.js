import * as THREE from 'three';
import {P,build,blocked,box,roads,rail,river,school} from './world.js';
const $=id=>document.getElementById(id),R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(65,1,.1,400);
S.background=new THREE.Color();S.fog=new THREE.Fog(0,80,260);
const hemi=new THREE.HemisphereLight(0xffffff,0x556633,1.5),sun=new THREE.DirectionalLight(0xfff0d0,1.5);S.add(hemi,sun);
build(S);
function limb(g,x,y,len,c){const p=new THREE.Group();p.position.set(x,y,0);box(p,.22,len,.22,c,0,-len/2,0);g.add(p);return p}
function human(c){const g=new THREE.Group();box(g,.6,.7,.35,c,0,1.25,0);box(g,.4,.4,.4,0xb9805a,0,1.82,0);g.legs=[limb(g,-.17,.9,.9,0x26324a),limb(g,.17,.9,.9,0x26324a),limb(g,-.42,1.55,.7,c),limb(g,.42,1.55,.7,c)];S.add(g);return g}
function swing(g,a){g.legs.forEach((l,i)=>l.rotation.x=(i==0||i==3?a:-a))}
function car(c,x,z){const g=new THREE.Group();box(g,2,.7,4,c,0,.8,0);box(g,1.8,.7,2,0x9fd0e0,0,1.5,-.3);for(const a of[-1,1])for(const b of[-1.3,1.3])box(g,.3,.8,.8,0x111111,a,.4,b);
 g.door=new THREE.Group();g.door.position.set(1.03,.9,.6);box(g.door,.08,.9,1.2,c,0,0,-.6);g.add(g.door);g.position.set(x,0,z);g.rotation.y=Math.PI/2;S.add(g);return g}
const start=P(330,745),cars=[car(0xc0392b,start[0]+3,start[1]),car(0xf2b632,...P(200,741)),car(0x2471a3,...P(220,1065))];
const me=human(0x1e8449);
const npcs=Array.from({length:24},(_,i)=>{const path=roads[i%4],g=human([0xb03a2e,0x7d3c98,0xd68910,0x2874a6][i%4]),k=i%path.length;g.position.set(path[k][0],0,path[k][1]);return{g,path,k,d:i%2?1:-1}});
const cows=Array.from({length:8},(_,i)=>{const g=new THREE.Group();box(g,.9,.8,1.8,i%2?0x8b5a2b:0xeeeeee,0,1,0);box(g,.5,.5,.6,0x5a3a20,0,1.4,1.1);for(const a of[-.3,.3])for(const b of[-.6,.6])box(g,.2,.6,.2,0x333333,a,.3,b);const[x,z]=P(200+i*35,800+(i%3)*25);g.position.set(x,0,z);S.add(g);return g});
let yaw=0,pitch=.35,mode='walk',ride=null,near=null,anim=null,speed=0,vy=0,jx=0,jy=0,time=9,walk=0,on=false;
const held={};
me.position.set(start[0],0,start[1]);
try{const d=JSON.parse(localStorage.getItem('save'));if(d&&!blocked(d.x,d.z,.4))me.position.set(d.x,0,d.z)}catch(e){console.warn('save load failed',e)}
for(const id of['run','gas','brake']){const b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held[id]=1};b.onpointerup=b.onpointercancel=()=>held[id]=0}
$('jump').onpointerdown=()=>{if(me.position.y<=0)vy=6};
const joy=$('joy'),knob=joy.firstChild;
function stick(e){const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-60)/50,y=(e.clientY-r.top-60)/50;const l=Math.max(1,Math.hypot(x,y));jx=x/l;jy=y/l;knob.style.transform=`translate(${jx*35}px,${jy*35}px)`}
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);stick(e)};joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))stick(e)};
joy.onpointerup=joy.onpointercancel=()=>{jx=jy=0;knob.style.transform=''};
const look={};$('c').onpointerdown=e=>look[e.pointerId]=[e.clientX,e.clientY];
$('c').onpointermove=e=>{const l=look[e.pointerId];if(!l)return;yaw-=(e.clientX-l[0])*.006;pitch=Math.max(.1,Math.min(1.1,pitch+(e.clientY-l[1])*.004));look[e.pointerId]=[e.clientX,e.clientY]};
$('c').onpointerup=$('c').onpointercancel=e=>delete look[e.pointerId];
const side=(c,d)=>new THREE.Vector3(Math.cos(c.rotation.y)*d,0,-Math.sin(c.rotation.y)*d).add(c.position);
$('act').onclick=()=>{
 if(mode==='walk'&&near){ride=near;mode='enter';anim={t:0,from:me.position.clone(),door:side(ride,1.8)}}
 else if(mode==='drive'){const s=[2,-2].find(d=>{const p=side(ride,d);return!blocked(p.x,p.z,.4)});if(s===undefined)return;speed=0;mode='exit';me.visible=true;anim={t:0,door:side(ride,s)}}
};
function animate(dt){const a=anim,t=a.t+=dt,open=Math.min(1,t/.4,Math.max(0,(2-t)/.4));ride.door.rotation.y=-open*1.2;
 const k=Math.max(0,Math.min(1,(t-.8)/.8));
 if(mode==='enter'){if(t<.8)me.position.lerpVectors(a.from,a.door,t/.8);else me.position.lerpVectors(a.door,ride.position,k)}
 else me.position.lerpVectors(ride.position,a.door,k);
 me.scale.setScalar(mode==='enter'?1-k*.45:.55+k*.45);me.rotation.y=ride.rotation.y;swing(me,Math.sin(t*10)*.5);
 if(t>=2){if(mode==='enter'){mode='drive';me.visible=false}else{mode='walk';ride=null;me.scale.setScalar(1);swing(me,0)}}}
function step(dt){
 if(mode==='walk'){const m=Math.hypot(jx,jy),v=(held.run?9:4)*m*dt;
  if(m>.1){const dx=-Math.sin(yaw)*-jy+Math.cos(yaw)*jx,dz=-Math.cos(yaw)*-jy-Math.sin(yaw)*jx,l=Math.hypot(dx,dz),x=me.position.x+dx/l*v,z=me.position.z+dz/l*v;
   if(!blocked(x,me.position.z,.4))me.position.x=x;if(!blocked(me.position.x,z,.4))me.position.z=z;me.rotation.y=Math.atan2(dx,dz);walk+=v*2;swing(me,Math.sin(walk)*.7)}else swing(me,0);
  vy-=15*dt;me.position.y=Math.max(0,me.position.y+vy*dt);if(!me.position.y)vy=0;
  near=cars.find(c=>c.position.distanceTo(me.position)<4)}
 else if(mode==='drive'){speed+=((held.gas?1:0)-(held.brake?1:0))*14*dt;speed*=1-(held.gas||held.brake?.4:1.6)*dt;speed=Math.max(-6,Math.min(22,speed));
  ride.rotation.y-=jx*dt*1.8*Math.max(-1,Math.min(1,speed/6));const h=ride.rotation.y,x=ride.position.x+Math.sin(h)*speed*dt,z=ride.position.z+Math.cos(h)*speed*dt;
  const hit=[1.6,-1.6].some(o=>blocked(x+Math.sin(h)*o,z+Math.cos(h)*o,.9));if(hit)speed*=-.2;else ride.position.set(x,0,z);
  me.position.copy(ride.position);let d=h+Math.PI-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*dt*2}
 else animate(dt);
 for(const n of npcs){const g=n.g,[tx,tz]=n.path[n.k],dx=tx-g.position.x,dz=tz-g.position.z,l=Math.hypot(dx,dz);
  if(l<.5){if(!n.path[n.k+n.d])n.d*=-1;n.k+=n.d;continue}
  if(g.position.distanceTo(ride?ride.position:me.position)<2.5){swing(g,0);continue}
  g.position.x+=dx/l*1.3*dt;g.position.z+=dz/l*1.3*dt;g.rotation.y=Math.atan2(dx,dz);swing(g,Math.sin(performance.now()/180)*.5)}
 cows.forEach((c,i)=>{const h=performance.now()/9000+i*2;c.rotation.y=h;const x=c.position.x+Math.sin(h)*.4*dt,z=c.position.z+Math.cos(h)*.4*dt;if(!blocked(x,z,1))c.position.set(x,0,z)});
}
const map=$('map').getContext('2d'),mp=([x,z])=>[(x+216)*140/432,(z+192)*180/504];
function draw(){map.fillStyle='#35602a';map.fillRect(0,0,140,180);
 for(const[p,c]of[...roads.map(r=>[r,'#ddd']),[river,'#6cf'],[rail,'#000']]){map.strokeStyle=c;map.beginPath();p.forEach((q,i)=>map[i?'lineTo':'moveTo'](...mp(q)));map.stroke()}
 for(const[q,c]of[[school,'#f2b632'],[[me.position.x,me.position.z],'#f33']]){map.fillStyle=c;map.beginPath();map.arc(...mp(q),4,0,7);map.fill()}}
let last=0,saved=0;
R.setAnimationLoop(now=>{const dt=Math.min(.05,(now-last)/1000);last=now;
 if(innerWidth!==$('c').width/R.getPixelRatio()||innerHeight!==$('c').height/R.getPixelRatio()){R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()}
 if(on){step(dt);time=(time+dt/25)%24;saved+=dt;if(saved>3&&mode==='walk'){saved=0;try{localStorage.setItem('save',JSON.stringify({x:me.position.x,z:me.position.z}))}catch(e){console.warn('save failed',e)}}}
 const day=Math.max(.15,Math.min(1,Math.sin((time-6)/12*Math.PI)*2));S.background.setRGB(.5*day,.72*day,.9*day);S.fog.color.copy(S.background);hemi.intensity=.3+1.2*day;sun.intensity=1.5*day;sun.position.set(Math.cos(time/24*6.28),1,.4);
 const d=mode==='walk'?7:11;C.position.set(me.position.x+Math.sin(yaw)*d*Math.cos(pitch),1.5+d*Math.sin(pitch),me.position.z+Math.cos(yaw)*d*Math.cos(pitch));C.lookAt(me.position.x,1.4,me.position.z);
 $('act').hidden=!(mode==='drive'||mode==='walk'&&near);$('act').textContent=mode==='drive'?'নামুন':'গাড়িতে উঠুন';
 $('gas').hidden=$('brake').hidden=mode!=='drive';$('run').hidden=$('jump').hidden=mode!=='walk';
 $('info').textContent=(Math.hypot(me.position.x-school[0],me.position.z-school[1])<20?'৪নং বনখড়িয়া স্কুল মাঠ':mode==='drive'?Math.abs(speed*3.6|0)+' কিমি/ঘণ্টা':'বনখড়িয়া')+'  '+String(time|0).padStart(2,'0')+':00';
 draw();R.render(S,C)});
function go(){$('menu').hidden=true;on=true;document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock?.('landscape')).catch(e=>console.info('fullscreen unavailable',e.message))}
$('play').onclick=go;
$('new').onclick=()=>{try{localStorage.removeItem('save')}catch(e){console.warn(e)}me.position.set(start[0],0,start[1]);go()};
