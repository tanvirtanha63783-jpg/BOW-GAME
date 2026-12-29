import * as THREE from 'three';
// স্ক্রিনশটের pixel থেকে আনুমানিক অবস্থান
export const P=(x,y)=>[(x-360)*.6,(y-800)*.6];
const line=a=>a.map(p=>P(...p));
export const roads=[
 [[0,728],[140,747],[270,735],[335,725],[425,662],[510,640],[625,625],[720,590]],
 [[0,1045],[150,1043],[220,1065],[290,1140],[400,1160],[520,1175]],
 [[140,1043],[140,1095],[180,1135],[290,1140],[180,1180],[0,1235]],
 [[350,722],[375,765],[395,835]]].map(line);
export const rail=line([[650,600],[590,880],[565,1045],[530,1300]]);
export const river=line([[-30,905],[90,940],[200,935],[300,895],[420,885],[500,950],[520,1000],[570,1045],[640,1060],[750,1040]]);
export const school=P(590,590);
const ponds=[[110,780],[150,785],[440,750],[250,1100],[460,820]].map(p=>[...P(...p),7]);
export const solids=[];
export function dist(x,z,path){let m=1e9;for(let i=1;i<path.length;i++){const[a,b]=path[i-1],[c,d]=path[i],u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));m=Math.min(m,Math.hypot(x-a-u*t,z-b-v*t))}return m}
export function blocked(x,z,r){
 if(Math.abs(x)>215||z<-190||z>310)return true;
 if(dist(x,z,river)<7&&dist(x,z,rail)>3.5)return true;
 return solids.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]+r);
}
export const mat=c=>new THREE.MeshLambertMaterial({color:c});
export function box(g,w,h,d,c,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m}
function ribbon(s,path,w,y,c){for(let i=1;i<path.length;i++){const[a,b]=path[i-1],[u,v]=path[i],L=Math.hypot(u-a,v-b);box(s,w,.1,L+w*.5,c,(a+u)/2,y+i*.001,(b+v)/2).rotation.y=Math.atan2(u-a,v-b)}}
export function build(s){
 box(s,460,1,540,0x4f7f35,0,-.5,60);
 roads.forEach((r,i)=>ribbon(s,r,i?4:6,.02,i<1?0x444444:0xa9825a));
 ribbon(s,river,14,.04,0x3d7f96);
 ribbon(s,rail,6,.12,0x77716a);
 for(const o of[-1,1])ribbon(s,rail.map(([x,z])=>[x+o,z]),.3,.25,0x333333);
 for(const[x,z,r]of ponds){const m=new THREE.Mesh(new THREE.CircleGeometry(r,20),mat(0x3d7f96));m.rotation.x=-Math.PI/2;m.position.set(x,.08,z);s.add(m);solids.push([x,z,r])}
 const[sx,sz]=school;box(s,34,.1,24,0x8fae55,sx,.07,sz);
 box(s,22,6,7,0xf1e3b0,sx,3,sz-17);box(s,23,1,8,0xa33b2b,sx,6.5,sz-17);
 for(let i=-8;i<=8;i+=4)box(s,1.6,3,.2,0x2c5d4a,sx+i,1.5,sz-13.4);
 for(let i=-9;i<=9;i+=3.5)solids.push([sx+i,sz-17,3.6]);
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const free=(x,z,r)=>!blocked(x,z,r)&&roads.every(p=>dist(x,z,p)>r+3)&&dist(x,z,rail)>r+4&&dist(x,z,river)>r+8&&Math.hypot(x-sx,z-sz)>26&&Math.hypot(x-P(330,745)[0],z-P(330,745)[1])>9;
 for(let n=0,t=0;n<70&&t<3000;t++){const p=roads[t%4],[x0,z0]=p[rnd()*p.length|0],x=x0+rnd()*60-30,z=z0+rnd()*60-30;if(!free(x,z,4))continue;
  const g=new THREE.Group(),tin=rnd()<.6;box(g,5,3,4,tin?0x9aa7ad:0xc98d66,0,1.5,0);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(4.2,1.8,4),mat(tin?0x5f6f78:0x8e3b2e));roof.position.y=3.9;roof.rotation.y=Math.PI/4;g.add(roof);box(g,1,2,.1,0x4a2f1b,0,1,2.05);
  g.position.set(x,0,z);s.add(g);solids.push([x,z,3]);n++}
 const pts=[];for(let t=0;pts.length<700&&t<9000;t++){const x=rnd()*430-215,z=rnd()*500-190;if(free(x,z,1.5))pts.push([x,z])}
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.35,3,5),mat(0x6b4a2b),pts.length),top=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2,0),mat(0x2f6b2a),pts.length),m=new THREE.Matrix4();
 pts.forEach(([x,z],i)=>{trunk.setMatrixAt(i,m.makeTranslation(x,1.5,z));top.setMatrixAt(i,m.makeTranslation(x,4,z));solids.push([x,z,.4])});s.add(trunk,top);
}
