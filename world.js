export const bounds=120,spawn={x:0,z:0},solids=[],blocks=[];
export const sites=[{id:'forest',x:0,z:-100,color:[.35,1,.65],label:'Forest'},{id:'cave',x:100,z:0,color:[.55,.65,1],label:'Cavern'},{id:'mountain',x:0,z:100,color:[.8,.95,1],label:'Mountain'},{id:'ruins',x:-100,z:0,color:[1,.65,.25],label:'Ruins'}];
export const routes={forest:[[0,0],[0,-18],[-12,-35],[-19,-55],[-12,-78],[0,-100]],cave:[[0,0],[18,0],[35,12],[55,17],[71,6],[80,0],[89,3],[100,3],[100,0]],mountain:[[0,0],[0,18],[13,37],[18,57],[9,79],[0,100]],ruins:[[0,0],[-18,0],[-35,-14],[-57,-17],[-79,-8],[-100,0]]};
export const signs=[];
export const houses=[];
export const caveRoof=new Set();
export const interactions=sites.map(s=>({...s,x:s.x+(s.x===0?3:0),z:s.z+(s.z===0?3:0)}));
let seed=417;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
function segmentDistance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export function pathDistance(x,z){let d=Infinity;for(const points of Object.values(routes))for(let i=1;i<points.length;i++)d=Math.min(d,segmentDistance(x,z,points[i-1],points[i]));return d}
export function zone(x,z,previous='hub'){const r=Math.max(Math.abs(x),Math.abs(z));if(r<(previous==='hub'?48:45))return 'hub';if(previous!=='hub'&&r<48)return previous;return Math.abs(x)>Math.abs(z)?(x>0?'cave':'ruins'):(z>0?'mountain':'forest')}
export function ground(x,z){return Math.max(0,Math.min(19,(z-47)*.36))*Math.max(0,1-Math.abs(x)/66)}
export function surface(x,z){return ground(Math.floor(x/2)*2+1,Math.floor(z/2)*2+1)}
const palettes={hub:[.42,.52,.39],forest:[.22,.37,.18],cave:[.25,.29,.34],mountain:[.62,.72,.77],ruins:[.49,.40,.26]};
for(let x=-bounds;x<bounds;x+=2)for(let z=-bounds;z<bounds;z+=2){let X=x+1,Z=z+1,k=zone(X,Z),y=surface(X,Z),p=palettes[k],road=pathDistance(X,Z)<2.6,hub=Math.hypot(X,Z)<9;block(X,y-.8,Z,2,1.6,2,hub?[.55,.58,.49]:road?[.72,.54,.30]:p.map(v=>v*(.85+rand()*.25)))}
function free(x,z,margin=5){return pathDistance(x,z)>margin&&sites.every(s=>Math.hypot(x-s.x,z-s.z)>6)&&solids.every(b=>Math.abs(x-b.x)>b.w/2+1||Math.abs(z-b.z)>b.d/2+1)}
// Village: walk-in cottages, open doorways, furnished interiors and roof geometry.
const cottageSites=[[-13,-10],[13,-10],[-14,12],[14,13],[-27,9],[27,-10],[4,-31],[-6,31]];
for(let i=0;i<cottageSites.length;i++){
 const [x,z]=cottageSites[i],facing=z<0?1:-1,width=7,depth=6;
 if(pathDistance(x,z)<5)continue;
 const wall=i%3===0?[.72,.62,.44]:i%3===1?[.76,.72,.57]:[.57,.59,.48],wood=[.36,.24,.15],roof=i%2?[.45,.24,.18]:[.29,.33,.30];
 houses.push({x,z,w:width,d:depth,facing});
 block(x,.06,z,width,.12,depth,[.52,.42,.29]);
 // Two full side walls, back wall, front split around a two-unit doorway.
 for(const side of [-1,1]){block(x+side*3.5,1.5,z,.4,3,6.4,wall,true);block(x+side*3.49,3.15,z,.55,.3,6.5,wood);}
 block(x,1.5,z-facing*3,7,3,.4,wall,true);
 for(const side of [-1,1]){block(x+side*2.25,1.5,z+facing*3,2.5,3,.4,wall,true);block(x+side*2.3,1.65,z+facing*3.23,.85,.85,.08,[.32,.51,.56]);}
 block(x,2.8,z+facing*3,2, .4,.4,wood);
 for(let r=0;r<4;r++)block(x,3.2+r*.45,z,8-r*1.8,.48,7.2,roof);
 block(x+2,4.2,z-1,.8,2,.8,[.46,.40,.34]);
 // Table, bench and bed: small furnishings kept away from the doorway and centre aisle.
 block(x-2.2,.55,z-facing*1.7,1.25,1.1,.9,wood,true);
 block(x+2.25,.35,z-facing*1.3,1.2,.7,2,[.52,.39,.26],true);
 block(x+2.25,.73,z-facing*1.3,1.1,.15,1.7,[.68,.33,.23]);
 block(x,.18,z+facing*4,2,.36,2,[.49,.46,.38]);
}
export function inCave(x,z){return caveRoof.has((Math.floor(x/2)*2+1)+','+(Math.floor(z/2)*2+1))}
export function inHouse(x,z){return houses.some(h=>Math.abs(x-h.x)<h.w/2-.2&&Math.abs(z-h.z)<h.d/2-.2)}
export function daylight(hour){return Math.max(0,Math.min(1,(Math.sin((hour-6)*Math.PI/12)+.12)/.5))}
// Woodland: layered canopies, tall trunks, understory and clear winding trail.
for(let i=0;i<1050;i++){let x=rand()*190-95,z=-46-rand()*69;if(zone(x,z)!=='forest'||!free(x,z,4.5))continue;let h=5+Math.floor(rand()*7),w=3+rand()*3;block(x,h/2,z,1,h,1,[.29,.19,.12],true);block(x,h-1,z,w,3,w,[.12,.28,.15]);block(x,h+1,z,w*.75,2,w*.75,[.18,.37,.19]);block(x,h+2.5,z,w*.45,1,w*.45,[.26,.44,.21]);if(rand()<.45)block(x+1.4,.35,z,1.2,.7,1.2,[.23,.42,.22])}
// Continuous stepped mountain mass with carved irregular passage and chamber.
const tunnel=[[76,0],[80,0],[89,3],[100,3],[100,0]];
function caveDistance(x,z){let d=Infinity;for(let i=1;i<tunnel.length;i++)d=Math.min(d,segmentDistance(x,z,tunnel[i-1],tunnel[i]));return d}
for(let x=66;x<118;x+=2)for(let z=-34;z<36;z+=2){
 const X=x+1,Z=z+1,radial=Math.hypot((X-99)/33,(Z-2)/32);
 const height=Math.floor(Math.max(0,(1-radial+.045*Math.sin(X*.65)+.035*Math.cos(Z*.83))*34)/2)*2;
 if(height<2)continue;
 const chamber=Math.hypot((X-101)/10,(Z-2)/8)<1;
 const passage=X<104&&X>71&&caveDistance(X,Z)<(X<83?2.8:3.5);
 const voidHeight=chamber?7+Math.floor(2*Math.cos(Z*.4)):3.2+Math.floor(1.4*(1+Math.sin(X*.48+Z*.36)));
 const color=[.24+rand()*.06,.27+rand()*.05,.30+rand()*.05];
 if(chamber||passage){if(height>voidHeight){block(X,(height+voidHeight)/2,Z,2,height-voidHeight,2,color);caveRoof.add(X+','+Z);}}
 else if(pathDistance(X,Z)>2.4){block(X,height/2,Z,2,height,2,color,true);}
 else if(X<76&&height>4){block(X,(height+4)/2,Z,2,height-4,2,color);caveRoof.add(X+','+Z);}
}
for(const [x,z,h] of [[87,-2,1.8],[92,7,2.4],[99,-5,3.2],[106,6,2.2],[103,-4,1.5]]){block(x,h/2,z,.65,h,.65,[.24,.67,.82]);block(x+.8,.55,z+.5,.45,1.1,.45,[.42,.84,.93])}
for(let i=0;i<100;i++){let x=48+rand()*28,z=rand()*70-35;if(zone(x,z)!=='cave'||!free(x,z,5))continue;let h=1+rand()*4;block(x,h/2,z,2,h,2,[.32,.33,.32],true)}
// Mountain: high ridge, stepped snow-capped peaks and uncluttered winding ascent.
for(let i=0;i<300;i++){let x=rand()*170-85,z=52+rand()*63;if(zone(x,z)!=='mountain'||!free(x,z,6))continue;let y=surface(x,z),h=4+rand()*17,w=3+rand()*4;block(x,y+h/2,z,w,h,w,[.38,.48,.53],true);block(x,y+h+.6,z,w*.83,1.2,w*.83,[.88,.94,.97]);}
 // Ruins: courtyards, broken perimeter walls and large colonnade.
for(let x=-114;x<=-65;x+=3)for(const z of [-17,17]){if(!free(x,z,4))continue;let h=2+Math.floor(rand()*5);block(x,h/2,z,2.8,h,2,[.55,.43,.30],true);if(rand()<.4)block(x,h+.3,z,3,.6,2.3,[.38,.43,.24])}
for(const x of [-90,-96,-104,-110])for(const z of [-5,5]){if(pathDistance(x,z)<3)continue;block(x,3,z,1.7,6,1.7,[.66,.52,.36],true);block(x,6.25,z,2.2,.5,2.2,[.76,.62,.42]);if(x===-96||x===-110)block(x,6.8,0,2,1,12,[.60,.46,.32])}
for(let i=0;i<70;i++){let x=-62-rand()*53,z=rand()*46-23;if(zone(x,z)!=='ruins'||!free(x,z,5))continue;let h=1+rand()*3;block(x,h/2,z,2,h,2,[.52,.40,.28],true)}
for(const s of sites){const y=surface(s.x,s.z);block(s.x,y+.2,s.z,2,.4,2,[.45,.48,.43])}
for(const s of interactions)block(s.x,surface(s.x,s.z)+.45,s.z,.8,.9,.8,s.color);
export function canMove(x,z){return Math.abs(x)<bounds-.4&&Math.abs(z)<bounds-.4&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}
