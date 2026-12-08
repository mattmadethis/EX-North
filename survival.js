import {campus,busStops,busStation,terrainKind,canMove,surface,pathDistance,solids,sites,iceScreamStops} from './survey-world.js?v=355';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const foodPoints=[{x:campus.x+12.8,z:campus.z-3,face:'west',label:'College vending machine'}];
for(const s of busStops){if(s.label==='Barnstaple'){foodPoints.push({x:busStation.x-8,z:busStation.z-6.8,label:'Bus station vending machine'});continue}foodPoints.push({x:s.x+2.1,z:s.z-2.42,baseY:surface(s.x,s.z),label:s.label+' vending machine'});}
foodPoints.push(...iceScreamStops);
for(const f of foodPoints.filter(f=>f.kind!=='ice-scream'))solids.push({x:f.x,z:f.z,w:f.face==='west'?1.8:2.1,d:f.face==='west'?2.1:1.8});
export const nearbyFood=p=>foodPoints.find(f=>dist(p,f)<3);
const safe=p=>Math.abs(p.x-campus.x)<26&&Math.abs(p.z-campus.z)<22||busStops.some(s=>dist(p,s)<9)||foodPoints.some(s=>dist(p,s)<5);
const goatZone=p=>sites.some(s=>s.id==='valley'&&dist(s,p)<180);
const rural=p=>['field','land','moor','wood','wetland'].includes(terrainKind(p.x,p.z));
export function foodGeometry(){return foodPoints.filter(f=>f.kind!=='ice-scream').flatMap(f=>{const y=f.baseY??surface(f.x,f.z),out=[],west=f.face==='west';function box(u,v,h,w,ht,d,color){u*=2;v*=2;h*=2;w*=2;ht*=2;d*=2;out.push({x:f.x+(west?-v:u),z:f.z+(west?u:v),y:y+h,w:west?d:w,h:ht,d:west?w:d,color})}
const shell=[.19,.34,.28],edge=[.10,.16,.14],glass=[.15,.25,.29];box(0,0,.98,1.05,1.96,.9,shell);box(0,.455,1.7,.94,.36,.025,edge);box(0,.472,1.7,.7,.10,.018,[.92,.94,.80]);box(-.13,.46,1.13,.67,1.0,.025,glass);for(let row=0;row<3;row++){const h=.82+row*.30;box(-.13,.478,h-.11,.64,.035,.025,[.48,.49,.43]);for(let col=0;col<4;col++){const colors=[[.88,.22,.12],[.93,.72,.19],[.19,.57,.77],[.35,.72,.36]];box(-.37+col*.16,.49,h,.105,.17,.03,colors[(row+col)%4]);box(-.37+col*.16,.508,h+.065,.10,.027,.01,[.91,.91,.83])}}
box(.32,.466,1.25,.16,.18,.035,[.06,.09,.08]);box(.32,.49,1.25,.11,.08,.015,[.54,.87,.50]);for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(.28+j*.075,.49,1.07-i*.075,.045,.045,.018,[.67,.68,.64]);box(.32,.49,.78,.13,.04,.025,[.08,.09,.08]);box(0,.46,.35,.68,.29,.04,edge);box(0,.49,.35,.56,.17,.025,[.04,.06,.05]);return out})}
export function survival(){let sheep=[],energy=100,cooldown=0,spawnClock=0,grace=3,notice='',noticeTime=0;function reset(){sheep=[];energy=100;cooldown=0;grace=3;notice='';noticeTime=0;spawnClock=0}
function say(s){notice=s;noticeTime=3}
function sprint(){energy=Math.max(0,energy-1)}
function refill(){energy=100;say('Energy restored');}
function tick(p,dt){cooldown=Math.max(0,cooldown-dt);grace=Math.max(0,grace-dt);noticeTime=Math.max(0,noticeTime-dt);spawnClock-=dt;sheep=sheep.filter(s=>dist(s,p)<85&&s.goat===goatZone(s));if(spawnClock<=0){spawnClock=1.4;if(sheep.length<7&&!safe(p)){for(let i=0;i<12;i++){const a=Math.random()*Math.PI*2,r=16+Math.random()*30,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,q={x,z};if(!safe(q)&&rural(q)&&canMove(x,z)&&pathDistance(x,z)>4&&Math.abs(surface(x,z)-surface(p.x,p.z))<8&&sheep.every(s=>dist(s,q)>8)){sheep.push({x,z,goat:goatZone(q),homeX:x,homeZ:z,angle:a,phase:Math.random()*6.28,angry:false,feral:Math.random()<.15,chaseTime:0});break}}}}
let danger=false,hit=false,goatDanger=false;for(const s of sheep){let d=dist(s,p);const wasAngry=s.angry;const trigger=s.feral?14:3.5,release=s.feral?27:10;s.chaseTime=wasAngry?s.chaseTime+dt:0;s.angry=!safe(p)&&grace<=0&&(wasAngry?d<release&&s.chaseTime<(s.feral?18:7):d<trigger);if(wasAngry&&!s.angry){s.rest=3;s.chaseTime=0} s.rest=Math.max(0,(s.rest||0)-dt);if(s.rest>0)s.angry=false;danger||=s.angry;goatDanger||=s.angry&&s.goat;// Choose occasional wandering headings, not a cumulative turn each frame.
s.turnTimer=(s.turnTimer??0)-dt;
if(s.angry){s.targetAngle=Math.atan2(p.z-s.z,p.x-s.x);s.blockedTime=0}
else if(Math.hypot(s.x-s.homeX,s.z-s.homeZ)>9){s.targetAngle=Math.atan2(s.homeZ-s.z,s.homeX-s.x)}
else if(s.turnTimer<=0){s.turnTimer=5+Math.random()*7;s.targetAngle=s.angle+(Math.random()-.5)*1.1;s.grazing=Math.random()<.32}
const target=s.targetAngle??s.angle,delta=Math.atan2(Math.sin(target-s.angle),Math.cos(target-s.angle)),turnRate=s.angry?5:1.1;
s.angle+=Math.max(-turnRate*dt,Math.min(turnRate*dt,delta));
let a=s.angle;
s.phase+=dt*2.4;
const speed=s.angry?(s.feral?5.4:4.5):s.grazing?0:.65;
const nx=s.x+Math.cos(a)*speed*dt,nz=s.z+Math.sin(a)*speed*dt;
if(speed>0){if(!safe({x:nx,z:nz})&&canMove(nx,nz)&&Math.abs(surface(nx,nz)-surface(s.x,s.z))<=.5){s.x=nx;s.z=nz;s.blockedTime=0}else if(!s.angry){s.blockedTime=(s.blockedTime||0)+dt;if(s.blockedTime>.7){s.targetAngle=s.angle+(Math.random()<.5?-1:1)*(1.3+Math.random()*.9);s.turnTimer=5+Math.random()*4;s.blockedTime=0}}}
d=dist(s,p);if(s.angry&&d<1.15&&Math.abs(p.feet-surface(s.x,s.z))<.85&&cooldown<=0){energy=Math.max(0,energy-10);cooldown=1.5;hit=true;say((s.goat?'Goat':'Sheep')+' attack! −10 energy');s.x-=Math.cos(a)*.5;s.z-=Math.sin(a)*.5;}}
return {danger,goatDanger,hit,dead:energy<=0}}
// Lundy-style sculpted livestock, rotated as complete meshes rather than
// expanding axis-aligned boxes when an animal changes direction.
function geometry(){return sheep.flatMap(s=>{
 const y=surface(s.x,s.z),co=Math.cos(s.angle),si=Math.sin(s.angle),out=[];
 const goat=s.goat,k=goat?.87:1;
 const wool=goat?[.53,.45,.34]:s.angry?[.86,.78,.68]:[.83,.81,.72],face=goat?[.36,.29,.22]:[.21,.20,.18],hoof=[.13,.12,.11],horn=[.72,.65,.50];
 function part(x,h,z,w,hh,d,col){
 // Local +Z is the nose; world forward follows existing movement angle.
 const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(([a,b,c])=>{const l=(x+a*w/2)*k,f=(z+c*d/2)*k;return [s.x+co*f-si*l,y+(h+b*hh/2)*k,s.z+si*f+co*l]});
 // Winding is reversed by the local-to-world reflection; match renderer's
 // authored-triangle convention (cross product points inward).
 for(const q of [[0,1,2,3],[4,7,6,5],[0,3,7,4],[1,5,6,2],[3,2,6,7],[0,4,5,1]]){for(const ids of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){const vertices=ids.map(i=>v[i]);out.push({x:s.x,z:s.z,vertices,color:col})}}
 }
 part(0,.88,0,.66,.70,1.35,wool);
 if(!goat){part(0,1.05,0,.78,.48,1.18,wool);part(0,.77,-.47,.72,.54,.45,wool)}
 const graze=!s.angry&&!!s.grazing;
 part(0,graze?.54:1.04,.72,.34,.45,.40,face);
 part(0,graze?.36:.94,.94,.32,.23,.26,face);
 for(const side of [-1,1]){
 part(side*.24,graze?.70:1.19,.73,.23,.12,.16,face);
 if(goat){part(side*.22,graze?.83:1.34,.67,.10,.27,.10,horn);part(side*.28,graze?.99:1.49,.61,.09,.12,.15,horn)}
 for(const end of [-1,1]){const swing=graze?0:Math.sin(s.phase*(s.angry?5:3)+side*end*Math.PI/2)*(s.angry?.18:.08);part(side*.23,.30,end*.46+swing,.13,.57,.14,face);part(side*.23,.07,end*.46+swing,.16,.14,.18,hoof)}
 part(side*.176,graze?.59:1.12,.81,.034,.065,.065,s.angry?[1,.12,.08]:[.12,.10,.09]);
 }
 part(0,.90,-.76,.12,.31,.13,face);
 return out
})}
return {tick,geometry,reset,refill,sprint,say,restoreEnergy(n){energy=Number.isFinite(n)?Math.max(1,Math.min(100,n)):100},get energy(){return energy},get notice(){return noticeTime>0?notice:''},get safe(){return safe}}}
