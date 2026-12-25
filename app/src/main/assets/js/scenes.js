'use strict';
// مشاهد الليل: مرسومة بحبر مسطّح متل طباعة العلب
const Scenes={draw(c,name){
  const g=c.getContext('2d'),W=c.width,H=c.height,u=H/100;let sd=hash(name);const rnd=()=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e3779b9|0;return((sd^sd>>>13)>>>0)/4294967296;};
  const SK={roofs:['#0f1430','#1c2348','#3b3157'],lake:['#0b1a2e','#14304a','#2a5260'],corn:['#0e1433','#1b2a55','#454a74'],castle:['#170f2b','#2c1c46','#5a2f4f'],desert:['#0d1129','#231d44','#6a3b4a']}[name];
  const gy={roofs:.11,lake:.17,corn:.18,castle:.14,desert:.12}[name],wr={roofs:.22,lake:.85,corn:.8,castle:.6,desert:.16}[name];
  const gr=g.createLinearGradient(0,0,0,H*(1-gy));SK.forEach((s,i)=>gr.addColorStop([0,.55,1][i],s));g.fillStyle=gr;g.fillRect(0,0,W,H);
  for(let i=0;i<90;i++){g.fillStyle=`rgba(255,240,214,${.15+rnd()*.5})`;const s=(rnd()<.12?.28:.14)*u;g.beginPath();g.arc(rnd()*W,rnd()*H*.7,s,0,7);g.fill();}
  // هلال
  if(name!=='corn'){g.save();g.beginPath();g.rect(0,0,W,H);g.arc(W*.8-1.5*u,13.3*u,3*u,0,7);g.clip('evenodd');g.fillStyle='#e9dcb4';g.beginPath();g.arc(W*.8,14*u,3.4*u,0,7);g.fill();g.restore();}
  const base=H*(1-gy), hill=(h,a,col,f)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,base);for(let x=0;x<=W;x+=4)g.lineTo(x,base-h*u*(1+a*Math.sin(x/u*.11*f+f)+a*.5*Math.sin(x/u*.27*f)));g.lineTo(W,base);g.fill();};
  const win=(x,y,w,h)=>{const o=g.fillStyle;g.fillStyle=rnd()<.5?'#e2a84a':'#c97f3c';g.fillRect(x,y,w,h);g.fillStyle=o;};
  const house=(x,w,h,col)=>{g.fillStyle=col;g.fillRect(x,base-h,w+1,h);const t=rnd();
    if(t<.25){g.beginPath();g.arc(x+w/2,base-h,w*.32,Math.PI,0);g.fill();g.fillRect(x+w/2-.15*u,base-h-w*.32-1.2*u,.3*u,1.4*u);}
    else if(t<.5){g.fillRect(x+w*.15,base-h-1.6*u,1.6*u,1.7*u);g.fillRect(x+w*.6,base-h-2.6*u,.25*u,2.7*u);}
    else{for(let i=0;i<w;i+=1.1*u)g.fillRect(x+i,base-h-.5*u,.6*u,.6*u);}
    for(let yy=base-h+1.2*u;yy<base-1.4*u;yy+=2.1*u)for(let xx=x+.8*u;xx<x+w-1*u;xx+=1.7*u)if(rnd()<.42)win(xx,yy,.62*u,.95*u);};
  const row=(mn,mx,col)=>{let x=-2*u;while(x<W){const w=(4+rnd()*4.5)*u;house(x,w,(mn+rnd()*(mx-mn))*u,col);x+=w;}};
  const water=(a,b)=>{const q=g.createLinearGradient(0,base,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,base,W,H-base);g.fillStyle='rgba(255,235,200,.05)';for(let i=0;i<40;i++)g.fillRect(rnd()*W,base+rnd()*(H-base),(2+rnd()*6)*u,.14*u);};
  if(name==='roofs'){row(9,16,'#171a38');row(4,10,'#10122a');
    g.fillStyle='#10122a';const mx=W*.2;g.fillRect(mx,base-22*u,2.2*u,22*u);g.fillRect(mx-.7*u,base-17.5*u,3.6*u,.9*u);g.beginPath();g.moveTo(mx-.2*u,base-22*u);g.lineTo(mx+1.1*u,base-25.5*u);g.lineTo(mx+2.4*u,base-22*u);g.fill();win(mx+.75*u,base-20.6*u,.7*u,1.6*u);
    g.fillStyle='#2b2138';g.fillRect(0,base,W,H-base);g.fillStyle='#33284230';for(let i=0;i<8;i++){g.fillStyle=i%2?'#30263f':'#2a2037';g.fillRect(0,base+i*1.5*u,W,1.5*u);}g.fillStyle='#463552';g.fillRect(0,base-.6*u,W,1*u);}
  if(name==='lake'){hill(15,.35,'#12293d',1);hill(8,.45,'#0c1f2f',1.9);water('#123245','#0a1a29');g.fillStyle='#08131e';for(const bx of[.18,.75]){const x=W*bx,y=base+4*u;g.beginPath();g.moveTo(x-4*u,y);g.quadraticCurveTo(x,y+3*u,x+4*u,y);g.fill();g.fillRect(x-.15*u,y-5*u,.3*u,5*u);win(x+.6*u,y-1.2*u,.7*u,.8*u);}}
  if(name==='corn'){row(6,19,'#191f45');row(2,5,'#12163a');water('#1a2c52','#0b1330');g.fillStyle='#0c1030';g.fillRect(0,base-.5*u,W,.9*u);for(let x=2*u;x<W;x+=6*u){g.fillStyle='#0c1030';g.fillRect(x,base-4*u,.22*u,4*u);g.fillStyle='#edbd6b';g.beginPath();g.arc(x+.1*u,base-4.2*u,.42*u,0,7);g.fill();}}
  if(name==='castle'){hill(13,.18,'#24153a',.7);g.fillStyle='#1a0f2c';const cx=W*.5,cb=base-9*u,cw=Math.min(W*.36,22*u);g.fillRect(cx-cw,cb-7*u,cw*2,9*u);for(const[t,h,w]of[[-1,13,4],[-.45,10,3.4],[.1,16,4.6],[.62,11,3.4],[.88,14,3.8]]){const x=cx+t*cw;g.fillRect(x,cb-h*u,w*u,h*u);for(let i=0;i<w;i+=1.2)g.fillRect(x+i*u,cb-(h+.8)*u,.7*u,.9*u);win(x+w*.4*u,cb-(h-2.4)*u,.7*u,1.3*u);}hill(8,.3,'#1a0f2c',1.4);water('#2c1c40','#140c22');}
  if(name==='desert'){hill(12,.3,'#2f2140',.6);hill(6,.45,'#22182f',1.1);g.fillStyle='#22182f';g.fillRect(0,base,W,H-base);hill(1.5,.6,'#2c1f38',.9);for(const tx of[.14,.3,.78]){const x=W*tx,y=base+1*u;g.fillStyle='#6b3a34';g.beginPath();g.moveTo(x-4*u,y);g.lineTo(x,y-5*u);g.lineTo(x+4*u,y);g.fill();g.fillStyle='#e0a14a';g.beginPath();g.moveTo(x-.8*u,y);g.lineTo(x,y-2.8*u);g.lineTo(x+.8*u,y);g.fill();}}
  return{gy,wr};
}};
