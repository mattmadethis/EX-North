import {busRoutes} from './bus-routes.js?v=283';
export function journeyMinutes(origin,destination,route,stops){
 const chain=['Barnstaple',...(busRoutes.find(r=>r.number===route)?.stops||[])],i=chain.indexOf(origin),j=chain.indexOf(destination);
 const names=i>=0&&j>=0?chain.slice(Math.min(i,j),Math.max(i,j)+1):[origin,destination];
 const pts=names.map(n=>stops.find(s=>s.label===n)).filter(Boolean);let d=0;
 for(let k=1;k<pts.length;k++)d+=Math.hypot(pts[k].x-pts[k-1].x,pts[k].z-pts[k-1].z)*.007324;
 return Math.max(5,Math.ceil((d*1.25/32*60+Math.max(0,pts.length-2)*2)/5)*5);
}
export function clockText(hour){const m=Math.floor(((hour%24+24)%24)*60+1e-6)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
export function drawJourney(canvas,p,night){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;const sky=c.createLinearGradient(0,0,0,h*.7);sky.addColorStop(0,night?'#152338':'#669eb7');sky.addColorStop(1,night?'#485469':'#c0d3c7');c.fillStyle=sky;c.fillRect(0,0,w,h);
function hills(base,amp,period,speed,color){c.fillStyle=color;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+8;x+=8)c.lineTo(x,base+Math.sin((x+p*speed)/period)*amp+Math.cos((x+p*speed)/(period*.51))*amp*.25);c.lineTo(w,h);c.fill()}
hills(h*.47,37,105,280,night?'#344b50':'#729086');hills(h*.62,33,64,750,night?'#283d38':'#6d9455');
c.fillStyle=night?'#34453b':'#8ca360';c.fillRect(0,h*.72,w,h*.28);
for(let i=0;i<12;i++){const x=((i*83-p*1500)% (w+100)+w+100)%(w+100)-50;c.fillStyle='#574c38';c.fillRect(x,h*.64,8,45);c.fillStyle=night?'#233c34':'#385c3f';c.fillRect(x-15,h*.60,38,39)}
c.fillStyle='#454b4d';c.fillRect(0,h*.78,w,h*.22);c.fillStyle='#d5cdb2';for(let i=0;i<14;i++){let x=((i*82-p*2400)%(w+82)+w+82)%(w+82)-82;c.fillRect(x,h*.91,40,3)}
const bx=w*.5-112,by=h*.78-99+Math.sin(p*95)*1.4;c.fillStyle='#e3dfd0';c.fillRect(bx,by,224,99);c.fillStyle='#317b87';c.fillRect(bx,by+63,224,30);c.fillStyle='#253d4b';for(let i=0;i<6;i++)c.fillRect(bx+8+i*35,by+13,29,42);c.fillStyle='#efc778';c.fillRect(bx+186,by+4,30,6);for(const x of [bx+40,bx+184]){c.fillStyle='#20292c';c.beginPath();c.arc(x,by+99,17,0,Math.PI*2);c.fill();c.fillStyle='#9da5a3';c.beginPath();c.arc(x,by+99,7,0,Math.PI*2);c.fill()}
}
