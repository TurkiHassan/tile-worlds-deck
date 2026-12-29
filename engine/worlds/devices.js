// devices: a screen rises off the floor, a second one comes to it, and a card brings the result. The next slide grows out of the screen (d.focus).
const DEVICE={phone:{w:20,h:42.2,d:1.7,r:3.1,b:.34,iw:1206,bez:.55},tablet:{w:46,h:33.2,d:1.5,r:1.9,b:.3,bez:1.1},window:{w:52,h:34,d:1,r:1.1,b:.2,bez:.62}};
WORLD.devices={floor:'brand',make(d,K){
  const D1=DEVICE[d.device?.kind??'phone'],k1=d.device?.kind??'phone',D2=d.second&&DEVICE[d.second.kind??'phone'],k2=d.second?.kind??'phone',wide=k1!=='phone',shots=[d.device??{},...(d.screens??[])];
  const face1=shots.map(s=>ART.screen({...d.device,...s},k1)),face2=D2&&ART.screen(d.second,k2),row=d.result&&ART.row({value:d.result.value,...d.result}),row2=d.repeat&&d.result&&ART.row({...d.result,tone:'warn',value:undefined,...d.repeat},1);
  // the focus: where the light passes and where the next slide opens; x y are fractions of the picture, w its width
  const f=d.focus??{x:.5,y:wide?.5:.4,w:wide?.3:.46},iw=D1.w-2*D1.bez,ih=D1.h-2*D1.bez,FX_=(f.x-.5)*iw,FY=(.5-f.y)*ih,FW=f.w*iw,q=d.code?qr(d.code):null,n=q?q.length:0,QM=q?FW*.86/n:0;
  const twin=q&&K.next?.world==='code'; // the next slide is this very code, seen from inside: its tiles take the place of these
  const large=D2&&k2!=='phone',X1=()=>D2&&!wide?(large?tall()?12.6:15.4:12.4)*SX:0,Y1=wide?3:.4;
  const beside=()=>wide?large?[-15,-8.5,23/D2.w]:[-19,-5.5,.8]:large?tall()?[-12.6,.4,23.4/D2.w]:[-11.4,.4,27/D2.w]:[-12.4,.4,1]; // where the second one comes to rest, and its size
  const PA=t=>{const e=ease(t,.75,.95);return{pos:[mix(0,X1(),e),mix(0,Y1,e),mix(.9,4.6,e)+Math.sin(PI*clamp((t-.75)/.95))*8],quat:qe(mix(0,-.10,e),(mix(0,-.16,e)+Math.sin(t*.7)*.018)*SX,mix(0,-.03,e)*SX)}};
  const flip={n:0,side:[0,0]},rowY=wide?-20.5:-14.5;
  const beam=(P,p,s)=>{if(s>0&&s<1){const y=FY+Math.cos(s*PI*2)*-FW*.5,k=Math.min(1,Math.sin(PI*s)*4);P.push({mesh:sl(FW*1.12,.3,.3,.15,.1),pos:onto(p,[FX_,y,2]),quat:p.quat,scale:[k,1,1],col:C.emL,glow:4.5})}};
  const names=[d.device?.name,...(d.screens??[]).map(s=>s.name)];
  return{cues:[.97,3.56,5.08],hold:D2||row?7.4:4.6,sun:[-.6,.45,.68],roomy:1.1,tight:wide?1.02:.92,under:()=>twin?n*n:0,
    cam(t,c){const b=ease(t,c[2]-.35,.9),g=ease(t,c[1]-.75,1.2),lone=!D2;return{tar:[lone?mix(tall()?0:2.5,tall()?0:1.5,g):mix(tall()?8:5,tall()?0:3,g),mix(1.5,row?-2.2:.4,b),6],dist:mix(86,99,g),yaw:mix(.16,-.1,sst(.5,7,t)),pit:mix(.5,.34,sst(.6,3,t)),lens:.8}},
    form(i,t,o){if(i>=n*n)return Z(o);const p=PA(t),x=i%n-(n-1)/2,y=(n-1)/2-((i/n)|0);if(!q[(i/n)|0][i%n])return Z(o);const k=pop(t,1.35+Math.hypot(x,y)*.018+h1(i)*.1,.45,2),h=.28*k,v=onto(p,[FX_+x*QM,FY+y*QM,.86+h/2]);V(o,v[0],v[1],v[2],QM,QM,Math.max(.03,h),C.ink,0,.3);QS(o,p.quat)},
    port(t){const p=PA(t);return twin?{p:onto(p,[FX_,FY,D1.d/2+.02]),q:p.quat,w:QM*W0,grow:19}:{p:onto(p,[FX_,FY,D1.d/2+.03]),q:p.quat,w:FW,seed:1}},
    panels(t,c,P,X){const p=PA(t);P.push({mesh:sl(D1.w,D1.h,D1.d,D1.r,D1.b,D1.b,10,3),tex:face1[flip.side[0]],texB:face1.length>1?face1[flip.side[1]]:undefined,litB:.86,pos:[p.pos[0],p.pos[1],p.pos[2]+Math.abs(Math.sin(PI*(K.v.side??0)))*9],quat:qm(p.quat,qx(0,1,0,PI*(K.v.side??0))),col:C.ink,colB:face1.length>1?C.ink:C.grey,metal:.3,rough:.3,lit:.86});
      if(q)P.push({mesh:sl(FW*1.02,FW*1.02,.06,1.5,.02),pos:onto(p,[FX_,FY,D1.d/2+.01]),quat:p.quat,scale:sst(.7,1.1,t),col:C.paper,rough:.5});
      const b=D2?ease(t,c[1]-.45,1):0,[x2,y2,s2]=D2?beside():[];b>0&&P.push({mesh:sl(D2.w,D2.h,D2.d,D2.r,D2.b,D2.b,10,3),tex:face2,pos:[mix(-46,x2,b)*SX,mix(wide?-12:8,y2,b),(wide?11:6)+Math.sin(PI*b)*16],quat:qe(mix(1.2,-.12,b),mix(PI,.2,b)*SX,mix(.5,.02,b)*SX),scale:s2,col:C.ink,colB:C.ink,metal:.4,rough:.3,lit:.92});
      if(D2||d.scan)beam(P,p,clamp((t-c[1]-.35)/1.15));if(K.v.act!==undefined)beam(P,p,clamp((t-K.v.act)/1.15));
      if(row){const r=pop(t,c[2]-.15,.75,1.1),z=clamp((t-c[2]+.15)/.75),a=K.v.row??0;r>0&&P.push({mesh:sl(34,7.48,1,2.1,.2,.2,8),tex:row,texB:row2??row,litB:.35,pos:[mix(-12*SX,0,ease(t,c[2]-.15,.7)),mix(-4,rowY,r),mix(6,17,r)+Math.abs(Math.sin(a))*5],quat:qe(mix(-PI,-.22,outq(z))+a,0,0),scale:mix(.4,1,sst(0,.6,z)),col:C.paper,colB:C.emL,rough:.4,lit:.35})}},
    live(dt,E,t,c){const w=K.want;if(w.row!==undefined){K.spr.row??=0;if(t>K.v.act+1)K.v.row=PI*K.to('row',w.row,dt,E)}if(w.sel!==undefined){K.spr.side??=0;K.v.side=K.to('side',flip.n,dt,E*.7)}},reset(){flip.n=0;flip.side=[0,0]},
    controls:face1.length>1?[{kind:'choice',label:d.pick??K.T.pick,options:shots.map((s,i)=>({name:names[i]??String(i+1),say:s.note})),start:0,pick(i){if(flip.side[flip.n%2]===i)return;flip.n++;flip.side[flip.n%2]=i;K.want.sel=i}}]:d.repeat&&row?[{kind:'act',label:d.repeat.label,say:d.repeat.say,after:1.5,ready:(t,c)=>t>=c[2]+.8,run(t){K.v.act=t;K.want.row=(K.want.row??-1)+2}}]:[{kind:'again',label:d.again}],
    sounds:c=>[['thud',1.68,92,.28],...(D2?[['whoosh',c[1]-.5,.9,1,300,2600,.22],['thud',c[1]+.52,92,.26],['scan',c[1]+.35]]:[]),...(row?[['whoosh',c[2]-.2,.7,1,500,4200,.2],['wood',c[2]+.42,81,.26],['wood',c[2]+.54,88,.28]]:[])]}}};
