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
{number:'310',destination:'Lynmouth',stops:['Bratton Fleming','Blackmoor Gate','Parracombe','Lynton','Lynmouth']},
{number:'155',destination:'South Molton',stops:['South Molton']},
{number:'319',destination:'Hartland',stops:['Bideford','Clovelly','Hartland']},
{number:'5B',destination:'Great Torrington',stops:['Bideford','Great Torrington']}
];
export function bindBusBoard(root,onClose,onTravel,available){const routes=root.querySelector('#busRoutes'),stops=root.querySelector('#busStops'),detail=root.querySelector('#busSelection'),board=root.querySelector('#busDepart');let selected=null,selectedRoute=null,from='Barnstaple';
board.onclick=()=>{if(selected&&available(selected))onTravel(selected,selectedRoute,from)};
root.querySelector('#busClose').onclick=onClose;
return (origin='Barnstaple')=>{from=origin;selected=null;selectedRoute=null;board.disabled=true;routes.replaceChildren();stops.replaceChildren();root.hidden=false;root.querySelector('h1').textContent=origin==='Barnstaple'?'Barnstaple Bus Station':origin+' Bus Stop';detail.textContent='Choose your service.';
function option(name,route){const s=document.createElement('button');s.type='button';s.textContent=name;s.disabled=!available(name);s.onclick=()=>{selected=name;selectedRoute=route;for(const el of stops.children)el.setAttribute('aria-pressed',String(el===s));detail.textContent='Service '+route+' · '+origin+' → '+name;board.disabled=false};stops.append(s)}
for(const r of busRoutes.filter(r=>origin==='Barnstaple'||r.stops.includes(origin))){const b=document.createElement('button');b.type='button';b.textContent=r.number+'  '+(origin==='Barnstaple'?r.destination:('Barnstaple'+(r.destination===origin?'':' / '+r.destination)));b.onclick=()=>{selected=null;board.disabled=true;for(const el of routes.children)el.setAttribute('aria-pressed',String(el===b));stops.replaceChildren();detail.textContent='Choose a stop on service '+r.number;for(const name of ['Barnstaple',...r.stops].filter(n=>n!==origin))option(name,r.number)};routes.append(b)}root.querySelector('#busClose').focus()};}
