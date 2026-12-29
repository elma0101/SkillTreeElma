// 12x12 pixel sprites. One letter per pixel, '.' is empty; a dark outline is added when drawn.
const PAL={w:'#ffffff',g:'#b9bed0',d:'#6b6f88',k:'#1b1426',r:'#f0453a',o:'#ff8a2b',y:'#ffd23f',n:'#4cc764',N:'#2c8a4b',b:'#3f8cff',B:'#2456b8',c:'#5fe3f0',p:'#9b5cff',P:'#6a35c0',m:'#ff6fb5',t:'#a8643a',T:'#74402a',s:'#f2c48d'};
const SPR={
sword:'..........wg/.........wgg/........wgg./.......wgg../......wgg.../.y...gg..../.yy.gg...../..yyg....../..tyy....../.tt.yy...../tt........../t...........',
shield:'.rrrrrrrrrr./.rwwrrrrddr./.rwrrrrrddr./.rrrryyrrrr./.rrryyyyrrr./.rrryyyyrrr./.rrrryyrrrr./..rrryyrrr../..rrrrrrrr../...rrrrrr.../....rrrr..../.....rr.....',
scroll:'.ssssssssss./sTssssssssTs/.ssssssssss./..stttttts../..ssssssss../..stttttts../..ssssssss../..sttttsss../..ssssssss../.ssssssssss./sTssssssssTs/.ssssssssss.',
gem:'..cccccccc../.ccwwccccbc./ccwwccccccbc/cccccccccccc/.cbccccccbc./.ccbccccbcc./..ccbccbcc../...ccbbcc.../....cccc..../.....cc...../............/............',
key:'...yyyy...../..yy..yy..../.yy....yy.../.yy....yy.../..yy..yy..../...yyyy...../....yy....../....yy....../....yyyy..../....yy....../....yyyyy.../....yy......',
gear:'.....gg...../.gg.gggg.gg./.gggggggggg./..gggddggg../.gggd..dggg./ggggd..dgggg/gggd....dggg/.gggd..dggg./..gggddggg../.gggggggggg./.gg.gggg.gg./.....gg.....',
anchor:'....gggg..../....g..g..../....gggg..../.....gg...../..gggggggg../.....gg...../.....gg...../g....gg....g/gg...gg...gg/.gg..gg..gg./..gggggggg../....gggg....',
crate:'tttttttttttt/tTsssssssTTt/tsTsssssTsst/tssTsssTssst/tsssTsTsssst/tssssTssssst/tsssTsTsssst/tssTsssTssst/tsTsssssTsst/tTsssssssTst/tttttttttttt/............',
ship:'......w...../......ww..../......www.../......wwww../......wwwww./......w...../.rr.oo.bb.nn/.rr.oo.bb.nn/tttttttttttt/.tttttttttt./..tttttttt../bbbbbbbbbbbb',
chest:'..tttttttt../.tttttttttt./tTTTTTTTTTTt/tttttyyttttt/yyyyyyyyyyyy/ttttykkytttt/ttttyyyytttt/tttttttttttt/tttttttttttt/yyyyyyyyyyyy/tTTTTTTTTTTt/............',
flag:'.T........../.Trrrr....../.Trrrrrrrr../.Trrrrrrrrr./.Trrrrrrrr../.Trrrrrrr.../.T...rrrrr../.T........../.T........../.T........../TTT........./TTTT........',
map:'sss..nnn..ss/ssssnnnnssss/sssnnNnnssss/ssrssnnnbbss/srrrssnbbbss/ssrsssbbbsss/ssssTsbbssss/sTsTsTsssTss/ssssssTsTsss/ssssssssssss/.ss..sss..s./............',
bars:'............/.........nn./.........nn./.........nn./.....yy..nn./.....yy..nn./.....yy..nn./.rr..yy..nn./.rr..yy..nn./.rr..yy..nn./wwwwwwwwwwww/............',
coin:'...yyyyyy.../..yywwyyoy../.yywyyyyyoy./.ywyyooyyoy./yywyyooyyyoy/yyyyyooyyyoy/yyyyyooyyyoy/yyyyyooyyyoy/.yyyyooyyoy./.yyyyyyyyoy./..yyooooyy../...yyyyyy...',
brain:'...mmm.mmm../..mmmmPmmmm./.mmPmmPmPmmm/.mmmPmPmmmPm/mmPmmmPmmPmm/mmmmPmPmPmmm/mPmmmmPmmmPm/.mmPmmPmPmm./.mmmmmPmmmm./..mmPmPmmm../...mm..mm.../............',
robot:'.....rr...../.....gg...../..gggggggg../.gggggggggg./.gkcckkcckg./.gkcckkcckg./.gggggggggg./.ggkwkwkwgg./..gggggggg../...dd..dd.../..ddd..ddd../............',
eye:'............/...wwwwww.../..wwwbbwww../.wwwbbbbwww./wwwbbkkbbwww/wwwbkwkkbwww/wwwbkkkkbwww/wwwbbkkbbwww/.wwwbbbbwww./..wwwbbwww../...wwwwww.../............',
bolt:'......yyyy../.....yyyy.../....yyyy..../...yyyy...../..yyyyyyy.../.....yyyo.../....yyyo..../...yyyo...../...yyo....../..yyo......./..yo......../..o.........',
flame:'.....r....../....rr....../....rrr..r../..r.rrrr.r../..rrrorrrr../.rrroorrorr./.rroooroorr./.rrooyoooor./.rrooyyoorr./..rroyyorr../...rryyrr.../....rrrr....',
leaf:'.........nnn/.....nnnnnnn/...nnnnnnNnn/..nnnnnnNnnn/.nnnnnnNnnn./.nnnnnNnnnn./.nnnnNnnnn../.nnnNnnnnn../..nNnnnnn.../..Nnnnn...../.N........../N...........',
lock:'...gggggg.../..gg....gg../..gg....gg../..gg....gg../.yyyyyyyyyy./.yyyyyyyyoy./.yyyykkyyoy./.yyyykkyyoy./.yyyyykyyoy./.yyyyyyyyoy./.yooooooooy./............',
cloud:'............/....wwww..../...wwwwwww../..wwwwwwww../.wwwwwwwwww./wwwwwwwwwwww/wwwwwwwwwwww/gwwwwwwwwwgg/.gggggggggg./..c...c...c./.c...c...c../............',
server:'dddddddddddd/dggggggggngd/dgkkkkkggrgd/dddddddddddd/dggggggggngd/dgkkkkkggngd/dddddddddddd/dggggggggygd/dgkkkkkggngd/dddddddddddd/..dd....dd../............',
terminal:'gggggggggggg/grryynnggggg/gkkkkkkkkkkg/gknkkkkkkkkg/gkknkkkkkkkg/gkkknkkkkkkg/gkknkkkkkkkg/gknkkwwwwkkg/gkkkkkkkkkkg/gggggggggggg/............/............',
wheel:'.....tt...../..t..tt..t../...tttttt.../..tt.tt.tt../..t.tttt.t../tttttyyttttt/tttttyyttttt/..t.tttt.t../..tt.tt.tt../...tttttt.../..t..tt..t../.....tt.....',
db:'...bbbbbb.../.bbcccccc bb./bbccccccccbb/bBbbbbbbbbBb/bbBBBBBBBBbb/bbbbbbbbbbbb/bBbbbbbbbbBb/bbBBBBBBBBbb/bbbbbbbbbwbb/bBbbbbbbbbBb/.bBBBBBBBBb./...bbbbbb...',
hammer:'..gggggg..../.ggggggggg../.gwggggggdd./.ggggggggdd./..dddddddd../....tt....../....tt....../....tt....../....tt....../....tt....../....TT....../....TT......',
trophy:'..yyyyyyyy../yyywyyyyoyyy/y.ywyyyyoy.y/y.ywyyyyoy.y/yyywyyyyoyyy/..yyyyyyoy../...yyyyoy.../....yyoy..../.....yy...../.....yy...../...TTTTTT.../..TTTTTTTT..',
star:'.....yy...../.....yy...../....yyyy..../....yyyy..../yyyyywyyyyyy/.yyyywyyyyo./..yyyyyyyo../...yyyyyo.../..yyyyyyyo../..yyyo.yyo../.yyo....yyo./.o........o.',
antenna:'c..........c/.c..c..c..c./c..c.rr.c..c/c..c.rr.c..c/.c..cggc..c./c....gg....c/.....gg...../....gggg..../....g..g..../...gggggg.../...g....g.../..gg....gg..',
heart:'............/.rrr....rrr./rrwrr..rrrrr/rwrrrrrrrrrr/rrrrrrrrrrrr/rrrrrrrrrrrr/.rrrrrrrrrr./..rrrrrrrr../...rrrrrr.../....rrrr..../.....rr...../............',
globe:'...bbbbbb.../..bnnnbbbb../.bnnnnnbbnb./.bnnnnbbnnb./bbbnnbbbnnnb/bbbbnbbbbnbb/bbbbnnnbbbbb/bbbbnnnnbbbb/.bbbbnnnbbb./.bbbbnnbbnb./..bbbnbbbb../...bbbbbb...',
brush:'.........TT./........TTT./.......TTT../......TTT.../.....ggT..../....ggg...../...mmg....../..mmmm....../.mmmmm....../.mmmm......./mmm........./m...........',
hourglass:'TTTTTTTTTTTT/.wwwwwwwwww./.wyyyyyyyyw./..wyyyyyyw../...wyyyyw.../....wyyw..../....wwyw..../...wwywww.../..wwwywwww../.wwyyyyyyww./.wyyyyyyyyw./TTTTTTTTTTTT',
branch:'.nn.....oo../nnnn...oooo./nnnn...oooo./.nn.....oo../.gg.....gg../.gg....gg.../.gggggggg.../.gggggg...../.gg........./.bb........./bbbb......../bbbb........',
wave:'............/............/..ccc......./.cc.cc....../cc...cc....c/c.....cc..cc/.......cccc./..bbb...cc../.bb.bb....../bb...bb....b/b.....bb..bb/.......bbbb.',
cup:'...w..w...../....w..w..../...w..w...../............/.rrrrrrrr.../.rwrrrrrrrr./.rwrrrrrr.r./.rwrrrrrr.r./.rrrrrrrrrr./..rrrrrr..../...rrrr...../.ssssssssss.',
castle:'g.g.g..g.g.g/ggggg..ggggg/ggggggggggdg/.ggg.gg.gdg./.gggggggggg./.ggkggggkgg./.ggkggggkgg./.gggggggggg./.ggggttgggg./.gggttttggg./.gggttttggg./.gggttttggg.',
crown:'y....yy....y/y....yy....y/yy..yyyy..yy/yy..yyyy..yy/yyyyyyyyyyyy/yyyyyyyyyyyy/yryybbyyyryy/yyyybbyyyyyy/yyyyyyyyyyyy/oooooooooooo/............/............',
flask:'....gggg..../.....gg...../.....ww...../.....ww...../....wwww..../...wwwwww.../...wnnnnw.../..wnnwnnnw../..wnnnnnnw../.wnnnnwnnnw./.wnnnnnnnnw./..wwwwwwww..',
grid:'wwwwwwwwwwww/wnnnwnnnwnnn/wnnnwnnnwnnn/wwwwwwwwwwww/wgggwyyywggg/wgggwyyywggg/wwwwwwwwwwww/wgggwgggwbbb/wgggwgggwbbb/wwwwwwwwwwww/wgggwgggwggg/wwwwwwwwwwww',
dice:'.wwwwwwwwww./wwwwwwwwwwgg/wwkkwwwwkkgg/wwkkwwwwkkgg/wwwwwwwwwwgg/wwwwwkkwwwgg/wwwwwkkwwwgg/wwwwwwwwwwgg/wwkkwwwwkkgg/wwkkwwwwkkgg/wwwwwwwwwwgg/.gggggggggg.',
tree:'....nnnn..../..nnnnnnnn../.nnnnnnnNnn./.nnrnnnnnnn./nnnnnnNnnrnn/nnnnnnnnnnnn/.nNnnrnnnNn./..nnnnnnnn../....TttT..../.....tt...../.....tt...../....tttt....',
plus:'............/............/.....ww...../.....ww...../.....ww...../..wwwwwwww../..wwwwwwww../.....ww...../.....ww...../.....ww...../............/............'
};
SPR.db=SPR.db.replace('cc bb','ccbb');
const HERO='....rrrr......../...rrrrrr......./...rrrrrrr....../...ssssss......./...skssks......./...ssssss......./....ssss......../...bbbbbb......./..bbbbbbbbs....../..sbbyybb......../..sbbbbbb......../....BBBB......../....BBBB......../....T..T......../...TT..TT.......';
const pose=(from,rows)=>{const a=HERO.split('/');rows.forEach((r,i)=>a[from+i]=r);return a.join('/')};
const POSES={hero:HERO,heroBlink:pose(4,['...ssssss.......']),heroA:pose(13,['...T....T.......','..TT....TT......']),heroB:pose(13,['.....TT.........','....TTTT........']),
heroUp:pose(6,['.s..ssss..s.....','.sbbbbbbbbs.....','..bbbbbbbb......','...bbyybb.......','...bbbbbb.......','....BBBB........','...BB..BB.......','...T....T.......','................'])};
const cache={};
const art={};
function sprite(name){
  if(cache[name])return cache[name];
  const R=(POSES[name]||SPR[name]||SPR.star).split('/'),h=R.length,w=Math.max(...R.map(r=>r.length)),c=document.createElement('canvas');
  c.width=w+2;c.height=h+2;const x=c.getContext('2d'),on=(i,j)=>R[j]&&R[j][i]&&PAL[R[j][i]];
  for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){
    const f=on(i,j)||((on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1))&&PAL.k);
    if(f){x.fillStyle=f;x.fillRect(i+1,j+1,1,1)}
  }
  art[name]=c;return cache[name]=c.toDataURL();
}
