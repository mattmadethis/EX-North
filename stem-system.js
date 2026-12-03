// Synchronized stem playback and waveform data derived from the actual audio.
export function stemSystem(recovered,track=1){
 const names=Array.from({length:5},(_,i)=>'track-'+track+'-stem-0'+(i+1));
 const colors=[[.38,.82,.59],[.91,.68,.34],[.43,.65,.94],[.82,.55,.88],[.48,.83,.84]];
 let ctx,master,buffers=new Map(),peaks=new Map(),loading=new Map(),sources=[],started=0,duration=0,token=0,volume=.45;
 const getContext=()=>{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination)}return ctx};
 async function load(name){if(buffers.has(name))return buffers.get(name);if(loading.has(name))return loading.get(name);const task=(async()=>{const c=getContext(),r=await fetch('./audio/stems/'+name.replace(/^track-\d+-/,'')+'.flac');if(!r.ok)throw Error(name+' unavailable ('+r.status+')');const b=await c.decodeAudioData(await r.arrayBuffer());buffers.set(name,b);const p=[];const n=96;for(let i=0;i<n;i++){let a=0;const from=Math.floor(i*b.length/n),to=Math.floor((i+1)*b.length/n),step=Math.max(1,Math.floor((to-from)/1500));for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let j=from;j<to;j+=step)a=Math.max(a,Math.abs(d[j]))}p.push(a)}peaks.set(name,p);return b})();loading.set(name,task);try{return await task}finally{loading.delete(name)}}
 function stop(){token++;for(const s of sources)try{s.stop()}catch{}sources=[];started=0;duration=0}
 async function play(){stop();const id=token,c=getContext();await c.resume();const selected=names.filter(n=>recovered.has(n));if(!selected.length)return false;const bs=await Promise.all(selected.map(load));if(id!==token)return false;duration=Math.max(...bs.map(b=>b.duration));started=c.currentTime+.12;for(const b of bs){const s=c.createBufferSource();s.buffer=b;s.connect(master);s.start(started);sources.push(s)}return true}
 function progress(){return started&&duration&&ctx?Math.min(1,Math.max(0,(ctx.currentTime-started)/duration)):0}
 function playing(){return !!started&&progress()<1}
 function setVolume(v){volume=v;if(master)master.gain.value=v}
 function warm(){for(const n of names.filter(n=>recovered.has(n)))load(n).catch(()=>{})}
 function geometry(x,y,z,rotation=0,scale=1){const out=[],B=(dx,dy,w,h,col,d=.06,front=0)=>out.push({x:x+dx,y:y+dy,z:z-front,w,h,d,color:col});B(0,3.75,23,6.2,[.075,.13,.14],.18);for(let i=0;i<5;i++){const name=names[i],has=recovered.has(name),yy=6.05-i*1.14;B(0,yy,22.5,.99,has?[.12,.22,.21]:[.12,.16,.17],.06,.14);B(10.6,yy,.48,.66,has?colors[i]:[.32,.35,.34],.09,.24);const p=peaks.get(name);if(has&&p){for(let j=0;j<p.length;j++)B(9.95-j*.214,yy,.16,.08+Math.min(1,p[j])*.86,colors[i],.07,.25)}else{B(0,yy,20.2,has?.055:.025,has?colors[i]:[.26,.32,.31],.07,.25)}}if(playing())B(9.95-20.33*progress(),3.77,.06,5.55,[1,.94,.77],.07,.36);return rotation?out.map(b=>{const dx=b.x-x,dz=b.z-z;return {...b,x:x+dz*rotation,z:z-dx*rotation*scale,w:b.d,d:b.w*scale}}):out}
 return {play,stop,playing,progress,setVolume,warm,geometry,get count(){return recovered.size}};
}
