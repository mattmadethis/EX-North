export const assignments=[
{id:'ruins',title:'The Crossing',place:'Bideford',game:'River crossing',objective:'Cross traffic and the Torridge. Reach three landing bays on each of three levels. Three lives, 40 seconds per crossing.',controls:'Arrow keys / WASD'},
{id:'cave',title:'Below the Surface',place:'Combe Martin',game:'Maze chase',objective:'Collect every signal dot in the cave maze while avoiding the roaming guardians. Clear three mazes. Three lives.',controls:'Arrow keys / WASD'},
{id:'valley',title:'The Signal',place:'Valley of Rocks',game:'Alien invaders',objective:'Destroy three waves of incoming aliens before they reach your transmitter. Three lives.',controls:'Left / right or A / D; Space to fire'},
{id:'mountain',title:'The Anomaly',place:'Woolacombe Beach',game:'Asteroid field',objective:'Destroy three waves of drifting space debris. Large rocks split into smaller pieces. Three lives.',controls:'Left / right to rotate, Up / W to thrust, Space to fire'},
{id:'hartland',title:'The Edge',place:'Crow Point',game:'Breakout',objective:'Clear three walls of alien blocks using your paddle and bouncing signal ball. Three lives.',controls:'Left / right or A / D'}
,{"id":"snake","title":"Coil","place":"Braunton","game":"Snake","objective":"Collect 8, 10 and 12 energy cells in successive rounds without hitting walls or your tail.","controls":"Arrows / WASD"}
,{"id":"pong","title":"Reflection","place":"Woolacombe","game":"Pong","objective":"Win three rounds against the computer, scoring three points per round.","controls":"Up / down or W / S"}
,{"id":"blocks","title":"Stack","place":"Mortehoe","game":"Falling blocks","objective":"Clear two lines per round across three rounds.","controls":"Left / right, Up rotate, Down drop, Space hard drop"}
,{"id":"runner","title":"Overdrive","place":"Georgeham","game":"Obstacle runner","objective":"Jump over obstacles and survive 20 seconds in each of three rounds.","controls":"Space / Up to jump"}
,{"id":"memory","title":"Echo","place":"Saunton","game":"Sequence memory","objective":"Repeat sequences of 4, 5 and 6 coloured signals.","controls":"Number keys 1–4"}
,{"id":"defender","title":"Intercept","place":"Bratton Fleming","game":"Horizontal shooter","objective":"Destroy 8, 10 and 12 incoming drones in three waves.","controls":"Up / down, Space fire"}
,{"id":"lander","title":"Descent","place":"Blackmoor Gate","game":"Lunar lander","objective":"Land gently on the highlighted pad in three increasingly demanding rounds.","controls":"Left / right, Up thrust"}
,{"id":"dodge","title":"Slipstream","place":"Shirwell","game":"Lane dodger","objective":"Avoid traffic for 20 seconds per round, across three rounds.","controls":"Left / right"}
,{"id":"match","title":"Frequency","place":"South Molton","game":"Pairs","objective":"Find all matching symbols in three rounds.","controls":"Arrows, Space select"}
,{"id":"target","title":"Transmission","place":"Great Torrington","game":"Target gallery","objective":"Hit 8, 10 and 12 moving targets before time expires.","controls":"Mouse click or arrow keys / Space"}
].map((m,i)=>({...m,number:i+1,track:Math.floor(i/5)+1,slot:i%5+1,stem:'track-'+(Math.floor(i/5)+1)+'-stem-0'+(i%5+1)}));
