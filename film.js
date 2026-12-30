{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
/* ---------- الفيلم: اللقطات بسرعة 24 ---------- */
const N=802,FPS=24,IN=.065,OUT=.925; // جزء البداية وجزء الختام من التمرير
const STAGES=[[0,'الصباح',2,26],[30,'الجمر',36,92],[102,'لفّ اللحم',116,172],[190,'التنور',202,252],[266,'القصدير والخيش',278,390],[402,'الصبر',416,484],[494,'رفع الخيش',506,572],[588,'فتح القصدير',602,658],[674,'الصينية',686,730],[742,'السفرة',756,802]];
const PAN=[[0,62],[30,60],[55,46],[85,60],[95,58],[106,42],[178,42],[192,60],[396,60],[416,42],[492,42],[530,48],[582,48],[592,42],[664,42],[680,58],[734,60],[802,60]];
const film=$('film'),frame=$('frame'),v=$('v'),still=$('still'),caps=[...document.querySelectorAll('.cap')],nav=$('nav'),hello=$('hello'),load=$('load'),dark=$('dark'),count=$('count'),glow=$('glow').getContext('2d');
const span=()=>film.offsetHeight-innerHeight;
const pos=()=>clamp(-film.getBoundingClientRect().top/span());
const toFrame=f=>scrollTo({top:film.offsetTop+(IN+(OUT-IN)*(f/(N-1)))*span(),behavior:calm?'auto':'smooth'});
let ready=false,seekAt=-1,shown=-1;
const touch=matchMedia('(pointer:coarse)').matches||innerWidth<innerHeight;
/* الجوال: 344 لقطة صور، كل 4 في ملف. نفكّ القريب من موضع التمرير بس، ونقفل البعيد عشان الذاكرة */
const SW=448,SH=796,SHEETS=101,cv=$('shots'),cx=cv.getContext('2d',{alpha:false}),blobs=[],maps=new Map(),busy=new Set();let lastS=0,dir=1,drawn='',got=0;
const open1=async i=>{if(i<0||i>=SHEETS||maps.has(i)||busy.has(i)||!blobs[i])return;busy.add(i);
  try{let m;try{m=await createImageBitmap(blobs[i])}catch{m=new Image();m.src=URL.createObjectURL(blobs[i]);await m.decode()}maps.set(i,m);
    if(maps.size>8){let far=-1,d=-1;for(const k of maps.keys()){const q=Math.abs(k-lastS);if(q>d){d=q;far=k}}const o=maps.get(far);maps.delete(far);o.close?o.close():URL.revokeObjectURL(o.src)}}catch{}busy.delete(i)};
function shots(f){
  const x=clamp(f/2,0,SHEETS*4-2),i=Math.floor(x),t=x-i,s=i>>2;if(s!==lastS){dir=s>lastS?1:-1;lastS=s}
  open1(s);open1(s+dir);open1(s+dir*2);open1(s-dir);
  const key=x.toFixed(2);if(key===drawn)return;const at=j=>{const m=maps.get(j>>2);if(!m)return 0;cx.drawImage(m,(j&1)*SW,(j>>1&1)*SH,SW,SH,0,0,SW,SH);return 1};
  if(!at(i)){ // الملف ما وصل: نعرض أقرب لقطة وصلت بدل ما تتجمد الصورة
    if(blobs[s])return;let n=-1;for(let k=0;k<SHEETS;k++)if(blobs[k]&&(n<0||Math.abs(k-s)<Math.abs(n-s)))n=k;
    if(n<0)return;open1(n);if(at(n<s?n*4+3:n*4)&&!cv.style.opacity)cv.style.opacity=1;return}
  if(t>.04){cx.globalAlpha=t;at(i+1);cx.globalAlpha=1}drawn=key;if(!cv.style.opacity)cv.style.opacity=1;
}
if(touch){ready=true;v.remove();
  // الأقرب لموضع التمرير أول، ووحدة من كل 5 قبل غيرها عشان النت البطيء
  const q=[...Array(SHEETS).keys()];
  const next=()=>{if(!q.length)return -1;let k=0;for(let j=0;j<q.length;j++){const d=j=>{const o=q[j]-lastS;return(o<0?-o*2:o)+(q[j]%5?14:0)};if(d(j)<d(k))k=j}return q.splice(k,1)[0]};
  const work=async()=>{for(let i;(i=next())>=0;){for(let t=0;t<3;t++){try{const r=await fetch(`f/${i}.webp?v=5`);if(!r.ok)throw 0;blobs[i]=await r.blob();break}catch{await new Promise(r=>setTimeout(r,500*(t+1)))}}
    got++;load.style.setProperty('--l',Math.min(1,got/10).toFixed(2));if(got>=10)load.classList.add('ok');drawn='';if(Math.abs(i-lastS)<3)open1(i)}};
  for(let k=0;k<5;k++)work();
}else (async()=>{try{
  const r=await fetch("film.mp4?v=5");if(!r.ok)throw 0;let g=0;const parts=[],rd=r.body.getReader();
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);g+=value.length;load.style.setProperty('--l',Math.min(1,g/17315887).toFixed(3))}
  v.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
  v.addEventListener('loadeddata',()=>{const q=v.play();q&&q.then(()=>v.pause(),()=>{});ready=true;load.classList.add('ok');v.style.opacity=1},{once:true});v.load();
}catch{load.classList.add('ok')}})();
v.addEventListener('seeked',()=>{if(innerWidth>innerHeight)glow.drawImage(v,0,0,36,64)});
still.addEventListener('load',()=>{if(!ready||touch)glow.drawImage(still,0,0,36,64)});

/* ---------- بناء النقاط والبطاقات ---------- */
$('dots').innerHTML=STAGES.map((s,i)=>`<button type="button" aria-label="${s[1]}" data-f="${s[2]}"></button>`).join('');
$('strip').innerHTML=STAGES.map((s,i)=>`<button type="button" data-f="${(s[2]+s[3])/2|0}"><img src="s${i}.jpg?v=5" alt="" loading="lazy" width="720" height="1280"><span>${s[1]}</span></button>`).join('');
for(const b of document.querySelectorAll('[data-f]'))b.onclick=()=>toFrame(+b.dataset.f);
const dots=[...$('dots').children];
addEventListener('keydown',e=>{if(!['PageDown','PageUp'].includes(e.key)||pos()>=1||/INPUT|SELECT/.test(e.target.tagName))return;const f=(pos()-IN)/(OUT-IN)*(N-1),n=e.key==='PageDown'?STAGES.find(s=>s[2]>f+6):[...STAGES].reverse().find(s=>s[2]<f-6);if(n){e.preventDefault();toFrame(n[2]+8)}});

/* ---------- البخار ---------- */
const mc=$('mist'),gl=mc.getContext('webgl',{premultipliedAlpha:true,alpha:true});let mist=()=>{mc.style.display='none'};
let mAt=0;const trail=[];const wipe=(x,y)=>{trail.unshift({x:x/innerWidth,y:1-y/innerHeight,t:performance.now()});if(trail.length>14)trail.pop()};
addEventListener('pointermove',e=>wipe(e.clientX,e.clientY),{passive:true});addEventListener('touchmove',e=>wipe(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
if(!gl){document.documentElement.classList.add('nomist');$('loadt').textContent='انزل وشوف الفيلم'}
if(gl){const F=`precision highp float;uniform vec2 R;uniform float T,K;uniform vec3 W[14];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float b(vec2 p){float s=0.,a=.5;for(int i=0;i<${touch?3:5};i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
void main(){vec2 u=gl_FragCoord.xy/R,p=u*vec2(R.x/R.y,1.);vec2 q=vec2(b(p*2.4+T*.03),b(p*2.4+5.2-T*.024));float f=b(p*2.6+q*1.5+vec2(T*.02,-T*.045));
 float w=0.;for(int i=0;i<14;i++){vec2 d=(u-W[i].xy)*vec2(R.x/R.y,1.);w=max(w,W[i].z*smoothstep(.2+.07*f,.04,length(d)+(f-.5)*.09));}
 float a=smoothstep(1.-K*1.5,1.5-K*1.5,f*.75+.25*(1.-u.y));a=max(a,smoothstep(.72,1.,K));a*=1.-w*.93;
 vec3 c=mix(vec3(.88,.84,.77),vec3(.98,.965,.93),smoothstep(.28,.66,f));gl_FragColor=vec4(c*a,a);}`;
 const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,F]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));gl.attachShader(P,x)}
 gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 const U=k=>gl.getUniformLocation(P,k),uR=U('R'),uT=U('T'),uK=U('K'),uW=U('W'),W=new Float32Array(42);
 mist=(k,now)=>{mc.style.display=k>.002?'':'none';if(k<=.002)return;if(touch&&now-mAt<30)return;mAt=now;const Q=touch?5:3,w=Math.ceil(innerWidth/Q),h=Math.ceil(innerHeight/Q);if(mc.width!==w||mc.height!==h){mc.width=w;mc.height=h;gl.viewport(0,0,w,h)}
  for(let i=0;i<14;i++){const t=trail[i];W[i*3]=t?t.x:0;W[i*3+1]=t?t.y:0;W[i*3+2]=t?clamp(1.25-(now-t.t)/2600):0}
  // بدون لمس: فتحة هادية فوق التنور تلمّح للي تحت البخار
  if(!trail.length||now-trail[0].t>2600){const wide=innerWidth>innerHeight;W[39]=(wide?.35:.5)+Math.sin(now*.00035)*(wide?.03:.09);W[40]=.455+Math.cos(now*.0005)*.03;W[41]=.95}
  gl.uniform2f(uR,w,h);gl.uniform1f(uT,calm?4:now/1000);gl.uniform1f(uK,k);gl.uniform3fv(uW,W);gl.drawArrays(gl.TRIANGLES,0,3)}}

/* ---------- الصوت: نار وليل، يُصنع بالكود ---------- */
let ac,fireG,nightG;const snd=$('snd');
snd.onclick=()=>{const on=snd.getAttribute('aria-pressed')!=='true';snd.setAttribute('aria-pressed',on);
  if(!ac){ac=new(window.AudioContext||webkitAudioContext)();const L=ac.sampleRate*4,mk=fn=>{const b=ac.createBuffer(1,L,ac.sampleRate),d=b.getChannelData(0);fn(d);const s=ac.createBufferSource();s.buffer=b;s.loop=true;const g=ac.createGain();g.gain.value=0;s.connect(g).connect(ac.destination);s.start();return g};
    fireG=mk(d=>{let y=0;for(let i=0;i<L;i++){y+=((Math.random()*2-1)-y)*.03;d[i]=y*.9}for(let k=0;k<70;k++){const o=Math.random()*(L-900)|0,a=.15+Math.random()*.6;for(let j=0;j<700;j++)d[o+j]+=(Math.random()*2-1)*a*Math.exp(-j/(40+Math.random()*60))}});
    nightG=mk(d=>{let y=0;for(let i=0;i<L;i++){y+=((Math.random()*2-1)-y)*.008;d[i]=y*.7}
      for(let k=0;k<9;k++){const o=Math.random()*(L-9000)|0,f=2600+Math.random()*1800,n=2200+Math.random()*2600|0;let ph=0;for(let j=0;j<n;j++){const u=j/n;ph+=2*Math.PI*(f+900*Math.sin(u*Math.PI*(2+k%3)))/ac.sampleRate;d[o+j]+=Math.sin(ph)*Math.sin(Math.PI*u)**2*.05}}})}
  ac.resume();if(!on){fireG.gain.setTargetAtTime(0,ac.currentTime,.2);nightG.gain.setTargetAtTime(0,ac.currentTime,.2)}};
const audio=(f,p)=>{if(!ac||snd.getAttribute('aria-pressed')!=='true')return;const live=p<1?1:0,fi=live*Math.max(ss(8,45,f)*(1-ss(285,325,f)),.75*ss(505,530,f)*(1-ss(650,690,f))),ni=live*(.35+.65*ss(325,400,f))*.8;fireG.gain.setTargetAtTime(fi*.5,ac.currentTime,.25);nightG.gain.setTargetAtTime(ni*.5,ac.currentTime,.4)};

/* ---------- الحلقة ---------- */
let done=-1,cur=pos(),last=0,stage=-1,hold=false;
function paint(p,now){
  const f=clamp((p-IN*.55)/(OUT-IN*.55))*(N-1),k=1-ss(.004,IN,p);
  mist(k,now);const hi=ss(0,IN*.62,p);hello.style.opacity=1-hi;hello.style.transform=`translateY(${-hi*22}vh) scale(${1+hi*.18})`;if(!touch)hello.style.filter=hi>.01?`blur(${hi*16}px)`:'';hello.style.visibility=hi>=1?'hidden':'';load.style.opacity=1-ss(0,.012,p);
  let s=0;STAGES.forEach((x,i)=>{if(f>=x[0])s=i});
  if(s!==stage){stage=s;$('num').textContent=`${s+1} من ${STAGES.length}`;dots.forEach((d,i)=>d.setAttribute('aria-current',i===s));if(!ready||touch&&!maps.has(lastS))still.src=`s${s}.jpg?v=5`}
  caps.forEach((c,i)=>{const[,,a,b]=STAGES[i],end=i===STAGES.length-1?1:1-ss(b-6,b+6,f),st=i===0?ss(IN*.75,IN*1.15,p):ss(a-8,a+8,f),o=st*end*(1-ss(OUT,OUT+.02,p));if(o<=.01&&c.dataset.h==='1')return;c.dataset.h=o<=.01?'1':'0';c.style.visibility=o>.01?'visible':'hidden';c.style.opacity=o;const y=(1-st)*34-(1-end)*26,bl=(1-st*end)*9;c.style.transform=`translateY(${y.toFixed(1)}px)`;if(!touch)c.style.filter=bl>.2?`blur(${bl.toFixed(1)}px)`:''});
  count.style.opacity=ss(IN*.8,IN*1.2,p)*(1-ss(OUT,OUT+.015,p));count.style.setProperty('--f',(f/(N-1)).toFixed(4));
  const e=ss(OUT+.012,.995,p);dark.style.opacity=ss(OUT,OUT+.03,p);frame.style.clipPath=e>0?`inset(${mix(0,13,e)}% ${mix(0,innerWidth<innerHeight?6:9,e)}% ${mix(0,13,e)}% round ${e*30}px)`:'';
  nav.classList.remove('solid');nav.classList.toggle('day',p<IN*.6||p>OUT+.02&&e>.35);nav.classList.toggle('top',p<IN*.6||p>OUT&&p<1);
  // الشاشة العريضة تقص الفيلم، فنحرّك القص مع المشهد: ننزل للتنور ونطلع للنجوم
  let y=PAN[0][1];for(let i=1;i<PAN.length;i++)y=mix(y,PAN[i][1],ss(PAN[i-1][0],PAN[i][0],f));$('reel').style.setProperty('--y',y.toFixed(1)+'%');
  if(touch)shots(f);else if(ready){const t=(Math.round(f)+.5)/FPS;if(!v.seeking&&Math.abs(t-seekAt)>.02){seekAt=t;v.currentTime=t}}
  audio(f,p);
}
function tick(now){requestAnimationFrame(tick);if(hold)return;const dt=Math.min(now-last,100);last=now;if(film.getBoundingClientRect().bottom<-50){nav.classList.add('day','solid');nav.classList.remove('top');audio(0,1);return}
  const g=pos();cur=calm?g:cur+(g-cur)*(1-Math.exp(-dt*.0085));if(Math.abs(g-cur)<.00004)cur=g;if(touch&&cur===done&&cur>IN&&drawn&&maps.has(lastS))return;done=cur;paint(cur,now)}
requestAnimationFrame(tick);
window.jamr={at(p,t=9000){hold=p!=null;if(hold)paint(p,t)},wipe,has:p=>maps.has(lastS),v,stat:()=>({drawn,maps:maps.size,got})};

/* ---------- الصينية والمنيو والحجز ---------- */
const PINS=[[50,47,'اللحم','نضج ملفوف على الجمر، ويطيح من عظمه.'],[26,65,'الرز','رز بالزعفران، يشرب دهن اللحم.'],[18,18,'السحاوق','طماط وبسباس، يكسر الدسم.'],[37,12,'العسل','قطرة منه مع اللحم، والباقي عليك.'],[86,16,'الخبز','حار من التنور، ومعه المرق.']];
$('pins').innerHTML=PINS.map((p,i)=>`<button type="button" style="right:${100-p[0]}%;top:${p[1]}%" aria-label="${p[2]}" aria-pressed="${!i}"></button>`).join('');
const pins=[...$('pins').children],tell=i=>{pins.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));$('tell').children[0].textContent=PINS[i][2];$('tell').children[1].textContent=PINS[i][3]};pins.forEach((b,i)=>b.onclick=()=>tell(i));tell(0);
}
