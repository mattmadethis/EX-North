import {moveBody,initBody} from './movement.js?v=267';
import {rows} from './lundy-dem.js';
// Independent island scene. OS Terrain 50 based island with interpreted walking routes.
const canvas=document.querySelector('#view'),gl=canvas.getContext('webgl',{antialias:true});
if(!gl){document.querySelector('#intro p').textContent='WebGL is unavailable on this browser.';throw Error('WebGL unavailable')}
const V=`attribute vec3 p;attribute vec3 c;uniform mat4 vp;uniform vec3 eye;varying vec3 color;varying vec3 worldPos;varying float dist;void main(){gl_Position=vp*vec4(p,1.);color=c;worldPos=p;dist=distance(eye,p);}`;
const F=`precision mediump float;varying vec3 color;varying vec3 worldPos;varying float dist;float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*4375.8545);}void main(){float grain=hash(floor(worldPos*19.));float fleck=hash(floor(worldPos*4.));float detail=(grain-.5)*.12+(fleck-.5)*.09;float fade=1.-smoothstep(30.,130.,dist);vec3 textured=color*(1.+detail*fade);gl_FragColor=vec4(mix(textured,vec3(.57,.73,.76),smoothstep(120.,650.,dist)),1.);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,V));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,F));gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
const pLoc=gl.getAttribLocation(program,'p'),cLoc=gl.getAttribLocation(program,'c'),vp=gl.getUniformLocation(program,'vp'),eye=gl.getUniformLocation(program,'eye');
const verts=[],solids=[],pads=[];
const grid=Array.from({length:105},()=>new Float32Array(47).fill(-2.4));
for(const [r,c,str] of rows)for(let i=0;i<str.length;i++)grid[r][c+i]=str.charCodeAt(i)===33?-2.4:(str.charCodeAt(i)-33)*1.6;
const spacing=7, cx=21,cz=52,cell=1;
const world=(c,r)=>[(c-cx)*spacing,(r-cz)*spacing];
function elevation(x,z){const u=x/spacing+cx,v=z/spacing+cz,c=Math.floor(u),r=Math.floor(v),a=u-c,b=v-r;const get=(i,j)=>grid[j]?.[i]??-2.4;return get(c,r)*(1-a)*(1-b)+get(c+1,r)*a*(1-b)+get(c,r+1)*(1-a)*b+get(c+1,r+1)*a*b}
const landing=world(34.15,91.8), village=world(19,83),pier={x:landing[0]+9,z:landing[1]};
const route=[landing,world(32.5,91),world(31,90),world(31,88.5),world(29,87.5),world(27,88),world(25,89),world(22,88.5),world(19,87),world(19,83),world(19,80),world(19,77),world(20,72),world(21,63),world(23,52),world(23,44),world(20,33),world(17,23),world(15,13),world(12,7)];
// Smooth traversable route from the landing: maintain a consistent grade
// even where coarse OS samples straddle the steep coastal slope.
const natural=(x,z)=>Math.max(-.1,elevation(x,z)*.175);
const approach=[ [landing[0]+11,landing[1]], [landing[0]+3,landing[1]], ...route];
const grades=[1.22];for(let i=1;i<approach.length;i++){const [x,z]=approach[i],a=approach[i-1],d=Math.hypot(x-a[0],z-a[1]);grades.push(Math.max(.5,Math.min(grades[i-1]+d*.28,Math.max(grades[i-1]-d*.28,natural(x,z)))))}
 // Backward pass limits sudden changes as the trail joins the plateau.
 for(let i=grades.length-2;i>1;i--){const d=Math.hypot(approach[i][0]-approach[i+1][0],approach[i][1]-approach[i+1][1]);grades[i]=Math.min(grades[i],grades[i+1]+d*.28)}
function pathHeight(x,z){let best=Infinity,h=0;for(let i=1;i<approach.length;i++){const a=approach[i-1],b=approach[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);if(d<best){best=d;h=grades[i-1]+t*(grades[i]-grades[i-1])}}if(best>9)return null;const t=Math.max(0,Math.min(1,(best-3.5)/5.5));return h*(1-t)+natural(x,z)*t}
function baseHill(x,z){return pathHeight(x,z)??natural(x,z)}
function hill(x,z){let h=baseHill(x,z);for(const p of pads){const dx=Math.abs(x-p.x)-p.w/2,dz=Math.abs(z-p.z)-p.d/2,d=Math.max(dx,dz);if(d<=0)return p.y;if(d<2.5){const t=d/2.5;h=p.y*(1-t)+h*t}}return h}
function sitePad(x,z,w,d){const samples=[];for(const a of [-1,0,1])for(const b of [-1,0,1])samples.push(natural(x+a*w/2,z+b*d/2));samples.sort((a,b)=>a-b);const y=Math.max(.5,Math.round(samples[4]*2)/2);const p={x,z,w:w+1.4,d:d+1.4,y};pads.push(p);return y}
// Render the same stepped terrain sampled by physics; smaller cells and
// half-unit quantisation allow the shared mainland step/jump limits.
function surface(x,z){return Math.round(hill(Math.floor(x/cell)*cell+cell/2,Math.floor(z/cell)*cell+cell/2)*2)/2}
function land(x,z){return surface(x,z)>.1}
function edge(x,z){if(!land(x,z))return -1;for(let d=2;d<=18;d+=2)if([[d,0],[-d,0],[0,d],[0,-d]].some(([a,b])=>!land(x+a,z+b)))return d;return 20}
function tri(a,b,c,col){for(const q of [a,b,c])verts.push(...q,...col)}
function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
function box(x,y,z,w,h,d,col,solid=false){const X=x-w/2,Y=y-h/2,Z=z-d/2,A=x+w/2,B=y+h/2,C=z+d/2;quad([X,B,Z],[A,B,Z],[A,B,C],[X,B,C],col);for(const [a,b,c,d,k] of [[[X,Y,Z],[X,B,Z],[X,B,C],[X,Y,C],.76],[[A,Y,Z],[A,Y,C],[A,B,C],[A,B,Z],.87],[[X,Y,Z],[A,Y,Z],[A,B,Z],[X,B,Z],.71],[[X,Y,C],[X,B,C],[A,B,C],[A,Y,C],.92]])quad(a,b,c,d,col.map(v=>v*k));if(solid)solids.push({x,z,w,d})}
const rock=[.48,.46,.40],grass=[.35,.47,.30],sand=[.77,.69,.49],track=[.59,.54,.42];
function pathDist(x,z){let d=Infinity;for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));d=Math.min(d,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return d}
quad([-1600,-.08,-1600],[1600,-.08,-1600],[1600,-.08,1600],[-1600,-.08,1600],[.19,.39,.49]);
for(let i=0;i<110;i++){const x=Math.sin(i*79.3)*480,z=Math.cos(i*19.7)*620;if(!land(x,z)){const w=4+6*(i%4);quad([x,0,z],[x+w,0,z+.2],[x+w,0,z+.48],[x,0,z+.28],[.38,.57,.62])}}
function cottage(x,z,w,d,h=4,col=[.76,.73,.65]){const y=sitePad(x,z,w,d);const base=[.43,.42,.39];box(x,y-.25,z,w+.16,.5,d+.16,base);box(x,y+h/2,z,w,h,d,col,true);
for(const side of [-1,1]){for(let row=0;row<3;row++)for(let j=0;j<Math.floor(w/.65);j++){const xx=x-w/2+.36+j*.65;const tint=.85+.12*Math.sin(j*17+row*9);box(xx,y+.12+row*.18,z+side*(d/2+.012),.59,.15,.025,base.map(v=>v*tint))}}
const roof=[.23,.27,.28],a=x-w/2-.22,b=x+w/2+.22,c=z-d/2-.24,e=z+d/2+.24;quad([a,y+h,c],[x,y+h+1.7,c],[x,y+h+1.7,e],[a,y+h,e],roof);quad([x,y+h+1.7,c],[b,y+h,c],[b,y+h,e],[x,y+h+1.7,e],roof);tri([a,y+h,e],[b,y+h,e],[x,y+h+1.7,e],col);tri([a,y+h,c],[x,y+h+1.7,c],[b,y+h,c],col);box(x,y+1,z+d/2+.025,1.22,2.18,.08,[.60,.58,.52]);box(x,y+1,z+d/2+.075,1,2,.08,[.22,.20,.17]);for(const a of [-w*.3,w*.3]){box(x+a,y+2.4,z+d/2+.025,1.2,1.3,.08,[.64,.62,.56]);box(x+a,y+2.4,z+d/2+.08,1,1.1,.08,[.13,.23,.27]);box(x+a,y+2.4,z+d/2+.13,.06,1.1,.03,[.73,.72,.66]);box(x+a,y+1.8,z+d/2+.10,1.25,.12,.22,base)}
for(let i=1;i<8;i++){const t=i/8;for(const side of [-1,1]){const xx=x+side*(w/2+.22)*t,yy=y+h+1.7*(1-t)+.018;quad([xx-.018,yy,c],[xx+.018,yy,c],[xx+.018,yy,e],[xx-.018,yy,e],[.17,.20,.22])}}box(x+w*.25,y+h+1.3,z-.6,.65,2,.65,rock)}
function light(x,z,h=12){const y=sitePad(x,z,4.6,4.6),r=2.2;box(x,y-.18,z,4.6,.36,4.6,[.47,.45,.42]);for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6;quad([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+1.65*Math.cos(b),y+h,z+1.65*Math.sin(b)],[x+1.65*Math.cos(a),y+h,z+1.65*Math.sin(a)],[.82,.81,.73])}box(x,y+h+.2,z,4.0,.4,4.0,rock);box(x,y+h+1.1,z,2.65,1.4,2.65,[.18,.31,.34]);box(x,y+h+2,z,3.2,.4,3.2,[.25,.29,.29]);solids.push({x,z,w:4.4,d:4.4})}
// Village layout interpreted from the supplied aerial references. Keep the
// landing climb undeveloped, with the settlement clustered on the plateau.
const at=(c,r)=>world(c,r);
const tavern=at(20.15,82.8),stores=at(17.9,80.3),barn=at(17.65,77.7),church=at(21.1,86.1),government=at(23,82.7),school=at(23.1,85.2);
const stone=[.62,.60,.54],slate=[.23,.27,.29],trim=[.83,.82,.75];
function lettering(label,x,y,z,width){const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.font='bold 42px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle='white';g.fillText(label,256,32,500);const pixels=g.getImageData(0,0,512,64).data,scale=width/512;for(let j=0;j<64;j+=2){for(let i=0;i<512;){if(pixels[(j*512+i)*4+3]<128){i++;continue}let k=i+1;while(k<512&&pixels[(j*512+k)*4+3]>=128)k++;const l=x+(i-256)*scale,h=x+(k-256)*scale,v=y+(32-j)*scale;quad([l,v,z],[h,v,z],[h,v-2*scale,z],[l,v-2*scale,z],trim);i=k}}}
function facade(x,z,w,d,h,name){cottage(x,z,w,d,h,stone);const y=surface(x,z);box(x,y+2.28,z+d/2+.14,w*.75,.46,.10,[.22,.25,.23]);lettering(name,x,y+2.30,z+d/2+.20,w*.70);
if(h>4)for(const dx of [-w*.32,0,w*.32]){box(x+dx,y+h-.85,z+d/2+.04,.95,1.15,.10,trim);box(x+dx,y+h-.85,z+d/2+.10,.77,.97,.04,[.16,.23,.25]);box(x+dx,y+h-.85,z+d/2+.135,.045,.97,.025,trim);}}
facade(...tavern,8.4,5.4,5.1,'MARISCO TAVERN');
facade(...stores,5.8,4.7,3.5,'GENERAL STORES');
cottage(...barn,7,9,4.4,[.53,.52,.48]);
for(const [c,r,w,d] of [[16.5,82.4,8,4.2],[16.4,83.7,7,4.2],[17.5,85.3,4.4,5.1],[20.6,78.6,4.2,5.7]]){const [x,z]=at(c,r);if(pathDist(x,z)>Math.hypot(w,d)/2+2.5&&edge(x,z)>5)cottage(x,z,w,d,3.6,stone)}
cottage(...government,4.7,7,4.5,[.77,.75,.67]);cottage(...school,4.3,6,3.5,stone);
// St Helen's: grey granite nave, smaller chancel, tall square crenellated
// tower and Gothic lancet glazing. Modelled from exterior references.
function buildChurch(x,z){
const y=sitePad(x,z,10,15),B=(a,b,c,w,h,d,col,solid=false)=>box(x+a,y+b,z+c,w,h,d,col,solid);
function nave(c,d,w,h){B(0,h/2,c,w,h,d,stone,true);const a=x-w/2-.18,b=x+w/2+.18,l=z+c-d/2-.17,r=z+c+d/2+.17;quad([a,y+h,l],[x,y+h+2.4,l],[x,y+h+2.4,r],[a,y+h,r],slate);quad([x,y+h+2.4,l],[b,y+h,l],[b,y+h,r],[x,y+h+2.4,r],slate);tri([a,y+h,l],[b,y+h,l],[x,y+h+2.4,l],stone);tri([a,y+h,r],[x,y+h+2.4,r],[b,y+h,r],stone);}
nave(1,8,6.4,5);nave(6.4,3,4.8,4.3);
B(0,5.7,-5,4.5,11.4,4.5,stone,true);B(0,11.5,-5,4.8,.35,4.8,trim);
for(const side of [-1,1])for(let i=-2;i<=2;i++){B(i*.89,12.02,-5+side*2.15,.46,.85,.48,stone);B(side*2.15,12.02,-5+i*.89,.48,.85,.46,stone)}
for(const side of [-1,1]){for(const zz of [-1.5,1.1,3.5,6.4]){const xx=side*(zz>5?2.42:3.22);B(xx,2.65,zz,.09,2,.65,trim);B(xx+side*.06,2.65,zz,.045,1.75,.44,[.16,.25,.29]);tri([x+xx+side*.08,y+3.5,z+zz-.22],[x+xx+side*.08,y+4.05,z+zz],[x+xx+side*.08,y+3.5,z+zz+.22],[.16,.25,.29]);}
for(const dx of [-.65,.65]){B(dx,9,-5+side*2.27,.65,2.3,.08,trim);B(dx,9,-5+side*2.33,.45,2.05,.06,[.15,.19,.20]);for(let k=0;k<5;k++)B(dx,8.25+k*.36,-5+side*2.38,.45,.08,.05,stone)}}
B(0,1.35,-7.29,1.15,2.7,.10,[.23,.22,.18]);}
buildChurch(...church);
const old=at(15.8,80.5),north=at(12,7),south=at(27,96),castle=at(32,94),tib=at(27,36);
light(...old,14);light(...north,11);light(...south,8);cottage(...castle,8,7,5,rock);cottage(...tib,5,4,3,rock);
for(const rr of [30,50,69]){const z=world(0,rr)[1];for(let x=-140;x<160;x+=3){if(!land(x,z)||edge(x,z)<5||pathDist(x,z)<4)continue;box(x,surface(x,z)+.42,z,2.9,.84,.75,rock,true)}}
// Generate terrain after building pads have been registered: rendering and
// player collision now sample identical flattened sites.
for(let x=-147;x<182;x+=cell)for(let z=-364;z<371;z+=cell){const X=x+cell/2,Z=z+cell/2,h=surface(X,Z);if(h<=.1)continue;const e=edge(X,Z),pd=pathDist(X,Z),patch=Math.sin(X*.19+Z*.11)*Math.cos(Z*.13-X*.07),noise=.96+.065*Math.sin(X*1.79+Z*.87)+.06*patch;const pad=pads.some(p=>Math.abs(X-p.x)<=p.w/2&&Math.abs(Z-p.z)<=p.d/2);const near=Math.hypot(X-village[0],Z-village[1])<35;const base=pad?[.59,.56,.48]:pd<2.1?track:h<3.3&&Z>240?sand:e<10?rock:near?[.43,.49,.31]:grass;const col=base.map(v=>Math.max(0,Math.min(1,v*noise)));box(X,h/2,Z,cell,h,cell,col)}
// A low landing jetty, gangway and the Oldenburg waiting in the bay.
box(pier.x-3,.55,pier.z,12,1.1,5.5,rock);box(pier.x-3,1.15,pier.z,12,.14,5.5,[.60,.57,.49]);
for(const z of [pier.z-2.3,pier.z+2.3])for(let x=pier.x-8;x<pier.x+3;x+=3)box(x,1.65,z,.18,.9,.18,[.20,.22,.23]);
const shipX=pier.x+12,shipZ=pier.z-8,black=[.045,.06,.07],white=[.91,.9,.84],deck=[.48,.25,.18],glass=[.13,.24,.28],rail=[.72,.75,.73];
function S(a,b,c,w,h,d,col){box(shipX+a,b,shipZ+c,w,h,d,col)}
const frames=[[-12,.6,1],[-10.8,2.1,1.15],[-7,2.5,1.25],[7,2.5,1.25],[10,1.6,1.55],[12,.08,2]];
for(let i=1;i<frames.length;i++){const [a,u,h]=frames[i-1],[b,v,k]=frames[i];for(const side of [-1,1])quad([shipX+a,-.3,shipZ+side*u*.7],[shipX+b,-.3,shipZ+side*v*.7],[shipX+b,k,shipZ+side*v],[shipX+a,h,shipZ+side*u],black);quad([shipX+a,h,shipZ-u],[shipX+b,k,shipZ-v],[shipX+b,k,shipZ+v],[shipX+a,h,shipZ+u],deck)}
S(-3,1.95,0,13,1.4,4.3,white);S(-8,3,0,4,1.2,3.4,white);S(3.5,3.05,0,4.1,2.1,4.4,white);S(3.5,4.2,0,4.4,.25,4.5,white);S(5.6,3.7,0,.08,.62,4,glass);S(-.3,3.7,0,1.8,2,1.7,[.76,.65,.43]);S(-.3,4.8,0,1.9,.3,1.8,black);
for(const side of [-1,1]){for(let i=0;i<8;i++)S(-8.5+i*1.5,1.98,side*2.17,.95,.6,.06,glass);for(let i=0;i<3;i++)S(2.4+i*1.05,3.7,side*2.22,.8,.6,.06,glass);S(-3,3,side*2,8,.07,.07,rail);for(let i=0;i<10;i++)S(-7+i*.85,2.75,side*2,.07,.55,.07,rail);S(-7,3.6,side,2.5,.4,.7,[.72,.65,.48]);}
for(const a of [-6.6,4.2]){S(a,5.5,0,.12,4.4,.12,black);S(a,6.7,0,1.3,.08,.08,rail)}S(8,2.5,-.7,.3,1.5,.3,black);S(9,3.2,-.7,2.1,.15,.18,black);
const spawn={x:landing[0]+3,z:landing[1]};let player=initBody({...spawn,yaw:1.4,pitch:0},surface),running=false,prev=0,jumpQueued=false;
const places=[['Landing Bay',...landing],['Marisco Castle',...castle],['Marisco Tavern',...tavern],['General Stores',...stores],['St Helen’s Church',...church],['The Barn',...barn],['Government House',...government],['Old School',...school],['Old Light',...old],['Quarter Wall',...at(20,69)],['Halfway Wall',...at(22,50)],['Tibbetts',...tib],['Threequarter Wall',...at(20,30)],['North Light',...north],['South Light',...south],['Jenny’s Cove',...at(15,50)]];
const data=new Float32Array(verts),buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);gl.enableVertexAttribArray(pLoc);gl.enableVertexAttribArray(cLoc);gl.vertexAttribPointer(pLoc,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(cLoc,3,gl.FLOAT,false,24,12);
const keys=new Set();function canMove(x,z){return (pathHeight(x,z)!==null||edge(x,z)>1)&&surface(x,z)>.1&&!solids.some(b=>Math.abs(x-b.x)<b.w/2+.5&&Math.abs(z-b.z)<b.d/2+.5)}
// Peaceful island livestock. Herds stay in open pasture, with goats
// favouring rocky slopes. No survival mechanics or player damage.
const animals=[];
let seed=27831;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function safePasture(x,z,kind){const e=edge(x,z);if(e<(kind==='goat'?4:10)||pathDist(x,z)<5||surface(x,z)<5||solids.some(b=>Math.abs(x-b.x)<b.w/2+3&&Math.abs(z-b.z)<b.d/2+3)||pads.some(p=>Math.abs(x-p.x)<p.w/2+3&&Math.abs(z-p.z)<p.d/2+3))return false;const h=surface(x,z);return [[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>Math.abs(surface(x+a,z+b)-h)<=.5)}
for(const [kind,count,minZ,maxZ] of [['sheep',34,-285,215],['goat',12,-310,170],['cattle',14,-115,205]]){
let made=0;for(let i=0;i<1800&&made<count;i++){const z=minZ+rand()*(maxZ-minZ),x=-95+rand()*175;if(!safePasture(x,z,kind)||animals.some(a=>Math.hypot(a.x-x,a.z-z)<2.6))continue;if(kind==='goat'&&edge(x,z)>14&&rand()<.8)continue;animals.push({kind,x,z,homeX:x,homeZ:z,angle:rand()*Math.PI*2,phase:rand()*20,timer:2+rand()*8,walking:false,shade:rand()});made++}}
const animalBuffer=gl.createBuffer();
function drawAnimals(dt,t){
const start=verts.length;
for(const a of animals){
if(running){a.timer-=dt;if(a.timer<=0){a.timer=2+rand()*7;a.walking=rand()<.42;a.angle+= (rand()-.5)*2.4}
if(a.walking){const speed=a.kind==='cattle'?.45:.65,xx=a.x+Math.sin(a.angle)*speed*dt,zz=a.z+Math.cos(a.angle)*speed*dt;if(Math.hypot(xx-a.homeX,zz-a.homeZ)<14&&safePasture(xx,zz,a.kind)){a.x=xx;a.z=zz}else{a.angle+=Math.PI*.73;a.walking=false}}}
if(Math.hypot(a.x-player.x,a.z-player.z)>135)continue;
const cattle=a.kind==='cattle',goat=a.kind==='goat',k=cattle?1.5:goat?.87:1, y=surface(a.x,a.z),co=Math.cos(a.angle),si=Math.sin(a.angle);
const wool=cattle?(a.shade<.45?[.37,.20,.12]:[.16,.12,.10]):goat?[.53,.45,.34]:[.83,.81,.72],face=cattle?[.32,.22,.16]:goat?[.36,.29,.22]:[.21,.20,.18],hoof=[.13,.12,.11];
function part(x,h,z,w,hh,d,col){const from=verts.length;box(x*k,h*k,z*k,w*k,hh*k,d*k,col);for(let i=from;i<verts.length;i+=6){const X=verts[i],Z=verts[i+2];verts[i]=a.x+X*co+Z*si;verts[i+1]+=y;verts[i+2]=a.z-X*si+Z*co}}
part(0,.88,0,cattle?.85:.66,.70,1.35,wool);
if(!goat&&!cattle){part(0,1.05,0,.78,.48,1.18,wool);part(0,.77,-.47,.72,.54,.45,wool)}
const graze=!a.walking&&Math.sin(t*.00055+a.phase)<.35;
part(0,graze?.54:1.04,.72,.34,.45,.40,face);
part(0,graze?.36:.94,.94,.32,.23,.26,cattle?[.55,.40,.32]:face);
for(const side of [-1,1]){
part(side*.24,graze?.70:1.19,.73,.23,.12,.16,face);
if(goat||cattle){part(side*.22,graze?.83:1.34,.67,.10,.27,.10,[.72,.65,.50]);part(side*.28,graze?.99:1.49,.61,.09,.12,.15,[.72,.65,.50])}
for(const end of [-1,1]){const swing=a.walking?Math.sin(t*.007+a.phase+side*end*Math.PI/2)*.10:0;part(side*.23,.30,end*.46+swing,.13,.57,.14,face);part(side*.23,.07,end*.46+swing,.16,.14,.18,hoof)}}
part(0,.90,-.76,.12,.31,.13,face);
if(cattle&&a.shade>.5){part(.43,.96,-.18,.025,.32,.48,[.83,.80,.70]);part(-.43,.88,.24,.025,.38,.42,[.83,.80,.70])}
}
const batch=new Float32Array(verts.slice(start));verts.length=start;
if(!batch.length)return;gl.bindBuffer(gl.ARRAY_BUFFER,animalBuffer);gl.bufferData(gl.ARRAY_BUFFER,batch,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(pLoc,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(cLoc,3,gl.FLOAT,false,24,12);gl.drawArrays(gl.TRIANGLES,0,batch.length/6);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.vertexAttribPointer(pLoc,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(cLoc,3,gl.FLOAT,false,24,12);
}
const intro=document.querySelector('#intro'),hint=document.querySelector('#hint'),place=document.querySelector('#place'),map=document.querySelector('#map'),ctx=map.getContext('2d');
function drawMap(){ctx.clearRect(0,0,126,280);ctx.fillStyle='#152f39';ctx.fillRect(0,0,126,280);const px=x=>63+x*.34,pz=z=>140+z*.365;for(let r=0;r<105;r++)for(let c=0;c<47;c++){if(grid[r][c]<=0)continue;const [x,z]=world(c,r);ctx.fillStyle=grid[r][c]>90?'#88936b':'#a39977';ctx.fillRect(px(x)-2,pz(z)-1.5,4.2,2.8)}ctx.fillStyle='#e8dcc4';ctx.fillRect(px(shipX)-3,pz(shipZ)-1,6,2);ctx.strokeStyle='#d1bd92';ctx.beginPath();route.forEach(([x,z],i)=>i?ctx.lineTo(px(x),pz(z)):ctx.moveTo(px(x),pz(z)));ctx.stroke();ctx.fillStyle='#eee3bb';for(const [name,x,z] of places){ctx.fillRect(px(x)-1,pz(z)-1,2,2);if(['North Light','Old Light','Landing Bay','Marisco Tavern'].includes(name)){ctx.font='8px system-ui';ctx.fillText(name.split(' /')[0],Math.max(3,Math.min(76,px(x)-15)),pz(z)-4)}}ctx.beginPath();ctx.arc(px(player.x),pz(player.z),3.2,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.font='10px system-ui';ctx.fillText('N',7,13)}
function mul(a,b){let r=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r}
function render(t){const dt=Math.min(.04,(t-prev)/1000||0);prev=t;if(running){player.yaw+=(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*dt*1.5;player.pitch=Math.max(-1,Math.min(1,player.pitch+(Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')))*dt));const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),s=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),v=keys.has('ShiftLeft')||keys.has('ShiftRight')?12:4,n=Math.hypot(f,s)||1,dx=(s*Math.cos(player.yaw)-f*Math.sin(player.yaw))*v*dt/n,dz=(-s*Math.sin(player.yaw)-f*Math.cos(player.yaw))*v*dt/n;moveBody(player,dx,dz,dt,jumpQueued,canMove,surface);jumpQueued=false}
 const w=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,1.5)),h=Math.round(canvas.clientHeight*Math.min(devicePixelRatio,1.5));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clearColor(.57,.73,.76,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);player.eyeY+=(player.feet+1.65-player.eyeY)*Math.min(1,dt*18);const y=player.eyeY,cy=Math.cos(player.yaw),sy=Math.sin(player.yaw),cp=Math.cos(player.pitch),sp=Math.sin(player.pitch),R=[cy,0,-sy],U=[sy*sp,cp,cy*sp],D=[sy*cp,-sp,cy*cp],dot=a=>a[0]*player.x+a[1]*y+a[2]*player.z;const view=new Float32Array([R[0],U[0],D[0],0,R[1],U[1],D[1],0,R[2],U[2],D[2],0,-dot(R),-dot(U),-dot(D),1]);const q=1/Math.tan(Math.PI/5),aspect=w/h,proj=new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,-1.0002,-1,0,0,-.16,0]);gl.uniformMatrix4fv(vp,false,mul(proj,view));gl.uniform3f(eye,player.x,y,player.z);gl.drawArrays(gl.TRIANGLES,0,data.length/6);drawAnimals(dt,t);let near=places.reduce((a,b)=>Math.hypot(player.x-a[1],player.z-a[2])<Math.hypot(player.x-b[1],player.z-b[2])?a:b);place.textContent=near[0].toUpperCase();hint.textContent=Math.hypot(player.x-spawn.x,player.z-spawn.z)<12?'E — Return to Ilfracombe · Space jump':'WASD · Space jump · Shift sprint · M map';drawMap();requestAnimationFrame(render)}
let audio,master,muted=false;
function startAudio(){if(audio){audio.resume();return}audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.25;master.connect(audio.destination);const filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=720;filter.connect(master);for(const [i,f] of [55,82.41,110,130.81,164.81,196,220].entries()){const o=audio.createOscillator(),g=audio.createGain(),l=audio.createOscillator(),lg=audio.createGain();o.type=i%3===0?'sine':'triangle';o.frequency.value=f;o.detune.value=i%2?3:-2;g.gain.value=.027/(1+i*.12);l.frequency.value=.035+i*.009;lg.gain.value=.014/(1+i*.12);l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(filter);o.start();l.start()}const len=audio.sampleRate*12,b=audio.createBuffer(1,len,audio.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<len;i++){v=v*.985+(Math.random()*2-1)*.015;d[i]=v*Math.sin(Math.PI*i/len)**2}const src=audio.createBufferSource(),g=audio.createGain();src.buffer=b;src.loop=true;g.gain.value=.36;src.connect(g);g.connect(master);src.start()}
document.querySelector('#start').onclick=()=>{intro.hidden=true;running=true;canvas.focus();startAudio();canvas.requestPointerLock?.()?.catch?.(()=>{})};canvas.onclick=()=>{if(running)canvas.requestPointerLock?.()?.catch?.(()=>{})};document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){player.yaw-=e.movementX*.0025;player.pitch=Math.max(-1,Math.min(1,player.pitch-e.movementY*.0025))}});document.addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','Space','KeyE'].includes(e.code))e.preventDefault();if(e.code==='Space'&&!e.repeat&&running)jumpQueued=true;if(e.code==='KeyM'&&!e.repeat){map.hidden=!map.hidden;return}keys.add(e.code);if(e.code==='KeyE'&&Math.hypot(player.x-spawn.x,player.z-spawn.z)<12)location.href='./index.html'});document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();jumpQueued=false});document.querySelector('#sound').onclick=e=>{startAudio();muted=!muted;master.gain.setTargetAtTime(muted?0:.25,audio.currentTime,.2);e.target.textContent=muted?'Sound off':'Sound on'};requestAnimationFrame(render);
