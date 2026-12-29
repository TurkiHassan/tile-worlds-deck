// list: up to seven rows, each on its own strip of tiles; a brass coin goes down the rail beside them and stops at each in turn.
WORLD.list={floor:'paper',make(d,K){
  const R=d.rows.slice(0,7),n=R.length,W=34,H=7.48,CX=26,CY=6,p=1.42,NS=CX*CY,NM=9,STEP=n>5?9.5:10.2,RX=(CX*p/2+4)*SX,rowY=i=>((n-1)/2-i)*STEP;
  const colour=R.map(s=>s.done?TONE.good:tone(s.tone??d.tone??'brand')),face=R.map((s,i)=>ART.row({...s,big:true,hue:i,icon:s.icon??(s.done?'check':undefined),tone:s.tone??(s.done?'good':undefined)}));
  const byNumber=n>4||R.some(s=>!s.button&&String(s.title).length>16),cues=R.map((_,i)=>.95+i*.85),shown=(t,c)=>{let r=0;for(let i=1;i<n;i++)if(t>=(c[i]??1e9)-.15)r=i;return r},trip={a:0,b:0};
  const coinAt=(t,c)=>{const on=i=>[RX,rowY(i),2.6];if(K.want.sel!==undefined&&K.v.go!==undefined)return hop(on(trip.a),on(trip.b),K.v.go,5+Math.abs(trip.a-trip.b)*1.4);const r=shown(t,c);return r?hop(on(r-1),on(r),(t-c[r]+.45)/.55,5):on(0)};
  const reach=(i,t,c)=>K.want.sel!==undefined||K.enter==='out'?1:clamp((t-(c[i]??1e9)+.05)/.45),here=(i,t,c)=>K.want.sel!==undefined?K.v['s'+i]??0:shown(t,c)===i?1:0;
  const link=[];for(let i=0;i<n-1;i++){const m=Math.max(1,Math.floor((STEP-3.8)/1.5));for(let k=0;k<m;k++)link.push([rowY(i)-STEP/2+(k-(m-1)/2)*-1.5,i])}
  const I={cues,hold:cues[n-1]+2.8,
    cam:t=>({yaw:mix(.3,-.08,sst(0,5.5,t))+Math.sin(t*.16)*.025,pit:mix(.72,.44,sst(0,4,t)),lens:.9}),
    keep:()=>boxPts([-CX*p/2,rowY(n-1)-H/2-.6,0,CX*p/2,rowY(0)+H/2+.6,3],[RX-2.4,rowY(n-1)-2,0,RX+2.4,rowY(0)+2,3]),
    form(i,t,o,c){if(i<NS*n){const g=(i/NS)|0,k=i%NS;trayT(o,k,CX,CY,0,rowY(g),p,C.white,.8);if(o[7]<.01)return;const far=(.5-(o[0]*SX)/(CX*p)),u=clamp(reach(g,t,c)*1.9-far*.9),h=here(g,t,c);if(u>0){for(let j=0;j<3;j++)o[10+j]=mix(C.white[j],mix(colour[g].soft[j],colour[g].tile[j],h*.85),u);o[2]+=Math.sin(PI*u)*1.1}o[2]+=(K.v['s'+g]??0)*1.6;
        if(K.enter!=='flip'&&K.enter!=='out')land(o,t,.12+g*.09+far*.35+h1(i)*.08,.5,4,0,1);return}
      i-=NS*n;if(i<NM*n){const g=(i/NM)|0,k=i%NM,u=reach(g,t,c),s=K.enter==='out'?1:pop(t,.5+g*.09,.4);V(o,RX+(k%3-1)*1.24,rowY(g)+(((k/3)|0)-1)*1.24,.75,1.2*s,1.2*s,1.5*s,u>.5?colour[g].tile:C.white,0,.36);return}
      i-=NM*n;if(i<link.length){const[y,g]=link[i],on=reach(g+1,t,c)>.5,s=K.enter==='out'?1:pop(t,.7+g*.09,.4);V(o,RX,y,.4,.95*s,.95*s,.8*s,on?C.brass:C.white,on?.9:0,.3,0,PI/4);return}
      i-=link.length;if(i<COIN.length){const v=coinAt(t,c),s=K.enter==='out'?1:pop(t,.7,.5,2);coin(o,i,v[0],v[1],v[2],.74*Math.max(.01,s));return}Z(o)},
    spots:()=>R.map((_,i)=>[0,rowY(i),2]),
    port(){const L=K.v['s'+(n-1)]??0;return{p:[0,rowY(n-1),1.5+L*3.4],q:qx(1,0,0,L*.16),w:H*.92,h:.8,turn:1,axis:'x'}},
    panels(t,c,P,X){R.forEach((s,i)=>{const u=K.enter==='out'?1:clamp((t-(c[i]??0)+.42)/.6),e=outq(u),L=K.v['s'+i]??0;if(u<=0)return;P.push({mesh:sl(W,H,.8,1.9,.2,.2,8),tex:face[i],scale:sst(0,.3,u)*(1+L*.05),col:C.paper,rough:.42,lit:.3,...(X.q&&i===n-1?turning(X,[0,rowY(i),1.5+L*3.4],qx(1,0,0,L*.16)):{pos:[0,rowY(i),mix(9,1.5,e)+L*3.4],quat:qm(qx(1,0,0,L*.16),qx(0,1,0,(1-e)*-PI*.9*SX))})})})},
    live(dt,E){chosen(K,n,dt,E);if(K.v.go!==undefined)K.v.go=K.to('go',1,dt,E*.62)},reset(){trip.a=trip.b=0},shown,
    controls:[{kind:'choice',label:d.pick??K.T.pick,options:R.map((s,i)=>({name:s.button??(byNumber?String(i+1):s.title),say:s.note??(byNumber&&!s.button?'**'+s.title+'**':undefined)})),follow:true,pick(i,t){trip.a=K.want.sel??shown(t,I.cues);trip.b=i;K.spr.go=0;K.v.go=trip.a===i?1:0;K.want.sel=i}}],
    sounds:c=>[['tiles',.15,.8,110,.06],...c.slice(0,n).flatMap((x,i)=>[['whoosh',x-.4,.4,1,500,2800,.12],['wood',x+.1,[81,78,76,74,71,69,66][i],.24],['thud',x+.12,92,.16]])]};
  return I}};
