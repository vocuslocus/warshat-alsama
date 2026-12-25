'use strict';
const Snd=(()=>{let A,out,mus,nb,on=true,mOn=true,mT=0,mi=0,tm;
  function init(){if(A)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();const cp=A.createDynamicsCompressor();cp.connect(A.destination);out=A.createGain();out.gain.value=on?.8:0;out.connect(cp);mus=A.createGain();mus.gain.value=mOn?.16:0;mus.connect(cp);
    nb=A.createBuffer(1,A.sampleRate*2,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;tm=setInterval(tick,300);mT=A.currentTime+.5;}
  const env=(v,a,d,t=A.currentTime)=>{const g=A.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);return g;};
  const pan=p=>{if(!A.createStereoPanner)return out;const n=A.createStereoPanner();n.pan.value=Math.max(-1,Math.min(1,p||0));n.connect(out);return n;};
  function noise(v,a,d,f0,f1,type,p,t=A.currentTime){const s=A.createBufferSource();s.buffer=nb;s.loop=true;const f=A.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);const g=env(v,a,d,t);s.connect(f);f.connect(g);g.connect(pan(p));s.start(t,Math.random());s.stop(t+a+d+.05);}
  function tone(v,a,d,f0,f1,type,p,t=A.currentTime,dst){const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);const g=env(v,a,d,t);o.connect(g);g.connect(dst||pan(p));o.start(t);o.stop(t+a+d+.05);}
  let live=0;
  const S={
    boom(v,p){const t=A.currentTime+.12;noise(.55*v,.006,.7+.5*v,900,50,'lowpass',p,t);tone(.6*v,.005,.45,95,32,'sine',p,t);},
    crackle(v,p){for(let i=0;i<22;i++)noise(.16*v*Math.random()+.03,.002,.03,3000+Math.random()*4000,2500,'bandpass',p,A.currentTime+Math.random()*.9);},
    whoosh(v,p){noise(.13*v,.05,.9,500,2600,'bandpass',p);},
    whistle(v,p){tone(.055*v,.08,1.3,900,3100,'sine',p);},
    fizz(v,p){noise(.075*v,.3,5,5200,3200,'highpass',p);},
    buzz(v,p){noise(.1*v,.2,4,1800,3400,'bandpass',p);tone(.03*v,.2,4,170,420,'sawtooth',p);},
    tap(){tone(.09,.003,.06,520,340,'triangle');}, ok(){tone(.12,.005,.12,523,523,'triangle');tone(.12,.005,.2,784,784,'triangle',0,A.currentTime+.09);},
    bad(){tone(.12,.005,.22,220,140,'triangle');}, coin(){tone(.09,.002,.09,1250,1250,'square',0,A.currentTime,lp());tone(.09,.002,.22,1670,1670,'square',0,A.currentTime+.07,lp());},
    bell(){tone(.12,.003,.9,1318,1310,'sine');tone(.06,.003,.7,2637,2620,'sine');}, thud(){tone(.3,.004,.14,130,60,'sine');noise(.12,.002,.06,700,200,'lowpass');},
    level(){[523,659,784,1047].forEach((f,i)=>tone(.13,.005,.3,f,f,'triangle',0,A.currentTime+i*.1));},
    cheer(v=1){noise(.11*v,.5,2.2,900,1500,'bandpass',-.4);noise(.09*v,.7,2.4,1500,1100,'bandpass',.4);},
  };
  function lp(){const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2200;f.connect(out);return f;}
  // موسيقى: نقرات عود هادية على حجاز
  const SC=[146.83,155.56,185,196,220,233.08,277.18,293.66], PH=[[0,4],[1,2],[2,2],[3,4],[2,2],[1,2],[0,6],[4,3],[5,1],[4,2],[3,2],[2,4],[3,2],[1,2],[0,8],[7,3],[6,1],[5,2],[4,4],[3,2],[4,2],[2,3],[1,1],[0,8]];
  function pluck(f,t,v){const N=Math.round(A.sampleRate/f),len=Math.round(A.sampleRate*1.5),b=A.createBuffer(1,len,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<N;i++){l=l*.5+(Math.random()*2-1)*.5;d[i]=l;}for(let i=N;i<len;i++)d[i]=(d[i-N]+d[Math.max(0,i-N-1)])*.4975;const s=A.createBufferSource();s.buffer=b;const g=A.createGain();g.gain.value=v;s.connect(g);g.connect(mus);s.start(t);}
  function tick(){if(!mOn||!A||A.state!=='running'||document.hidden)return;if(mT<A.currentTime)mT=A.currentTime+.1;while(mT<A.currentTime+.8){const[n,l]=PH[mi%PH.length];pluck(SC[n],mT,.8);if(mi%4===0)pluck(SC[0]/2,mT,.6);mi++;mT+=l*.19*(Math.random()<.06?2:1);}}
  return{init(){init();A&&A.state==='suspended'&&A.resume();},play(n,v=1,p=0){if(!A||!on||A.state!=='running')return;if(live>14&&n!=='boom')return;live++;setTimeout(()=>live--,300);try{S[n](v,p);}catch(e){}},
    set on(v){on=v;if(out)out.gain.value=v?.8:0;},set music(v){mOn=v;if(mus)mus.gain.value=v?.16:0;},suspend(){A&&A.suspend();},resume(){A&&A.resume();}};
})();
