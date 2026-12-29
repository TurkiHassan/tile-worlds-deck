// cards: two to six cards, each in its own frame of tiles. A tap turns one over to read its back.
WORLD.cards={floor:'tint',make(d,K){
  const L=d.cards.slice(0,6),n=L.length,G=4.9,backs=L.map(s=>!!s.back);
  const lay=byShapeOf(()=>{const cols=tall()?(n<3?n:2):n<4?n:n===4?2:3,rows=Math.ceil(n/cols),AW=tall()?38:62,AH=tall()?46:43;let w=Math.min(20,(AW-G*(cols-1))/cols),h=Math.min(24,(AH-G*(rows-1))/rows);if(w/h>1.34)w=h*1.34;if(h/w>1.3)h=w*1.3;
    return{w,h,at:L.map((_,i)=>{const r=(i/cols)|0,m=Math.min(cols,n-r*cols),k=i%cols;return[((m-1)/2-k)*(w+G)*SX,((rows-1)/2-r)*(h+G)]})}});
  const colour=L.map((s,i)=>s.tone?tone(s.tone):d.tone?tone(d.tone):TONE[SEQ[i%SEQ.length]]),hue=i=>colour[i].css??css(colour[i].plate);
  const face=L.map((s,i)=>[0,1].map(tl=>{const k=n<4&&!tl?1.18:n===4&&!tl?.78:tl?1.05:.86;return k})),dims=tl=>{const l=lay();return[640,Math.round(640*l.h/l.w)]};
  const F0={},FB={},draw=i=>{const k=i+'|'+tall();return[F0[k]??=(([w,h])=>ART.card({...L[i]},w,h,{hue:hue(i)}))(dims()),FB[k]??=backs[i]?(([w,h])=>ART.card(typeof L[i].back==='string'?{text:L[i].back}:L[i].back,w,h,{bg:hue(i),ink:'#FFFFFF',back:0}))(dims()):undefined]};
  const ring=byShapeOf(()=>{const l=lay(),R=[];l.at.forEach(([x,y],s)=>{const a=l.w/2+1.35,b=l.h/2+1.35,m=Math.round((4*(a+b)-1.717*2.6)/1.34);for(let i=0;i<m;i++){const[u,v,q]=ringPath2((i+.5)/m,a,b,2.6);R.push({x:x+u,y:y+v,a:q,s,u:i/m})}});return R});
  const sel=i=>K.v['s'+i]??0,I={cues:[.95],hold:4.4+n*.12,
    cam:t=>({yaw:mix(.26,-.1,sst(0,5.5,t))+Math.sin(t*.16)*.03,pit:mix(.7,.44,sst(0,4,t)),lens:.9}),
    keep:()=>{const l=lay();return boxPts(...l.at.map(([x,y])=>[x-l.w/2-2,y-l.h/2-2,0,x+l.w/2+2,y+l.h/2+2,2.6]))},
    form(i,t,o,c){const R=ring();if(i>=R.length)return Z(o);const q=R[i],s=sel(q.s),col=colour[q.s];V(o,q.x,q.y,.75+s*.6,1.24,1.24,1.5+s*1.2,col.tile,0,.36,s*.25,q.a);
      if(K.enter!=='flip'&&K.enter!=='out'&&!land(o,t,.15+q.s*.13+Math.abs(q.u-.5)*.5,.5,4))return;const v=((t-c[0]-.55-q.s*.14)*1.5-q.u);if(v>0&&v<.16)o[2]+=Math.sin(v/.16*PI)*1.3;const w=Math.sin(PI*s);if(w>0)o[2]+=w*(1+Math.sin(q.u*25+t*9))*.8},
    spots:()=>lay().at.map(([x,y])=>[x,y,2]),
    port(){const l=lay();return{p:[l.at[0][0],l.at[0][1],1.2],w:Math.min(l.w,l.h)*.92,h:.9,turn:1}},
    panels(t,c,P,X){const l=lay();L.forEach((s,i)=>{const[f,b]=draw(i),[x,y]=l.at[i],u=K.enter==='out'?1:clamp((t-c[0]+.2-i*.13)/.7),e=outq(u),k=sel(i),turn=backs[i]?PI*k:0;if(u<=0)return;const at=[x,y,mix(11,1.2,e)+(backs[i]?Math.abs(Math.sin(PI*k))*(l.w*.42):0)+k*2],q=qm(qx(1,0,0,(1-e)*-1.1),qx(0,1,0,turn*SX));
        P.push({mesh:sl(l.w,l.h,.9,1.5,.18,.18,8),tex:f,texB:X.q&&!i?undefined:b,litB:.3,scale:sst(0,.25,u)*(1+k*.04),col:C.paper,colB:colour[i].plate,rough:.42,lit:.3,...(i?{pos:at,quat:q}:turning(X,at,q)),...(!i&&X.q?{}:{colB:colour[i].plate})})})},
    rip:(t,c)=>L.slice(0,4).map((_,i)=>({t:c[0]+.15+i*.13,x:lay().at[i][0],y:lay().at[i][1],a:.3})),
    live(dt,E){chosen(K,n,dt,E*.8)},
    controls:[{kind:'choice',label:d.pick??K.T.pick,options:L.map((s,i)=>({name:s.button??s.title??String(i+1),say:s.note})),pick:i=>K.want.sel=K.want.sel===i&&backs[i]?-1:i}],
    sounds:c=>L.flatMap((_,i)=>[['whoosh',c[0]-.2+i*.13,.4,0,600,2600,.12],['thud',c[0]+.3+i*.13,96-i*5,.22],['wood',c[0]+.34+i*.13,[69,71,74,76,78,81][i],.2]])};
  return I}};
