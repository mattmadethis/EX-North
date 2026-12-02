// Stylised North Devon: north is negative Z; west is negative X.
// Hand-authored geography, not survey data. Coordinates are compressed for walking.
export const bounds=256,spawn={x:26,z:38},solids=[],blocks=[],houses=[],signs=[],caveRoof=new Set();
export const towns=[
{id:'barnstaple',label:'Barnstaple',x:26,z:38},{id:'braunton',label:'Braunton',x:-34,z:-12},
{id:'ilfracombe',label:'Ilfracombe',x:-22,z:-155},{id:'woolacombe',label:'Woolacombe',x:-100,z:-111},
{id:'croyde',label:'Croyde',x:-108,z:-52},{id:'saunton',label:'Saunton Sands',x:-112,z:-23},
{id:'combe',label:'Combe Martin',x:47,z:-139},{id:'bideford',label:'Bideford',x:-115,z:122},
{id:'appledore',label:'Appledore',x:-106,z:65},{id:'westward',label:'Westward Ho!',x:-150,z:85},
{id:'lynton',label:'Lynton',x:167,z:-127},{id:'exmoor',label:'Exmoor',x:174,z:-36}];
const by=id=>towns.find(t=>t.id===id),pt=id=>{let t=by(id);return [t.x,t.z]};
export const routes={
a361:[pt('barnstaple'),[14,22],[-8,6],pt('braunton'),[-22,-50],[-16,-90],pt('ilfracombe')],
coast:[pt('braunton'),[-74,-28],pt('croyde'),[-91,-78],pt('woolacombe'),[-63,-124],pt('ilfracombe')],
a399:[pt('ilfracombe'),[8,-142],pt('combe'),[61,-104],[57,-45],[48,5],pt('barnstaple')],
a39west:[pt('barnstaple'),[16,55],[-15,78],[-57,99],[-90,111],pt('bideford')],
a39east:[pt('barnstaple'),[65,29],[99,8],[139,-8],pt('exmoor'),[183,-82],pt('lynton')],
coastEast:[pt('combe'),[89,-128],[126,-120],pt('lynton')],
saunton:[pt('braunton'),[-75,-13],pt('saunton'),pt('croyde')],
bidefordCoast:[pt('bideford'),[-108,96],pt('appledore'),[-128,71],pt('westward'),[-145,112],pt('bideford')]
};
export const sites=[{...by('croyde'),id:'forest',label:'Croyde coast',color:[.35,1,.65]},{id:'cave',label:'Combe Martin cave',x:61,z:-151,color:[.55,.65,1]},{...by('exmoor'),id:'mountain',label:'Exmoor',color:[.8,.95,1]},{...by('bideford'),id:'ruins',label:'Bideford',color:[1,.65,.25]}];
routes.cave=[pt('combe'),[53,-145],[61,-145],[61,-151]];
export const interactions=sites.map(s=>({...s,x:s.x+2,z:s.z+2}));
let seed=417;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
function distance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
function lineDistance(x,z,line){let d=Infinity;for(let i=1;i<line.length;i++)d=Math.min(d,distance(x,z,line[i-1],line[i]));return d}
export function pathDistance(x,z){return Math.min(...Object.values(routes).map(r=>lineDistance(x,z,r)))}
// Coastline polygon runs around the peninsula, estuary mouth and southern coast.
export const land=[[-256,256],[-256,166],[-194,143],[-164,109],[-157,65],[-137,39],[-128,8],[-135,-31],[-128,-65],[-116,-88],[-116,-119],[-86,-145],[-56,-160],[-25,-178],[12,-169],[48,-157],[76,-153],[116,-159],[165,-147],[206,-148],[256,-138],[256,256]];
function inside(x,z,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes}return yes}
export const taw=[[-139,39],[-101,39],[-71,37],[-34,39],[5,35],[27,25],[60,14],[110,16],[165,30],[256,48]];
export const torridge=[[-139,39],[-120,58],[-125,81],[-128,108],[-116,137],[-98,171],[-88,211],[-67,256]];
export function water(x,z){if(!inside(x,z,land))return true;return lineDistance(x,z,taw)<(x<-65?9:4.4)||lineDistance(x,z,torridge)<(z<80?6:3.7)}
export function bridge(x,z){return water(x,z)&&pathDistance(x,z)<3.8&&inside(x,z,land)}
export function terrainKind(x,z){if(bridge(x,z))return 'bridge';if(water(x,z))return 'water';if(pathDistance(x,z)<2.8)return 'road';if(towns.some(t=>Math.hypot(x-t.x,z-t.z)<9&&t.id!=='exmoor'))return 'town';if((x<-95&&z<-12&&z>-125)||(x<-145&&z>55&&z<100)){if(lineDistance(x,z,land)<12)return 'sand'}return 'land'}
export function ground(x,z){if(bridge(x,z))return .4;if(water(x,z))return -1.4;let h=Math.max(0,(x-70)/9)*Math.max(0,1-Math.abs(z+35)/205);let hills=(Math.sin(x*.045)*Math.cos(z*.037)+1)*1.6;let near=Math.min(lineDistance(x,z,taw),lineDistance(x,z,torridge));let flat=Math.min(1,near/18);if(towns.some(t=>t.id!=='exmoor'&&Math.hypot(x-t.x,z-t.z)<13))return .35;return Math.round((h+hills*flat)*2)/2}
export function surface(x,z){return ground(Math.floor(x/4)*4+2,Math.floor(z/4)*4+2)}
export function inCave(x,z){return x>57&&x<66&&z<-145&&z>-156}
export function inHouse(x,z){return houses.some(h=>Math.abs(x-h.x)<h.w/2-.2&&Math.abs(z-h.z)<h.d/2-.2)}
export function daylight(hour){return Math.max(0,Math.min(1,(Math.sin((hour-6)*Math.PI/12)+.12)/.5))}
export function zone(x,z){if(inCave(x,z))return 'cave';if(x>100&&z<40)return 'mountain';if(x<-70&&z>55)return 'ruins';if(x<-65&&z<15)return 'forest';return 'hub'}
export function locationName(x,z){if(inCave(x,z))return 'COMBE MARTIN CAVE';let t=towns.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<Math.hypot(x-b.x,z-b.z)?a:b);return Math.hypot(x-t.x,z-t.z)<18?t.label.toUpperCase():x>100&&z<40?'EXMOOR': 'NORTH DEVON COUNTRYSIDE'}
const colors={water:[.16,.43,.54],bridge:[.62,.59,.49],road:[.53,.49,.42],town:[.58,.56,.49],sand:[.83,.75,.54],land:[.39,.51,.28]};
for(let x=-bounds;x<bounds;x+=4)for(let z=-bounds;z<bounds;z+=4){let X=x+2,Z=z+2,k=terrainKind(X,Z),y=ground(X,Z),c=colors[k];block(X,y-.8,Z,4,1.6,4,k==='land'?c.map(v=>v*(.87+rand()*.24)):c)}
// Low-cost terrain landmarks and a few cottages; detailed towns are Stage 2.5.
function free(x,z,margin=5){return !water(x,z)&&pathDistance(x,z)>margin&&sites.every(s=>Math.hypot(x-s.x,z-s.z)>5)&&solids.every(b=>Math.abs(x-b.x)>b.w/2+2||Math.abs(z-b.z)>b.d/2+2)}
for(let i=0;i<850;i++){let x=rand()*480-240,z=rand()*480-240;if(!free(x,z,6)||towns.some(t=>Math.hypot(x-t.x,z-t.z)<16)||terrainKind(x,z)==='sand'||x>110&&z<40)continue;let y=surface(x,z),h=3+rand()*4;block(x,y+h/2,z,.8,h,.8,[.34,.24,.15],true);block(x,y+h,z,3,2.5,3,[.22,.38,.19]);block(x,y+h+1.5,z,2,1.4,2,[.30,.47,.24])}
for(const t of towns.filter(t=>t.id!=='exmoor'&&t.id!=='saunton'))for(const [dx,dz] of [[-8,-8],[8,-8],[-8,8],[8,8],[0,12]]){let x=t.x+dx,z=t.z+dz;if(!free(x,z,7)||[-3,3].some(a=>[-3,3].some(b=>water(x+a,z+b)||pathDistance(x+a,z+b)<3.2)))continue;let y=surface(x,z),wall=[.73,.69,.56],roof=[.42,.26,.20];houses.push({x,z,w:6,d:6,facing:1});for(const side of [-1,1])block(x+side*3,y+1.5,z,.4,3,6,wall,true);block(x,y+1.5,z-3,6,3,.4,wall,true);for(const side of [-1,1])block(x+side*2,y+1.5,z+3,2,3,.4,wall,true);block(x,y+2.8,z+3,2,.4,.4,wall);for(let r=0;r<4;r++)block(x,y+3.2+r*.4,z,7-r*1.5,.45,7,roof)}
// Small coastal rock outcrop with a walkable carved passage.
for(let x=54;x<70;x+=2)for(let z=-162;z<-140;z+=2){let X=x+1,Z=z+1;if(water(X,Z))continue;let h=Math.floor(Math.max(0,1-Math.hypot((X-62)/10,(Z+151)/13))*14);if(h<2)continue;let y=surface(X,Z);if(pathDistance(X,Z)<3.5||inCave(X,Z)){if(h>3.5)block(X,y+(h+3.5)/2,Z,2,h-3.5,2,[.29,.31,.33])}else block(X,y+h/2,Z,2,h,2,[.31,.32,.34],true)}
for(const s of sites)block(s.x,surface(s.x,s.z)+.2,s.z,2,.4,2,[.45,.48,.43]);
for(const s of interactions)block(s.x,surface(s.x,s.z)+.45,s.z,.8,.9,.8,s.color);
export function canMove(x,z){return Math.abs(x)<bounds-2&&Math.abs(z)<bounds-2&&(!water(x,z)||bridge(x,z))&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}
