// Stylised North Devon: north is negative Z; west is negative X.
// Hand-authored geography, not survey data. Coordinates are compressed for walking.
export const bounds=1024,spawn={x:104,z:152},solids=[],blocks=[],houses=[],signs=[],caveRoof=new Set();
export const towns=[
{id:'barnstaple',label:'Barnstaple',x:26,z:38},{id:'braunton',label:'Braunton',x:-34,z:-12},
{id:'ilfracombe',label:'Ilfracombe',x:-22,z:-155},{id:'woolacombe',label:'Woolacombe',x:-100,z:-111},
{id:'croyde',label:'Croyde',x:-108,z:-52},{id:'saunton',label:'Saunton Sands',x:-112,z:-23},
{id:'combe',label:'Combe Martin',x:47,z:-139},{id:'bideford',label:'Bideford',x:-151,z:146},
{id:'appledore',label:'Appledore',x:-142,z:77},{id:'westward',label:'Westward Ho!',x:-186,z:103},
{id:'lynton',label:'Lynton',x:167,z:-127},{id:'exmoor',label:'Exmoor',x:174,z:-36}];
towns.push({id:'mortehoe',label:'Mortehoe',x:-98,z:-136},{id:'lee',label:'Lee',x:-62,z:-151},{id:'fremington',label:'Fremington',x:-44,z:66},{id:'chivenor',label:'Chivenor',x:-43,z:13},{id:'muddiford',label:'Muddiford',x:28,z:-47},{id:'shirwell',label:'Shirwell',x:68,z:-31},{id:'parracombe',label:'Parracombe',x:135,z:-83});
const by=id=>towns.find(t=>t.id===id),pt=id=>{let t=by(id);return [t.x,t.z]};
export const routes={
a361:[pt('barnstaple'),[14,22],[-8,6],pt('braunton'),[-22,-50],[-16,-90],pt('ilfracombe')],
coast:[pt('braunton'),[-74,-28],pt('croyde'),[-91,-78],pt('woolacombe'),[-63,-124],pt('ilfracombe')],
a399:[pt('ilfracombe'),[8,-142],pt('combe'),[61,-104],[57,-45],[48,5],pt('barnstaple')],
a39west:[pt('barnstaple'),[16,55],[-15,78],[-57,99],[-90,111],[-126,128],pt('bideford')],
a39east:[pt('barnstaple'),[65,29],[99,8],[139,-8],pt('exmoor'),[183,-82],pt('lynton')],
coastEast:[pt('combe'),[89,-128],[126,-120],pt('lynton')],
saunton:[pt('braunton'),[-75,-13],pt('saunton'),pt('croyde')],
bidefordCoast:[pt('bideford'),[-151,111],pt('appledore'),[-164,82],pt('westward'),[-178,132],pt('bideford')]
};
export const sites=[{...by('croyde'),id:'forest',label:'Croyde coast',color:[.35,1,.65]},{id:'cave',label:'Combe Martin cave',x:61,z:-151,color:[.55,.65,1]},{...by('exmoor'),id:'mountain',label:'Exmoor',color:[.8,.95,1]},{...by('bideford'),id:'ruins',label:'Bideford',color:[1,.65,.25]}];
routes.cave=[pt('combe'),[53,-145],[61,-145],[61,-151]];
routes.localNorth=[pt('woolacombe'),pt('mortehoe'),pt('lee'),pt('ilfracombe')];routes.localTaw=[pt('braunton'),pt('chivenor'),[14,22],pt('barnstaple')];routes.localSouth=[pt('barnstaple'),pt('fremington'),[-90,85],[-126,110],pt('bideford')];routes.localEast=[pt('barnstaple'),pt('shirwell'),pt('muddiford'),[-16,-90]];routes.localExmoor=[pt('shirwell'),[100,-50],pt('parracombe'),pt('lynton')];
for(const t of towns){t.x*=4;t.z*=4}for(const s of sites){s.x*=4;s.z*=4}for(const r of Object.values(routes))for(const p of r){p[0]*=4;p[1]*=4}
export const interactions=sites.map(s=>({...s,x:s.x+2,z:s.z+2}));
let seed=417;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
function distance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
function lineDistance(x,z,line){let d=Infinity;for(let i=1;i<line.length;i++)d=Math.min(d,distance(x,z,line[i-1],line[i]));return d}
export function pathDistance(x,z){return Math.min(...Object.values(routes).map(r=>lineDistance(x,z,r)))}
// Coastline polygon runs around the peninsula, estuary mouth and southern coast.
export const land=[[-256,256],[-256,193],[-225,158],[-203,123],[-205,90],[-185,59],[-139,39],[-128,8],[-135,-31],[-128,-65],[-116,-88],[-125,-139],[-86,-145],[-56,-163],[-25,-178],[12,-169],[48,-170],[76,-169],[116,-159],[165,-147],[206,-148],[256,-138],[256,256]].map(p=>p.map(v=>v*4));
function inside(x,z,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[c,d]=poly[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes}return yes}
export const taw=[[-139,39],[-112,28],[-80,23],[-55,29],[-25,27],[5,35],[27,25],[44,39],[52,69],[58,100],[75,155],[96,256]].map(p=>p.map(v=>v*4));
export const torridge=[[-139,39],[-125,58],[-123,81],[-130,111],[-137,146],[-132,171],[-116,211],[-106,256]].map(p=>p.map(v=>v*4));
export function water(x,z){if(!inside(x,z,land))return true;return lineDistance(x,z,taw)<(x<-260?34:14)||lineDistance(x,z,torridge)<(z<320?22:13)}
export function bridge(x,z){return water(x,z)&&pathDistance(x,z)<9&&inside(x,z,land)}
export function terrainKind(x,z){if(bridge(x,z))return 'bridge';if(water(x,z))return 'water';if(pathDistance(x,z)<6)return 'road';if(towns.some(t=>Math.hypot(x-t.x,z-t.z)<20&&t.id!=='exmoor'))return 'town';if((x<-380&&z<-48&&z>-500)||(x<-580&&z>220&&z<400)){if(lineDistance(x,z,land)<42)return 'sand'}return 'land'}
export function ground(x,z){if(bridge(x,z))return .4;if(water(x,z))return -1.4;let h=Math.max(0,(x-280)/18)*Math.max(0,1-Math.abs(z+140)/820);let hills=(Math.sin(x*.01125)*Math.cos(z*.00925)+1)*5.5;let near=Math.min(lineDistance(x,z,taw),lineDistance(x,z,torridge));let flat=Math.min(1,near/65);if(towns.some(t=>t.id!=='exmoor'&&Math.hypot(x-t.x,z-t.z)<24))return .35;return Math.round((h+hills*flat)*2)/2}
export function surface(x,z){return ground(Math.floor(x/8)*8+4,Math.floor(z/8)*8+4)}
export function inCave(x,z){return caveRoof.has((Math.floor(x/2)*2+1)+','+(Math.floor(z/2)*2+1))}
export function inHouse(x,z){return houses.some(h=>Math.abs(x-h.x)<h.w/2-.2&&Math.abs(z-h.z)<h.d/2-.2)}
export function daylight(hour){return Math.max(0,Math.min(1,(Math.sin((hour-6)*Math.PI/12)+.12)/.5))}
export function zone(x,z){if(inCave(x,z))return 'cave';if(x>400&&z<160)return 'mountain';if(x<-280&&z>220)return 'ruins';if(x<-260&&z<60)return 'forest';return 'hub'}
export function locationName(x,z){if(inCave(x,z))return 'COMBE MARTIN CAVE';let t=towns.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<Math.hypot(x-b.x,z-b.z)?a:b);return Math.hypot(x-t.x,z-t.z)<45?t.label.toUpperCase():x>400&&z<160?'EXMOOR': 'NORTH DEVON COUNTRYSIDE'}
const colors={water:[.16,.43,.54],bridge:[.62,.59,.49],road:[.53,.49,.42],town:[.58,.56,.49],sand:[.83,.75,.54],land:[.39,.51,.28]};
export const chunkSize=128;
export function terrainChunk(cx,cz){const result=[];for(let x=cx*chunkSize;x<(cx+1)*chunkSize;x+=8)for(let z=cz*chunkSize;z<(cz+1)*chunkSize;z+=8){if(x<-bounds||x>=bounds||z<-bounds||z>=bounds)continue;let X=x+4,Z=z+4,k=terrainKind(X,Z),y=ground(X,Z),c=colors[k],shade=.93+.10*Math.sin(X*17.13+Z*7.37);result.push({x:X,y:y-1.5,z:Z,w:8,h:3,d:8,color:k==='land'?c.map(v=>v*shade):c})}return result}
// Low-cost terrain landmarks and a few cottages; detailed towns are Stage 2.5.
function free(x,z,margin=5){return !water(x,z)&&pathDistance(x,z)>margin&&sites.every(s=>Math.hypot(x-s.x,z-s.z)>5)&&solids.every(b=>Math.abs(x-b.x)>b.w/2+2||Math.abs(z-b.z)>b.d/2+2)}
for(let i=0;i<3600;i++){let x=rand()*1960-980,z=rand()*1960-980;if(!free(x,z,6)||towns.some(t=>Math.hypot(x-t.x,z-t.z)<32)||terrainKind(x,z)==='sand'||x>440&&z<160)continue;let y=surface(x,z),h=3+rand()*4;block(x,y+h/2,z,.8,h,.8,[.34,.24,.15],true);block(x,y+h,z,3,2.5,3,[.22,.38,.19]);block(x,y+h+1.5,z,2,1.4,2,[.30,.47,.24])}
for(const t of towns.filter(t=>t.id!=='exmoor'&&t.id!=='saunton'))for(const [dx,dz] of [[-16,-16],[16,-16],[-16,16],[16,16],[0,24],[-24,0],[24,0]]){let x=t.x+dx,z=t.z+dz;if(!free(x,z,7)||[-3,3].some(a=>[-3,3].some(b=>water(x+a,z+b)||pathDistance(x+a,z+b)<3.2)))continue;let y=surface(x,z),wall=[.73,.69,.56],roof=[.42,.26,.20];houses.push({x,z,w:6,d:6,facing:1});for(const side of [-1,1])block(x+side*3,y+1.5,z,.4,3,6,wall,true);block(x,y+1.5,z-3,6,3,.4,wall,true);for(const side of [-1,1])block(x+side*2,y+1.5,z+3,2,3,.4,wall,true);block(x,y+2.8,z+3,2,.4,.4,wall);for(let r=0;r<4;r++)block(x,y+3.2+r*.4,z,7-r*1.5,.45,7,roof)}
// Small coastal rock outcrop with a walkable carved passage.
const caveSite=sites.find(s=>s.id==='cave');
for(let x=caveSite.x-12;x<caveSite.x+15;x+=2)for(let z=caveSite.z-12;z<caveSite.z+15;z+=2){let X=x+1,Z=z+1;if(water(X,Z))continue;let h=Math.floor(Math.max(0,1-Math.hypot((X-caveSite.x)/14,(Z-caveSite.z)/15))*22);if(h<2)continue;let y=surface(X,Z);if(pathDistance(X,Z)<5||Math.hypot(X-caveSite.x,Z-caveSite.z)<5){if(h>4){block(X,y+(h+4)/2,Z,2,h-4,2,[.29,.31,.33]);caveRoof.add(X+','+Z)}}else block(X,y+h/2,Z,2,h,2,[.31,.32,.34],true)}
for(const s of sites)block(s.x,surface(s.x,s.z)+.2,s.z,2,.4,2,[.45,.48,.43]);
for(const s of interactions)block(s.x,surface(s.x,s.z)+.45,s.z,.8,.9,.8,s.color);
export function canMove(x,z){return Math.abs(x)<bounds-2&&Math.abs(z)<bounds-2&&(!water(x,z)||bridge(x,z))&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}
