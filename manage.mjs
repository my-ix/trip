import {STATE_NAMES,TYPES,UNITS,validateCatalogue} from './catalogue.mjs';
const $=id=>document.getElementById(id),storageKey='trip-place-catalogue-draft-v1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=v=>JSON.parse(JSON.stringify(v));
const options=(values,selected)=>values.map(v=>`<option ${v===selected?'selected':''} value="${esc(v)}">${esc(v)}</option>`).join('');
let catalogue=null,currentId=null,removed=null,dirty=false,baseHash='';
const hash=async c=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(c))))).map(n=>n.toString(16).padStart(2,'0')).join('');
const notify=s=>{$('catalogue-status').textContent=s;};
const error=s=>{$('catalogue-error').textContent=s;};
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({catalogue,baseHash,savedAt:new Date().toISOString()}));return true;}catch{error('Browser storage is unavailable or full. Download your catalogue before leaving this page.');return false;}}
function renderList(){
 const query=$('find-place').value.toLowerCase(),status=$('show-status').value;
 const records=catalogue.places.filter(p=>(status==='all'||(status==='active'?p.active:!p.active))&&[p.name,p.address.state,p.address.district,p.address.city].join(' ').toLowerCase().includes(query));
 $('catalogue-count').textContent=`${catalogue.places.length} places · ${catalogue.places.filter(p=>p.active).length} active in draft · ${records.length} shown`;
 $('record-list').innerHTML=records.map(p=>`<button class="record-button" type="button" data-id="${esc(p.id)}" aria-current="${p.id===currentId}">${esc(p.name)}<small>${esc(p.address.state)} · ${esc(p.types.join(', '))}${p.active?'':' · Hidden'}</small></button>`).join('')||'<p class="small">No places match your search.</p>';
}
const fields={'place-name':'name',description:'description','visit-minutes':'visitMinutes',website:'website','source-url':'sourceUrl','last-verified':'lastVerified'};
const addressFields={line1:'line1',line2:'line2','postal-code':'postalCode',city:'city',district:'district',state:'state','address-source':'sourceUrl'};
function addRate(rate={label:'',visitorGroup:'all',ageMin:null,ageMax:null,amount:0,unit:'per person',notes:''}){
 const row=document.createElement('div');row.className='fee-row';
 row.innerHTML=`<div class="rate-heading"><strong>Fee rate</strong><button type="button" class="text-button danger" data-remove-rate>Remove rate</button></div><div class="form-grid"><label>Rate label *<input data-rate="label" required maxlength="100" placeholder="e.g. Adult admission" value="${esc(rate.label)}"></label><label>Visitor group<select data-rate="visitorGroup"><option value="all" ${rate.visitorGroup==='all'?'selected':''}>All visitors</option><option value="local" ${rate.visitorGroup==='local'?'selected':''}>Local / Malaysian</option><option value="foreigner" ${rate.visitorGroup==='foreigner'?'selected':''}>Foreigner</option></select></label><label>Minimum age<input type="number" data-rate="ageMin" min="0" max="150" step="1" value="${esc(rate.ageMin)}"></label><label>Maximum age<input type="number" data-rate="ageMax" min="0" max="150" step="1" value="${esc(rate.ageMax)}"></label><label>Amount (RM) *<input type="number" data-rate="amount" min="0" max="100000" step="0.01" required value="${esc(rate.amount)}"></label><label>Rate unit<select data-rate="unit">${options(UNITS,rate.unit)}</select></label><label class="full">Rate conditions<input data-rate="notes" maxlength="500" value="${esc(rate.notes)}" placeholder="e.g. Show MyKad at the counter"></label></div>`;
 row.querySelector('[data-remove-rate]').onclick=()=>{row.remove();dirty=true;};
 $('fee-rates').append(row);syncFeeFields();
}
function syncFeeFields(){const enabled=$('fee-status').value==='rates';$('fee-rates').hidden=!enabled;$('add-rate').hidden=!enabled;$('fee-rates').querySelectorAll('input,select,button').forEach(e=>e.disabled=!enabled);}
function openRecord(p){
 currentId=p.id;dirty=false;$('place-form').reset();$('place-form').hidden=false;$('empty-editor').hidden=true;$('editor-title').textContent=catalogue.places.some(x=>x.id===p.id)?p.name:'Add a new place';$('remove-place').hidden=!catalogue.places.some(x=>x.id===p.id);$('place-error').textContent='';
 for(const [id,key] of Object.entries(fields))$(id).value=p[key]??'';
 for(const [id,key] of Object.entries(addressFields))$(id).value=p.address[key]??'';
 $('place-type').value=p.types[0];$('active').checked=p.active;$('is-area').checked=p.address.isArea;$('latitude').value=p.coordinates.latitude??'';$('longitude').value=p.coordinates.longitude??'';
 $('fee-status').value=p.fees.status;$('fee-notes').value=p.fees.notes;$('fee-source').value=p.fees.sourceUrl;$('fee-verified').value=p.fees.lastVerified;$('fee-rates').innerHTML='';p.fees.rates.forEach(addRate);syncFeeFields();renderList();
}
function canLeave(){return !dirty||confirm('Discard the unsaved changes in this place form? Saved catalogue drafts will be kept.');}
function blankRecord(){return {id:'place-'+crypto.randomUUID(),name:'',description:'',active:true,types:['Attraction'],address:{line1:'',line2:'',postalCode:'',city:'',district:'',state:'Kuala Lumpur',country:'Malaysia',isArea:false,sourceUrl:''},coordinates:{latitude:null,longitude:null},visitMinutes:90,website:'',sourceUrl:'',lastVerified:'',fees:{status:'unknown',currency:'MYR',rates:[],notes:'',sourceUrl:'',lastVerified:''}};}
const numberOrNull=e=>e.value===''?null:Number(e.value);
function readForm(){
 const previous=catalogue.places.find(p=>p.id===currentId),p=clone(previous||blankRecord());p.id=currentId;
 for(const [id,key] of Object.entries(fields))p[key]=$(id).value.trim();p.visitMinutes=Number($('visit-minutes').value);
 for(const [id,key] of Object.entries(addressFields))p.address[key]=$(id).value.trim();
 p.active=$('active').checked;p.address.isArea=$('is-area').checked;p.types=[$('place-type').value,...p.types.slice(1).filter(t=>t!==$('place-type').value)];p.coordinates={latitude:numberOrNull($('latitude')),longitude:numberOrNull($('longitude'))};
 p.fees={status:$('fee-status').value,currency:'MYR',notes:$('fee-notes').value.trim(),sourceUrl:$('fee-source').value.trim(),lastVerified:$('fee-verified').value,rates:[]};
 if(p.fees.status==='rates')p.fees.rates=[...$('fee-rates').querySelectorAll('.fee-row')].map(row=>{const field=k=>row.querySelector(`[data-rate="${k}"]`);return {label:field('label').value.trim(),visitorGroup:field('visitorGroup').value,ageMin:numberOrNull(field('ageMin')),ageMax:numberOrNull(field('ageMax')),amount:Number(field('amount').value),unit:field('unit').value,notes:field('notes').value.trim()};});
 return p;
}
$('place-form').addEventListener('input',()=>{dirty=true;});
$('place-form').addEventListener('change',()=>{dirty=true;});
$('fee-status').onchange=syncFeeFields;
$('add-rate').onclick=()=>{addRate();dirty=true;};
$('place-form').onsubmit=e=>{
 e.preventDefault();$('place-error').textContent='';error('');
 try{const p=readForm(),next=clone(catalogue),index=next.places.findIndex(x=>x.id===p.id);if(index<0)next.places.push(p);else next.places[index]=p;validateCatalogue(next);catalogue=next;const stored=persist();openRecord(p);notify(stored?`Saved “${p.name}” in your browser draft. Download the catalogue and upload it to GitHub to publish.`:`Saved “${p.name}” in this session. Download now to keep it.`);}catch(e){$('place-error').textContent=e.message;}
};
$('new-place').onclick=()=>{if(catalogue&&canLeave()){openRecord(blankRecord());$('place-name').focus();}};
$('cancel-edit').onclick=()=>{if(!canLeave())return;const p=catalogue.places.find(p=>p.id===currentId);if(p)openRecord(p);else{dirty=false;currentId=null;$('place-form').hidden=true;$('empty-editor').hidden=false;$('editor-title').textContent='Choose a place to edit';renderList();}};
$('record-list').onclick=e=>{const button=e.target.closest('[data-id]');if(button&&canLeave())openRecord(catalogue.places.find(p=>p.id===button.dataset.id));};
for(const id of ['find-place','show-status'])$(id).oninput=()=>{if(catalogue)renderList();};
$('remove-place').onclick=()=>{
 if(!catalogue||!confirm('Remove this place from your catalogue draft? You can undo this removal. The live website changes only after you upload the catalogue.'))return;
 const index=catalogue.places.findIndex(p=>p.id===currentId);if(index<0)return;removed={record:catalogue.places[index],index};catalogue.places.splice(index,1);persist();dirty=false;currentId=null;$('place-form').hidden=true;$('empty-editor').hidden=false;$('editor-title').textContent='Choose a place to edit';$('remove-place').hidden=true;$('undo').hidden=false;renderList();notify('Place removed from the draft. Use Undo removal to restore it, or download and upload to publish.');
};
$('undo').onclick=()=>{if(!removed||!canLeave())return;catalogue.places.splice(removed.index,0,removed.record);persist();openRecord(removed.record);removed=null;$('undo').hidden=true;notify('Removal undone in your catalogue draft.');};
function download(c,name){const blob=new Blob([JSON.stringify(c,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('export').onclick=async()=>{
 error('');try{if(!catalogue)throw Error('The catalogue is still loading.');if(dirty)throw Error('Save or cancel the changes in the open place form before downloading.');validateCatalogue(catalogue);
  const latest=await fetch('./catalog/places.json',{cache:'no-store'});if(!latest.ok)throw Error('Could not check the latest published catalogue. Try again before exporting.');
  if(await hash(await latest.json())!==baseHash){download(catalogue,'places-draft-backup.json');throw Error('The published catalogue changed since you started this draft. A backup was downloaded. Import the latest published file and merge your edits before uploading, so you do not overwrite newer changes.');}
  download(catalogue,'places.json');notify('Catalogue downloaded. Upload places.json to the catalog folder in GitHub and commit to publish.');
 }catch(e){error(e.message);}
};
$('import').onchange=async()=>{
 const file=$('import').files[0];if(!file)return;error('');try{if(file.size>5*1024*1024)throw Error('Choose a catalogue file smaller than 5 MB.');const next=validateCatalogue(JSON.parse(await file.text()));if(!confirm('Replace your browser draft with this catalogue file? Download your current draft first if you need a backup.'))return;
  const latest=await fetch('./catalog/places.json',{cache:'no-store'});if(!latest.ok)throw Error('Could not check the published catalogue. Try again.');baseHash=await hash(await latest.json());catalogue=next;dirty=false;currentId=null;removed=null;$('undo').hidden=true;$('place-form').hidden=true;$('empty-editor').hidden=false;$('editor-title').textContent='Choose a place to edit';$('remove-place').hidden=true;persist();renderList();notify('Imported '+catalogue.places.length+' places into your browser draft. Download and upload to GitHub when ready.');
 }catch(e){error('Import failed: '+e.message);}finally{$('import').value='';}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
async function start(){
 try{const response=await fetch('./catalog/places.json',{cache:'no-store'});if(!response.ok)throw Error('Could not load the catalogue.');catalogue=validateCatalogue(await response.json());baseHash=await hash(catalogue);
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(saved){validateCatalogue(saved.catalogue);catalogue=saved.catalogue;if(saved.baseHash!==baseHash)error('This browser draft is older than the published catalogue. Download it as a backup, then import the latest published file before merging your changes.');baseHash=saved.baseHash;notify('Restored your browser draft. Changes are not published until you upload to GitHub.');}else notify('Loaded '+catalogue.places.length+' places from the published catalogue.');}catch{error('An older browser draft could not be restored. The published catalogue has been loaded.');}
  $('state').innerHTML=options(STATE_NAMES);$('place-type').innerHTML=options(TYPES);renderList();
 }catch(e){error(e.message);notify('Catalogue unavailable. Reload the page to try again.');}
}
start();
