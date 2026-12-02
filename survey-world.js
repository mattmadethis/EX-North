// Geographic prototype: OS Terrain 50 + OpenStreetMap Devon. No external runtime dependencies.
import {loadTerrain,worldToGrid} from './geography.js';
const data=globalThis.voxelGeography??await fetch('./north-devon-geography.json').then(r=>{if(!r.ok)throw Error('Geography JSON not installed');return r.json()});
const dem=await loadTerrain();
export const bounds=4096,chunkSize=128,blocks=[],solids=[],houses=[],bridges=[],towns=data.towns,roads=data.roads,coast=data.coast;
export const campus={x:706,z:1044,w:48,d:40,label:'North Devon College'};
export const spawn={x:campus.x,z:campus.z+16};
export const sites=[{id:'forest',label:'Croyde',x:-730,z:119,color:[.35,1,.65]},{id:'cave',label:'Combe Martin',x:1084,z:-969,color:[.55,.65,1]},{id:'mountain',label:'Exmoor',x:2500,z:-500,color:[.8,.95,1]},{id:'ruins',label:'Bideford',x:-637,z:1826,color:[1,.65,.25]}];
export const interactions=sites.map(s=>({...s,x:s.x+2,z:s.z+2}));
export const campusPoints=[{id:'mission',label:'Mission terminal',x:campus.x-8,z:campus.z+2},{id:'studio',label:'Recording studio',x:campus.x-8,z:campus.z-5},{id:'exhibition',label:'Creative Industries exhibition',x:campus.x+8,z:campus.z-5}];
const raster=new Uint8Array(1200*1200);for(let r=0;r<1200;r++)for(const [c,n,k] of data.landuse[r]||[])raster.fill(k,r*1200+c,r*1200+c+n);
const index=(x,z)=>[Math.floor((x+4096)/8192*1200),Math.floor((z+4096)/8192*1200)];
function cls(x,z){let [c,r]=index(x,z);return c<0||r<0||c>=1200||r>=1200?0:raster[r*1200+c]}
function height(x,z){let {e,n}=worldToGrid(x,z);return dem.sample(e,n)}
export function water(x,z){let h=height(x,z);return h===null||h<=0||cls(x,z)===1}
const buckets=new Map();for(const line of roads)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],seg=[a,b];for(let x=Math.floor((Math.min(a[0],b[0])-32)/128);x<=Math.floor((Math.max(a[0],b[0])+32)/128);x++)for(let z=Math.floor((Math.min(a[1],b[1])-32)/128);z<=Math.floor((Math.max(a[1],b[1])+32)/128);z++){const k=x+','+z;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(seg)}}
function distance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export function pathDistance(x,z){let d=Infinity;for(const [a,b] of buckets.get(Math.floor(x/128)+','+Math.floor(z/128))||[])d=Math.min(d,distance(x,z,a,b));return d}
export function bridge(x,z){return water(x,z)&&height(x,z)!==null&&pathDistance(x,z)<5&&[[-24,0],[24,0],[0,-24],[0,24]].some(([a,b])=>!water(x+a,z+b))}
const campusHeight=Math.max(2,(height(campus.x,campus.z)??47)/7.324*1.35);
function campusAt(x,z){return Math.abs(x-campus.x)<=24&&Math.abs(z-campus.z)<=20}
function elevation(x,z){if(campusAt(x,z))return campusHeight;if(bridge(x,z))return .6;if(water(x,z))return -1.4;let h=Math.max(0,height(x,z)/7.324*1.35);let d=Math.max(Math.abs(x-campus.x)-24,Math.abs(z-campus.z)-20);if(d<24)h=campusHeight+(h-campusHeight)*Math.max(0,d/24);return h}
export function ground(x,z){return Math.round(elevation(x,z)*2)/2}
// Continuous road verges use the same triangular interpolation for physics and geometry.
const ROAD_HALF=4.2,VERGE=12;
function roadCell(x,z,step){return pathDistance(x+step/2,z+step/2)<VERGE+step*.72&&!campusAt(x+step/2,z+step/2)}
function cornerHeight(x,z){return elevation(x,z)}
function triangleHeight(x,z,x0,z0,step,heights){const u=(x-x0)/step,v=(z-z0)/step,[a,b,c,d]=heights;return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
function corners(x,z,step){return [cornerHeight(x,z),cornerHeight(x+step,z),cornerHeight(x,z+step),cornerHeight(x+step,z+step)]}
export function surface(x,z){const x0=Math.floor(x/4)*4,z0=Math.floor(z/4)*4;return roadCell(x0,z0,4)?triangleHeight(x,z,x0,z0,4,corners(x0,z0,4))+(pathDistance(x,z)<=ROAD_HALF?.10:0):ground(x0+2,z0+2)}
// Clip a road polygon to the two ground triangles, so every road vertex rests on the rendered surface.
function clip(poly,inside,intersection){const result=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=inside(a),ib=inside(b);if(ia)result.push(a);if(ia!==ib)result.push(intersection(a,b))}return result}
function halfplane(poly,A,B,C){return clip(poly,p=>A*p[0]+B*p[1]<=C+1e-7,(a,b)=>{const t=(C-A*a[0]-B*a[1])/(A*(b[0]-a[0])+B*(b[1]-a[1]));return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]})}
function roadPolygon(a,b,half){const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)return [];const nx=-dz/len*half,nz=dx/len*half;return [[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]]}
function disc(p,r){return Array.from({length:10},(_,i)=>[p[0]+Math.cos(i*Math.PI/5)*r,p[1]+Math.sin(i*Math.PI/5)*r])}
function roadMesh(cx,cz,step){
 const tris=[],xMin=cx*128,zMin=cz*128,xMax=xMin+128,zMax=zMin+128,segments=buckets.get(cx+','+cz)||[],seen=new Set();
 function polygon(poly,color,lift){if(poly.length<3)return;const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]);for(let x=Math.max(xMin,Math.floor(Math.min(...xs)/step)*step);x<Math.min(xMax,Math.max(...xs));x+=step)for(let z=Math.max(zMin,Math.floor(Math.min(...zs)/step)*step);z<Math.min(zMax,Math.max(...zs));z+=step){if(!roadCell(x,z,step))continue;let p=halfplane(halfplane(halfplane(halfplane(poly,-1,0,-x),1,0,x+step),0,-1,-z),0,1,z+step);if(p.length<3)continue;const h=corners(x,z,step);for(const q of [halfplane(p,1,1,x+z+step),halfplane(p,-1,-1,-x-z-step)]){if(q.length<3)continue;const vertex=v=>[v[0],triangleHeight(v[0],v[1],x,z,step,h)+lift,v[1]];for(let j=1;j<q.length-1;j++)tris.push({vertices:[vertex(q[0]),vertex(q[j]),vertex(q[j+1])],color})}}}
 for(const [a,b] of segments){polygon(roadPolygon(a,b,ROAD_HALF),[.61,.59,.53],.10);polygon(roadPolygon(a,b,3.5),[.36,.37,.36],.13);for(const p of [a,b]){const k=p.join(',');if(seen.has(k))continue;seen.add(k);polygon(disc(p,ROAD_HALF),[.61,.59,.53],.10);polygon(disc(p,3.5),[.36,.37,.36],.13)}}
 return tris;
}

export function terrainKind(x,z){if(campusAt(x,z))return 'town';if(bridge(x,z))return 'bridge';if(water(x,z))return 'water';if(pathDistance(x,z)<5)return 'road';return ({2:'sand',3:'wood',4:'moor',5:'town',6:'field',7:'wetland'})[cls(x,z)]||'land'}
export function inCave(){return false}export function inHouse(x,z){return campusAt(x,z)&&Math.abs(x-campus.x)<14&&Math.abs(z-campus.z)<10}
export function daylight(hour){return Math.max(0,Math.min(1,(Math.sin((hour-6)*Math.PI/12)+.12)/.5))}
export function environment(x,z){if(campusAt(x,z))return 'college';const k=cls(x,z);return ({1:'waterfront',2:'beach / dunes',3:'woodland',4:'moorland',5:'town',6:'countryside',7:'wetland'})[k]||'countryside'}
export function zone(x,z){let k=environment(x,z);return k==='woodland'?'forest':k==='moorland'?'mountain':k==='beach / dunes'||k==='waterfront'?'ruins':'hub'}
export function locationName(x,z){if(campusAt(x,z))return 'NORTH DEVON COLLEGE';let t=towns.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<Math.hypot(x-b.x,z-b.z)?a:b);return (Math.hypot(x-t.x,z-t.z)<100?t.label+' · ':'')+environment(x,z).toUpperCase()}
export function sector(x,z){return String.fromCharCode(65+Math.max(0,Math.min(15,Math.floor((x+4096)/512))))+(1+Math.max(0,Math.min(15,Math.floor((z+4096)/512))))}
const colors={water:[.15,.41,.56],bridge:[.62,.60,.52],road:[.48,.47,.43],town:[.57,.56,.51],sand:[.86,.76,.52],wood:[.25,.40,.20],moor:[.48,.43,.31],field:[.48,.58,.29],wetland:[.37,.48,.37],land:[.39,.52,.29]};
export function terrainChunk(cx,cz,step=4){const result=[];for(let x=cx*128;x<(cx+1)*128;x+=step)for(let z=cz*128;z<(cz+1)*128;z+=step){if(x<-4096||x>=4096||z<-4096||z>=4096)continue;let X=x+step/2,Z=z+step/2,k=terrainKind(X,Z),y=ground(X,Z),base=({2:'sand',3:'wood',4:'moor',5:'town',6:'field',7:'wetland'})[cls(X,Z)]||'land',c=colors[k==='road'?base:k];
 if(roadCell(x,z,step)){
  const [a,b,c0,d]=corners(x,z,step),p=[[x,a,z],[x+step,b,z],[x,c0,z+step],[x+step,d,z+step]];
  result.push({vertices:[p[0],p[1],p[2]],color:c},{vertices:[p[1],p[3],p[2]],color:c});
  // Vertical skirts meet the adjoining block terrain; no open gaps at the verge.
  for(const [i,j] of [[0,1],[1,3],[3,2],[2,0]]){const v=p[i],u=p[j],lo=Math.min(v[1],u[1],y)-5,vl=[v[0],lo,v[2]],ul=[u[0],lo,u[2]];result.push({vertices:[v,u,vl],color:c.map(n=>n*.8)},{vertices:[u,ul,vl],color:c.map(n=>n*.8)})}
 }else result.push({x:X,z:Z,y:y-2,w:step,d:step,h:4,color:c});
 if(k==='wood'&&step===4&&pathDistance(X,Z)>VERGE&&((x*17+z*31)&31)===0){result.push({x:X,z:Z,y:y+2,w:.8,d:.8,h:4,color:[.28,.21,.13]},{x:X,z:Z,y:y+4,w:3.4,d:3.4,h:3,color:[.18,.32,.17]})}
 }return result.concat(roadMesh(cx,cz,step))}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
const {x:cx,z:cz}=campus,y=campusHeight;
block(cx,y-.2,cz,48,.4,40,[.48,.49,.47]);
block(cx,y+2.5,cz-10,28,5,.5,[.68,.65,.58],true);
for(const s of [-1,1]){block(cx+s*14,y+2.5,cz,.5,5,20,[.68,.65,.58],true);block(cx+s*9,y+2.5,cz+10,10,5,.5,[.68,.65,.58],true);block(cx+s*9,y+3,cz+10.3,6,2,.15,[.35,.62,.72])}
block(cx,y+5.1,cz,29,.5,21,[.20,.31,.36]);
for(const p of campusPoints){block(p.x,y+.45,p.z,1.4,.9,1.4,p.id==='exhibition'?[.36,.76,.92]:[.85,.65,.26]);block(p.x,y+1.1,p.z,.6,.4,.6,[.95,.93,.76])}
for(const s of sites)block(s.x,surface(s.x,s.z)+.2,s.z,2,.4,2,[.45,.48,.43]);
for(const s of interactions)block(s.x,surface(s.x,s.z)+.45,s.z,.8,.9,.8,s.color);
export function canMove(x,z){return Math.abs(x)<4094&&Math.abs(z)<4094&&(campusAt(x,z)||!water(x,z)||bridge(x,z))&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}
