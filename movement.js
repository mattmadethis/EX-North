// One terrain rise is 0.5 world units; jump clears two rises.
export const STEP=.5, JUMP_LIMIT=1, GRAVITY=12, JUMP_SPEED=Math.sqrt(2*GRAVITY*1.12);
export function initBody(p,surface){p.feet=surface(p.x,p.z);p.vy=0;p.grounded=true;p.jumpBase=p.feet;p.eyeY=p.feet+1.65;return p}
export function moveBody(p,dx,dz,dt,jump,canMove,surface){
 if(!Number.isFinite(p.feet))initBody(p,surface);
 if(jump&&p.grounded){p.vy=JUMP_SPEED;p.grounded=false;p.jumpBase=p.feet;}
 if(!p.grounded){p.feet+=p.vy*dt-.5*GRAVITY*dt*dt;p.vy-=GRAVITY*dt;const floor=surface(p.x,p.z);if(p.feet<=floor&&p.vy<=0){p.feet=floor;p.vy=0;p.grounded=true}}
 function attempt(x,z){if(!canMove(x,z))return false;const next=surface(x,z);if(p.grounded){if(next-p.feet>STEP+1e-6)return false;if(next>=p.feet-STEP){p.feet=next}else{p.grounded=false;p.vy=0;p.jumpBase=p.feet}}else{if(next>p.feet+1e-6||next>p.jumpBase+JUMP_LIMIT+1e-6)return false;}p.x=x;p.z=z;return true}
 // Limit substep displacement so sprinting cannot skip across a ledge.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));for(let i=0;i<n;i++){attempt(p.x+dx/n,p.z);attempt(p.x,p.z+dz/n)}
 if(!p.grounded&&p.feet<=surface(p.x,p.z)&&p.vy<=0){p.feet=surface(p.x,p.z);p.vy=0;p.grounded=true}
}
