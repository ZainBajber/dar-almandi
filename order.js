{
/* ===== بيانات المطعم: تتغيّر من هنا ===== */
const PHONE='';   // رقم واتساب المطعم بالمفتاح الدولي وبدون +، فاضي = يختار الزبون جهة الاتصال
const ACCOUNT=''; // بيانات التحويل اللي تطلع للزبون
const M=[ // الاسم، الوصف، السعر، الباقي، كمية اليوم
 ['كور غنم','ملفوف بالقصدير، ما يطلع إلا ناجح بالملي',6000,3,8],
 ['لحم مندي','نفر، معلّق فوق الجمر',4500,12,20],
 ['لحم حنيذ','نفر، ملفوف بالقصدير وينضج على مهله',4500,9,15],
 ['دجاج مندي','نص دجاجة مع الرز',2500,17,30]].map(([n,d,p,q,full])=>({n,d,p,q,full,c:0}));
/* ======================================== */
const $=i=>document.getElementById(i),fmt=x=>x.toLocaleString('en-US')+' ريال',esc=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const PCT=[[25,'ربع المبلغ'],[50,'نص المبلغ'],[100,'كامل']];let pct=50,no=1,rec='';
const orders=[{no:no++,name:'أبو سالم',items:[[1,2]],when:'12:30',st:0}];
const total=()=>M.reduce((s,m)=>s+m.c*m.p,0),dep=t=>Math.ceil(t*pct/100);
const text=items=>items.map(([i,c])=>`${c} × ${M[i].n}`).join('، ');
const picked=()=>M.flatMap((m,i)=>m.c?[[i,m.c]]:[]);
const step=(k,i,v,lo,hi,name)=>`<div class="step"><button type="button" data-${k}="${i}" data-d="-1" aria-label="نقّص ${name}"${v<=lo?' disabled':''}>−</button><output>${v}</output><button type="button" data-${k}="${i}" data-d="1" aria-label="زِد ${name}"${v>=hi?' disabled':''}>+</button></div>`;
function draw(){
  const act=document.activeElement,key=act&&act.dataset&&act.dataset.d?`[data-${act.dataset.pick!=null?'pick':'q'}="${act.dataset.pick??act.dataset.q}"][data-d="${act.dataset.d}"]`:'';
  $('list').innerHTML=M.map((m,i)=>`<li class="${m.q<1?'none':m.q<=3?'few':''}"><div><h3>${m.n}</h3><p>${m.d}، <b>${fmt(m.p)}</b></p></div>${step('pick',i,m.c,0,m.q,m.n)}<div class="left" style="--q:${Math.min(1,m.q/m.full)}"><span>${m.q<1?'خلص اليوم':m.q<=3?`باقي ${m.q} بس`:`باقي ${m.q}`}</span><i></i></div></li>`).join('');
  $('stock').innerHTML=M.map((m,i)=>`<div class="row"><span>${m.n}</span>${step('q',i,m.q,0,99,m.n)}</div>`).join('');
  $('pct').innerHTML=PCT.map(([v,t])=>`<button type="button" data-pct="${v}" aria-pressed="${v===pct}">${t}</button>`).join('');
  $('orders').innerHTML=orders.map((o,k)=>`<div class="ord${o.st?' ok':''}"><p>${esc(o.name)}: ${text(o.items)}<small>${o.when}، العربون ${fmt(o.dep)}</small></p>${o.rec?`<button type="button" class="rec" data-rec="${k}"><img src="${o.rec}" alt="">شوف السند</button>`:''}<span class="st">${o.st?'تأكد الطلب، ونقص من الباقي':o.rec?'وصل السند، شيّك حسابك ثم أكّد':'ما أرسل السند، لا تجهّز شي'}</span>${o.st?'':`<div><button type="button" data-ok="${k}">وصل العربون</button><button type="button" data-no="${k}">ألغِ الطلب</button></div>`}</div>`).join('')||'<p class="lead" style="margin:0">ما فيه طلبات الحين. اطلب من فوق وبيطلع هنا.</p>';
  const t=total();
  $('sum').innerHTML=t?picked().map(([i,c])=>`<div><dt>${c} × ${M[i].n}</dt><dd>${fmt(c*M[i].p)}</dd></div>`).join('')+`<div><dt>المجموع</dt><dd>${fmt(t)}</dd></div><div class="dep"><dt>العربون الحين</dt><dd>${fmt(dep(t))}</dd></div>`:'<div><dt>ما اخترت شي للحين. <a href="#menu" style="color:var(--rug)">اختر من القدر</a></dt></div>';
  $('payt').innerHTML=(t?`حوّل <strong>${fmt(dep(t))}</strong> على حساب المطعم.`:'اختر طلبك ويطلع لك مبلغ العربون.')+`<br>${ACCOUNT?esc(ACCOUNT):'رقم الحساب يطلع هنا (يحدده المطعم).'}`;
  $('up').className='up'+(rec?' has':'');$('upt').innerHTML=rec?`<img src="${rec}" alt=""><span>وصلت صورة السند<small>اضغط لو تبغى تغيّرها</small></span>`:'<svg viewBox="0 0 24 24"><path d="M12 15V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg><span>ارفع صورة السند<small>صورة من الجوال أو لقطة شاشة</small></span>';
  btn();if(key)document.querySelector(key)?.focus({preventScroll:true});
}
const msg=()=>`السلام عليكم، طلب من موقع دار المندي\nالاسم: ${$('f-name').value.trim()}\nالطلب: ${text(picked())}\nالوقت: ${$('f-time').value}\nالاستلام: ${$('f-how').value}\nالمجموع: ${fmt(total())}\nالعربون: ${fmt(dep(total()))}\nالسند: مرفوع في الموقع`;
const why=()=>!total()?'اختر طلبك أول':!$('f-name').value.trim()?'اكتب اسمك':!rec?'ارفع صورة السند':'';
const btn=()=>{const w=why();$('wa').setAttribute('aria-disabled',!!w);$('wa').textContent=w||'أرسل الطلب بالواتساب';if(w){$('wa').removeAttribute('target');$('wa').href=total()?'#form':'#menu'}else{$('wa').target='_blank';$('wa').rel='noopener';$('wa').href=`https://wa.me/${PHONE}?text=`+encodeURIComponent(msg())}};
orders[0].dep=dep(2*M[1].p);
$('form').addEventListener('input',()=>{$('said').textContent='';btn()});$('form').addEventListener('submit',e=>e.preventDefault());
$('f-rec').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;const im=new Image();const u=URL.createObjectURL(f);
  // نصغّر الصورة قبل حفظها عشان تبقى خفيفة
  try{im.src=u;await im.decode();const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);rec=c.toDataURL('image/jpeg',.8);$('said').textContent=''}
  catch{e.target.value='';$('said').textContent='ما قدرنا نفتح الملف، اختر صورة ثانية'}URL.revokeObjectURL(u);draw()});
$('wa').addEventListener('click',e=>{if(why()){if(total()){e.preventDefault();($('f-name').value.trim()?$('f-rec'):$('f-name')).focus()}return}
  orders.unshift({no:no++,name:$('f-name').value.trim(),items:picked(),when:$('f-time').value,dep:dep(total()),st:0,rec});
  setTimeout(()=>{M.forEach(m=>m.c=0);rec='';$('f-rec').value='';draw();$('said').textContent='طلع الطلب في لوحة المطعم تحت'},60)});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.pick!=null){const m=M[d.pick];m.c=Math.max(0,Math.min(m.q,m.c+ +d.d))}
  else if(d.q!=null){const m=M[d.q];m.q=Math.max(0,m.q+ +d.d);m.c=Math.min(m.c,m.q)}
  else if(d.pct)pct=+d.pct;
  else if(d.rec!=null){$('big').querySelector('img').src=orders[d.rec].rec;$('big').showModal();return}
  else if(d.ok!=null){const o=orders[d.ok];o.st=1;o.items.forEach(([i,c])=>{M[i].q=Math.max(0,M[i].q-c);M[i].c=Math.min(M[i].c,M[i].q)})}
  else if(d.no!=null)orders.splice(d.no,1);
  else return;draw()});
draw();
{const d=new Date(Date.now()+3*36e5),m=d.getUTCHours()*60+d.getUTCMinutes(),on=d.getUTCDay()!==5&&m>=600&&m<870;$('open').textContent=on?'مفتوحين الحين':'مقفلين الحين.'} // توقيت سيئون
}
