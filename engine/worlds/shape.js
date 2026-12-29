// shape: a word, a number, an icon or the outline of a map, laid in tiles. The dots of the letters are brass.
// With several forms the same tiles rearrange themselves from one to the next. Pins mark places on it.
WORLD.shape={floor:'paper',make(d,K){
  const list=(d.forms??[d]).slice(0,6),n=list.length,pins=d.pins??[],W=58,H=36,MAX=1430;
  // a form drawn small, one pixel for each tile
  const raster=f=>{
    const im=IMG[f.map];let ratio,draw,dots=false;
    if(im){ratio=im.width/im.height;draw=(x,w,h)=>{x.drawImage(im,0,0,w,h);const q=x.getImageData(0,0,w,h),p=q.data;let solid=true;for(let i=3;i<p.length;i+=4)if(p[i]<20){solid=false;break}if(solid)for(let i=0;i<p.length;i+=4)p[i+3]=p[i]*.3+p[i+1]*.6+p[i+2]*.1<150?255:0;x.putImageData(q,0,0)}}
    else if(f.icon&&hasIcon(f.icon)){ratio=1;draw=(x,w,h)=>icon(x,f.icon,w/2,h/2,w*1.06,'#000',f.solid?1.6:2.7,f.solid)}
    else{const s=String(f.text??''),c=document.createElement('canvas').getContext('2d');c.direction=RTL?'rtl':'ltr';c.font=F.d(200,900);c.textAlign='center';const m=c.measureText(s),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;ratio=(w+6)/(h+6);dots=!/^[\d.,:%+\-\s]+$/.test(s);
      draw=(x,a,b)=>{const k=a/(w+6);x.font=F.d(200*k,900);x.fillStyle='#000';x.textAlign='center';x.fillText(s,a/2+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2*k,(m.actualBoundingBoxAscent+3)*k)}}
    let cols=Math.round(Math.min(64,40*ratio)),g;for(;;cols=Math.floor(cols*.95)){g=cells(draw,cols,Math.max(3,Math.round(cols/ratio)),dots);if(g.length<=MAX||cols<12)break}
    const rows=Math.max(3,Math.round(cols/ratio)),p=Math.min(W/cols,H/rows);return{g,p,cols,rows,w:cols*p,h:rows*p}};
  const made=list.map(()=>null),R=i=>made[i]??=raster(list[i]);
  const tiles=list.map((f,k)=>memo(()=>{const{g,p}=R(k),c=f.tone?tone(f.tone).tile:k?tone(0,k).tile:C.em,L=g.map(q=>{const o=V(A(),q.x*p,q.y*p,0,p*.95,p*.95,0,q.part?C.brass:c,q.part?1:0,q.part?.24:.36);o.r=h1(q.x*3.1+q.y*7.7);o[9]=(q.part?2.7:1.5+o.r*.9)*Math.max(.7,p/1.05);o[2]=o[9]/2;return o});return L.sort((a,b)=>(b[0]-a[0])*SX)}));
  // the middle of the thickest part, where the next slide opens
  const heart=()=>{const{g,p}=R(n-1),on=new Set(g.map(q=>q.x+','+q.y)),full=(q,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(!on.has((q.x+i)+','+(q.y+j)))return false;return true};for(let r=2;r>=0;r--){const c=g.filter(q=>full(q,r)).sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))[0];if(c)return{x:c.x*p,y:c.y*p,w:(2*r+1)*p*.9}}return{x:0,y:0,w:3}};let hv;
  const pk={a:0,b:0},cues=[.95,...list.slice(1).map((_,i)=>2.6+i*1.5)],shown=(t,c)=>{let r=0;for(let i=1;i<n;i++)if(t>=(c[i]??1e9)-.3)r=i;return r};
  const state=(t,c)=>{if(K.want.sel!==undefined&&n>1)return[pk.a,pk.b,K.v.m??0];const r=shown(t,c);return r?[r-1,r,clamp((t-c[r]+.3)/1.3)]:[0,0,1]};
  const size=()=>{let w=0,h=0;for(let i=0;i<n;i++){w=Math.max(w,R(i).w);h=Math.max(h,R(i).h)}return[w/2,h/2]},T=pins.map((q,i)=>ART.plate(q.name,css(tone(q.tone,i+1).plate),{icon:q.icon})),at=q=>{const r=R(n-1);return[(q.x-.5)*r.w,(.5-q.y)*r.h]};
  const I={cues,hold:cues[cues.length-1]+3.4+pins.length*.15,
    cam:t=>({yaw:mix(.3,-.12,sst(0,5.5,t))+Math.sin(t*.16)*.02,pit:mix(.72,.42,sst(.2,4,t)),lens:.9}),
    keep:()=>{const[x,y]=size();return boxPts([-x,-y,0,x,y,3],...pins.map(q=>{const[a,b]=at(q);return[a-5.4,b,0,a+5.4,b+4.6,9]}))},
    form(i,t,o,c){const[a,b,m]=state(t,c),A0=tiles[a]()[i],B0=tiles[b]()[i];
      if(a!==b){swap(o,A0,B0,clamp(m*1.4-h1(i)*.4),i,8);return}
      o.set(B0);if(B0[7]<.01)return;const w=R(b).w;if(K.enter!=='flip'&&K.enter!=='out'&&!land(o,t,.2+(.5-B0[0]*SX/w)*.95+h1(i)*.16,.6,7,1,.3))return;
      const s=(t-1.75)*34-(w/2-B0[0]*SX);if(s>0&&s<9)o[2]+=Math.sin(s/9*PI)*1.1}, // a light wave along the finished word
    port(){hv??=heart();return{p:[hv.x,hv.y,2.4*Math.max(.7,R(n-1).p/1.05)+.05],w:hv.w,seed:1}},
    panels(t,c,P){pins.forEach((q,i)=>{const[x,y]=at(q),u=pop(t,c[n-1]+.7+i*.16,.55),L=(K.v['s'+i]??0)*3;if(u<=0)return;const z=2.2;
        P.push({mesh:sl(.5,.5,6,.24,.1),pos:[x,y,z+3+L/2],quat:[0,0,0,1],scale:[1,1,Math.max(.01,Math.min(1,u))*(1+L/6)],col:C.gold,metal:.25,rough:.3});
        P.push({mesh:sl(10.6,2.6,.7,1,.14,.14,8),tex:T[i],pos:[x,y+.6,z+6.4+L],quat:qx(1,0,0,.42),scale:u*(1+L*.03),col:tone(q.tone,i+1).plate,rough:.4,lit:.35})})},
    rip:(t,c)=>[{t:.2,x:20*SX,y:0,a:.4},...pins.slice(0,3).map((q,i)=>({t:c[n-1]+.75+i*.16,x:at(q)[0],y:at(q)[1],a:.35}))],
    live(dt,E){if(n>1&&K.want.sel!==undefined&&pk.a!==pk.b)K.v.m=K.to('m',1,dt,E*.42);else if(n<2)chosen(K,pins.length,dt,E)},reset(){pk.a=pk.b=0},shown,
    spots:()=>n>1?[]:pins.map(q=>[...at(q),8]),
    controls:n>1?[{kind:'choice',label:d.pick??K.T.pick,options:list.map((f,i)=>({name:f.name??f.text??String(i+1),say:f.note})),follow:true,pick(i,t){const now=K.want.sel??I.shown(t,I.cues);if(now===i&&K.want.sel!==undefined)return;pk.a=now;pk.b=i;K.spr.m=0;K.v.m=0;K.want.sel=i}}]
      :pins.length>1?[{kind:'choice',label:d.pick??K.T.pick,options:pins.map(q=>({name:q.name,say:q.note})),pick:i=>K.want.sel=i}]:[{kind:'again',label:d.again}],
    sounds:c=>[['tiles',.25,1.3,150,.09],['thud',1.5,72,.3],...c.slice(1,n).flatMap(x=>[['tiles',x-.25,1.1,130,.08],['thud',x+.9,80,.22]]),...pins.map((q,i)=>['wood',c[n-1]+.95+i*.16,[76,79,83,86][i%4],.22])]};
  return I}};
