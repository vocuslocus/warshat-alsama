'use strict';
// كل المواد هون خيالية بالكامل. ما في أي علاقة بتركيبات ألعاب نارية حقيقية.

const COLORS = {
  red:{n:'أحمر رمّاني', m:'مسحوق الرمّان', x:'#d8352a', h:4,  pr:2},
  org:{n:'برتقالي', m:'مسحوق المشمش', x:'#f08a2b', h:28, pr:2},
  gld:{n:'ذهبي', m:'مسحوق الزعفران', x:'#f4b22e', h:42, pr:2, neutral:1},
  wht:{n:'أبيض', m:'مسحوق الياسمين', x:'#f7f0dc', h:50, pr:2, neutral:1},
  grn:{n:'أخضر', m:'مسحوق النعنع', x:'#36a052', h:135,pr:3},
  blu:{n:'أزرق', m:'مسحوق اللازورد', x:'#2f6bd0', h:220,pr:4},
  pnk:{n:'زهري', m:'مسحوق الجوري', x:'#ec6595', h:338,pr:4},
  lem:{n:'ليموني', m:'مسحوق الليمون', x:'#f0dc3e', h:56, pr:4},
  trq:{n:'فيروزي', m:'مسحوق الفيروز', x:'#27afa4', h:176,pr:5},
  vio:{n:'بنفسجي', m:'مسحوق الباذنجان', x:'#8a45b5', h:280,pr:5},
  amb:{n:'عنبري', m:'مسحوق القرفة', x:'#c4702c', h:26, pr:6},
  pis:{n:'فستقي', m:'مسحوق الفستق', x:'#a3c94a', h:78, pr:6},
  pch:{n:'درّاقي', m:'مسحوق الدرّاق', x:'#f6a080', h:15, pr:7},
  ind:{n:'كحلي', m:'مسحوق الكحل', x:'#4a48c0', h:245,pr:8},
};
const FX = {
  glt:{n:'لمعة', m:'برادة القمر', v:1, pr:4,  d:'بريق صغير بكل نجمة'},
  crk:{n:'طقطقة', m:'بزر القرقعة', v:2, pr:5,  d:'النجوم بتطقطق بالآخر'},
  hon:{n:'ذيل عسل', m:'خيط العسل', v:1, pr:5,  d:'ذيل ذهبي ورا كل نجمة'},
  whs:{n:'صفير', m:'زمّور الريح', v:2, pr:6,  d:'بتطلع وهي عم تصفّر'},
  bom:{n:'دويّ', m:'طبل الرعد', v:3, pr:6,  d:'ومضة وصوت بيهز الحارة'},
  tip:{n:'رؤوس مضيئة', m:'بودرة الندى', v:1, pr:7,  d:'أطراف النجوم بتبيض'},
  cor:{n:'قلب داخلي', m:'لبّ الجوز', v:1, pr:8,  d:'كرة صغيرة بلون تاني بالنص'},
  cha:{n:'تغيير لون', m:'قلب الحرباية', v:2, pr:9,  d:'النجوم بتقلب من لون للون'},
  fea:{n:'ريشة', m:'ريش الهوا', v:0, pr:9,  d:'بتنزل ببطء كأنها طايرة'},
  rin:{n:'مطر ذهبي', m:'دمع السحاب', v:1, pr:10, d:'شلال ذهب بعد الانفجار'},
  stb:{n:'رمش', m:'رمش النجوم', v:2, pr:11, d:'النجوم بتطفي وبتضوي'},
  spl:{n:'انقسام', m:'حبّ البَرَد', v:3, pr:12, d:'كل نجمة بتصير أربعة'},
  smk:{n:'بخور ملوّن', m:'بخور الألوان', v:1, pr:12, d:'غيمة ملوّنة ورا الضو'},
  swl:{n:'زوبعة', m:'زنبرك الزوبعة', v:3, pr:14, d:'النجوم بتلف وبتبرم'},
  gho:{n:'شبح', m:'حبر الخفا', v:2, pr:16, d:'بتختفي وبترجع تظهر'},
  egg:{n:'بيضة جوّا بيضة', m:'بيضة الفينيق', v:4, pr:20, d:'انفجار تاني من نفس المكان'},
};
const POWERS = [null,
  {n:'نسمة', m:'دفشة النسيم', pr:2},{n:'ريح', m:'دفشة الريح', pr:4},{n:'عاصفة', m:'دفشة العاصفة', pr:7},
  {n:'إعصار', m:'دفشة الإعصار', pr:12},{n:'مجرّة', m:'دفشة المجرّة', pr:20}];
const PARTS = {
  card:{m:'كرتون مقوّى', pr:1}, wrap:{m:'ورق ملوّن', pr:1}, stick:{m:'عود خيزران', pr:1}, base:{m:'قاعدة خشب', pr:3},
  ball:{m:'قشرة كروية', pr:5}, rice:{m:'ورق رز', pr:4}, glue:{m:'صمغ الغيم', pr:1},
  fu1:{m:'فتيل كتّان', pr:1}, fu2:{m:'فتيل حرير', pr:3}, fu3:{m:'فتيل فضّي', pr:7},
};
const AIR = ['peony','ring','willow','star','heart','palm','chrys','flower','saturn','smile','dahlia','moon','spiral','leaves','cross','butter','diamond','bouquet','fish','cedar','crown'];
const TYPES = {
  sparkler:{n:'شرّارة يد', pl:'شرّارات', base:7, parts:{stick:1,wrap:1}, pats:['cone','twist']},
  fountain:{n:'نافورة', pl:'نوافير', base:11, parts:{card:1,base:1,wrap:1}, pats:['cone','fan','twist','pea']},
  rocket:{n:'صاروخ', pl:'صواريخ', base:14, parts:{card:1,stick:1,wrap:1}, pats:AIR, air:1},
  bee:{n:'نحلة', pl:'نحلات', base:13, parts:{card:1,wrap:1}, pats:['twist','cone']},
  candle:{n:'شمعة طلقات', pl:'شموع طلقات', base:18, parts:{card:2,wrap:1}, pats:['cone','fan','twist']},
  wheel:{n:'دولاب', pl:'دواليب', base:21, parts:{card:2,base:1,wrap:1}, pats:['one','two','bloom']},
  comet:{n:'مذنّب', pl:'مذنّبات', base:22, parts:{card:2,wrap:1}, pats:['cone','fan','twist']},
  mine:{n:'بركان', pl:'براكين', base:25, parts:{card:2,base:1,wrap:1}, pats:['cone','fan','pea']},
  shell:{n:'كرة سما', pl:'كرات سما', base:32, parts:{ball:1,wrap:2}, pats:AIR, air:1},
  lantern:{n:'فانوس طيّار', pl:'فوانيس طيّارة', base:28, parts:{rice:2,stick:1,wrap:1}, pats:['cone','curt']},
  waterfall:{n:'شلّال', pl:'شلّالات', base:38, parts:{card:3,base:2,wrap:1}, pats:['curt','fan']},
  cake:{n:'كيكة طلقات', pl:'كيكات طلقات', base:55, parts:{card:4,base:1,wrap:2}, pats:AIR, air:1},
};
const PATS = {
  cone:{n:'عمود', k:1}, fan:{n:'مروحة', k:1.05}, twist:{n:'لولب', k:1.1}, pea:{n:'طاووس', k:1.2},
  one:{n:'حلقة وحدة', k:1}, two:{n:'حلقتين', k:1.12}, bloom:{n:'وردة دوّارة', k:1.25}, curt:{n:'ستارة', k:1.1},
  peony:{n:'فاوانيا', k:1}, ring:{n:'خاتم', k:1.05}, willow:{n:'صفصافة', k:1.12}, star:{n:'نجمة', k:1.12}, heart:{n:'قلب', k:1.18},
  palm:{n:'نخلة', k:1.15}, chrys:{n:'أقحوان', k:1.15}, flower:{n:'زهرة', k:1.18}, saturn:{n:'زحل', k:1.22}, smile:{n:'ضحكة', k:1.25},
  dahlia:{n:'داليا', k:1.2}, moon:{n:'هلال', k:1.25}, spiral:{n:'مجرّة لولبية', k:1.28}, leaves:{n:'ورق خريف', k:1.25}, cross:{n:'مفرق طرق', k:1.3},
  butter:{n:'فراشة', k:1.35}, diamond:{n:'ألماسة', k:1.3}, bouquet:{n:'باقة', k:1.38}, fish:{n:'سرب سمك', k:1.38}, cedar:{n:'أرزة', k:1.4}, crown:{n:'تاج', k:1.45},
};

// [اسم, نوع, شكل, ألوان, تأثيرات, قوة, مستوى, لغز (للسري)]
const RAW = [
['نجمة الولاد','sparkler','cone','gld','',1,1],
['نافورة الحارة','fountain','cone','wht','',1,1],
['صاروخ الصبي','rocket','peony','red','',1,1],
['شرارة العيد','sparkler','cone','red,gld','',1,1],
['نافورة المشمش','fountain','cone','org,gld','',1,2],
['صاروخ الشمس','rocket','peony','gld,org','',1,2],
['لمعة ياسمين','sparkler','cone','wht','glt',1,2],
['خاتم العرس','rocket','ring','gld','',1,2],
['نافورة نعنع','fountain','cone','grn,wht','',1,3],
['نحلة البستان','bee','twist','gld','',1,3],
['صاروخ الملعب','rocket','peony','grn,wht','',2,3],
['فشّ الخلق','rocket','peony','red,org','crk',1,3],
['دبور أحمر','bee','twist','red','crk',1,3],
['مروحة الست','fountain','fan','red,wht','glt',2,4],
['صفصافة الجدّة','rocket','willow','gld','',2,4],
['شمعة أول الشهر','candle','cone','red,grn','',2,4],
['شرارة لولبية','sparkler','twist','grn,gld','glt',1,4],
['ليلة زرقا','rocket','peony','blu','',2,5],
['شمعة البحر','candle','cone','blu,wht','',2,5],
['نجمة الصبح','rocket','star','wht,gld','',2,5],
['نافورة العسل','fountain','cone','gld,org','hon',2,5],
['دولاب العيد','wheel','one','red,gld','',2,6],
['قلب مراهق','rocket','heart','red','',2,6],
['نحلة مجنونة','bee','cone','blu,gld','whs',2,6],
['زفّة','candle','fan','wht,gld','glt',2,6],
['وردة جورية','rocket','peony','pnk,wht','',2,7],
['دولاب السكر','wheel','one','pnk,wht','glt',2,7],
['نخلة الواحة','rocket','palm','gld,grn','hon',2,7],
['مذنّب الفجر','comet','cone','org','hon',2,7],
['شمعة مصفّرة','candle','cone','grn,gld','whs',2,7],
['كرة الرمّان','shell','peony','red','',3,8],
['بركان الحوش','mine','cone','org,red','crk',2,8],
['ليمونادة','fountain','fan','lem,wht','glt',2,8],
['زوج مذنّبات','comet','fan','blu,wht','glt',2,8],
['أقحوانة','shell','chrys','gld,wht','',3,9],
['طبل المسحّر','shell','peony','wht','bom',3,9],
['دولاب الطاحون','wheel','two','blu,gld','',3,9],
['نافورة الطاووس','fountain','pea','grn,blu','glt',3,9],
['زهرة الربيع','rocket','flower','pnk,lem','',2,9],
['فيروزة','shell','peony','trq,wht','',3,10],
['صفصافة العسل','shell','willow','gld','hon',3,10],
['شمعة الموج','candle','twist','trq,blu','glt',3,10],
['بركان المروج','mine','fan','grn,lem','crk',3,10],
['زحل الصغير','rocket','saturn','org,blu','',3,10],
['ندى الصبح','shell','peony','grn','tip',3,11],
['نخلة الندى','shell','palm','gld','tip',3,11],
['مذنّب مصفّر','comet','cone','red,gld','whs,hon',3,11],
['ضحكة الولد','rocket','smile','lem','',3,11],
['باذنجانة','shell','peony','vio,wht','glt',3,12],
['دولاب الحلم','wheel','two','vio,pnk','glt',3,12],
['قلب وقلب','shell','heart','red,pnk','cor',3,12],
['عين الجمل','shell','peony','blu,gld','cor',3,12],
['كيكة العيلة','cake','peony','red,grn,gld','',2,13],
['فانوس رمضان','lantern','cone','org,gld','',2,13],
['شلّال الفضة','waterfall','curt','wht','glt',3,13],
['داليا','shell','dahlia','pnk,vio','',3,13],
['حرباية','shell','peony','red,grn','cha',3,14],
['هلال العيد','shell','moon','gld,wht','glt',3,14],
['بركان السهرة','mine','cone','vio,gld','whs,crk',3,14],
['كيكة الطقطقة','cake','peony','gld','crk',3,14],
['مجرّة الجيب','shell','spiral','blu,wht','glt',3,15],
['غروب','shell','chrys','org,vio','cha',3,15],
['فانوس الأمنيات','lantern','curt','pnk,gld','glt',3,15],
['قرفة وعسل','fountain','pea','amb,gld','hon,crk',3,15],
['خريف','shell','leaves','amb,org','fea',3,16],
['ريش النعام','shell','peony','wht,pnk','fea,glt',3,16],
['نجمة فيروز','shell','star','trq,gld','tip',3,16],
['كيكة النخيل','cake','palm','gld,grn','hon',3,16],
['مطر الذهب','shell','willow','gld,amb','rin,hon',4,17],
['شلّال نياغرا الحارة','waterfall','curt','gld,wht','hon,rin',3,17],
['مفرق دمشق','shell','cross','wht,red','',4,17],
['دولاب الورد','wheel','bloom','pnk,red','glt,tip',3,17],
['فستق حلبي','shell','peony','pis,pnk','cor',4,18],
['رمش العين','shell','chrys','wht','stb',4,18],
['مذنّب الليل','comet','twist','ind,wht','glt,stb',4,18],
['كيكة القلوب','cake','heart','red,pnk','tip',3,18],
['فراشة','shell','butter','org,vio','',4,19],
['طربوش','shell','ring','red,wht','bom,tip',4,19],
['بركان الفستق','mine','pea','pis,grn','stb,crk',4,19],
['نحلة الكهربا','bee','twist','trq,lem','stb,whs',3,19],
['ألماسة','shell','diamond','wht,trq','glt,tip',4,20],
['حبّ البرد','shell','peony','trq,wht','spl',4,20],
['كيكة البحر','cake','ring','blu,trq,wht','glt',4,20],
['درّاقة','shell','dahlia','pch,wht','cor,tip',4,20],
['باقة العروس','shell','bouquet','wht,pnk,pch','glt',4,21],
['بخور السوق','shell','peony','vio,amb','smk,hon',4,21],
['شمعة الأعراس','candle','fan','pch,gld','spl,glt',4,21],
['شلّال الورد','waterfall','fan','pnk,wht','stb,glt',4,21],
['سرب السردين','shell','fish','wht,blu','',4,22],
['زوبعة','shell','peony','trq,ind','swl',4,22],
['ليل وكحل','shell','chrys','ind,gld','cor,tip',4,22],
['كيكة الضحكات','cake','smile','lem,org','whs',4,22],
['سرب ملوّن','shell','fish','org,trq,pnk','whs,glt',4,23],
['أرزة الجبل','shell','cedar','grn,wht','tip',4,23],
['دولاب المجرّة','wheel','bloom','ind,vio,wht','swl,stb',4,23],
['مفرق الريح','shell','cross','grn,lem','whs,crk',4,23],
['شبح القلعة','shell','peony','wht,ind','gho',4,24],
['زحل الكبير','shell','saturn','amb,trq','glt,cor',5,24],
['كيكة الخريف','cake','leaves','amb,pch,org','fea',4,24],
['فانوس السحرة','lantern','curt','ind,pis','stb,smk',4,24],
['بيضة الديك','shell','peony','red,gld','egg',5,25],
['تاج السلطان','shell','crown','gld','hon',5,25],
['نخلة الرعد','shell','palm','org,wht','bom,crk',5,25],
['كيكة الأشباح','cake','chrys','vio,wht','gho,stb',4,26],
['حديقة معلّقة','shell','bouquet','grn,pnk,lem','spl,tip',5,26],
['تاج الرمش','shell','crown','gld,wht','stb,hon',5,27],
['بركان الفينيق','mine','pea','red,org,gld','egg,crk',5,27],
['زوبعة الألوان','shell','spiral','red,blu,lem','swl,cha',5,27],
['شلّال المجرّة','waterfall','curt','ind,trq,wht','stb,rin,glt',5,28],
['كيكة السلطان','cake','crown','gld,red','hon,bom',5,28],
['عرس بالقمر','shell','moon','wht,pch','egg,glt,fea',5,28],
['كيكة العمر','cake','bouquet','red,gld,blu','egg,crk,tip',5,29],
['أم السهرات','shell','crown','gld,red,wht','egg,bom,rin',5,30],
['ختام المعلّم','cake','crown','gld,pch,trq','egg,stb,hon',5,30],
// وصفات سرية: بتنكشف بالمختبر بس
['سرّ الحلواني','fountain','twist','pnk,gld','glt',2,0,'نافورة بتبرم متل غزل البنات، زهري مع ذهبي، وعليها رشّة لمعة.'],
['عين الحسود','rocket','ring','blu,wht','',2,0,'صاروخ بيرسم خاتم أزرق وأبيض. بدون أي تأثير، بيكفي لحاله.'],
['بطيخة','shell','peony','grn,red','cor',3,0,'كرة سما خضرا من برّا، حمرا من جوّا. فاكهة الصيف.'],
['قهوة سادة','shell','chrys','amb','smk',3,0,'أقحوانة بلون القرفة وحدها، والبخار طالع منها.'],
['فلافل','bee','cone','amb,grn','crk',2,0,'نحلة شكلها عمود، لونها قرفة ونعنع، وبتطقطق متل المقلى.'],
['سمكة نيسان','rocket','fish','red,lem','whs',2,0,'كذبة بتسبح بالسما: سرب أحمر وليموني عم يصفّر بصاروخ.'],
['قوس قزح','cake','ring','red,lem,blu','cha',3,0,'كيكة خواتم بتلات ألوان أساسية، وكل لون بيقلب للتاني.'],
['قنديل البحر','shell','willow','trq,pnk','fea',3,0,'صفصافة فيروزي وزهري، نازلة عالهدا كأنها ريشة.'],
['دقّة قلب','rocket','heart','red','bom',2,0,'قلب أحمر واحد، بس صوته متل الطبل.'],
['حبّات رمّان','shell','peony','red','spl',3,0,'لون واحد أحمر بكرة سما، وكل حبة بتنقسم أربعة.'],
['ثلج كانون','shell','leaves','wht','fea,glt',3,0,'ورق خريف بس أبيض! خفيف متل الريش وعم يلمع.'],
['مصباح علاء الدين','lantern','cone','vio,gld','smk',3,0,'فانوس عمود بنفسجي وذهبي، والبخور طالع منه.'],
['عباد الشمس','shell','flower','lem,amb','cor',3,0,'زهرة ليمونية وقلبها قرفة.'],
['كحل العين','shell','moon','ind,wht','gho',4,0,'هلال كحلي وأبيض، بيغيب وبيرجع.'],
['ناعورة حماة','wheel','two','trq,wht','rin',3,0,'دولاب بحلقتين فيروزي وأبيض، والمي نازلة منه ذهب.'],
['فراشة الليل','shell','butter','ind,pch','gho,fea',4,0,'فراشة كحلي ودرّاقي: شبح وخفيفة متل الريش.'],
['زلزال صغير','mine','cone','wht,red','bom,crk',4,0,'بركان عمود أبيض وأحمر: دويّ وطقطقة سوا.'],
['ساعة الحظ','wheel','bloom','pis,gld','tip',3,0,'وردة دوّارة فستقي وذهبي، وروسها مضيئة.'],
['موج البحر','waterfall','curt','blu,trq','swl',4,0,'ستارة شلّال أزرق وفيروزي، وفيها زوبعة.'],
['سيف البرق','comet','cone','wht','stb,bom',4,0,'مذنّب أبيض صافي: بيرمش وبيرعد.'],
['عنقود عنب','shell','bouquet','vio,pis','cor',4,0,'باقة بنفسجي وفستقي، ولكل حبة قلب.'],
['ملكة النحل','bee','twist','gld,amb','hon,swl',3,0,'نحلة لولبية ذهبي وعنبري: ذيل عسل وزوبعة.'],
['كنز القرصان','shell','diamond','gld,red','rin',4,0,'ألماسة ذهبي وأحمر، بتمطّر ذهب.'],
['حلم أرزة','cake','cedar','grn,wht,red','tip',4,0,'كيكة أرزات: أخضر وأبيض وأحمر، والروس مضيئة.'],
['صندوق الدنيا','cake','spiral','pch,trq,vio','cha,swl',4,0,'كيكة مجرّات: درّاقي وفيروزي وبنفسجي، بتبرم وبتقلب ألوانها.'],
['طائر الفينيق','shell','butter','red,gld','egg,hon',5,0,'جناحين أحمر وذهبي، بيموت وبيرجع يولد من نفس المكان، وذيله عسل.'],
['ألف ليلة','shell','crown','ind,gld','gho,rin',5,0,'تاج كحلي وذهبي: بيختفي، بيرجع، وبيمطّر ذهب.'],
['وصية المعلّم','shell','cedar','gld','egg,fea,glt',5,0,'أرزة ذهب خالص: بيضة جوّا بيضة، ريشة، ولمعة. هاي آخر أسراري.'],
];
const split = s => s ? s.split(',') : [];
const RECIPES = RAW.map((r,i)=>({id:'r'+i, name:r[0], d:{t:r[1],p:r[2],c:split(r[3]),f:split(r[4]),w:r[5]}, lv:r[6], secret:!r[6], hint:r[7]}));
const RMAP = Object.fromEntries(RECIPES.map(r=>[r.id,r]));

// كل المواد بقائمة وحدة
const MATS = {};
for (const k in PARTS) MATS[k] = {n:PARTS[k].m, pr:PARTS[k].pr, g:'part'};
POWERS.forEach((p,i)=>{ if(p) MATS['w'+i] = {n:p.m, pr:p.pr, g:'power'}; });
for (const k in COLORS) MATS['c_'+k] = {n:COLORS[k].m, pr:COLORS[k].pr, g:'color', x:COLORS[k].x};
for (const k in FX) MATS['f_'+k] = {n:FX[k].m, pr:FX[k].pr, g:'fx'};
const MGROUP = {part:'قطع وورق', power:'دفشات', color:'مساحيق ألوان', fx:'مواد تأثير'};

function ingredients(d){
  const o = {...TYPES[d.t].parts};
  const add=(k,n)=>{o[k]=(o[k]||0)+n;};
  add('glue', d.glue||1+Math.floor(d.f.length/2)); add('w'+d.w,1);
  const cd = d.cd? Math.ceil(d.cd/2) : (d.w>3?2:1);
  d.c.forEach(c=>add('c_'+c,cd));
  const fd = d.fd? Math.ceil(d.fd/2) : 1;
  d.f.forEach(f=>add('f_'+f,fd));
  add(d.w<3?'fu1':d.w<5?'fu2':'fu3',1);
  return o;
}
const costOf = d => Object.entries(ingredients(d)).reduce((s,[k,n])=>s+MATS[k].pr*n,0);

// متى بينفتح كل شي: أول وصفة بتستعمله
const TLV={}, PLV={};
for (const k in MATS) MATS[k].lv = 99;
for (const r of RECIPES) if(!r.secret){
  for (const k in ingredients(r.d)) MATS[k].lv=Math.min(MATS[k].lv,r.lv);
  TLV[r.d.t]=Math.min(TLV[r.d.t]||99,r.lv); PLV[r.d.p]=Math.min(PLV[r.d.p]||99,r.lv);
}

const SYN = {'hon+rin':'العسل والمطر الذهبي بيكمّلو بعض','crk+glt':'اللمعة بتغطي على الطقطقة بشكل حلو','cha+tip':'اللون بيقلب والرؤوس بتضوي','gho+stb':'شبح عم يرمش!',
 'cor+egg':'قلب جوّا بيضة: طبقات','swl+whs':'الصفير بيمشي مع الزوبعة','fea+glt':'ريش عم يلمع','bom+crk':'رعد وطقطقة','rin+smk':'مطر من غيمة ملوّنة','spl+tip':'كل قسم إله راس مضيء'};
const CLASH = {'gho+smk':'البخور بيفضح الشبح','bom+fea':'الدويّ بيطيّر الريش','fea+whs':'الصفير والريشة ما بيتفقو','cha+stb':'الرمش بيضيّع تغيير اللون','spl+swl':'النجوم بتتبعثر زيادة','bom+smk':'الدويّ بيشتّت البخور'};
const PSYN = {willow:['hon','rin'],crown:['hon','stb'],palm:['hon','crk'],leaves:['fea'],fish:['whs','glt'],heart:['tip','cor'],flower:['cor'],moon:['glt','gho'],butter:['fea','cha'],spiral:['swl','glt'],
 diamond:['glt','tip'],bouquet:['spl','tip'],cedar:['tip'],curt:['rin','glt'],pea:['glt','crk'],twist:['swl','whs'],bloom:['tip','swl'],saturn:['cor'],chrys:['stb','tip'],star:['tip'],peony:['cor','cha'],cross:['crk'],ring:['bom'],dahlia:['tip'],smile:['whs'],fan:['glt'],cone:['hon','crk'],one:['glt'],two:['rin']};

function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>13;h=Math.imul(h,0x5bd1e995);return (h^h>>>15)>>>0;}
const dkey = d => [d.t,d.p,[...d.c].sort().join('.'),[...d.f].sort().join('.')].join('|');
const RKEY = Object.fromEntries(RECIPES.map(r=>[dkey(r.d),r]));
// العيار المثالي مخفي لكل تركيبة، واللاعب بيوصله بالتجريب
function ideal(d){const h=hash(dkey(d)); const vol=d.f.reduce((s,f)=>s+FX[f].v,0);
  return {cd:2+h%4, fd:d.f.length?1+(h>>>4)%5:0, glue:Math.min(5,1+Math.round((vol+d.w)/2.4))};}
function pairs(a){const o=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)o.push([a[i],a[j]].sort());return o;}

function evalDesign(d, labBonus=0){
  const T=TYPES[d.t], notes=[]; let harm=78;
  const cp=pairs(d.c);
  if(cp.length){ let s=0; for(const [a,b] of cp){const A=COLORS[a],B=COLORS[b];
      if(A.neutral||B.neutral){s+=88;continue;}
      let q=Math.abs(A.h-B.h);q=Math.min(q,360-q);
      s+= q<45?84 : q>145?96 : q>105?90 : 62; }
    harm=s/cp.length; notes.push(harm>=92?['+','ألوان متضادة وبتولّع']:harm>=80?['+','الألوان راكبة على بعض']:['-','الألوان مو متفقة كتير']); }
  let syn=0;
  for(const [a,b] of pairs(d.f)){const k=a+'+'+b; if(SYN[k]){syn+=9;notes.push(['+',SYN[k]]);} if(CLASH[k]){syn-=12;notes.push(['-',CLASH[k]]);}}
  for(const f of d.f) if((PSYN[d.p]||[]).includes(f)){syn+=6;notes.push(['+',FX[f].n+' لابقة على شكل '+PATS[d.p].n]);}
  const I=ideal(d), off=(a,b)=>Math.abs((a||b)-b);
  const oc=off(d.cd,I.cd), of=d.f.length?off(d.fd,I.fd):0, og=off(d.glue,I.glue);
  const beauty=clamp(harm+syn-oc*9-of*4+labBonus,5,100);
  const wow=clamp(22+d.w*9+d.f.length*11+(PATS[d.p].k-1)*70+syn*.7-of*8+(T.base/6),5,100);
  const under=Math.max(0,I.glue-(d.glue||I.glue));
  const stab=clamp(100-under*19-Math.max(0,(d.glue||0)-I.glue)*6-Math.max(0,d.f.length-2)*4+labBonus,5,100);
  const score=Math.round(beauty*.4+wow*.3+stab*.3);
  const tips=[];
  if(oc) tips.push(d.cd<I.cd?'اللون باهت شوي، زيد مسحوق.':'اللون كتير وعم يحرق الصورة، خفّف.');
  if(of) tips.push(d.fd<I.fd?'التأثير مو مبيّن، زيده.':'التأثير طاغي، خفّفه.');
  if(og) tips.push(d.glue<I.glue?'عم تتفكك بالهوا، بدها صمغ أكتر.':'الصمغ زيادة وعم يخنقها.');
  return {beauty:Math.round(beauty),wow:Math.round(wow),stab:Math.round(stab),score,notes,tips,perfect:!oc&&!of&&!og};
}
function baseValue(d){
  const T=TYPES[d.t];
  const v=T.base*(.62+.38*d.w)*(1+.17*d.f.length)*(1+.08*(d.c.length-1))*PATS[d.p].k;
  return Math.max(v, costOf(d)*1.75);
}
function clamp(v,a,b){return v<a?a:v>b?b:v;}

const QN=['مقبول','جيد','ممتاز','تحفة'], QM=[.75,1,1.3,1.75];

// أشكال مشتركة بين السما ورسمة العلبة. بترجع نقاط [x,y,طبقة]
function poly(pts,n){let L=0;const seg=[];for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(l);L+=l;}
  const o=[];for(let k=0;k<n;k++){let s=k/n*L,i=0;while(s>seg[i]&&i<seg.length-1){s-=seg[i];i++;}const t=s/seg[i];o.push([pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t,0]);}return o;}
const SHAPES={
  ring:n=>range(n,a=>[Math.cos(a),Math.sin(a)*.45,0]),
  heart:n=>range(n,a=>[.98*Math.sin(a)**3,(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16+.1,0]),
  star:n=>{const p=[];for(let i=0;i<=10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.42:1;p.push([Math.cos(a)*r,Math.sin(a)*r]);}return poly(p,n);},
  smile:n=>{const o=range(Math.round(n*.6),a=>[Math.cos(a),Math.sin(a),0]);const m=Math.round(n*.24);for(let i=0;i<m;i++){const a=Math.PI*(1.15+.7*i/(m-1));o.push([Math.cos(a)*.6,Math.sin(a)*.6,1]);}
    for(const s of[-1,1])for(let i=0;i<n*.07;i++){const a=i/(n*.07)*6.28;o.push([s*.36+Math.cos(a)*.08,.32+Math.sin(a)*.12,1]);}return o;},
  moon:n=>{const o=[],m=Math.round(n*.58);for(let i=0;i<m;i++){const a=.75+i/m*(6.283-1.5);o.push([Math.cos(a),Math.sin(a),0]);}for(let i=0;i<n-m;i++){const a=.98+i/(n-m)*(6.283-1.96);o.push([.33+Math.cos(a)*.76,Math.sin(a)*.82,1]);}return o;},
  flower:n=>range(n,a=>{const r=.45+.55*Math.abs(Math.cos(a*2.5));return[Math.cos(a)*r,Math.sin(a)*r,r<.6?1:0];}),
  butter:n=>range(n,a=>{const r=(Math.exp(Math.cos(a))-2*Math.cos(4*a)+Math.sin(a/12)**5)/3.6;return[Math.sin(a)*r*1.15,Math.cos(a)*r,Math.cos(a)<0?1:0];}),
  diamond:n=>[...poly([[-1,.3],[-.55,.8],[.55,.8],[1,.3],[0,-1],[-1,.3]],Math.round(n*.6)),...poly([[-1,.3],[1,.3]],Math.round(n*.18)).map(p=>[p[0],p[1],1]),...poly([[-.4,.3],[0,-1],[.4,.3],[0,.8],[-.4,.3]],Math.round(n*.22)).map(p=>[p[0],p[1],1])],
  cedar:n=>[...poly([[0,1.05],[-.42,.5],[-.18,.5],[-.7,.0],[-.3,.0],[-1,-.6],[1,-.6],[.3,0],[.7,0],[.18,.5],[.42,.5],[0,1.05]],Math.round(n*.86)),...poly([[-.12,-.6],[-.12,-1],[.12,-1],[.12,-.6]],Math.round(n*.14)).map(p=>[p[0],p[1],1])],
  spiral:n=>{const o=[];for(let i=0;i<n;i++){const k=i%3,t=(i/n);const a=t*5.2+k*2.094,r=.12+t*.9;o.push([Math.cos(a)*r,Math.sin(a)*r,k%2]);}return o;},
};
function range(n,f){const o=[];for(let i=0;i<n;i++)o.push(f(i/n*Math.PI*2));return o;}

const STAFF=[
 {id:'s0',n:'رامي',r:'maker',cost:180,wage:14,sec:48,q:0,lv:3,d:'شب نشيط، بس إيده لسا خشنة.'},
 {id:'s1',n:'سلمى',r:'maker',cost:900,wage:40,sec:42,q:1,lv:8,d:'بتشتغل ومزاجها رايق، والكبس عندها مضبوط.'},
 {id:'s2',n:'أبو نضال',r:'seller',cost:700,wage:35,lv:6,d:'لسانه حلو. زباين الرفوف بيزيدو 40%.'},
 {id:'s3',n:'دعاء',r:'safety',cost:1200,wage:45,lv:9,d:'بتراقب السلامة. القطع الفاشلة بتنزل للنص.'},
 {id:'s4',n:'كنان',r:'maker',cost:4200,wage:120,sec:32,q:1,lv:14,d:'أسرع إيدين بالسوق.'},
 {id:'s5',n:'الست هند',r:'maker',cost:12000,wage:300,sec:38,q:2,lv:20,d:'خبرة ثلاثين سنة. ما بيطلع من تحت إيدها إلا الممتاز.'},
];
const UPS={
 bench:{n:'طاولة الشغل',d:'قطع أكتر بكل طبخة',max:8,c:90,k:2.35,f:l=>`${3+l*2} قطع بالطبخة`},
 press:{n:'المكبس',d:'منطقة الكبس والقص أوسع، وجودة أعلى',max:6,c:120,k:2.5,f:l=>`+${l*4} جودة`},
 dry:{n:'غرفة التنشيف',d:'فرصة ترفع الجودة درجة لحالها',max:6,c:260,k:2.3,f:l=>`${l*7}% فرصة`},
 shelf:{n:'رفوف العرض',d:'أصناف أكتر معروضة للمارّة',max:8,c:80,k:1.9,f:l=>`${3+l} رفوف`},
 front:{n:'واجهة المحل',d:'مارّة أكتر، وطلبات خاصة أكتر',max:8,c:140,k:2.3,f:l=>`+${l*10}% زباين`},
 store:{n:'المستودع',d:'سعة أكبر للمواد',max:8,c:100,k:2,f:l=>`${40+l*40} من كل مادة`},
 lab:{n:'المختبر',d:'خانات ألوان وتأثيرات أكتر، ونتايج أحلى',max:5,c:300,k:2.5,f:l=>`${l<1?2:3} ألوان، ${1+Math.min(3,Math.ceil(l*.7))} تأثيرات`},
 safe:{n:'عدّة السلامة',d:'قطع فاشلة أقل، والمفتّش بيطلع مبسوط',max:5,c:150,k:2.2,f:l=>`درجة سلامة ${l}`},
 ads:{n:'الدعاية',d:'سمعة أكتر من كل بيعة وكل عرض',max:6,c:220,k:2.5,f:l=>`+${l*15}% سمعة`},
 roof:{n:'منصّة العروض',d:'أجر أعلى للعروض وطلبات أكتر',max:5,c:500,k:2.7,f:l=>`+${l*12}% أجر العرض`},
 branch:{n:'فرع جديد',d:'محل تاني باسمك بحارة تانية، بيدخّل كل يوم',max:10,c:6000,k:1.75,f:l=>`${(l*350).toLocaleString('en-US')} كل يوم`},
 buyer:{n:'دفتر التموين',d:'المعلّمين بيشترو المواد الناقصة لحالهم',max:1,c:1500,k:1,f:l=>l?'شغّال':'مو شغّال'},
};
const EVENTS=[
 {id:'none',w:6,n:'يوم عادي',d:'الشغل ماشي متل كل يوم.'},
 {id:'feast',w:2,n:'عيد بالحارة',d:'الزباين الضعف، وعم يدفعو أكتر.',cust:1.9,pay:1.15},
 {id:'rain',w:2,n:'مطر',d:'الحركة خفيفة اليوم. وقت مناسب للمختبر.',cust:.6},
 {id:'sale',w:2,n:'شاحنة المواد وصلت',d:'كل المواد أرخص 30%.',mat:.7},
 {id:'short',w:1,n:'المواد شحيحة',d:'أسعار المواد أغلى 35%.',mat:1.35},
 {id:'insp',w:1.5,n:'المفتّش جاي',d:'إذا سلامتك منيحة بياخد السمعة لفوق.',insp:1},
 {id:'wed',w:2,n:'موسم أعراس',d:'الأبيض والذهبي والزهري مطلوبين.',cols:['wht','gld','pnk']},
 {id:'match',w:1.5,n:'مباراة كبيرة',d:'الأخضر والأحمر عم يطيرو من الرفوف.',cols:['grn','red']},
];
const PEOPLE=['أبو محمود','أم خليل','ليان','سامر','الحاجة نجاح','يزن','المختار','هالة','جود','أبو العبد','ريما','مجد','الأستاذ فؤاد','تالا','عمر','ست البيت أم رياض'];
const OCC=['عرس ابني','تخرّج بنتي','عيد ميلاد أخي الصغير','سهرة العيد','افتتاح المحل','رجعة خالي من السفر','نجاح الولاد','ليلة رأس السنة','خطبة أختي','فوز الفريق'];
const VENUES=[
 {s:'roofs',n:'سطوح الحارة',who:'مختار الحارة',t:'سهرة الحارة',lv:3,b:10},
 {s:'lake',n:'البحيرة',who:'نادي القوارب',t:'ليلة القوارب',lv:6,b:12},
 {s:'corn',n:'الكورنيش',who:'بلدية البحر',t:'افتتاح الصيف',lv:10,b:14},
 {s:'castle',n:'القلعة',who:'مهرجان القلعة',t:'ليلة القلعة',lv:14,b:16},
 {s:'desert',n:'الصحرا',who:'مخيّم النجوم',t:'سهرة الرمل',lv:19,b:18},
 {s:'corn',n:'الكورنيش',who:'لجنة رأس السنة',t:'آخر ليلة بالسنة',lv:24,b:22},
];
const RIVALS=['مفرقعات البرق','ورشة أبو شرارة','معمل القمر'];

// مهام المعلّم
const MISS=[
 {t:'اشتري مواد لأول شرّارة',d:'بالتصنيع، افتح «نجمة الولاد» واضغط «اشتري الناقص».',c:s=>s.stats.bought>=1,r:[40,0],go:'craft'},
 {t:'اصنع أول طبخة',d:'من التصنيع اختار «نجمة الولاد» واشتغلها بإيدك.',c:s=>s.stats.batches>=1,r:[40,1],go:'craft'},
 {t:'حطّها عالرف',d:'بالمحل، اعرض أي صنف على رف ليشوفوه المارّة.',c:s=>s.shelf.length>=1,r:[30,0],go:'shop'},
 {t:'اخدم 3 زباين',d:'اقبل طلباتهم الخاصة، جهّزها، وسلّمها بموعدها.',c:s=>s.stats.served>=3,r:[60,1],go:'shop'},
 {t:'اخترع أول وصفة',d:'بالمختبر: نوع، شكل، لون. جرّبها وبعدين احفظها.',c:s=>s.stats.invented>=1,r:[80,3],go:'lab'},
 {t:'وصّل للمستوى 3',d:'كل صناعة وبيعة بتعطيك خبرة.',c:s=>s.lv>=3,r:[80,2],go:'craft'},
 {t:'طوّر طاولة الشغل',d:'من التطوير، زيد عدد القطع بكل طبخة.',c:s=>(s.up.bench||0)>=1,r:[60,1],go:'ups'},
 {t:'سلّم طلبية جملة',d:'الطلبيات بتدفع أكتر، بس إلها موعد.',c:s=>s.stats.orders>=1,r:[120,2],go:'orders'},
 {t:'اعمل أول عرض',d:'رتّب القطع على الخط الزمني وولّع السما.',c:s=>s.stats.shows>=1,r:[150,4],go:'shows'},
 {t:'اطلع بقطعة «تحفة»',d:'شغل إيد دقيق بكل المراحل.',c:s=>s.stats.master>=1,r:[120,2],go:'craft'},
 {t:'وظّف أول معلّم',d:'بيشتغل وإنت مع الزباين.',c:s=>Object.keys(s.staff).length>=1,r:[150,2],go:'staff'},
 {t:'اكشف وصفة سرية',d:'اقرا ألغاز الدفتر العتيق وطبّقها بالمختبر.',c:s=>s.stats.secrets>=1,r:[250,5],go:'secrets'},
 {t:'اجمع 40 وصفة',d:'الكتالوج عم يكبر.',c:s=>knownCount()>=40,r:[400,5],go:'craft'},
 {t:'عيار مظبوط',d:'اوصل للعيار المثالي باختراع من عندك.',c:s=>s.stats.perfect>=1,r:[300,5],go:'lab'},
 {t:'عرض بخمس نجوم',d:'نوّع، والتزم بالألوان المطلوبة، وقوّي الختام.',c:s=>s.stats.five>=1,r:[600,8],go:'shows'},
 {t:'اربح مهرجان السما',d:'بيصير كل 5 أيام ضد ورشات تانية.',c:s=>s.stats.wins>=1,r:[1200,10],go:'shows'},
 {t:'اكشف 10 أسرار',d:'نص دفتر المعلّم تقريباً.',c:s=>s.stats.secrets>=10,r:[2500,15],go:'secrets'},
 {t:'وصّل للمستوى 20',d:'صار اسمك معروف بكل المدينة.',c:s=>s.lv>=20,r:[5000,15],go:'craft'},
 {t:'كمّل الكتالوج',d:'كل الوصفات، وكل الأسرار.',c:s=>RECIPES.every(r=>s.known[r.id]),r:[50000,50],go:'craft'},
];
const ACH=[
 ['بداية شرارة','اصنع 10 قطع',s=>s.stats.made,10],['خط إنتاج','اصنع 200 قطعة',s=>s.stats.made,200],['معمل كبير','اصنع 2000 قطعة',s=>s.stats.made,2000],
 ['بيّاع','بيع 50 قطعة',s=>s.stats.sold,50],['شيخ السوق','بيع 1000 قطعة',s=>s.stats.sold,1000],['لسان حلو','اخدم 50 زبون',s=>s.stats.served,50],['فاهم عليهم','اخدم 300 زبون',s=>s.stats.served,300],
 ['جيبة مليانة','اجمع 5,000 بالمجموع',s=>s.stats.earned,5000],['تاجر','اجمع 100,000 بالمجموع',s=>s.stats.earned,100000],['مليونير الحارة','اجمع مليون بالمجموع',s=>s.stats.earned,1000000],
 ['مخترع','احفظ 5 اختراعات',s=>s.stats.invented,5],['عقل مفرقع','احفظ 25 اختراع',s=>s.stats.invented,25],['عيار الذهب','5 اختراعات بعيار مثالي',s=>s.stats.perfect,5],
 ['فضولي','اكشف 3 أسرار',s=>s.stats.secrets,3],['حافظ السر','اكشف كل الأسرار',s=>s.stats.secrets,RECIPES.filter(r=>r.secret).length],
 ['إيد ناعمة','اطلع بـ 20 تحفة',s=>s.stats.master,20],['إيد من ذهب','اطلع بـ 300 تحفة',s=>s.stats.master,300],
 ['ليلة أولى','اعمل عرض',s=>s.stats.shows,1],['مايسترو','اعمل 20 عرض',s=>s.stats.shows,20],['خمس نجوم','5 عروض بخمس نجوم',s=>s.stats.five,5],
 ['بطل المهرجان','اربح المهرجان',s=>s.stats.wins,1],['أسطورة','اربح المهرجان 5 مرات',s=>s.stats.wins,5],
 ['قدّ كلمتي','سلّم 10 طلبيات',s=>s.stats.orders,10],['شريك الجملة','سلّم 60 طلبية',s=>s.stats.orders,60],
 ['أسبوع','كمّل 7 أيام',s=>s.day-1,7],['شهر','كمّل 30 يوم',s=>s.day-1,30],
 ['صاحب مجموعة','اعرف 60 وصفة',()=>knownCount(),60],['موسوعة','اعرف كل الوصفات',()=>knownCount(),RECIPES.length],
 ['معلّم صنف','وصّل وصفة لإتقان كامل',s=>Object.values(s.made).filter(n=>n>=60).length,1],['معلّم كبير','10 وصفات بإتقان كامل',s=>Object.values(s.made).filter(n=>n>=60).length,10],
];
