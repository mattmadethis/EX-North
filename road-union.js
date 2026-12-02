// Voxel Worlds: polygon-buffer union via exact planar scanline arrangement.
// Every slab has fixed edge ordering. Overlapping intervals are merged BEFORE
// triangulation, so the final road is a single coverage, including T junctions.
const EPS=1e-7, cross=(ax,az,bx,bz)=>ax*bz-az*bx;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const key=p=>p.join(',');
export function prepareRoads(input){
 const lines=input.map(l=>l.filter((p,i)=>!i||dist(p,l[i-1])>EPS)).filter(l=>l.length>1);
 const counts=new Map();for(const l of lines)for(const p of l)counts.set(key(p),(counts.get(key(p))||0)+1);
 const segments=[];for(const l of lines)for(let i=1;i<l.length;i++)segments.push([l[i-1],l[i],l]);
 const connectors=[],protectedNodes=new Set();
 // Join only very short gaps in the direction of travel. Don't connect parallel roads indiscriminately.
 for(const l of lines)for(const end of [0,l.length-1]){
  const p=l[end],q=l[end===0?1:end-1];if(counts.get(key(p))>1)continue;
  let best=null;const dx=p[0]-q[0],dz=p[1]-q[1],norm=Math.hypot(dx,dz);
  for(const [a,b,other] of segments){if(other===l)continue;
   const ux=b[0]-a[0],uz=b[1]-a[1],ll=ux*ux+uz*uz;
   const t=Math.max(0,Math.min(1,((p[0]-a[0])*ux+(p[1]-a[1])*uz)/ll)),v=[a[0]+t*ux,a[1]+t*uz],d=dist(p,v);
   if(d>12||d<EPS){if(d<EPS){protectedNodes.add(key(a));protectedNodes.add(key(b));}continue}
   if((dx*(v[0]-p[0])+dz*(v[1]-p[1]))/(norm*d)<.45)continue;
   if(!best||d<best.d)best={d,v,a,b};
  }
  if(best){connectors.push([p,best.v]);protectedNodes.add(key(best.a));protectedNodes.add(key(best.b));}
 }
 // Round internal corners gently, keeping all shared nodes and connection targets.
 const rounded=lines.map(l=>{const out=[l[0]];for(let i=1;i<l.length-1;i++){
  const a=l[i-1],b=l[i],c=l[i+1],d=dist(a,b),e=dist(b,c),r=Math.min(6,d*.3,e*.3);
  if(counts.get(key(b))>1||protectedNodes.has(key(b))||r<1){out.push(b);continue}
  const p=[b[0]+(a[0]-b[0])*r/d,b[1]+(a[1]-b[1])*r/d],q=[b[0]+(c[0]-b[0])*r/e,b[1]+(c[1]-b[1])*r/e];
  for(let j=0;j<=4;j++){let t=j/4,u=1-t;out.push([u*u*p[0]+2*u*t*b[0]+t*t*q[0],u*u*p[1]+2*u*t*b[1]+t*t*q[1]])}
 }out.push(l[l.length-1]);return out});
 return {lines:rounded.concat(connectors),connectors:connectors.length};
}
function clip(poly,axis,bound,sign){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=(a[axis]-bound)*sign,db=(b[axis]-bound)*sign,ia=da>=-EPS,ib=db>=-EPS;if(ia)out.push(a);if(ia!==ib){const t=da/(da-db);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out;
}
function clipBox(poly,x0,z0,x1,z1){for(const [a,b,s] of [[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){poly=clip(poly,a,b,s);if(poly.length<3)return []}return poly}
function signedArea(p){let a=0;for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length];a+=q[0]*r[1]-q[1]*r[0]}return a/2}
function capsule(a,b,r){
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),p=[];
 // Two semicircles in the mathematical buffer; never drawn as separate layers.
 for(let i=0;i<=8;i++){const t=angle-Math.PI/2+i*Math.PI/8;p.push([b[0]+r*Math.cos(t),b[1]+r*Math.sin(t)])}
 for(let i=0;i<=8;i++){const t=angle+Math.PI/2+i*Math.PI/8;p.push([a[0]+r*Math.cos(t),a[1]+r*Math.sin(t)])}
 return p;
}
export function unionTriangles(polygons,x0,z0,x1,z1,grid=8){
 const polys=polygons.map(p=>clipBox(p,x0,z0,x1,z1)).filter(p=>p.length>=3&&Math.abs(signedArea(p))>EPS);
 if(!polys.length)return [];
 const edges=[],events=[x0,x1];for(let x=Math.ceil(x0/grid)*grid;x<x1;x+=grid)events.push(x);
 for(const p of polys){const es=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length];events.push(a[0]);if(Math.abs(a[0]-b[0])<EPS)continue;if(a[0]>b[0])[a,b]=[b,a];const m=(b[1]-a[1])/(b[0]-a[0]),e={l:a[0],r:b[0],m,k:a[1]-m*a[0]};es.push(e);edges.push(e)}p.edges=es}
 // Every crossing of non-vertical boundary edges becomes an event.
 for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){const a=edges[i],b=edges[j],lo=Math.max(a.l,b.l),hi=Math.min(a.r,b.r),dm=a.m-b.m;if(hi-lo<EPS||Math.abs(dm)<EPS)continue;const x=(b.k-a.k)/dm;if(x>lo+EPS&&x<hi-EPS)events.push(x)}
 events.sort((a,b)=>a-b);const xs=events.filter((x,i)=>!i||x-events[i-1]>EPS),tris=[],at=(e,x)=>Math.max(z0,Math.min(z1,e.m*x+e.k));
 function emit(a,b,low,high){
  const p=[[a,at(low,a)],[b,at(low,b)],[b,at(high,b)],[a,at(high,a)]];
  if(Math.abs(signedArea(p))<EPS)return;
  // Subdivide longitudinally as well so the elevation interpolation stays local.
  const min=Math.min(...p.map(v=>v[1])),max=Math.max(...p.map(v=>v[1]));
  for(let z=Math.floor(min/grid)*grid;z<max-EPS;z+=grid){const q=clip(clip(p,1,z,1),1,z+grid,-1);for(let i=1;i<q.length-1;i++){const t=[q[0],q[i],q[i+1]];if(Math.abs(signedArea(t))>EPS)tris.push(t)}}
 }
 for(let i=1;i<xs.length;i++){const a=xs[i-1],b=xs[i];if(b-a<EPS)continue;const mid=(a+b)/2,intervals=[];
  for(const p of polys){const es=p.edges.filter(e=>e.l<mid&&e.r>mid).sort((u,v)=>at(u,mid)-at(v,mid));if(es.length>=2)intervals.push({low:es[0],high:es[es.length-1]})}
  intervals.sort((u,v)=>at(u.low,mid)-at(v.low,mid));let merged=null;
  for(const v of intervals){if(!merged){merged={...v};continue}if(at(v.low,mid)<=at(merged.high,mid)+EPS){if(at(v.high,mid)>at(merged.high,mid))merged.high=v.high}else{emit(a,b,merged.low,merged.high);merged={...v}}}
  if(merged)emit(a,b,merged.low,merged.high);
 }
 return tris;
}
export function buildRoadUnion(lines,r=2.8,size=128){
 const bins=new Map(),cache=new Map();for(const l of lines)for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i];if(dist(a,b)<EPS)continue;const p=capsule(a,b,r);
  for(let x=Math.floor((Math.min(a[0],b[0])-r)/size);x<=Math.floor((Math.max(a[0],b[0])+r)/size);x++)for(let z=Math.floor((Math.min(a[1],b[1])-r)/size);z<=Math.floor((Math.max(a[1],b[1])+r)/size);z++){const k=x+','+z;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(p)}}
 return {keys:[...bins.keys()],mesh(cx,cz){const k=cx+','+cz;if(!cache.has(k))cache.set(k,unionTriangles(bins.get(k)||[],cx*size,cz*size,(cx+1)*size,(cz+1)*size,8));return cache.get(k)}};
}
