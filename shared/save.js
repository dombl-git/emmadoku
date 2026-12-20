/* ==========================================================================
   EMMADOKU GAMES: the shared save system.
   Every page loads this before its own code. Data lives in the player's
   browser (localStorage), under keys named  <game id>.<thing>  (for example
   wordma.stats), plus  site.<thing>  for the site-wide day streak.

   For a game:
     const save = Saves.store('mygame');
     save.get('stats', {})   save.set('stats', value)   save.remove('current')
     Saves.finish('mygame', { ...result })   // when a game ends: history + day streak
   ========================================================================== */
(function(){
'use strict';
const APP='emmadoku-games',VERSION=1,HISTORY_MAX=200,DAYS_MAX=1000;

const ls={
  get(k){try{return localStorage.getItem(k);}catch(e){return null;}},
  set(k,v){try{localStorage.setItem(k,v);return true;}catch(e){return false;}},
  del(k){try{localStorage.removeItem(k);}catch(e){}},
  keys(){try{return Object.keys(localStorage);}catch(e){return [];}}
};
const read=(k,d)=>{const r=ls.get(k);if(r==null)return d;try{const v=JSON.parse(r);return v==null?d:v;}catch(e){return d;}};
const write=(k,v)=>ls.set(k,JSON.stringify(v));
const known=new Set(['site']);

function store(game){
  known.add(game);const p=game+'.';
  return{get:(n,d)=>read(p+n,d),set:(n,v)=>write(p+n,v),remove:n=>ls.del(p+n),raw:n=>ls.get(p+n)};
}

/* ---------- Finished games and the day streak ---------- */
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayNum=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round(Date.UTC(y,m-1,d)/864e5);};
function finish(game,result){
  known.add(game);
  const h=read(game+'.history',[]);
  h.push(Object.assign({t:Date.now()},result));
  while(h.length>HISTORY_MAX)h.shift();
  write(game+'.history',h);
  write('site.finished',(read('site.finished',0)|0)+1);
  const days=read('site.days',[]),today=dayKey();
  if(days[days.length-1]!==today){days.push(today);while(days.length>DAYS_MAX)days.shift();write('site.days',days);}
}
const history=game=>read(game+'.history',[]);
function dayStreak(){
  const nums=[...new Set(read('site.days',[]).filter(s=>/^\d{4}-\d\d-\d\d$/.test(s)))].map(dayNum).sort((a,b)=>a-b);
  if(!nums.length)return{current:0,best:0,days:0};
  let best=1,run=1;
  for(let i=1;i<nums.length;i++){run=nums[i]===nums[i-1]+1?run+1:1;if(run>best)best=run;}
  const today=dayNum(dayKey()),last=nums[nums.length-1];
  let current=0;
  if(last===today||last===today-1){current=1;for(let i=nums.length-1;i>0&&nums[i]===nums[i-1]+1;i--)current++;}
  return{current,best,days:nums.length};
}

/* ---------- Backup and restore ---------- */
function prefixes(){
  const ids=new Set(known);
  try{(window.EmmadokuGames&&window.EmmadokuGames.GAMES||[]).forEach(g=>ids.add(g.id));}catch(e){}
  return [...ids].map(id=>id+'.');
}
function exportData(){
  const pf=prefixes(),data={};
  for(const k of ls.keys())if(pf.some(p=>k.startsWith(p))){const v=ls.get(k);if(v!=null)data[k]=v;}
  return{app:APP,v:VERSION,at:new Date().toISOString(),data};
}
const b64url=bytes=>{let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const unb64url=str=>{const s=atob(str.replace(/-/g,'+').replace(/_/g,'/')+'==='.slice((str.length+3)%4));const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;};
const pipe=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

// A compact code that can be pasted into a message: EG1z.<gzip+base64> (EG1.<base64> without compression support)
async function exportCode(){
  const bytes=new TextEncoder().encode(JSON.stringify(exportData()));
  if(typeof CompressionStream==='function'){try{return 'EG1z.'+b64url(await pipe(bytes,new CompressionStream('gzip')));}catch(e){}}
  return 'EG1.'+b64url(bytes);
}
// Accepts a backup code or the contents of a backup file. Throws Error with a friendly message.
async function parseBackup(text){
  text=String(text||'').trim();
  let obj;
  try{
    if(text.startsWith('{'))obj=JSON.parse(text);
    else{
      const m=/^EG1(z?)\.([A-Za-z0-9_-]+)$/.exec(text.replace(/\s+/g,''));
      if(!m)throw 0;
      let bytes=unb64url(m[2]);
      if(m[1]){if(typeof DecompressionStream!=='function')throw new Error('This browser can’t open compressed backup codes. Try the backup file instead.');bytes=await pipe(bytes,new DecompressionStream('gzip'));}
      obj=JSON.parse(new TextDecoder().decode(bytes));
    }
  }catch(e){throw e instanceof Error?e:new Error('That doesn’t look like an Emmadoku Games backup.');}
  if(!obj||obj.app!==APP||typeof obj.data!=='object'||!obj.data)throw new Error('That doesn’t look like an Emmadoku Games backup.');
  if(obj.v>VERSION)throw new Error('This backup comes from a newer version of the site.');
  const pf=prefixes(),data={};
  for(const [k,v] of Object.entries(obj.data))
    if(typeof v==='string'&&v.length<500000&&/^[a-z0-9-]+\.[A-Za-z0-9_.-]+$/.test(k)&&pf.some(p=>k.startsWith(p)))data[k]=v;
  return{at:obj.at||null,data};
}
// Replaces this browser's saved progress with the backup's.
function importData(backup){
  const pf=prefixes();
  for(const k of ls.keys())if(pf.some(p=>k.startsWith(p)))ls.del(k);
  for(const [k,v] of Object.entries(backup.data))ls.set(k,v);
}

window.Saves={store,finish,history,dayStreak,dayKey,exportData,exportCode,parseBackup,importData,read,write};
})();
