export const bounds=48,spawn={x:0,z:0},solids=[],blocks=[];
export const sites=[{id:'forest',x:0,z:-32,color:[.35,1,.65],label:'Forest'},{id:'cave',x:32,z:0,color:[.55,.65,1],label:'Cavern'},{id:'mountain',x:0,z:32,color:[.8,.95,1],label:'Mountain'},{id:'ruins',x:-32,z:0,color:[1,.65,.25],label:'Ruins'}];
export const interactions=sites.map(s=>({...s,x:s.x+(s.x===0?3:0),z:s.z+(s.z===0?3:0)}));
let seed=417;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function block(x,y,z,w,h,d,color,solid=false){blocks.push({x,y,z,w,h,d,color});if(solid)solids.push({x,z,w,d})}
export function zone(x,z,previous='hub'){const r=Math.max(Math.abs(x),Math.abs(z));if(r<(previous==='hub'?12:10))return 'hub';if(previous!=='hub'&&r<12)return previous;return Math.abs(x)>Math.abs(z)?(x>0?'cave':'ruins'):(z>0?'mountain':'forest')}
export function ground(x,z){return Math.max(0,Math.min(4,(z-14)*.15)) * Math.max(0,1-Math.abs(x)/18)}
const palettes={hub:[.42,.52,.39],forest:[.32,.47,.25],cave:[.29,.34,.39],mountain:[.57,.65,.67],ruins:[.47,.45,.31]};
for(let x=-48;x<48;x+=2)for(let z=-48;z<48;z+=2){let X=x+1,Z=z+1,k=zone(X,Z),y=ground(X,Z),p=palettes[k],road=Math.abs(X)<2.2||Math.abs(Z)<2.2;block(X,y-.6,Z,2,1.2,2,road?[.67,.53,.32]:p.map(v=>v*(.9+rand()*.2)))}
for(let i=0;i<160;i++){let x=rand()*88-44,z=-12-rand()*32;if(zone(x,z)!=='forest'||Math.abs(x)<5||Math.hypot(x,z+32)<6||solids.some(t=>Math.hypot(t.x-x,t.z-z)<2))continue;let h=3+Math.floor(rand()*3);block(x,h/2,z,.9,h,.9,[.36,.25,.16],true);block(x,h,z,3.5,2,3.5,[.18,.36,.22]);block(x,h+1.5,z,2.4,1.5,2.4,[.24,.44,.25]);block(x,h+2.5,z,1.3,1,1.3,[.34,.51,.28])}
// A roofed cavern with two open ends, a traversable central aisle and crystal walls.
for(let x=16;x<=44;x+=2){for(const z of [-8,8]){block(x,3,z,2,6,2,[.22,.27,.32],true);if(x%4===0)block(x,2,z*.81,.5,2,.6,[.35,.65,.85])}block(x,6.5,0,2,1,18,[.27,.31,.36]);}
for(let i=0;i<22;i++){let x=rand()*22-11,z=18+rand()*25;if(Math.abs(x)<5)continue;let h=1+rand()*3;block(x,ground(x,z)+h/2,z,2,h,2,[.68,.73,.74],true)}
// Open ruins, broken columns and archways on either side of a clear road.
for(const x of [-18,-24,-30,-38,-44])for(const z of [-6,6]){let h=2+Math.floor(rand()*4);block(x,h/2,z,1.6,h,1.6,[.57,.53,.39],true);block(x,h+.25,z,2,.5,2,[.65,.6,.43]);if(x===-24)block(x,5.8,0,1.8,1,12,[.56,.52,.39])}
for(const s of sites){const y=ground(s.x,s.z);block(s.x,y+.2,s.z,2,.4,2,[.45,.48,.43]);const x=s.x*.25,z=s.z*.25;block(x+ (s.x===0?3:0),1,z+(s.z===0?3:0),.5,2,.5,s.color,true)}
for(const s of interactions){block(s.x,ground(s.x,s.z)+.45,s.z,.8,.9,.8,s.color)}
export function canMove(x,z){return Math.abs(x)<bounds-.4&&Math.abs(z)<bounds-.4&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35)}
export function nearby(x,z,items=sites){return items.find(s=>Math.hypot(x-s.x,z-s.z)<2.5)}
export function collect(set,id){if(set.has(id)||!sites.some(s=>s.id===id))return false;set.add(id);return true}
