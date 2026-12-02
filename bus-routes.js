// Selected routes transcribed from the supplied Devon bus network map.
// Game stop selection, not a live timetable. Intermediate stops are intentionally selective.
export const busRoutes=[
{number:'21',destination:'Westward Ho!',stops:['Fremington','Instow','Bideford','Northam','Westward Ho!']},
{number:'21A',destination:'Appledore',stops:['Fremington','Instow','Bideford','Northam','Appledore']},
{number:'21B',destination:'Ilfracombe',stops:['Chivenor','Braunton','Ilfracombe']},
{number:'21C',destination:'Croyde / Georgeham',stops:['Chivenor','Braunton','Saunton','Croyde','Georgeham']},
{number:'301',destination:'Combe Martin',stops:['Muddiford','Ilfracombe','Combe Martin']},
{number:'303',destination:'Woolacombe / Mortehoe',stops:['Braunton','Woolacombe','Mortehoe','Ilfracombe']},
{number:'309',destination:'Lynmouth',stops:['Shirwell','Blackmoor Gate','Parracombe','Lynton','Lynmouth']},
{number:'310',destination:'Lynmouth',stops:['Blackmoor Gate','Parracombe','Lynton','Lynmouth']},
{number:'155',destination:'South Molton',stops:['South Molton']},
{number:'319',destination:'Hartland',stops:['Bideford','Clovelly','Hartland']},
{number:'5B',destination:'Great Torrington',stops:['Bideford','Great Torrington']}
];
export function bindBusBoard(root,onClose){const routes=root.querySelector('#busRoutes'),stops=root.querySelector('#busStops'),detail=root.querySelector('#busSelection');let selected=null;
for(const r of busRoutes){const b=document.createElement('button');b.type='button';b.className='bus-route';b.textContent=r.number+'  '+r.destination;b.onclick=()=>{selected=r;for(const el of routes.children)el.setAttribute('aria-pressed',String(el===b));stops.replaceChildren();detail.textContent='Choose a stop on service '+r.number;for(const name of r.stops){const s=document.createElement('button');s.type='button';s.textContent=name;s.onclick=()=>{for(const el of stops.children)el.setAttribute('aria-pressed',String(el===s));detail.textContent='Service '+r.number+' · Barnstaple → '+name+' · travel opens in 2.8.1';};stops.append(s)}};routes.append(b)}
root.querySelector('#busClose').onclick=onClose;
return ()=>{root.hidden=false;root.querySelector('#busClose').focus()};}
