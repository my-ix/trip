import {states,places} from './data.mjs';
export function dayCount(start,end){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||!/^\d{4}-\d{2}-\d{2}$/.test(end))throw Error('Choose a start date and an end date.');
 const a=Date.parse(start+'T00:00:00Z'),b=Date.parse(end+'T00:00:00Z');
 if(!Number.isFinite(a)||!Number.isFinite(b)||new Date(a).toISOString().slice(0,10)!==start||new Date(b).toISOString().slice(0,10)!==end)throw Error('Please enter valid dates.');
 const days=Math.round((b-a)/86400000)+1;if(days<1)throw Error('Your end date must be on or after your start date.');if(days>30)throw Error('Plan up to 30 days at a time.');return days;
}
export function distance(a,b){const rad=n=>n*Math.PI/180;const x=Math.sin(rad(b.lat-a.lat)/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(rad(b.lng-a.lng)/2)**2;return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
function nearestOrder(items){if(items.length<2)return items;const todo=[...items],out=[todo.shift()];while(todo.length){const last=out.at(-1);todo.sort((a,b)=>distance(last,a)-distance(last,b));out.push(todo.shift());}return out;}
const round=n=>Math.ceil(n/15)*15;
export function buildPlan(input){
 const count=dayCount(input.start,input.end);const order=[...new Set(input.states)].filter(n=>states.some(s=>s.name===n));if(!order.length)throw Error('Choose at least one destination.');
 const chosen=places.filter(p=>input.selected.includes(p.id)&&order.includes(p.state));if(!chosen.length)throw Error('Choose at least one place for your itinerary.');
 if(chosen.length>50)throw Error('Choose up to 50 places for one trip.');
 const days=Array.from({length:count},(_,i)=>({date:new Date(Date.parse(input.start+'T00:00:00Z')+i*86400000).toISOString().slice(0,10),state:'',events:[],cursor:540,last:null,lunch:false,stops:0}));
 let index=0;const unscheduled=[];const warnings=['Draft schedule: opening hours, ticket availability and real driving times have not been checked. Allow extra time for queues, rest and weather.'];
 const limit=input.pace==='relaxed'?2:input.pace==='packed'?4:3;const endTime=input.pace==='relaxed'?1020:1080;
 let previous=null;const usedStates=order.filter(n=>chosen.some(p=>p.state===n));
 for(const state of usedStates){const s=states.find(x=>x.name===state),items=nearestOrder(chosen.filter(p=>p.state===state));
  if(previous){index++;const from=states.find(x=>x.name===previous.state);const far=from.region!==s.region||distance(previous,items[0])>400;
   if(index<count){const d=days[index];d.state=state;if(far){d.events.push({time:540,title:'Transfer: '+previous.state+' to '+state,detail:'Reserve this day for flights, ferry or a long journey. Book transport separately and confirm schedules. No activities are scheduled today.',type:'transfer'});warnings.push(previous.state+' to '+state+': transport is not booked; a dedicated transfer day is reserved.');index++;}else{const travel=round(Math.max(120,distance(previous,items[0])/55*60*(input.transport==='public'?1.6:1.3)+60));d.events.push({time:540,title:'Transfer: '+previous.state+' to '+state,detail:'Allow about '+Math.ceil(travel/60)+' hours. This is a distance-based buffer, not a live road or rail route.',type:'transfer'});d.cursor=540+travel;}}
  }
  for(const place of items){let placed=false;while(index<count&&!placed){const d=days[index];d.state=state;let cursor=d.cursor;const moves=d.last?round(Math.max(30,distance(d.last,place)/35*60*(input.transport==='public'?1.8:1.4)+20)):0;cursor+=moves;
    const lunch=!d.lunch&&cursor+place.minutes>750&&place.kind!=='Food';if(lunch)cursor=Math.max(cursor,720)+60;
    if(d.stops>=limit||cursor+place.minutes>endTime){index++;continue;}
    if(moves)d.events.push({time:d.cursor,title:'Travel / walking buffer',detail:moves+' minutes estimated between stops. Check actual transport.',type:'buffer'});
    if(lunch){d.events.push({time:Math.max(d.cursor+moves,720),title:'Lunch & a little breathing room',detail:'An hour for food and rest; choose a venue that suits your needs.',type:'meal'});d.lunch=true;}
    d.events.push({time:cursor,title:place.name,detail:place.city+' · allow '+place.minutes+' minutes · '+place.kind,place,type:'visit'});d.cursor=cursor+place.minutes;d.last=place;d.stops++;if(place.kind==='Food')d.lunch=true;placed=true;
   }if(!placed)unscheduled.push(place);
  }previous=items.at(-1);
 }
 for(const d of days){if(!d.events.length){d.state=d.state||usedStates.at(-1);d.events.push({time:540,title:'A day with room to explore',detail:'No selected stops are assigned. Use this for arrival, departure, rest, or add more favourites.',type:'free'});}else if(d.stops){d.events.push({time:Math.min(d.cursor+30,1110),title:'Free time, meals & rest',detail:'Keep the rest of the day flexible. Confirm your overnight stay and next day’s transport.',type:'free'});}}
 if(chosen.some(p=>p.approximateLocation))warnings.push('Some places have no map coordinates. Distance estimates use an approximate state reference; check the address and actual transport before travelling.');
 if(unscheduled.length)warnings.push(unscheduled.length+' selected places did not fit. They are listed below, not silently removed. Add days, reduce stops, or change your route.');
 if(usedStates.length<order.length)warnings.push('Some chosen destinations have no selected places and were not added to the route.');
 if(input.transport==='public')warnings.push('Public transport times are estimates only. Some places may need a taxi or a booked transfer.');
 warnings.push('Arrival/departure notes do not reserve travel time. Adjust your first and last day around your actual tickets.');
 return {version:1,start:input.start,end:input.end,pace:input.pace,transport:input.transport,route:usedStates,arrival:input.arrival||'',departure:input.departure||'',days,unscheduled,warnings};
}
export const formatTime=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
