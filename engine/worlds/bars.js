// bars: amounts built from tiles, always counted from zero. Short names (years, months) stand as towers; long names lie as rows.
WORLD.bars={floor:'tint',make(d,K){
  const S=(d.series??[{values:d.bars}]).slice(0,4),B=S[0].values.slice(0,8),n=B.length,ns=S.length,num=v=>typeof v==='number'?v:parseFloat(String(v?.value??v).replace(/[^\d.]/g,''))||0;
  const V0=S.map(s=>s.values.slice(0,n).map(num)),top=Math.max(...V0.flat(),d.goal?num(d.goal.value):0)||1,label=(s,i)=>{const b=S[s].values[i];return b?.label??`${typeof b==='object'?b.value:b}${d.unit&&d.units!==false?' '+d.unit:''}`};
  const stands=()=>!tall()&&(d.form?d.form==='towers':n>=3&&B.every(b=>String(b.name).length<=7)),peak=i=>d.peak===undefined?0:(Array.isArray(d.peak)?d.peak.includes(i):d.peak===i);
  const colour=i=>B[i].tone?tone(B[i].tone):peak(i)?TONE.accent:TONE[d.tone??'brand'],metal=i=>peak(i)&&!B[i].tone;
  // side: which series each face of the value plates shows; from → to: the lengths between them
  const flip={n:0,side:[0,0]},len=(i,t)=>{const a=V0[flip.side[(flip.n+1)%2]][i],b=V0[flip.side[flip.n%2]][i],m=flip.n?clamp((K.v.m??0)*1.25-i*.25/n):1;return mix(a,b,m)/top};
  const born=(i,t,c)=>K.enter==='out'?1:outq(clamp((t-c[0]+.25-i*.13)/1.05));
  const THK=n>6?4.2:4.8,GAP=n>6?6.3:n>4?7.6:8.8,HI=n>6?25:28,TW=n>6?4.4:5.2,TG=n>6?8.2:n>4?10:12.4; // rows: thickness, step; towers: height, width, step
  const LL=()=>tall()?33:43,NN=()=>tall()?15:13.4,X0=()=>(LL()-NN())/2*SX,rowY=i=>((n-1)/2-i)*GAP,towX=i=>((n-1)/2-i)*TG*SX;
  const names=()=>stands()?nt:nr,nr=B.map((b,i)=>tex(uid(),560,180,(x,w,h)=>{flat(x,w,h,PAL.paper);const e=b.icon&&hasIcon(b.icon)?120:36;if(e>36)icon(x,b.icon,x.st(66),h/2,86,css(colour(i).plate),2.2);block(x,b.name,x.st(e),h/2,w-e-28,F.t,96,700,PAL.ink,AL(),2,1.12,h-26)})),nt=B.map((b,i)=>tex(uid(),420,150,(x,w,h)=>{flat(x,w,h,PAL.paper);line(x,b.name,w/2,h/2+30,w-30,F.t,88,700,PAL.ink,'center')}));
  const vt=S.map((_,s)=>B.map((b,i)=>[0,1].map(back=>tex(uid(),460,190,(x,w,h)=>{if(back)turned(x,w,h);const c=colour(i);flat(x,w,h,c.css??css(c.plate));line(x,label(s,i),w/2,h/2+34,w-50,F.d,104,900,'#FFFFFF','center')}))));
  const goal=d.goal&&{v:num(d.goal.value)/top,tex:ART.plate(d.goal.name,css(tone(d.goal.tone??'bad').plate)),c:tone(d.goal.tone??'bad').tile};
  // where the value plate of a bar is; q0 is how it lies when it is not turning
  const W9=9.4,pose=(i,t,c)=>{const L=len(i,t)*born(i,t,c),a=PI*(K.v.f??0);if(stands())return{p:[towX(i),-.4,L*HI+2.7],q0:facing(I,t,c,.86),a};return{p:[X0()-(L*LL()>W9+3?L*LL()-W9/2-.5:L*LL()+W9/2+.8)*SX,rowY(i),3.1+Math.abs(Math.sin(a))*3],q0:[0,0,0,1],a}};
  const GW=13,gx=()=>-(n*TG/2+1+GW/2)*SX; // the goal's plate stands past the last tower, at the height of the line
  const best=()=>{const v=V0[flip.side[flip.n%2]];return d.peak===undefined||Array.isArray(d.peak)?v.indexOf(Math.max(...v)):clamp(d.peak,0,n-1)};
  const K3=3,per=()=>stands()?9:3,most=()=>Math.floor((M-60)/n/per()),I={cues:[.95],hold:4.4+n*.12,
    cam:t=>stands()?{yaw:mix(.5,.2,sst(0,5,t))+Math.sin(t*.16)*.03,pit:mix(1.12,.98,sst(0,4,t)),lens:1}:{yaw:mix(.24,-.1,sst(0,5,t))+Math.sin(t*.16)*.02,pit:mix(.66,.46,sst(0,4,t)),lens:.9},
    keep:()=>stands()?[...boxPts([towX(n-1)*SX-TG/2,-8,0,towX(0)*SX+TG/2,3,HI+4]),...(goal?boxPts([Math.min(0,gx()-GW/2),0,goal.v*HI,Math.max(0,gx()+GW/2),2,goal.v*HI+2]):[])]:boxPts([-(LL()+NN())/2-1,rowY(n-1)-GAP/2,0,(LL()+NN())/2+(goal?0:0),rowY(0)+GAP/2+(goal?4.4:0),4]),
    form(i,t,o,c){const T=stands(),N=per(),cap=most();
      if(i>=cap*N*n){if(!goal)return Z(o);const k=i-cap*N*n;if(k>=48)return Z(o);if(T){const W=n*TG+2,m=Math.min(38,Math.floor(W/1.5)),z=goal.v*HI,y=TW/2+1.1,p=Math.max(1,Math.min(5,Math.round(z/5.6)));if(k<m){const u=pop(t,c[0]+1+k*.012,.4);V(o,(W/2-(k+.5)*W/m)*SX,y,z,W/m*.95,.7,.7,goal.c,0,.35);return grow(o,Math.min(1,u))}const j=k-m;if(j>=p*2)return Z(o);const u=pop(t,c[0]+.8+(j>>1)*.06,.4);V(o,(j%2?1:-1)*(W/2-.35),y,((j>>1)+.5)*z/p,.6,.6,z/p*.96,goal.c,0,.35);return grow(o,Math.min(1,u))}const len0=n*GAP+1,m=Math.floor(len0/1.5);if(k>=m)return Z(o);const u=pop(t,c[0]+1+k*.012,.4);V(o,X0()-goal.v*LL()*SX,len0/2-(k+.5)*1.5,1.9*u,.62,1.4,3.8*u,goal.c,0,.35);return grow(o,Math.min(1,u))}
      const b=(i/(cap*N))|0,k=i-b*cap*N,L=len(b,t)*born(b,t,c),col=colour(b).tile,me=metal(b)?.85:0;
      if(T){const layer=(k/9)|0,q=k%9,h=1.5,H=L*HI,z=layer*h,e=Math.min(h,H-z),w=TW/3;if(e<=.02)return Z(o,towX(b),0);V(o,towX(b)+(q%3-1)*w,((q/3|0)-1)*w,z+e/2,w*.96,w*.96,e*.94,col,me,me?.26:.38);return}
      const x=(k/K3)|0,q=k%K3,w=THK/K3,W1=L*LL(),s=x*w,e=Math.min(w,W1-s);if(e<=.02)return Z(o,X0(),rowY(b));V(o,X0()-(s+e/2)*SX,rowY(b)+(q-1)*w,1.2,e*.95,w*.95,2.4,col,me,me?.26:.38);const wv=(t-c[0]-1.4)*40-s-b*3;if(wv>0&&wv<8)o[2]+=Math.sin(wv/8*PI)*.7},
    spots:()=>[],
    port(t,c){const g=pose(best(),t,c);return{p:g.p,q:g.q0,w:stands()?TG*.34:3.6,h:stands()?.6:.8,turn:1,axis:'x'}},
    panels(t,c,P,X){const T=stands(),out=K.enter==='out',top1=X.q?best():-1;B.forEach((b,i)=>{const u=out?1:pop(t,c[0]-.15+i*.1,.5),v=out?1:pop(t,c[0]+.55+i*.13,.5,2),g=pose(i,t,c),on=i===top1?{tex:vt[flip.side[flip.n%2]][i][0],...turning(X,g.p,g.q0)}:{tex:vt[flip.side[0]][i][0],texB:vt[flip.side[1]][i][1],litB:.42,pos:g.p,quat:qm(g.q0,qx(1,0,0,g.a))},vis=Math.max(.01,Math.min(v,1.1));
      if(T){u>0&&P.push({mesh:sl(TG*.93,TG*.93*150/420,.5,.8,.12,.12,8),tex:nt[i],pos:[towX(i),-TW/2-2.6,1.5],quat:qx(1,0,0,.62),scale:Math.min(u,1.05),col:C.paper,rough:.5,lit:.55});
        v>0&&P.push({mesh:sl(TG*.9,TG*.9*190/460,.6,.9,.12,.12,8),scale:vis,col:colour(i).plate,rough:.4,lit:.42,...on});return}
      u>0&&P.push({mesh:sl(NN()-.8,(NN()-.8)*180/560,.8,1,.14,.14,8),tex:nr[i],pos:[X0()+(NN()/2-.1)*SX,rowY(i),1.2],quat:qx(0,1,0,(1-Math.min(1,u))*-PI*SX),scale:Math.min(u,1.05),col:C.paper,rough:.5,lit:.3});
      v>0&&P.push({mesh:sl(W9,W9*190/460,.8,1,.14,.14,8),scale:vis,col:colour(i).plate,rough:.4,lit:.3,...on})});
      if(goal&&T){const u=pop(t,c[0]+1.4,.5);u>0&&P.push({mesh:sl(GW,GW*3.3/14,.7,1.1,.14,.14,8),tex:goal.tex,pos:[gx(),TW/2+1.1,goal.v*HI],quat:facing(I,t,c,.86),scale:u,col:goal.c,rough:.4,lit:.42})}
      if(goal&&!T){const u=pop(t,c[0]+1.2,.5);u>0&&P.push({mesh:sl(14,3.3,.8,1.2,.14,.14,8),tex:goal.tex,pos:[clamp(X0()-goal.v*LL()*SX,-(LL()+NN())/2+7,(LL()+NN())/2-7),rowY(0)+GAP/2+2.2,3.2],quat:qx(1,0,0,.1),scale:u,col:goal.c,rough:.4,lit:.3})}},
    live(dt,E){if(flip.n){K.spr.m??=0;K.v.m=K.to('m',1,dt,E*.5);K.spr.f??=0;K.v.f=K.to('f',flip.n,dt,E*.7)}},reset(){flip.n=0;flip.side=[0,0]},
    controls:ns>1?[{kind:'choice',label:d.pick??K.T.pick,options:S.map((s,i)=>({name:s.name??String(i+1),say:s.note})),start:0,pick(i){if(flip.side[flip.n%2]===i)return;flip.n++;flip.side[flip.n%2]=i;K.spr.m=0;K.v.m=0;K.want.sel=i}}]:[{kind:'again',label:d.again}],
    sounds:c=>[...B.flatMap((b,i)=>[['count',c[0]-.1+i*.13,.8,12],['wood',c[0]+.75+i*.13,60+Math.round(V0[0][i]/top*24),.18]]),['thud',c[0]+.9+n*.13,70,.25]]};
  return I}};
