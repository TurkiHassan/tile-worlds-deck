// The page: the same worlds, live, one slide at a time; every slide can be touched.
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=$('#deck'),cvs=$('canvas');
const UI={ar:{of:(i,n)=>`${i} من ${n}`,pick:'اختر',play:'شغّل العرض',playSound:'شغّل العرض بالصوت',browse:'تصفّح بنفسك',home:'من البداية',again:'أعد المشهد',prev:'الشريحة السابقة',next:'الشريحة التالية',nav:'التنقل بين الشرائح',pause:'إيقاف العرض مؤقتًا',mute:'كتم الصوت',unmute:'تشغيل صوت الشرائح',open:'افتح الرابط',flatten:'سطّح الرمز لمسحه',raise:'أعد الرمز مجسّمًا',sample:'رمز تجريبي'},
  en:{of:(i,n)=>`${i} of ${n}`,pick:'Choose',play:'Play the deck',playSound:'Play with sound',browse:'Browse it yourself',home:'From the start',again:'Play it again',prev:'Previous slide',next:'Next slide',nav:'Slides',pause:'Pause',mute:'Mute',unmute:'Turn sound on',open:'Open the link',flatten:'Flatten the code to scan it',raise:'Stand it up again',sample:'Sample code'}};
const oops=m=>{const e=$('#oops');e.style.display='block';e.textContent=m;window.pageError=m};
let deck;try{deck=DECK=JSON.parse($('#spec').textContent)}catch(e){oops('deck.json cannot be read: '+e.message);return}
RTL=(deck.dir??(/^(ar|fa|ur|he)/.test(deck.lang??'ar')?'rtl':'ltr'))==='rtl';SX=RTL?1:-1;const T0=deck.words=Object.assign({},UI[(deck.lang??'ar').slice(0,2)]??UI.en,deck.words),html=document.documentElement;html.lang=deck.lang??'ar';html.dir=RTL?'rtl':'ltr';document.title=deck.title??'';$('meta[name=description]').content=deck.description??'';root.setAttribute('aria-label',deck.title??'');
theme(deck.theme);{const s=root.style;for(const[k,v]of[['btn0',PAL.brand],['ink0',PAL.ink],['soft0',PAL.soft],['mark1',PAL.mark]])s.setProperty('--'+k,v)}
const calm=matchMedia('(prefers-reduced-motion:reduce)');let still=calm.matches;calm.addEventListener('change',e=>still=e.matches);
const rich=(s,c='')=>String(s??'').replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m])).replace(/\*\*(.+?)\*\*/g,(_,x)=>`<b${c?` class="${c}"`:''}>${x}</b>`),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.innerHTML=x;return e};

// ---- where we are ----
let L=[],S={},SEC=[],SHOTS=[],END=0,cur=0,t=0,cue=[0],from=null,back=null,W=null,story=null,flat=false,wake=0,scale=1,N=0,LAST=0;
const now=()=>performance.now()/1000,I=()=>L[cur],tiles=$('.tiles'),leaving=()=>from&&from.kind==='in';
function sections(){L.forEach((w,i)=>{const s=w.K.slide,e=el('section',[s.place??w.place,w.scrim&&'scrim'].filter(p=>p&&p!=='center').join(' '));e.dataset.k=w.id;const big=s.size?s.size==='big':i===0&&(s.title??'').length<=12,h=el(big?'h1':'h2',!big&&(s.title??'').length>34?'long':'');h.setAttribute('aria-label',s.title);h.innerHTML=String(s.title).replace(/(^| )(\d[\d.,]*) (\S{1,4})(?= |$)/g,'$1$2\u00a0$3').split(/ +/).map((x,i)=>`<span aria-hidden="true" style="--i:${i}">${rich(x)}</span>`).join(' ');e.append(h);if(s.text)e.append(el('p','',rich(s.text)));
    const box=el('div','do'),first=i===0,last=i===L.length-1,own=w.controls.filter(c=>c.kind!=='again'||!(first||last));let sayTo;
    const button=(label,on,main,cls='')=>{const b=el('button','b'+(main?' main':'')+cls,rich(label));b.type='button';b.addEventListener('click',on);box.append(b);return b};
    if(first&&s.controls!=='world'){button(window.SOUND?T0.playSound:T0.play,play,true).dataset.do='play';button(T0.browse,()=>{leave();go(cur+1)}).dataset.do='next'}
    if(!first||s.controls==='world')for(const c of own){if(c.kind==='choice'){const g=el('div','seg world');g.setAttribute('role','group');g.setAttribute('aria-label',c.label??T0.pick);c.options.forEach((o,j)=>{const b=el('button','',rich(o.name));b.type='button';b.setAttribute('aria-pressed',c.start===j);b.addEventListener('click',()=>pick(w,c,j));g.append(b)});c.el=g;box.append(g);c.speaks=c.options.some(o=>o.say)}
      else if(c.kind==='again')button(c.label??T0.again,()=>{leave();again()},true,' world').dataset.do='again';
      else if(c.kind==='act'){button(c.label??T0.again,()=>{leave();if(!c.ready||c.ready(t,cue)){c.run(t);if(c.say){c.out.innerHTML='';setTimeout(()=>{if(I()===w)c.out.innerHTML=rich(c.say,'late')},(c.after??0)*1000)}}},true,' world').dataset.do='act';c.speaks=!!c.say}
      else if(c.kind==='toggle'){let on=false;const b=button(c.label,()=>{leave();on=!on;c.run(on,t);b.innerHTML=rich(on?c.on:c.label)},true,' world');b.dataset.do='toggle';c.off=()=>{on=false;b.innerHTML=rich(c.label)}}
      else if(c.kind==='link'){const a=el('a','b',rich(c.label));a.href=c.href;a.target='_blank';a.rel='noopener';box.append(a)}
      else if(c.kind==='slider'){const g=el('div','age'),id='r'+i;g.innerHTML=`<label for="${id}">${rich(c.label).replace('{n}','<output>0</output>'+(c.unit?' '+rich(c.unit):''))}</label><input type="range" id="${id}" min="${c.min}" max="${c.max}" step="${c.step??1}" value="${c.start??c.min}"${c.cut===undefined?' class="plain"':''}>`;box.append(g);c.el=$('input',g);c.num=$('output',g);c.speaks=!!c.say;c.tell=v=>{if(c.num)c.num.textContent=c.show?c.show(v):v;const h=c.say?rich(c.say(v),c.bad?.(v)?'bad':''):'';if(c.out&&c.out.innerHTML!==h)c.out.innerHTML=h};c.el.addEventListener('input',()=>{leave();wake=now();const v=+c.el.value;c.input(v);c.tell(v)})}
      else if(c.kind==='input'){const id='n'+i,l=el('label','sr world',rich(c.label??c.placeholder)),f=el('input','world');l.htmlFor=id;f.type='text';f.id=id;f.maxLength=c.max;f.autocomplete='off';f.placeholder=c.placeholder??'';box.append(l,f);let T;c.el=f;f.addEventListener('input',()=>{leave();wake=now();clearTimeout(T);T=setTimeout(()=>c.input(f.value,{redraw:k=>story?.redraw(k)}),60)})}
      if(c.speaks){c.out=el('div','say');c.out.setAttribute('aria-live','polite');sayTo=c.out;box.append(c.out)}}
    if(last){if(own.length)button(T0.home,()=>{leave();go(0)}).dataset.do='home';else{button(window.SOUND?T0.playSound:T0.play,play,true).dataset.do='play';button(T0.home,()=>{leave();go(0)}).dataset.do='home'}if(deck.note)box.append(el('div','say',rich(deck.note)))}
    if(box.children.length)e.append(box);$('nav').before(e);SEC.push(e);
    const b=el('button','','<i></i>');b.setAttribute('aria-label',`${T0.of(i+1,L.length)}: ${s.title}`);b.onclick=()=>{leave();go(i)};tiles.append(b)});tiles.style.setProperty('--n',L.length);
  $('nav').setAttribute('aria-label',T0.nav);$('nav [data-do=prev]').setAttribute('aria-label',T0.prev);$('nav [data-do=next]').setAttribute('aria-label',T0.next)}
// each slide's time in the played deck: from the recorded sound when there is one, otherwise from how long its words take to read
function times(){if(deck.timeline){if(deck.timeline.shots.some((s,i)=>s.c.length!==L[i]?.cues.length))throw Error('The sound was made for other slides. Make it again: node sound.mjs, then node build.mjs');SHOTS=deck.timeline.shots;END=deck.timeline.end}else{let s=0;SHOTS=L.map((w,i)=>{const n=((w.K.slide.title??'')+' '+(w.K.slide.text??'')).split(/\s+/).length,d=Math.max(w.hold+.8,n/2.6+1.6),o={k:w.id,s:+s.toFixed(2),c:w.cues};s+=d;return o});END=s+1.4}
  SHOTS.forEach((s,i)=>{L[i].len=(SHOTS[i+1]?.s??END)-s.s;if(s.c)L[i].cues=s.c;L[i].hold=Math.max(L[i].hold,Math.max(...L[i].cues)+(L[i].settle??1.6))})}
const press=(c,i)=>[...c.el.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
function pick(w,c,j){leave();wake=now();press(c,j);if(c.out)c.out.innerHTML=rich(c.options[j].say??'');c.pick(j,t)}
const fresh=()=>{const w=I();w.fresh();w.shown0=-1;for(const c of w.controls){if(c.out)c.out.innerHTML='';if(c.kind==='choice'&&c.el)press(c,c.start??-1);if(c.kind==='slider'&&c.el){c.el.value=c.start??c.min;c.tell(c.start??c.min)}if(c.kind==='toggle')c.off?.()}};
function show(i,d){SEC.forEach((s,j)=>{const was=s.classList.contains('on');s.classList.toggle('on',j===i);if(was&&j!==i){s.classList.add('off');setTimeout(()=>s.classList.remove('off'),420)}s.inert=j!==i;s.style.setProperty('--d',d+'s')});const w=L[i];
  root.style.setProperty('--bg',w.bg.join(' '));root.classList.toggle('dark',w.dark);$('meta[name=theme-color]')?.setAttribute('content',`rgb(${w.bg.join(',')})`);
  [...tiles.children].forEach((b,j)=>{b.classList.toggle('past',j<i);j===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});$('nav [data-do=prev]').disabled=i===0;$('nav [data-do=next]').disabled=i===LAST;$$('.still').forEach(s=>s.classList.toggle('on',+s.dataset.i===i))}
function go(n,{film=false}={}){if(n<0||n>LAST||n===cur&&!film)return;if(film&&n===0){from=null}const o=cur;from=back=null;
  if(flat||still){cur=n;fresh();cue=L[n].cues;t=film?0:L[n].hold;show(n,0);wake=now();if(W&&still){cvs.style.transition='none';cvs.style.opacity=0;requestAnimationFrame(()=>{cvs.style.transition='opacity .3s';cvs.style.opacity=1})}return speak()}
  if(n===o-1&&L[o].enter!=='flip'&&!film){back={k:L[o].id,t,c:cue,q:0};cur=n;t=L[n].hold;cue=L[n].cues;fresh();show(n,.55)}
  else{const kind=n===o+1?L[n].enter:'flip';from={j:L[o].id,t,c:cue,kind};cur=n;t=0;cue=L[n].cues;fresh();show(n,kind==='flip'?.5:.8)}
  wake=now();speak()}
function again(){from={j:L[cur].id,t,c:cue,kind:'flip'};t=0;fresh();wake=now();speak()}

// ---- sound: the voice and the tiles of each slide; the music only when it plays through ----
let AC=null,buf={},nodes=[],mode='quiet',film0=0,loading=null;
const ICON={on:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>',off:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',pause:'<path d="M9 5.5v13M15 5.5v13"/>'};
const icon=()=>{const b=$('nav [data-do=sound]');if(!b)return;b.firstElementChild.innerHTML=mode==='film'?ICON.pause:mode==='voice'?ICON.on:ICON.off;b.setAttribute('aria-pressed',mode!=='quiet');b.setAttribute('aria-label',mode==='film'?T0.pause:mode==='voice'?T0.mute:T0.unmute)};
async function load(){if(!window.SOUND)return false;AC??=new(window.AudioContext||window.webkitAudioContext)();AC.resume();return loading??=Promise.all(Object.entries(SOUND).map(async([k,b])=>{const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);buf[k]=await AC.decodeAudioData(a.buffer)})).then(()=>true)}
function hush(d=.25){for(const{s,g}of nodes){g.gain.cancelScheduledValues(AC.currentTime);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+d);s.stop(AC.currentTime+d+.02)}nodes=[]}
function sound(k,at,off,len,v=1){if(!buf[k])return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=buf[k];g.gain.value=v;s.connect(g).connect(AC.destination);s.start(at,off,len);if(len){g.gain.setValueAtTime(v,at+len-.18);g.gain.linearRampToValueAtTime(0,at+len)}nodes.push({s,g})}
function speak(){if(!AC||mode==='film'||!buf.voice)return;hush();if(mode==='voice'&&!back)sound('voice',AC.currentTime+.02,SHOTS[cur].s,L[cur].len+(cur<LAST?.22:0),1)}
async function play(){const ok=await load();fresh();if(!ok){mode='film';film0=now()+.05}else{hush(.1);mode='film';film0=AC.currentTime+.12;sound('voice',film0,0);sound('music',film0,0)}cur===0?(from=back=null,t=0,cue=L[0].cues,show(0,1.7)):go(0,{film:true});wake=now();icon()}
const filmT=()=>(AC&&buf.voice?AC.currentTime:now())-film0;
function leave(){if(mode!=='film')return;if(AC)hush(.4);mode=AC&&buf.voice?'voice':'quiet';icon()}
const DO={next:()=>{leave();go(cur+1)},prev:()=>{leave();go(cur-1)},sound:async()=>{if(mode==='film'){leave();return}if(mode==='voice'){mode='quiet';hush();icon();return}if(!window.SOUND)return;await load();mode='voice';icon();if(t<L[cur].hold&&!still){again()}else speak()}};
root.addEventListener('click',e=>{wake=now();const b=e.target.closest('nav [data-do]');if(e.detail&&e.target.closest('nav'))e.target.closest('button')?.blur();if(b&&!b.disabled)return DO[b.dataset.do]()});
function live(dt){const w=I(),E=still?99:7,sl=w.controls.find(c=>c.kind==='slider');if(leaving()){const p=S[from.j];p.live?.(dt,E,from.t,from.c,{leaving:true,slide(){}})}
  w.live?.(dt,E,t,cue,{leaving:false,slide(v){if(sl?.el&&+sl.el.value!==v){sl.el.value=v;sl.tell(v)}}});const f=w.controls.find(c=>c.follow);if(f?.el&&w.K.want.sel===undefined){const r=w.shown(t,cue);if(r!==w.shown0){w.shown0=r;press(f,r);if(f.out)f.out.innerHTML=rich(f.options[r].say??'')}}}

// ---- moving between slides ----
const fwd=RTL?'ArrowLeft':'ArrowRight',bwd=RTL?'ArrowRight':'ArrowLeft';
addEventListener('keydown',e=>{if(e.target.matches('input[type=text]'))return;const r=e.target.matches('input[type=range]');const k=e.key;if(r&&k.startsWith('Arrow'))return;if([fwd,'ArrowDown','PageDown'].includes(k)||k===' '&&!e.target.closest('button,a')){e.preventDefault();DO.next()}else if([bwd,'ArrowUp','PageUp'].includes(k)){e.preventDefault();DO.prev()}else if(k==='Home'){leave();go(0)}else if(k==='End'){leave();go(LAST)}});
let wAcc=0,wT=0,wLock=0;root.addEventListener('wheel',e=>{e.preventDefault();const n=now();if(n-wT>.18)wAcc=0;wT=n;if(n<wLock)return;wAcc+=Math.abs(e.deltaY)>Math.abs(e.deltaX)?e.deltaY:-e.deltaX*SX;if(Math.abs(wAcc)>46){wLock=n+1.05;wAcc>0?DO.next():DO.prev();wAcc=0}},{passive:false});
let P0=null;root.addEventListener('pointerdown',e=>{if(e.target.closest('input,button,a'))return;P0=[e.clientX,e.clientY,e.target]});addEventListener('pointerup',e=>{if(!P0)return;const x=(e.clientX-P0[0])*SX,y=e.clientY-P0[1],on=P0[2];P0=null;if(Math.hypot(x,y)<42){if(Math.hypot(x,y)<9&&on===cvs)touch(e.clientX,e.clientY);return}Math.abs(x)>Math.abs(y)?(x>0?DO.next():DO.prev()):(y<0?DO.next():DO.prev())});addEventListener('pointercancel',()=>P0=null);
// a tap on the thing itself does what its button does
const project=p=>{const m=W.VP,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w]};
function touch(X,Y){const w=I(),c=w.controls.find(c=>c.kind==='choice'&&c.el);if(!c||!w.spots||!W||from||back)return;const r=root.getBoundingClientRect(),q=w.spots(t,cue).map((p,i)=>{const[x,y]=project(p);return[Math.hypot((x*.5+.5)*r.width-(X-r.left),(.5-y*.5)*r.height-(Y-r.top)),i]}).sort((a,b)=>a[0]-b[0])[0];if(q&&q[0]<Math.min(r.width,r.height)*.14&&q[1]<c.options.length)pick(w,c,q[1])}

// ---- drawing ----
const fit=()=>{const r=root.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)*scale;W?.size(Math.max(2,Math.round(r.width*d)),Math.max(2,Math.round(r.height*d)))};
// letters that hang far below the line (ي ج ع g) push down what follows a title
const inkBelow=h=>{const c=getComputedStyle(h),k=(inkBelow.x??=document.createElement('canvas').getContext('2d')),last=Math.max(...[...h.children].map(e=>e.offsetTop)),z=parseFloat(c.fontSize);k.font=`${c.fontWeight} ${z}px ${c.fontFamily}`;const m=k.measureText([...h.children].filter(e=>e.offsetTop>last-4).map(e=>e.textContent).join(' ')),over=m.actualBoundingBoxDescent-m.fontBoundingBoxDescent+(m.fontBoundingBoxAscent+m.fontBoundingBoxDescent-parseFloat(c.lineHeight))/2;return over};
// a title whose longest word is wider than its column gets smaller until it fits
function titles(){const H=SEC.map(s=>s.firstElementChild);H.forEach(h=>h.style.fontSize='');const need=H.map(h=>[Math.max(...[...h.children].map(e=>e.offsetWidth)),h.parentElement.clientWidth,parseFloat(getComputedStyle(h).fontSize)]);need.forEach(([w,room,z],i)=>{if(w>room)H[i].style.fontSize=Math.floor(z*room/w*10)/10+'px'});H.forEach(h=>h.style.marginBottom='');H.map(h=>h.nextElementSibling?inkBelow(h)-parseFloat(getComputedStyle(h.parentElement).rowGap)*.55:0).forEach((v,i)=>{if(v>1)H[i].style.marginBottom=Math.ceil(v)+'px'})}
// the space the words leave free, in the camera's own numbers, for every slide
function measure(){titles();const R=root.getBoundingClientRect(),nav=$('nav').getBoundingClientRect(),X=v=>(v-R.left)/R.width*2-1,Y=v=>1-(v-R.top)/R.height*2,low=R.width/R.height<1.15;story.free=Object.fromEntries(SEC.map((s,i)=>{let a=1e9,b=-1e9,y=1e9;for(const e of s.children){const r=e.getBoundingClientRect();a=Math.min(a,r.left);b=Math.max(b,r.right);y=Math.min(y,r.top)}return[L[i].id,low?[-.94,.94,Y(y)+.07,.9]:RTL?[-.95,X(a)-.05,Y(nav.top)+.06,.9]:[X(b)+.05,.95,Y(nav.top)+.06,.9]]}))}
let last=0,slow=0,nT=0,sized='',warm=0,made=0,heavy=true,ups=0;
const shiftOf=as=>as<1.15?[0,.165]:[-.165*SX,0];
function step(ms){requestAnimationFrame(step);const n=ms/1000,dt=Math.min(.05,Math.max(0,n-last));last=n;if(!W||document.hidden)return;
  if(mode==='film'){const ft=filmT();if(ft>=END-.05){mode=AC&&buf.voice?'voice':'quiet';nodes=[];icon()}else if(ft>=0){let i=0;while(i<LAST&&SHOTS[i+1].s<=ft)i++;if(i!==cur){const o=cur;if(still)go(i,{film:true});else{from={j:L[o].id,t:t,c:cue,kind:i===o+1?L[i].enter:'flip'};cur=i;cue=L[i].cues;fresh();show(i,Math.max(.1,cue[0]-.45))}}t=still?L[i].hold:ft-SHOTS[i].s;if(from)from.t=L[cur-1]?L[cur-1].len+t:from.t+dt}wake=n}
  else{const idle=now()-wake>24,tick=I().ticking;if(still){if(I().K.v.act!==undefined&&t<I().K.v.act+2.5)t+=dt}else if(!idle)t+=dt;else if(tick&&n-nT>.25)t+=n-nT;else{if(!warm)return;}if(from)from.t+=idle?0:dt*.6}
  nT=n;live(dt);fit();const as=W.w/W.h,key=W.w+'x'+W.h;if(key!==sized){sized=key;measure()}const o={k:L[cur].id,t,c:cue,as,shift:shiftOf(as)};
  if(back){back.q+=dt/1.45;if(back.q>=1)back=null;else Object.assign(o,{k:back.k,t:back.t,c:back.c,j:L[cur].id,tj:t,cj:cue,kind:S[back.k].enter,p0:1-back.q})}
  else if(from){if(t>(TR[from.kind]??1.4)+.02)from=null;else Object.assign(o,{j:from.j,tj:from.t,cj:from.c,kind:from.kind})}
  const f=story.at(o);const fl=!back?I().flash?.(t)??0:0;if(fl>0)f.sunC=f.sunC.map(v=>v*(1+fl*1.6));W.live(f);story.now=f;
  if(!from&&!back&&t>1)ahead();
  // fewer pixels when the machine cannot keep up, and back again when it can; a frame that also made a drawing does not count
  const m=story.made;if(!heavy&&dt>0&&dt<.05){slow=slow*.94+dt*.06;if(slow>.024&&now()-tune>1.5&&scale>.55){scale*=.82;tune=now();slow=.016}else if(slow<.0172&&scale<1&&now()-tune>7&&ups<2){scale=Math.min(1,scale/.82);tune=now();ups++}}heavy=story.made!==made||m!==made;made=story.made}
// the drawings of the next slides are made one a frame, while nothing moves between slides
let queue=null;function ahead(){if(!queue)for(const w of L){NOW=w.id;w.panels?.(w.hold,w.cues,[],{})}queue??=[...L.slice(cur),...L.slice(0,cur)].flatMap(w=>Object.keys(TEX).filter(k=>TEX[k].slide===w.id));while(queue.length){const k=queue.shift();if(TEX[k]&&!story.T[k]){story.tex(k);break}}warm=queue.length}
let tune=0;
const img=async s=>{const i=new Image;i.src=s;await i.decode();return i};
function flatten(){flat=true;root.classList.add('flat');STILLS.forEach((s,i)=>{const e=new Image;e.className='still';e.src=s;e.alt='';e.dataset.i=i;cvs.after(e)});titles();addEventListener('resize',titles);show(cur,0)}
(async()=>{try{
  tidy(deck);const bad=checkDeck(deck).errors;if(bad.length)throw Error("deck.json needs fixing:\n"+bad.join("\n"));
  await document.fonts.ready;const probe=(deck.title??'')+' أوان 30 Aa';await Promise.all(['700 40px DeckTitle','900 40px DeckTitle','400 40px DeckText','500 40px DeckText','600 40px DeckText','700 40px DeckText'].map(f=>document.fonts.load(f,probe)));
  Object.assign(IMG,Object.fromEntries(await Promise.all(Object.entries(ART_FILES).map(async([k,u])=>[k,await img(u)]))));L=build(deck);S=Object.fromEntries(L.map(w=>[w.id,w]));N=L.length;LAST=N-1;times();sections();cue=L[0].cues;L.forEach(w=>w.fresh());show(0,1.55);icon();if(!window.SOUND)$('nav [data-do=sound]').remove();
}catch(e){console.error(e);oops(String(e.message||e));return}
try{const phone=Math.min(innerWidth,innerHeight)<700;W=new World(cvs,{shadow:phone?1024:2048});fit();story=new Story(W,L);measure();tune=now()+1;wake=now();t=still?L[0].hold:0;
  cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();W=null;flatten()});requestAnimationFrame(step)
}catch(e){if(!/webgl2/.test(String(e))){console.error(e);window.pageError=String(e.stack||e)}W=null;flatten()}
window.DECKPAGE={go:i=>go(i),again,skip(s){for(let n=Math.round(s*60);n-->0;){t+=1/60;if(from)from.t+=.01;live(1/60)}},get cur(){return cur},get t(){return t},set t(v){t=v},get W(){return W},get scale(){return scale},get slow(){return slow},get busy(){return !!(from||back)},get mode(){return mode},get warm(){return warm},get flat(){return flat},get still(){return still},list:L,story,project,shots:SHOTS,get end(){return END},shrunk:()=>Object.fromEntries(Object.entries(SHRUNK).map(([k,v])=>[k,[...v]]))};window.ready=true})()
})();
