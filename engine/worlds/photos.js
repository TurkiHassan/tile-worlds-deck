// photos: a real picture laid over a wall of tiles. Choosing another turns every tile over, in a wave from the reading side.
WORLD.photos={floor:'white',make(d,K){
  const L=(d.photos??[d]).slice(0,6),n=L.length,im=i=>IMG[L[i].image],r0=im(0)?im(0).width/im(0).height:1.5,r=Math.max(.62,Math.min(2,d.ratio??r0));
  const plan=byShapeOf(()=>{const AW=tall()?42:58,AH=tall()?46:40;let w=AW,h=w/r;if(h>AH){h=AH;w=h*r}const p=Math.max(1.12,Math.sqrt(w*h/1330)),cx=Math.round(w/p),cy=Math.round(h/p);return{p,cx,cy,w:cx*p,h:cy*p}});
  const pic=L.map((s,i)=>tex(K.id+'p'+i,1200,Math.round(1200/r),(x,w,h)=>{flat(x,w,h,'#E8EAE6');if(im(i))(s.contain?contain:cover)(x,im(i),0,0,w,h,s.top??.5)}));
  // the mean colour of each picture's cells, for the moment a tile is in the air
  const mean=L.map((_,i)=>byShapeOf(()=>{const{cx,cy}=plan(),c=cv(cx,cy,(x,w,h)=>{x.imageSmoothingQuality='high';flat(x,w,h,'#E8EAE6');if(im(i))cover(x,im(i),0,0,w,h)}),q=c.getContext('2d').getImageData(0,0,cx,cy).data,R=[];for(let k=0;k<cx*cy;k++)R.push(hex(q[k*4]<<16|q[k*4+1]<<8|q[k*4+2]));return R}));
  const flip={n:0,side:[0,Math.min(1,n-1)]},cap=L.map((s,i)=>[0,1].map(b=>s.name?ART.plate(s.name,PAL.ink,{w:1000,h:150,back:b}):undefined)),named=L.some(s=>s.name),CW=26,CH=CW*.15;
  const turnOf=(x,t)=>{const a=K.v.f??0,m=Math.floor(a+1e-6),u=a-m;return m+io(clamp(u*1.7-(.5-x*SX/plan().w)*.7))};
  const I={cues:[.95],hold:4.6,haze:.012,
    cam:t=>({yaw:mix(.24,-.08,sst(0,5.5,t))+Math.sin(t*.16)*.03,pit:mix(.66,.34,sst(0,4,t)),lens:.8}),
    keep:()=>{const{w,h}=plan();return boxPts([-w/2,-h/2-(named?CH+1.8:0),0,w/2,h/2,2.4])},
    mosaic:()=>{const{cx,cy}=plan();return{a:pic[flip.side[0]],b:pic[flip.side[1]],n:cx*cy,uv:i=>[(i%cx+.5)/cx,(((i/cx)|0)+.5)/cy],du:.5/cx,dv:.5/cy}},
    form(i,t,o){const{p,cx,cy,w,h}=plan();if(i>=cx*cy)return Z(o);const x=(i%cx-(cx-1)/2)*p,y=((cy-1)/2-((i/cx)|0))*p,b=h1(i*2.3),f=turnOf(x,t),k=f-Math.floor(f),col=mean[flip.side[Math.round(f)%2]]()[i];V(o,x,y,.75+b*.35,p*.975,p*.975,1.5,col,0,.5,.62);
      if(K.enter!=='flip'&&K.enter!=='out'&&!land(o,t,.1+(.5-x*SX/w)*.75+(.5+y/h)*.25+b*.12,.6,7,.3,1))return;
      if(f)spin(o,0,1,PI*f*SX);if(k>0&&k<1)o[2]+=Math.sin(PI*k)*3.4;const v=(t-1.9)*30-(w/2-x*SX);if(v>0&&v<10)o[2]+=Math.sin(v/10*PI)*.8},
    port:()=>({p:[0,0,1.9],w:plan().p*3*.94,seed:1}),
    panels(t,c,P){if(!named)return;const{h}=plan(),u=pop(t,c[0]+.5,.55),a=K.v.f??0,A1=flip.side[0],B1=flip.side[1];if(u>0)P.push({mesh:sl(CW,CH,.8,1.3,.16,.16,8),tex:cap[A1][0],texB:cap[B1][1],litB:.35,pos:[0,-h/2-CH/2-1.4,1.8+Math.abs(Math.sin(PI*a))*2.4],quat:qx(1,0,0,.12+PI*a),scale:Math.min(u,1.05),col:rgb(PAL.ink),rough:.4,lit:.35})},
    rip:()=>[{t:.2,x:20*SX,y:0,a:.35}],
    live(dt,E){if(flip.n){K.spr.f??=0;K.v.f=K.to('f',flip.n,dt,E*.36)}},reset(){flip.n=0;flip.side=[0,Math.min(1,n-1)]},
    controls:n>1?[{kind:'choice',label:d.pick??K.T.pick,options:L.map((s,i)=>({name:s.button??s.name??String(i+1),say:s.note})),start:0,pick(i){if(flip.side[flip.n%2]===i)return;flip.n++;flip.side[flip.n%2]=i;K.want.sel=i}}]:[{kind:'again',label:d.again}],
    sounds:c=>[['tiles',.15,1.3,150,.08],['thud',1.5,70,.28],['wood',c[0]+.7,74,.2]]};
  return I}};
