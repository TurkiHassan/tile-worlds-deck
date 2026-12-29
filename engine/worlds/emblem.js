// emblem: a ring of tiles builds itself round a core slab; the core turns over and the next slide is on its back.
WORLD.emblem={floor:'paper',make(d,K){
  const MS=38,H=MS*.42,open=(d.moment??(K.first?'open':'close'))==='open',colour={ink:C.ink,brand:C.em,accent:C.brass,deep:C.deep}[d.color]??(d.color?rgb(d.color):open?C.ink:C.em);
  const kind=d.ring??'circle',gap=d.gap??(d.bead?.23:0),plain=!d.core||d.core==='plain',EW=plain?MS*.32:17,CY={drop:-4.4,shield:.9}[kind]??0,w=MS*.156,rows=5,p=w/rows;
  const ring=memo(()=>{const L=[];if(kind!=='none'){const{P,c,at}=LOOPS[kind](H);for(let r=0;r<rows;r++){const v=(r-(rows-1)/2)*p,cap=gap?Math.sqrt(Math.max(0,(w/2)**2-v*v))/P:0,a=gap/2-cap,b=1-gap/2+cap,n=Math.round((b-a)*P/p);for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n,[x,y,t,arc]=at(u),nx=-Math.sin(t),ny=Math.cos(t),k=arc?(c+v)/c:1,o=V(A(),x+nx*v,y+ny*v,1.25,p*k*.95,p*.95,1.5,C.ink,.0,.28,0,t);o.u=gap?(u-gap/2)/(1-gap):u;o.kind=0;L.push(o)}}}
    if(d.bead)[[0,1],[1,6],[2,12],[3,18]].forEach(([k,n])=>{for(let i=0;i<n;i++){const a=i/n*2*PI+k*.3,r=k*MS*.1/3.35,o=V(A(),Math.cos(a)*r,MS*.43+Math.sin(a)*r,2.2,1.06,1.06,1.5,C.brass,1,.22,0,a);o.kind=1;L.push(o)}});return L});
  const t0=open?.25:-9,core=plain?undefined:tex(K.id+'core',512,512,(x,w,h)=>{const k=d.core,im=IMG[k.image],bg=im?PAL.paper:css(colour);flat(x,w,h,bg);im?contain(x,im,w*.13,h*.13,w*.74,h*.74):k.icon?icon(x,k.icon,w/2,h/2,w*.56,css(C.cream),1.9):line(x,k.text,w/2,h/2+w*(String(k.text).length>2?.12:.19),w*.76,F.d,w*(String(k.text).length>2?.36:.56),900,css(C.cream),'center')});
  const bead=(t,c)=>open?1.75:c[2]-.45;
  return{cues:open?[1.99]:[1.37,2.72,4.55],hold:open?5:7,roomy:open?1.12:1.1,
    cam:t=>open?{tar:[0,1.2,0],dist:mix(74,88,outq(clamp(t/4))),yaw:mix(-.62,-.2,sst(0,4.5,t)),pit:mix(.86,.5,sst(0,4.5,t)),lens:.9}:{tar:[0,1.2,0],dist:mix(80,92,sst(0,6,t))+Math.min(t,12)*.22,yaw:mix(.34,-.02,sst(0,5,t))-Math.min(t,12)*.006,pit:mix(.66,.36,sst(.4,5,t)),lens:.8},
    form(i,t,o,c){const m=ring()[i],b=bead(t,c);o.set(m);if(m[7]<.01)return;if(m.kind===1){const u=clamp((t-b)/.75);if(t<b){Z(o,m[0],m[1]);return}o[2]=m[2]+(u<.34?26*(1-(u/.34)**2):Math.sin((u-.34)/.66*PI)*3.2*(1-u));return}
      tint(o,colour);const u=clamp((t-t0-m.u*.95-h1(i)*.12)/.62);if(u<=0){Z(o,m[0],m[1]);return}if(u<1){o[2]=mix(-2,m[2],outq(u))+Math.sin(PI*u)*6;const e=(1-outq(u))*PI*1.5;spin(o,Math.cos(m.u*6),Math.sin(m.u*6),e);grow(o,sst(0,.3,u))}
      if(!d.bead){const w=((t-b)*.62-m.u);if(w>0&&w<.16)o[2]+=Math.sin(w/.16*PI)*2.6}},
    rip:(t,c)=>d.bead?open?[{t:.05,x:0,y:0,a:.5},{t:2.0,x:0,y:MS*.43,a:.8}]:[{t:c[2]-.2,x:0,y:MS*.43,a:.9}]:[{t:open?.05:c[2]-.4,x:0,y:0,a:.6}],
    port:()=>({p:[0,CY,1.5],w:EW,h:3,turn:1}),
    panels(t,c,P,X){const u=open?pop(t,.9,.7):1;u>0&&P.push({mesh:sl(EW,EW,3,MS*.1*EW/12.16,.5,.5,10,3),tex:core,lit:.12,pos:[0,CY,1.5+(open?Math.sin(PI*clamp((t-.9)/.7))*7:0)+(X.lift??0)],quat:qm(X.q??[0,0,0,1],qx(1,0,0,open?(1-Math.min(1,ease(t,.9,.7)))*-PI*2:0)),scale:open?sst(0,.3,u):1,col:plain?colour:d.core.image?C.paper:colour,colB:X.door??K.door(t,open?C.sand:C.deep),rough:.28})},
    controls:[{kind:'again',label:d.again}],
    sounds:c=>[...(open?[['tick',.35,1.15,110,.10],['thud',1.35,80,.3]]:[]),...(d.bead?[['bead',bead(0,c)+.255]]:[['tick',bead(0,c),.9,40,.06]])]}}};
