'use strict';
// محرّك السما: الجزيئات بتنحسب بـ JS وبتنرسم بـ WebGL على لوحة بتتلاشى شوي شوي (الذيول)
const Sky=(()=>{
  const cv=document.createElement('canvas'); cv.className='sky';
  const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
  const H=100; let W=56, GY=13, water=1, wantW=0;
  let ps=[], ems=[], puffs=[], evs=[], T=0, flash=[0,0,0], running=false, last=0, scene='', quality=1, onSound=()=>{}, onFrame=null, slow=1;
  const R=Math.random, rr=(a,b)=>a+R()*(b-a);
  const MAXP=()=>quality>1?5200:quality?3400:1700;
  // ألوان الضو (أغنى شوي من لون المسحوق)
  const L={}; for(const k in COLORS){const x=COLORS[k].x,c=[1,3,5].map(i=>parseInt(x.substr(i,2),16)/255);const m=Math.max(...c);
    L[k]=c.map(v=>Math.pow(v/m,1.75));}
  L.wht=[1,.94,.8]; L.gld=[1,.52,.1]; L.amb=[.9,.36,.09]; L.ind=[.26,.26,1]; L.blu=[.14,.38,1]; L.red=[1,.13,.08];
  const GOLD=[1,.5,.14], WARM=[1,.82,.55];

  // ---------- GL ----------
  const VS=`attribute vec2 a;attribute vec2 u;attribute vec4 c;varying vec2 v;varying vec4 k;uniform vec2 s;void main(){v=u;k=c;gl_Position=vec4(a/s*2.-1.,0.,1.);}`;
  const FQ=`precision mediump float;varying vec2 v;varying vec4 k;void main(){float d=length(v);float a=smoothstep(1.,.0,d);a=mix(a*a,smoothstep(1.,.55,d),k.a);gl_FragColor=vec4(k.rgb*a,1.);}`;
  const FV=`attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
  const FF=`precision mediump float;varying vec2 v;uniform sampler2D t;uniform float f;void main(){vec3 c=texture2D(t,v).rgb;gl_FragColor=vec4(max(c*f-.006,0.),1.);}`;
  const FB=`precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.24;
    c+=(texture2D(t,v+d).rgb+texture2D(t,v-d).rgb)*.2;c+=(texture2D(t,v+d*2.2).rgb+texture2D(t,v-d*2.2).rgb)*.12;c+=(texture2D(t,v+d*3.6).rgb+texture2D(t,v-d*3.6).rgb)*.06;gl_FragColor=vec4(c,1.);}`;
  const FC=`precision highp float;varying vec2 v;uniform sampler2D t,b,bg;uniform vec3 fl;uniform float wy,wr,tm;
    void main(){vec4 g=texture2D(bg,vec2(v.x,1.-v.y));float up=clamp(1.-abs(v.y-.55),0.,1.);
      vec3 col=g.rgb*(1.+fl*1.1)+fl*.045*up*step(wy,v.y);
      vec3 l=texture2D(t,v).rgb;vec3 h=texture2D(b,v).rgb;
      col+=l+h*.3;
      if(v.y<wy){float dy=wy-v.y;float w=sin(v.y*420.-tm*2.1)*.004+sin(v.y*170.+v.x*22.+tm*1.3)*.007*(1.+dy*5.);
        vec2 q=vec2(v.x+w,wy+dy*3.4+sin(v.x*60.+tm)*.004);
        vec3 r=texture2D(b,q).rgb*1.15+texture2D(t,q).rgb*.4;col+=r*wr*(1.-dy/wy*.55);}
      col=mix(col,1.-exp(-col*1.35),.62);gl_FragColor=vec4(col,1.);}`;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'u');gl.bindAttribLocation(p,2,'c');gl.linkProgram(p);
    const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n);}return{p,u};};
  let Pq,Pf,Pb,Pc,vb,ib,fs,tA,tB,b1,b2,bgT; const NQ=6000, FL=8, buf=new Float32Array(NQ*4*FL);
  function tex(w,h){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);if(w)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t;}
  function fbo(w,h){const t=tex(w,h),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h};}
  const drop=o=>{if(o){gl.deleteTexture(o.t);gl.deleteFramebuffer(o.f);}};
  function init(){Pq=prog(VS,FQ);Pf=prog(FV,FF);Pb=prog(FV,FB);Pc=prog(FV,FC);
    vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);
    const ix=new Uint16Array(NQ*6);for(let i=0;i<NQ;i++){const q=i*4;ix.set([q,q+1,q+2,q,q+2,q+3],i*6);}
    ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);
    fs=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,fs);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    bgT=null;tA=tB=b1=b2=null;gl.enableVertexAttribArray(0);}
  if(gl){init();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{init();resize(true);});}

  function resize(force){const h=cv.parentElement;if(!h)return;const w=h.clientWidth,hh=h.clientHeight;if(!w||!hh)return;
    const dpr=Math.min(devicePixelRatio||1,quality>1?2:quality?1.5:1),cw=Math.round(w*dpr),ch=Math.round(hh*dpr);
    if(!force&&cw===cv.width&&ch===cv.height)return;cv.width=cw;cv.height=ch;W=H*w/hh;
    drop(tA);drop(tB);drop(b1);drop(b2);tA=fbo(cw,ch);tB=fbo(cw,ch);const bw=Math.max(32,cw>>2),bh=Math.max(32,ch>>2);b1=fbo(bw,bh);b2=fbo(bw,bh);paint();}
  function paint(){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const s=Scenes.draw(c,scene||'roofs',W/H);water=s.wr;GY=s.gy*100;
    if(bgT)gl.deleteTexture(bgT);bgT=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);}

  let nq=0;
  function quad(x0,y0,x1,y1,s,r,g,b,k){ if(nq>=NQ)return; let dx=x1-x0,dy=y1-y0;const l=Math.hypot(dx,dy);if(l<.001){dx=1;dy=0;}else{dx/=l;dy/=l;}
    const ex=dx*s,ey=dy*s,nx=-dy*s,ny=dx*s;let o=nq*4*FL;const ax=x0-ex,ay=y0-ey,bx=x1+ex,by=y1+ey;
    const f=(x,y,u,v)=>{buf[o++]=x;buf[o++]=y;buf[o++]=u;buf[o++]=v;buf[o++]=r;buf[o++]=g;buf[o++]=b;buf[o++]=k;};
    f(ax-nx,ay-ny,-1,-1);f(ax+nx,ay+ny,-1,1);f(bx+nx,by+ny,1,1);f(bx-nx,by-ny,1,-1);nq++;}
  function flushQ(){if(!nq)return;gl.useProgram(Pq.p);gl.uniform2f(Pq.u.s,W,H);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,buf.subarray(0,nq*4*FL));gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
    gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(0,2,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,2,gl.FLOAT,false,32,8);gl.vertexAttribPointer(2,4,gl.FLOAT,false,32,16);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawElements(gl.TRIANGLES,nq*6,gl.UNSIGNED_SHORT,0);gl.disable(gl.BLEND);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);nq=0;}
  function full(P,dst){gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:cv.width,dst?dst.h:cv.height);gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,fs);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);}
  const bind=(i,t)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);};

  // ---------- جزيئات ----------
  // o: عمر، حجم، لون، احتكاك، جاذبية، وتأثيرات
  function P(x,y,vx,vy,life,s,c,o){ if(ps.length>=MAXP()) {if(!o||!o.head)return null;} const p={x,y,px:x,py:y,vx,vy,t:0,life,s,c,g:5,dr:1.5,...o}; ps.push(p); return p;}
  const spark=(x,y,c,sp,life,s=.2)=>{const a=R()*6.283,v=R()*sp;P(x,y,Math.cos(a)*v,Math.sin(a)*v,life*rr(.6,1.2),s,c,{g:4,dr:2.2});};
  const at=(dt,fn)=>evs.push({t:T+dt,fn});
  const bump=(c,k)=>{for(let i=0;i<3;i++)flash[i]=Math.min(1.6,flash[i]+c[i]*k);};
  const snd=(n,v,x)=>onSound(n,v,((x/W)-.5)*1.4);
  function smoke(x,y,c,k,n){if(quality<1)n=1;for(let i=0;i<n;i++)if(puffs.length<46)puffs.push({x:x+rr(-3,3),y:y+rr(-3,3),vx:rr(-1.4,1.8),vy:rr(-.8,1),s:rr(3,6),t:0,life:rr(2.5,4.5),c,k});}

  // انفجار شكل بالسما
  function burst(x,y,d,sc,o={}){
    const f=new Set(o.noFx?[]:d.f), cs=d.c.map(k=>L[k]), c0=cs[0], cN=cs[cs.length-1], pt=d.p, q=quality>1?1.25:quality?1:.6;
    const Rad=(8.5+d.w*2.6)*sc; let dr=1.55, k=Rad*dr;
    const slow=f.has('fea'); const base={g:slow?1.3:4.5,dr};
    const life=(1.35+d.w*.13)*(slow?1.6:1)*(o.life||1);
    const fxs=p=>{ if(!p)return;
      if(f.has('glt'))p.glt=1; if(f.has('stb'))p.stb=1; if(f.has('crk')&&R()<.6)p.crk=1; if(f.has('hon'))p.hon=1; if(f.has('spl')&&sc>.3)p.spl=.42+R()*.1;
      if(f.has('gho'))p.gho=1; if(f.has('swl'))p.swl=o.swl||(o.swl=R()<.5?-1:1); if(f.has('tip'))p.tip=L.wht; if(f.has('cha'))p.c2=cs.length>1?cs[(cs.indexOf(p.c)+1)%cs.length]:L.wht; };
    const S=(vx,vy,c,l=life,s=.36,e)=>{const p=P(x,y,vx*k,vy*k,l*rr(.85,1.15),s*Math.max(.62,Math.sqrt(sc)),c,{...base,...e,head:1});fxs(p);return p;};
    const ball=(n,r,cf,e,l,s)=>{for(let i=0;i<n;i++){const z=R()*2-1,a=R()*6.283,m=Math.sqrt(1-z*z)*r*rr(.93,1.05);S(Math.cos(a)*m,Math.sin(a)*m,cf(i,a),l,s,e);}};
    const n=Math.round((sc<.5?34:58+d.w*13)*q);
    const mix=(i)=>cs[i%cs.length];
    if(SHAPES[pt]&&pt!=='ring'){ const N=Math.round((sc<.55?26:pt==='smile'?58:pt==='diamond'||pt==='cedar'?60:46)*Math.min(1.1,q+.15)),tl=rr(-.18,.18),ct=Math.cos(tl),st=Math.sin(tl);
      for(const [a,b,l] of SHAPES[pt](N)) S((a*ct-b*st)*rr(.985,1.015),(a*st+b*ct)*rr(.985,1.015),cs[l%cs.length]||c0,life*1.15,.42,{g:slow?1:2.6}); }
    else switch(pt){
      case'ring':{const N=Math.round(46*q),t=rr(-.5,.5);for(let r=0;r<cs.length;r++){const rs=1-r*.27;for(const[a,b]of SHAPES.ring(N-14-r*7))S((a*Math.cos(t)-b*Math.sin(t))*rs,(a*Math.sin(t)+b*Math.cos(t))*rs,cs[r],life*1.1,.4,{g:3});}break;}
      case'saturn':{ball(Math.round(n*.7),.58,()=>c0);const t=rr(.2,.5)*(R()<.5?-1:1);for(const[a,b]of SHAPES.ring(Math.round(30*q)))S(a*Math.cos(t)*1.15-b*.7*Math.sin(t),a*Math.sin(t)*1.15+b*.7*Math.cos(t),cN,life*1.1,.42,{g:3});break;}
      case'willow':ball(Math.round(n*.7),.95,mix,{hon:1,hc:c0,g:7.5},life*1.75,.3);break;
      case'crown':ball(Math.round(n*.9),1.12,mix,{hon:1,hc:c0,g:6,dr:1.45},life*2,.3);break;
      case'palm':{const N=9;for(let i=0;i<N;i++){const a=i/N*6.283+rr(-.15,.15);for(let j=0;j<4;j++){const m=1.1-j*.1;S(Math.cos(a)*m,Math.sin(a)*m*.85+.22,j?c0:cN,life*1.45,.62-.08*j,{hon:1,hc:c0,g:8});}}break;}
      case'chrys':ball(Math.round(n*.85),1.05,mix,{hon:1,hc:c0,hl:.38},life*1.15,.34);break;
      case'dahlia':ball(Math.round(20*q),1,mix,{},life*1.35,.85);break;
      case'cross':for(let i=0;i<10;i++){const a=i/10*6.283+.2;S(Math.cos(a)*.8,Math.sin(a)*.8,mix(i),life*1.2,.6,{spl:.4,hon:1,hc:c0,sv:1.7});}break;
      case'fish':for(let i=0;i<34*q;i++){const a=R()*6.283,m=rr(.1,.4);S(Math.cos(a)*m,Math.sin(a)*m,mix(i),life*1.7,.42,{fish:rr(0,6.28),g:1.5,dr:.9,glt:1});}break;
      case'leaves':ball(Math.round(42*q),.85,mix,{leaf:rr(0,6.28),g:3.2,dr:1.9},life*2.1,.55);break;
      case'bouquet':{ball(Math.round(18*q),.25,mix,{},life*.6,.3);const N=sc<.6?4:7;for(let i=0;i<N;i++){const a=i/N*6.283+.3,m=rr(.55,.85)*Rad;at(.22+i*.09,()=>burst(x+Math.cos(a)*m,y+Math.sin(a)*m,{...d,p:'peony',c:[d.c[i%d.c.length],...d.c.slice(1,2)],f:d.f.filter(z=>z!=='egg'&&z!=='bom'&&z!=='rin')},sc*.42,{soft:1}));}break;}
      default:{const two=cs.length>1&&!f.has('cor'); if(two&&cs.length<3&&R()<.5)ball(n,1,(i,a)=>Math.cos(a)>0?c0:cN);else ball(n,1,mix);}
    }
    if(f.has('cor'))ball(Math.round(26*q),.38,()=>cs.length>1?cN:L.wht,{},life*.9,.4);
    if(f.has('rin'))at(.55,()=>{for(let i=0;i<46*q;i++){const a=R()*6.283,m=Math.sqrt(R())*Rad*.95;P(x+Math.cos(a)*m,y+Math.sin(a)*m*.8,rr(-.6,.6),rr(-1,0),rr(1.6,2.8),.22,GOLD,{g:7,dr:.9,hon:1,glt:1,hl:.5});}});
    if(f.has('smk'))smoke(x,y,c0,.2,8); else smoke(x,y,[.5,.5,.55],.045,3);
    if(f.has('bom')){bump([1,1,1],1.1);snd('boom',1.4,x);for(let i=0;i<14;i++)spark(x,y,L.wht,60,.25,.5);}
    bump(c0,.42*sc); if(!o.soft||R()<.4)snd('boom',.35+.13*d.w*sc,x);
    if(f.has('crk'))at(life*.8,()=>snd('crackle',.7*sc,x));
    if(f.has('egg')&&!o.second)at(.75,()=>burst(x,y-1,{...d,c:[...d.c].reverse()},sc*.62,{second:1}));
    P(x,y,0,0,.16,3.4*sc,WARM,{g:0,head:1,core:1});
  }
  function rise(x,y0,yt,d,sc,o={}){ // طلوع القذيفة لحد نقطة الانفجار
    const h=yt-y0,g=26,vy=Math.sqrt(2*g*h),t=vy/g*.9,wh=d.f.includes('whs'); if(wh)snd('whistle',.8,x);else snd('whoosh',.5,x);
    const vx=o.vx||0; P(x,y0,vx,vy,t,.34,WARM,{g,dr:0,rise:1,wh,head:1,hc:L[d.c[0]],end:p=>burst(p.x,p.y,d,sc,o)});
    for(let i=0;i<9;i++)P(x,y0,rr(-6,6),rr(3,16),rr(.2,.5),.24,GOLD,{g:20,dr:1}); bump(GOLD,.05);
  }
  // مصدر مستمر
  const em=(dur,fn,end)=>ems.push({t:0,dur,fn,end,acc:0});
  function jet(x,y,ang,spd,d,i,o={}){const cs=d.c,c=L[cs[(i??Math.floor(R()*cs.length))%cs.length]],a=ang+rr(-1,1)*(o.sp??.13),v=spd*rr(.72,1.08);
    const p=P(x,y,Math.cos(a)*v,Math.sin(a)*v,(o.life||1.1)*rr(.7,1.2),o.s||.25,c,{g:o.g??22,dr:.55});if(!p)return;
    const f=d.f;if(f.includes('glt')&&R()<.5)p.glt=1;if(f.includes('crk')&&R()<.07)p.crk=1;if(f.includes('hon')&&R()<.16)p.hon=1;if(f.includes('stb')&&R()<.5)p.stb=1;if(f.includes('tip'))p.tip=L.wht;if(f.includes('cha'))p.c2=L[cs[(cs.indexOf(cs[0])+1)%cs.length]];if(f.includes('spl')&&R()<.05)p.spl=.5;if(f.includes('swl'))p.swl=.7;if(f.includes('fea'))p.g*=.5;if(f.includes('gho'))p.gho=1;}
  const every=(e,dt,rate,fn)=>{e.acc+=dt*rate*(quality>1?1.2:quality?1:.55);while(e.acc>1){e.acc--;fn();}};
  const ADX=(d)=>({...d,p:'peony',f:d.f.filter(z=>!['egg','rin','smk'].includes(z))});

  const LA={
    sparkler(d,x){const y=GY+15,du=5.5;snd('fizz',.5,x);em(du,(e,dt)=>{const yy=y+9*(1-e.t/du);const tw=d.p==='twist'?Math.sin(e.t*5)*5:0,xx=x+tw;
        every(e,dt,120,()=>{const a=R()*6.283,c=L[d.c[Math.floor(R()*d.c.length)]],v=rr(8,30);const p=P(xx,yy,Math.cos(a)*v,Math.sin(a)*v,rr(.2,.5),.2,c,{g:9,dr:2.4});if(p){if(d.f.includes('glt')&&R()<.5)p.spl=.7,p.sv=.5;}});
        P(xx,yy,0,0,.05,1,WARM,{g:0,core:1});bump(L[d.c[0]],dt*.4);});},
    fountain(d,x){const y=GY,sp=26+d.w*5.5,du=6;snd('fizz',.8,x);smoke(x,y+6,L[d.c[0]],d.f.includes('smk')?.16:.04,4);
      em(du,(e,dt)=>{const env=Math.min(1,e.t*2)*Math.min(1,(du-e.t)*1.5);bump(L[d.c[0]],dt*.6);
        every(e,dt,210*env,()=>{ if(d.p==='fan'){const i=Math.floor(R()*5);jet(x,y,1.571+(i-2)*.3,sp,d,i,{sp:.07});}
          else if(d.p==='twist'){const s=R()<.5?0:1;jet(x,y,1.571+Math.sin(e.t*5+s*3.14)*.5,sp,d,s,{sp:.06});}
          else if(d.p==='pea'){const a=rr(-1,1);jet(x,y,1.571+a*1.15,sp*(1.05-.25*Math.abs(a)),d,Math.floor(Math.abs(a)*d.c.length*.99),{sp:.03});}
          else jet(x,y,1.571,sp*1.08,d);});});},
    bee(d,x){const du=4.5;snd('buzz',.8,x);const s=R()*9;let ox=x,oy=GY;em(du,(e,dt)=>{const u=e.t/du;const yy=GY+4+u*(38+d.w*6),xx=x+(d.p==='twist'?Math.sin(e.t*7+s)*(4+u*8):Math.sin(e.t*2.3+s)*9+Math.sin(e.t*13)*2.5);
        every(e,dt,170,()=>{const a=R()*6.283+e.t*20,v=rr(5,20);const c=L[d.c[Math.floor(R()*d.c.length)]];const p=P(xx,yy,Math.cos(a)*v,Math.sin(a)*v,rr(.25,.7),.24,c,{g:8,dr:2});if(p){if(d.f.includes('crk')&&R()<.09)p.crk=1;if(d.f.includes('stb'))p.stb=1;if(d.f.includes('hon')&&R()<.1)p.hon=1;}});
        P(ox,oy,0,0,.12,.8,WARM,{g:0});ox=xx;oy=yy;bump(L[d.c[0]],dt*.4);},()=>burst(ox,oy,ADX(d),.36));if(d.f.includes('whs'))snd('whistle',.6,x);},
    wheel(d,x){const y=GY+27,du=7,rad=7;snd('fizz',.7,x);if(d.f.includes('whs'))snd('whistle',.5,x);
      em(du,(e,dt)=>{const env=Math.min(1,e.t)*Math.min(1,(du-e.t)),a0=e.t*e.t*1.1<14?e.t*e.t*1.1:14+(e.t-3.57)*7.8,N=d.p==='bloom'?6:4;bump(L[d.c[0]],dt*.7);
        every(e,dt,300*env,()=>{const i=Math.floor(R()*N),a=a0+i/N*6.283;
          const out=d.p==='bloom'?a+.5+Math.sin(e.t*3)*.6:a+1.571;
          jet(x+Math.cos(a)*rad,y+Math.sin(a)*rad,out,13+d.w*4,d,i%d.c.length,{sp:.08,life:.75,g:7});
          if(d.p==='two'&&R()<.6){const b=-a0*1.3+i/N*6.283;jet(x+Math.cos(b)*rad*.45,y+Math.sin(b)*rad*.45,b-1.571,8+d.w*2,d,(i+1)%d.c.length,{sp:.08,life:.5,g:4});}});
        if(d.f.includes('rin'))every(e,dt,20,()=>P(x+rr(-12,12),y+rr(-8,8),0,0,1.8,.2,GOLD,{g:9,dr:.6,hon:1}));
        P(x,y,0,0,.05,.7,WARM,{g:0,core:1});});},
    mine(d,x){snd('boom',.9,x);bump(L[d.c[0]],.6);smoke(x,GY+8,[.5,.5,.5],.07,4);const n=85*(quality?1:.6),sp=46+d.w*6;const f=d.f;
      for(let i=0;i<n;i++){let a;const u=R()*2-1;a=1.571+(d.p==='fan'?(Math.round(u*3)/3)*.62+rr(-.03,.03):d.p==='pea'?u*.95:u*.24);const m=d.p==='pea'?1-.2*Math.abs(u):1;const v=sp*rr(.45,1)*m;
        const p=P(x,GY,Math.cos(a)*v,Math.sin(a)*v,rr(1.3,2.1),.4,L[d.c[i%d.c.length]],{g:21,dr:.6,head:1});if(p){if(f.includes('crk')&&R()<.5)p.crk=1;if(f.includes('stb'))p.stb=1;if(f.includes('tip'))p.tip=L.wht;if(f.includes('glt'))p.glt=1;if(f.includes('hon'))p.hon=1;}}
      if(f.includes('whs'))snd('whistle',.6,x);if(f.includes('bom')){bump([1,1,1],1);snd('boom',1.4,x);}if(f.includes('crk'))at(1.4,()=>snd('crackle',.8,x));if(f.includes('egg'))at(1.1,()=>LA.mine({...d,c:[...d.c].reverse(),f:f.filter(z=>z!=='egg')},x));},
    candle(d,x){const N=5+d.w*2;for(let i=0;i<N;i++)at(i*.48,()=>{const u=d.p==='fan'?(i%5-2)*4.2:d.p==='twist'?Math.sin(i*1.1)*6:rr(-1,1);rise(x,GY+5,GY+34+d.w*5+rr(-3,3),{...ADX(d),c:[d.c[i%d.c.length]]},.3,{vx:u,soft:1});});
      em(N*.48,(e,dt)=>every(e,dt,40,()=>jet(x,GY+5,1.571,9,d,0,{life:.4,sp:.3})));},
    comet(d,x){const go=(vx,i)=>{snd(d.f.includes('whs')?'whistle':'whoosh',.8,x);const c=L[d.c[i%d.c.length]];P(x,GY,vx,56+d.w*2.6,2,1,c,{g:26,dr:0,head:1,com:1,hc:L[d.c[d.c.length-1]],tw:d.p==='twist'?1:0,stb2:d.f.includes('stb'),end:p=>{burst(p.x,p.y,{...d,p:'cross',f:d.f.filter(z=>z!=='bom')},.4,{soft:1});if(d.f.includes('bom')){bump([1,1,1],1);snd('boom',1.4,p.x);}}});};
      if(d.p==='fan'){go(-8,0);go(8,1);at(.35,()=>go(0,0));}else go(rr(-2,2),0);},
    rocket(d,x){rise(x,GY,58+d.w*4+rr(-3,3),d,.8,{vx:rr(-2,2)});},
    shell(d,x){rise(x,GY,60+d.w*3+rr(-3,3),d,1.05,{vx:rr(-1.5,1.5)});},
    cake(d,x){const N=6+d.w;for(let i=0;i<N;i++)at(i*.42,()=>rise(x,GY,48+rr(0,14)+d.w*2,{...d,f:d.f.filter(z=>z!=='egg'||i===N-1)},.5,{vx:((i%5)-2)*W*.045,soft:1}));
      at(N*.42+.5,()=>{for(const k of[-1,0,1])rise(x,GY,62+d.w*2+(k?0:6),d,.62,{vx:k*W*.1,soft:k!==0});});},
    lantern(d,x){const du=9;let s=R()*6;snd('whoosh',.3,x);em(du,(e,dt)=>{const y=GY+3+e.t*7.4,xx=x+Math.sin(e.t*.8+s)*4,fl=.7+.3*Math.sin(e.t*17);const c=L[d.c[0]].map((v,i)=>(v*.6+GOLD[i]*.4)*.30*fl);
        for(const[oy,sz]of[[0,1.7],[1.5,2],[3,1.8]])P(xx,y+oy,0,0,.045,sz,c,{g:0,flat:1});
        every(e,dt,d.p==='curt'?85:40,()=>{const p=P(xx+(d.p==='curt'?rr(-5,5):rr(-.8,.8)),y-2,rr(-1,1),rr(-2,0),rr(1,2),.22,L[d.c[Math.floor(R()*d.c.length)]],{g:7,dr:.8});if(p){if(d.f.includes('stb'))p.stb=1;if(d.f.includes('glt'))p.glt=1;}});
        if(d.f.includes('smk')&&R()<dt*3)smoke(xx,y-3,L[d.c[d.c.length-1]],.14,1);bump(GOLD,dt*.25);},()=>burst(xx0(x,s,du),GY+3+du*7.4,ADX(d),.4));},
    waterfall(d,x){const y=GY+36,w=Math.min(W*.42,30),du=7;snd('fizz',1,x);em(du,(e,dt)=>{const env=Math.min(1,e.t)*Math.min(1,du-e.t);bump(L[d.c[0]],dt*.9);
        every(e,dt,330*env,()=>{const u=rr(-1,1),k=d.p==='fan'?u*9:rr(-.6,.6);const p=P(x+u*w,y-(d.p==='fan'?u*u*6:0),k,rr(-3,0),rr(1.1,1.9),.24,L[d.c[Math.floor((u+1)/2*d.c.length*.999)]],{g:11,dr:.35});if(p){if(d.f.includes('glt')&&R()<.5)p.glt=1;if(d.f.includes('stb'))p.stb=1;if(d.f.includes('hon')&&R()<.12)p.hon=1;if(d.f.includes('swl'))p.vx+=Math.sin(e.t*3+u*5)*7;if(d.f.includes('rin')&&R()<.4){p.c=GOLD;p.life*=1.2;}}});});},
  };
  const xx0=(x,s,du)=>x+Math.sin(du*.8+s)*4;
  const DUR={sparkler:5.5,fountain:6,bee:5.5,wheel:7,mine:2.5,candle:6.5,comet:3.5,rocket:4.5,shell:5,cake:8,lantern:10,waterfall:7.5};

  function launch(d,xf=.5,o={}){const x=W*xf; if(o.dud){snd('fizz',.3,x);smoke(x,GY+6,[.6,.6,.6],.14,5);for(let i=0;i<20;i++)spark(x,GY+3,GOLD,12,.6);return;} (LA[d.t]||LA.shell)(d,x);}

  function step(dt){T+=dt;
    for(let i=evs.length-1;i>=0;i--)if(evs[i].t<=T){const e=evs[i];evs.splice(i,1);e.fn();}
    for(let i=ems.length-1;i>=0;i--){const e=ems[i];e.t+=dt;if(e.t>=e.dur){ems.splice(i,1);e.end&&e.end();}else e.fn(e,dt);}
    const n=ps.length;
    for(let i=0;i<n;i++){const p=ps[i];p.t+=dt;p.px=p.x;p.py=p.y;const u=p.t/p.life;
      if(p.tw)p.vx=Math.cos(p.t*11)*16;
      if(p.fish!==undefined){const a=p.fish+Math.sin(p.t*7+p.fish*3)*1.6;p.vx+=Math.cos(a)*60*dt;p.vy+=Math.sin(a)*60*dt;}
      if(p.leaf!==undefined){p.vx+=Math.sin(p.t*4+p.leaf+i)*14*dt;}
      if(p.swl){const a=p.swl*7*dt*Math.max(0,1-u*.6),c=Math.cos(a),s=Math.sin(a),vx=p.vx;p.vx=vx*c-p.vy*s;p.vy=vx*s+p.vy*c;p.vx*=1+dt*.9;p.vy*=1+dt*.9;}
      const k=Math.exp(-p.dr*dt);p.vx*=k;p.vy=p.vy*k-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.hon&&u<.92&&R()<dt*(quality>1?34:quality?24:12))P(p.x,p.y,p.vx*.1,p.vy*.1,(p.hl||.75)*rr(.6,1.3),.17,p.hc||GOLD,{g:2.5,dr:1.5,dim:.75});
      if(p.rise&&R()<dt*70){const c=p.wh?p.hc:GOLD;P(p.x+(p.wh?Math.sin(p.t*24)*1.1:0),p.y,rr(-.7,.7),rr(-5,-1),rr(.25,.6),.18,c,{g:5,dr:1,dim:.8});}
      if(p.com)for(let j=0;j<3;j++)if(!p.stb2||Math.sin(p.t*26)>-.2)P(p.x+rr(-.4,.4),p.y+rr(-.5,.5),rr(-1.6,1.6),rr(-5,1),rr(.4,1.2),.27,R()<.5?p.c:p.hc,{g:5,dr:1,glt:R()<.4});
      if(p.spl&&u>p.spl){p.spl=0;p.t=p.life;const v=(p.sv||1)*11;for(let j=0;j<4;j++){const a=.785+j*1.571;P(p.x,p.y,p.vx*.4+Math.cos(a)*v,p.vy*.4+Math.sin(a)*v,rr(.6,.9),p.s*.8,p.c,{g:4,dr:1.6,tip:p.tip,head:1});}}
      if(p.y<GY-1&&p.g>0&&p.vy<0){p.t=p.life;p.crk=0;}
    }
    let j=0;for(let i=0;i<ps.length;i++){const p=ps[i];if(p.t<p.life){ps[j++]=p;}else{if(p.end)p.end(p);if(p.crk)for(let m=0;m<4;m++){const a=R()*6.283,v=rr(8,20);evs.length<600&&evs.push({t:T+R()*.25,fn:((x,y)=>()=>P(x+rr(-1.5,1.5),y+rr(-1.5,1.5),Math.cos(a)*v,Math.sin(a)*v,.12,.34,L.wht,{g:0,dr:4}))(p.x,p.y)});}}}
    // الجداد اللي انضافو أثناء end() صارو بعد j
    ps.length=j;
    for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.s+=dt*2.6;if(p.t>p.life)puffs.splice(i,1);}
    const fk=Math.exp(-dt*4.5);for(let i=0;i<3;i++)flash[i]*=fk;
  }
  function render(dt){
    if(!tA)return;
    full(Pf,tB);bind(0,tA.t);gl.uniform1i(Pf.u.t,0);gl.uniform1f(Pf.u.f,Math.exp(-dt*8.5));gl.drawArrays(gl.TRIANGLES,0,3);
    for(const p of ps){const u=p.t/p.life;let b=u>.6?1-(u-.6)/.4:1;b*=p.dim||1;let c=p.c,s=p.s;
      if(p.c2){const m=clamp((u-.35)/.2,0,1);if(m>0)c=[c[0]+(p.c2[0]-c[0])*m,c[1]+(p.c2[1]-c[1])*m,c[2]+(p.c2[2]-c[2])*m];}
      if(p.tip&&u>.62){c=p.tip;s*=1.25;b=Math.min(1,b*1.5);}
      if(p.stb&&u>.3&&Math.sin(p.t*31+p.life*90)<.15)continue;
      if(p.glt&&R()<.35)b*=.25;
      if(p.gho&&u>.28&&u<.55)continue;
      if(p.core)b*=1-u;
      const w=u<.12&&!p.dim&&!p.flat?.45:0; // أول لحظة أبيض
      quad(p.px,p.py,p.x,p.y,s*(p.core?1:1.25),(c[0]+w)*b,(c[1]+w)*b,(c[2]+w)*b,p.core||p.flat?0:.35);
    }
    flushQ();[tA,tB]=[tB,tA];
    full(Pb,b1);bind(0,tA.t);gl.uniform1i(Pb.u.t,0);gl.uniform2f(Pb.u.d,1.4/b1.w,0);gl.drawArrays(gl.TRIANGLES,0,3);
    full(Pb,b2);bind(0,b1.t);gl.uniform2f(Pb.u.d,0,1.4/b1.h);gl.drawArrays(gl.TRIANGLES,0,3);
    full(Pc,null);bind(0,tA.t);bind(1,b2.t);bind(2,bgT);gl.uniform1i(Pc.u.t,0);gl.uniform1i(Pc.u.b,1);gl.uniform1i(Pc.u.bg,2);
    gl.uniform3f(Pc.u.fl,...flash);gl.uniform1f(Pc.u.wy,GY/100);gl.uniform1f(Pc.u.wr,water);gl.uniform1f(Pc.u.tm,T);gl.drawArrays(gl.TRIANGLES,0,3);
    for(const p of puffs){const u=p.t/p.life,a=Math.sin(Math.min(1,u*3)*1.57)*(1-u)*p.k*(.6+Math.max(...flash));quad(p.x,p.y,p.x,p.y,p.s,p.c[0]*a,p.c[1]*a,p.c[2]*a,0);}
    flushQ();
  }
  let slowN=0;
  function loop(t){if(!running)return;requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;const dt=Math.min(.05,raw||.016);
    if(raw>.045&&raw<.4&&ps.length>300){if(++slowN>50&&quality>0&&Sky.auto){quality--;slowN=0;resize();}}else if(slowN>0)slowN-=.3;
    resize();step(dt*slow);onFrame&&onFrame(dt);render(dt);}
  return{cv,ok:!!gl,auto:true,
    mount(host,sc){if(!gl)return;host.prepend(cv);if(sc&&sc!==scene){scene=sc;cv.width=0;}this.clear();resize(true);if(!running){running=true;last=performance.now();requestAnimationFrame(loop);}},
    stop(){running=false;onFrame=null;cv.remove();},
    clear(){ps=[];ems=[];puffs=[];evs=[];flash=[0,0,0];if(tA)for(const t of[tA,tB]){gl.bindFramebuffer(gl.FRAMEBUFFER,t.f);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);}},
    launch,at,DUR,busy:()=>ps.length+ems.length+evs.length>0,
    set quality(q){quality=q;if(running)resize(true);},get quality(){return quality;},
    set onSound(f){onSound=f;},set onFrame(f){onFrame=f;},stats:()=>({n:ps.length,quality}),get running(){return running;},
    sim(sec){for(let i=0;i<sec*60;i++){step(1/60);render(1/60);}}, // للفحص
  };
})();
