import {assignments} from './assignments.js?v=314';
// Geographic prototype: OS Terrain 50 + OpenStreetMap Devon. No external runtime dependencies.
import {busRoutes} from './bus-routes.js?v=313';
import {loadTerrain,worldToGrid,gridToWorld} from './geography.js';
import {prepareRoads,buildRoadUnion} from './road-union.js?v=267';
const data=globalThis.voxelGeography??await fetch('./north-devon-geography.json').then(r=>{if(!r.ok)throw Error('Geography JSON not installed');return r.json()});
const dem=await loadTerrain();
// Indices matched against the original ordered Devon 2026-12-01 extract by OSM ref=A-number.
const aRoadIndices=new Set([1,3,4,5,7,8,13,18,19,33,34,35,47,49,51,58,70,71,72,73,78,81,82,83,84,86,87,91,92,93,95,96,97,99,100,101,102,118,120,129,132,133,140,141,142,147,148,149,150,151,156,160,164,165,166,167,173,175,176,181,182,183,184,185,186,191,192,193,194,195,196,197,198,199,200,206,207,208,209,222,223,224,225,226,227,231,232,233,234,236,237,239,242,244,249,257,258,259,261,262,263,264,265,266,267,268,269,270,271,284,294,296,297,298,299,301,304,305,306,307,308,309,310,318,320,332,335,339,340,341,346,347,348,349,351,352,353,355,360,361,362,363,368,370,371,372,375,388,389,390,391,400,401,403,404,405,409,412,413,415,417,422,423,424,425,426,429,431,432,436,437,447,448,449,452,453,454,455,456,457,458,459,460,461,462,466,467,468,476,479,481,482,483,484,485,486,487,491,494,496,497,498,528,547,557,559,560,562,563,564,565,566,567,570,571,572,576,577,578,579,580,582,583,584,603,604,605,609,612,617,618,627,628,640,642,643,644,645,646,647,650,651,656,657,659,660,661,662,663,664,665,666,667,668,669,670,671,673,677,678,679,692,694,707,717,722,726,731,732,733,734,735,736,738,739,740,745,746,747,753,754,756,757,758,759,760,761,762,763,764,778,781,784,785,787,795,801,807,809,813,816,821,823,825,826,827,828,829,835,836,852,863,864,867,872,873,874,875,877,878,881,882,883,884,887,888,894,895,896,897,898,899,900,901,902,915,916,917,925,926,930,931,932,933,938,939,943,944,946,954,956,957,958,959,960,961,964,965,969,972,974,975,976,977,978,979,980,981,994,995,996,997,1008,1009,1016,1017,1018,1019,1020,1021,1028,1029,1030,1035,1036,1046,1047,1049,1050,1051,1052,1053,1054,1055,1056,1057,1058,1059,1060,1061,1062,1070,1071,1073,1074,1075,1076,1082,1083,1084,1085,1086,1087,1089,1097,1098,1104,1105,1106,1107,1108,1109,1113,1121,1122,1126,1127,1128,1130,1131,1132,1133,1134,1135,1140,1142,1143,1144,1145,1146,1148,1149,1151,1154,1155,1156,1157,1158,1166,1167,1177,1180,1181,1182,1183,1184,1185,1186,1187,1188,1189,1190,1191,1192,1194,1195,1196,1197,1198,1199,1206,1207,1208,1209,1210,1234,1235,1236,1237,1238,1239,1250,1251,1253,1254,1255,1261,1265]);
function selectARoads(lines){if(lines.length!==1276)throw Error('Expected original Devon road extract (1276 lines)');return collegeRoundabout(lines)}

// Handcrafted Sticklepath junction. World-scale interpretation, not surveyed engineering.
export const roundabout={x:723,z:995,r:9,half:2.8};
function collegeRoundabout(lines){
 const removed=new Set([71,72,73,193,194,195,200,258,1199]);
 const base=lines.filter((_,i)=>(aRoadIndices.has(i)||[69,85,1088].includes(i))&&!removed.has(i));
 // Four branches keep their original outer anchors. Extend each to the ring.
 const R=9,c=[723,995],arms=[{angle:-Math.PI/2,anchor:[713,971],via:[720,980]},{angle:0,anchor:[738,988],via:[739,995]},{angle:Math.PI/2,anchor:[737,1009],via:[729,1010]},{angle:Math.PI,anchor:[694,1010],via:[706,1005]}];
 const n=48,ring=Array.from({length:n+1},(_,i)=>i===n?[c[0]+R,c[1]]:[c[0]+R*Math.cos(i*2*Math.PI/n),c[1]+R*Math.sin(i*2*Math.PI/n)]);
 const prepared=prepareRoads(base.concat([[[364,704],[373,707]]])).lines;
 // Insert after automatic gap repair to prevent spurious chords across the island.
 for(const arm of arms){const k=((Math.round(arm.angle*n/(2*Math.PI))%n)+n)%n;prepared.push([arm.anchor,arm.via,ring[k]])}
 prepared.push(ring);return prepared;
}
export const bounds=4096,chunkSize=128,blocks=[],solids=[],houses=[],bridges=[],towns=data.towns,roads=[],coast=data.coast;
// Additional settlement anchors from OS Open Names (British National Grid).
for(const [label,e,n] of [['Georgeham',246480,139820],['Bratton Fleming',264245,137618],['Blackmoor Gate',264652,143161]])if(!towns.some(t=>t.label===label))towns.push({label,...gridToWorld(e,n)});
const harbourOrigin=gridToWorld(252600,147860);
export const ilfracombeHarbour={x:harbourOrigin.x,z:harbourOrigin.z,label:'Ilfracombe Harbour'};
const harbourPads=[{x:harbourOrigin.x-14,z:harbourOrigin.z,w:36,d:8,y:1.5},{x:harbourOrigin.x,z:harbourOrigin.z,w:10,d:12,y:1.5},{x:harbourOrigin.x-30,z:harbourOrigin.z+8,w:12,d:24,y:1.5}];
function harbourPadAt(x,z){return harbourPads.find(p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)}
let quayGrade=null;const quaySteps=[];let belowSurface=null;let landmarkGrade=null;
function cavePadAt(x,z){const p=belowSurface;return p&&Math.abs(x-p.x)<=10&&z>=p.z-14&&z<=p.z+6?p:null}
function quayStepAt(x,z){return quaySteps.find(p=>x>=p.x0&&x<p.x1&&z>=p.z0&&z<p.z1)}
function quayAt(x,z){const q=quayGrade;return q&&z>=q.zMin&&z<=q.zMax&&(x>=q.x-12||(x>=q.x-16&&z>=1816&&z<=1824))&&x<=q.x}
function quayWater(x,z){const q=quayGrade;return q&&z>=q.zMin&&z<=q.zMax&&x>q.x&&x<=q.x+8}
const shelterPads=[],shelterAnchors=[];
function shelterPadAt(x,z){return shelterPads.find(p=>Math.abs(x-p.x)<=6&&z>=p.z-6&&z<p.z+2)}
export const campus={x:706,z:1044,w:48,d:40,label:'North Devon College'};
export const busStation={x:794,z:918,y:1.5,label:'Barnstaple Bus Station'};
export const busBoard={x:busStation.x,z:busStation.z-6,label:'Bus departures'};
function stationAt(x,z){return Math.abs(x-busStation.x)<=12&&Math.abs(z-busStation.z)<=12}
export const spawn={x:campus.x,z:campus.z-17};
export const sites=[{id:'forest',label:'Croyde',x:-730,z:119,color:[.35,1,.65]},{id:'cave',label:'Combe Martin',x:1084,z:-969,color:[.55,.65,1]},{id:'mountain',label:'Exmoor',x:2500,z:-500,color:[.8,.95,1]},{id:'ruins',label:'Bideford',x:-637,z:1826,color:[1,.65,.25]}];
export const interactions=sites.map(s=>({...s,x:s.x+2,z:s.z+2}));
export const campusPoints=[{id:'mission',label:'Information terminal',x:campus.x-8,z:campus.z-2},{id:'studio',label:'Recording studio',x:campus.x-8,z:campus.z+5},{id:'exhibition',label:'Creative Industries exhibition',x:campus.x+8,z:campus.z+5}];
const raster=new Uint8Array(1200*1200);for(let r=0;r<1200;r++)for(const [c,n,k] of data.landuse[r]||[])raster.fill(k,r*1200+c,r*1200+c+n);
const index=(x,z)=>[Math.floor((x+4096)/8192*1200),Math.floor((z+4096)/8192*1200)];
function cls(x,z){let [c,r]=index(x,z);return c<0||r<0||c>=1200||r>=1200?0:raster[r*1200+c]}
function height(x,z){let {e,n}=worldToGrid(x,z);return dem.sample(e,n)}
function landmarkAt(x,z){const g=landmarkGrade;return !!g&&Math.abs(x-g.x)<=g.w/2&&Math.abs(z-g.z)<=g.d/2}
export function water(x,z){if(landmarkAt(x,z))return false;if(cavePadAt(x,z))return false;if(quayStepAt(x,z))return false;if(quayAt(x,z))return false;if(quayWater(x,z))return true;if(harbourPadAt(x,z))return false;const f=waterfront(x,z);if(f)return f.wet;let h=height(x,z);return h===null||h<=0||cls(x,z)===1}
const buckets=new Map();for(const line of roads)for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],seg=[a,b,line,i,Math.max(.6,(height(a[0],a[1])??0)/7.324*1.35),Math.max(.6,(height(b[0],b[1])??0)/7.324*1.35)];for(let x=Math.floor((Math.min(a[0],b[0])-32)/128);x<=Math.floor((Math.max(a[0],b[0])+32)/128);x++)for(let z=Math.floor((Math.min(a[1],b[1])-32)/128);z<=Math.floor((Math.max(a[1],b[1])+32)/128);z++){const k=x+','+z;if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(seg)}}
function distance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
export function pathDistance(x,z){let d=Infinity;for(const [a,b] of buckets.get(Math.floor(x/128)+','+Math.floor(z/128))||[])d=Math.min(d,distance(x,z,a,b));return d}
export function bridge(x,z){return water(x,z)&&height(x,z)!==null&&pathDistance(x,z)<ROAD_HALF&&[[-24,0],[24,0],[0,-24],[0,24]].some(([a,b])=>!water(x+a,z+b))}
const roundaboutHeight=Math.max(.6,(height(roundabout.x,roundabout.z)??0)/7.324*1.35);
const campusHeight=Math.max(2,(height(campus.x,campus.z)??47)/7.324*1.35);
function campusAt(x,z){return Math.abs(x-campus.x)<=24&&Math.abs(z-campus.z)<=20}
export const WATER_LEVEL=0;
function elevation(x,z){if(stationAt(x,z))return busStation.y;if(campusAt(x,z))return campusHeight;const f=waterfront(x,z);if(f){if(f.wet)return WATER_LEVEL;const edge=f.t< f.b.len/2?f.b.start:f.b.end;return edge}if(water(x,z))return WATER_LEVEL;let h=Math.max(0,height(x,z)/7.324*1.35);let d=Math.max(Math.abs(x-campus.x)-24,Math.abs(z-campus.z)-20);if(d<24)h=campusHeight+(h-campusHeight)*Math.max(0,d/24);return h}
export function ground(x,z){const cave=cavePadAt(x,z);if(cave)return cave.y;if(landmarkAt(x,z))return landmarkGrade.y;const stair=quayStepAt(x,z);if(stair)return stair.y-.10;if(quayAt(x,z))return quayGrade.y-.24;if(quayWater(x,z))return 0;const h=harbourPadAt(x,z);if(h)return h.y;const p=shelterPadAt(x,z);return p?p.y:Math.round(elevation(x,z)*2)/2}
// Continuous road verges use the same triangular interpolation for physics and geometry.
const ROAD_HALF=2.8,VERGE=12;
function roadCell(x,z,step){return pathDistance(x+step/2,z+step/2)<VERGE+step*.72&&!campusAt(x+step/2,z+step/2)}
// Engineering profile: road elevation comes from the nearest centreline point,
// not from the natural terrain under the left/right edge.
function roadProfile(x,z){let best=null;for(const [a,b,line,i,ya,yb] of buckets.get(Math.floor(x/128)+','+Math.floor(z/128))||[]){const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz;if(l2<1e-8)continue;const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/l2)),px=a[0]+t*dx,pz=a[1]+t*dz,d=Math.hypot(x-px,z-pz);if(!best||d<best.d){best={d,y:ya+(yb-ya)*t}}}if(best){const radius=Math.hypot(x-roundabout.x,z-roundabout.z),blend=Math.max(0,Math.min(1,(radius-15)/14));best.y=roundaboutHeight*(1-blend)+best.y*blend}return best}
function cornerHeight(x,z){const p=roadProfile(x,z),h=elevation(x,z);if(Math.hypot(x-roundabout.x,z-roundabout.z)<roundabout.r-roundabout.half)return roundaboutHeight-.05;if(!p||p.d>=VERGE)return h;const t=Math.max(0,(p.d-ROAD_HALF-2)/(VERGE-ROAD_HALF-2));return p.y*(1-t)+h*t-.8*(1-t)}

function triangleHeight(x,z,x0,z0,step,heights){const u=(x-x0)/step,v=(z-z0)/step,[a,b,c,d]=heights;return u+v<=1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
function corners(x,z,step){return [cornerHeight(x,z),cornerHeight(x+step,z),cornerHeight(x,z+step),cornerHeight(x+step,z+step)]}
function naturalSurface(x,z){return ground(Math.floor(x/4)*4+2,Math.floor(z/4)*4+2)}
// Authored waterfront sections: preserve the regional geography outside the immediate crossings.
function makeCrossing(label,c,dir,len,width,spans,stone){
 const norm=Math.hypot(...dir),ux=dir[0]/norm,uz=dir[1]/norm,a=[c[0]-ux*len/2,c[1]-uz*len/2],b=[c[0]+ux*len/2,c[1]+uz*len/2];
 return {label,a,b,width,spans,stone,len,ux,uz,start:stone?1:1.5,end:stone?1:1.5,deck:stone?2:3,ramp:stone?4:8};
}
bridges.push(makeCrossing('Taw Bridge',[688,930],[-29,-52],56,4.5,5,false),makeCrossing('Long Bridge',[788,965],[.72,-.69],22,3.6,4,true),Object.assign(makeCrossing('Torridge Bridge',[-575,1654],[90,-10],Math.hypot(90,10),5.2,7,false),{start:4,end:4,deck:8,ramp:14}),Object.assign(makeCrossing('Bideford Long Bridge',[-607,1852.5],[28,9],Math.hypot(28,9),3.6,24,true),{ramp:1.5,deck:2.2}));
function local(b,x,z){const dx=x-b.a[0],dz=z-b.a[1];return {t:dx*b.ux+dz*b.uz,s:-dx*b.uz+dz*b.ux}}
function deckY(b,t){if(t<b.ramp)return .035+b.start+(b.deck-b.start)*Math.max(0,t/b.ramp);if(t>b.len-b.ramp)return .035+b.end+(b.deck-b.end)*Math.max(0,(b.len-t)/b.ramp);return b.deck+.035}
function crossingAt(x,z){return bridges.find(b=>{const {t,s}=local(b,x,z);return t>=-1e-6&&t<=b.len+1e-6&&Math.abs(s)<=b.width/2})}
function waterfront(x,z){for(const b of bridges){const {t,s}=local(b,x,z);if(t< -20||t>b.len+20||Math.abs(s)>12)continue;const wet=t>b.ramp&&t<b.len-b.ramp;return {b,t,s,wet}}return null}
function approachAt(x,z){return bridges.find(b=>{const {t,s}=local(b,x,z);return t>=-16&&t<=b.len+16&&Math.abs(s)<=b.width/2+3})}
export function surface(x,z){if(landmarkAt(x,z))return landmarkGrade.y;const cave=cavePadAt(x,z);if(cave)return cave.y;const stair=quayStepAt(x,z);if(stair)return stair.y;if(quayAt(x,z))return quayGrade.y;const h=harbourPadAt(x,z);if(h)return h.y;const pad=shelterPadAt(x,z);if(pad)return pad.y;const b=crossingAt(x,z);return b?deckY(b,local(b,x,z).t):naturalSurface(x,z)}
function bridgeGeometry(b){
 const stone=b.stone?[.61,.55,.44]:[.71,.72,.70],top=[.46,.46,.43];
 const pt=(t,s,y)=>[b.a[0]+b.ux*t-b.uz*s,y,b.a[1]+b.uz*t+b.ux*s];
 function quad(a,c,d,e,color,material=0){const x=(a[0]+c[0]+d[0]+e[0])/4,z=(a[2]+c[2]+d[2]+e[2])/4;blocks.push({x,z,vertices:[a,c,d],color,material},{x,z,vertices:[a,d,e],color,material})}
 function prism(t0,t1,s0,s1,lo0,lo1,hi0,hi1,col,continuous=false){const a=pt(t0,s0,hi0),c=pt(t1,s0,hi1),d=pt(t1,s1,hi1),e=pt(t0,s1,hi0),A=pt(t0,s0,lo0),C=pt(t1,s0,lo1),D=pt(t1,s1,lo1),E=pt(t0,s1,lo0);const mat=b.stone?1:2,topMat=col===top?3:mat;quad(a,c,d,e,col,topMat);quad(A,E,D,C,stone,mat);quad(a,A,C,c,stone,mat);quad(e,d,D,E,stone,mat);if(!continuous||t0<1e-6)quad(a,e,E,A,stone,mat);if(!continuous||t1>b.len-1e-6)quad(c,C,D,d,stone,mat)}
 const half=b.width/2;
 const knots=[0,b.ramp,b.len-b.ramp,b.len].sort((a,b)=>a-b);
 for(let i=1;i<knots.length;i++){const t=knots[i-1],u=knots[i],y=deckY(b,t),v=deckY(b,u);for(let j=t;j<u-1e-6;j+=2){let k=Math.min(j+2,u),h=deckY(b,j),q=deckY(b,k);prism(j,k,-half,half,h-.5,q-.5,h,q,top,true);for(const s of [-1,1])prism(j,k,s*half-.16,s*half+.16,h,q,h+.65,q+.65,stone,true)}}
 const left=b.ramp,right=b.len-b.ramp,span=(right-left)/b.spans;
 for(let i=0;i<=b.spans;i++){const t=left+i*span,p=b.stone?Math.min(.6,span*.18):1.2;prism(t-p,t+p,-half*.8,half*.8,-1,-1,b.deck-.5,b.deck-.5,stone)}
 if(b.stone)for(let i=0;i<b.spans;i++){const c=left+(i+.5)*span,r=span/2;for(let j=0;j<12;j++){const t=c-r+j*span/12,u=t+span/12;const arch=q=>Math.max(.2,(b.deck-.65)*Math.sqrt(Math.max(0,1-((q-c)/r)**2)));prism(t,u,-half*.8,half*.8,arch(t),arch(u),b.deck-.5,b.deck-.5,stone)}}
}
for(const b of bridges)bridgeGeometry(b);
// Vector buffer union, then tessellation: exactly one tarmac layer.
const roadUnion=buildRoadUnion(roads,ROAD_HALF,chunkSize);
function roadMesh(cx,cz,step){return roadUnion.mesh(cx,cz).filter(t=>!t.some(([x,z])=>landmarkAt(x,z))).filter(t=>!t.some(([x,z])=>cavePadAt(x,z))).filter(t=>!quayGrade||!t.some(([x,z])=>quayAt(x,z)||quayStepAt(x,z))&&!quayAt(t.reduce((v,p)=>v+p[0],0)/3,t.reduce((v,p)=>v+p[1],0)/3)).map(t=>({vertices:t.map(([x,z])=>[x,(roadProfile(x,z)?.y??elevation(x,z))+.13,z]),color:[.36,.37,.36]}))}
function ilfracombeBeachAt(x,z){if(Math.hypot(x-harbourOrigin.x+22,z-harbourOrigin.z-9)>43||harbourPadAt(x,z)||landmarkAt(x,z)||water(x,z))return false;const h=height(x,z);if(h===null||h>18)return false;return [[4,0],[-4,0],[0,4],[0,-4],[8,0],[-8,0],[0,8],[0,-8],[8,8],[-8,8],[8,-8],[-8,-8]].some(([a,b])=>water(x+a,z+b));}
export function terrainKind(x,z){if(ilfracombeBeachAt(x,z))return 'sand';if(landmarkAt(x,z))return 'town';if(quayStepAt(x,z))return 'town';if(quayAt(x,z))return 'town';if(harbourPadAt(x,z))return 'town';if(shelterPadAt(x,z))return 'town';if(stationAt(x,z))return 'town';if(campusAt(x,z))return 'town';if(water(x,z))return 'water';return ({2:'sand',3:'wood',4:'moor',5:'town',6:'field',7:'wetland'})[cls(x,z)]||'land'}
export function inCave(x,z){const p=belowSurface;return !!p&&Math.abs(x-p.x)<4.6&&z>p.z-12&&z<p.z-1}export function inHouse(x,z){return campusAt(x,z)&&Math.abs(x-campus.x)<14&&Math.abs(z-campus.z)<10}
export function daylight(hour){return Math.max(0,Math.min(1,(Math.sin((hour-6)*Math.PI/12)+.12)/.5))}
export function environment(x,z){if(campusAt(x,z))return 'college';const k=cls(x,z);return ({1:'waterfront',2:'beach / dunes',3:'woodland',4:'moorland',5:'town',6:'countryside',7:'wetland'})[k]||'countryside'}
export function zone(x,z){let k=environment(x,z);return k==='woodland'?'forest':k==='moorland'?'mountain':k==='beach / dunes'||k==='waterfront'?'ruins':'hub'}
export function locationName(x,z){if(stationAt(x,z))return 'BARNSTAPLE BUS STATION';const b=crossingAt(x,z);if(b)return b.label;if(campusAt(x,z))return 'NORTH DEVON COLLEGE';let t=towns.reduce((a,b)=>Math.hypot(x-a.x,z-a.z)<Math.hypot(x-b.x,z-b.z)?a:b);return (Math.hypot(x-t.x,z-t.z)<100?t.label+' · ':'')+environment(x,z).toUpperCase()}
export function sector(x,z){return String.fromCharCode(65+Math.max(0,Math.min(15,Math.floor((x+4096)/512))))+(1+Math.max(0,Math.min(15,Math.floor((z+4096)/512))))}
const colors={water:[.15,.41,.56],bridge:[.62,.60,.52],road:[.48,.47,.43],town:[.57,.56,.51],sand:[.86,.76,.52],wood:[.25,.40,.20],moor:[.48,.43,.31],field:[.48,.58,.29],wetland:[.37,.48,.37],land:[.39,.52,.29]};
// Deterministic countryside detail, independent of chunk order and level of detail.
function landscapeHash(x,z){let h=Math.imul(x,374761393)^Math.imul(z,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295}
function landscapeNoise(x,z,scale){const a=Math.floor(x/scale),b=Math.floor(z/scale);let u=x/scale-a,v=z/scale-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const p=landscapeHash(a,b)*(1-u)+landscapeHash(a+1,b)*u,q=landscapeHash(a,b+1)*(1-u)+landscapeHash(a+1,b+1)*u;return p*(1-v)+q*v}
function landscapeColor(k,x,z,c){if(!['field','land','moor','wood','wetland','sand'].includes(k))return c;const broad=landscapeNoise(x,z,72),patch=landscapeNoise(x+120,z-80,19),grain=landscapeNoise(x,z,5);const strength=(broad-.5)*.24+(patch-.5)*.15+(grain-.5)*.055;const dry=Math.max(0,broad-.48)*.14;return c.map((v,i)=>Math.max(0,Math.min(1,v*(1+strength)+(i===0?dry:i===1?-dry*.22:-dry*.15))))}
// Ambient contact occlusion: world-space, stable across chunk boundaries.
export function contactShade(x,z){
 let shade=1;
 const smooth=(d,r)=>{let t=Math.max(0,Math.min(1,d/r));return t*t*(3-2*t)};
 for(const b of bridges){const {t,s}=local(b,x,z);const d=Math.hypot(Math.max(0,-t,t-b.len),Math.max(0,Math.abs(s)-b.width/2));shade=Math.min(shade,.68+.32*smooth(d,5))}
 const dx=Math.max(0,Math.abs(x-campus.x)-14),dz=Math.max(0,Math.abs(z-campus.z)-10);
 shade=Math.min(shade,.72+.28*smooth(Math.hypot(dx,dz),7));
 // Reproduce the tree placement rule around the sample, including adjacent chunks.
 const ix=Math.floor(x/4)*4,iz=Math.floor(z/4)*4;
 for(let a=ix-4;a<=ix+4;a+=4)for(let b=iz-4;b<=iz+4;b+=4){
 if(((a*17+b*31)&31)!==0)continue;
 const X=a+2,Z=b+2,d=Math.hypot(x-X,z-Z);if(d>=4||approachAt(X,Z)||terrainKind(X,Z)!=='wood')continue;
 shade=Math.min(shade,.66+.34*smooth(d,4))}
 return shade;
}
export function terrainChunk(cx,cz,step=4){
 const result=[];
 function cell(x,z,s){
 const X=x+s/2,Z=z+s/2,k=terrainKind(X,Z),y=ground(X,Z),c=landscapeColor(k,X,Z,colors[k]);
 if(s>4&&landmarkGrade&&Math.abs(X-landmarkGrade.x)<landmarkGrade.w/2+s&&Math.abs(Z-landmarkGrade.z)<landmarkGrade.d/2+s){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&belowSurface&&x<belowSurface.x+10&&x+s>belowSurface.x-10&&z<belowSurface.z+6&&z+s>belowSurface.z-14){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(cavePadAt(X,Z)){const shade=inCave(X,Z)?[.105,.11,.12]:[.35,.34,.30];result.push({x:X,z:Z,y:(y-8)/2,w:s,d:s,h:y+8,color:shade,contact:true});return}
 // Water is horizontal at a shared datum. Keep finer shoreline cells even at far LOD.
 if(s>4&&quaySteps.some(p=>x<p.x1&&x+s>p.x0&&z<p.z1&&z+s>p.z0)){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&quayGrade&&x<=quayGrade.x+8&&x+s>=quayGrade.x-16&&z<=quayGrade.zMax&&z+s>=quayGrade.zMin){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&Math.hypot(X-harbourOrigin.x+22,Z-harbourOrigin.z-9)<43+s){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&harbourPads.some(p=>Math.abs(X-p.x)<p.w/2+s&&Math.abs(Z-p.z)<p.d/2+s)){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&shelterPads.some(p=>x<=p.x+4&&x+s>=p.x-4&&z<=p.z+2&&z+s>=p.z-6)){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&Math.abs(X-busStation.x)<24&&Math.abs(Z-busStation.z)<24){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4&&bridges.some(b=>x<=Math.max(b.a[0],b.b[0])+12&&x+s>=Math.min(b.a[0],b.b[0])-12&&z<=Math.max(b.a[1],b.b[1])+12&&z+s>=Math.min(b.a[1],b.b[1])-12)){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}
 if(s>4){const kinds=[k,terrainKind(x+2,z+2),terrainKind(x+s-2,z+2),terrainKind(x+2,z+s-2),terrainKind(x+s-2,z+s-2)];if(kinds.includes('water')&&kinds.some(v=>v!=='water')){for(let a=x;a<x+s;a+=4)for(let b=z;b<z+s;b+=4)cell(a,b,4);return}}
 if(k==='water'){const a=[x,WATER_LEVEL,z],b=[x+s,WATER_LEVEL,z],d=[x,WATER_LEVEL,z+s],e=[x+s,WATER_LEVEL,z+s];result.push({vertices:[a,b,d],color:c,material:4,contact:true},{vertices:[b,e,d],color:c,material:4,contact:true});return}
 const crossing=approachAt(X,Z);const q=crossing&&local(crossing,X,Z);const tread=quaySteps.filter(p=>x<p.x1&&x+s>p.x0&&z<p.z1&&z+s>p.z0);const top=tread.length?Math.min(y,...tread.map(p=>p.y-.13)):y;const base=-8;result.push({x:X,z:Z,y:(top+base)/2,w:s,d:s,h:top-base,color:c,material:k==='town'?(campusAt(X,Z)?9:8):['field','land','moor','wood','wetland','sand'].includes(k)?7:0,contact:true});
 if(!stationAt(X,Z)&&!crossing&&k==='wood'&&s===4&&((x*17+z*31)&31)===0){result.push({x:X,z:Z,y:y+2,w:.8,d:.8,h:4,color:[.28,.21,.13]},{x:X,z:Z,y:y+4,w:3.4,d:3.4,h:3,color:[.18,.32,.17]})}
 // Sparse low-poly scrub and stones, only in near terrain; never on roads or crossings.
 if(s===4&&!crossing&&!campusAt(X,Z)&&!stationAt(X,Z)&&['field','land','moor','wetland'].includes(k)&&landscapeHash(x,z)<(k==='moor'?.075:.035)&&pathDistance(X,Z)>7){
 const a=landscapeHash(x+37,z-91),b=landscapeHash(x-17,z+43),rock=k==='moor'&&a<.38,dx=(a-.5)*2,dz=(b-.5)*2,h=rock?.20+a*.25:.24+a*.35,w=rock?.55+b*.45:.35+b*.45;
 result.push({x:X+dx,z:Z+dz,y:y+h/2,w,h,d:w*.8,color:rock?[.46,.44,.39]:[.27+a*.12,.38+b*.13,.19],material:0});
 }
 }
 for(let x=cx*128;x<(cx+1)*128;x+=step)for(let z=cz*128;z<(cz+1)*128;z+=step)if(x>=-4096&&x<4096&&z>=-4096&&z<4096)cell(x,z,step);
 return result;
}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
// Fine proportional sans-serif lettering, baked into thin surface strips.
function signText(text,x,y,z,width,height,face,color){const c=document.createElement('canvas'),ctx=c.getContext('2d');c.width=2048;c.height=128;ctx.font='600 92px Arial, sans-serif';ctx.textBaseline='middle';const measured=ctx.measureText(text).width;ctx.fillStyle='white';ctx.fillText(text,0,64);const W=Math.min(2048,Math.ceil(measured)+2),H=128,d=ctx.getImageData(0,0,W,H).data;const scale=Math.min(width/W,height/92);for(let j=0;j<H;j++){let i=0;while(i<W){if(d[(j*W+i)*4+3]<128){i++;continue}let k=i+1;while(k<W&&d[(j*W+k)*4+3]>=128)k++;block(x+face*((i+k)/2-W/2)*scale,y+(64-j-.5)*scale,z,(k-i)*scale,scale,.008,color);i=k}}}
const {x:cx,z:cz}=campus,y=campusHeight;
// NDC headquarters: an accessible central reception, two wings and landscaped forecourt.
const stone=[.72,.70,.63],trim=[.28,.36,.38],glass=[.26,.48,.57],frame=[.12,.23,.27],paving=[.48,.50,.48];
const B=(dx,dy,dz,W,H,D,c,solid=false)=>block(cx+dx,y+dy,cz+dz,W,H,D,c,solid);
B(0,-.12,0,48,.30,40,[.52,.53,.51]);blocks[blocks.length-1].material=9;B(0,.055,-15,7,.05,10,[.59,.57,.52]);blocks[blocks.length-1].material=9;
B(0,4.2,10,28,8.4,.5,stone,true);
for(const s of [-1,1]){
 B(s*14,4.2,0,.5,8.4,20,stone,true);
 B(s*8.5,4.2,-10,11,8.4,.5,stone,true);
 for(const dx of [5,8.5,12]){B(s*dx,2.8,-10.29,2.6,2.1,.12,frame);B(s*dx,2.8,-10.37,2.35,1.85,.06,glass);B(s*dx,2.8,-10.42,.09,1.85,.05,frame)}
 for(const dz of [-6,-1,4,8]){B(s*14.29,2.8,dz,.12,2.1,3.4,frame);B(s*14.37,2.8,dz,.06,1.85,3.15,glass)}
 B(s*10,8.85,1,9.5,.55,18,trim);B(s*10,8.55,1,9,.5,17,stone);
 B(s*7,.48,-15,4,.22,.85,[.38,.30,.22],true);for(const q of [-1,1])B(s*7+q*1.4,.20,-15,.25,.4,.65,trim);
 B(s*10,.32,-18,5,.64,2,[.50,.51,.47],true);B(s*10,.80,-18,4.6,.48,1.6,[.29,.45,.23]);
 B(s*4,1.7,-14,.16,3.4,.16,trim,true);B(s*4,3.45,-14,.75,.25,.55,[.96,.87,.59]);
}
B(0,8.35,0,29,.4,21,trim);B(0,8.9,-2,10,.55,12,stone);B(0,9.25,-2,10.6,.2,12.6,trim);B(0,5.9,-10,5.5,4.8,.5,stone);
B(0,3.45,-12,8,.35,4.5,trim);
for(const s of [-1,1]){B(s*3.5,1.65,-13.8,.35,3.3,.35,trim,true);B(s*2.65,1.65,-10,.22,3.3,.45,frame,true)}
B(0,3.25,-10,5.5,.5,.5,frame);B(0,3.13,-12,3.6,.10,1.3,[.97,.89,.65]);
B(0,3.85,-14.25,8,.9,.18,[.18,.30,.34]);signText('NORTH DEVON COLLEGE',cx,y+3.85,cz-14.37,7.4,.65,-1,[.95,.96,.91]);
// Interior: central aisle remains open; reception counter and reports console to the west.
B(0,.055,0,27,.04,19,[.57,.59,.55]);blocks[blocks.length-1].material=9;B(0,.085,-4,3,.025,10,[.34,.42,.42]);
B(-8,.6,-1,4.6,1.2,1.15,trim,true);B(-8,1.24,-1,4.9,.12,1.4,[.72,.66,.48]);B(-8,1.65,-1,.95,.65,.22,frame);B(-8,1.65,-1.13,.78,.48,.035,[.35,.76,.70]);
B(-8,2.7,1.1,5,1.15,.18,[.20,.31,.34]);signText('INFORMATION',cx-8,y+2.7,cz+.99,3.8,.48,-1,[.94,.86,.60]);
B(0,7.35,9.48,23,.75,.18,[.12,.22,.23]);signText('STEM RECOVERY / SOUNDTRACK',cx,y+7.35,cz+9.36,19,.54,-1,[.94,.86,.60]);
B(0,8.06,0,3,.08,1.2,[.93,.91,.72]);
for(const p of campusPoints.filter(p=>p.id!=='mission')){block(p.x,y+.45,p.z,1.4,.9,1.4,p.id==='exhibition'?[.36,.76,.92]:[.85,.65,.26]);block(p.x,y+1.1,p.z,.6,.4,.6,[.95,.93,.76])}
// Open-front bus station with three sheltered bays, benches and departure terminal.
{const {x,z,y}=busStation;block(x,y-.12,z,20,.3,20,[.45,.47,.46]);blocks[blocks.length-1].material=8;
block(x,y+2.1,z-8,18,4.2,.5,[.62,.58,.50],true);
block(x,y+4.4,z-3,19,.45,11,[.22,.34,.38]);
for(const dx of [-9,-3,3,9]){block(x+dx,y+2.1,z+2,.35,4.2,.35,[.35,.40,.40],true)}
for(const dx of [-6,0,6]){block(x+dx,y+.45,z-6,4,.35,.8,[.37,.31,.23]);block(x+dx,y+1.9,z-7.65,2,.8,.12,[.28,.48,.55]);}
block(x,y+1.9,z-7.55,4,1.4,.22,[.13,.21,.23]);block(x,y+1.9,z-7.40,3.7,1.1,.05,[.88,.69,.29]);
const bx=x+6,bz=z-2.5;block(bx,y+1.48,bz,2.6,2.45,7.6,[.91,.68,.08],true);block(bx,y+2.78,bz,2.5,.22,7.4,[.96,.78,.22]);
for(const side of [-1,1]){for(let j=-2.6;j<=2.6;j+=1.3)block(bx+side*1.32,y+2.15,bz+j,.06,.82,1.12,[.19,.32,.39]);for(const j of [-2.45,2.45])block(bx+side*1.19,y+.46,bz+j,.48,.85,.85,[.10,.12,.13]);}
block(bx,y+2.15,bz+3.82,2.15,.86,.06,[.19,.32,.39]);
block(x,y+4.4,z+2.54,15,1.1,.18,[.18,.30,.34]);signText('BUS STATION',x,y+4.4,z+2.66,10,.65,1,[.94,.87,.62]);
signText('DEPARTURES',x,y+1.9,z-7.36,2.5,.30,1,[.12,.18,.19]);
}
for(const s of sites)block(s.x,surface(s.x,s.z)+.2,s.z,2,.4,2,[.45,.48,.43]);
for(const s of interactions)block(s.x,surface(s.x,s.z)+.45,s.z,.8,.9,.8,s.color);
export function canMove(x,z){return Math.abs(x)<4094&&Math.abs(z)<4094&&(cavePadAt(x,z)||crossingAt(x,z)||campusAt(x,z)||harbourPadAt(x,z)||quayAt(x,z)||quayStepAt(x,z)||(!quayWater(x,z)&&!water(Math.floor(x/4)*4+2,Math.floor(z/4)*4+2)))&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}

// Temporary development fast travel: find safe dry terrain near the actual settlement.
export const travelNames=['Ilfracombe','Bideford','Combe Martin','Lynmouth','Croyde'];
export function travelDestination(n){const t=towns.find(t=>t.label===travelNames[n-1]);if(!t)return null;
 for(let r=0;r<=100;r+=4){for(let i=0;i<(r?32:1);i++){const a=i*Math.PI/16,x=Math.floor((t.x+r*Math.cos(a))/4)*4+2,z=Math.floor((t.z+r*Math.sin(a))/4)*4+2;if(!water(x,z)&&canMove(x,z)&&[[-1,0],[1,0],[0,-1],[0,1]].every(([dx,dz])=>canMove(x+dx,z+dz)))return {x,z,label:t.label}}}return null}

export function bridgeMove(fromX,fromZ,x,z){const b=crossingAt(fromX,fromZ);if(b&&!crossingAt(x,z)){const {t,s}=local(b,x,z);if(t>0&&t<b.len&&Math.abs(s)>b.width/2)return false}return canMove(x,z)}

// Double-sided black-and-white bus stop flag, modelled on the supplied sign.
const stopFlag=(()=>{const canvas=document.createElement('canvas');canvas.width=160;canvas.height=133;const g=canvas.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,160,133);g.fillStyle='#fff';function round(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}round(3,3,154,92,3);round(3,98,154,32,3);g.fillStyle='#000';g.beginPath();g.moveTo(16,28);g.lineTo(138,28);g.quadraticCurveTo(146,28,146,37);g.lineTo(146,60);g.lineTo(117,66);g.lineTo(18,66);g.quadraticCurveTo(14,66,14,61);g.lineTo(14,48);g.lineTo(16,47);g.closePath();g.fill();g.fillStyle='#fff';round(22,35,8,27,2);for(const x of [36,63,90,117])round(x,35,23,12,2);for(const x of [44,110]){g.fillStyle='#fff';g.beginPath();g.arc(x,64,8.4,0,Math.PI*2);g.fill();g.fillStyle='#000';g.beginPath();g.arc(x,64,6.8,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,64,3.3,0,Math.PI*2);g.fill()}g.fillStyle='#000';g.font='bold 20px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('Bus Stop',80,115);const pixels=g.getImageData(0,0,160,133).data,runs=[];for(let j=0;j<133;j++){let i=0;while(i<160){if(pixels[(j*160+i)*4]<128){i++;continue}let k=i+1;while(k<160&&pixels[(j*160+k)*4]>=128)k++;runs.push([i,k,j]);i=k}}return runs})();
function busStopSign(x,y,z){const w=1.12,h=w*133/160,cy=y+h/2,scale=w/160;block(x,cy,z,.10,h,w,[.035,.035,.035]);for(const face of [-1,1])for(const [i,k,j] of stopFlag)block(x+face*.054,cy+(66.5-j-.5)*scale,z-face*((i+k)/2-80)*scale,.006,scale,(k-i)*scale,[.96,.96,.94]);}
// Open-front roadside shelter with a vending bay on the right.
function stopShelter(x,y,z,label){const start=blocks.length,startSolid=solids.length;const frame=[.18,.25,.27],panel=[.34,.52,.57],roof=[.23,.33,.35],base=[.52,.53,.50];const B=(dx,dy,dz,w,h,d,col,solid=false)=>block(x+dx,y+dy,z+dz,w,h,d,col,solid);
// Shelter sits directly on the existing level paving; no coincident floor mesh.
B(0,4.25,-1,7.8,.32,5.5,roof);B(0,4.04,1.65,7.8,.28,.18,frame);
for(const dx of [-3.6,3.6])for(const dz of [-3.5,1.5])B(dx,2.05,dz,.18,4.1,.18,frame,true);
B(0,1.95,-3.5,7.2,3.9,.16,panel,true);for(const dx of [-3.5,-1.2,1.2,3.5])B(dx,2,-3.38,.1,4,.1,frame);
B(-3.6,1.85,-2.15,.12,3.7,2.5,panel,true);B(3.6,1.85,-2.15,.12,3.7,2.5,panel,true);
B(-1.4,.53,-2.62,3.3,.17,.75,[.43,.32,.21],true);for(const dx of [-2.7,-.1])B(dx,.25,-2.62,.18,.5,.55,frame);
B(-1.4,1.08,-3.12,3.3,.65,.12,[.43,.32,.21]);B(0,4.03,-.3,2.8,.04,.4,[.95,.93,.78]);
busStopSign(x-3.77,y+4.41,z+.90);
B(0,3.94,1.78,Math.min(5.2,Math.max(1.6,label.length*.25)),.36,.08,[.12,.18,.19]);signText(label,x,y+3.94,z+1.83,Math.min(5,Math.max(1.4,label.length*.23)),.25,1,[.95,.95,.87]);
shelterAnchors.push({start,end:blocks.length,startSolid,endSolid:solids.length,x,z,y,label});
}
// Stops occupy verified dry terrain cells; missing settlement anchors remain unavailable.
export const bidefordQuay=[];
buildBidefordQuay();
export const busStops=[{label:'Barnstaple',x:busBoard.x,z:busBoard.z,arrivalX:busStation.x,arrivalZ:busStation.z-3}];
for(const label of new Set(busRoutes.flatMap(r=>r.stops))){if(label==='Bideford'&&quayGrade){const q=quayGrade,x=q.x-6,z=q.zMin+7;busStops.push({label,x,z,arrivalX:x,arrivalZ:z+2.5});stopShelter(x,q.y,z,label);continue}const t=towns.find(t=>t.label===label);if(!t)continue;let best=null;for(let radius=0;radius<=100;radius+=4){for(let i=0;i<(radius?32:1);i++){const a=i*Math.PI/16,x=Math.floor((t.x+radius*Math.cos(a))/4)*4+2,z=Math.floor((t.z+radius*Math.sin(a))/4)*4+2,y=surface(x,z);if(!canMove(x,z)||water(x,z)||approachAt(x,z))continue; if(![[0,0],[4,0],[-4,0],[0,4],[0,-4],[0,2],[-4,-4],[4,-4],[-4,4],[4,4]].every(([dx,dz])=>canMove(x+dx,z+dz)&&Math.abs(surface(x+dx,z+dz)-y)<=.5))continue;best={label,x,z,arrivalX:x,arrivalZ:z+2};break}if(best)break}if(!best)continue;const {x,z}=best,y=surface(x,z);shelterPads.push({x,z,y});busStops.push(best);stopShelter(x,y,z,label);}
export function nearBusStop(x,z){return busStops.find(s=>Math.hypot(x-s.x,z-s.z)<4)}

// Place the first assignment beside a reachable Bideford arrival point.
const crossingSite=sites.find(s=>s.id==='ruins'),bidefordStop=busStops.find(s=>s.label==='Bideford');
if(quayGrade){const q=quayGrade,found={x:q.x-15.1,z:1820.5,rotation:-1,baseY:q.y+.015};Object.assign(crossingSite,found);Object.assign(interactions.find(s=>s.id==='ruins'),{x:found.x+2,z:found.z});}else if(bidefordStop){let found=null;for(let radius=10;radius<=60&&!found;radius+=2){for(let i=0;i<32;i++){const a=Math.PI/2+i*Math.PI/16,x=bidefordStop.x+Math.cos(a)*radius,z=bidefordStop.z+Math.sin(a)*radius,y=surface(x,z);if(![[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dz])=>canMove(x+dx,z+dz)&&Math.abs(surface(x+dx,z+dz)-y)<=.5))continue;found={x,z};break}}if(found){Object.assign(crossingSite,found);Object.assign(interactions.find(s=>s.id==='ruins'),{x:found.x+2,z:found.z+2});}}
missionTerminal(crossingSite,'THE CROSSING',false,quayGrade ? .75 : 1);

// Regional assignments: locate traversable ground near the real settlement anchors.
function regionalSite(id,label,anchor,offset,color,title){const t=towns.find(t=>t.label===anchor);if(!t)return null;let found=null;const ox=t.x+offset[0],oz=t.z+offset[1];for(let r=0;r<=240&&!found;r+=4){for(let i=0;i<(r?32:1);i++){const a=i*Math.PI/16,x=Math.floor((ox+r*Math.cos(a))/4)*4+2,z=Math.floor((oz+r*Math.sin(a))/4)*4+2,y=surface(x,z);if(![[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dz])=>canMove(x+dx,z+dz)&&Math.abs(surface(x+dx,z+dz)-y)<=.5))continue;found={x,z};break}}if(!found)return null;let s=sites.find(s=>s.id===id);if(s)Object.assign(s,found,{label,color});else{ s={id,label,...found,color};sites.push(s)}return s}
function missionTerminal(s,title,cave=false,scale=1){if(!s)return;const blockStart=blocks.length,solidStart=solids.length;const {x,z}=s,y=s.baseY??surface(x,z),theme={ruins:[.28,.75,.29],cave:[.95,.74,.14],valley:[.91,.19,.19],mountain:[.52,.72,.96],hartland:[.83,.35,.74]}[s.id]||s.color,body=[.075,.11,.19],dark=[.025,.045,.065],white=[.92,.94,.85];const B=(dx,dy,dz,w,h,d,col,solid=false)=>block(x+dx*scale,y+dy*scale,z+dz*scale,w*scale,h*scale,d*scale,col,solid);
 // Oversized upright cabinet with recessed screen, stepped control deck and coloured side trim.
 B(0,.12,0,3.6,.24,2.9,[.36,.39,.38]);B(0,1.18,0,2.85,2.12,1.85,body,true);B(0,3.25,-.28,2.85,2.15,1.3,body);B(0,4.72,-.05,2.95,.8,1.85,body);B(0,4.72,.90,2.66,.58,.08,theme);signText(title,x,y+4.72*scale,z+.95*scale,2.48*scale,.40*scale,1,dark);signText(title,x,y+4.72*scale,z-1.01*scale,2.48*scale,.40*scale,-1,white);
 B(0,3.38,.40,2.45,1.55,.09,dark);B(0,3.38,.46,2.20,1.28,.04,[.045,.095,.12]);
 B(0,2.32,.52,2.9,.22,1.48,theme);B(0,2.46,.54,2.65,.08,1.24,dark);B(-.66,2.60,.86,.1,.24,.1,[.6,.63,.62]);B(-.66,2.76,.86,.25,.18,.25,theme);for(let i=0;i<3;i++)B(.28+i*.28,2.53,.83,.19,.11,.19,i===0?white:theme);
 for(const side of [-1,1]){B(side*1.43,1.15,.94,.10,2.08,.10,theme);B(side*1.43,3.25,.40,.10,2.1,.10,theme);B(side*1.43,4.72,.91,.10,.8,.10,theme);B(side*1.43,2.32,.52,.10,.26,1.48,theme)}
 B(0,.56,.95,.46,.40,.07,[.28,.31,.33]);B(0,.62,.998,.25,.05,.03,dark);
 // Original pixel-art motifs, drawn both on the monitor and on the side panels.
 const art={ruins:['..GG..','.GGGG.','G.GG.G','GGGGGG','.G..G.'],cave:['.YYYY.','YYYYYY','YYY...','YYYYYY','.YYYY.'],valley:['..R..R..','...RR...','..RRRR..','.R.RR.R.','RRRRRRRR','R......R','.R....R.'],mountain:['...WW...','.WW..WW.','W......W','W...W..W','.W....W.','..WWWW..'],hartland:['RRRRRRRR','YYYYYYYY','GGGGGGGG','........','...WW...','........','..WWWW..']}[s.id]||({snake:['GGGG..','...G..','.GGG..','.G....','.GGGGG'],pong:['W....W','W.G..W','...G..','W....W'],blocks:['..YY..','..YY..','GG....','GGRRRR'],runner:['..WW..','.WWW..','..W...','.W.W..','GG..RR'],memory:['RRY Y'.replace(' ',''),'RRYY','GGWW','GGWW'],defender:['..W...','WWWW..','..W.RR','....RR'],lander:['..WW..','.WWWW.','W....W','..RR..','GGGGGG'],dodge:['.RR.','W RRW'.replace(' ',''),'.RR.','..W.'],match:['RRYY','RRYY','YYRR','YYRR'],target:['.RRRR.','R....R','R.WW.R','R.WW.R','.RRRR.']}[s.id]||['WWWW','W..W','WWWW']);const ink={G:[.35,.9,.37],Y:[1,.78,.18],R:[1,.31,.30],W:[.85,.95,1]};
 function pixels(cx,cy,cz,scale,side=0){const h=art.length,w=art[0].length;for(let j=0;j<h;j++)for(let i=0;i<art[j].length;i++){const col=ink[art[j][i]];if(!col)continue;const u=(i-(w-1)/2)*scale,v=((h-1)/2-j)*scale;if(side)B(cx,cy+v,cz+u,.035,scale*.96,scale*.96,col);else B(cx+u,cy+v,cz,scale*.96,scale*.96,.035,col)}}
 pixels(0,3.40,.49,.14);pixels(0,1.45,.95,.23);for(const side of [-1,1]){B(side*1.44,1.35,0,.035,1.65,1.55,theme.map(v=>v*.28));pixels(side*1.47,1.35,0,.17,side)}
 // Keep the cave shelter large enough for the cabinet and its controls.
 if(s.rotation){for(const list of [blocks.slice(blockStart),solids.slice(solidStart)])for(const b of list){const dx=b.x-x,dz=b.z-z;b.x=x-s.rotation*dz;b.z=z+s.rotation*dx;[b.w,b.d]=[b.d,b.w]}}
 if(cave){for(const dx of [-4,4])block(x+dx,y+3,z,2,6,6,[.37,.38,.35],true);block(x,y+6.2,z,10,.8,6,[.37,.38,.35]);block(x,y+3,z-3,8,6,1,[.32,.33,.31],true)}
}
const caveMission=regionalSite('cave','Combe Martin','Combe Martin',[-85,-110],[.55,.65,1],'BELOW THE SURFACE')||sites.find(s=>s.id==='cave');buildBelowSurfaceCave(caveMission);
function buildBelowSurfaceCave(s){
 if(!s)return;
 const {x,z}=s,y=surface(x,z);
 belowSurface={x,z,y};
 const rock=[.32,.32,.30],dark=[.115,.12,.13],stone=[.40,.38,.34];
 const B=(dx,dy,dz,w,h,d,c,solid=false)=>block(x+dx,y+dy,z+dz,w,h,d,c,solid);
 // Entrance remains at the original mission anchor, opening towards +Z.
 // Continuous collision walls flank a clear central passage.
 for(const side of [-1,1]){
  B(side*5.7,2.8,-5.5,3,5.6,13,dark,true);
  B(side*5.8,2.6,.2,3.1,5.2,3.5,rock,true);
  B(side*7.5,2.0,-4.8,2.7,4,10,stone,true);
  B(side*6.4,3.7,-2.7,3.6,3.2,5.1,rock);
  B(side*5.2,3.9,.6,2.5,2.1,2.7,stone);
  B(side*4.7,4.8,-.5,2.4,1.5,3.4,rock);
  B(side*8.0,1.6,1.1,2.6,3.2,3.4,rock,true);
 }
 B(0,2.8,-12,12.4,5.6,2,dark,true);
 B(0,5.85,-5.5,14.5,1.3,13.5,dark);
 B(0,5.3,.1,12.2,1.6,3.4,rock);
 B(-2.5,7.1,-4.6,7.2,2.1,8.3,rock);
 B(3.2,6.8,-6.8,6.4,1.7,8.8,stone);
 B(-.8,7.4,-9.3,8.2,2.1,5.0,rock);
 // Small irregular lintel rocks leave an unobstructed walk-in opening.
 B(-2.1,4.65,1.1,2.8,1.1,1.7,stone);
 B(2.4,4.75,.8,2.6,.9,2.1,rock);
 Object.assign(s,{x,z:z-9,baseY:y+.015});
 const i=interactions.find(v=>v.id===s.id);if(i)Object.assign(i,{x,z:s.z+2});
 missionTerminal(s,'BELOW THE SURFACE',false,.83);
}
const valleyMission=regionalSite('valley','Valley of Rocks','Lynton',[-185,-75],[.35,1,.65],'THE SIGNAL')||regionalSite('valley','Valley of Rocks','Lynmouth',[-240,-70],[.35,1,.65],'THE SIGNAL');missionTerminal(valleyMission,'THE SIGNAL');
const mountainMission=sites.find(s=>s.id==='mountain');const parracombeStop=busStops.find(s=>s.label==='Parracombe');let parracombeFound=null;if(parracombeStop){for(let radius=10;radius<=80&&!parracombeFound;radius+=2){for(let i=0;i<32;i++){const a=Math.PI/2+i*Math.PI/16,x=parracombeStop.x+Math.cos(a)*radius,z=parracombeStop.z+Math.sin(a)*radius,y=surface(x,z);if(![[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dz])=>canMove(x+dx,z+dz)&&Math.abs(surface(x+dx,z+dz)-y)<=.5))continue;parracombeFound={x,z};break}}}if(parracombeFound)Object.assign(mountainMission,parracombeFound,{label:'Parracombe'});else regionalSite('mountain','Parracombe','Parracombe',[15,15],[.8,.95,1],'THE ANOMALY');const mountainInteraction=interactions.find(s=>s.id==='mountain');if(mountainInteraction)Object.assign(mountainInteraction,{x:mountainMission.x+2,z:mountainMission.z+2,label:mountainMission.label});missionTerminal(mountainMission,'THE ANOMALY');
const hartlandStop=busStops.find(s=>s.label==='Hartland');let hartlandFound=null;if(hartlandStop){for(let radius=10;radius<=80&&!hartlandFound;radius+=2){for(let i=0;i<32;i++){const a=Math.PI/2+i*Math.PI/16,x=hartlandStop.x+Math.cos(a)*radius,z=hartlandStop.z+Math.sin(a)*radius,y=surface(x,z);if(![[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([dx,dz])=>canMove(x+dx,z+dz)&&Math.abs(surface(x+dx,z+dz)-y)<=.5))continue;hartlandFound={id:'hartland',label:'Hartland',x,z,color:[.92,.45,.74]};break}}}const hartlandMission=hartlandFound||regionalSite('hartland','Hartland','Hartland',[15,15],[.92,.45,.74],'THE EDGE');if(hartlandFound)sites.push(hartlandFound);missionTerminal(hartlandMission,'THE EDGE');
// Croyde is no longer a course assignment.
const oldForest=sites.findIndex(s=>s.id==='forest');if(oldForest>=0)sites.splice(oldForest,1);
for(const s of sites)s.number=assignments.find(a=>a.id===s.id)?.number;


// Practice venues are anchored to real-world National Grid locations, snapped to nearby dry ground.
export const practiceVenues=[],practiceMachines=[],landmarkWindows=[];
const practiceGeometryRanges=new Map();
for(const v of [{id:'sunspot',name:'Sunspot Amusements',town:'Ilfracombe',e:251902,n:147778,color:[.83,.25,.20],track:2},{id:'carousel',name:'Carousel Arcade',town:'Westward Ho!',e:243308,n:129367,color:[.24,.55,.76],track:1},{id:'croydepark',name:'Croyde Holiday Park Arcade',town:'Croyde',track:3,color:[.34,.65,.37]}]){const anchor=v.e?gridToWorld(v.e,v.n):towns.find(t=>t.label===v.town);if(!anchor)continue;let best=null;for(let r=0;r<=100&&!best;r+=4){for(let j=0;j<(r?32:1);j++){const a=j*Math.PI/16,x=Math.floor((anchor.x+r*Math.cos(a))/4)*4+2,z=Math.floor((anchor.z+r*Math.sin(a))/4)*4+2,y=surface(x,z);if(![[-9,-5],[9,-5],[-9,5],[9,5],[0,0],[0,8],[-6,0],[6,0]].every(([dx,dz])=>canMove(x+dx,z+dz)&&!water(x+dx,z+dz)&&Math.abs(surface(x+dx,z+dz)-y)<=.5))continue;best={x,z,y};break}}if(!best)continue;const {x,z,y}=best;const blockStart=blocks.length,solidStart=solids.length;practiceVenues.push({...v,...best});const B=(dx,dy,dz,w,h,d,col,solid=false)=>block(x+dx,y+dy,z+dz,w,h,d,col,solid);const wall=[.66,.64,.55],trim=[.12,.20,.23];B(0,.06,0,18,.12,10,[.42,.44,.42]);B(0,2.5,-5,18,5,.4,wall,true);for(const side of [-1,1]){B(side*9,2.5,0,.4,5,10,wall,true);B(side*6,2.5,5,6,5,.4,wall,true);B(side*6,2.4,5.23,4.8,2.3,.08,[.15,.34,.40])}B(0,5.1,0,18.6,.35,10.6,trim);B(0,4.1,5,6,1.8,.4,wall);B(0,4.65,5.28,16,1.1,.18,v.color);signText(v.name.toUpperCase(),x,y+4.65,z+5.39,15,.7,1,[1,.94,.78]);B(0,3.5,5.3,6,.3,.9,trim);for(const [i,a] of assignments.filter(a=>a.track===v.track).entries()){const s={id:a.id,x:x+(i-2)*3.15,z:z-2.7,baseY:y+.12,color:v.color};missionTerminal(s,a.title.toUpperCase(),false,.67);practiceMachines.push({...s,venue:v.name,number:a.number})}practiceGeometryRanges.set(v.id,{blockStart,solidStart,blockEnd:blocks.length,solidEnd:solids.length})}
export function nearbyPractice(x,z){return practiceMachines.filter(s=>Math.hypot(x-s.x,z-s.z)<2.1).sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z))[0]}

// Ilfracombe Landmark Theatre: a stepped, low-poly interpretation of its two
// distinctive concrete towers, placed beside Sunspot Amusements.
function buildIlfracombeLandmark(){
 const arcade=practiceVenues.find(v=>v.id==='sunspot');if(!arcade)return;
 const candidates=[[-28,-12,2],[-28,-8,2],[-28,8,2],[32,0,-1],[0,32,0],[0,-32,0]];
 const footprint=[[-13,-10],[13,-10],[-13,10],[13,10],[0,0],[0,-8]];
 let found=null;
 for(const [dx,dz,turn] of candidates){const x=arcade.x+dx,z=arcade.z+dz,y=surface(x,z);if(footprint.every(([a,b])=>canMove(x+a,z+b)&&!water(x+a,z+b))&&Math.max(...footprint.map(([a,b])=>surface(x+a,z+b)))-Math.min(...footprint.map(([a,b])=>surface(x+a,z+b)))<=8){found={x,z,y,turn};break}}
 if(!found)return;
 const {x,z,turn}=found;const y=surface(arcade.x,arcade.z);
 const turnPoint=(px,pz,cx=x,cz=z)=>turn===-1?[cx+(pz-cz),cz-(px-cx)]:turn===1?[cx-(pz-cz),cz+(px-cx)]:turn===2?[2*cx-px,2*cz-pz]:[px,pz];
 const movePracticeVenue=(id,targetX,targetZ,rotation)=>{const range=practiceGeometryRanges.get(id);if(!range)return;const sourceX=arcade.x,sourceZ=arcade.z,sourceY=arcade.y;const targetY=y;const dx=targetX-sourceX,dz=targetZ-sourceZ,dy=targetY-sourceY;const move=(b)=>{if(b.vertices)b.vertices=b.vertices.map(([px,py,pz])=>[px+dx,py+dy,pz+dz]);else{b.x+=dx;b.y+=dy;b.z+=dz}};const face=(b)=>{if(b.vertices)b.vertices=b.vertices.map(([px,py,pz])=>[targetX-(px-targetX),py,targetZ-(pz-targetZ)]);else{b.x=targetX-(b.x-targetX);b.z=targetZ-(b.z-targetZ)}};for(const b of blocks.slice(range.blockStart,range.blockEnd)){move(b);if(rotation===2)face(b)}for(const b of solids.slice(range.solidStart,range.solidEnd)){move(b);if(rotation===2)face(b)}for(const m of practiceMachines.filter(m=>m.venue==='Sunspot Amusements')){m.x+=dx;m.z+=dz;m.baseY+=dy;if(rotation===2){m.x=targetX-(m.x-targetX);m.z=targetZ-(m.z-targetZ)}}arcade.x=targetX;arcade.z=targetZ;arcade.y=targetY;arcade.rotation=rotation};
 // The theatre entrance faces inland (+Z). Move Sunspot to the far right-hand
 // plaza corner beside the wall, then face its frontage toward the sea (-Z).
 movePracticeVenue('sunspot',x+34,z+30,2);
 const B=(dx,dy,dz,w,h,d,col,solid=false)=>block(x+dx,y+dy,z+dz,w,h,d,col,solid);
 const cream=[.86,.83,.74],creamWarm=[.91,.87,.78],creamCool=[.78,.78,.72],creamShade=[.72,.72,.67],edge=[.62,.60,.54],dark=[.12,.15,.16],glass=[.20,.43,.47],paving=[.46,.47,.43],green=[.26,.42,.24];
 // Keep the Landmark and its forecourt on the theatre site's original grade
 // after moving the arcade; the two locations can have different surveyed
 // terrain heights. Ground every shelter component, including collision
 // geometry, against that same grade.
 landmarkGrade={x:(arcade.x+x)/2,z:(arcade.z+z)/2,w:70,d:64,y};
 for(const p of shelterPads)if(landmarkAt(p.x,p.z))p.y=landmarkGrade.y;
 for(const s of shelterAnchors)if(landmarkAt(s.x,s.z)){const dy=landmarkGrade.y-s.y;for(let i=s.start;i<s.end;i++)blocks[i].y+=dy;for(let i=s.startSolid;i<s.endSolid;i++)solids[i].y+=dy;s.y=landmarkGrade.y}
 // Place the Ilfracombe bus shelter on the inland side of the theatre,
 // opposite Sunspot, leaving an open forecourt between the two.
 const shelter=shelterAnchors.find(s=>s.label==='Ilfracombe');
 if(shelter){const oldX=shelter.x,oldZ=shelter.z,targetX=x+23,targetZ=z+9.5,dx=targetX-oldX,dz=targetZ-oldZ,dy=y-shelter.y;for(const b of blocks.slice(shelter.start,shelter.end)){b.x+=dx;b.y+=dy;b.z+=dz}for(const b of solids.slice(shelter.startSolid,shelter.endSolid)){b.x+=dx;b.y+=dy;b.z+=dz}shelter.x=targetX;shelter.z=targetZ;shelter.y=y;const pad=shelterPads.find(p=>Math.abs(p.x-oldX)<.1&&Math.abs(p.z-oldZ)<.1);if(pad){pad.x=targetX;pad.z=targetZ;pad.y=y}const stop=busStops.find(stop=>stop.label==='Ilfracombe');if(stop){stop.x=targetX;stop.z=targetZ;stop.arrivalX=targetX;stop.arrivalZ=targetZ+2.5}}
 // Architectural shell: walkable floor, never a solid collision footprint.
 B(0,-1.65,0,34,3.3,27,[.58,.57,.52]);B(0,.06,0,34,.12,27,paving);
 B(0,.06,15.25,14,.12,3.5,paving);
 const charcoal=[.10,.12,.15],ink=[.045,.065,.085],wood=[.43,.30,.20],brass=[.76,.55,.25];
 // Rear and side walls; continuous foyer glazing with an actual open entrance.
 B(0,2.18,-10.7,28.8,4.36,.45,creamShade,true);
 for(const side of [-1,1]){
 B(side*14.15,2.18,0,.55,4.36,21.4,creamShade,true);
 for(let j=0;j<5;j++){
 const xx=side*(2.4+j*2.34);
 landmarkWindows.push({x:x+xx,y:y+2.05,z:z+10.3,w:2.24,h:3.7,d:.12});
 B(xx+side*1.12,2.05,10.31,.12,3.8,.20,edge,true);
 solids.push({x:x+xx,z:z+10.3,w:2.24,d:.12});
 }
 }
 B(0,4.12,10.3,28.8,.23,.30,edge);
 B(0,4.42,0,30,.34,22,creamShade);
 // Smooth faceted circular frustums: deliberately low-poly, not square pyramids.
 function ringTower(cx,cz,r0,r1,h){
 const N=36,base=4.60,levels=12;
 const pt=(r,t,v)=>[x+cx+r*Math.cos(t),y+v,z+cz+r*Math.sin(t)];
 const tri=(p,q,r,col,material=0)=>blocks.push({x:(p[0]+q[0]+r[0])/3,z:(p[2]+q[2]+r[2])/3,vertices:[p,q,r],color:col,material});
 function band(lo,hi,ra,rb,col,mat=0){
 for(let i=0;i<N;i++){const t=i*2*Math.PI/N,u=(i+1)*2*Math.PI/N;
 const p=pt(ra,t,lo),q=pt(ra,u,lo),v=pt(rb,u,hi),w=pt(rb,t,hi);
 tri(p,v,q,col,mat);tri(p,w,v,col,mat);}
 }
 for(let j=0;j<levels;j++){
 const lo=base+h*j/levels,hi=base+h*(j+1)/levels;
 const ra=r0+(r1-r0)*j/levels,rb=r0+(r1-r0)*(j+1)/levels;
 const tone=.92+(j%3)*.018;
 band(lo,hi,ra,rb,creamWarm.map(v=>v*tone),1);
 }
 band(base+h,base+h+.22,r1+.12,r1+.12,edge);
 band(base+h+.22,base+h+.27,r1+.12,r1-.15,dark);
 for(let i=0;i<N;i++){const t=i*2*Math.PI/N,u=(i+1)*2*Math.PI/N;tri(pt(0,0,base+h+.25),pt(r1-.15,t,base+h+.25),pt(r1-.15,u,base+h+.25),charcoal)}
 }
 ringTower(-7.2,-1.1,6.8,3.75,10.5);
 ringTower(7.0,-1.1,6.1,3.4,9.0);
 // Interior layout: generous foyer, two rooms with accessible doorways.
 // No overhead roof or tower geometry is registered as a planar obstacle.
 for(const side of [-1,1]){
 const xx=side*7.15;
 for(const a of [-1,1])B(xx+a*4.65,2.1,-1,4.05,4.2,.25,charcoal,true);
 B(xx,3.8,-1,5.25,.8,.25,charcoal);
 }
 B(0,2.1,-5.9,.25,4.2,9.6,charcoal,true);
 // Left auditorium: low platform, screen, PA and rows of upholstered seating.
 B(-7.15,.27,-8.65,11.8,.48,3.4,wood,true);
 B(-7.15,2.65,-10.35,9.6,3.25,.22,ink,true);
 B(-7.15,2.65,-10.20,9.12,2.82,.06,[.18,.24,.29]);
 // Original static audiovisual artwork on projection screen.
 for(let i=0;i<36;i++){
 const v=.36+.92*Math.abs(Math.sin(i*.47)*Math.cos(i*.19));
 B(-11.45+i*.245,2.65,-10.15,.125,v,.035,[.18+.012*i,.68,.76]);
 }
 for(const xx of [-12.6,-1.8]){
 B(xx,1.65,-8.4,.82,2.25,.8,ink,true);
 for(const yy of [1.15,2.0])B(xx,yy,-7.97,.49,.49,.055,[.23,.25,.27]);
 }
 for(const zz of [-3.0,-5.25])for(const xx of [-11.3,-9.8,-8.3,-6.0,-4.5,-3.0]){
 B(xx,.56,zz,1.0,.36,.84,[.29,.12,.20],true);
 B(xx,1.02,zz+.36,1.0,.74,.17,[.35,.15,.24]);
 }
 // Right gallery: three original abstract panels and a listening console.
 for(let j=0;j<3;j++){
 const xx=3.1+j*4.05;
 B(xx,2.35,-10.36,3.3,2.6,.19,ink);
 B(xx,2.35,-10.23,3.02,2.32,.08,[.095,.16,.21]);
 for(let k=0;k<12;k++){
 const h=.15+1.6*Math.abs(Math.sin(k*.63+j)*Math.cos(k*.22));
 B(xx-1.25+k*.225,2.35,-10.16,.115,h,.04,j===1?[.85,.42,.27]:[.25,.66,.70]);
 }
 }
 B(7,.66,-4.7,3.2,1.32,1.25,charcoal,true);
 B(7,1.36,-4.7,3.3,.13,1.35,wood);
 for(let k=0;k<8;k++)B(5.82+k*.33,1.45,-4.55,.13,.06,.50,brass);
 B(7,1.83,-5.1,1.65,.78,.14,ink);
 B(7,1.83,-5.01,1.45,.58,.04,[.25,.60,.65]);
 // Foyer furniture, venue identity and programme signs.
 for(const side of [-1,1]){
 B(side*10.8,.52,6.5,3.0,.22,1.1,wood,true);
 for(const lx of [-1.1,1.1])B(side*10.8+lx,.28,6.5,.15,.56,.85,charcoal);
 B(side*12.8,1.0,3.8,.85,2,.85,creamShade,true);
 B(side*12.8,2.05,3.8,1.2,.6,1.2,green);
 }
 for(const [xx,label] of [[-7.15,'SCREEN / SOUND'],[7.15,'MEDIA GALLERY']]){
 B(xx,3.50,-.84,5.05,.48,.10,ink);
 signText(label,x+xx,y+3.50,z-.775,4.72,.30,1,[.91,.87,.73]);
 }
 // Small warm ceiling fixtures, restrained cyan stage lighting.
 for(const xx of [-10,-5,0,5,10])for(const zz of [3,8]){
 B(xx,4.19,zz,1.35,.10,.22,[.95,.83,.58]);
 }
 for(const xx of [-11,-7,-3])B(xx,4.15,-7.5,.34,.26,.35,[.25,.65,.75]);
 // Inland forecourt landscaping, kept away from the sea-facing rear wall.
 B(0,.12,21,28,.16,8,green);
 // Landscape the unused apron around the building so it transitions into
 // the surrounding grass rather than leaving a broad tiled island. Keep
 // the theatre footprint, porch approach, and shelter frontage unobstructed.
 B(-25,.12,0,16,.16,44,green);
 B(27,.12,-6,14,.16,18,green);
 B(0,.12,-22,50,.16,8,green);
 function bench(bx,bz){B(bx,.65,bz,3.2,.22,1.05,[.36,.22,.12],true);for(const lx of [-1.15,1.15])B(bx+lx,.35,bz,.16,.7,.16,[.24,.16,.10],true)}
 bench(-9,22);bench(8,22);
 function slidingDoors(doorZ,width=3.55,offset=1.9){for(const dx of [-offset,offset])landmarkWindows.push({x:x+dx,y:y+2.05,z:z+doorZ,w:width,h:3.7,d:.14})}
 // Leave the central entrance physically and visually open.
 // Inland-facing glass frontage and a simple covered porch replace the old
 // projecting centre panel.
 B(0,4.25,13.3,13,.22,6.2,edge);B(0,4.48,13.4,11,.12,5.8,creamWarm);
 for(const px of [-5.5,5.5])for(const pz of [11.2,15.3])B(px,2.15,pz,.18,4.3,.18,edge);
 B(0,4.35,13.25,12,.24,7.1,edge);B(0,4.55,13.25,11.4,.12,6.7,creamWarm);
 B(0,4.53,16.77,11.6,.70,.16,charcoal);signText('LANDMARK THEATRE',x,y+4.53,z+16.87,10.9,.51,1,[.94,.91,.78]);
 // A surfaced pedestrian link joins the arcade frontage to the foyer.
 const pathStart=x+17.1,pathEnd=arcade.x;block((pathStart+pathEnd)/2,y+.035,z+15,pathEnd-pathStart,.07,5,paving);
}
// ICE KREAM: a parked, side-serving British seaside van. All dimensions
// use the same local grade as the theatre and the relocated bus shelter.
export const iceScreamStops=[];
buildIlfracombeLandmark();
function buildIceScream(){
 const shelter=shelterAnchors.find(s=>s.label==='Ilfracombe');
 const arcade=practiceVenues.find(v=>v.id==='sunspot');
 if(!shelter||!arcade||!landmarkGrade)return;
 const y=shelter.y;
 // Long axis north-south; the front cab points towards Sunspot (+Z).
 // Pick a clear footprint and hatch approach beside the rear of the shelter.
 const candidates=[[8,-3.3],[9,-4.3],[10,0],[9,3],[12,-2]];
 // Local -X (cab) -> world +Z; hatch -> world +X.
 let pos=null;
 for(const [dx,dz] of candidates){
  const x=shelter.x+dx,z=shelter.z+dz;
  if([[-3.6,-1.55],[-3.6,1.55],[3.6,-1.55],[3.6,1.55],[0,0],[-2.5,0],[2.5,0],[0,3]].every(([a,b])=>landmarkAt(x+b,z-a)&&canMove(x+b,z-a))){pos={x,z};break}
 }
 if(!pos)return;
 const {x,z}=pos;
 const blockStart=blocks.length,solidStart=solids.length;

 const cream=[.96,.88,.68],pink=[.82,.23,.32],rose=[.54,.12,.19],rubber=[.045,.048,.052],chrome=[.64,.67,.66],glass=[.16,.28,.30],dark=[.07,.08,.085],light=[.98,.91,.66];
 const B=(a,b,c,w,h,d,col)=>block(x+a,y+b,z+c,w,h,d,col);
 const P=(a,b,c)=>[x+a,y+b,z+c];
 function T(p,q,r,col){blocks.push({x:(p[0]+q[0]+r[0])/3,z:(p[2]+q[2]+r[2])/3,vertices:[p,q,r],color:col})}
 function Q(p,q,r,s,col){T(p,q,r,col);T(p,r,s,col)}
 // Cross sections sculpt a continuous curved coachbuilt body. The cab
 // and conversion share one roofline, with the nose projecting only slightly.
 const sections=[[-2.95,.76,1.48,1.72,.90],[-2.72,.48,1.81,2.02,1.14],[-2.37,.39,2.12,2.70,1.24],[-1.91,.36,2.86,3.08,1.29],[-1.48,.36,3.05,3.24,1.31],[1.90,.36,3.05,3.24,1.31],[2.46,.40,2.97,3.16,1.26],[2.77,.56,2.79,2.98,1.14]];
 function profile(row,side){const [u,bot,shoulder,top,w]=row;return [[u,bot,side*(w-.15)],[u,.88,side*w],[u,1.55,side*w],[u,shoulder,side*w],[u,top,side*(w-.27)]]}
 // Rounded wheel openings follow the tyre arc, built from individual strips
 // rather than placing wheels through a solid pink rectangle.
 const axles=[-1.98,1.88],R=.70;
 function lowerEdge(u,base){let h=base;for(const ax of axles){const d=Math.abs(u-ax);if(d<R)h=Math.max(h,.57+Math.sqrt(R*R-d*d))}return h}
 function lerpRow(u){let i=0;while(i<sections.length-2&&u>sections[i+1][0])i++;const a=sections[i],b=sections[i+1],t=(u-a[0])/(b[0]-a[0]);return a.map((v,k)=>v+(b[k]-v)*t)}
 const cuts=[...new Set([...sections.map(p=>p[0]),...axles.flatMap(ax=>Array.from({length:17},(_,j)=>ax-R*Math.cos(j*Math.PI/16))),-1.52,-.48,-.28,1.85,2.02,2.38])].filter(u=>u>=-2.95&&u<=2.77).sort((a,b)=>a-b);
 for(const side of [-1,1])for(let i=0;i<cuts.length-1;i++){
 const u=cuts[i],v=cuts[i+1],a=lerpRow(u),b=lerpRow(v),p=profile(a,side),q=profile(b,side);
 const l=lowerEdge(u,a[1]),m=lowerEdge(v,b[1]);
 Q(P(u,l,side*a[4]),P(v,m,side*b[4]),P(v,1.55,side*b[4]),P(u,1.55,side*a[4]),pink);
 // Window apertures interrupt the upper side skin; the glass or hatch
 // is placed behind the cream frame, not painted over a full body panel.
 const mid=(u+v)/2,opening=(mid>-1.52&&mid<-.48)||(mid>-.28&&mid<1.85)||(mid>2.02&&mid<2.38);
 if(!opening||side===-1){
 Q(P(...p[2]),P(...q[2]),P(...q[3]),P(...p[3]),cream);
 }else{
 const low=1.82,high=2.70;
 Q(P(...p[2]),P(...q[2]),P(v,low,side*b[4]),P(u,low,side*a[4]),cream);
 Q(P(u,high,side*a[4]),P(v,high,side*b[4]),P(...q[3]),P(...p[3]),cream);
 }
 Q(P(...p[3]),P(...q[3]),P(...q[4]),P(...p[4]),cream);
 }
 for(let i=0;i<sections.length-1;i++){
 const a=sections[i],b=sections[i+1];
 Q(P(a[0],a[3],-a[4]+.27),P(b[0],b[3],-b[4]+.27),P(b[0],b[3],b[4]-.27),P(a[0],a[3],a[4]-.27),cream);
 }
 // Front and rear end caps, curved windscreen following the rising nose.
 for(const row of [sections[0],sections[sections.length-1]]){
 const [u,bot,shoulder,top,w]=row;
 Q(P(u,bot,-w+.15),P(u,bot,w-.15),P(u,1.55,w),P(u,1.55,-w),pink);
 Q(P(u,1.55,-w),P(u,1.55,w),P(u,shoulder,w),P(u,shoulder,-w),cream);
 Q(P(u,shoulder,-w),P(u,shoulder,w),P(u,top,w-.27),P(u,top,-w+.27),cream);
 }
 Q(P(-2.43,1.94,-.98),P(-2.43,1.94,.98),P(-1.94,2.86,.98),P(-1.94,2.86,-.98),glass);
 Q(P(-2.435,1.94,-.035),P(-2.435,1.94,.035),P(-1.945,2.86,.035),P(-1.945,2.86,-.035),dark);
 B(-1.14,2.25,0,.08,.85,2.31,dark);
 for(const side of [-1,1]){
 B(-1.0,2.27,side*1.25,.99,.86,.055,dark);
 B(-1.0,2.27,side*1.282,.87,.74,.027,glass);
 B(-1.0,2.27,side*1.305,.045,.74,.025,cream);
 B(-1.62,2.03,side*1.40,.22,.33,.13,dark);
 B(-1.0,1.64,side*1.33,.26,.07,.05,chrome);
 }
 B(0,.77,0,5.36,.32,1.68,dark);
 // Real round tyres, inset hubs and separate wheel arches.
 for(const u of axles)for(const side of [-1,1]){
 const c=side*1.06,N=24;
 const p=(rr,t,d)=>P(u+rr*Math.cos(t),.57+rr*Math.sin(t),c+d);
 for(let j=0;j<N;j++){
 const t=j*2*Math.PI/N,v=(j+1)*2*Math.PI/N;
 Q(p(.57,t,-.24),p(.57,v,-.24),p(.57,v,.24),p(.57,t,.24),rubber);
 for(const k of [-1,1]){
 const d=k*.24;
 Q(p(.57,t,d),p(.57,v,d),p(.29,v,d),p(.29,t,d),rubber);
 T(p(0,0,d+k*.012),p(.29,t,d+k*.012),p(.29,v,d+k*.012),chrome);
 T(p(0,0,d+k*.022),p(.12,t,d+k*.022),p(.12,v,d+k*.022),dark);
 }
 }
 }
 // Hatch opens to a shallow, richly detailed service compartment.
 B(.78,2.27,.52,2.10,.97,.08,dark);
 B(.78,1.80,1.26,2.20,.12,.44,chrome);
 B(.78,2.72,1.31,2.24,.09,.14,rose);
 for(const u of [-.29,1.85])B(u,2.27,1.31,.09,.90,.08,rose);
 B(.78,2.77,1.36,2.20,.09,.20,cream);
 B(2.20,2.26,1.30,.35,.80,.07,dark);
 B(2.20,2.26,1.35,.28,.70,.04,[.91,.86,.70]);
 for(let k=0;k<5;k++)B(2.20,2.51-k*.11,1.38,.20,.028,.018,rose);
 B(1.35,2.13,.83,.48,.58,.35,chrome);
 for(const u of [1.24,1.44])B(u,2.08,1.03,.08,.25,.08,dark);
 B(.10,2.37,.76,.88,.055,.24,cream);
 for(let j=0;j<5;j++){
 const col=[[.83,.27,.31],[.94,.76,.28],[.28,.56,.62],[.80,.82,.62],[.72,.34,.48]][j];
 B(-.27+j*.18,2.48,.77,.12,.22,.13,col);
 B(-.27+j*.18,2.61,.77,.08,.045,.08,cream);
 }
 for(let j=0;j<4;j++)B(-.18+j*.27,1.97,.98,.23,.20,.24,[.94,.78+j*.035,.57]);
 B(.78,2.67,.91,1.95,.07,.12,light);
 // Dark window and painted trim on the opposite side.
 B(.79,2.27,-1.315,2.13,.94,.045,dark);
 B(.79,2.27,-1.345,2.02,.82,.025,glass);
 B(.79,2.27,-1.365,.055,.82,.025,cream);
 // Period chrome bumpers, small grille and round headlights.
 B(-2.99,.79,0,.15,.17,2.10,chrome);B(2.82,.79,0,.15,.17,2.12,chrome);
 B(-2.962,1.23,0,.04,.31,.92,dark);
 for(let j=0;j<5;j++)B(-2.99,1.11+j*.055,0,.025,.023,.81,chrome);
 for(const side of [-1,1]){
 const c=side*.72;
 for(let j=0;j<16;j++){
 const t=j*Math.PI/8,v=(j+1)*Math.PI/8;
 T(P(-2.99,1.42,c),P(-2.99,1.42+.20*Math.sin(t),c+.20*Math.cos(t)),P(-2.99,1.42+.20*Math.sin(v),c+.20*Math.cos(v)),light);
 }
 B(2.78,1.28,side*.87,.08,.26,.19,rose);
 B(.1,1.55,side*1.32,5.0,.045,.035,rose);
 }
 B(-3.08,.96,0,.04,.16,.56,cream);B(2.91,.96,0,.04,.16,.56,[.90,.70,.18]);
 // Original Ice Kream lettering, a period roof fascia and modest cone
 // mounted near the front rather than towering over the whole vehicle.
 B(.65,3.09,1.10,2.15,.30,.15,[.76,.82,.80]);
 signText('ICE KREAM',x+.65,y+3.09,z+1.19,1.98,.20,1,dark);
 signText('ICE KREAM',x+.25,y+1.29,z+1.345,3.28,.26,1,cream);
 signText('ICE KREAM',x+.35,y+1.28,z-1.345,3.10,.29,-1,cream);
 const cone=[.76,.47,.24];
 for(let j=0;j<5;j++){const w=.11+j*.065;B(-1.57,3.22+j*.09,.72,w,.09,w,cone)}
 for(let j=0;j<4;j++){const w=[.43,.39,.28,.14][j];B(-1.57,3.67+j*.085,.72,w,.09,w,[.99,.86,.73])}
 solids.push({x,z,w:5.9,d:2.66});
 // Rotate all authored geometry (including tyre triangles and lettering) and
 // collision rectangles about the parking centre, preserving ground height.
 for(const list of [blocks.slice(blockStart),solids.slice(solidStart)])for(const p of list){
  if(p.vertices)p.vertices=p.vertices.map(([px,py,pz])=>[x+(pz-z),py,z-(px-x)]);
  const dx=p.x-x,dz=p.z-z;p.x=x+dz;p.z=z-dx;
  if(p.w!==undefined&&p.d!==undefined)[p.w,p.d]=[p.d,p.w];
 }
 iceScreamStops.push({x:x+2.05,z:z-.78,baseY:y,label:'Ice Kream — ice cream van',kind:'ice-scream'});
}
buildIceScream();


function buildBidefordQuay(){
 // One engineered straight embankment, aligned to the median existing west-bank edge.
 const edges=[];
 for(let z=1838;z>=1762;z-=4)for(let x=-650;x<=-590;x+=2){if(!water(x-2,z)&&water(x+2,z)&&!crossingAt(x,z)){edges.push(x);break}}
 const x=4*Math.round((edges.length?edges.sort((a,b)=>a-b)[Math.floor(edges.length/2)]:-624)/4);
 const y=1.5,zMin=1728,zMax=1840,mid=(zMin+zMax)/2,len=zMax-zMin;
 const rows=Array.from({length:len/4},(_,i)=>({x,z:zMax-2-i*4,y}));
 quayGrade={x,y,zMin,zMax};
 const stone=[.51,.49,.43],coping=[.68,.65,.56],dark=[.19,.23,.25],glass=[.16,.30,.35];
 bidefordQuay.push(...rows);
 block(x-1,(y-.13)/2,mid,2,y-.13,len,stone);blocks[blocks.length-1].material=1;
 block(x-6,y-.06,mid,12,.12,len,coping);blocks[blocks.length-1].material=8;
 block(x-.22,y+.12,mid,.44,.20,len,coping);
 block(x-.22,y+.34,mid,.18,.24,len,dark,true);
 for(let z=zMin+4;z<zMax;z+=12){block(x-.85,y+.38,z,.28,.76,.28,dark,true);block(x-.85,y+.76,z,.46,.14,.46,dark);}
 // Stepped landward exit at the open northern end, away from the river.
 const exitZ=zMin+16,exitX=x-12,landingX=exitX-12;
 const target=water(landingX-2,exitZ)?y:surface(landingX-2,exitZ);
 const n=Math.max(1,Math.ceil(Math.abs(target-y)/.25)),run=Math.max(12,n*1.5);
 for(let i=0;i<n;i++){const a=exitX-run*(i+1)/n,b=exitX-run*i/n,h=y+(target-y)*(i+1)/n;quaySteps.push({x0:a,x1:b,z0:exitZ-2,z1:exitZ+2,y:h});block((a+b)/2,h-.05,exitZ,b-a,.1,4,coping);blocks[blocks.length-1].material=8;}
 // Continuous Georgian/Victorian-inspired quay frontage, with shared party walls.
 const fronts=[
 [7,2,[.74,.57,.45],'brick',[.28,.37,.34]],
 [8,3,[.89,.83,.68],'render',[.46,.35,.23]],
 [7,2,[.94,.92,.85],'render',[.22,.31,.29]],
 [6,3,[.83,.85,.81],'parapet',[.29,.40,.44]],
 [10,3,[.90,.89,.82],'render',[.40,.28,.20]],
 [8,2,[.78,.77,.66],'render',[.29,.38,.30]],
 [11,3,[.77,.80,.76],'formal',[.24,.32,.35]],
 [7,3,[.90,.87,.78],'render',[.43,.31,.25]],
 [8,2,[.85,.80,.70],'render',[.22,.33,.36]],
 [8,3,[.92,.90,.84],'parapet',[.36,.30,.24]]
 ];
 const face=x-12.35,depth=8,cream=[.91,.89,.80],slate=[.24,.27,.28],sash=[.13,.23,.28];
 let start=1760;
 function roofQuad(a,b,c,d,col){blocks.push({x:(a[0]+b[0]+c[0]+d[0])/4,z:(a[2]+b[2]+c[2]+d[2])/4,vertices:[a,b,c],color:col},{x:(a[0]+b[0]+c[0]+d[0])/4,z:(a[2]+b[2]+c[2]+d[2])/4,vertices:[a,c,d],color:col})}
 for(let i=0;i<fronts.length;i++){
 const [width,floors,col,style,shop]=fronts[i],z=start+width/2,h=2.55+(floors-1)*2.05,base=y,back=face-depth,top=base+h;
 start+=width;
 // Deep foundation prevents gaps on the sloping hillside behind the terrace.
 block(face-depth/2,(base-4)/2,z,depth,base+4,width,i===7?[.085,.085,.10]:col);
 if(i===7){
  // Recessed arcade occupies the ground floor between its neighbours.
  const opening=4.0,recess=4.0;
  block(face-depth/2,base+(h+4.0)/2,z,depth,h-4.0,width,col);
  block(face-(depth+recess)/2,base+2,z,depth-recess,4,width,col,true);
  for(const side of [-1,1])block(face-recess/2,base+2,z+side*(width+opening)/4,recess,4,(width-opening)/2,col,true);
  // Only bridge the gap between facade and quay, without overlapping either floor.
  block((face+x-12)/2,base-.06,z,x-12-face,.12,opening,[.085,.085,.10]);
  // Matte charcoal interior linings, kept clear of the collision geometry.
  block(face-recess+.035,base+2,z,.07,3.98,opening,[.035,.04,.055]);
  for(const side of [-1,1])block(face-recess/2,base+2,z+side*(opening/2-.035),recess,3.98,.07,[.045,.05,.065]);
  block(face-recess/2,base+3.96,z,recess,.08,opening-.14,[.025,.03,.04]);
 }else{block(face-depth/2,base+h/2,z,depth,h,width,col,true);if(style==='brick')blocks[blocks.length-1].material=1;}
 const F=(dz,dy,w,ht,dep,k,off=.04)=>block(face+off,base+dy,z+dz,dep,ht,w,k);
 F(0,h-.12,width,.18,.24,cream,.10);
 if(style==='formal'||style==='brick'){for(const side of [-1,1])F(side*(width/2-.24),h/2,.37,h,.20,cream,.12);F(0,2.55,width,.14,.18,cream,.10)}
 if(style==='parapet'){F(0,h+.38,width,.82,.34,col,.08);F(0,h+.83,width,.14,.42,cream,.10)}
 const bays=width>=10?4:width>=7?3:2;
 for(let f=i===7?2:1;f<floors;f++)for(let k=0;k<bays;k++){
 const u=(k-(bays-1)/2)*(width/(bays+0.65)),v=2.55+(f-.5)*2.05,ww=style==='formal'?1.12:.88;
 F(u,v,ww+.20,1.48,.16,cream,.09);F(u,v,ww,1.28,.08,sash,.19);
 F(u,v, .065,1.28,.05,cream,.25);F(u,v-.02,ww,.065,.05,cream,.25);
 if(style==='formal'){F(u,v+.78,ww+.28,.13,.19,cream,.13);F(u,v-.78,ww+.28,.12,.21,cream,.14)}
 }
 // Painted traditional ground-floor shop fronts: doors, pilasters, fascia and display panes.
 if(i===7){
   const arcade=[.075,.11,.19],neon=[.35,.88,.38];
   F(0,3.58,width-.28,.55,.22,arcade,.24);
   F(0,3.91,width-.18,.10,.27,neon,.25);
   for(const u of [-2.08,2.08])F(u,1.65,.18,3.30,.25,neon,.25);
   const first=blocks.length;signText('THE CROSSING',face,y+3.58,z,width-.65,.38,1,[.94,.96,.84]);
   for(const b of blocks.slice(first)){const dx=b.x-face;b.x=face+.37;b.z=z-dx;[b.w,b.d]=[b.d,b.w]}
   F(0,4.02,width-.30,.18,.7,arcade,.38);
  }else{
  F(0,1.22,width-.28,2.44,.15,shop,.11);
 F(0,2.20,width-.38,.43,.19,shop,.22);F(0,2.45,width-.20,.09,.26,cream,.23);
 const door=-width/2+.85;F(door,.98,.82,1.92,.12,[.16,.22,.22],.23);F(door,1.36,.54,.78,.06,sash,.31);
 const avail=width-2.1,displayStart=-width/2+1.65,panes=width>=9?4:3;
 for(let k=0;k<panes;k++){const u=displayStart+(k+.5)*avail/panes;F(u,1.13,avail/panes-.13,1.24,.08,[.22,.32,.34],.23);F(u,1.13,.045,1.24,.04,cream,.28)}
 for(const u of [-width/2+.18,-width/2+1.52,width/2-.18])F(u,1.18,.18,2.34,.23,shop,.25);
 F(0,.36,width-.4,.18,.18,shop,.24);
 // Small sign fascia stripes instead of invented real business names.
 for(let k=0;k<Math.floor(width*1.8);k++){const u=(k-(Math.floor(width*1.8)-1)/2)*.29;if((k+i)%4!==0)F(u,2.20,.12,.085,.035,cream,.34)}
 }
  const ridge=top+(style==='parapet'?.65:1.30),z0=z-width/2,z1=z+width/2,mx=face-depth/2;
 roofQuad([back-.12,top,z0],[mx,ridge,z0],[mx,ridge,z1],[back-.12,top,z1],slate);
 roofQuad([mx,ridge,z0],[face+.12,top,z0],[face+.12,top,z1],[mx,ridge,z1],slate);
 for(const zz of [z0,z1])blocks.push({x:mx,z:zz,vertices:[[back,top,zz],[face,top,zz],[mx,ridge,zz]],color:col});
 if(i%3!==1){block(mx-.8,ridge+.38,z+width*.31,.58,.82,.65,[.54,.39,.31]);block(mx-.8,ridge+.83,z+width*.31,.71,.12,.77,[.36,.31,.28]);}
 }
 function boat(p,len,col,work){
  const x=p.x+3.4,z=p.z;
  if(![[-1,-len/2+1],[1,-len/2+1],[0,0],[-1,len/2-1],[1,len/2-1]].every(([dx,dz])=>water(x+dx,z+dz)))return;
  const B=(dx,dy,dz,w,h,d,c)=>block(x+dx,dy,z+dz,w,h,d,c);
  B(0,.18,0,3.3,.65,len-2,col);B(0,.24,-len/2+.7,2.3,.7,1.8,col);B(0,.24,len/2-.7,2.1,.7,1.7,col);
  B(0,.64,0,3.15,.28,len-1.5,[.88,.87,.78]);B(0,.85,0,2.9,.16,len-1.8,[.37,.38,.35]);
  B(0,1.58,-len*.21,2.3,1.4,2.5,[.91,.91,.82]);B(0,2.03,-len*.21-1.28,1.9,.65,.10,glass);
  for(const side of [-1,1])B(side*1.17,2.03,-len*.21,.08,.65,1.8,glass);
  B(0,2.36,-len*.21,2.6,.19,2.8,[.24,.29,.30]);B(0,3.22,-len*.21,.13,1.6,.13,dark);
  if(work){B(.75,1.5,len*.2,.22,1.5,.22,[.82,.45,.18]);B(.75,2.35,len*.2-.65,.23,.22,1.5,[.82,.45,.18]);B(.75,1.95,len*.2-1.4,.12,.7,.12,dark);}
  for(const side of [-1,1])for(const dz of [-len*.28,len*.28])B(side*1.68,.53,dz,.22,.42,.34,dark);
 }
 for(const [fraction,len,col,work] of [[.18,9,[.75,.20,.13],true],[.48,12,[.82,.28,.14],true],[.78,7,[.20,.43,.59],false]]){const p=rows[Math.floor((rows.length-1)*fraction)];boat(p,len,col,work)}
}


// Ilfracombe: stylised present-day harbour, informed by the historic plan.
// Coordinates of Verity from the OS grid reference SS5260 4786.
function buildIlfracombeHarbour(){
 const {x,z}=ilfracombeHarbour,y=1.5,stone=[.55,.51,.43],coping=[.73,.70,.61],iron=[.18,.23,.23],bronze=[.28,.50,.42],patina=[.37,.57,.48],dark=[.19,.35,.30];
 const B=(dx,dy,dz,w,h,d,col,solid=false,mat=0)=>{block(x+dx,y+dy,z+dz,w,h,d,col,solid);blocks[blocks.length-1].material=mat};
 for(const p of harbourPads){block(p.x,p.y/2,p.z,p.w,p.y,p.d,stone);blocks[blocks.length-1].material=1;block(p.x,p.y+.025,p.z,p.w,.05,p.d,coping);blocks[blocks.length-1].material=8}
 for(let dx=-28;dx<=-7;dx+=3){B(dx,.38,3.6,.15,.76,.15,iron);B(dx,.78,3.6,2.95,.10,.10,iron,true)}
 for(let dz=0;dz<=17;dz+=3){B(-35.5,.4,dz,.18,.8,.18,iron);B(-35.5,.78,dz,.1,.1,2.95,iron,true)}
 // Verity: low-poly bronze silhouette with stepped book plinth, raised arm and sword.
 B(0,.18,0,2.6,.36,2.0,dark,true);B(.08,.48,.02,2.2,.25,1.7,bronze,true);B(-.12,.72,-.06,1.9,.24,1.5,patina,true);
 // Approximate height in game deliberately enlarged relative to the terrain scale.
 B(-.36,1.03,0,.48,.38,.85,bronze);B(.38,1.03,.06,.48,.38,.85,bronze);
 B(-.31,1.83,0,.34,1.35,.40,bronze);B(.31,1.83,.08,.35,1.35,.42,patina);
 B(-.24,2.85,0,.46,1.10,.48,bronze);B(.24,2.85,.08,.46,1.10,.48,patina);
 B(0,3.48,0,.86,.68,.62,bronze);B(0,4.05,.14,.78,.70,.83,patina);B(0,4.67,0,.76,.82,.56,bronze);B(0,5.12,0,1.02,.34,.57,patina);
 B(0,5.44,0,.28,.35,.29,bronze);B(0,5.85,.02,.54,.65,.49,patina);B(0,6.12,-.08,.51,.24,.43,dark);
 B(-.61,4.67,0,.27,.84,.28,bronze);B(-.69,3.95,.03,.23,.75,.24,patina);B(-.72,3.55,.04,.23,.28,.25,bronze);
 B(.57,5.62,0,.27,.98,.28,bronze);B(.53,6.46,0,.22,.78,.23,patina);B(.53,6.91,0,.26,.30,.26,bronze);
 B(.53,7.12,0,.12,.35,.12,dark);B(.53,7.32,0,.60,.10,.13,dark);B(.53,8.52,0,.12,2.32,.065,[.76,.78,.71]);B(.53,9.73,0,.06,.16,.05,[.84,.85,.78]);
 // Scales hanging from lowered hand.
 B(-.72,3.18,.04,.06,.54,.06,dark);B(-.72,2.94,.04,.72,.06,.09,bronze);for(const q of [-1,1]){B(-.72+q*.28,2.73,.04,.035,.38,.035,dark);B(-.72+q*.28,2.52,.04,.37,.06,.28,patina)}
 // Landing facilities, no ferry transition until Lundy exists.
 B(-22,.12,3.6,6,.24,2.6,[.43,.42,.39]);B(-22,.55,3.6,.15,1.1,.15,iron);B(-22,1.20,3.6,3.6,.7,.13,[.12,.23,.28]);signText('LUNDY FERRY',x-22,y+1.2,z+3.68,3.3,.32,1,[.96,.94,.82]);
 for(let i=0;i<4;i++)B(-27+i*3,.28,2.8,.30,.56,.30,iron,true);
 // Harbour boats placed only in wet cells.
 for(const [dx,dz,len,col] of [[-15,11,7,[.77,.21,.16]],[-23,12,8,[.22,.44,.64]],[-9,16,6,[.83,.81,.69]],[-28,20,6,[.19,.53,.42]]]){
 if(![[-1,-len/2],[1,-len/2],[-1,len/2],[1,len/2]].every(([a,b])=>water(x+dx+a,z+dz+b)))continue;
 const F=(a,b,c,w,h,d,k)=>block(x+dx+a,b,z+dz+c,w,h,d,k);
 F(0,.16,0,2.5,.65,len-1,col);F(0,.18,-len/2+.35,1.5,.55,.9,col);F(0,.6,0,2.35,.18,len-1,[.88,.87,.79]);F(0,1.12,-len*.18,1.8,.90,1.8,[.93,.91,.82]);F(0,1.35,-len*.18-.92,1.55,.4,.08,[.18,.34,.39]);F(0,1.65,-len*.18,2,.15,2,iron);F(0,2.2,-len*.18,.09,1.05,.09,iron);
 }
 // Lantern Hill chapel: locate the existing hill on the north side of the quay.
 let hill=null;for(let dx=-26;dx<=-8;dx+=2)for(let dz=-20;dz<=-7;dz+=2){const a=x+dx,b=z+dz,h=surface(a,b);if(!water(a,b)&&canMove(a,b)&&(!hill||h>hill.y))hill={x:a,z:b,y:h}}
 if(hill){const q=hill;block(q.x,q.y+1.6,q.z,4.2,3.2,5.0,[.73,.66,.51],true);for(let i=0;i<4;i++)block(q.x,q.y+3.25+i*.28,q.z,4.6-i*.95,.32,5.4,[.38,.34,.29]);block(q.x,q.y+1.0,q.z+2.52,.9,2,.08,[.27,.22,.17]);block(q.x+2.13,q.y+1.9,q.z,.08,1.1,.65,[.22,.33,.35]);}
}
buildIlfracombeHarbour();
 // MS Oldenburg — stylised passenger ferry, berthed offshore in verified water.
 function buildOldenburg(){
 const o=ilfracombeHarbour;let pos=null;
 // Prefer a berth parallel to the quay; search outwards rather than place on land.
 for(let r=14;r<=80&&!pos;r+=3)for(let i=0;i<32&&!pos;i++){
 const t=i*Math.PI/16,x=o.x-22+r*Math.cos(t),z=o.z+5+r*Math.sin(t);
 for(const turn of [0,1]){
 const samples=Array.from({length:8},(_,j)=>-13+26*j/7).flatMap(a=>[-2.7,0,2.7].map(b=>turn?[b,a]:[a,b]));
 if(samples.every(([a,b])=>water(x+a,z+b))){pos={x,z,turn};break}
 }}
 if(!pos)return;
 const {x,z,turn}=pos;
 const black=[.045,.063,.075],white=[.91,.91,.85],deck=[.48,.25,.19],glass=[.10,.22,.27],rail=[.72,.75,.72],ochre=[.76,.65,.43];
 const P=(a,b,c)=>turn?[x-c,b,z+a]:[x+a,b,z+c];
 const B=(a,b,c,w,h,d,col)=>{const p=P(a,b,c);block(p[0],p[1],p[2],turn?d:w,h,turn?w:d,col)};
 function T(a,b,c,col){const p=P(...a),q=P(...b),r=P(...c);blocks.push({x:(p[0]+q[0]+r[0])/3,z:(p[2]+q[2]+r[2])/3,vertices:[p,q,r],color:col})}
 function Q(a,b,c,d,col){T(a,b,c,col);T(a,c,d,col)}
 // Long black hull with rounded stern, raised pointed bow and red working deck.
 const frames=[[-13,0.6,.8],[-12,2.15,1.05],[-9,2.65,1.16],[6.8,2.65,1.2],[10,2.0,1.55],[13,0.05,2.35]];
 for(let i=0;i<frames.length-1;i++){
 const [a,wa,ha]=frames[i],[b,wb,hb]=frames[i+1];
 for(const side of [-1,1]){
 Q([a,-.28,side*wa*.72],[b,-.28,side*wb*.72],[b,hb,side*wb],[a,ha,side*wa],black);
 }
 Q([a,ha,-wa],[b,hb,-wb],[b,hb,wb],[a,ha,wa],deck);
 }
 Q([-13,-.28,-.45],[-13,-.28,.45],[-13,.8,.6],[-13,.8,-.6],black);
 // White passenger saloon, bridge with wraparound glazing and funnel.
 B(-3.5,1.83,0,14.5,1.38,4.65,white);
 B(-8.8,3.03,0,4.0,1.12,3.75,white);
 B(3.9,3.05,0,4.4,2.2,4.65,white);
 B(4.2,4.37,0,4.0,.32,4.85,white);
 B(6.13,3.75,0,.08,.66,4.12,glass);
 for(const side of [-1,1]){
 for(let j=0;j<8;j++)B(-9.3+j*1.65,1.9,side*2.34,1.04,.61,.07,glass);
 for(let j=0;j<3;j++)B(2.75+j*1.03,3.73,side*2.34,.81,.58,.07,glass);
 for(let j=0;j<3;j++)B(-10.05+j*1.15,3.05,side*1.89,.92,.52,.07,glass);
 }
 B(-.1,3.6,0,2.0,2.0,1.9,ochre);B(-.1,4.65,0,2.07,.32,1.97,black);
 // Upper deck handrails and posts, paired masts and radar.
 for(const side of [-1,1]){
 B(-11.6,1.75,side*2.15,2.3,.055,.055,rail);
 B(-11.6,1.45,side*2.15,2.3,.055,.055,rail);
 B(-3.2,3.0,side*2.12,7.3,.06,.06,rail);
 for(let j=0;j<9;j++)B(-6.7+j*.85,2.77,side*2.12,.055,.55,.055,rail);
 for(let j=0;j<4;j++)B(-12.65+j*.72,1.48,side*2.15,.055,.59,.055,rail);
 B(8.55,2.16,side*1.68,3.7,.06,.06,rail);
 for(let j=0;j<5;j++)B(6.9+j*.8,1.94,side*1.68,.06,.55,.06,rail);
 B(-7.8,3.55,side*1.05,2.7,.4,.75,ochre);
 }
 for(const a of [-7.1,4.6]){
 B(a,5.5,0,.13,4.5,.13,black);B(a,6.7,0,1.4,.08,.10,rail);
 B(a,7.8,0,.07,.8,.07,rail);
 }
 B(4.6,7.15,.37,.85,.10,.25,white);
 B(4.6,6.55,.45,.06,.40,.8,white);B(4.6,6.55,.45,.075,.08,.8,[.78,.15,.17]);
 // Bow cargo crane and deck fittings.
 B(8.1,2.45,-.8,.32,1.8,.32,black);B(9.35,3.27,-.8,2.7,.17,.24,black);B(10.55,2.85,-.8,.055,.7,.055,rail);
 for(const a of [-11.6,9.5])for(const side of [-1,1])B(a,1.55,side*1.25,.26,.40,.26,black);
 // Name on both bow sides; transform lettering with the hull.
 for(const side of [-1,1]){
 const first=blocks.length;
 signText('OLDENBURG',x+9.0,1.25,z+side*2.18,3.7,.29,side,white);
 if(turn)for(const p of blocks.slice(first)){const a=p.x-x,b=p.z-z;p.x=x-b;p.z=z+a;[p.w,p.d]=[p.d,p.w]}
 }
 }
 buildOldenburg();

 // Pack o' Cards: landmark at the recorded OS grid position, stylised at pedestrian scale.
 export const packOCards={...gridToWorld(258330,146710),label:"Pack o' Cards"};
 function buildPackOCards(){
 const {x,z}=packOCards,y=surface(x,z),white=[.91,.90,.86],slate=[.18,.21,.24],black=[.075,.085,.09],glass=[.16,.22,.25],pot=[.48,.24,.15];
 const B=(a,b,c,w,h,d,col,solid=false)=>block(x+a,y+b,z+c,w,h,d,col,solid);
 const tri=(a,b,c,col)=>blocks.push({x:x+(a[0]+b[0]+c[0])/3,z:z+(a[2]+b[2]+c[2])/3,vertices:[a,b,c].map(v=>[x+v[0],y+v[1],z+v[2]]),color:col});
 const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)};
 function gable(a,c,w,d,h,r){
 B(a,h/2,c,w,h,d,white,true);
 const l=a-w/2-.15,rr=a+w/2+.15,f=c+d/2+.18,b=c-d/2-.18;
 quad([l,h,b],[a,h+r,b],[a,h+r,f],[l,h,f],slate);
 quad([a,h+r,b],[rr,h,b],[rr,h,f],[a,h+r,f],slate);
 for(const zz of [c+d/2,c-d/2])tri([a-w/2,h,zz],[a+w/2,h,zz],[a,h+r,zz],white);
 }
 function window(a,b,c,w,h,side=1){
 B(a,b,c,w+.18,h+.16,.12,black);
 B(a,b,c+side*.075,w,h,.06,glass);
 B(a,b,c+side*.12,.07,h,.045,black);
 B(a,b,c+side*.12,w,.07,.045,black);
 B(a,b-h/2-.09,c+side*.09,w+.28,.13,.22,black);
 }
 // Foundation extends down to avoid a floating building on the valley slope.
 B(0,-5,0,19,10,12,[.71,.70,.66]);
 gable(0,0,18,11,5.4,2.5);
 gable(0,5.3,9,5,5.8,2.4);
 // Tall central five-storey block with stepped shoulders and slate bands.
 B(0,8.6,-.5,7.1,6.4,6.6,white);
 B(0,12.3,-.5,5.2,3.1,5.1,white);
 B(0,11.1,-.5,7.4,.22,6.9,slate);
 B(0,13.9,-.5,5.55,.25,5.45,slate);
 for(const a of [-2.1,2.1])for(const c of [-2.5,1.5]){
 B(a,14.25,c,1.0,3.7,1.0,white);
 B(a,16.15,c,1.14,.17,1.14,slate);
 B(a,16.43,c,.38,.42,.38,pot);
 }
 for(const a of [-3.25,3.25])for(const c of [-2.9,1.9]){
 B(a,10.8,c,1.05,5.1,1.1,white);
 B(a,13.4,c,1.17,.18,1.22,slate);
 B(a,13.66,c,.40,.40,.40,pot);
 }
 // Cast iron rooftop railings.
 for(const c of [-2.95,1.95]){
 B(0,14.32,c,4.0,.065,.065,black);
 for(let a=-1.8;a<=1.81;a+=.3)B(a,14.15,c,.045,.46,.045,black);
 }
 for(const side of [-1,1]){
 const a=side*2.53;
 B(a,14.32,-.5,.065,.065,3.8,black);
 for(let c=-2.15;c<=1.2;c+=.3)B(a,14.15,c,.045,.46,.045,black);
 }
 for(const side of [-1,1]){
 for(const a of [-1.6,1.6])window(a,9.6,-.5+side*3.31,.85,1.25,side);
 window(0,12.65,-.5+side*2.56,.9,1.28,side);
 for(const a of [-6.7,6.7]){window(a,3.8,side*5.52,1.05,1.55,side);window(a,1.45,side*5.52,1.12,1.55,side)}
 }
 for(const a of [-2.9,0,2.9])window(a,4.1,7.82,1.0,1.55);
 window(0,6.55,7.82,1.0,1.65);
 for(const a of [-2.9,2.9])window(a,1.35,7.82,1.05,1.55);
 B(0,1.15,7.83,1.45,2.3,.14,black);
 B(0,2.55,8.12,2.6,.20,.85,slate);
 B(0,5.27,7.84,7.2,.7,.08,white);
 signText("Pack o' Cards",x,y+5.27,z+7.91,6.8,.53,1,black);
 signText("Pack o' Cards",x,y+4.95,z-5.63,7.5,.55,-1,black);
 }
 buildPackOCards();
