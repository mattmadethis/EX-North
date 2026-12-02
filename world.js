export const bounds=80,spawn={x:0,z:0},solids=[],blocks=[];
export const sites=[{id:'forest',x:0,z:-62,color:[.35,1,.65],label:'Forest'},{id:'cave',x:62,z:0,color:[.55,.65,1],label:'Cavern'},{id:'mountain',x:0,z:62,color:[.8,.95,1],label:'Mountain'},{id:'ruins',x:-62,z:0,color:[1,.65,.25],label:'Ruins'}];
export const routes={forest:[[0,0],[0,-12],[-9,-24],[-9,-40],[0,-51],[0,-62]],cave:[[0,0],[12,0],[24,9],[36,9],[45,0],[62,0]],mountain:[[0,0],[0,12],[9,25],[9,42],[0,53],[0,62]],ruins:[[0,0],[-12,0],[-24,-9],[-38,-9],[-49,0],[-62,0]]};
export const signs=sites.map(s=>({label:s.label,id:s.id,x:s.x/62*9+(s.x===0?3:0),z:s.z/62*9+(s.z===0?3:0),y:2.8}));
export const interactions=sites.map(s=>({...s,x:s.x+(s.x===0?3:0),z:s.z+(s.z===0?3:0)}));
let seed=417;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
function segmentDistance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export function pathDistance(x,z){let d=Infinity;for(const points of Object.values(routes))for(let i=1;i<points.length;i++)d=Math.min(d,segmentDistance(x,z,points[i-1],points[i]));return d}
export function zone(x,z,previous='hub'){const r=Math.max(Math.abs(x),Math.abs(z));if(r<(previous==='hub'?15:12))return 'hub';if(previous!=='hub'&&r<15)return previous;return Math.abs(x)>Math.abs(z)?(x>0?'cave':'ruins'):(z>0?'mountain':'forest')}
export function ground(x,z){return Math.max(0,Math.min(12,(z-15)*.24))*Math.max(0,1-Math.abs(x)/44)}
export function surface(x,z){return ground(Math.floor(x/2)*2+1,Math.floor(z/2)*2+1)}
const palettes={hub:[.42,.52,.39],forest:[.22,.37,.18],cave:[.25,.29,.34],mountain:[.62,.72,.77],ruins:[.49,.40,.26]};
for(let x=-bounds;x<bounds;x+=2)for(let z=-bounds;z<bounds;z+=2){let X=x+1,Z=z+1,k=zone(X,Z),y=surface(X,Z),p=palettes[k],road=pathDistance(X,Z)<2.6,hub=Math.hypot(X,Z)<9;block(X,y-.8,Z,2,1.6,2,hub?[.55,.58,.49]:road?[.72,.54,.30]:p.map(v=>v*(.85+rand()*.25)))}
function free(x,z,margin=5){return pathDistance(x,z)>margin&&sites.every(s=>Math.hypot(x-s.x,z-s.z)>6)&&solids.every(b=>Math.abs(x-b.x)>b.w/2+1||Math.abs(z-b.z)>b.d/2+1)}
// Woodland: layered canopies, tall trunks, understory and clear winding trail.
for(let i=0;i<640;i++){let x=rand()*140-70,z=-16-rand()*60;if(zone(x,z)!=='forest'||!free(x,z,4.5))continue;let h=5+Math.floor(rand()*7),w=3+rand()*3;block(x,h/2,z,1,h,1,[.29,.19,.12],true);block(x,h-1,z,w,3,w,[.12,.28,.15]);block(x,h+1,z,w*.75,2,w*.75,[.18,.37,.19]);block(x,h+2.5,z,w*.45,1,w*.45,[.26,.44,.21]);if(rand()<.45)block(x+1.4,.35,z,1.2,.7,1.2,[.23,.42,.22])}
// Cavern: entrance at x=45, actual roof and irregular dark rock walls; open aisle.
for(let x=46;x<=78;x+=2){for(const z of [-8,8]){let h=5+rand()*2;block(x,h/2,z,2,h,2.8,[.16,.19,.25],true);if(x%4===0){block(x,1.2,z*.74,.7,2.4,.7,[.23,.66,.85]);block(x,.5,z*.55,.4,1,.4,[.36,.82,.91])}}block(x,6.1,0,2,2.2,18,[.13,.16,.21]);if(x%4===0)block(x,4.8,3,1,2,1,[.19,.23,.30])}
for(let z=-7;z<=7;z+=2)block(78,3,z,2,6,2,[.18,.21,.27],true);
for(let i=0;i<100;i++){let x=20+rand()*56,z=rand()*100-50;if(zone(x,z)!=='cave'||Math.abs(z)<12||!free(x,z,5))continue;let h=3+rand()*9;block(x,h/2,z,3,h,3,[.26,.29,.34],true)}
// Mountain: high ridge, stepped snow-capped peaks and uncluttered winding ascent.
for(let i=0;i<200;i++){let x=rand()*120-60,z=20+rand()*56;if(zone(x,z)!=='mountain'||!free(x,z,6))continue;let y=surface(x,z),h=3+rand()*13,w=3+rand()*4;block(x,y+h/2,z,w,h,w,[.38,.48,.53],true);block(x,y+h+.6,z,w*.83,1.2,w*.83,[.88,.94,.97]);}
 // Ruins: courtyards, broken perimeter walls and large colonnade.
for(let x=-74;x<=-22;x+=3)for(const z of [-17,17]){if(!free(x,z,4))continue;let h=2+Math.floor(rand()*5);block(x,h/2,z,2.8,h,2,[.55,.43,.30],true);if(rand()<.4)block(x,h+.3,z,3,.6,2.3,[.38,.43,.24])}
for(const x of [-52,-58,-64,-70])for(const z of [-5,5]){block(x,3,z,1.7,6,1.7,[.66,.52,.36],true);block(x,6.25,z,2.2,.5,2.2,[.76,.62,.42]);if(x===-58||x===-70)block(x,6.8,0,2,1,12,[.60,.46,.32])}
for(let i=0;i<70;i++){let x=-18-rand()*58,z=rand()*46-23;if(zone(x,z)!=='ruins'||!free(x,z,5))continue;let h=1+rand()*3;block(x,h/2,z,2,h,2,[.52,.40,.28],true)}
for(const s of sites){const y=surface(s.x,s.z);block(s.x,y+.2,s.z,2,.4,2,[.45,.48,.43])}
for(const s of signs){block(s.x,1.3,s.z,.28,2.6,.28,[.35,.24,.13],true);block(s.x,2.55,s.z,1.6,.65,.45,s.id==='forest'?[.2,.55,.25]:s.id==='cave'?[.28,.45,.75]:s.id==='mountain'?[.65,.8,.85]:[.72,.47,.2])}
for(const s of interactions)block(s.x,surface(s.x,s.z)+.45,s.z,.8,.9,.8,s.color);
export function canMove(x,z){return Math.abs(x)<bounds-.4&&Math.abs(z)<bounds-.4&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}
