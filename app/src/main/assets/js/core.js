'use strict';
const DAY=180, KEY='warsha-v1';
const fresh=()=>({v:1,coins:150,ideas:3,rep:0,lv:1,xp:0,day:1,t:0,mats:{},inv:{},custom:{},nc:1,known:{},made:{},up:{},staff:{},shelf:[],cust:[],comm:[],log:[],orders:[],gigs:[],res:{cone:1,peony:1,twist:1,ring:1},
  trend:{c:'red',f:null},ev:'none',miss:0,ach:{},best:{},today:{in:0,out:0,sold:0},fest:0,tested:{},seen:0,last:Date.now(),
  stats:{made:0,sold:0,served:0,earned:0,invented:0,secrets:0,shows:0,five:0,wins:0,orders:0,master:0,batches:0,bought:0,perfect:0,duds:0},
  set:{snd:1,mus:1,vib:1,q:-1}});
let S=fresh();
const rnd=(a,b)=>a+Math.random()*(b-a), irnd=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(Math.random()*a.length)];
const wpick=a=>{let s=a.reduce((t,e)=>t+e.w,0)*Math.random();for(const e of a)if((s-=e.w)<=0)return e;return a[0];};
const fmt=n=>{n=Math.round(n);return n>=1e6?(n/1e6).toFixed(2)+'م':n>=1e5?Math.round(n/1e3)+'ألف':n.toLocaleString('en-US');};
const up=k=>S.up[k]||0, ev=()=>EVENTS.find(e=>e.id===S.ev)||EVENTS[0];
const getR=id=>RMAP[id]||S.custom[id];
const known=()=>RECIPES.filter(r=>S.known[r.id]), knownCount=()=>RECIPES.reduce((n,r)=>n+(S.known[r.id]?1:0),0);
const allMine=()=>[...known(),...Object.values(S.custom)];
const stock=id=>(S.inv[id]||[0,0,0,0]).reduce((a,b)=>a+b,0);
const mastery=id=>{const n=S.made[id]||0;return n>=60?3:n>=25?2:n>=8?1:0;};
const need=l=>Math.round(50*Math.pow(l,1.66+l*.007));
const trendy=d=>d.c.includes(S.trend.c)||(S.trend.f&&d.f.includes(S.trend.f));
function value(id){const r=getR(id);let v=baseValue(r.d);if(r.custom)v*=.5+.8*r.score/100;return v*(1+Math.min(.35,S.rep/9000));}
const market=id=>value(id)*(trendy(getR(id).d)?1.25:1)*(ev().pay||1)*((ev().cols||[]).some(c=>getR(id).d.c.includes(c))?1.25:1);
const batchN=()=>3+up('bench')*2, cap=()=>40+up('store')*40, shelves=()=>3+up('shelf');
const slotsC=()=>up('lab')<1?2:3, slotsF=()=>1+Math.min(3,Math.ceil(up('lab')*.7));
const upCost=k=>Math.round(UPS[k].c*Math.pow(UPS[k].k,up(k))/5)*5;
const matPrice=k=>Math.max(1,Math.round(MATS[k].pr*(ev().mat||1)*10)/10);
const has=id=>!!S.staff[id];

function save(){S.last=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function merge(o){const f=fresh();for(const k of['stats','set'])o[k]={...f[k],...o[k]};return{...f,...o};}
function load(){try{const j=localStorage.getItem(KEY);if(j)S=merge(JSON.parse(j));}catch(e){S=fresh();}
  S.cust=S.cust.filter(c=>c.days&&getR(c.ref)); // الحفظ القديم: زباين بلا موعد
  for(const r of RECIPES)if(!r.secret&&r.lv<=S.lv)S.known[r.id]=1; if(!S.orders.length&&S.day===1&&S.lv<2)newOrders();}

const Ev={};const on=(n,f)=>{(Ev[n]=Ev[n]||[]).push(f);};const fire=(n,...a)=>(Ev[n]||[]).forEach(f=>f(...a));

function earn(n,sale=1){n=Math.round(n);S.coins+=n;S.stats.earned+=n;S.today.in+=n;}
function spend(n){n=Math.ceil(n);if(S.coins<n)return false;S.coins-=n;S.today.out+=n;return true;}
function rep(n){S.rep=Math.max(0,S.rep+(n>0?n*(1+up('ads')*.15):n));}
function gainXP(n){S.xp+=n;let o=[];while(S.lv<40&&S.xp>=need(S.lv)){S.xp-=need(S.lv);S.lv++;S.ideas+=2;const nr=RECIPES.filter(r=>r.lv===S.lv);nr.forEach(r=>S.known[r.id]=1);o.push(...nr);fire('level',nr);}}

// ---------- مواد ----------
const missing=(d,n)=>Object.entries(ingredients(d)).map(([k,c])=>[k,Math.max(0,c*n-(S.mats[k]||0))]).filter(e=>e[1]);
const costList=l=>Math.ceil(l.reduce((s,[k,n])=>s+matPrice(k)*n,0));
function buy(list,quiet){const c=costList(list);if(!spend(c))return false;for(const[k,n]of list){S.mats[k]=(S.mats[k]||0)+n;S.stats.bought+=n;}return true;}
function take(d,n){for(const[k,c]of Object.entries(ingredients(d)))S.mats[k]-=c*n;}

// ---------- تصنيع ----------
// sc: علامة الشغل 0..100
function finish(id,sc,n=batchN(),worker){
  const r=getR(id);let s=sc+up('press')*4+mastery(id)*4, q=s>=93?3:s>=74?2:s>=45?1:0;
  if(q<3&&Math.random()<up('dry')*.07)q++;
  let pf=r.custom?(100-r.stab)*.005+.02:.06; pf*=Math.pow(.78,up('safe'))*(has('s3')?.5:1);
  let bad=0;for(let i=0;i<n;i++)if(Math.random()<pf)bad++; if(bad>=n)bad=n-1;const ok=n-bad;
  (S.inv[id]=S.inv[id]||[0,0,0,0])[q]+=ok; S.made[id]=(S.made[id]||0)+ok; S.stats.made+=ok;S.stats.batches++;S.stats.duds+=bad;if(q===3)S.stats.master+=ok;S.best[id]=Math.max(S.best[id]??0,q);
  gainXP((3+baseValue(r.d)*.16*ok)*(worker?.5:1)); return{q,ok,bad};
}
function takeStock(id,n){ // من الأحسن للأقل
  const a=S.inv[id];if(!a)return[];const o=[];for(let q=3;q>=0&&n>0;q--)while(a[q]>0&&n>0){a[q]--;n--;o.push(q);}return o;}
const avgQM=(id,n)=>{const a=[...(S.inv[id]||[0,0,0,0])];let s=0,c=0;for(let q=3;q>=0;q--)while(a[q]>0&&c<n){a[q]--;s+=QM[q];c++;}return c?s/c:0;};

// ---------- زباين ----------
function matchW(w,d,id){let m=0,t=0;const c=(k,v)=>{if(w[k]){t+=v;if(k==='id'?w.id===id:k==='t'?d.t===w.t:k==='c'?d.c.includes(w.c):k==='f'?d.f.includes(w.f):d.p===w.p)m+=v;}};c('id',3);c('t',2);c('c',1.5);c('f',1.5);c('p',1.5);return t?m/t:0;}
function newCust(){const pool=known().filter(r=>r.lv>=S.lv-9);const st=allMine().filter(r=>stock(r.id));const r=st.length&&Math.random()<.5?pick(st):pick(pool.length?pool:known());const d=r.d,w={};
  const k=Math.random();
  if(k<.2)w.id=r.id;else if(k<.45){w.t=d.t;}else if(k<.7){w.t=d.t;w.c=pick(d.c);}else if(k<.85&&d.f.length){w.f=pick(d.f);if(Math.random()<.4)w.c=pick(d.c);}else if(TYPES[d.t].air&&Math.random()<.6){w.p=d.p;}else w.c=pick(d.c);
  const mood=irnd(0,2),days=irnd(1,2);const n=Math.random()<.5?1:irnd(1,Math.min(5,2+Math.floor(S.lv/6)));
  S.cust.push({who:pick(PEOPLE),occ:pick(OCC),w,n,mood,days,ref:r.id,exp:S.day+1,k:Math.random().toString(36).slice(2,9)});fire('cust');}
const wText=w=>{if(w.id)return`بدي «${getR(w.id)?.name||'؟'}» بالاسم`;const a=[];if(w.t)a.push(TYPES[w.t].n);else a.push('شي');if(w.p)a.push(`شكله ${PATS[w.p].n}`);if(w.c)a.push(`فيه ${COLORS[w.c].n}`);if(w.f)a.push(`مع ${FX[w.f].n}`);return'بدي '+a.join(' ');};
const HAG=[{n:'سعر أخوي',m:.9},{n:'سعر السوق',m:1.12},{n:'سعر غالي',m:1.45}];
// الطلب الخاص: اتفاق على السعر هلق، والتسليم بعد يوم أو يومين
const COMM=5;
const hagChance=(c,h)=>h?clamp([1,.8,.42][h]+[-.16,0,.18][c.mood]+Math.min(.12,S.rep/6000),0,1):1;
const dealPay=(c,h)=>Math.round(market(c.ref)*c.n*HAG[h].m*1.25);
function accept(c,h){if(S.comm.length>=COMM)return{full:true};
  if(Math.random()>=hagChance(c,h)){c.no=(c.no||0)+1;if(c.no>=3){S.cust=S.cust.filter(x=>x!==c);return{gone:true};}return{};}
  S.cust=S.cust.filter(x=>x!==c);const o={k:c.k,who:c.who,occ:c.occ,w:c.w,n:c.n,ref:c.ref,h,pay:dealPay(c,h),due:S.day+c.days};S.comm.push(o);return{ok:true,o};}
const fits=o=>allMine().filter(r=>matchW(o.w,r.d,r.id)>=1);
const commHave=o=>fits(o).reduce((m,r)=>Math.max(m,stock(r.id)),0);
const commPay=(o,id)=>Math.round(o.pay*avgQM(id,o.n));
function giveComm(o,id){if(!S.comm.includes(o)||stock(id)<o.n||matchW(o.w,getR(id).d,id)<1)return 0;const pay=commPay(o,id);takeStock(id,o.n);earn(pay);S.stats.sold+=o.n;S.today.sold+=o.n;S.stats.served++;rep([6,4,2][o.h]);gainXP(6+pay*.2);S.comm=S.comm.filter(x=>x!==o);return pay;}

// المارّة: بيتفرّجو عالرفوف، يا بيشترو يا بيمشو
function note(id,n,p){S.log.unshift({who:pick(PEOPLE),name:getR(id).name,n,p});S.log.length=Math.min(S.log.length,5);}
function walkin(){const a=S.shelf.filter(s=>stock(s.id)>0);if(!a.length)return;const s=pick(a),r=getR(s.id);
  if(Math.random()<clamp(.85/Math.pow(s.m,2.4),.08,.95)*(trendy(r.d)?1.15:.92)){const n=Math.min(stock(s.id),wpick([{v:1,w:6},{v:2,w:3},{v:3,w:1}]).v);const p=Math.round(market(s.id)*avgQM(s.id,n)*n*s.m);takeStock(s.id,n);earn(p);S.stats.sold+=n;S.today.sold+=n;rep(.4);gainXP(1+p*.12);note(s.id,n,p);fire('walk',s.id,p);}
  else{note(s.id,0,0);fire('walk',s.id,0);}}

// ---------- طلبيات وعروض ----------
function refVal(){const a=known().filter(r=>r.lv>=S.lv-6);return a.reduce((s,r)=>s+value(r.id),0)/Math.max(1,a.length);}
const CLIENTS=['صالة الياسمين','مدرسة الحي','نادي الفرات','مطعم السطح','مخيّم الصيف','لجنة العيد','فندق القلعة','ملاهي المدينة'];
function newOrders(){while(S.orders.length<3+(up('roof')>2?1:0)){const pool=known().filter(r=>r.lv>=S.lv-7&&!S.orders.some(o=>o.id===r.id));if(!pool.length)break;const r=pick(pool),n=irnd(4,7+Math.floor(S.lv*.8)),mq=S.lv<4?0:irnd(0,S.lv>14?2:1);
  S.orders.push({id:r.id,n,mq,due:S.day+irnd(1,3),pay:Math.round(value(r.id)*n*(1.2+mq*.25)/5)*5,who:pick(CLIENTS)});}}
const orderHave=o=>(S.inv[o.id]||[0,0,0,0]).reduce((s,n,q)=>s+(q>=o.mq?n:0),0);
function deliver(o){if(orderHave(o)<o.n)return false;let n=o.n;const a=S.inv[o.id];for(let q=o.mq;q<4&&n;q++){const k=Math.min(n,a[q]);a[q]-=k;n-=k;}earn(o.pay);S.stats.orders++;S.stats.sold+=o.n;S.today.sold+=o.n;rep(8);gainXP(10+o.pay*.24);S.orders=S.orders.filter(x=>x!==o);return true;}
function newGigs(){S.gigs=S.gigs.filter(g=>g.due>=S.day);const vs=VENUES.map((v,i)=>i).filter(i=>VENUES[i].lv<=S.lv);if(!vs.length)return;
  const cs=Object.keys(COLORS).filter(c=>MATS['c_'+c].lv<=S.lv);
  while(S.gigs.length<Math.min(2,vs.length+1)){const v=vs[vs.length-1-Math.min(vs.length-1,irnd(0,2))],V=VENUES[v];const a=pick(cs);let b=pick(cs);if(b===a)b=cs[(cs.indexOf(a)+1)%cs.length];
    S.gigs.push({v,b:V.b,cols:[a,b],due:S.day+irnd(2,4),pay:Math.round(refVal()*V.b*1.45*(1+up('roof')*.12)/10)*10});}
  if(S.day%5===0)S.fest=S.day;}
function scoreShow(plan,g){const it=Object.entries(plan).map(([k,v])=>({b:+k.split('_')[0],...v}));if(!it.length)return null;
  const beats=new Set(it.map(i=>i.b)).size,last=Math.floor(g.b*.75);const pw=i=>getR(i.id).d.w*(TYPES[getR(i.id).d.t].base>30?1.5:1);
  const f=it.filter(i=>i.b>=last).reduce((s,i)=>s+pw(i),0)/(g.b-last),o=it.filter(i=>i.b<last).reduce((s,i)=>s+pw(i),0)/last||1;
  const p={cov:Math.min(1,beats/(g.b*.8)),div:Math.min(1,new Set(it.map(i=>i.id)).size/Math.min(8,3+g.b/4)),col:Math.min(1,it.filter(i=>getR(i.id).d.c.some(c=>g.cols.includes(c))).length/it.length/.7),fin:clamp(f/o/1.6,0,1),q:it.reduce((s,i)=>s+(i.q??1),0)/it.length/3*.6+.4};
  const t=25*p.cov+20*p.div+20*p.col+20*p.fin+15*p.q;return{p,t:Math.round(t),st:t>=90?5:t>=76?4:t>=60?3:t>=42?2:1};}

// ---------- الوقت ----------
let cAcc=0,wAcc=0;
function tick(dt){S.t+=dt;const rate=(ev().cust||1)*(1+up('front')*.1)*(1+Math.min(.5,S.rep/3000));
  cAcc+=dt*rate;if(cAcc>26){cAcc=rnd(-3,3);if(S.cust.length<3+Math.floor(up('front')/3))newCust();}
  wAcc+=dt*rate*(has('s2')?1.4:1);if(wAcc>7){wAcc=0;walkin();}
  for(const s of STAFF)if(s.r==='maker'&&has(s.id)){const w=S.staff[s.id];if(!w.rec||w.off||!getR(w.rec))continue;
    if(!w.on){const m=missing(getR(w.rec).d,batchN());if(m.length&&up('buyer')&&S.coins>costList(m)*1.5)buy(m);if(!missing(getR(w.rec).d,batchN()).length&&stock(w.rec)<(w.lim||60)){take(getR(w.rec).d,batchN());w.on=1;w.p=0;}}
    else{w.p+=dt;if(w.p>=s.sec){w.on=0;w.p=0;const r=finish(w.rec,[60,78,90][s.q],batchN(),1);fire('worker',s,w.rec,r);}}}
  if(S.t>=DAY)endDay();}
function endDay(){let wages=0;for(const s of STAFF)if(has(s.id))wages+=s.wage;let paid=true;if(wages){if(!spend(wages)){paid=false;}}
  for(const id in S.staff)S.staff[id].off=!paid;
  let insp='';if(ev().insp){const k=up('safe')+(has('s3')?2:0),nd=Math.min(5,1+Math.floor(S.lv/6));if(k>=nd){rep(30);insp=`المفتّش انبسط من السلامة عندك (${k}/${nd}). السمعة طلعت.`;}else{const f=Math.min(Math.floor(S.coins*.1),S.lv*25);S.coins-=f;S.today.out+=f;rep(-15);insp=`المفتّش ما عجبه الوضع: بده سلامة ${nd} وعندك ${k}. غرامة ${fmt(f)}.`;}}
  const lost=S.orders.filter(o=>o.due<=S.day).length;S.orders=S.orders.filter(o=>o.due>S.day);if(lost)rep(-4*lost);
  const late=S.comm.filter(o=>o.due<=S.day).map(o=>o.who);S.comm=S.comm.filter(o=>o.due>S.day);if(late.length)rep(-4*late.length);
  const br=up('branch')*350;if(br)earn(br);
  const rp={br,...S.today,day:S.day,wages,paid,insp,lost,late};S.day++;S.t=0;S.today={in:0,out:0,sold:0};S.cust=S.cust.filter(c=>c.exp>=S.day);
  S.ev=S.day<3?'none':wpick(EVENTS).id;const cs=Object.keys(COLORS).filter(c=>MATS['c_'+c].lv<=S.lv),fs=Object.keys(FX).filter(c=>MATS['f_'+c].lv<=S.lv);S.trend={c:pick(cs),f:fs.length&&Math.random()<.6?pick(fs):null};
  newOrders();newGigs();save();fire('day',rp);}
function offline(){const m=(Date.now()-S.last)/6e4;if(m<5)return null;const n=Math.min(m,480)/5;const c0=S.coins,s0=S.stats.sold;for(let i=0;i<n;i++)walkin();return S.coins>c0?{m:Math.round(m),c:S.coins-c0,n:S.stats.sold-s0}:null;}

// ---------- مختبر ----------
const resKey=k=>k, resCost=(k)=>PATS[k]?1+Math.ceil((PLV[k]||1)/3):1+Math.ceil(MATS['f_'+k].lv/3), resLv=k=>PATS[k]?PLV[k]:MATS['f_'+k].lv;
function labTest(d){const c=costOf(d);if(!spend(c))return null;const k=dkey(d),hit=RKEY[k],r=evalDesign(d,up('lab')*1.5);let idea=0,secret=null,kn=null;
  if(!S.tested[k]){S.tested[k]=1;if(r.score>=55)idea=1;}
  if(hit){if(!S.known[hit.id]&&hit.secret){S.known[hit.id]=1;S.stats.secrets++;idea+=3;secret=hit;gainXP(60+S.lv*20);}else kn=hit;}
  S.ideas+=idea;gainXP(4+S.lv);return{...r,idea,secret,kn,c};}
function labSave(d,name,r){const id='x'+S.nc++;S.custom[id]={id,name,d,custom:1,score:r.score,stab:r.stab,beauty:r.beauty,wow:r.wow,perfect:r.perfect};S.stats.invented++;if(r.perfect)S.stats.perfect++;gainXP(20+S.lv*6);save();return id;}
const code=d=>{const T=Object.keys(TYPES),P=Object.keys(PATS),C=Object.keys(COLORS),F=Object.keys(FX),h=n=>n.toString(36);return'W1-'+h(T.indexOf(d.t))+h(P.indexOf(d.p))+d.w+(d.cd||3)+(d.fd||0)+(d.glue||1)+'-'+d.c.map(c=>h(C.indexOf(c))).join('')+'-'+d.f.map(c=>h(F.indexOf(c))).join('');};
function decode(s){const m=/^W1-([0-9a-z])([0-9a-z])([1-5])([1-5])([0-5])([1-5])-([0-9a-d]{1,3})-([0-9a-f]{0,4})$/.exec(s.trim().toLowerCase().replace('w1','W1'));if(!m)return null;const i=c=>parseInt(c,36),T=Object.keys(TYPES)[i(m[1])],P=Object.keys(PATS)[i(m[2])];if(!T||!TYPES[T].pats.includes(P))return null;
  const u=a=>[...new Set(a)];return{t:T,p:P,w:+m[3],cd:+m[4],fd:+m[5]||3,glue:+m[6],c:u([...m[7]].map(c=>Object.keys(COLORS)[i(c)])),f:u([...m[8]].map(c=>Object.keys(FX)[i(c)]))};}

// ---------- كود الحفظ ----------
// الكود بيجي من برّا، فمنبني الحفظ من جديد حقل حقل وما منقبل إلا قيم بتعرفها اللعبة
function cleanSave(o){
  if(!o||typeof o!=='object'||!Number.isFinite(o.lv)||!Number.isFinite(o.day))return null;
  const f=fresh(),nm=(v,a,b,d=a)=>Number.isFinite(v)?clamp(v,a,b):d,it=(v,a,b,d)=>Math.floor(nm(v,a,b,d)),ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{},ar=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object').slice(0,60):[],own=(t,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(t,k),B=1e12;
  const list=(v,t,n)=>[...new Set((Array.isArray(v)?v:[]).filter(k=>own(t,k)))].slice(0,n);
  for(const[k,a,b]of[['coins',0,B],['ideas',0,1e6],['rep',0,1e9],['xp',0,B],['t',0,DAY-1]])f[k]=nm(o[k],a,b);
  f.lv=it(o.lv,1,40);f.day=it(o.day,1,1e6);f.miss=it(o.miss,0,MISS.length);f.fest=it(o.fest,0,1e6);
  const kn=ob(o.known);for(const r of RECIPES)if(kn[r.id]||!r.secret&&r.lv<=f.lv)f.known[r.id]=1;
  let mx=0;for(const[id,r]of Object.entries(ob(o.custom)).slice(0,500)){if(!/^x\d{1,6}$/.test(id)||!r||typeof r!=='object')continue;const d=ob(r.d);if(!own(TYPES,d.t)||!TYPES[d.t].pats.includes(d.p))continue;const c=list(d.c,COLORS,3);if(!c.length)continue;
    f.custom[id]={id,name:String(r.name||'').slice(0,22)||'اختراع',d:{t:d.t,p:d.p,c,f:list(d.f,FX,4),w:it(d.w,1,5),cd:it(d.cd,1,5,3),fd:it(d.fd,1,5,3),glue:it(d.glue,1,5,2)},custom:1,score:nm(r.score,0,100),stab:nm(r.stab,0,100),beauty:nm(r.beauty,0,100),wow:nm(r.wow,0,100),perfect:!!r.perfect};mx=Math.max(mx,+id.slice(1));}
  f.nc=Math.max(mx+1,it(o.nc,1,1e6));
  const ok=id=>own(RMAP,id)||own(f.custom,id);
  for(const[k,v]of Object.entries(ob(o.mats)))if(own(MATS,k))f.mats[k]=it(v,0,1e6);
  for(const[k,v]of Object.entries(ob(o.inv)))if(ok(k)&&Array.isArray(v))f.inv[k]=[0,1,2,3].map(i=>it(v[i],0,1e6));
  for(const[k,v]of Object.entries(ob(o.made)))if(ok(k))f.made[k]=it(v,0,1e9);
  for(const[k,v]of Object.entries(ob(o.best)))if(ok(k))f.best[k]=it(v,0,3);
  for(const[k,v]of Object.entries(ob(o.up)))if(own(UPS,k))f.up[k]=it(v,0,UPS[k].max);
  for(const s of STAFF){const w=ob(o.staff)[s.id];if(w&&typeof w==='object')f.staff[s.id]={rec:ok(w.rec)?w.rec:null,p:nm(w.p,0,s.sec),on:w.on&&ok(w.rec)?1:0,off:!!w.off};}
  for(const k of Object.keys(ob(o.res)))if(own(PATS,k)||own(FX,k))f.res[k]=1;
  for(const k of Object.keys(ob(o.tested)).slice(0,5000))if(/^[a-z.|]{3,80}$/.test(k))f.tested[k]=1;
  for(const k of Object.keys(ob(o.ach)))if(own(ACH,k)&&/^\d+$/.test(k))f.ach[k]=1;
  f.shelf=ar(o.shelf).filter((s,i,a)=>ok(s.id)&&a.findIndex(x=>x.id===s.id)===i).map(s=>({id:s.id,m:nm(s.m,.7,2,1)})).slice(0,3+(f.up.shelf||0));
  f.orders=ar(o.orders).filter(r=>own(RMAP,r.id)&&CLIENTS.includes(r.who)).map(r=>({id:r.id,n:it(r.n,1,100),mq:it(r.mq,0,3),due:it(r.due,1,1e6),pay:it(r.pay,0,1e8),who:r.who}));
  f.gigs=ar(o.gigs).filter(g=>VENUES[g.v]&&Array.isArray(g.cols)&&list(g.cols,COLORS,2).length===2).map(g=>({v:it(g.v,0,VENUES.length-1),b:it(g.b,4,40),cols:list(g.cols,COLORS,2),due:it(g.due,1,1e6),pay:it(g.pay,0,1e8)}));
  f.comm=ar(o.comm).filter(c=>/^[a-z0-9]{1,12}$/.test(c.k)&&PEOPLE.includes(c.who)&&OCC.includes(c.occ)&&ok(c.ref)).slice(0,COMM).map(c=>{const w={},q=ob(c.w);if(ok(q.id))w.id=q.id;for(const[k,t]of[['t',TYPES],['p',PATS],['c',COLORS],['f',FX]])if(own(t,q[k]))w[k]=q[k];return{k:c.k,who:c.who,occ:c.occ,w,n:it(c.n,1,10),ref:c.ref,h:it(c.h,0,2),pay:it(c.pay,0,1e8),due:it(c.due,1,1e6)};}).filter(c=>Object.keys(c.w).length);
  const tr=ob(o.trend);f.trend={c:own(COLORS,tr.c)?tr.c:'red',f:own(FX,tr.f)?tr.f:null};f.ev=EVENTS.some(e=>e.id===o.ev)?o.ev:'none';
  for(const k in f.stats)f.stats[k]=it(ob(o.stats)[k],0,B);for(const k in f.today)f.today[k]=nm(ob(o.today)[k],0,B);
  return f;}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
async function pipe(u,z){const r=new Blob([u]).stream().pipeThrough(z).getReader(),o=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>4e6)throw Error('big');o.push(value);}const a=new Uint8Array(n);let i=0;for(const c of o){a.set(c,i);i+=c.length;}return a;}
// WSZ مضغوط، WSP بلا ضغط (متصفحات قديمة). بعدها بصمة لنكشف الكود الناقص
async function saveCode(){const{set,cust,log,seen,last,...o}=S;const u=new TextEncoder().encode(JSON.stringify(o));let t='WSP',b;if(window.CompressionStream)try{b=b64(await pipe(u,new CompressionStream('deflate')));t='WSZ';}catch(e){}b=b||b64(u);return`${t}-${hash(b).toString(36)}-${b}`;}
async function readCode(s){const m=/^(WSZ|WSP)-([0-9a-z]+)-([\w-]+)$/.exec(String(s||'').replace(/\s+/g,''));if(!m)return{err:'هاد مو كود حفظ.'};if(m[3].length>2e6||hash(m[3]).toString(36)!==m[2])return{err:'الكود ناقص أو متغيّر. انسخه كامل وجرّب مرة تانية.'};
  if(m[1]==='WSZ'&&!window.DecompressionStream)return{err:'المتصفح هون قديم. حدّثه وجرّب مرة تانية.'};
  try{let u=unb64(m[3]);if(m[1]==='WSZ')u=await pipe(u,new DecompressionStream('deflate'));const o=cleanSave(JSON.parse(new TextDecoder().decode(u)));return o?{o}:{err:'الكود مو مظبوط.'};}catch(e){return{err:'الكود مو مظبوط.'};}}
function applySave(o){o.set=S.set;S=o;save();}
