export const assignments=[
{id:'ruins',title:'The Crossing',place:'Bideford',game:'River crossing',objective:'Cross traffic and the Torridge. Reach three landing bays on each of three levels. Three lives, 40 seconds per crossing.',controls:'Arrow keys / WASD'},
{id:'cave',title:'Below the Surface',place:'Combe Martin',game:'Maze chase',objective:'Collect every signal dot in the cave maze while avoiding the roaming guardians. Clear three mazes. Three lives.',controls:'Arrow keys / WASD'},
{id:'valley',title:'The Signal',place:'Valley of Rocks',game:'Alien invaders',objective:'Destroy three waves of incoming aliens before they reach your transmitter. Three lives.',controls:'Left / right or A / D; Space to fire'},
{id:'mountain',title:'The Anomaly',place:'Parracombe',game:'Asteroid field',objective:'Destroy three waves of drifting space debris. Large rocks split into smaller pieces. Three lives.',controls:'Left / right to rotate, Up / W to thrust, Space to fire'},
{id:'hartland',title:'The Edge',place:'Hartland Quay',game:'Breakout',objective:'Clear three walls of alien blocks using your paddle and bouncing signal ball. Three lives.',controls:'Left / right or A / D'}
].map((m,i)=>({...m,number:i+1,stem:'stem-0'+(i+1)}));
