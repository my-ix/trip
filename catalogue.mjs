export const STATE_NAMES=['Kuala Lumpur','Selangor','Putrajaya','Negeri Sembilan','Melaka','Johor','Perak','Penang','Kedah','Perlis','Pahang','Terengganu','Kelantan','Sabah','Sarawak','Labuan'];
export const TYPES=['Food','Accommodation','Historical','Mall','Beach','Mountain','Nature','Attraction','Hangout','Other'];
export const UNITS=['per person','per night','per room / night','per group','per vehicle','per entry'];
const text=(v,n,max=2000)=>{if(typeof v!=='string'||v.length>max)throw Error(n+' must be text (maximum '+max+' characters).');return v.trim();};
const url=(v,n)=>{text(v,n,1000);if(v&&!/^https?:$/.test(new URL(v).protocol))throw Error(n+' must start with https:// or http://.');};
const date=(v,n)=>{text(v,n,10);if(v&&(!/^\d{4}-\d{2}-\d{2}$/.test(v)||new Date(v+'T00:00:00Z').toISOString().slice(0,10)!==v))throw Error(n+' must be a valid date.');};
export function validateCatalogue(c){
 if(!c||c.schemaVersion!==1||!Array.isArray(c.places)||c.places.length>5000)throw Error('Use a version 1 catalogue with up to 5,000 places.');
 const ids=new Set();
 for(const p of c.places){
  if(!p||typeof p!=='object')throw Error('Each place must be a record.');
  if(!/^[a-zA-Z0-9_-]{1,80}$/.test(p.id)||ids.has(p.id))throw Error('Each place needs a unique ID.');ids.add(p.id);
  if(!text(p.name,'Name',160)||!text(p.description,'Description',2000))throw Error('Name and description are required.');
  if(typeof p.active!=='boolean')throw Error(p.name+': active must be true or false.');
  if(!Array.isArray(p.types)||!p.types.length||p.types.some(t=>!TYPES.includes(t))||new Set(p.types).size!==p.types.length)throw Error(p.name+': choose valid place types.');
  const a=p.address;if(!a||!STATE_NAMES.includes(a.state))throw Error(p.name+': choose a Malaysian state or territory.');
  for(const f of ['line1','line2','postalCode','city','district','country'])text(a[f],f,200);
  if(a.country!=='Malaysia'||(a.postalCode&&!/^\d{5}$/.test(a.postalCode)))throw Error(p.name+': Malaysian postal codes have five digits. Leave unknown codes blank.');
  if(typeof a.isArea!=='boolean')throw Error(p.name+': choose address or area location.');
  url(a.sourceUrl,'Address source');url(p.website,'Website');url(p.sourceUrl,'Information source');date(p.lastVerified,'Last verified');
  if(!Number.isInteger(p.visitMinutes)||p.visitMinutes<15||p.visitMinutes>480)throw Error(p.name+': visit length must be 15–480 minutes.');
  if(!p.coordinates||!['latitude','longitude'].every(k=>p.coordinates[k]===null||typeof p.coordinates[k]==='number'&&Number.isFinite(p.coordinates[k])))throw Error(p.name+': invalid coordinates.');
  const {latitude:lat,longitude:lng}=p.coordinates;
  if((lat===null)!==(lng===null)||(lat!==null&&(lat< -90||lat>90||lng< -180||lng>180)))throw Error(p.name+': provide both latitude and longitude within valid ranges, or leave both blank.');
  const f=p.fees;if(!f||f.currency!=='MYR'||!['unknown','free','rates'].includes(f.status)||!Array.isArray(f.rates)||f.rates.length>50)throw Error(p.name+': invalid fees.');
  text(f.notes,'Fee notes',1000);date(f.lastVerified,'Fee verification date');url(f.sourceUrl,'Fee source');
  if(f.status==='rates'&&!f.rates.length)throw Error(p.name+': add at least one fee rate.');
  if(f.status!=='rates'&&f.rates.length)throw Error(p.name+': fee rates must be empty when fees are unknown or free.');
  for(const r of f.rates){
   if(!text(r.label,'Rate label',100)||!['all','local','foreigner'].includes(r.visitorGroup)||!UNITS.includes(r.unit)||typeof r.amount!=='number'||!Number.isFinite(r.amount)||r.amount<0||r.amount>100000||Math.abs(r.amount*100-Math.round(r.amount*100))>0.00001)throw Error(p.name+': each fee needs a label, visitor group, unit and non-negative amount with up to two decimals.');
   for(const k of ['ageMin','ageMax'])if(r[k]!==null&&(!Number.isInteger(r[k])||r[k]<0||r[k]>150))throw Error(p.name+': ages must be whole numbers from 0–150, or blank.');
   if(r.ageMin!==null&&r.ageMax!==null&&r.ageMin>r.ageMax)throw Error(p.name+': minimum age cannot exceed maximum age.');
   text(r.notes,'Rate notes',500);
  }
 }
 return c;
}
export function addressText(a){return [...new Set([a.line1,a.line2,[a.postalCode,a.city].filter(Boolean).join(' '),a.district,a.state,a.country].filter(Boolean))].join(', ');}
export function feeLines(f){
 if(!f||f.status==='unknown')return ['Fees not confirmed'];
 if(f.status==='free')return ['Free admission'+(f.notes?' · '+f.notes:'')];
 return f.rates.map(r=>{const age=r.ageMin===null&&r.ageMax===null?'':r.ageMin===null?' · ages up to '+r.ageMax:r.ageMax===null?' · ages '+r.ageMin+'+':' · ages '+r.ageMin+'–'+r.ageMax;return r.label+' · '+({all:'All visitors',local:'Local visitors',foreigner:'Foreign visitors'}[r.visitorGroup])+age+' · RM '+r.amount.toFixed(2)+' '+r.unit+(r.notes?' · '+r.notes:'');});
}
export function publicPlaces(c,states){
 return validateCatalogue(c).places.filter(p=>p.active).map(p=>{
  const base=states.find(s=>s.name===p.address.state);
  return {...p,state:p.address.state,city:p.address.city||p.address.district||p.address.state,kind:p.types[0],lat:p.coordinates.latitude??base.lat,lng:p.coordinates.longitude??base.lng,approximateLocation:p.coordinates.latitude===null,minutes:p.visitMinutes,source:p.sourceUrl||'https://www.malaysia.travel/explore'};
 });
}
