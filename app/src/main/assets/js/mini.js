'use strict';
// الشغل بالإيد: خلط، كبس، تركيب، فتيل
const Mini=(()=>{
  let root,raf,dead,score,rec,done;
  const steps=['الخلط','الكبس','التركيب','الفتيل'];
  const wide=()=>1+up('press')*.12;
  function shell(i,title,hint,body,btn){root.innerHTML=`<header class="mh"><button class="ib" data-m="quit" aria-label="خروج">${I.x}</button><b>${rec.name}</b><span>${batchN()} قطع</span></header>
    <ol class="steps">${steps.map((s,j)=>`<li class="${j<i?'d':j===i?'on':''}">${s}${j<i?`<i>${score[j]}</i>`:''}</li>`).join('')}</ol>
    <div class="mb"><h2>${title}</h2><p>${hint}</p>${body}</div>${btn||''}`;root.querySelector('[data-m=quit]').onclick=()=>{end(null);};}
  const loop=f=>{let l=performance.now();const g=t=>{if(dead)return;const raw=Math.max(.001,(t-l)/1000),dt=Math.min(.05,raw);l=t;if(f(dt,raw)!==false)raf=requestAnimationFrame(g);};raf=requestAnimationFrame(g);};
  function next(v){score.push(Math.round(clamp(v,0,100)));Snd.play(v>=85?'bell':'ok');buzz(v>=85?30:12);const fl=document.createElement('div');fl.className='flash';fl.textContent=v>=92?'مية مية!':v>=75?'شغل نضيف':v>=50?'ماشي الحال':'بدها إعادة نظر';root.querySelector('.mb').append(fl);
    const k=score.length;setTimeout(()=>{if(dead)return;k===1?press():k===2?assemble():k===3?fuse():end(Math.round(score.reduce((a,b)=>a+b)/4));},750);}
  function end(v){dead=true;cancelAnimationFrame(raf);root.remove();done(v,score);}
  const cols=()=>[...rec.d.c.map(c=>COLORS[c].x),...(rec.d.c.length<2?['#6b5a55']:[])];

  function mix(){const cs=cols();const dots=Array.from({length:70},(_,i)=>({a:Math.random()*6.283,r:Math.sqrt(Math.random())*92,c:cs[i%cs.length],s:4+Math.random()*6}));dots.forEach(d=>{d.a=(cs.indexOf(d.c)/cs.length+Math.random()/cs.length)*6.283;});
    shell(0,'حرّك الخلطة','لفّ بإصبعك جوّا الجرن، وخلّي السرعة بالخضرا.',`<div class="gauge"><span class="zone"></span><i></i></div><svg class="bowl" viewBox="-140 -140 280 280"><circle r="132" fill="#a85d2c" stroke="${INK}" stroke-width="5"/><circle r="110" fill="#f9e7bd" stroke="${INK}" stroke-width="3"/><g id="mx">${dots.map(d=>`<circle r="${d.s.toFixed(1)}" fill="${d.c}"/>`).join('')}</g><g id="ps"><circle r="19" fill="#c67a35" stroke="${INK}" stroke-width="4"/><circle r="8" fill="#e6a868"/></g></svg><div class="prog"><i></i></div>`);
    const sv=root.querySelector('.bowl'),el=[...root.querySelectorAll('#mx circle')],ps=root.querySelector('#ps'),nd=root.querySelector('.gauge i'),pr=root.querySelector('.prog i'),zn=root.querySelector('.zone');
    const mid=7,hw=2.3*wide(),mx=14;zn.style.right=(mid-hw)/mx*100+'%';zn.style.width=hw*2/mx*100+'%';
    let la=null,w=0,acc=0,t=0,p=0,good=0,px=60,py=0;
    const mv=e=>{const b=sv.getBoundingClientRect(),x=(e.clientX-b.x)/b.width*280-140,y=(e.clientY-b.y)/b.height*280-140,r=Math.hypot(x,y)||1,k=Math.min(1,88/r);px=x*k;py=y*k;const a=Math.atan2(y,x);if(la!==null){let d=a-la;d=Math.atan2(Math.sin(d),Math.cos(d));if(r>14)acc+=d;}la=a;};
    sv.onpointerdown=e=>{sv.setPointerCapture(e.pointerId);la=null;mv(e);};sv.onpointermove=e=>{if(e.buttons)mv(e);};sv.onpointerup=()=>la=null;
    let tk=0;loop((dt,raw)=>{const v=acc/raw;acc=0;w+=(v-w)*Math.min(1,raw*6);const sp=Math.abs(w);if(p>0||sp>1)t+=dt;const inz=Math.abs(sp-mid)<hw;if(sp>1.5)p+=dt;if(inz)good+=dt;if((tk+=dt*sp)>3){tk=0;Snd.play('tap');}
      nd.style.right=clamp(sp/mx*100,0,100)+'%';pr.style.width=clamp(p/4.5*100,0,100)+'%';ps.setAttribute('transform',`translate(${px} ${py})`);
      dots.forEach((d,i)=>{const pull=w*dt*(.35+.65*(1-Math.abs(d.r-60)/100));d.a+=pull*(.6+(i%7)*.1);d.r=clamp(d.r+Math.sin(d.a*3+i)*dt*sp*2.2,3,100);el[i].setAttribute('cx',(Math.cos(d.a)*d.r).toFixed(1));el[i].setAttribute('cy',(Math.sin(d.a)*d.r).toFixed(1));});
      if(p>=4.5){next(good/Math.max(.1,p-.45)*104);return false;}});}

  function press(){const cs=[...cols(),'#8a7468'].slice(0,3);while(cs.length<3)cs.push('#8a7468');let l=0,h=0,on=false,sp=0,sum=0,lock=false,tgt=0;
    shell(1,'اكبس الطبقات','ضلّ ضاغط، واترك لما توصل الطبقة للخط.',`<svg class="tube" viewBox="0 0 220 330"><path d="M60 20v290h100V20" fill="#f9e7bd" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g id="ly"></g><rect id="tz" x="50" width="120" fill="#36a052" opacity=".55"/><path id="tl" stroke="${INK}" stroke-width="3" stroke-dasharray="7 5"/><g id="pl"><rect x="66" y="-16" width="88" height="16" fill="#8d8791" stroke="${INK}" stroke-width="4"/><rect x="102" y="-240" width="16" height="224" fill="#bdb7bd" stroke="${INK}" stroke-width="4"/></g></svg>`,`<button class="btn big" id="hold">اضغط باستمرار</button>`);
    const ly=root.querySelector('#ly'),tz=root.querySelector('#tz'),tl=root.querySelector('#tl'),pl=root.querySelector('#pl'),b=root.querySelector('#hold');let base=307;
    const hw=7*wide();const setT=()=>{tgt=62+Math.random()*28;const y=base-tgt;tz.setAttribute('y',y-hw);tz.setAttribute('height',hw*2);tl.setAttribute('d',`M44 ${y}h132`);ly.insertAdjacentHTML('beforeend',`<rect x="63" width="94" fill="${cs[l]}" stroke="${INK}" stroke-width="2"/>`);h=0;sp=0;};setT();
    const dn=e=>{e.preventDefault();if(!lock)on=true;},upf=()=>{if(!on)return;on=false;if(h<6)return;lock=true;const er=Math.abs(h-tgt);const sc=er<hw?100-er/hw*14:86-(er-hw)*3.2;sum+=clamp(sc,0,100);Snd.play('thud');buzz(20);base-=h;l++;if(l>=3){tz.remove();next(sum/3);}else setTimeout(()=>{if(!dead){lock=false;setT();}},320);};
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);dn(e);};b.onpointerup=b.onpointercancel=upf;b.oncontextmenu=e=>e.preventDefault();
    loop(dt=>{if(l>=3)return false;if(on){sp=Math.min(95,sp+dt*85);h=Math.min(100,h+(22+sp)*dt);}const r=ly.lastElementChild;r.setAttribute('y',base-h);r.setAttribute('height',Math.max(0,h));pl.setAttribute('transform',`translate(0 ${base-h-(on?0:14)})`);});}

  function assemble(){const T=TYPES[rec.d.t].parts;const L=[];if(T.stick)L.push(['عود الخيزران','#c98a5b']);if(T.base)L.push(['القاعدة','#a85d2c']);L.push([T.ball?'القشرة الكروية':T.rice?'ورق الرز':'أنبوب الكرتون','#d9b27c'],['الدفشة','#6b5a55'],['نجوم '+COLORS[rec.d.c[0]].n,COLORS[rec.d.c[0]].x]);if(rec.d.f[0])L.push([FX[rec.d.f[0]].m,'#7ccabf']);if(rec.d.c[1]&&L.length<6)L.push(['نجوم '+COLORS[rec.d.c[1]].n,COLORS[rec.d.c[1]].x]);L.push(['الورق الملوّن',RED]);
    shell(2,'ركّب بالترتيب','احفظ الترتيب من تحت لفوق.',`<div class="stack2">${L.map((x,i)=>`<div class="lay" style="--c:${x[1]}"><b>${i+1}</b>${x[0]}</div>`).reverse().join('')}</div><div class="parts"></div>`);
    const st=root.querySelector('.stack2'),pt=root.querySelector('.parts');let n=0,miss=0;const t0=1300+L.length*330;
    setTimeout(()=>{if(dead)return;[...st.children].forEach(e=>e.classList.add('hid'));root.querySelector('.mb p').textContent='يلا، من تحت لفوق.';const sh=L.map((x,i)=>[i,x]).sort(()=>Math.random()-.5);
      pt.innerHTML=sh.map(([i,x])=>`<button class="part" data-i="${i}" style="--c:${x[1]}">${x[0]}</button>`).join('');
      pt.onclick=e=>{const b=e.target.closest('.part');if(!b||b.disabled)return;if(+b.dataset.i===n){b.disabled=true;st.children[L.length-1-n].classList.remove('hid');n++;Snd.play('thud');buzz(10);if(n===L.length)next(100-miss*17);}else{miss++;b.classList.remove('sh');void b.offsetWidth;b.classList.add('sh');Snd.play('bad');buzz(40);}};},t0);}

  function fuse(){let x=0,dir=1,k=0,sum=0,stop=false,tg=.5;const hw=.055*wide();
    shell(3,'قصّ الفتيل','اضغط لما المقص يصير عالعلامة. مرتين.',`<svg class="fuse" viewBox="0 0 320 190"><path d="M10 120q40-16 80 0t80 0 80 0 60 0" fill="none" stroke="#6b5a55" stroke-width="13"/><path d="M10 120q40-16 80 0t80 0 80 0 60 0" fill="none" stroke="#d9b27c" stroke-width="7" stroke-dasharray="9 5"/><g id="fz"><rect y="86" height="68" fill="#36a052" opacity=".5"/><path d="M0 80v80" stroke="${INK}" stroke-width="3" stroke-dasharray="6 4"/></g><g id="sc"><path d="M-3 100-13 34M3 100 13 34" stroke="#8d8791" stroke-width="8" stroke-linecap="round"/><circle cx="-15" cy="24" r="11" fill="none" stroke="${RED}" stroke-width="7"/><circle cx="15" cy="24" r="11" fill="none" stroke="${RED}" stroke-width="7"/></g></svg>`,`<button class="btn big" id="cut">قصّ</button>`);
    const sc=root.querySelector('#sc'),fz=root.querySelector('#fz');const place=()=>{tg=.2+Math.random()*.6;fz.setAttribute('transform',`translate(${20+tg*280} 0)`);fz.firstElementChild.setAttribute('x',-hw*280);fz.firstElementChild.setAttribute('width',hw*560);};place();
    root.querySelector('#cut').onpointerdown=()=>{if(stop)return;stop=true;const er=Math.abs(x-tg);sum+=clamp(er<hw?100-er/hw*12:88-(er-hw)*420,0,100);Snd.play('thud');buzz(20);sc.setAttribute('transform',`translate(${20+x*280} 18)`);k++;setTimeout(()=>{if(dead)return;if(k>=2)next(sum/2);else{place();stop=false;}},420);};
    loop(dt=>{if(k>=2)return false;if(!stop){x+=dir*dt*(k?.95:.72);if(x>1){x=1;dir=-1;}if(x<0){x=0;dir=1;}sc.setAttribute('transform',`translate(${20+x*280} 0)`);}});}
  return{start(id,cb){rec=getR(id);done=cb;score=[];dead=false;root=document.createElement('div');root.className='mini';root.setAttribute('role','dialog');document.body.append(root);mix();},get open(){return!!root&&root.isConnected;},quit(){if(root&&root.isConnected)end(null);}};
})();
