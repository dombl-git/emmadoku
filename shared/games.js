/* ==========================================================================
   EMMADOKU GAMES: the shared games list and game switcher.
   Every page on the site loads this one file, so a new game is added here
   once and shows up everywhere (home page, Games menu, "More games" row,
   stats page).

   To add a game:
     1. Put the game's page in its own folder, e.g.  mygame/index.html
        (copy the shared/save.js and shared/games.js setup from wordma/index.html).
     2. Add one entry to GAMES below with  path:'mygame/'.
     3. Optional: describe its stats in STATS below.
   Leave  path:''  to show a game as "Coming soon".
   ========================================================================== */
(function(){
'use strict';

/* ---------- 1. The games list: edit this ---------- */
const GAMES=[
  {id:'emmadoku', name:'Emmadoku', about:'Number logic on a 9×9 grid',          letter:'E', tint:'#f3a3bd', path:'emmadoku/'},
  {id:'wordma',   name:'Wordma',   about:'Find the hidden word in six guesses', letter:'W', tint:'#f8dc94', path:'wordma/'},
];

/* ---------- 2. Optional: each game's stats ----------
   Each function gets  save  (save.get(name, fallback) reads the game's saved data) and returns:
     line    a short summary for the game's card on the home page ('' to hide)
     tiles   big numbers: [{label, value}]
     table   optional: {cols:[...], rows:[[...], ...], note}
     bars    optional: {title, items:[{label, value, highlight}]}
     recent  optional: a function that describes one finished game from the history */
const STATS={
  emmadoku(save){
    const st=save.get('stats',{}),L={easy:'Easy',medium:'Medium',hard:'Hard'};
    let solved=0,perfect=0;const bests=[];
    const rows=Object.keys(L).map(d=>{
      const s=st[d]||{},best=parseInt(save.raw('best.'+d),10);
      solved+=s.solved|0;perfect+=s.perfect|0;
      if(best>0)bests.push(L[d]+' '+clock(best));
      return[L[d],s.solved|0,best>0?clock(best):'–',s.solved?clock(s.totalMs/s.solved):'–',s.perfect|0];
    });
    return{
      line:bests.length?'Best: '+bests.join(' · '):solved?`${solved} grid${solved>1?'s':''} solved`:'',
      tiles:[{label:'Grids solved',value:solved},{label:'Perfect solves',value:perfect}],
      table:{cols:['','Solved','Best','Average','Perfect'],rows,note:'Best times count grids solved without hints. Perfect means no errors and no hints.'},
      recent:e=>`${L[e.diff]||'Grid'} solved in ${clock(e.ms)}${e.hints?` · ${e.hints} hint${e.hints>1?'s':''}`:''}${!e.hints&&!e.errors?' · perfect':e.errors?` · ${e.errors} error${e.errors>1?'s':''}`:''}`
    };
  },
  wordma(save){
    const s=Object.assign({played:0,wins:0,streak:0,maxStreak:0,dist:[0,0,0,0,0,0],last:null},save.get('stats',{}));
    const pct=s.played?Math.round(s.wins/s.played*100):0,last=s.last&&s.last.won?s.last.n:0;
    return{
      line:s.played?`${s.played} played · ${pct}% won · best streak ${s.maxStreak}`:'',
      tiles:[{label:'Played',value:s.played},{label:'Win %',value:pct},{label:'Streak',value:s.streak},{label:'Best streak',value:s.maxStreak}],
      bars:{title:'Guess distribution',items:(s.dist||[]).map((v,i)=>({label:String(i+1),value:v|0,highlight:last===i+1}))},
      recent:e=>`${e.won?`Found ${String(e.word||'').toUpperCase()} in ${e.guesses}`:`Missed ${String(e.word||'').toUpperCase()}`}${e.gaveUp?' (skipped)':''}${e.hard?' · hard mode':''}`
    };
  }
};

/* ---------- Switcher code: no need to edit below ---------- */
const BASE=new URL('../',document.currentScript.src);   // the site's root folder, wherever it is hosted
const HUB=BASE.href,STATS_PAGE=new URL('stats/',BASE).href;
const THIS=document.documentElement.dataset.game||'';
const urlFor=g=>g.url||(g.path?new URL(g.path,BASE).href:'');
const lsGet=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
const saveFor=id=>window.Saves?window.Saves.store(id):{get:(n,d)=>{try{const v=JSON.parse(lsGet(id+'.'+n));return v==null?d:v;}catch(e){return d;}},raw:n=>lsGet(id+'.'+n)};
function clock(ms){const s=Math.round(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${r}`:`${m}:${r}`;}
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SV=(p,w)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON={
  games:SV('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',21),
  stats:SV('<path d="M6 20v-6M12 20V5M18 20v-10"/>',20),
  go:SV('<path d="M5 12h14M13 6l6 6-6 6"/>',18),
  close:SV('<path d="M6 6l12 12M18 6L6 18"/>',22),
  flame:SV('<path d="M12 3c.5 3.2 4.5 5.2 4.5 9.6A4.5 4.5 0 0 1 12 17a4.5 4.5 0 0 1-4.5-4.4c0-2 1-3.4 2.1-4.6.2 1.6.9 2.6 2 3.1C11.4 8.6 11 5.6 12 3z"/><path d="M8 21h8"/>',20)
};
const tile=g=>`<span class="gicon" style="--g:${esc(g.tint||'#f3a3bd')}" aria-hidden="true">${esc(String(g.letter||g.name||'?').slice(0,2))}</span>`;
function stats(g){try{return STATS[g.id]?STATS[g.id](saveFor(g.id))||null:null;}catch(e){return null;}}
const history=g=>{const h=saveFor(g.id).get('history',[]);return Array.isArray(h)?h:[];};

// "More games" row on a game's own home screen
function renderMore(){
  const box=document.getElementById('moreGames');if(!box)return;
  const others=GAMES.filter(g=>g.id!==THIS&&urlFor(g)).slice(0,4);
  box.innerHTML=`<h2>More games</h2><div class="gchips">${others.map((g,i)=>
    `<a class="gchip" href="${esc(urlFor(g))}" style="--n:${i}">${tile(g)}<span>${esc(g.name)}</span><span class="go">${ICON.go}</span></a>`).join('')}
    <a class="gchip all" href="${esc(HUB)}"><span class="go">${ICON.games}</span><span>All games</span></a></div>`;
  box.hidden=false;
}

// The Games sheet opened from the topbar button (uses the game's own openModal)
function openGames(){
  if(typeof openModal!=='function'){location.href=HUB;return;}
  const list=GAMES.map((g,i)=>{
    const inner=`${tile(g)}<span class="gtxt"><b>${esc(g.name)}</b>${g.about?`<small>${esc(g.about)}</small>`:''}</span>`;
    if(g.id===THIS)return `<button class="gcard cur" data-m="close" style="--n:${i}">${inner}<span class="gtag">Playing</span></button>`;
    const u=urlFor(g);
    if(!u)return `<div class="gcard soon" style="--n:${i}" aria-disabled="true">${inner}<span class="gtag">Soon</span></div>`;
    return `<a class="gcard" href="${esc(u)}" style="--n:${i}">${inner}<span class="go">${ICON.go}</span></a>`;
  }).join('');
  openModal(`<button class="icon-btn close" data-m="close" aria-label="Close">${ICON.close}</button>
    <h2>Games</h2><p class="lede">Pick what to play next.</p><div class="glist">${list}</div>
    <div class="gfoot"><a class="gall" href="${esc(HUB)}">${ICON.games}<span>All games</span></a><a class="gall" href="${esc(STATS_PAGE)}">${ICON.stats}<span>Your stats</span></a></div>`,'games');
}

// The game cards and progress strip on the site's home page
function renderHub(){
  const grid=document.getElementById('hubGrid');if(!grid)return;
  grid.innerHTML=GAMES.map((g,i)=>{
    const u=urlFor(g),st=stats(g),line=st&&st.line;
    const inner=`${tile(g)}<span class="htxt"><b>${esc(g.name)}</b><small>${esc(g.about||'')}</small>${line?`<em>${esc(line)}</em>`:''}</span>`;
    return u?`<a class="hcard" href="${esc(u)}" style="--n:${i}">${inner}<span class="hplay">${ICON.go}</span></a>`
            :`<div class="hcard soon" style="--n:${i}" aria-disabled="true">${inner}<span class="gtag">Coming soon</span></div>`;
  }).join('');
  const strip=document.getElementById('hubProgress');
  if(strip&&window.Saves){
    const ds=window.Saves.dayStreak(),done=window.Saves.read('site.finished',0)|0;
    strip.innerHTML=`<div class="pstat"><span class="pn">${ICON.flame}${ds.current}</span><span class="pl">Day streak</span></div>
      <div class="pstat"><span class="pn">${ds.best}</span><span class="pl">Best streak</span></div>
      <div class="pstat"><span class="pn">${done}</span><span class="pl">Games finished</span></div>
      <a class="pmore" href="${esc(STATS_PAGE)}">${ICON.stats}<span>Your stats</span></a>`;
    strip.hidden=false;
  }
}

const btn=document.getElementById('gamesBtn');
if(btn){btn.innerHTML=ICON.games;btn.hidden=false;btn.addEventListener('click',openGames);}
renderMore();
renderHub();
// Coming back with the Back button can show a cached page; refresh the numbers.
addEventListener('pageshow',e=>{if(e.persisted)renderHub();});
window.EmmadokuGames={GAMES,urlFor,hub:HUB,statsPage:STATS_PAGE,stats,history,tile,clock,esc,icon:ICON};
})();
