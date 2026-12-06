const $=(s,r=document)=>r.querySelector(s);
const _JC={};
function J(p){return _JC[p]||(_JC[p]=fetch(p,{cache:"no-cache"}).then(r=>r.json()).catch(e=>{delete _JC[p];throw e;}));}

/* ---------------- Language (KOR / ENG) ----------------
   Static text: elements carry data-en="English HTML"; the Korean original is kept in data-ko on first switch.
   [data-ko-only] elements are hidden in ENG (CSS). Data-driven text: JSON fields with an _en suffix, read via T(). */
const LANG_KEY='pcbacl-lang';
function lsGet(){try{return localStorage.getItem(LANG_KEY);}catch(e){return null;}}
function lsSet(v){try{localStorage.setItem(LANG_KEY,v);return localStorage.getItem(LANG_KEY)===v;}catch(e){return false;}}
function urlLang(){try{const v=new URLSearchParams(location.search).get('lang');return v==='en'||v==='ko'?v:null;}catch(e){return null;}}
let LANG=(urlLang()||lsGet())==='en'?'en':'ko';
let LS_OK=urlLang()?lsSet(LANG):true;
const T=(o,k)=>{if(!o)return '';const e=o[k+'_en'];return LANG==='en'&&e!=null&&e!==''?e:o[k];};
const L=(ko,en)=>LANG==='en'?en:ko;
const RENDERS=[];let REPLAY=false;
function track(fn,args){if(!REPLAY)RENDERS.push([fn,[...args]]);}
function applyStatic(){
  document.documentElement.lang=LANG;
  document.querySelectorAll('[data-en]').forEach(el=>{
    if(LANG==='en'){if(!el.hasAttribute('data-ko'))el.setAttribute('data-ko',el.innerHTML);el.innerHTML=el.getAttribute('data-en');}
    else if(el.hasAttribute('data-ko'))el.innerHTML=el.getAttribute('data-ko');});
  document.querySelectorAll('[data-en-label]').forEach(el=>{
    if(!el.hasAttribute('data-ko-label'))el.setAttribute('data-ko-label',el.getAttribute('aria-label')||'');
    el.setAttribute('aria-label',el.getAttribute(LANG==='en'?'data-en-label':'data-ko-label'));});
  const b=document.getElementById('langBtn');
  if(b){const t=LANG==='en'?'한국어로 보기 (Switch to Korean)':'Switch to English (영어로 보기)';b.setAttribute('aria-label',t);b.title=t;}
}
function setLang(l){
  if(l!=='en'&&l!=='ko')return;
  LANG=l;LS_OK=lsSet(l);
  try{const u=new URL(location.href);
    if(u.searchParams.has('lang')||!LS_OK){if(l==='en')u.searchParams.set('lang','en');else u.searchParams.delete('lang');
      history.replaceState(history.state,'',u.pathname+u.search+u.hash);}}catch(e){}
  applyStatic();
  REPLAY=true;try{RENDERS.forEach(([f,a])=>f(...a));}finally{REPLAY=false;}
}
(function initLang(){
  applyStatic();
  const b=document.getElementById('langBtn');
  if(b)b.addEventListener('click',()=>setLang(LANG==='en'?'ko':'en'));
  /* if localStorage is unavailable, carry ?lang=en across internal links */
  document.addEventListener('click',e=>{
    if(LS_OK||LANG!=='en')return;
    const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;
    const h=a.getAttribute('href');if(!/^[\w.-]+\.html(#.*)?$/.test(h))return;
    const i=h.indexOf('#');a.setAttribute('href',(i<0?h:h.slice(0,i))+'?lang=en'+(i<0?'':h.slice(i)));});
})();
function navActive(){document.querySelectorAll('.nav ul a').forEach(a=>{
  if(a.getAttribute('href')===location.pathname.split('/').pop()||(a.getAttribute('href')==='index.html'&&location.pathname.endsWith('/')))a.classList.add('active');});}
function pubLine(p){
  const d=p.doi?` <a class="doi" href="${p.doi}" target="_blank" rel="noopener">DOI</a>`:'';
  const c=p.lead?p.cite.replace(/C\. Park(\*{0,2})/,'<b class="pi">C. Park$1</b>'):p.cite;
  return `<li${p.lead?' class="lead"':''}><span class="n">[${p.n}]</span> ${c}.${d}</li>`;}
async function renderPubs(sel,limit){
  const ps=await J('data/publications.json');
  const box=$(sel); if(!box)return;
  const years=[...new Set(ps.map(p=>p.year).filter(Boolean))].sort((a,b)=>b-a);
  const list=limit?ps.slice(0,limit):ps;
  const f=$('#filters');
  if(f){f.innerHTML=`<button class="on" data-y="all">All (${ps.length})</button>`+
     years.map(y=>`<button data-y="${y}">${y}</button>`).join('');
    f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
      f.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
      const y=b.dataset.y; const sel2=y==='all'?ps:ps.filter(p=>String(p.year)===y);
      box.innerHTML=sel2.map(pubLine).join('');});}
  box.innerHTML=list.map(pubLine).join('');
}
async function renderHighlights(sel){
  track(renderHighlights,arguments);
  const hs=await J('data/highlights.json'); const b=$(sel); if(!b)return;
  b.innerHTML=hs.map(h=>`<article class="ga"><img src="${h.img}" alt="graphical abstract" loading="lazy">
   <div class="b"><span class="pill ${h.pillar==='DDS'?'dds':''}">${h.pillar==='DDS'?'Drug Delivery':'Formulation'}</span>
   <h4>${T(h,'title')}</h4><div class="v">${h.venue}</div>
   <div class="v"><a href="${h.doi}" target="_blank" rel="noopener">${h.doi.replace('https://','')}</a></div>
   <div class="c">${h.credit}</div></div></article>`).join('');
}
async function renderNews(sel,limit){
  track(renderNews,arguments);
  const ns=await J('data/news.json'); const b=$(sel); if(!b)return;
  b.innerHTML=(limit?ns.slice(0,limit):ns).map(n=>`<div class="news"><div class="d">${n.date}<span class="tg tg-${n.tag}">${n.tag}</span></div>
   <h4>${T(n,'title')}</h4><p>${T(n,'body')}</p></div>`).join('');
}

function initials(name){
  const kr=(name.match(/[가-힣]+/)||[])[0];
  if(kr) return kr.length>2?kr.slice(1):kr;           // 성 제외한 이름
  const parts=name.replace(/\(.*?\)/g,'').trim().split(/\s+/);
  return (parts[0][0]+(parts[1]?parts[1][0]:'')).toUpperCase();
}
function avatar(x,size){
  const s=size||88;
  if(x.photo) return `<img class="avatar" src="${x.photo}" alt="${x.name}" width="${s}" height="${s}" loading="lazy">`;
  return `<span class="avatar ph" style="width:${s}px;height:${s}px;font-size:${Math.round(s*0.34)}px">${initials(x.name)}</span>`;
}

async function renderMembers(cur,alu,place){
  const m=await J('data/members.json');
  const LV={PI:'Principal Investigator',PhD:'Ph.D. course (Ph.D. Candidate)',MS:'Master course',UG:'Undergraduate student'};
  // 직급별 줄 배치: 1줄 PI·박사과정 / 2줄 석사과정 / 3줄 학부연구생
  const ROW={PI:0,PhD:0,MS:1,UG:2};
  const card=x=>`<div class="card pcard lv-${x.tag}"><span class="pill lvp">${LV[x.tag]||x.tag}</span>
   <div class="phead">${avatar(x,96)}<div class="pmeta"><h3>${x.name}</h3><b>${x.role}</b></div></div>
   <p>${x.topic}</p></div>`;
  if($(cur)){
    const rows=[];
    m.current.forEach(x=>{const r=(x.row!=null)?x.row:(ROW[x.tag]??3);(rows[r]=rows[r]||[]).push(x);});
    $(cur).innerHTML=rows.filter(Boolean).map(r=>`<div class="mrow">${r.map(card).join('')}</div>`).join('');
  }
  if($(alu))$(alu).innerHTML=m.alumni.map(x=>`<div class="card pcard alum">
   <div class="phead">${avatar(x,76)}<div class="pmeta"><h3>${x.name}</h3><b>${x.role}</b></div></div>
   <p>${x.topic}</p>${x.now?`<p class="now">현재 <b>${x.now}</b>${x.nowEn?` <span class="bi">${x.nowEn}</span>`:''}</p>`:''}</div>`).join('');
  if($(place)&&m.placements&&m.placements.length){
    $(place).innerHTML=m.placements.map(c=>`<div class="plc">
      ${c.logo?`<img src="${c.logo}" alt="${c.name}" loading="lazy">`:`<span class="plc-txt">${c.name}</span>`}
      <span class="plc-nm">${c.logo?c.name+(c.nameEn?' · '+c.nameEn:''):(c.nameEn||'')}</span></div>`).join('');
  }
}
async function renderAch(){
  track(renderAch,arguments);
  const a=await J('data/achievements.json');
  const put=(s,arr)=>{const b=$(s);if(b)b.innerHTML='<ol class="pubs">'+arr.map((x,i)=>`<li>${x}</li>`).join('')+'</ol>';};
  put('#reg',T(a,'registered'));put('#filed',T(a,'filed'));put('#proc',T(a,'proceedings'));
  const g=$('#grants'); if(g)g.innerHTML='<ol class="pubs">'+T(a,'awards').map(x=>`<li>${x.replace(/\*\*/g,'')}</li>`).join('')+'</ol>';
}
document.addEventListener('DOMContentLoaded',navActive);
const AGENCY={
 mist :{ko:"과학기술정보통신부",  ab:"과기정통부", abEn:"MSIT",  en:"MSIT · NRF"},
 mfds :{ko:"식품의약품안전처",    ab:"식약처",     abEn:"MFDS",  en:"MFDS · NIFDS"},
 motie:{ko:"산업통상자원부",      ab:"산업부",     abEn:"MOTIE", en:"MOTIE"},
 mss  :{ko:"중소벤처기업부",      ab:"중기부",     abEn:"MSS",   en:"MSS · TIPA"},
 add  :{ko:"국방과학연구소",      ab:"국방과학연구소", abEn:"ADD", en:"ADD"},
 corp :{ko:"기업 수탁",           ab:"기업",       abEn:"Industry", en:"Industry"}};
const AB=a=>LANG==='en'?AGENCY[a].abEn:AGENCY[a].ab;
const ROLE={
 lead:{ko:"연구책임자 (주관)",       en:"Principal Investigator"},
 co  :{ko:"공동연구개발기관 책임",   en:"Co-PI (JNU)"},
 part:{ko:"참여연구원",              en:"Participating researcher"}};

async function renderProjects(sel){
  track(renderProjects,arguments);
  const ps=await J('data/projects.json'); const b=document.querySelector(sel); if(!b)return;
  const prevF=(b.querySelector('#pfilt button.on')||{}).dataset;

  const used=[...new Set(ps.map(p=>p.ag))];
  const legend=`<div class="plegend">
    <div class="pl-row"><span class="pl-h">${L('부처 · Funding agency','Funding agency')}</span>${
      used.map(a=>`<span class="ag-chip ag-${a}">${LANG==='en'?AGENCY[a].en:`${AGENCY[a].ab}<i>${AGENCY[a].en}</i>`}</span>`).join('')}</div>
    <div class="pl-row"><span class="pl-h">${L('역할 · Role','Role')}</span>
      <span class="rl solid">${L('책임 (주관·공동) ','PI / Co-PI')}</span>
      <span class="rl">${L('참여','Participant')}</span></div></div>`;

  const filters=`<div class="pfilters" id="pfilt">
    <button class="on" data-f="all">${L('전체','All')} <span>${ps.length}</span></button>
    <button data-f="role:lead,co">${L('책임과제','PI projects')} <span>${ps.filter(p=>p.role!=='part').length}</span></button>
    ${used.map(a=>`<button data-f="ag:${a}" class="fb-${a}">${AB(a)} <span>${ps.filter(p=>p.ag===a).length}</span></button>`).join('')}
  </div>`;

  const card=p=>`<article class="pcard2 ag-${p.ag}" data-ag="${p.ag}" data-role="${p.role}">
    <div class="pc-bar"></div>
    <div class="pc-body">
      <div class="pc-tags">
        <span class="ag-chip ag-${p.ag}">${AB(p.ag)}</span>
        <span class="rl ${p.role==='part'?'':'solid'} ag-${p.ag}">${p.roleLabel?T(p,'roleLabel'):ROLE[p.role][LANG==='en'?'en':'ko']}</span>
        <span class="kind">${T(p,'kind')}</span>
        <span class="per">${T(p,'period')}</span>
      </div>
      <h3>${T(p,'name')}</h3>
      <p class="pc-ag"><b>${T(p,'agency')}</b> · ${T(p,'program')}</p>
      <p class="pc-goal"><b>${L('연구목표.','Objective.')}</b> ${T(p,'goal')}</p>
      <ul class="pc-list">${T(p,'content').map(c=>`<li>${c}</li>`).join('')}</ul>
    </div></article>`;

  b.innerHTML=legend+filters+`<div id="plist">${ps.map(card).join('')}</div>`;

  const f=document.querySelector('#pfilt');
  f.addEventListener('click',e=>{
    const btn=e.target.closest('button'); if(!btn)return;
    f.querySelectorAll('button').forEach(x=>x.classList.remove('on')); btn.classList.add('on');
    const [k,v]=btn.dataset.f.split(':');
    document.querySelectorAll('#plist .pcard2').forEach(el=>{
      let show=true;
      if(k==='ag')   show = el.dataset.ag===v;
      if(k==='role') show = v.split(',').includes(el.dataset.role);
      el.style.display = show?'':'none';
    });
  });
  if(prevF&&prevF.f&&prevF.f!=='all'){const nb=[...f.querySelectorAll('button')].find(x=>x.dataset.f===prevF.f);if(nb)nb.click();}
}

/* ---------------- Gallery ---------------- */
let GAL=[], GIDX=0, GAL_BOUND=false;
async function renderGallery(sel){
  track(renderGallery,arguments);
  const albums=await J('data/gallery.json'); const b=$(sel); if(!b)return;
  GAL=[]; albums.forEach(a=>a.items.forEach(it=>GAL.push({src:it.src,cap:T(a,'title')})));
  let k=0;
  b.innerHTML=albums.map(a=>{
    const at=T(a,'title');
    const cells=a.items.map(it=>{
      const i=k++;
      return `<button class="gcell" data-i="${i}" aria-label="${at}">
        <img src="${it.thumb}" alt="${at}" loading="lazy"></button>`;}).join('');
    return `<section class="galbum"><h3>${at} <span class="gn">${a.items.length}</span></h3>
      <div class="ggrid">${cells}</div></section>`;}).join('');
  if(GAL_BOUND)return; GAL_BOUND=true;
  b.addEventListener('click',e=>{const c=e.target.closest('.gcell'); if(c) openLB(+c.dataset.i);});
  const lb=$('#lb');
  if(lb){
    lb.querySelector('.lb-x').onclick=()=>{lb.hidden=true;document.body.style.overflow='';};
    lb.querySelector('.lb-p').onclick=e=>{e.stopPropagation();openLB(GIDX-1);};
    lb.querySelector('.lb-n').onclick=e=>{e.stopPropagation();openLB(GIDX+1);};
    lb.addEventListener('click',e=>{if(e.target===lb){lb.hidden=true;document.body.style.overflow='';}});
    document.addEventListener('keydown',e=>{
      if(lb.hidden)return;
      if(e.key==='Escape'){lb.hidden=true;document.body.style.overflow='';}
      if(e.key==='ArrowLeft')openLB(GIDX-1);
      if(e.key==='ArrowRight')openLB(GIDX+1);});
  }
}
function openLB(i){
  if(!GAL.length)return;
  GIDX=(i+GAL.length)%GAL.length;
  const lb=$('#lb'); if(!lb)return;
  $('#lbimg').src=GAL[GIDX].src;
  $('#lbcap').textContent=`${GAL[GIDX].cap}  ·  ${GIDX+1} / ${GAL.length}`;
  lb.hidden=false; document.body.style.overflow='hidden';
}
