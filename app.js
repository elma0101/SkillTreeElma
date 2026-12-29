{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const img=(n,c='s')=>`<img class="${c}" src="${sprite(n)}" alt="">`;
const ICON={fullstack:'castle',devops:'ship',data:'bars',ai:'robot'};
const STATE={mastered:'Mastered',learned:'Learned, not proven yet',doing:'In progress',open:'Ready to start',later:'Better later'};
document.documentElement.style.setProperty('--star',`url(${sprite('star')})`);

/* ---------- content index ---------- */
const K={},ZN={},BR={};                       // skills, zones, branches by id
for(const P of TREES){let last=null;for(const Z of P.zones){Z.path=P;ZN[Z.id]=Z;for(const B of Z.branches){B.zone=Z;B.path=P;BR[B.id]=B;let prev=P.id==='data'?last:null;
  for(const r of B.rows){r.forEach((s,i)=>{K[s.id]=s;s.b=B;s.needs=!prev?[]:(prev.length===r.length?[prev[i]]:prev).map(x=>x.id)});prev=r}last=prev}}}
const base=Object.keys(K);

/* ---------- saved progress: one document per skill or zone, plus 'hero' (worn gear), 'goal' and 'daily' (quests) ---------- */
let S={},ready=false,col=null,mode='wait';const Q={};
const now=()=>Date.now(),st=id=>S[id]||{};
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
function say(t){$('save').textContent=t}
async function flush(id){
  const q=Q[id];if(q.busy)return;q.busy=true;
  while(q.dirty){q.dirty=false;const v=S[id];
    try{await(v?col.doc(id).set(v):col.doc(id).delete());q.tries=0}
    catch(e){if((q.tries=(q.tries||0)+1)<3){q.dirty=true;await new Promise(r=>setTimeout(r,900*q.tries))}
      else{say('Not saved');toast(e?.code==='quota_exceeded'?'Storage is full, so this change was not saved.':'This change was not saved. Check your connection and try again.');q.busy=false;q.failed=true;return}}}
  delete Q[id];if(!Object.keys(Q).length)say('Progress saved');
}
function store(id){
  if(mode==='db'){(Q[id]||={}).dirty=true;say('Saving…');flush(id)}
  else say(LS.set('skilltrees',S)?'Saved in this browser only':'Not saved: storage is off');
}
function put(id,v){
  if(!ready)return;const b=before(),had=S.daily;if(id!=='daily')pinQuests();
  if(v)S[id]=v;else delete S[id];
  index();logQuests();store(id);if(id!=='daily'&&S.daily!==had)store('daily');
  dress();live=true;try{paint()}finally{live=false}earned(b);
}
let live=false;                              // true while showing a change the person just made
function local(){if(mode!=='wait')return;mode='local';S=LS.get('skilltrees')||{};ready=true;say('Saved in this browser only');index();dress();render()}
async function connect(){
  if(!window.claude?.use)return local();
  const slow=setTimeout(()=>say('Can’t reach your saved progress yet'),10000);
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]),uid=await user?.id();
    if(!db||!uid){clearTimeout(slow);return local()}
    mode='db';col=db.collection('data/users/'+uid);
    col.onSnapshot(sn=>{
      const n={};for(const d of sn.docs)n[d.id]=d.data();
      for(const id in Q)if(S[id])n[id]=S[id];else delete n[id];
      const first=!ready;S=n;
      if(!sn.metadata.fromCache){clearTimeout(slow);ready=true;if(!Object.keys(Q).length)say('Progress saved')}
      const before=customKey;index();dress();first||before!==customKey?render():paint();
    },e=>{clearTimeout(slow);ready=false;say('Saved progress is unavailable. Reload to try again');paint()});
  }catch{clearTimeout(slow);local()}
}

/* ---------- custom skills live in the same collection ---------- */
let customKey='';
function index(){
  for(const id in K)if(K[id].custom)delete K[id];
  for(const b in BR)BR[b].rows=BR[b].rows.filter(r=>!r[0].custom);
  const mine=Object.entries(S).filter(([,v])=>v.custom&&BR[v.branch]).sort((a,b)=>a[1].at-b[1].at);
  for(const[id,v]of mine){const B=BR[v.branch],prev=B.rows.at(-1),s={id,custom:true,name:v.name,icon:'gem',details:[],proof:'Build or explain something that proves you own this skill.',b:B,needs:prev.map(x=>x.id)};K[id]=s;B.rows.push([s])}
  customKey=mine.map(m=>m[0]).join();
}
const items=s=>[...s.details,...(st(s.id).extra||[]).map(e=>[e.id,e.text,true])];
function info(s){
  const v=st(s.id),it=items(s),n=it.filter(d=>v.done?.[d[0]]).length,all=it.length+1,got=n+(v.proof?1:0),full=n===it.length;
  const k=v.proof&&full?'mastered':full&&it.length?'learned':got?'doing':s.needs.every(x=>K[x]&&solid(K[x]))?'open':'later';
  return{k,n,of:it.length,got,all,pct:Math.round(got/all*100)};
}
function solid(s){const v=st(s.id),it=items(s);return !!v.proof||(it.length>0&&it.every(d=>v.done?.[d[0]]))}
const skills=x=>x.zones?x.zones.flatMap(skills):x.branches?x.branches.flatMap(skills):x.rows.flat();
function total(x){let g=0,a=0,m=0;const l=skills(x);for(const s of l){const i=info(s);g+=i.got;a+=i.all;m+=i.k==='mastered'}
  for(const z of x.zones||(x.branches?[x]:[])){a++;g+=st(z.id).boss?1:0}return{g,a,m,n:l.length,pct:a?Math.floor(g/a*100):0}}

/* ---------- XP: always worked out from saved progress and its dates, never stored on its own ---------- */
const XP={detail:10,own:5,proof:50,boss:200};
const RANKS=[[1,'Novice'],[5,'Apprentice'],[10,'Builder'],[15,'Crafter'],[20,'Engineer'],[25,'Specialist'],[30,'Architect'],[40,'Master'],[50,'Legend']];
const LAND={fullstack:['hot-air balloon','clock tower','castle','fireworks'],devops:['lighthouse','second ship','cargo plane','fireworks'],data:['windmill','hot-air balloon','rainbow','fireworks'],ai:['robot friend','ringed planet','crystal tower','fireworks']};
const need=n=>Math.round(43*(n-1)**1.6/10)*10,levelOf=x=>{let n=1;while(x>=need(n+1))n++;return n},rankOf=n=>RANKS.filter(r=>r[0]<=n).at(-1)[1];
/* every gain as [xp, time]; a time of 1 means "knew it before", which counts for the level but not for a day */
function gains(){
  const out=[];
  for(const id in S){const v=S[id];if(ZN[id]){if(v.boss)out.push([XP.boss,v.boss]);continue}
    const s=K[id];if(!s)continue;for(const d of items(s))if(v.done?.[d[0]])out.push([d[2]?XP.own:XP.detail,v.done[d[0]]]);if(v.proof)out.push([XP.proof,v.proof])}
  for(const d of Object.values(S.daily?.log||{})){const l=Object.values(d);for(const t of l)out.push([QXP,t,'quest']);if(l.length>2)out.push([QBONUS,Math.max(...l),'quest'])}
  return out;
}
const xp=()=>gains().reduce((a,g)=>a+g[0],0);
const share=P=>{const t=total(P);return t.g/t.a},marks=P=>Math.floor(share(P)*4+1e-9);
const midnight=(back=0)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-back);return+d};
let G=null,tapped=[innerWidth/2,innerHeight/2];
addEventListener('click',e=>{const r=e.target.getBoundingClientRect?.();if(r?.width)tapped=[Math.min(r.left+r.width/2,r.left+90),r.top]},true);
const before=()=>({xp:xp(),marks:TREES.map(marks),own:OWN,week:week().done,quests:qCount()});
function earned(b){G||=b;clearTimeout(G.t);G.t=setTimeout(()=>{                        // several saves from one click count as one gain
  const g=G,x=xp();G=null;const qn=qCount();if(qn>g.quests){const all=qn===3;banner(all?'All quests done':'Quest complete',all?`${QXP*(qn-g.quests)+QBONUS} bonus XP. See you tomorrow`:`${QXP*(qn-g.quests)} bonus XP, ${3-qn} to go today`,sprite('star'),all?'day':'quest')}
  newGear(g.own);if(x<=g.xp)return;
  floatXP(`+${x-g.xp} XP`);an($('hud'),[{transform:'none'},{transform:'scale(1.08)',filter:'brightness(1.6)'},{transform:'none'}],{duration:360,easing:'steps(5)'});
  const l=levelOf(x),was=levelOf(g.xp);
  if(l>was){cheer(3,15);banner('Level '+l,rankOf(l)!==rankOf(was)?`New rank: ${rankOf(l)}`:`${need(l+1)-x} XP to level ${l+1}`)}
  if(!g.week&&week().done)banner('Weekly goal reached',`${goalNow()} XP this week. Well earned`);
  TREES.forEach((P,i)=>{const m=marks(P);if(m>g.marks[i])banner('Your world grew',`${P.name}: ${LAND[P.id].slice(g.marks[i],m).join(', ')}`)});
},50)}
function floatXP(t){const e=document.createElement('b');e.className='xpf px';e.textContent=t;e.style.left=Math.max(50,Math.min(innerWidth-60,tapped[0]))+'px';e.style.top=Math.max(60,tapped[1])+'px';document.body.append(e);
  const a=an(e,[{transform:'translate(-50%,0) scale(.6)',opacity:0},{transform:'translate(-50%,-22px) scale(1.25)',opacity:1,offset:.25},{transform:'translate(-50%,-30px)',opacity:1,offset:.7},{transform:'translate(-50%,-64px)',opacity:0}],{duration:950,easing:'steps(14)'});
  if(a)a.onfinish=()=>e.remove();else setTimeout(()=>e.remove(),1200)}
const BQ=[];let bannerOn=false;
function banner(title,sub,pic,tune){BQ.push([title,sub,pic,tune]);if(!bannerOn)nextBanner()}
function nextBanner(){
  if(loot){bannerOn=false;$('banner').hidden=true;return}   // waits for the chest scene to end
  const n=BQ.shift(),b=$('banner');bannerOn=!!n;b.hidden=!n;if(!n)return;
  snd(n[3]||(n[0].startsWith('Level ')?'level':'gain'));b.querySelector('strong').textContent=n[0];b.querySelector('p').textContent=n[1];const h=b.querySelector('img');h.src=n[2]||heroUrl('heroUp',WEAR);
  an(b,[{transform:'translate(-50%,0) scale(2.4)',opacity:0},{transform:'translate(-50%,0) scale(.92)',opacity:1,offset:.6},{transform:'translate(-50%,0) scale(1)'}],{duration:340,easing:'steps(7)'});
  an(h,[{transform:'none'},{transform:'translateY(-34px)'},{transform:'none'}],{duration:460,iterations:4,easing:'steps(7)'});
  setTimeout(()=>{bits(b,26,150,['#ffd23f','#fff','#ff86c0','#6fe39a','#5fe3f0'],12)},260);setTimeout(nextBanner,2700);
}
function hud(){const x=xp(),l=levelOf(x),a=need(l),b=need(l+1),h=$('hud');h.querySelector('.lv').textContent=l;h.querySelector('b').textContent=rankOf(l);h.querySelector('small').textContent=`${x-a} / ${b-a}`;h.querySelectorAll('.bar i').forEach(i=>i.style.width=(x-a)/(b-a)*100+'%');h.setAttribute('aria-label',`Level ${l}, ${rankOf(l)}, ${b-x} XP to the next level. Open your hero card`)}
function meHtml(){
  const g=gains(),x=g.reduce((a,b)=>a+b[0],0),l=levelOf(x),a=need(l),b=need(l+1),days=[6,5,4,3,2,1,0].map(d=>{const s=midnight(d),e=midnight(d-1);return[new Date(s).toLocaleDateString('en',{weekday:'short'}),g.reduce((n,v)=>n+(v[1]>=s&&v[1]<e?v[0]:0),0)]}),top=Math.max(50,...days.map(d=>d[1])),nr=RANKS.find(r=>r[0]>l);
  return`<button id="close" aria-label="Close">x</button><p class="crumb">Your hero</p><div class="seg box" role="group" aria-label="Hero card"><button data-tab="progress" aria-pressed="${meTab==='progress'}">Progress</button><button data-tab="gear" aria-pressed="${meTab==='gear'}">Gear</button></div>${meTab==='gear'?gearHtml():`<div class="ph" style="margin-top:14px"><div class="tile box" style="background:var(--acc)"><img class="s" src="${heroUrl('hero',WEAR)}" alt=""></div><div><h2>Level ${l}, ${rankOf(l)}</h2><p class="st">${x} XP in total, ${days[6][1]} today</p></div></div>
  <div class="bar" style="margin-top:14px"><i style="width:${(x-a)/(b-a)*100}%"></i></div><p class="links" style="margin-top:8px">${b-x} XP to level ${l+1}.${nr?` ${nr[1]} rank at level ${nr[0]}.`:''}</p>
  ${goalHtml()}
  <h3>Last seven days</h3><div class="week">${days.map(d=>`<div><span>${d[1]||''}</span><i style="height:${Math.max(4,d[1]/top*80)}px"></i><small>${d[0]}</small></div>`).join('')}</div>
  <p class="links">${qTotal()} daily quests finished.${QGIFTS.find(n=>n>qTotal())?` Next gift at ${QGIFTS.find(n=>n>qTotal())}.`:''}</p>
  <h3>Your worlds</h3><ul>${TREES.map(P=>{const m=marks(P);return`<li class="world">${img(ICON[P.id])}<span><b>${P.name}</b><small>${m>3?'Complete, with fireworks':`${LAND[P.id][m][0].toUpperCase()+LAND[P.id][m].slice(1)} at ${(m+1)*25}%`}</small></span><b>${Math.floor(share(P)*100)}%</b></li>`}).join('')}</ul>
  <h3>How you earn XP</h3><ul class="earn"><li>Tick a detail <b>${XP.detail}</b></li><li>Tick a detail you added <b>${XP.own}</b></li><li>Prove a skill <b>${XP.proof}</b></li><li>Finish a daily quest <b>${QXP}</b></li><li>Finish all three in a day <b>${QBONUS} more</b></li><li>Finish a zone quest <b>${XP.boss}</b></li></ul><p class="links">Skills you mark as already known raise your level, but don’t count as XP earned today.</p>
  <h3>Move or back up progress</h3><p>Copy your progress here and load it in another browser or on another site.</p><div class="acts"><button class="btn box" id="bcopy">Copy my progress</button></div><textarea id="blob" aria-label="Progress to load" placeholder="Paste a copy here to load it"></textarea><div class="acts"><button class="btn box" id="bload">Load this progress</button></div>`}`;
}

/* ---------- rewards: all worked out from progress, except what is worn, opened chests and the weekly goal ---------- */
const WEEKS=[1,3,6,10,15],SLOT={h:'Hats',c:'Capes',t:'Tools'},PACE=[[100,'Light','about 1 skill'],[250,'Steady','about 2 skills'],[500,'Roadmap','your data plan’s pace'],[900,'Intense','about 8 skills']];
const monday=(t=Date.now())=>{const d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return+d},weekAfter=t=>{const d=new Date(t);d.setDate(d.getDate()+7);return+d};
/* The lowest target in force during a week counts, so raising the goal never takes a reached week away. */
function targetFor(w){const h=st('goal').hist||[],end=weekAfter(w),i=h.filter(x=>x[0]<=w).at(-1),l=[...(i?[i]:[]),...h.filter(x=>x[0]>w&&x[0]<end)];return l.length?Math.min(...l.map(x=>x[1])):0}
const goalNow=()=>st('goal').hist?.at(-1)?.[1]||0;
function week(){
  const by={};for(const[x,t]of gains())if(t>1){const w=monday(t);by[w]=(by[w]||0)+x}
  const w=monday(),met=Object.keys(by).filter(k=>{const g=targetFor(+k);return g&&by[k]>=g}).length,g=targetFor(w);
  return{xp:by[w]||0,met,goal:goalNow(),done:!!g&&(by[w]||0)>=g};
}
function owned(){
  const o=new Set();
  for(const b in BR){const l=BR[b].rows.flat().filter(s=>!s.custom);if(l.every(s=>info(s).k==='mastered'))o.add(b)}
  for(const z in ZN)if(st(z).boss&&st(z).chest)o.add(z);
  const m=week().met,q=qTotal();for(const n of WEEKS)if(m>=n)o.add('week-'+n);for(const n of QGIFTS)if(q>=n)o.add('quest-'+n);
  return o;
}
let OWN=new Set(),WEAR={};
function dress(){OWN=owned();const v=st('hero');WEAR={};for(const s in SLOT)if(v[s]&&OWN.has(v[s])&&GEAR[v[s]])WEAR[s]=v[s];dirty=true}
const whence=id=>id.startsWith('quest-')?`Finish ${id.slice(6)} daily quests`:BR[id]?`Master every skill in ${BR[id].name}, ${BR[id].path.name}`:ZN[id]?`Hidden in the chest of ${ZN[id].name}, ${ZN[id].path.name}`:`Reach your weekly goal ${id.slice(5)==='1'?'once':id.slice(5)+' times'}`;
function wear(id){snd('equip');const s=GEAR[id][1],v=st('hero');put('hero',{...v,[s]:v[s]===id&&WEAR[s]?'':id})}
let meTab='progress',peek=null;
function goalHtml(){const w=week();return`<h3>Weekly goal</h3>${w.goal?`<p>${w.xp} of ${w.goal} XP this week${w.done?', goal reached':''}</p><div class="bar" style="margin:6px 0 8px"><i style="width:${Math.min(100,w.xp/w.goal*100)}%"></i></div>`:'<p>Pick a pace. You can change it whenever you like.</p>'}
  <div class="pace">${PACE.map(p=>`<button class="box" data-goal="${p[0]}" aria-pressed="${w.goal===p[0]}"><b>${p[1]}</b><span>${p[0]} XP</span><small>${p[2]}</small></button>`).join('')}</div>
  <p class="links">${w.met===1?'1 week':w.met+' weeks'} reached so far. Weeks add up, and a missed one takes nothing away.${WEEKS.find(n=>n>w.met)?` Next gift at ${WEEKS.find(n=>n>w.met)}.`:''}</p>`}
function gearHtml(){
  return`<div class="fit"><img class="s" src="${heroUrl('hero',WEAR)}" alt="Your hero"><p id="peek">${peek?`<b>${OWN.has(peek)||BR[peek]||!ZN[peek]?esc(GEAR[peek][0]):'A surprise'}</b>${OWN.has(peek)?'<br>Yours':'<br>'+esc(whence(peek))}`:`<b>${OWN.size} of ${Object.keys(GEAR).length} found</b><br>Tap an item to wear it, or a shadow to see how to earn it.`}</p></div>
  ${Object.entries(SLOT).map(([s,n])=>{const l=Object.keys(GEAR).filter(i=>GEAR[i][1]===s).sort((a,b)=>OWN.has(b)-OWN.has(a));return`<h3>${n}</h3><div class="rack">${l.map(i=>{const got=OWN.has(i),hid=!got&&ZN[i];return`<button class="${got?'got':hid?'hid':''}" data-item="${i}" aria-pressed="${WEAR[s]===i}" aria-label="${got?esc(GEAR[i][0]):'Locked. '+esc(whence(i))}"><img class="s" src="${hid?sprite('chest'):gearIcon(i)}" alt=""></button>`}).join('')}</div>`}).join('')}`;
}
function paintGoal(){const w=week(),g=$('goal');paintQuests();g.querySelector('b').textContent=w.goal?w.done?'Weekly goal reached':'This week':'Set a weekly goal';g.querySelector('small').textContent=w.goal?`${w.xp} of ${w.goal} XP`:'Choose a pace and earn gear for keeping it';g.querySelector('.bar').hidden=!w.goal;g.querySelector('i').style.width=Math.min(100,w.goal?w.xp/w.goal*100:0)+'%';g.classList.toggle('won',w.done)}
/* new gear from branches and weeks; chests have their own opening scene */
function newGear(had){
  const now=[...OWN].filter(i=>!had.has(i)&&!ZN[i]);if(!now.length)return;const v={...st('hero')};let on=false;
  for(const i of now){const s=GEAR[i][1],free=!WEAR[s]&&(v[s]===st('hero')[s]);if(free){v[s]=i;on=true}banner(GEAR[i][0],free?'New gear, and you’re wearing it':'New gear, waiting in your gear bag',gearIcon(i))}
  if(on)put('hero',v);
}
/* ---------- chest opening ---------- */
let loot=null,back=null;
function openChest(z){
  if(!st(z).boss)return;loot=z;$('toast').hidden=true;$('banner').hidden=true;back=document.activeElement;snd('shake');const o=$('loot'),im=o.querySelector('.chest'),pr=o.querySelector('.prize');
  o.hidden=false;o.classList.remove('done');im.src=sprite('chest');pr.src=gearIcon(z);$('lname').textContent=GEAR[z][0];o.querySelector('.box').focus();
  an(im,[{transform:'none'},{transform:'rotate(-7deg)'},{transform:'rotate(7deg) translateY(-6px)'},{transform:'rotate(-9deg)'},{transform:'rotate(9deg) translateY(-12px)'},{transform:'none'}],{duration:900,easing:'steps(12)'});
  setTimeout(()=>{if(loot!==z)return;snd('open');put(z,{...st(z),chest:now()});im.src=sprite('chestOpen');o.classList.add('done');bits(im,30,170,['#ffd23f','#fff','#ff86c0','#6fe39a','#5fe3f0'],12);
    an(pr,[{transform:'translateY(110px) scale(.2)',opacity:0},{transform:'translateY(-14px) scale(1.15)',opacity:1,offset:.7},{transform:'none'}],{duration:620,easing:'steps(10)'});$('lwear').focus();cheer(3,15)},still()?50:950);
}
function closeChest(){loot=null;$('loot').hidden=true;back?.isConnected&&back.focus();if(BQ.length&&!bannerOn)setTimeout(()=>bannerOn||nextBanner(),500)}

/* ---------- daily quests ----------
   Before the first change of a day the three quests are only worked out, always the same way from the date and progress.
   That first change saves them in the 'daily' document, so they stay put for the rest of the day. */
const QXP=20,QBONUS=40,QGIFTS=[5,15,40,80];
const dayKey=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const dayNo=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const qKey=q=>[q.t,q.id||'',q.n||''].join(':');
const lastTouch=s=>{const v=st(s.id);return Math.max(0,v.proof||0,...Object.values(v.done||{}))};
const nextIn=P=>{const l=skills(P).map(s=>[s,info(s)]).filter(x=>x[1].n<x[1].of);return[...l.filter(x=>x[1].k==='doing'),...l.filter(x=>x[1].k==='open')].map(x=>x[0])};
const tickQ=(s,n)=>({t:'tick',id:s.id,n:Math.min(n,info(s).of-info(s).n)});
function pool(slot){
  const all=TREES.flatMap(skills),byPath=TREES.map((P,i)=>[P,Math.max(0,...skills(P).map(lastTouch)),i]).sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(x=>x[0]);let l;
  if(slot===0)l=[...all.filter(s=>st(s.id).pin&&info(s).n<info(s).of),...byPath.flatMap(P=>nextIn(P).slice(0,2))].map(s=>tickQ(s,3));
  if(slot===1)l=[{t:'any',n:5},...all.filter(s=>info(s).k==='learned').sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,4).map(s=>({t:'prove',id:s.id})),{t:'any',n:8}];
  if(slot===2){const seen=all.filter(s=>info(s).n&&!K[s.id].custom).sort((a,b)=>lastTouch(b)-lastTouch(a)).slice(0,3).map(s=>({t:'note',id:s.id})),other=byPath.slice(1).flatMap(P=>nextIn(P).slice(0,1)).map(s=>tickQ(s,2));l=[];
    for(let i=0;i<4;i++)l.push(seen[i],other[i],[{t:'xp',n:80},{t:'xp',n:150}][i])}
  const used=new Set();return l.filter(q=>q&&!used.has(qKey(q))&&used.add(qKey(q)));
}
function makeQuests(){
  const n=dayNo(),out=[];
  for(const slot of[0,1,2]){const l=pool(slot);let i=slot===1?(n%2&&l[1]?.t==='prove'?1:0):slot===2?n%Math.min(3,l.length):0;
    for(let k=0;k<l.length&&out.some(q=>qKey(q)===qKey(l[i])||q.id&&q.id===l[i].id);k++)i=(i+1)%l.length;out.push(l[i]||{t:'xp',n:80})}
  return out;
}
const quests=()=>st('daily').day===dayKey()?st('daily').q:makeQuests();
function qState(q){
  const m=midnight(),v=st(q.id),today=s=>items(s).filter(d=>st(s.id).done?.[d[0]]>=m).length;let cur=0,of=q.n||1;
  if(q.t==='tick')cur=K[q.id]?today(K[q.id]):0;
  if(q.t==='any')cur=Object.keys(S).reduce((n,id)=>n+(K[id]?today(K[id]):0),0);
  if(q.t==='prove')cur=v.proof>=m?1:0;
  if(q.t==='note')cur=v.noteAt>=m&&(v.note||'').trim().length>=40?1:0;
  if(q.t==='xp')cur=gains().reduce((n,g)=>n+(g[1]>=m&&!g[2]?g[0]:0),0);
  return{cur:Math.min(cur,of),of,done:cur>=of};
}
function qText(q){const n=K[q.id]?.name||'a removed skill',d=q.n===1?'1 detail':q.n+' details';return{tick:`Learn ${d} in ${n}`,any:`Learn ${d} on any path`,prove:`Prove ${n}`,note:`Explain ${n} in your own words, in its notes`,xp:`Earn ${q.n} XP today`}[q.t]}
const qCount=()=>Object.keys(st('daily').log?.[dayKey()]||{}).length,qTotal=()=>Object.values(st('daily').log||{}).reduce((n,d)=>n+Object.keys(d).length,0);
function pinQuests(){if(st('daily').day!==dayKey())S.daily={...st('daily'),day:dayKey(),q:makeQuests()}}
function logQuests(){                                     // keeps today's finished quests in step with progress, undo included
  const d=st('daily');if(d.day!==dayKey())return;const old=d.log?.[d.day]||{},cur={};d.q.forEach((q,i)=>{if(qState(q).done)cur[i]=old[i]||now()});
  if(Object.keys(cur).join()!==Object.keys(old).join())S.daily={...d,log:{...d.log,[d.day]:cur}};
}
function swapQuest(i){const q=[...quests()],l=pool(i),at=l.findIndex(x=>qKey(x)===qKey(q[i]));for(let k=1;k<=l.length;k++){const c=l[(at+k)%l.length];if(!q.some(x=>qKey(x)===qKey(c)||x.id&&x.id===c.id)){q[i]=c;pinQuests();put('daily',{...st('daily'),q});return}}toast('No other quest fits today. Tick a few details first.')}
function paintQuests(){
  const q=quests(),s=q.map(qState),n=s.filter(x=>x.done).length,b=$('quests'),key=dayKey()+ready+q.map((x,i)=>qText(x)+s[i].cur).join();if(b.dataset.key===key)return;b.dataset.key=key;
  const f=b.contains(document.activeElement)&&document.activeElement.dataset;
  b.innerHTML=`<div class="qh"><h2>Today’s quests</h2><p>${n===3?`All done, ${3*QXP+QBONUS} XP earned. New ones tomorrow`:`${QXP} XP each, ${QBONUS} more for all three`}</p></div><ul>${q.map((x,i)=>`<li class="box ${s[i].done?'did':''}"><button data-quest="${i}">${img(s[i].done?'star':x.t==='prove'?'trophy':x.t==='note'?'scroll':x.t==='xp'?'coin':x.t==='any'?'map':K[x.id]?.icon||'flag')}<span><b>${esc(qText(x))}</b><small>${s[i].done?'Done':s[i].of>1?`${s[i].cur} of ${s[i].of}`:'Not done yet'}</small></span></button><span class="bar"><i style="width:${s[i].cur/s[i].of*100}%"></i></span>${s[i].done?'':`<button class="swap" data-swap="${i}" aria-label="Swap this quest: ${esc(qText(x))}">Swap</button>`}</li>`).join('')}</ul>`;
  if(f)(f.swap&&b.querySelector(`[data-swap="${f.swap}"]`)||f.quest&&b.querySelector(`[data-quest="${f.quest}"]`)||b.querySelector('button'))?.focus({preventScroll:true});
}

/* ---------- sound: short square-wave notes made on the spot, no files ---------- */
const VOL=[0,.35,1],VNAME=['off','quiet','on'];let vol=LS.get('skillsound')??2,AC=null,out=null,busy=0,combo=0,comboAt=0;
const hz=n=>523.25*2**(n/12);                             // semitones above C5
const TUNE={                                              // [semitone, start, length, wave, loudness]
  tap:[[7,0,.035,'triangle',.5]],off:[[0,0,.06,'square',.35],[-5,.06,.09,'square',.3]],equip:[[0,0,.05,'square',.45],[12,.06,.1,'square',.45]],
  travel:[[-12,0,.07,'triangle',.9],[-5,.07,.07,'triangle',.9],[0,.14,.07,'triangle',.9],[7,.21,.14,'triangle',.9]],
  learned:[[0,0,.08],[4,.08,.08],[7,.16,.08],[12,.24,.2]],
  master:[[0,0,.09],[0,.1,.05],[0,.16,.05],[5,.22,.12],[9,.34,.1],[12,.44,.34],[5,.44,.34,'triangle',.9]],
  level:[[0,0,.08],[4,.08,.08],[7,.16,.08],[12,.24,.08],[4,.34,.08],[7,.42,.08],[12,.5,.08],[16,.58,.4],[7,.58,.4,'triangle',.9],[0,.58,.4,'triangle',.9]],
  gain:[[7,0,.07],[12,.07,.07],[16,.14,.07],[19,.21,.22]],quest:[[12,0,.06],[7,.07,.06],[12,.14,.06],[19,.21,.24]],
  day:[[0,0,.1],[7,.1,.1],[5,.2,.1],[12,.3,.1],[9,.4,.1],[14,.5,.1],[12,.6,.12],[19,.72,.45],[12,.72,.45,'triangle',.9]],
  shake:[0,.12,.25,.37,.5,.62,.75].map((t,i)=>[i%2?-20:-17,t,.05,'sawtooth',.6]),open:[[-5,0,.06],[0,.06,.06],[4,.12,.06],[7,.18,.06],[12,.24,.06],[16,.3,.06],[19,.36,.06],[24,.42,.4],[28,.54,.3,'triangle',.7]]};
const LONG=['master','level','gain','quest','day','learned'];
function snd(name){
  if(!VOL[vol]||!(window.AudioContext||window.webkitAudioContext))return;
  try{
    if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();out=AC.createGain();const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;out.connect(lp).connect(AC.destination)}
    if(AC.state==='suspended')AC.resume();out.gain.value=.085*VOL[vol];
    let t=AC.currentTime+.01,n=TUNE[name];
    if(name==='tick'){const w=Date.now();combo=w-comboAt<2500?Math.min(combo+1,7):0;comboAt=w;const s=[0,2,4,7,9,12,14,16][combo];n=[[s,0,.045],[s+7,.05,.09]]}   // quick ticks climb a scale
    if(LONG.includes(name)){t=Math.min(Math.max(t,busy),t+1.4);busy=t+Math.max(...n.map(x=>x[1]+x[2]))}                                      // fanfares take turns
    for(const[s,at,len,wave='square',g=.6]of n){const o=AC.createOscillator(),e=AC.createGain();o.type=wave;o.frequency.value=hz(s);e.gain.setValueAtTime(g,t+at);e.gain.setValueAtTime(g,t+at+len*.6);e.gain.linearRampToValueAtTime(.0001,t+at+len);o.connect(e).connect(out);o.start(t+at);o.stop(t+at+len+.02)}
  }catch{}
}
function paintSound(){$('snd').textContent='Sound '+VNAME[vol]}

/* ---------- proof gallery ---------- */
const safeUrl=u=>{try{const x=new URL(u);return x.protocol==='https:'?x.href:''}catch{return''}};
const day=t=>new Date(t).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'});
function proofs(){
  return[...TREES.flatMap(skills).filter(s=>st(s.id).proof).map(s=>({id:s.id,name:s.name,what:s.proof,P:s.b.path,at:st(s.id).proof,icon:s.icon})),
    ...Object.values(ZN).filter(z=>st(z.id).boss).map(z=>({id:z.id,zone:true,name:'Zone quest: '+z.name,what:z.boss,P:z.path,at:st(z.id).boss,icon:'trophy'}))].sort((a,b)=>b.at-a.at);
}
let only='';
function galleryHtml(){
  const all=proofs(),l=all.filter(p=>!only||p.P.id===only),n=all.filter(p=>safeUrl(st(p.id).url)).length;
  if(!all.length)return`<section class="empty box">${img('trophy')}<h2>Your proof gallery is empty</h2><p>Finish a skill’s “Prove it” task and click “I did it”. It lands here, and you can add a link to your repository, demo or article.</p><button class="btn main box" data-skill="${(todo()[0]||skills(path)[0]).id}">Go to your next skill</button></section>`;
  return`<div class="qh"><h2>Proof gallery</h2><p>${all.length} proven, ${n} with a link</p></div>
  <div class="filters"><button data-only="" aria-pressed="${!only}">All</button>${TREES.map(P=>`<button data-only="${P.id}" aria-pressed="${only===P.id}">${P.name} ${all.filter(p=>p.P===P).length}</button>`).join('')}</div>
  <ul class="gal">${l.map(p=>{const v=st(p.id),u=safeUrl(v.url);return`<li class="box g-${p.P.id}"><div class="frame">${img(p.icon)}</div><div class="gt"><h3>${esc(p.name)}</h3><small>${esc(p.P.name)}, ${day(p.at)}</small><p>${esc(v.about||p.what)}</p>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(new URL(u).hostname.replace('www.',''))}</a>`:''}<button class="txt" data-proof="${p.id}">${u?'Edit':'Add a link'}</button></div></li>`}).join('')||'<li class="none">Nothing proven on this path yet.</li>'}</ul>
  ${n?'<button class="btn main box" id="md">Copy linked proofs as Markdown</button><p class="links">Ready to paste in a GitHub README or a portfolio page.</p>':''}`;
}
function paintGallery(){if(view!=='proofs'||$('q').value.trim())return;const k=only+path.id+JSON.stringify(proofs().map(p=>[p.id,p.at,st(p.id).url,st(p.id).about]));const v=$('view');if(v.dataset.key!==k){v.dataset.key=k;v.innerHTML=galleryHtml()}}
const markdown=()=>TREES.map(P=>[P,proofs().filter(p=>p.P===P&&safeUrl(st(p.id).url))]).filter(x=>x[1].length).map(([P,l])=>`## ${P.name}\n\n`+l.map(p=>`- [${p.name.replace(/[[\]]/g,'')}](${safeUrl(st(p.id).url)}): ${(st(p.id).about||p.what).replace(/\s+/g,' ')}`).join('\n')).join('\n\n')+'\n';
const proofForm=id=>`<form class="pf" data-pf="${id}"><label for="purl">Link to your work</label><input id="purl" type="text" inputmode="url" maxlength="500" placeholder="https://github.com/…" value="${esc(st(id).url)}" autocomplete="off"><label for="pabout">What you built or showed</label><input id="pabout" maxlength="200" value="${esc(st(id).about)}" autocomplete="off"><p class="err" role="alert" hidden></p><button class="btn">Save to gallery</button></form>`;
async function copy(text,ok){try{await navigator.clipboard.writeText(text);toast(ok)}catch{const b=$('blob');if(b){b.value=text;b.select();toast('Copying was blocked. The text is selected, so copy it yourself.')}else toast('Copying was blocked by the browser.')}}

/* ---------- moving progress between places ---------- */
const known=(id,v)=>K[id]||ZN[id]||['hero','goal','daily'].includes(id)||v.custom&&BR[v.branch];
async function loadProgress(text){
  let d;try{d=JSON.parse(text)}catch{}const src=d?.app==='skilltrees'&&d.data&&typeof d.data==='object'?d.data:null;
  if(!src)return toast('That isn’t a copy of your progress. Use “Copy my progress” in the other place, then paste it here.');
  const add={};for(const[id,v]of Object.entries(src))if(/^[\w.-]{1,200}$/.test(id)&&v&&typeof v==='object'&&!Array.isArray(v)&&(!v.extra||Array.isArray(v.extra))&&known(id,v))add[id]=v;
  const ids=Object.keys(add),old=Object.fromEntries(ids.map(i=>[i,S[i]]));if(!ids.length)return toast('That copy has no progress in it yet.');
  const apply=async m=>{for(const i in m){if(m[i])S[i]=m[i];else delete S[i];if(mode==='db')(Q[i]||={}).dirty=true}index();dress();render();
    if(mode==='db'){say('Saving…');for(const i in m)if(Q[i])await flush(i)}else say(LS.set('skilltrees',S)?'Saved in this browser only':'Not saved: storage is off')};
  toast(`Progress loaded: ${ids.length} saved items`,()=>apply(old));await apply(add);
}
addEventListener('storage',e=>{if(e.key==='skilltrees'&&mode==='local'){S=LS.get('skilltrees')||{};index();dress();render()}});   // another tab changed it

/* ---------- views ---------- */
let path=TREES[0],sel=null,adding=null,view=['list','proofs'].includes(LS.get('skillview'))?LS.get('skillview'):'map';
const count=i=>i.k==='mastered'?'Mastered':i.of?`${i.n} of ${i.of}`:'Add details';
function node(s){return`<button class="node" data-skill="${s.id}"><div class="tile box">${img(s.icon)}<div class="bar"><i></i></div></div><span>${esc(s.name)}</span><small></small></button>`}
function zoneHtml(Z,body){return`<section class="zone box ${path.id==='data'?'lane':''}" id="${Z.id.replace('.','-')}" data-zone="${Z.id}"><svg aria-hidden="true"></svg><h2 class="ribbon">${Z.name}</h2><div class="info"><p>${esc(Z.blurb)}</p><b></b></div>${body}
 <div class="boss box">${img('trophy')}<p><strong class="px">Zone quest</strong>${esc(Z.boss)}</p><button class="btn main box" data-boss="${Z.id}"></button></div></section>`}
const mapView=()=>path.zones.map(Z=>zoneHtml(Z,`<div class="branches">${Z.branches.map(B=>`<div class="branch" data-branch="${B.id}"><h3 class="sign box"><span>${esc(B.name)}</span><button class="rw" data-gear="${B.id}"><img class="s" src="${gearIcon(B.id)}" alt=""></button></h3><div class="rows">${B.rows.map(r=>`<div class="row">${r.map(node).join('')}</div>`).join('')}<div class="row"><button class="node add" data-add="${B.id}" aria-label="Add a skill to ${esc(B.name)}"><div class="tile box">${img('plus')}</div><span>Add a skill</span></button></div></div></div>`).join('')}</div>`)).join('');
const check=(s,d)=>`<li class="${d[2]?'x':''}"><label class="ck"><input type="checkbox" data-of="${s.id}" data-d="${d[0]}"><span>${esc(d[1])}</span></label>${d[2]?`<button class="del" data-del="${d[0]}" data-of="${s.id}" aria-label="Delete ${esc(d[1])}">x</button>`:''}</li>`;
const listView=()=>path.zones.map(Z=>zoneHtml(Z,Z.branches.map(B=>`<div class="lbranch"><div><h3>${esc(B.name)}</h3><span><button class="txt" data-known="${B.id}">I know all of this</button><button class="txt" data-add="${B.id}">Add a skill</button></span></div>${B.rows.flat().map(s=>`<details data-row="${s.id}"><summary>${img(s.icon)}<span>${esc(s.name)}</span><small></small></summary><div class="in"><ul>${items(s).map(d=>check(s,d)).join('')}</ul><button class="txt" data-skill="${s.id}">Notes, proof and link</button></div></details>`).join('')}</div>`).join(''))).join('');
function searchView(q){
  const w=q.toLowerCase().split(/\s+/).filter(Boolean),hits=[];
  for(const P of TREES)for(const s of skills(P)){const d=items(s).filter(x=>w.every(t=>x[1].toLowerCase().includes(t))),hay=(s.name+' '+s.b.name+' '+items(s).map(x=>x[1]).join(' ')).toLowerCase();
    if(w.every(t=>hay.includes(t)))hits.push([w.every(t=>s.name.toLowerCase().includes(t))?0:d.length?1:2,s,d])}
  hits.sort((a,b)=>a[0]-b[0]);
  return`<h2 style="font-size:30px;margin-bottom:14px">${hits.length?hits.length+(hits.length===1?' skill matches':' skills match'):'No skill matches'} “${esc(q)}”</h2>${hits.length?'':'<p>Try a shorter word, or add it yourself with “Add a skill” in any branch.</p>'}<div id="hits">${hits.slice(0,60).map(([,s,d])=>`<button class="box" data-skill="${s.id}">${img(s.icon)}<span><b>${esc(s.name)}</b><small>${esc(s.b.path.name)}, ${esc(s.b.name)}${d.length?': '+esc(d.slice(0,2).map(x=>x[1]).join('; ')):''}</small></span></button>`).join('')}</div>`;
}
function render(){
  document.documentElement.dataset.path=path.id;pend.clear();later=[];
  $('pname').textContent=path.name;$('pblurb').textContent=path.blurb;
  $('jump').innerHTML=path.zones.map(Z=>`<a href="#" data-jump="${Z.id.replace('.','-')}">${esc(Z.name.replace(/^Module (\d+): /,'$1. '))}</a>`).join('');
  $('vmap').setAttribute('aria-pressed',view==='map');$('vlist').setAttribute('aria-pressed',view==='list');$('vproofs').setAttribute('aria-pressed',view==='proofs');
  const q=$('q').value.trim(),open=[...document.querySelectorAll('details[open]')].map(d=>d.dataset.row);
  delete $('view').dataset.key;$('view').innerHTML=q?searchView(q):view==='map'?mapView():view==='list'?listView():'';paintGallery();for(const e of['next','quests','goal'])$(e).hidden=view==='proofs'||e==='next'&&!!q;
  for(const id of open)document.querySelector(`details[data-row="${CSS.escape(id)}"]`)?.setAttribute('open','');
  ro.disconnect();if(!q&&view==='map')document.querySelectorAll('.zone').forEach(z=>ro.observe(z));
  if(sel&&!K[sel])sel=null;
  if(!sel&&!adding)sel=(todo().find(s=>s.b.path===path)||skills(path)[0]).id;
  scene();panel();paint();
}
function todo(){
  const all=TREES.flatMap(skills),pins=all.filter(s=>st(s.id).pin&&info(s).k!=='mastered'),here=skills(path).map(s=>[s,info(s).k]);
  return[...new Set([...pins,...here.filter(x=>x[1]==='doing').map(x=>x[0]),...here.filter(x=>x[1]==='learned').map(x=>x[0]),...here.filter(x=>x[1]==='open').map(x=>x[0])])];
}
/* update numbers and states in place, without rebuilding what the person is using */
function paint(){
  $('tabs').children.length||($('tabs').innerHTML=TREES.map(P=>`<button class="box" data-path-id="${P.id}">${img(ICON[P.id])}<span><b>${P.name}</b><small></small></span><span class="bar"><i></i></span></button>`).join(''));
  TREES.forEach((P,i)=>{const t=total(P),b=$('tabs').children[i];b.setAttribute('aria-pressed',P===path);b.querySelector('small').innerHTML=`${t.m} of ${t.n}<span class="w"> mastered</span>`;b.querySelector('i').style.width=t.g/t.a*100+'%'});
  const t=total(path);$('pct').textContent=t.pct+'%';const mk=marks(path);$('steps').innerHTML=`${t.g} of ${t.a} steps done<br>${mk>3?'World complete':`Next: ${LAND[path.id][mk]} at ${(mk+1)*25}%`}`;
  const go=!still(),wakes=[],flows=[];
  document.querySelectorAll('.node[data-skill]').forEach(e=>{const s=K[e.dataset.skill];if(!s)return;const i=info(s),was=e.dataset.k,t=e.querySelector('.tile');
    if(live&&go&&was==='later'&&i.k==='open'){pend.add(s.id);wakes.push(e)}
    if(!pend.has(s.id)){e.className='node '+i.k;e.dataset.k=i.k}
    if(live&&was!==i.k){if(i.k==='mastered')crownTile(t);else if(i.k==='learned')hop(t)}
    e.querySelector('i').style.width=i.pct+'%';e.querySelector('small').textContent=count(i);e.setAttribute('aria-label',`${s.name}, ${STATE[i.k]}, ${i.n} of ${i.of} details`);e.setAttribute('aria-current',s.id===sel)});
  document.querySelectorAll('details').forEach(e=>{const s=K[e.dataset.row];if(s)e.querySelector('small').textContent=count(info(s))});
  document.querySelectorAll('[data-d]').forEach(c=>{c.checked=!!st(c.dataset.of).done?.[c.dataset.d];c.disabled=!ready});
  document.querySelectorAll('.zone').forEach(e=>{const Z=ZN[e.dataset.zone],z=total(Z),won=!!st(Z.id).boss;e.querySelector('.info b').textContent=`${z.m} of ${z.n} mastered`;const b=e.querySelector('.boss');b.classList.toggle('won',won);const btn=b.querySelector('button'),full=won&&!st(Z.id).chest,im=b.querySelector('img');btn.textContent=full?'Open chest':won?'Undo':'Quest done';btn.toggleAttribute('data-open',full);b.classList.toggle('full',full);im.src=full?sprite('chest'):won?gearIcon(Z.id):sprite('trophy')});
  document.querySelectorAll('.rw').forEach(b=>{const i=b.dataset.gear,got=OWN.has(i);b.classList.toggle('got',got);b.setAttribute('aria-label',`${GEAR[i][0]}. ${got?'Earned':whence(i)}`)});paintGoal();
  document.querySelectorAll('.zone path[data-a]').forEach(p=>{const on=!!K[p.dataset.a]&&solid(K[p.dataset.a]);if(p.dataset.f)return;if(live&&go&&on&&!p.classList.contains('on')){p.dataset.f=1;flows.push(p)}else p.classList.toggle('on',on)});
  paintGallery();
  if(flows.length||wakes.length)play(flows,wakes);
  hero.to=t.g/t.a;scene();hud();
  const up=todo().slice(0,3),key=up.map(s=>s.id+info(s).got+!!st(s.id).pin).join()+path.id;
  if($('next').dataset.key!==key){$('next').dataset.key=key;$('next').innerHTML=(up.length?`<h2>Next up</h2><ul>${up.map(s=>{const i=info(s);return`<li><button class="box" data-skill="${s.id}">${img(s.icon)}<span><b>${esc(s.name)}</b><small>${st(s.id).pin?'Pinned, ':''}${i.k==='doing'?count(i)+' done':i.k==='learned'?'Prove it to master it':esc(s.b.name)}</small></span></button></li>`}).join('')}</ul>`:'')+
    `<p class="key"><span><i style="background:var(--acc)"></i>Ready or in progress</span><span><i style="background:var(--mint)"></i>Learned</span><span><i style="background:var(--gold)"></i>Mastered</span><span><i style="background:var(--up)"></i>Better later, but never locked</span></p>`}
  paintPanel();
}

/* ---------- connectors ---------- */
function wires(z){
  const o=z.getBoundingClientRect(),svg=z.querySelector('svg'),R=e=>{const r=e.getBoundingClientRect();return{x:r.left-o.left+r.width/2,t:r.top-o.top,b:r.bottom-o.top,y:r.top-o.top+r.height/2}};
  let h='';const line=(a,b,id)=>{const d=Math.abs(a.y-b.y)<12?`M${a.x} ${a.y}H${b.x}`:`M${a.x} ${a.y}V${b.t-13}H${b.x}V${b.y}`;h+=`<path d="${d}" data-a="${id||''}"/>`};
  const lane=z.classList.contains('lane'),top=R(z.querySelector('.ribbon')),info=R(z.querySelector('.info'));
  let first=0;
  z.querySelectorAll('.branch').forEach(B=>{const sign=R(B.querySelector('.sign'));first||=sign.y;
    if(!lane&&sign.y<first+20)h+=`<path d="M${o.width/2} ${info.b+2}V${info.b+10}H${sign.x}V${sign.y}"/>`;
    let prev=null;[...B.querySelectorAll('.row')].forEach(r=>{const n=[...r.querySelectorAll('.node')],c=n.map(e=>R(e.querySelector('.tile')));
      if(!prev){if(!lane)c.forEach(x=>line(sign,x))}
      else c.forEach((x,i)=>(prev.c.length===c.length?[i]:prev.c.map((_,j)=>j)).forEach(j=>line(prev.c[j],x,prev.n[j].dataset.skill)));
      prev={n,c}})});
  svg.innerHTML=h;
}
const ro=new ResizeObserver(es=>{es.forEach(e=>wires(e.target));document.querySelectorAll('.zone path').forEach(p=>p.classList.toggle('on',!!K[p.dataset.a]&&solid(K[p.dataset.a])))});

/* ---------- skill panel ---------- */
let noteT=0;
function panel(){
  const p=$('panel');saveNote();
  if(adding==='@me'){p.innerHTML=meHtml();return}
  if(adding?.startsWith('@proof:')){const id=adding.slice(7),e=proofs().find(x=>x.id===id);if(e){p.innerHTML=`<button id="close" aria-label="Close">x</button><p class="crumb">${esc(e.P.name)}, proven ${day(e.at)}</p><h2>${esc(e.name)}</h2><div class="quest won"><p>${esc(e.what)}</p>${proofForm(id)}</div>`;return}adding=null}
  if(adding){const B=BR[adding];p.innerHTML=`<button id="close" aria-label="Close">x</button><p class="crumb">${esc(B.path.name)}, ${esc(B.zone.name)}</p><h2>Add a skill to ${esc(B.name)}</h2><form id="fskill"><h3><label for="newname">Skill name</label></h3><input id="newname" maxlength="80" required autocomplete="off"><p class="links">It joins the end of this branch. You add its details next.</p><div class="acts"><button class="btn main box">Add skill</button><button type="button" class="btn box" id="cancel">Cancel</button></div></form>`;return}
  const s=K[sel];if(!s)return;const v=st(sel),after=s.needs.map(i=>K[i]).filter(Boolean),un=skills(s.b.path).filter(x=>x.needs.includes(s.id));
  const go=l=>l.map(x=>`<button class="txt" data-skill="${x.id}">${esc(x.name)}</button>`).join('');
  p.innerHTML=`<button id="close" aria-label="Close">x</button><p class="crumb">${esc(s.b.path.name)}, ${esc(s.b.zone.name)}, ${esc(s.b.name)}</p>
  <div class="ph"><div class="tile box">${img(s.icon)}</div><div><h2>${esc(s.name)}</h2><p class="st"></p></div></div><div class="bar" style="margin-top:14px"><i></i></div>
  <h3>Details</h3><ul id="dl">${items(s).map(d=>check(s,d)).join('')}</ul>
  <form class="addf" id="fdetail"><input id="newdetail" maxlength="160" placeholder="Add your own detail" aria-label="Add your own detail" autocomplete="off"><button class="btn box">Add</button></form>
  <div class="quest"><h3>Prove it</h3><p>${esc(s.proof)}</p><button class="btn main" id="proof"></button>${proofForm(s.id)}</div>
  <div class="acts"><button class="btn box" id="pin"></button><button class="btn box" id="known">I know this already</button></div>
  ${s.url?`<p class="links">Learn it at <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(new URL(s.url).hostname.replace('www.',''))}</a></p>`:''}
  <h3><label for="note">Notes</label></h3><textarea id="note" maxlength="4000" placeholder="Links, reminders, what still feels unclear">${esc(v.note)}</textarea>
  <div class="links">${after.length?`<p>Comes after ${go(after)}</p>`:''}${un.length?`<p>Leads to ${go(un)}</p>`:''}${s.custom?'<button class="txt" id="delskill">Delete this skill</button>':''}</div>`;
}
function paintPanel(){
  if(adding==='@me'){const kept=$('blob')?.value||'';const y=$('panel').scrollTop,f=document.activeElement,q=f&&$('panel').contains(f)&&['item','goal','tab'].map(k=>f.dataset[k]&&`[data-${k}="${CSS.escape(f.dataset[k])}"]`).find(Boolean);$('panel').innerHTML=meHtml();if(kept&&$('blob'))$('blob').value=kept;$('panel').scrollTop=y;if(q)$('panel').querySelector(q)?.focus({preventScroll:true});return}
  const s=K[sel],p=$('panel');if(adding||!s||!$('proof'))return;const i=info(s),v=st(sel);
  p.querySelector('.ph').className='ph '+i.k;p.querySelector('.st').textContent=`${STATE[i.k]}, ${i.got} of ${i.all} steps`;p.querySelector('.bar i').style.width=i.pct+'%';
  const q=p.querySelector('.quest');q.classList.toggle('won',!!v.proof);q.querySelector('.pf').hidden=!v.proof;$('proof').textContent=v.proof?'Proven. Undo':'I did it';$('pin').textContent=v.pin?'Unpin':'Pin to Next up';
  $('known').disabled=!ready||i.n===i.of;$('known').style.opacity=i.n===i.of?.5:1;
  for(const e of['proof','pin','newdetail'])$(e).disabled=!ready;$('note').readOnly=!ready;
  if(document.activeElement!==$('note')&&!noteT)$('note').value=v.note||'';
}
function saveNote(){const n=$('note');clearTimeout(noteT);if(!noteT)return;noteT=0;const id=n?.dataset.id;if(id&&K[id]&&(st(id).note||'')!==n.value)put(id,{...st(id),note:n.value,noteAt:now()})}
function choose(id){saveNote();adding=null;sel=id;const jump=view==='proofs'&&!$('q').value&&!st(id).proof;if(jump)view='map';if(jump||$('q').value||K[id].b.path!==path&&view!=='proofs'){$('q').value='';path=K[id].b.path;history.replaceState(null,'','#'+slug(path));render();if(innerWidth>1040)document.querySelector(`[data-skill="${CSS.escape(id)}"].node`)?.scrollIntoView({block:'center'})}else{panel();paint()}sheet(true)}
function sheet(on){document.body.classList.toggle('sheet',on);$('shade').hidden=!on;$('panel').scrollTop=0;if(on&&innerWidth<=1040)$('panel').focus();if(!on&&later.length){const l=later;later=[];setTimeout(()=>l.forEach(f=>f()),220)}}

/* ---------- actions ---------- */
let undoFn=null,toastT=0;
function toast(t,undo,party){$('toast').hidden=false;$('toast').querySelector('span').textContent=t;const h=$('buddy');h.hidden=!party;an($('toast'),[{transform:'translate(-50%,90px)'},{transform:'translate(-50%,-8px)',offset:.7},{transform:'translate(-50%,0)'}],{duration:320,easing:'steps(7)'});
  if(party){h.src=heroUrl('heroUp',WEAR);an(h,[{transform:'none'},{transform:'translateY(-26px)'},{transform:'none'}],{duration:440,iterations:3,easing:'steps(6)'});setTimeout(()=>h.src=heroUrl('hero',WEAR),1400)}$('undo').hidden=!undo;undoFn=undo;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,7000)}
const doneAll=(s,when=now())=>Object.fromEntries(items(s).map(d=>[d[0],st(s.id).done?.[d[0]]||when]));
function tick(id,d,on){const v=st(id),done={...v.done};if(on)done[d]=now();else delete done[d];const was=info(K[id]).k;put(id,{...v,done});const k=info(K[id]).k;if(k!==was&&k==='learned'){cheer(1,9);toast(`All of ${K[id].name} learned. Now prove it.`)}return k}
document.addEventListener('change',e=>{const c=e.target;if(!c.dataset.d)return;const kd=tick(c.dataset.of,c.dataset.d,c.checked);snd(!c.checked?'off':kd==='learned'?'learned':'tick');if(c.checked){an(c,[{transform:'scale(.6)'},{transform:'scale(1.45)',offset:.45},{transform:'none'}],{duration:280,easing:'steps(6)'});bits(c,7,30);if(c.closest('#panel'))an($('panel').querySelector('.bar i'),[{filter:'brightness(2.2)'},{filter:'none'}],{duration:420,easing:'steps(4)'})}});
document.addEventListener('click',e=>{
  const t=e.target.closest('button,a');if(!t)return e.target.id==='shade'&&sheet(false);const D=t.dataset;
  if(D.skill||D.gear||D.tab||D.add||D.jump||['hud','goal','vmap','vlist','vproofs','close','md','bcopy','cancel','pin','undo','lkeep'].includes(t.id))snd('tap');
  if(t.id==='snd'){vol=(vol+2)%3;LS.set('skillsound',vol);paintSound();snd('gain')}
  else if(D.quest){const q=quests()[D.quest];snd('tap');choose(K[q.id]?q.id:(todo().find(s=>info(s).n<info(s).of)||skills(path)[0]).id);if(q.t==='note'){$('note').scrollIntoView({block:'center'});$('note').focus({preventScroll:true})}}
  else if(D.pathId){snd('travel');location.hash=slug(TREES.find(P=>P.id===D.pathId))}
  else if(D.jump){e.preventDefault();if($('q').value||view==='proofs'){$('q').value='';if(view==='proofs')view='map';render()}$(D.jump).scrollIntoView()}
  else if(D.skill)choose(D.skill);
  else if(t.id==='hud'||t.id==='goal'||D.gear){saveNote();adding='@me';meTab=D.gear?'gear':'progress';peek=D.gear||null;panel();paint();sheet(true)}
  else if(D.tab){meTab=D.tab;peek=null;panel();paint();$('panel').scrollTop=0}
  else if(D.add){saveNote();adding=D.add;panel();sheet(true);$('newname').focus()}
  else if(['vmap','vlist','vproofs'].includes(t.id)){view=t.id.slice(1);LS.set('skillview',view);$('q').value='';render()}
  else if(t.id==='close')sheet(false),adding&&(adding=null,panel(),paint());
  else if(t.id==='cancel'){adding=null;panel();paint();sheet(false)}
  else if(t.id==='undo'){$('toast').hidden=true;undoFn?.()}
  else if(!ready)toast('Your saved progress is still loading.');
  else if(t.hasAttribute('data-open'))openChest(D.boss);
  else if('only'in D){only=D.only;snd('tap');paint();$('view').querySelector(`[data-only="${only}"]`)?.focus()}
  else if(D.proof){snd('tap');saveNote();adding='@proof:'+D.proof;panel();paint();sheet(true);$('purl').focus()}
  else if(t.id==='md')copy(markdown(),'Copied. Paste it in your README')
  else if(t.id==='bcopy')copy(JSON.stringify({app:'skilltrees',v:1,at:now(),data:S}),'Progress copied. Paste it in the other place')
  else if(t.id==='bload'){loadProgress($('blob').value.trim())}
  else if(D.swap){snd('tap');swapQuest(+D.swap)}
  else if(D.goal){snd('equip');const h=st('goal').hist||[],g=+D.goal;if(g!==goalNow()){put('goal',{hist:[...h.slice(-59),[now(),g]]});toast(`Weekly goal set: ${g} XP`)}}
  else if(D.item){peek=D.item;if(OWN.has(D.item)){wear(D.item);hop($('panel').querySelector('.fit img'))}else paint();if(innerHeight<900||innerWidth<=1040)$('panel').scrollTop=0}
  else if(t.id==='lwear'){const z=loot;closeChest();if(WEAR[GEAR[z][1]]!==z)wear(z);cheer(1,9)}
  else if(t.id==='lkeep')closeChest();
  else if(D.boss){const v=st(D.boss);put(D.boss,{...v,boss:v.boss?0:now()});if(st(D.boss).boss){cheer(3,15);bits(t.closest('.boss').querySelector('img'),16,70,['#ffd23f','#fff','#ff9a4d'],10);snd('master');const z=D.boss;toast('Zone quest done. A chest is waiting, and you can add a link under Proofs',()=>put(z,{...st(z),boss:0}),true)}}
  else if(D.known){const l=BR[D.known].rows.flat().filter(s=>info(s).n<info(s).of),old=l.map(s=>[s.id,S[s.id]]);l.forEach(s=>put(s.id,{...st(s.id),done:doneAll(s,1)}));l.length&&toast(`${l.length} skills marked as learned`,()=>old.forEach(o=>put(...o)))}
  else if(D.del){const v=st(D.of),old=S[D.of];put(D.of,{...v,extra:v.extra.filter(x=>x.id!==D.del)});redraw();toast('Detail deleted',()=>{put(D.of,old);redraw()})}
  else if(t.id==='proof'){const v=st(sel);if(v.proof)put(sel,{...v,proof:0});else{const old=S[sel],id=sel;put(sel,{...v,proof:now(),done:doneAll(K[sel])});crownTile($('panel').querySelector('.ph .tile'));cheer(3,15);snd('master');toast(`${K[sel].name} mastered`,()=>put(id,old),true)}}
  else if(t.id==='pin')put(sel,{...st(sel),pin:!st(sel).pin});
  else if(t.id==='known'){const old=S[sel],id=sel;put(sel,{...st(sel),done:doneAll(K[sel],1)});snd('learned');cheer(1,9);bits($('panel').querySelector('.ph .tile'),10,46);toast('All details ticked',()=>put(id,old))}
  else if(t.id==='delskill'){const id=sel,old=S[id];clearTimeout(noteT);noteT=0;sel=null;put(id,null);render();sheet(false);toast('Skill deleted',()=>{put(id,old);sel=id;render()})}
});
function redraw(){view==='list'?render():(panel(),paint())}
document.addEventListener('submit',e=>{e.preventDefault();
  if(!ready)return toast('Your saved progress is still loading.');
  const uid=()=>'x-'+now().toString(36)+Math.random().toString(36).slice(2,6);
  if(e.target.dataset.pf){const id=e.target.dataset.pf,raw=$('purl').value.trim(),u=raw&&safeUrl(/^\w+:/.test(raw)?raw:'https://'+raw),er=e.target.querySelector('.err');er.hidden=!raw||!!u;er.textContent='Use a full link that starts with https://';if(raw&&!u){$('purl').focus();return}
    put(id,{...st(id),url:u||'',about:$('pabout').value.trim()});$('purl').value=u||'';snd('equip');toast(u?'Saved to your proof gallery':'Saved')}
  if(e.target.id==='fdetail'){const t=$('newdetail').value.trim();if(!t)return;const v=st(sel);put(sel,{...v,extra:[...(v.extra||[]),{id:uid(),text:t}]});redraw();$('newdetail').focus()}
  if(e.target.id==='fskill'){const n=$('newname').value.trim();if(!n)return;const id=uid();put(id,{custom:true,branch:adding,name:n,at:now()});adding=null;sel=id;render();sheet(true)}
});
document.addEventListener('input',e=>{if(e.target.id==='note'){e.target.dataset.id=sel;clearTimeout(noteT);noteT=setTimeout(saveNote,900)}if(e.target.id==='q')render()});
document.addEventListener('focusout',e=>{if(e.target.id==='note')saveNote()});
document.addEventListener('keydown',e=>{if(loot){if(e.key==='Escape')closeChest();if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('lwear')?$('lkeep'):$('lwear')).focus()}return}if(e.key==='Escape'&&document.body.classList.contains('sheet'))sheet(false);if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){e.preventDefault();$('q').focus()}});
const slug=P=>({fullstack:'full-stack',devops:'devops',data:'data-analysis',ai:'ai-ml'})[P.id];
function route(){const P=TREES.find(P=>'#'+slug(P)===location.hash)||TREES[0];if(P!==path){saveNote();path=P;adding=null;sel=null;$('q').value='';render();if(scrollY>$('tools').offsetTop)$('tools').scrollIntoView()}}
addEventListener('hashchange',route);

/* ---------- pixel scenery: cached layers plus a few moving parts, about 16 frames a second ---------- */
let SC=null,X=null,seen=true,dirty=true;
const hero={x:null,to:0,at:0,times:0,high:0};
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function cheer(times,high){hero.at=performance.now();hero.times=times;hero.high=high}
const box=(f,a,b,w,h)=>{X.fillStyle=f;X.fillRect(Math.round(a),Math.round(b),Math.ceil(w),Math.ceil(h))};
const cloud=(k,a,b,w)=>{box(k,a,b,w,3);box(k,a+4,b-3,w-10,3);box(k,a+8,b-5,w-22,2)};
const drift=(t,a,W,s)=>(a+t*s)%(W+60)-52;
function layer(W,H,fn){const c=document.createElement('canvas');c.width=W;c.height=H;X=c.getContext('2d');fn();return c}
function scene(){
  const c=$('scene'),W=Math.ceil(c.clientWidth/4)||320,H=Math.ceil(c.clientHeight/4)||80,p=share(path),grown=m=>p>=m/4-1e-9,key=path.id+W+'x'+H+':'+Math.floor(p*24);dirty=true;
  if(SC?.key===key)return;
  if(SC?.id!==path.id)hero.x=null;
  const born=SC?.id===path.id?SC.born:performance.now();c.width=W;c.height=H;
  let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,g=H-7,ground={fullstack:'#261527',devops:'#0b2a49',data:'#11332b',ai:'#17143f'}[path.id];
  const sky=cs=>{const h=H/cs.length;cs.forEach((k,i)=>{box(k,0,i*h,W,h+1);if(i)for(let a=0;a<W;a+=2){box(cs[i-1],a,i*h,1,1);box(cs[i-1],a+1,i*h+1,1,1)}})};
  const hills=(k,y,a,f)=>{for(let i=0;i<W;i++){const t=y+Math.round((Math.sin(i*f)+Math.sin(i*f*2.3+2)*.6)*a/2)*2;box(k,i,t,1,H-t)}};
  let back,mid,far=()=>{},near=()=>{};
  const boom=t=>{for(let i=0;i<4;i++){const l=(t/1700+i/4)%1,n=Math.floor(t/1700+i/4),x=W*(.5+(n*37+i*23)%34/100),y=H*(.4+(n*13+i*7)%16/100);X.globalAlpha=1-l*l;for(let k=0;k<12;k++)box(['#ffd23f','#ff86c0','#5fe3f0','#fff'][(n+i)%4],x+Math.cos(k*.524)*l*14,y+Math.sin(k*.524)*l*11+l*l*5,2,2)}X.globalAlpha=1};
  const balloon=(t,c1,c2)=>{const a=W*.7+Math.sin(t/5200)*W*.07,b=H*.38+Math.sin(t/1500)*2;[[3,8],[1,12],[0,14],[0,14],[1,12],[3,8],[5,4]].forEach(([o,w],i)=>{box(c1,a+o,b+i*2,w,2);box(c2,a+5,b+i*2,4,2)});box('#1b1426',a+5,b+14,1,4);box('#1b1426',a+8,b+14,1,4);box('#a8643a',a+4,b+17,6,4)};
  if(path.id==='fullstack'){
    const wins=[],chim=[];
    back=()=>{sky(['#432457','#7a3563','#c14f5f','#f0764a','#ffa95c']);box('#ffe08a',W*.62,H*.42,16,16);box('#ffe08a',W*.62-2,H*.42+3,20,10)};
    mid=()=>{hills('#8b3a5b',H*.68,6,.05);hills('#5d2a50',H*.8,5,.08);let n=0;
      for(let a=0;a<W;a+=9+rnd()*9){const w=9+rnd()*9|0,h=9+rnd()*17|0,A=Math.round(a),T=Math.round(g-h),keep=rnd()<.4+.6*p;if(!keep){n++;continue}if(n++%4===1){box('#341a38',A+w-3,T-7,3,8);chim.push([A+w-2,T-8,rnd()])}
        box('#341a38',A,T,w,h+8);box('#4d2747',A,T,2,h);for(let i=1;i<=w/2;i++)box('#341a38',A+i-1,T-i,w-2*i+2,1);
        for(let j=T+4;j<g-2;j+=5)for(let i=A+3;i<A+w-3;i+=4)wins.push([i,j,(i*7+j*13)%17/17,5000+(i*31+j*17)%90*100])}
      if(grown(2)){const a=W*.57|0;box('#54305a',a,g-34,13,42);box('#6b3f6c',a,g-34,2,42);for(let i=0;i<7;i++)box('#8b3a5b',a+i-1,g-35-i,15-i*2,1);box('#ffe9b0',a+3,g-30,7,7);box('#341a38',a+6,g-29,1,4);box('#341a38',a+6,g-26,3,1)}
      if(grown(3)){const a=W*.68|0;box('#5d3562',a,g-22,30,30);for(const o of[-5,29]){box('#5d3562',a+o,g-31,7,39);box('#754a78',a+o,g-31,2,39);for(let i=0;i<3;i++)box('#5d3562',a+o-1+i*3,g-34,2,3)}for(let i=0;i<8;i++)box('#5d3562',a+3+i*3,g-25,2,3);box('#26122a',a+11,g-9,9,14);for(const o of[5,14,23])box('#ffd23f',a+o,g-18,3,4)}};
    far=t=>{for(let i=0;i<3;i++){const a=drift(t,i*23+W*.3,W,.009),b=H*.36+i*5,u=(t/260+i|0)%2;box('#341a38',a,b,1,1);box('#341a38',a-1,b-(u?1:-1),1,1);box('#341a38',a+1,b-(u?1:-1),1,1)}if(grown(1))balloon(t,'#f0453a','#ffd23f')};
    near=t=>{for(const w of wins)if((t/w[3]+w[2])%1<.3+.45*p)box('#ffd23f',w[0],w[1],2,2);if(grown(3))for(const o of[-3,31]){const a=(W*.68|0)+o;box('#1b1426',a+1,g-42,1,8);box('#ff9a4d',a+2,g-42+(t/300|0)%2,5,3)}if(grown(4))boom(t);
      for(const s of chim)for(let k=0;k<3;k++){const l=(t/3200+k/3+s[2])%1;X.globalAlpha=(1-l)*.75;box('#f3c6c0',s[0]+Math.sin(l*5+s[2]*6)*2+l*3,s[1]-l*17,l>.4?3:2,l>.4?3:2)}X.globalAlpha=1};
  }
  if(path.id==='devops'){
    const s=H*.84|0,b=W*.5|0,wv=Array.from({length:W/3|0},()=>[rnd()*W,s+1+rnd()*(H-s),rnd()<.5?.005:.009]);
    back=()=>sky(['#1d5f99','#2f86c1','#57aeda','#92d6ea','#c9eef2']);
    far=t=>{cloud('#e8f8fb',drift(t,W*.7,W,.0025),H*.34,44);cloud('#fff',drift(t,W*.15,W,.004),H*.43,34);cloud('#fff',drift(t,W*.5,W,.006),H*.58,26);if(grown(3)){const a=drift(t,W*.55,W,.016),b=H*.4;box('#fff',a,b,18,4);box('#fff',a-2,b-4,4,5);box('#d9e6f2',a+6,b+3,7,3);box('#2456b8',a+13,b+1,3,1);for(let k=0;k<5;k++)box('#fff',a-8-k*6,b+1,3,1)}};
    mid=()=>{hills('#4b93b8',H*.8,3,.06);box('#17629a',0,s,W,H)};
    near=t=>{for(const w of wv)box('#3f94c6',(w[0]+t*w[2])%W,w[1],4,1);
      if(grown(2)){const a=drift(t,W*.3,W,.004);box('#2c4a63',a,s-3,30,4);box('#4cc764',a+3,s-7,6,4);box('#ffd23f',a+10,s-7,6,4);box('#fff',a+20,s-10,6,7)}
      if(grown(1)){const a=W*.765|0,on=(t/1400|0)%2;X.globalAlpha=.4;for(let k=0;k<9;k++)box('#fff6b0',on?a+7+k*4:a-4-k*4,s-31-k*.5,4,3+k);X.globalAlpha=1;box('#55657a',a-5,s-2,18,5);for(let k=0;k<5;k++)box(k%2?'#f0453a':'#fff',a,s-26+k*5,7,5);box('#ffd23f',a+1,s-31,5,4);box('#1b1426',a-1,s-33,9,2);box('#1b1426',a-1,s-27,9,1)}
      const y=s+Math.round(Math.sin(t/700)),q=b+Math.round(Math.sin(t/2600)*3);
      box('#8d2f34',q,y-6,74,8);box('#6b2329',q+4,y+2,66,3);let left=Math.round(3+12*p);for(let r=0;r<3;r++)for(let i=0;i<6-r;i++)if(left-->0)box(['#f0453a','#ffd23f','#4cc764','#ff8a2b','#fff'][(i+r*2)%5],q+6+i*8,y-11-r*5,7,4);
      box('#fff',q+58,y-20,12,14);box('#1b1426',q+60,y-17,8,2);box('#ff8a2b',q+62,y-25,4,5);box('#d9f3ff',q-3+(t/300|0)%2,y+4,4,1);box('#d9f3ff',q+72,y+4-(t/300|0)%2,5,1);
      for(let k=0;k<3;k++){const l=(t/2600+k/3)%1;X.globalAlpha=(1-l)*.8;box('#fff',q+63+l*9,y-27-l*13,l>.4?4:2,l>.4?3:2)}X.globalAlpha=1;
      [W*.88|0,W*.2|0].forEach((a,i)=>{box('#ff8a2b',a,s-38,3,40);box('#ff8a2b',a+12,s-38,3,40);box('#ff8a2b',a-18,s-40,44,3);box('#d86a18',a,s-18,15,2);
        const L=6+Math.round((Math.sin(t/1700+i*2)+1)*8),o=Math.round(Math.sin(t/3400+i)*3);box('#d86a18',a-14+o,s-37,6,2);box('#1b1426',a-12+o,s-35,1,L);box(i?'#4cc764':'#f0453a',a-16+o,s-35+L,9,5)});if(grown(4))boom(t)};
  }
  if(path.id==='data'){
    let bars=[],h=8;for(let a=W*.465|0;a<W*.775;a+=11){h=Math.max(6,Math.min(H*.45,h+rnd()*12-3));bars.push([a,h])}bars=bars.slice(0,Math.max(3,Math.round(bars.length*(.3+.7*p))));
    back=()=>{sky(['#1f6a5c','#2f8a70','#56ab82','#93cc93','#d3e8a5']);box('#fff6c9',W*.8,H*.4,12,12)};
    far=t=>{cloud('#b9e0a8',drift(t,W*.2,W,.003),H*.44,38);cloud('#e4f5c4',drift(t,W*.85,W,.005),H*.55,28);if(grown(3))['#f0453a','#ff8a2b','#ffd23f','#4cc764','#3f8cff'].forEach((k,i)=>{for(let d=0;d<=60;d++){const q=Math.PI*d/60,r=H*.62-i*2;box(k,W*.63+Math.cos(q)*r*1.5,H-Math.sin(q)*r,3,2)}});if(grown(2))balloon(t,'#ff9585','#fff6c9')};
    mid=()=>{hills('#4d9c7b',H*.7,7,.045);hills('#2f7a62',H*.82,5,.07);for(let i=0;i<W/14;i++){const a=rnd()*W|0;if(a>W*.45&&a<W*.45+bars.length*11||rnd()>.5+.5*p)continue;box('#5b3524',a+3,g-3,2,6);box('#1b5a44',a,g-10,8,7);box('#2c7a5a',a+1,g-13,6,4)}};
    near=t=>{if(grown(1)){const a=W*.8|0,u=t/900;box('#f5fff8',a,g-17,7,22);box('#b9dccb',a+5,g-17,2,22);box('#a8643a',a-1,g-20,9,3);for(let k=0;k<4;k++)for(let d=2;d<12;d+=2)box('#fff',a+3+Math.cos(u+k*1.571)*d,g-17+Math.sin(u+k*1.571)*d,2,2)}bars.forEach(([a,h],i)=>{const p=Math.max(0,Math.min(1,(t-born-i*80)/520)),v=Math.round(h*(1-(1-p)**3)+(p===1?Math.sin(t/800+i*1.3)*1.6:0));if(v<1)return;box('#ffd23f',a,g-v,8,v+7);box('#fff0a8',a,g-v,2,v+7);box('#d99a1e',a+6,g-v,2,v+7);if((t/160|0)%36===i)box('#fff',a,g-v,8,2)});if(grown(4))boom(t)};
  }
  if(path.id==='ai'){
    const stars=Array.from({length:W/7|0},()=>[rnd()*W,rnd()*H*.6,rnd()*6]),c9=[],cr=[],lit=Math.round(2+6*p);for(let i=0;i<9;i++)c9.push([W*.36+i*W*.05,H*(.4+rnd()*.24)]);
    for(let i=0;i<W/13;i++)if(rnd()<.35+.65*p)cr.push([(i*61%100)/100*W|0,6+(i*37%17),i*.37%1,[['#ff86c0','#ffc3e0','#c94c8c'],['#5fe3f0','#d1fbff','#2ba0b8']][i%2]]);
    const along=s=>{const i=Math.min(7,s|0),f=s-i;return[c9[i][0]+(c9[i+1][0]-c9[i][0])*f,c9[i][1]+(c9[i+1][1]-c9[i][1])*f]},wide=j=>Math.min(3,Math.ceil(j/2));
    back=()=>sky(['#15114a','#211c78','#2f2fa3','#4a49c4','#7a6bd8']);
    far=t=>{for(const s of stars)if(Math.sin(t/600+s[2])>-.5)box('#d5dcff',s[0],s[1],1,1);
      if(grown(2)){const a=W*.9|0,b=H*.44;[[4,8],[2,12],[1,14],[0,16],[0,16],[1,14],[2,12],[4,8]].forEach(([o,w],i)=>{box(i%3===1?'#ffc3e0':'#ff86c0',a+o,b+i*2,w,2)});box('#ffd23f',a-7,b+8,30,2);box('#c98f1e',a-4,b+10,24,1)}
      for(let i=1;i<=lit;i++){const q=c9[i],r=c9[i-1],n=Math.hypot(q[0]-r[0],q[1]-r[1]);for(let k=0;k<n;k+=3)box('#8f9bff',q[0]+(r[0]-q[0])*k/n,q[1]+(r[1]-q[1])*k/n,1,1)}
      const sig=[t/520%lit,(t/520+lit/2)%lit];
      c9.forEach((q,i)=>{if(i>lit){box('#4f55b5',q[0]-1,q[1]-1,3,3);return}const hot=sig.some(s=>Math.abs(s-i)<.35);box(hot?'#ffd23f':'#ff86c0',q[0]-(hot?2:1),q[1]-(hot?2:1),hot?6:4,hot?6:4);box('#fff',q[0],q[1],hot?2:1,hot?2:1)});
      for(const s of sig)for(let k=0;k<4;k++){const u=s-k*.09;if(u<0)continue;const a=along(u);X.globalAlpha=1-k*.24;box('#fff',a[0],a[1],2,2)}X.globalAlpha=1};
    mid=()=>{hills('#332d8f',H*.78,6,.06);for(const[a,h,,k]of cr){for(let j=0;j<h;j++){const w=wide(j);box(k[2],a-w,g-h+j,w*2+1,1);box(k[0],a-w,g-h+j,w+1,1)}box(k[1],a-1,g-h+4,1,h-5)}
      if(grown(3)){const a=W*.71|0;for(let j=0;j<40;j++){const w=Math.min(8,Math.ceil(j/2.5));box('#2ba0b8',a-w,g-36+j,w*2+1,1);box('#5fe3f0',a-w,g-36+j,w+1,1)}box('#d1fbff',a-3,g-26,2,24);box('#1b1426',a-2,g-6,6,8)}};
    near=t=>{for(const[a,h,o,k]of cr){const j=h-Math.floor((t/1500+o)%1.9*h);if(j<0||j>h)continue;for(let d=0;d<3;d++)if(j-d>=0){const w=wide(j-d);box(d===1?'#fff':k[1],a-w,g-h+j-d,w*2+1,1)}}
      if(grown(1)){sprite('robot');X.drawImage(art.robot,Math.round(W*.6+Math.sin(t/4200)*W*.05),g-9-(t/420|0)%2)}if(grown(4))boom(t)};
  }
  const L0=layer(W,H,back),L1=layer(W,H,mid),L2=layer(W,H,()=>{box(ground,0,g+3,W,H);for(let i=0;i<W;i+=3)box(ground,i,g+2-(i*7%3),2,3)});
  SC={key,id:path.id,W,H,g,born,L0,L1,L2,far,near,x0:W<120?W*.6:W*.53,x1:W<120?W-22:Math.min(W*.8,W-75)};
}
function draw(t,dt,quiet){
  const s=SC;X=$('scene').getContext('2d');X.imageSmoothingEnabled=false;
  X.drawImage(s.L0,0,0);s.far(t);X.drawImage(s.L1,0,0);s.near(t);X.drawImage(s.L2,0,0);
  const to=s.x0+(s.x1-s.x0)*hero.to;if(hero.x===null)hero.x=quiet?to:s.x0-14;if(quiet)hero.x=to;
  const d=to-hero.x,walk=Math.abs(d)>.6;if(walk)hero.x+=Math.sign(d)*Math.min(Math.abs(d),dt*.028);
  const e=(t-hero.at)/440,air=hero.at&&e>=0&&e<hero.times,f=e%1,up=air?Math.round(4*hero.high*f*(1-f)):0;
  const pose=quiet?'hero':air?'heroUp':walk?(t/140|0)%2?'heroA':'heroB':t%3700<150?'heroBlink':'hero';
  const im=heroArt(pose,WEAR,quiet?0:(t/(walk||air?170:900)|0)%2),y=s.g-13-up-GY,x=Math.round(hero.x),l=x-GX;
  X.save();if(walk&&d<0){X.translate(x*2+14,0);X.scale(-1,1)}
  if(!air&&!walk&&!quiet&&(t/620|0)%2){const c=10+GY;X.drawImage(im,0,c,im.width,im.height-c,l,y+c,im.width,im.height-c);X.drawImage(im,0,0,im.width,c+1,l,y+1,im.width,c+1)}else X.drawImage(im,l,y);
  X.restore();
}
let lastT=0;
function loop(t){
  requestAnimationFrame(loop);if(!SC||!seen||t-lastT<60)return;const dt=Math.min(200,t-lastT);lastT=t;
  if(still()){if(dirty){dirty=false;draw(SC.born+9e3,0,true)}}else draw(t,dt,false);
}
const seer=new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting});seer.observe($('scene'));
let sw=innerWidth;addEventListener('resize',()=>{if(sw!==innerWidth){sw=innerWidth;scene()}});

/* ---------- interface animation ---------- */
const an=(e,k,o)=>e&&!still()?e.animate(k,o):null;
const seenOn=e=>{const r=e.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight?r:null};
function bits(e,n=8,far=34,cols=['#fff','#6fe39a','#ffd23f'],size=8){
  const r=!still()&&e&&seenOn(e);if(!r)return;const x=r.left+r.width/2-size/2,y=r.top+r.height/2-size/2;
  for(let i=0;i<n;i++){const b=document.createElement('i');b.className='bit';b.style.cssText=`left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:${cols[i%cols.length]}`;document.body.append(b);
    const a=i/n*6.283+.3,d=far*(.7+i%3*.25),dx=Math.cos(a)*d,dy=Math.sin(a)*d;
    b.animate([{transform:'none'},{transform:`translate(${dx*.8}px,${dy*.8-6}px)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy+16}px)`,opacity:0}],{duration:380+far*4,easing:'steps(9)'}).onfinish=()=>b.remove()}
}
const hop=e=>an(e,[{transform:'none'},{transform:'translateY(-10px)'},{transform:'none'},{transform:'translateY(-4px)'},{transform:'none'}],{duration:420,easing:'steps(4)'});
function crownTile(tile){                                 // flips from the path colour to gold, then the star lands
  if(!tile)return;const c=getComputedStyle(document.documentElement),a=c.getPropertyValue('--acc'),g=c.getPropertyValue('--gold');
  an(tile,[{transform:'scaleX(1)',background:a},{transform:'scaleX(0)',background:a,offset:.3},{transform:'scaleX(0)',background:g,offset:.31},{transform:'scaleX(1.12)',background:g,offset:.65},{transform:'scaleX(1)',background:g}],{duration:480,easing:'linear'});
  an(tile,[{transform:'translateY(-90px) scale(3)',opacity:0},{transform:'translateY(-90px) scale(3)',opacity:0,offset:.35},{transform:'scale(1)',opacity:1,offset:.7},{transform:'translateY(-8px) scale(1.2)',offset:.82},{transform:'none',opacity:1}],{duration:900,pseudoElement:'::after'});
  setTimeout(()=>bits(tile,18,72,['#ffd23f','#fff','#ff9a4d','#6fe39a'],10),still()?0:600);
}
function flow(p){                                         // light runs along a connector, which stays lit behind it
  const L=p.getTotalLength(),z=p.closest('.zone'),ms=Math.min(620,240+L*2),lit=p.cloneNode();delete lit.dataset.a;lit.classList.add('on');lit.style.strokeDasharray=L;p.after(lit);
  lit.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:ms,fill:'forwards'});
  const sp=[0,1,2].map(i=>{const e=document.createElement('i');e.className='spark';e.style.opacity=1-i*.28;z.append(e);return e}),t0=performance.now();
  const step=()=>{const u=Math.min(1,(performance.now()-t0)/ms);sp.forEach((e,i)=>{const q=p.getPointAtLength(Math.max(0,u*L-i*12));e.style.transform=`translate(${Math.round(q.x/4)*4-6}px,${Math.round(q.y/4)*4-6}px)`});
    if(u<1)requestAnimationFrame(step);else{sp.forEach(e=>e.remove());delete p.dataset.f;p.classList.add('on');lit.remove()}};step();
}
/* On a phone the skill sheet covers the tree, so its animations wait until the sheet closes. */
const pend=new Set();let later=[];
function play(flows,wakes){
  const run=()=>{flows.forEach(p=>p.isConnected&&flow(p));setTimeout(()=>{wakes.forEach(e=>{pend.delete(e.dataset.skill);if(!e.isConnected)return;const s=K[e.dataset.skill];if(s){e.dataset.k=info(s).k;e.className='node '+e.dataset.k}const t=e.querySelector('.tile');an(t,[{filter:'brightness(2.6)',transform:'scale(.75)'},{filter:'brightness(1.6)',transform:'scale(1.18)',offset:.5},{filter:'none',transform:'none'}],{duration:460,easing:'steps(7)'});bits(t,8,48,['#fff',getComputedStyle(t).backgroundColor])})},flows.length?560:60)};
  if(document.body.classList.contains('sheet')&&innerWidth<=1040)later.push(run);else run();
}

/* ---------- start ---------- */
function start(h){
  path=TREES.find(P=>'#'+slug(P)===location.hash)||path;
  if(h?.sel){path=TREES.find(P=>P.id===h.path)||path;sel=K[h.sel]?h.sel:null;view=h.view||view;$('q').value=h.q||'';if(h.me){adding='@me';meTab=h.me}}
  const ic=document.createElement('link');ic.rel='icon';ic.href=sprite('star');document.head.append(ic);
  render();paintSound();requestAnimationFrame(loop);let day=dayKey();setInterval(()=>{if(day!==dayKey()){day=dayKey();paint()}},30000);if(h?.nd&&$('newdetail'))$('newdetail').value=h.nd;if(h?.open)sheet(true);connect();
}
const hot=window.claude?.hot;hot?.snapshot?.(()=>{saveNote();return{path:path.id,sel,view,me:adding==='@me'?meTab:'',q:$('q').value,nd:$('newdetail')?.value||'',open:document.body.classList.contains('sheet')}});
hot?.ready?hot.ready(start):start(hot?.data);
}
