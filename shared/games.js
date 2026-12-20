/* ==========================================================================
   EMMADOKU GAMES: the shared games list and game switcher.
   Every page on the site loads this one file, so a new game is added here
   once and shows up everywhere (home page, Games menu, "More games" row).

   To add a game:
     1. Put the game's page in its own folder, e.g.  mygame/index.html
        (copy the <script src="../shared/games.js"> setup from wordma/index.html).
     2. Add one entry to GAMES below with  path:'mygame/'.
   Leave  path:''  to show a game as "Coming soon".
   ========================================================================== */
(function(){
'use strict';

/* ---------- 1. The games list: edit this ---------- */
const GAMES=[
  {id:'emmadoku', name:'Emmadoku', about:'Number logic on a 9×9 grid',          letter:'E', tint:'#f3a3bd', path:'emmadoku/'},
  {id:'wordma',   name:'Wordma',   about:'Find the hidden word in six guesses', letter:'W', tint:'#f8dc94', path:'wordma/'},
];

/* ---------- 2. Optional: a one-line stats summary for the home page ----------
   Each function gets  get(key)  to read the game's saved data and returns a short line, or ''. */
const SUMMARY={
  emmadoku(get){
    const best=['easy','medium','hard'].map(d=>[d,parseInt(get('emmadoku.best.'+d),10)]).filter(x=>x[1]>0);
    return best.length?'Best: '+best.map(([d,ms])=>d[0].toUpperCase()+d.slice(1)+' '+clock(ms)).join(' · '):'';
  },
  wordma(get){
    let s=null;try{s=JSON.parse(get('wordma.stats'));}catch(e){}
    return s&&s.played?`${s.played} played · ${Math.round(s.wins/s.played*100)}% won · best streak ${s.maxStreak}`:'';
  }
};

/* ---------- Switcher code: no need to edit below ---------- */
const BASE=new URL('../',document.currentScript.src);   // the site's root folder, wherever it is hosted
const HUB=BASE.href;
const THIS=document.documentElement.dataset.game||'';
const urlFor=g=>g.url||(g.path?new URL(g.path,BASE).href:'');
const get=k=>{try{return localStorage.getItem(k);}catch(e){return null;}};
function clock(ms){const s=Math.round(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${r}`:`${m}:${r}`;}
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SV=(p,w)=>`<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON={
  games:SV('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>',21),
  go:SV('<path d="M5 12h14M13 6l6 6-6 6"/>',18),
  close:SV('<path d="M6 6l12 12M18 6L6 18"/>',22)
};
const tile=g=>`<span class="gicon" style="--g:${esc(g.tint||'#f3a3bd')}" aria-hidden="true">${esc(String(g.letter||g.name||'?').slice(0,2))}</span>`;
const summary=g=>{try{return SUMMARY[g.id]?SUMMARY[g.id](get)||'':'';}catch(e){return '';}};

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
    <a class="gall" href="${esc(HUB)}">${ICON.games}<span>All games</span></a>`,'games');
}

// The game cards on the site's home page
function renderHub(){
  const grid=document.getElementById('hubGrid');if(!grid)return;
  grid.innerHTML=GAMES.map((g,i)=>{
    const u=urlFor(g),line=summary(g);
    const inner=`${tile(g)}<span class="htxt"><b>${esc(g.name)}</b><small>${esc(g.about||'')}</small>${line?`<em>${esc(line)}</em>`:''}</span>`;
    return u?`<a class="hcard" href="${esc(u)}" style="--n:${i}">${inner}<span class="hplay">${ICON.go}</span></a>`
            :`<div class="hcard soon" style="--n:${i}" aria-disabled="true">${inner}<span class="gtag">Coming soon</span></div>`;
  }).join('');
}

const btn=document.getElementById('gamesBtn');
if(btn){btn.innerHTML=ICON.games;btn.hidden=false;btn.addEventListener('click',openGames);}
renderMore();
renderHub();
window.EmmadokuGames={GAMES,urlFor,hub:HUB};
})();
