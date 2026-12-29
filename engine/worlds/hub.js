// hub: one thing in the middle and what is joined to it, by roads of tiles that carry light out, in, or both ways.
WORLD.hub={floor:'deep',make(d,K){
  const A0=d.links.slice(0,7),n=A0.length,ctr=d.center??{},CS=12.8,SW=n>5?12.6:14,SH=n>5?8.4:9.2,pr=1.5;
  const colour=A0.map((s,i)=>s.tone?tone(s.tone):TONE.brand),spot=byShapeOf(()=>A0.map((_,i)=>{
    if(tall()){const up=Math.floor(n/2),top=i<up,m=top?up:n-up,k=top?i:i-up;return[((m-1)/2-k)*(SW+1)*SX,top?21.4:-21.4]} // a tall screen: a row above and a row below
    const a=PI/2+(i+(n%2?0:.5))/n*2*PI*SX;return[Math.cos(a)*(n>5?29:27),Math.sin(a)*(n>5?21.4:20.4)]}));
  const mid=tex(K.id+'mid',640,640,(x,w,h)=>{const im=IMG[ctr.image],ic=ctr.icon&&hasIcon(ctr.icon);flat(x,w,h,im?PAL.paper:PAL.cream);if(im)contain(x,im,w*.14,ctr.name?h*.08:h*.14,w*.72,ctr.name?h*.56:h*.72);else if(ic)icon(x,ctr.icon,w/2,ctr.name?h*.36:h/2,w*(ctr.name?.42:.56),PAL.brand,1.9);if(ctr.name)block(x,ctr.name,w/2,im||ic?h*.78:h/2,w*.84,F.d,im||ic?104:150,900,PAL.ink,'center',2,1.1,im||ic?h*.36:h*.8)});
  const card=A0.map((s,i)=>tex(uid(),700,Math.round(700*SH/SW),(x,w,h)=>{const c=colour[i],has=s.icon&&hasIcon(s.icon),im=IMG[s.image];flat(x,w,h,PAL.paper);if(im){const S=h*.62;contain(x,im,w/2-S/2,h*.05,S,S)}else if(has){const S=h*.46;x.fillStyle=(c.css??css(c.plate))+'1E';rr(x,w/2-S*.62,h*.08,S*1.24,S*1.1,S*.32);x.fill();icon(x,s.icon,w/2,h*.08+S*.55,S*.76,c.css??css(c.plate),2.2)}block(x,s.name,w/2,has||im?h*.79:h/2,w*.9,F.t,has||im?92:112,700,PAL.ink,'center',has||im?1:2,1.14,has||im?h*.38:h*.84)}));
  // the roads: three tiles wide, cut where the slabs begin
  const road=byShapeOf(()=>{const R=[];spot().forEach(([X,Y],s)=>{const D=Math.hypot(X,Y),ux=X/D,uy=Y/D,m=Math.floor(D/pr);for(let k=0;k<m;k++)for(let j=-1;j<=1;j++){const r=(k+.5)*pr,x=ux*r-uy*j*pr*.98,y=uy*r+ux*j*pr*.98;if(Math.max(Math.abs(x),Math.abs(y))<CS/2+.5)continue;if(Math.abs(x-X)<SW/2+.3&&Math.abs(y-Y)<SH/2+.3)continue;R.push({x,y,a:Math.atan2(uy,ux),s,u:r/D,j})}});return R});
  const plaza=memo(()=>{const L=[];for(let k=0;k<2;k++){const h=CS/2+1.5+k*1.66,m=Math.round((8*h-2*h)/1.62);for(let i=0;i<m;i++){const[x,y,a]=ringPath((i+.5)/m,h,h*.42);const o=V(A(),x,y,.5+(2-k)*.35,1.52,1.52,1+(2-k)*.7,k===0?C.brass:C.em,k===0?1:0,.3,0,a);o.k=k;L.push(o)}}return L},260);
  const cues=[.95,...(d.follow?A0.slice(1).map((_,i)=>2+i*.9):[])],I={cues,hold:4.8+(cues.length-1)*.9,
    cam:t=>({yaw:mix(.3,-.12,sst(0,5.5,t))+Math.sin(t*.16)*.03,pit:mix(.8,.56,sst(0,4,t)),lens:.9}),
    keep:()=>boxPts([-CS/2,-CS/2,0,CS/2,CS/2,5],...spot().map(([x,y])=>[x-SW/2,y-SH/2,0,x+SW/2,y+SH/2,5])),
    form(i,t,o,c){const G=plaza();if(i<260){const m=G[i];o.set(m);if(m[7]<.01)return;const s=K.enter==='out'?1:pop(t,.15+m.k*.12+h1(i)*.2,.5);grow(o,Math.max(.001,s));o[2]=m[2]+Math.sin(t*2-m.k*1.1)*.16;return}
      i-=260;const R=road();if(i>=R.length)return Z(o);const q=R[i],go=K.enter==='out'?1:clamp((t-c[0]+.2-q.s*.12-q.u*.5)/.4),sel=K.v['s'+q.s]??0;if(go<=0)return Z(o,q.x,q.y);
      const col=colour[q.s],dir=d.flow==='in'?-1:1,ph=((t*.55*dir-q.u*1.3+q.s*.37)%1+1)%1,ph2=d.flow==='both'?((-t*.55-q.u*1.3+q.s*.61)%1+1)%1:1,wv=Math.max(Math.exp(-ph*9),d.flow==='both'?Math.exp(-ph2*9):0),e=back(go,1.6);
      V(o,q.x,q.y,.55+wv*.9+sel*.8,pr*.94*e,pr*.94*e,1.1+wv*.5,q.j?C.em:C.cream,0,.4,0,q.a);if(!q.j)for(let j=0;j<3;j++)o[10+j]=mix(C.cream[j],col.tile[j],sel);o[15]=(q.j?0:1)*(wv*1.1+sel*.35)},
    spots:()=>spot().map(([x,y])=>[x,y,3]),
    port:()=>({p:[0,0,2.6],w:CS*.94,h:2.4,turn:1}),
    panels(t,c,P,X){const u=K.enter==='out'?1:pop(t,.3,.7);if(u>0)P.push({mesh:sl(CS,CS,2.4,3.6,.45,.45,10,3),tex:mid,scale:Math.max(.01,u),col:C.cream,rough:.35,lit:.3,...turning(X,[0,0,2.6+(1-Math.min(1,u))*8])});
      A0.forEach((s,i)=>{const[x,y]=spot()[i],v=pop(t,(c[i&&d.follow?i:0]??c[0])+.05+(d.follow?0:i*.13),.6),k=K.v['s'+i]??0;if(v>0)P.push({mesh:sl(SW,SH,1,2,.2,.2,8),tex:card[i],pos:[x,y,1.6+k*4+(1-Math.min(1,v))*7+Math.sin(t*1.3+i*1.7)*.16],quat:qm(qx(1,0,0,.1+k*.12),qx(0,1,0,(1-Math.min(1,v))*PI*SX)),scale:Math.min(v,1.06)*(1+k*.09),col:C.paper,colB:colour[i].tile,rough:.42,lit:.3})})},
    rip:()=>[{t:.55,x:0,y:0,a:.6}],
    live(dt,E){chosen(K,n,dt,E)},
    controls:[{kind:'choice',label:d.pick??K.T.pick,options:A0.map(s=>({name:s.button??s.name,say:s.note})),pick:i=>K.want.sel=i}],
    sounds:c=>[['tiles',.15,.7,60,.07],['thud',.85,72,.32],...A0.flatMap((_,i)=>{const x=(c[i&&d.follow?i:0]??c[0])+(d.follow?0:i*.13);return[['wood',x+.45,[69,71,74,76,78,81,83][i],.22]]})]};
  return I}};
