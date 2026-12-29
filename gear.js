// Hero gear. GEAR is keyed by what earns it: a branch, a zone chest a number of weekly goals reached or of daily quests finished.
// [name, slot (h hat, c cape, t tool), shape, two colours from PAL]
const GEAR={
 "fullstack.core.web-basics":["Weaver beanie","h","beanie","bw"],
 "fullstack.core.javascript-and-typescript":["Bolt wand","t","wand","yo"],
 "fullstack.core.computer-science":["Thinker's crown","h","crown","gm"],
 "fullstack.core.git-and-tooling":["Merge flag","t","flag","no"],
 "fullstack.front.angular":["Red shield","t","shield","rw"],
 "fullstack.front.react":["Hook headphones","h","phones","cd"],
 "fullstack.front.next-js":["Router's cape","c","star","kw"],
 "fullstack.back.java-and-spring":["Forge hammer","t","hammer","gn"],
 "fullstack.back.fastapi":["Swift cape","c","stripe","cn"],
 "fullstack.back.django":["Django top hat","h","tophat","Ny"],
 "fullstack.back.laravel":["Artisan brush","t","brush","rs"],
 "fullstack.data.databases":["Query lantern","t","lantern","by"],
 "fullstack.data.api-design":["Messenger wings cape","c","plain","wb"],
 "fullstack.arch.quality-and-security":["Guardian helmet","h","helmet","gr"],
 "fullstack.arch.architecture":["Architect's cape","c","star","Py"],
 "fullstack.core":["Founder's torch","t","torch","oy"],
 "fullstack.front":["Twin-blade of frameworks","t","sword","mc"],
 "fullstack.back":["Dragon horns","h","horns","ry"],
 "fullstack.data":["Data vault key","t","key","cb"],
 "fullstack.arch":["Grand architect's crown","h","crown","yr"],
 "devops.base.linux":["Penguin beanie","h","beanie","ky"],
 "devops.base.networking":["Signal antenna hat","h","antenna","gr"],
 "devops.base.scripting":["Shell staff","t","staff","nk"],
 "devops.ship.containers":["Docker captain's hat","h","captain","bw"],
 "devops.ship.continuous-delivery":["Release flag","t","flag","cy"],
 "devops.ship.infrastructure-as-code":["Terraform hammer","t","hammer","pP"],
 "devops.orch.kubernetes":["Helmsman's hat","h","captain","By"],
 "devops.orch.cloud-platforms":["Cloud cape","c","plain","wc"],
 "devops.ops.observability":["Watcher's lens","t","lens","cw"],
 "devops.ops.reliability-and-devsecops":["On-call cape","c","stripe","ro"],
 "devops.base":["Root staff","t","staff","ry"],
 "devops.ship":["Admiral's hat","h","captain","ry"],
 "devops.orch":["Cluster cape","c","star","by"],
 "devops.ops":["Night watch lantern","t","lantern","ky"],
 "data.m1.before-you-start":["Explorer's hat","h","straw","sT"],
 "data.m1.week-1":["Pivot cape","c","stripe","nN"],
 "data.m2.week-2":["Query blade","t","sword","cB"],
 "data.m3.week-3":["Panda hood","h","horns","wk"],
 "data.m3.week-4":["Chart brush","t","brush","yb"],
 "data.m4.week-5-data-and":["Lucky top hat","h","tophat","pw"],
 "data.m4.week-6-decisions-from":["Test shield","t","shield","cb"],
 "data.m4.week-7-relationships-and":["A/B cape","c","stripe","bo"],
 "data.m5.week-8-data-and":["Star schema wand","t","wand","yb"],
 "data.m5.week-9-dax-and":["DAX key","t","key","yo"],
 "data.m5.week-10-maintenance-dashboard":["Wrench of uptime","t","wrench","gd"],
 "data.m6.week-11-maintenance-performance":["Storyteller's book","t","book","rs"],
 "data.m6.week-12-casablanca-prices":["Casablanca cape","c","star","wb"],
 "data.m6.week-13-finish-and":["Speaker headphones","h","phones","rk"],
 "data.m7.week-14-apply-and":["Hunter's hat","h","straw","nT"],
 "data.m7.week-15-exam-and":["Laureate crown","h","crown","yb"],
 "data.later.next-tools":["Pipeline staff","t","staff","oc"],
 "data.m1":["Spreadsheet shield","t","shield","nw"],
 "data.m2":["Window wizard hat","h","wizard","bc"],
 "data.m3":["Notebook of findings","t","book","os"],
 "data.m4":["Bayes wizard hat","h","wizard","Py"],
 "data.m5":["Golden chart brush","t","brush","yy"],
 "data.m6":["Showcase cape","c","star","ry"],
 "data.m7":["Champion's helmet","h","helmet","yr"],
 "data.later":["Conductor's wand","t","wand","cp"],
 "ai.math.math-for-ml":["Vector blade","t","sword","wm"],
 "ai.math.python-for-ml":["Python hood","h","horns","by"],
 "ai.classic.core-workflow":["Validator shield","t","shield","my"],
 "ai.classic.algorithms":["Forest cape","c","plain","Nn"],
 "ai.deep.neural-networks":["Neuron halo","h","halo","mm"],
 "ai.deep.vision-and-language":["Vision lens","t","lens","mc"],
 "ai.llm.building-with-llms":["Robot antenna","h","antenna","cm"],
 "ai.llm.quality-and-tuning":["Evaluator's book","t","book","Pc"],
 "ai.mlops.from-model-to-production":["Model engineer helmet","h","helmet","co"],
 "ai.math":["Gradient cape","c","stripe","pm"],
 "ai.classic":["Oracle's halo","h","halo","yy"],
 "ai.deep":["Backprop hammer","t","hammer","ym"],
 "ai.llm":["Prompt wizard hat","h","wizard","mc"],
 "ai.mlops":["Production torch","t","torch","pc"],
 "week-1":["Steady sword","t","sword","yw"],
 "week-3":["Golden cape","c","plain","yo"],
 "week-6":["Marathon headphones","h","phones","yw"],
 "week-10":["Eternal torch","t","torch","yr"],
 "week-15":["Crown of habit","h","crown","yp"],
 "quest-5":["Adventurer's cape","c","stripe","yr"],
 "quest-15":["Ranger's hat","h","wizard","nN"],
 "quest-40":["Dawn lantern","t","lantern","oy"],
 "quest-80":["Hero's horns","h","horns","py"]
};
// 1 and 2 are the item's colours, other letters come from PAL. Hats: [bottom row on the hero, art]. Tools: [grip column, grip row, art].
const HATS={
beanie:[2,'.....2...../....222..../...11111.../..1111111../..2222222..'],
crown:[1,'..1..1..1../..1111111../..1212121../..1111111..'],
phones:[5,'...11111.../..1.....1../.22.....22./.22.....22./.22.....22.'],
tophat:[2,'...11111.../...11111.../...11111.../...22222.../.111111111.'],
helmet:[2,'.....2...../....222..../...11111.../..1111111../..1111111../..1111111..'],
antenna:[2,'.....2...../.....g...../.....g...../...11111.../..1111111../..1111111..'],
captain:[2,'....222..../..1111111../..1122211../..2222222../..kkkkkkkk.'],
straw:[2,'....111..../...11111.../...22222.../11111111111'],
horns:[2,'.2.......2./.22.....22./.221111122./..1111111../..1111111..'],
halo:[-1,'...11111.../..1.....1../...22222.../.........../...........'],
wizard:[2,'......1..../.....11..../....111..../....121..../...11111.../...12111.../..2222222../.111111111.']};
const TOOLS={
sword:[1,8,'.1./.1./.1./.1./.1./.1./222/.t./.t.'],
hammer:[1,6,'1111/1111/2222/.t../.t../.t../.t../.t..'],
staff:[1,8,'.2./222/.2./.1./.1./.1./.1./.1./.1./.1./.1./.1.'],
wand:[2,5,'..1../.111./11211/.111./..1../..t../..t..'],
flag:[0,8,'t111../t11111/t11211/t11111/t111../t...../t...../t...../t...../t.....'],
shield:[2,3,'11111/12221/12221/12221/11111/.111./..1..'],
brush:[1,7,'.2./222/222/111/.t./.t./.t./.t./.t.'],
lantern:[1,0,'.g./ggg/121/222/121/ggg'],
lens:[2,5,'.111./12221/12w21/12221/.111./..t../..t../..t..'],
key:[1,7,'111/1.1/111/.1./.11/.1./.11/.1.'],
wrench:[1,6,'1.1/1.1/111/.1./.1./.1./.1./.2.'],
book:[2,3,'11111/12221/11111/12221/11111/wwwww'],
torch:[1,6,'.2./.1./121/121/.t./.t./.t./.t.']};
const CAPE='....111111./...1111..../..11111..../..111111.../.1111111.../.1111111.../1111111..../2222222....';
const CAPEICON='...2222.../..111111../.11111111./.11111111./1111111111/1111111111/1111111111/2222222222';
SPR.chestOpen='..TTTTTTTT../.TkkkkkkkkT./TkkkkkkkkkkT/yyyyyyyyyyyy/ykyywyywyyky/yyyyyyyyyyyy/ttttykkytttt/ttttyyyytttt/tttttttttttt/yyyyyyyyyyyy/tTTTTTTTTTTt/............';
const tint=(ch,it)=>ch==='1'?PAL[it[3][0]]:ch==='2'?PAL[it[3][1]]:PAL[ch];
function capeRows(it,art){return art.split('/').map((r,j,a)=>[...r].map((c,i)=>c==='1'&&(it[2]==='stripe'&&j%3===1||it[2]==='star'&&a.length===8&&(art===CAPEICON?j>=3&&j<=5&&Math.abs(i-4.5)<(j===4?2:1):j>=3&&j<=5&&Math.abs(i-2)<=(j===4?1:0)))?'2':c).join(''))}
function raster(w,h,at){                                      // paints a grid of colours with the dark outline
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const f=at(i,j)||((at(i-1,j)||at(i+1,j)||at(i,j-1)||at(i,j+1))&&PAL.k);if(f){x.fillStyle=f;x.fillRect(i,j,1,1)}}return c}
const gearIcons={};
function gearIcon(id){
  if(gearIcons[id])return gearIcons[id];const it=GEAR[id],rows=it[1]==='c'?capeRows(it,CAPEICON):(it[1]==='h'?HATS:TOOLS)[it[2]].at(-1).split('/').filter(r=>/[^.]/.test(r)),w=Math.max(...rows.map(r=>r.length)),n=Math.max(w,rows.length)+2,ox=Math.floor((n-w)/2),oy=Math.floor((n-rows.length)/2);
  return gearIcons[id]=raster(n,n,(i,j)=>{const c=rows[j-oy]?.[i-ox];return c&&c!=='.'?tint(c,it):0}).toDataURL();
}
/* The hero wearing {h,c,t}: canvas with room for gear; the plain hero sits at GX,GY inside it. */
const GX=6,GY=9,heroArts={};
function heroArt(pose,wear,wind=0){
  const k=[pose,wear.h,wear.c,wear.t,wind].join();if(heroArts[k])return heroArts[k];
  const W=16+2+GX+8,H=16+GY+2,g={},put=(i,j,f)=>{if(f)g[i+','+j]=f},hero=POSES[pose].split('/'),up=pose==='heroUp',hx=10,hy=up?6:9;
  const it=s=>wear[s]&&GEAR[wear[s]];let m;
  if(m=it('c'))capeRows(m,CAPE).forEach((r,j)=>[...r].forEach((c,i)=>c!=='.'&&put(i-3-(j>3?wind:0)-(j>5?wind:0),j+7,tint(c,m))));
  hero.forEach((r,j)=>[...r].forEach((c,i)=>c!=='.'&&put(i,j,it('h')&&c==='r'?PAL.T:PAL[c])));
  if(m=it('t')){const[gx,gy,a]=TOOLS[m[2]];a.split('/').forEach((r,j)=>[...r].forEach((c,i)=>c!=='.'&&put(i-gx+hx,j-gy+hy,tint(c,m))));if(!['shield','book'].includes(m[2]))put(hx,hy,PAL.s)}
  if(m=it('h')){const[b,a]=HATS[m[2]],R=a.split('/');R.forEach((r,j)=>[...r].forEach((c,i)=>c!=='.'&&put(i+1,j-R.length+1+b,tint(c,m))))}
  return heroArts[k]=raster(W,H,(i,j)=>g[(i-GX-1)+','+(j-GY-1)]);
}
const heroUrls={};
function heroUrl(pose,wear){                                    // trimmed to the hero and his gear, for use in images
  const k=[pose,wear.h,wear.c,wear.t].join();if(heroUrls[k])return heroUrls[k];
  const a=heroArt(pose,wear),d=a.getContext('2d').getImageData(0,0,a.width,a.height).data;let l=99,r=0,t=99,b=0;
  for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++)if(d[(j*a.width+i)*4+3]){l=Math.min(l,i);r=Math.max(r,i);t=Math.min(t,j);b=Math.max(b,j)}
  const c=document.createElement('canvas');c.width=r-l+1;c.height=b-t+1;c.getContext('2d').drawImage(a,-l,-t);return heroUrls[k]=c.toDataURL()}
