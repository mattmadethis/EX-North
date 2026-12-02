import test from 'node:test';import assert from 'node:assert/strict';import {spawn,sites,routes,canMove,nearby,solids,zone,surface,collect,bounds} from './world.js';
test('all winding routes open',()=>{assert.ok(canMove(spawn.x,spawn.z));for(const s of sites){const r=routes[s.id];for(let i=1;i<r.length;i++)for(let t=0;t<=1;t+=.01){let x=r[i-1][0]+(r[i][0]-r[i-1][0])*t,z=r[i-1][1]+(r[i][1]-r[i-1][1])*t;assert.ok(canMove(x,z),s.id+' '+x+' '+z)}assert.equal(zone(s.x,s.z),s.id);assert.equal(nearby(s.x,s.z).id,s.id)}});
test('collision and boundary',()=>{assert.equal(canMove(bounds,0),false);assert.equal(canMove(solids[0].x,solids[0].z),false)});
test('collect once and reset',()=>{let s=new Set();for(const a of sites){assert.ok(collect(s,a.id));assert.equal(collect(s,a.id),false)}assert.equal(s.size,4);s.clear();assert.equal(s.size,0)});
test('hub hysteresis and mountain grade',()=>{assert.equal(zone(0,46,'mountain'),'mountain');assert.equal(zone(0,46,'hub'),'hub');assert.ok(surface(0,100)>17)});
import {houses,inCave,inHouse,daylight} from './world.js';
test('village doorways accessible',()=>{for(const h of houses){assert.ok(inHouse(h.x,h.z));for(let t=0;t<=5;t+=.1)assert.ok(canMove(h.x,h.z+h.facing*t));}});
test('cave darkness and daylight',()=>{assert.equal(inCave(55,17),false);assert.equal(inCave(100,0),true);assert.equal(daylight(12),1);assert.equal(daylight(0),0)});