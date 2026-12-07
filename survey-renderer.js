// Small dependency-free WebGL renderer, intentionally replaceable before XR.
import {sites,surface,inCave,inHouse,daylight,terrainChunk,chunkSize,contactShade} from './survey-world.js?v=354';
export function renderer(canvas,blocks){const gl=canvas.getContext('webgl',{antialias:true});if(!gl)throw Error('WebGL is unavailable');const vs=`attribute vec3 p;attribute vec3 color;attribute vec3 normal;attribute float material;uniform mat4 matrix;varying vec3 c;varying vec3 world;varying vec3 norm;varying float mat;varying float depth;void main(){gl_Position=matrix*vec4(p,1.);c=color;world=p;norm=normal;mat=material;depth=gl_Position.w;}`;
const fs=`precision highp float;varying vec3 c;varying vec3 world;varying vec3 norm;varying float mat;varying float depth;uniform vec3 fog;uniform float nearFog;uniform float farFog;uniform float light;uniform vec3 sunDir;uniform float sunPower;uniform vec3 sunTint;uniform vec3 waterEye;uniform float waterTime;uniform float skyTwilight;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec3 n=normalize(norm);vec3 base=c;vec2 uv=abs(n.y)>.65?world.xz:vec2(dot(world.xz,normalize(vec2(n.z,-n.x)+vec2(.0001))),world.y);
if(mat>5.5&&mat<6.5){
vec3 ray=normalize(world-waterEye);
float altitude=max(0.,ray.y);
vec3 zenith=mix(vec3(.018,.028,.085),vec3(.21,.46,.73),sunPower);
vec3 sky=mix(fog,zenith,smoothstep(0.,.8,altitude));
float toward=max(0.,dot(ray,sunDir));
sky+=vec3(.27,.095,.015)*skyTwilight*pow(toward,5.)*(1.-altitude);
vec2 uvSky=ray.xz/max(.15,ray.y)*2.3+vec2(waterTime*.006,0.);
float cloud=sin(uvSky.x*1.8+sin(uvSky.y*1.2))+sin(uvSky.y*2.1+sin(uvSky.x*.9))+.35*sin(uvSky.x*5.+uvSky.y*3.);
float cover=smoothstep(.65,1.65,cloud)*smoothstep(.06,.26,altitude)*(1.-smoothstep(.65,1.,altitude));
sky=mix(sky,mix(vec3(.12,.16,.24),vec3(.90,.92,.91),sunPower),cover*.24);
sky+=sunTint*pow(toward,80.)*.10*sunPower;
gl_FragColor=vec4(sky,1.);return;}
if(mat>4.5&&mat<5.5){gl_FragColor=vec4(sunTint,1.);return;}
if(mat>3.5&&mat<4.5){
vec2 q=world.xz;
float a=dot(q,vec2(1.15,.72))+waterTime*.85;
float b=dot(q,vec2(-.64,1.38))-waterTime*.62;
vec3 wn=normalize(vec3(.055*cos(a)+.025*cos(b),1.,.035*cos(a)-.052*cos(b)));
vec3 v=normalize(waterEye-world+vec3(.0001));
float fres=pow(1.-clamp(dot(wn,v),0.,1.),3.);
float rip=.96+.035*sin(a)+.025*sin(b);
vec3 body=base*rip*(.48+.52*sunPower);
vec3 reflected=mix(body,fog,.58*fres);
float glint=pow(max(0.,dot(reflect(-sunDir,wn),v)),38.);
vec3 waterColor=reflected+sunTint*glint*.30*sunPower;
gl_FragColor=vec4(mix(waterColor,fog,smoothstep(nearFog,farFog,depth)),1.);return;
}
if(mat>8.5){gl_FragColor=vec4(mix(fog,base,.22),.30);return;}
else if(mat>7.5){
vec2 q=uv;
float nearDetail=1.-smoothstep(12.,65.,depth);
float slabDetail=1.-smoothstep(35.,160.,depth);
float size=mat>8.5?1.35:2.6;
vec2 tile=q/size;
tile.x+=mod(floor(tile.y),2.)*.5;
vec2 f=fract(tile);
float edge=min(min(f.x,1.-f.x),min(f.y,1.-f.y));
float seam=1.-smoothstep(.009,.035,edge);
float bevel=smoothstep(.035,.065,edge)*(1.-smoothstep(.065,.095,edge));
float slab=hash(floor(tile));
float grit=hash(floor(q*13.));
float stain=hash(floor(q*.75));
float broad=hash(floor(q*.16));
base*=1.+(slab-.5)*.22*slabDetail+(grit-.5)*.23*nearDetail+(stain-.5)*.17*slabDetail+(broad-.5)*.12;
base*=1.-seam*.45*slabDetail+bevel*.09*slabDetail;
base+=vec3(.025,.012,-.008)*(slab-.5)*slabDetail;
}
else if(mat>6.5){
float fine=hash(floor(world.xz*2.5));
float mottled=hash(floor(world.xz*.45));
float rows=sin(world.x*.85+world.z*.27);
float field=step(.65,hash(floor(world.xz/32.)));
float fade=1.-smoothstep(32.,120.,depth);
base*=1.+fade*((fine-.5)*.13+(mottled-.5)*.14+rows*.035*field);
}
else if(mat>.5&&mat<1.5){float row=floor(uv.y/.28);vec2 tile=vec2(uv.x/.56+mod(row,2.)*.5,uv.y/.28);vec2 f=fract(tile);float mortar=step(.055,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));base*=mix(.67,.90+.20*hash(floor(tile)),mortar);}
else if(mat>1.5&&mat<2.5){base*=.94+.12*hash(floor(uv*5.));}
else if(mat>2.5){base*=.94+.12*hash(floor(world.xz*9.));}
float direct=max(0.,dot(n,sunDir));vec3 lit=base*(vec3(.57)+sunTint*direct*.57*sunPower)*light;gl_FragColor=vec4(mix(lit,fog,smoothstep(nearFog,farFog,depth)),1.);}`;
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);const p=gl.getAttribLocation(program,'p'),c=gl.getAttribLocation(program,'color'),m=gl.getUniformLocation(program,'matrix');const normLoc=gl.getAttribLocation(program,'normal'),matLoc=gl.getAttribLocation(program,'material'),sunDirLoc=gl.getUniformLocation(program,'sunDir'),sunPowerLoc=gl.getUniformLocation(program,'sunPower'),sunTintLoc=gl.getUniformLocation(program,'sunTint');const skyTwilightLoc=gl.getUniformLocation(program,'skyTwilight');const waterEyeLoc=gl.getUniformLocation(program,'waterEye'),waterTimeLoc=gl.getUniformLocation(program,'waterTime');const fogLoc=gl.getUniformLocation(program,'fog'),nearLoc=gl.getUniformLocation(program,'nearFog'),farLoc=gl.getUniformLocation(program,'farFog'),lightLoc=gl.getUniformLocation(program,'light');const atmos={hub:[.63,.76,.75,45,400,1],forest:[.55,.72,.78,40,360,1],cave:[.62,.72,.76,18,100,.98],mountain:[.65,.78,.83,60,460,1.05],ruins:[.65,.72,.75,40,360,.98]};let current=atmos.hub.slice(),last=performance.now();gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(c);gl.enableVertexAttribArray(normLoc);gl.enableVertexAttribArray(matLoc);gl.enable(gl.DEPTH_TEST);gl.clearColor(.63,.76,.75,1);function mesh(items){let a=[];function tri(v,col,mat=0,n=null,contact=false){if(!n){const u=v[1].map((x,i)=>x-v[0][i]),w=v[2].map((x,i)=>x-v[0][i]);n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(x=>x/l);/* Existing authored triangles use top winding with downward cross product. */n=n.map(x=>-x)}for(const p of v){const k=contact?contactShade(p[0],p[2]):1;a.push(...p,...col.map(c=>c*k),...n,mat)}}
for(const b of items){if(b.vertices){tri(b.vertices,b.color,b.material||0,null,b.contact);continue}
const v=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(q=>[b.x+q[0]*b.w/2,b.y+q[1]*b.h/2,b.z+q[2]*b.d/2]);
for(const [face,n] of [[[0,1,2,3],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,5,6,2],[1,0,0]],[[3,2,6,7],[0,1,0]],[[0,1,5,4],[0,-1,0]]]){tri([v[face[0]],v[face[1]],v[face[2]]],b.color,b.material||0,n,b.contact&&n[1]===1);tri([v[face[0]],v[face[2]],v[face[3]]],b.color,b.material||0,n,b.contact&&n[1]===1)}}
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);return {buffer,count:a.length/10}}
// Camera-centred sky sphere, same shader and vertex layout. Draw before terrain with depth writes off.
const skyBuffer=gl.createBuffer(),skyMesh={buffer:skyBuffer,count:0};
function updateSky(x,y,z){const a=[],R=510,N=32,M=16;
function pt(i,j){const az=i*2*Math.PI/N,el=-Math.PI/2+j*Math.PI/M;return [x+R*Math.cos(el)*Math.cos(az),y+R*Math.sin(el),z+R*Math.cos(el)*Math.sin(az)]}
function vertex(p){a.push(...p,1,1,1,0,1,0,6)}
for(let j=0;j<M;j++)for(let i=0;i<N;i++){const p=pt(i,j),q=pt(i+1,j),s=pt(i,j+1),t=pt(i+1,j+1);for(const v of [p,q,s,q,t,s])vertex(v)}
gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);skyMesh.count=a.length/10;}
const sunBuffer=gl.createBuffer();const sunMesh={buffer:sunBuffer,count:0};
function updateSun(x,y,z,dir){const l=Math.hypot(...dir),n=dir.map(v=>v/l),right=[n[2],0,-n[0]],rl=Math.hypot(...right)||1;for(let i=0;i<3;i++)right[i]/=rl;const up=[n[1]*right[2]-n[2]*right[1],n[2]*right[0]-n[0]*right[2],n[0]*right[1]-n[1]*right[0]],center=[x+n[0]*520,y+n[1]*520,z+n[2]*520],a=[];
const vertex=p=>a.push(...p,1,1,1,0,1,0,5);const edge=i=>center.map((v,j)=>v+7*(right[j]*Math.cos(i*Math.PI/16)+up[j]*Math.sin(i*Math.PI/16)));for(let i=0;i<32;i++){vertex(center);vertex(edge(i));vertex(edge(i+1))}gl.bindBuffer(gl.ARRAY_BUFFER,sunBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);sunMesh.count=a.length/10;}
const staticChunks=new Map(),terrainCache=new Map();for(const b of blocks){const k=Math.floor(b.x/chunkSize)+','+Math.floor(b.z/chunkSize);if(!staticChunks.has(k))staticChunks.set(k,[]);staticChunks.get(k).push(b)}function getChunk(cx,cz,step){const k=cx+','+cz+','+step;if(!terrainCache.has(k)){const items=terrainChunk(cx,cz,step).concat(staticChunks.get(cx+','+cz)||[]);if(!items.length)return null;terrainCache.set(k,mesh(items))}return terrainCache.get(k)}const crystals=sites.map(s=>({id:s.id,mesh:mesh([{x:s.x,y:surface(s.x,s.z)+1.25,z:s.z,w:.65,h:1.5,d:.65,color:s.color},{x:s.x,y:surface(s.x,s.z)+2.1,z:s.z,w:.35,h:.25,d:.35,color:[.8,1,.95]}])}));function mul(a,b){let r=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[j*4+i]+=a[k*4+i]*b[j*4+k];return r}function draw(o){gl.bindBuffer(gl.ARRAY_BUFFER,o.buffer);gl.vertexAttribPointer(p,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(c,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(normLoc,3,gl.FLOAT,false,40,24);gl.vertexAttribPointer(matLoc,1,gl.FLOAT,false,40,36);gl.drawArrays(gl.TRIANGLES,0,o.count)}return function(camera,collected,zone='hub',hour=12,dynamic=[]){const now=performance.now(),t=1-Math.exp(-Math.min(.1,(now-last)/1000)*2.5);last=now;let target=(atmos[zone]||atmos.hub).slice();const sun=daylight(hour),twilight=Math.max(0,1-Math.abs(sun-.5)*2);if(inCave(camera.x,camera.z)){target=[.045,.060,.085,5,30,.65]}else{const night=[.035,.065,.14];for(let i=0;i<3;i++)target[i]=night[i]*(1-sun)+target[i]*sun;target[0]+=twilight*.09;target[5]*=.30+.70*sun;if(inHouse(camera.x,camera.z))target[5]=Math.max(.62,target[5]*.85);}current=current.map((v,i)=>v+(target[i]-v)*t);gl.clearColor(...current.slice(0,3),1);gl.uniform3fv(fogLoc,current.slice(0,3));gl.uniform1f(nearLoc,current[3]);gl.uniform1f(farLoc,current[4]);gl.uniform1f(lightLoc,current[5]);const angle=(hour-6)*Math.PI/12,sySun=Math.max(.08,Math.sin(angle)),dir=[Math.cos(angle),sySun,.42],sl=Math.hypot(...dir);gl.uniform3fv(sunDirLoc,dir.map(x=>x/sl));gl.uniform1f(sunPowerLoc,sun);gl.uniform3fv(sunTintLoc,[1,.88+.12*sun,.68+.32*sun]);const d=Math.min(devicePixelRatio||1,1.5),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const {x,z,yaw,pitch}=camera,y=camera.eyeY??surface(x,z)+1.65,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);gl.uniform3fv(waterEyeLoc,[x,y,z]);gl.uniform1f(waterTimeLoc,(now/1000)%4096);gl.uniform1f(skyTwilightLoc,Math.exp(-Math.pow(Math.min(Math.abs(hour-6),Math.abs(hour-18))/1.3,2)));const right=[cy,0,-sy],up=[sy*sp,cp,cy*sp],back=[sy*cp,-sp,cy*cp];const dot=v=>-(v[0]*x+v[1]*y+v[2]*z);const view=[right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,dot(right),dot(up),dot(back),1];const f=1/Math.tan(Math.PI/5),n=.08,far=600;const proj=[f*h/w,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0];const matrix=mul(proj,view);gl.uniformMatrix4fv(m,false,matrix);/* Keep the sky behind cave geometry so daylight remains visible through the entrance. */updateSky(x,y,z);gl.depthMask(false);try{draw(skyMesh)}finally{gl.depthMask(true)}const cx=Math.floor(x/chunkSize),cz=Math.floor(z/chunkSize);for(let a=cx-3;a<=cx+3;a++)for(let b=cz-3;b<=cz+3;b++){const ring=Math.max(Math.abs(a-cx),Math.abs(b-cz));const chunk=getChunk(a,b,ring<=1?4:16);if(chunk)draw(chunk)}for(const [k,chunk] of terrainCache){const [a,b,step]=k.split(',').map(Number);const ring=Math.max(Math.abs(a-cx),Math.abs(b-cz));if(ring>3||step!==(ring<=1?4:16)){gl.deleteBuffer(chunk.buffer);terrainCache.delete(k)}}for(const s of crystals)if(!collected.has(s.id))draw(s.mesh);if(dynamic.length){const actorMesh=mesh(dynamic);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);draw(actorMesh);gl.depthMask(true);gl.disable(gl.BLEND);gl.deleteBuffer(actorMesh.buffer)}if(sun>.08&&hour>=6&&hour<=18){updateSun(x,y,z,dir)}}}
