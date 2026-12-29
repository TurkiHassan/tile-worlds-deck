// steps: a staircase of platforms from the reading side; a brass coin jumps from one to the next. With loop they stand in a circle.
WORLD.steps={floor:'sand',make(d,K){
  const L=d.steps.slice(0,7),n=L.length,loop=!!d.loop&&n>2,p=1.62,q=6,side=q*p,wide=()=>!tall();
  const CW=11.4,CH=9.2; // the card that stands on each platform
  // where each platform stands: a staircase on wide screens, two columns on tall ones, a ring for a loop
  const place=byShapeOf(()=>L.map((_,i)=>{
    if(loop){const a=PI/2+i/n*2*PI*SX,rx=wide()?21+n*.6:12.5,ry=wide()?12.5+n*.5:19+n*.4;return[Math.cos(a)*rx,Math.sin(a)*ry-1,1.2]}
    if(wide()&&n<6){const s=Math.min(13.4,62/n);return[((n-1)/2-i)*s*SX,(i-(n-1)/2)*3.6,1.2+i*1.5]}
    const cols=wide()?Math.ceil(n/2):n>4?3:2,r=(i/cols)|0,rows=Math.ceil(n/cols),k=r%2?cols-1-i%cols:i%cols;return[((cols-1)/2-k)*12.8*SX,((rows-1)/2-r)*18-(wide()?0:(k%2)*1.6),1.2+i*.3]})); // more than one row: the path turns back at each end, like a road
  const face=L.map((s,i)=>tex(uid(),640,Math.round(640*CH/CW),(x,w,h)=>{const c=tone(s.tone??d.tone??'brand'),m=40,has=s.icon&&hasIcon(s.icon);flat(x,w,h,PAL.paper);const num=s.number??(d.numbers===false?'':i+1);
      if(num!=='')line(x,num,x.st(m),188,has?300:w-2*m,F.d,String(num).length>3?120:176,900,css(c.plate),AL());if(has)icon(x,s.icon,num===''?x.st(m+70):RTL?m+66:w-m-66,124,132,css(num===''?c.plate:tone('accent').plate),2);
      block(x,s.name,x.st(m),h*.7,w-2*m,F.t,84,700,PAL.ink,AL(),2,1.16,h*.5)}));
  const card=i=>{const[x,y,z]=place()[i];return[x,y+side/2-.6,z*2+CH*.42+(K.v['s'+i]??0)*2.6]}; // the middle of each card
  const cues=L.map((_,i)=>.95+i*1.05),shown=(t,c)=>{let r=0;for(let i=1;i<n;i++)if(t>=(c[i]??1e9)-.15)r=i;return r};
  const coinAt=(t,c)=>{const P=place(),on=i=>[P[i][0]+(CW/2-1.2)*0,P[i][1]-side/2+2.5,P[i][2]*2+.95];if(K.want.sel!==undefined&&K.v.go!==undefined){const{a,b}=trip;return hop(on(a),on(b),K.v.go,7+Math.abs(a-b)*1.5)}const r=shown(t,c);return r?hop(on(r-1),on(r),(t-c[r]+.5)/.62,7):on(0)},trip={a:0,b:0};
  const reach=(i,t,c)=>K.want.sel!==undefined?(i<=trip.b?1:.0):K.enter==='out'?1:clamp((t-(c[i]??1e9)+.05)/.4);
  // stones between one platform and the next
  const road=byShapeOf(()=>{const P=place(),R=[];for(let i=0;i<(loop?n:n-1);i++){const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],D=Math.hypot(dx,dy),m=Math.max(0,Math.floor((D-side*.98)/1.7));for(let k=0;k<m;k++){const u=.5+(k-(m-1)/2)*1.7/D;R.push([a[0]+dx*u,a[1]+dy*u,Math.atan2(dy,dx),i,u])}}return R});
  const NT=q*q,I={cues,hold:cues[n-1]+2.4,
    cam:t=>({yaw:mix(.34,.04,sst(0,5.5,t))+Math.sin(t*.16)*.03,pit:mix(.98,loop?.74:.8,sst(0,4,t)),lens:1}),
    keep:()=>boxPts(...place().map(([x,y,z])=>[x-CW/2-.4,y-side/2,0,x+CW/2+.4,y+side/2,z*2+CH*.82])),
    form(i,t,o,c){const P=place();if(i<NT*n){const g=(i/NT)|0,k=i%NT,[x,y,z]=P[g],a=(k%q-(q-1)/2)*p,b=(((k/q)|0)-(q-1)/2)*p,r=reach(g,t,c),rim=k%q===0||k%q===q-1||k<q||k>=NT-q,H=z*2,col=tone(L[g].tone??d.tone??'brand'),base=C.white;
        V(o,x+a,y+b,H/2,p*.96,p*.96,H,base,0,.42);const far=Math.hypot(a,b)/6,u=clamp(r*1.5-far*.5);if(u>0){const w=Math.sin(PI*u);o[2]+=w*1.1;for(let j=0;j<3;j++)o[10+j]=mix(base[j],(rim?col.tile:col.soft)[j],u)}
        if(K.enter!=='flip'&&K.enter!=='out'&&!land(o,t,.15+g*.12+h1(i)*.14,.55,4,0,1))return;return}
      i-=NT*n;const R=road();if(i<R.length){const[x,y,a,g,u]=R[i],on=reach((g+1)%n||(loop?n-1:0),t,c),s=pop(t,.7+g*.12+u*.2,.4);V(o,x,y,.5,1.25*s,1.25*s,1*s,on>.5?C.brass:C.white,on>.5?.9:0,.3,0,a+PI/4);return}
      i-=R.length;if(i<COIN.length){const v=coinAt(t,c),s=K.enter==='out'?1:pop(t,.75,.5,2);coin(o,i,v[0],v[1],v[2],.92*Math.max(.01,s));return}Z(o)},
    port(t,c){return{p:card(n-1),q:facing(I,t,c,.9),w:CH*.9,h:.7,turn:1}},
    panels(t,c,P,X){L.forEach((s,i)=>{const u=K.enter==='out'?1:pop(t,.55+i*.12,.6),r=Math.min(1,reach(i,t,c)),now=K.want.sel!==undefined?trip.b===i?1:0:shown(t,c)===i?1:0,L0=(K.v['s'+i]??0),at=card(i),up=(1-Math.min(1,u))*8,q=qn(qx(1,0,0,-.6),facing(I,t,c,.9),Math.min(1,u));if(u<=0)return;
        P.push({mesh:sl(CW,CH,.7,1.5,.16,.16,8),tex:face[i],scale:Math.min(u,1.05)*(1+L0*.06),col:C.paper,rough:.45,lit:mix(.42,.68,Math.max(r*.5,now)),...(X.q&&i===n-1?turning(X,at,q):{pos:[at[0],at[1],at[2]+up],quat:q})})})},
    live(dt,E){chosen(K,n,dt,E);if(K.v.go!==undefined)K.v.go=K.to('go',1,dt,E*.62)},reset(){trip.a=trip.b=0},shown,
    spots:()=>place().map(([x,y,z])=>[x,y+2,z*2+4]),
    rip:(t,c)=>[{t:.2,x:0,y:0,a:.3}],
    controls:[{kind:'choice',label:d.pick??K.T.pick,options:L.map((s,i)=>({name:s.button??(n>4?String(i+1):s.name),say:s.note??(n>4&&!s.button?'**'+s.name+'**':undefined)})),follow:true,pick(i,t){trip.a=K.want.sel??shown(t,I.cues);trip.b=i;K.spr.go=0;K.v.go=trip.a===i?1:0;K.want.sel=i}}],
    sounds:c=>[['tiles',.2,.9,110,.06],...c.slice(0,n).flatMap((x,i)=>[...(i?[['whoosh',x-.45,.5,1,500,3000,.12]]:[]),['wood',x+.12,[62,64,67,69,71,74,76][i]+7,.28],['tiles',x+.1,.35,24,.05]])]};
  return I}};
