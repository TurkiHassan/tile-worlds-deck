// layers: a block of tiles comes apart into its layers, from the top one down. Choosing one slides it out.
WORLD.layers={floor:'white',make(d,K){
  const L=d.layers.slice(0,6),n=L.length,CX=n>5?17:18,CY=n>5?13:14,p=1.72,w=CX*p,h=CY*p,per=CX*CY,TH=1.5,gap=n>4?7.4:n>3?8.8:10.4;
  const colour=L.map((s,i)=>s.tone?tone(s.tone):[TONE.brand,TONE.info,TONE.violet,TONE.accent,TONE.rose,TONE.good][i%6]),PW=15.5,PH=5.4;
  const plate=L.map((s,i)=>tex(uid(),900,Math.round(900*PH/PW),(x,a,b)=>{const c=colour[i],has=s.icon&&hasIcon(s.icon),e=has?230:56;flat(x,a,b,c.css??css(c.plate));if(has)icon(x,s.icon,x.st(126),b/2,132,'#FFFFFF',2.1);block(x,s.name,x.st(e),b/2,a-e-44,F.t,112,700,'#FFFFFF',AL(),2,1.14,b*.84)}));
  const open=(t,c)=>K.enter==='out'?ease(t,1.6,1.1):ease(t,c[0]-.35,1.15),level=(i,t,c)=>{const o=open(t,c),k=n-1-i;let up=0;for(let g=i;g<n;g++)up+=K.v['s'+g]??0;return TH/2+k*mix(TH*1.02,gap,o)+up*4.4*o};
  const cues=[.95],I={cues,hold:4.6,sun:[-.3,.32,1],
    cam:t=>({yaw:mix(.6,.24,sst(0,5,t))+Math.sin(t*.16)*.04,pit:mix(.8,1.04,sst(.2,2.4,t)),lens:1}),
    keep:()=>{const e=tall()?0:PW*.55;return boxPts([-w/2-(RTL?0:e),-h/2-1,0,w/2+(RTL?e:0),h/2,(n-1)*gap+TH+(tall()?PH*.7:1)])},
    form(i,t,o,c){const g=(i/per)|0;if(g>=n)return Z(o);const k=i%per,x=k%CX,y=(k/CX)|0,s=K.v['s'+g]??0,any=K.want.sel!==undefined?1:0,dim=any*(1-s)*(K.v.dim??0),z=level(g,t,c),X=(x-(CX-1)/2)*p,Y=(y-(CY-1)/2)*p,ex=Math.abs(x-(CX-1)/2)-(CX-1)/2+1.6,ey=Math.abs(y-(CY-1)/2)-(CY-1)/2+1.6;
      if(ex>0&&ey>0&&Math.hypot(ex,ey)>1.95)return Z(o);const b=h1(k*3.7+g*11),col=colour[g].tile,soft=colour[g].soft;
      V(o,X-s*9*SX*0,Y-s*7.5,z,p*.96,p*.96,TH*(.86+b*.24),col,0,.4);for(let j=0;j<3;j++)o[10+j]=mix(mix(col[j],soft[j],b*.35),C.white[j],dim*.72);
      if(K.enter!=='flip'&&K.enter!=='out'&&!land(o,t,.05+(n-1-g)*.1+b*.22+Math.hypot(X,Y)*.006,.5,5))return;
      const v=(t-c[0]-.9-g*.12)*30-(X*-SX+w/2);if(v>0&&v<7)o[2]+=Math.sin(v/7*PI)*.8}, // a wave runs over each layer as it settles
    spots:(t,c)=>L.map((_,i)=>[0,-h/2+2,level(i,t,c)+1]),
    port(t,c){return{p:[0,0,level(0,t,c)+TH*.55+.02],w:p*4*.95,seed:1}},
    panels(t,c,P){L.forEach((s,i)=>{const u=pop(t,c[0]+.45+i*.13,.55),k=K.v['s'+i]??0,z=level(i,t,c),q=facing(I,t,c,.93);if(u<=0)return;const at=tall()?[0,-h/2-1.2-k*7.5,z+1.6]:[(w/2+PW*.1)*SX,-h/2-1.2-k*7.5,z+1.6];
        P.push({mesh:sl(PW,PH,.7,1.5,.15,.15,8),tex:plate[i],pos:at,quat:q,scale:u*(1+k*.08)*(tall()?.86:1),col:colour[i].plate,rough:.4,lit:.42})})},
    live(dt,E){chosen(K,n,dt,E*.8);if(K.want.sel!==undefined){K.spr.dim??=0;K.v.dim=K.to('dim',1,dt,E*.8)}},
    controls:[{kind:'choice',label:d.pick??K.T.pick,options:L.map((s,i)=>({name:s.button??s.name,say:s.note})),pick:i=>K.want.sel=i}],
    sounds:c=>[['tiles',.15,.9,150,.08],['thud',.95,64,.3],['whoosh',c[0]-.2,1,1,240,1800,.2],...L.map((_,i)=>['wood',c[0]+.7+i*.13,[81,78,74,71,66,62][i],.24])]};
  return I}};
