// crowd: out of so many people, how many. Every figure stands for the same amount; the groups are counted from the reading side.
// other figures than people, four tiles on the same base: [x, y, z, width, depth, height, share of the colour, lean, turn]; the share is under 1 for darker, over 1 for lighter
const FIGURES={tree:[[0,0,1.1,.75,.75,2.2,.36],[0,0,3.6,2.95,2.95,1.9,.88],[0,0,3.75,2.85,2.85,2.5,1,0,.785],[0,0,5.15,1.75,1.75,1,1.22,0,.4]],house:[[0,0,1.35,2.7,2.5,2.7,1.6],[-.78,0,3.2,2.3,3.1,.5,1,-.72],[.78,0,3.2,2.3,3.1,.5,1,.72],[0,-1.3,.85,.8,.24,1.6,.45]],
  car:[[0,0,1.2,3.4,1.75,1.25,1],[-.1,0,2.3,1.95,1.5,1.15,1.5],[-1,0,.5,.85,2,.85,.25],[1,0,.5,.85,2,.85,.25]],box:[[0,0,1.45,2.7,2.7,2.7,1],[0,0,1.47,.5,2.78,2.78,1.5]],cube:[[0,0,1.45,2.8,2.8,2.8,1]]};
WORLD.crowd={floor:'tint',make(d,K){
  const G=d.groups.slice(0,4),n=G.length,N=Math.max(2,Math.min(100,Math.round(d.total??100))),val=G.map(g=>Math.max(0,Math.round(g.figures??g.value??0))),from=[];let s0=0;for(const v of val){from.push(s0);s0+=v}
  const who=i=>{for(let g=n-1;g>=0;g--)if(i>=from[g]&&i<from[g]+val[g])return g;return -1},colour=G.map((g,i)=>tone(g.tone,i)),REST=TONE.grey;
  // rows and columns: a full rectangle when the number allows one
  const plan=byShapeOf(()=>{const want=tall()?1.12:1.5;let best=[1,N],e=1e9;for(let r=1;r<=(N<6?1:N);r++){const c=Math.ceil(N/r),q=Math.abs(Math.log(c/r/want))+(c*r-N)*.35;if(q<e){e=q;best=[c,r]}}const[c,r]=best,px=Math.min(13,(tall()?42:50)/c,(tall()?40:33)/r*1.12);return{c,r,px,py:px*.9,s:px/4.4}});
  const place=i=>{const{c,r,px,py}=plan(),x=(i/r)|0,y=i%r;return[((c-1)/2-x)*px*SX,((r-1)/2-y)*py]}; // filled column by column from the reading side, so each group is one block
  const PB=5,fig=FIGURES[d.figure],cues=G.map((_,i)=>.95+i*1.25),I0=(g,t,c)=>K.want.sel!==undefined||K.enter==='out'?1:clamp((t-(c[g]??1e9)+.15)/.95);
  const plate=G.map((g,i)=>tex(uid(),760,380,(x,w,h)=>{flat(x,w,h,colour[i].css??css(colour[i].plate));const v=g.label??`${g.value}${d.unit?(/^[%٪]$/.test(d.unit)?'':' ')+d.unit:''}`;line(x,v,w/2,g.name?188:250,w-80,F.d,g.name?190:250,900,'#FFFFFF','center');if(g.name)block(x,g.name,w/2,292,w-70,F.t,86,700,'#FFFFFF','center',2,1.1,176)}));
  const PW=()=>Math.min(17,(Math.max(40,plan().c*plan().px)+2)/n-1.6),PY=()=>-(plan().r*plan().py)/2-PW()*.25-2.6,plateX=g=>((n-1)/2-g)*(PW()+1.6)*SX;
  const I={cues,hold:cues[n-1]+3,
    cam:t=>({yaw:mix(.42,-.1,sst(0,6,t))+Math.sin(t*.16)*.03,pit:mix(1.02,.78,sst(0,4.5,t)),lens:1}),
    keep:()=>{const{c,r,px,py,s}=plan(),w=Math.max(c*px/2,n*(PW()+1.6)/2-.8);return boxPts([-w,PY()-PW()*.28,0,w,r*py/2,s*6])},
    form(i,t,o,c){const k=i%PB,q=(i/PB)|0;if(q>=N)return Z(o);const{s}=plan(),[x,y]=place(q),g=who(q),on=g<0?0:clamp(I0(g,t,c)*1.7-(q-from[g])/Math.max(1,val[g])*.7),col=g<0?REST:colour[g],sel=g<0?0:K.v['s'+g]??0,dim=(K.v.dim??0)*(1-sel),hopz=Math.sin(PI*clamp(on))*2.4*s*(on<1?1:0)+sel*(1.1+Math.sin(t*4.2+q*.9)*.55)*s,sway=Math.sin(t*1.1+q*2.3)*.05;
      const tile=k===0?col.soft:col.tile,base=k===0?C.white:REST.tile,f=k&&fig?.[k-1];if(k&&fig&&!f)return Z(o,x,y);
      if(k===0)V(o,x,y,.3*s,3.5*s,3.2*s,.6*s,base,0,.45);else if(f){V(o,x+f[0]*s,y+f[1]*s,.6*s+f[2]*s+hopz,f[3]*s,f[4]*s,f[5]*s,base,0,.45,0,f[7]?0:(f[8]??0)+sway*.6);if(f[7])spin(o,0,1,f[7])}else if(k<3)V(o,x+(k===1?-.5:.5)*s,y,.6*s+.95*s+hopz,.86*s,1.02*s,1.95*s,base,0,.45,0,0);else if(k===3)V(o,x,y,.6*s+3*s+hopz,2.3*s,1.3*s,2.2*s,base,0,.4,0,sway);else V(o,x,y,.6*s+4.85*s+hopz,1.36*s,1.36*s,1.42*s,base,0,.38,0,sway);
      for(let j=0;j<3;j++){let v=mix(base[j],tile[j],on);if(f){if(f[6]<1)v*=f[6];else v=mix(v,C.white[j],Math.min(.75,f[6]-1))}else if(k===4)v=mix(v,C.white[j],.5);else if(k&&k<3)v*=.55;o[10+j]=mix(v,C.white[j],dim*.7)}
      if(K.enter!=='flip'&&K.enter!=='out')land(o,t,.1+(.5-x*SX/(plan().c*plan().px))*.55+h1(q)*.2+k*.03,.5,5*s,1,0)},
    spots:()=>G.map((_,g)=>val[g]?(()=>{const a=place(from[g]),b=place(from[g]+val[g]-1);return[(a[0]+b[0])/2,(a[1]+b[1])/2,3]})():[plateX(g),PY(),2]),
    port:()=>({p:[plateX(0),PY(),2.2],w:PW()*.46,h:1,turn:1}),
    panels(t,c,P,X){G.forEach((g,i)=>{const u=K.enter==='out'?1:pop(t,(c[i]??0)+.35,.55),w=PW(),L=K.v['s'+i]??0;if(u<=0)return;const at=[plateX(i),PY(),2.2+L*2+(1-Math.min(1,u))*6],q=qx(1,0,0,.34+(1-Math.min(1,u))*-1.6);P.push({mesh:sl(w,w/2,1,1.7,.18,.18,8),tex:plate[i],scale:Math.min(u,1.04)*(1+L*.05),col:colour[i].plate,rough:.4,lit:.35,...(i?{pos:at,quat:q}:turning(X,at,q))})})},
    live(dt,E){chosen(K,n,dt,E);if(K.want.sel!==undefined){K.spr.dim??=0;K.v.dim=K.to('dim',1,dt,E)}},
    controls:n>1?[{kind:'choice',label:d.pick??K.T.pick,options:G.map(g=>({name:g.button??g.name??String(g.value),say:g.note})),pick:i=>K.want.sel=i}]:[{kind:'again',label:d.again}],
    sounds:c=>[['tiles',.1,.8,Math.min(150,N*2),.06],...c.slice(0,n).flatMap((x,i)=>[['count',x-.1,.8,Math.max(3,Math.min(30,val[i]))],['wood',x+.7,[78,74,71,67][i],.26],['thud',x+.72,88,.24]])]};
  return I}};
