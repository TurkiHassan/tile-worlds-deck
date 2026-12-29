// pages: one to three printed pages fan out over rings of tiles; badges name the formats. Entered by 'out', the first page is the sheet the last slide was on the back of.
WORLD.pages={floor:'deep',make(d,K){
  const L0=d.pages.slice(0,3),n=L0.length,face=L0.map(p=>ART.page(p)),B=(d.badges??[]).slice(0,3).map((b,i)=>ART.badge(b.text??b,css(tone(b.tone,[4,5,1][i]).plate))),PG=()=>sl(26,36.8,.16,.3,.04);
  const rings=memo(()=>{const L=[];for(let r=0;r<7;r++){const a=21+r*5.2,b=26+r*5.2,c=8+r*3.2,m=Math.min(260,Math.round((4*(a+b)-1.717*c)/2.3));for(let i=0;i<m&&L.length<M;i++){const[x,y,t]=ringPath2((i+.5)/m,a,b,c),h=.6+r*.75,o=V(A(),x,y,h/2,2.24,4.9,h,r===0?C.brass:[C.em,C.emL][r%2],r===0?1:0,.36,0,t);o.r=r;o.w=i/m;L.push(o)}}return L});
  const REST=[[0,0,.6],[21*SX,-.09*SX,-.7],[-21*SX,.09*SX,-1.4]];
  return{cues:[1.19,2.74],hold:5.4,roomy:1.2,tight:1.1,scrim:true,
    cam(t,c){const b=ease(t,c[1]-.35,1);return{tar:[mix(tall()?0:3,tall()?0:4.5,b),mix(0,-.5,b),4],dist:mix(80,tall()?98:n>1?117:104,b),yaw:mix(-.2,.12,sst(0,4.6,t)),pit:mix(.34,.4,b),lens:.9}},
    form(i,t,o){const m=rings()[i];o.set(m);if(m[7]<.01)return;o[2]+=Math.sin(t*2.2-m.r*.7+m.w*6.28)*.35*m.r*.4},
    port:()=>({p:[0,-1.2,3.08],q:[0,0,0,1],w:22.4,h:.16,turn:1,leaf:{tex:face[0],mesh:PG()}}),
    panels(t,c,P){const b=t-c[1]+.15,pg=(i,x,a,w,z)=>{const e=ease(b,w,.75);return{mesh:PG(),tex:face[i],pos:[x*e,-1.2-Math.abs(a)*8*e+(tall()?(x>0?-3:x<0?3:0)*e:0),3+z+e*5],quat:qe(-.05*e,a*-.3*e,a*e),col:C.paper,rough:.6,lit:.12}};
      const R=K.v.rep;if(R)for(let i=0;i<n;i++)P.push(pg(i,R[i][0],R[i][1],0,R[i][2]));else{if(n>2)P.push(pg(2,-21*SX,.09*SX,.0,-1.4));if(n>1)P.push(pg(1,21*SX,-.09*SX,.08,-.7));P.push(pg(0,0,0,0,0))}
      const w=tall()?14:21;[0,w*SX,-w*SX].slice(0,B.length).forEach((x,i)=>{const u=pop(b,.35+i*.15,.55,2);u>0&&P.push({mesh:sl(10.2,4.86,1.1,1.6,.2,.2,8),tex:B[i],pos:[x,-19.6,12],quat:qx(1,0,0,(1-u)*-1.6-.15),scale:Math.max(.01,u),col:C.ink,rough:.35,lit:.35})})},
    live(dt,E){const w=K.want;if(w.sel===undefined||n<2)return;const o=[0,1,2].filter(i=>i!==w.sel&&i<n);o.unshift(w.sel);K.v.rep=[0,1,2].slice(0,n).map(i=>REST[o.indexOf(i)].map((v,m)=>{const id='r'+i+m;K.spr[id]??=i?REST[i][m]:0;return K.to(id,v,dt,E)}))},
    controls:n>1?[{kind:'choice',label:d.pick??K.T.pick,options:L0.map((p,i)=>({name:p.name??p.title??String(i+1),say:p.note})),start:0,pick:i=>K.want.sel=i}]:[{kind:'again',label:d.again}],
    sounds:c=>[0,1,2].slice(0,Math.max(n,B.length)).flatMap(i=>[['whoosh',c[1]-.1+i*.1,.45,1,1200,6500,.13],['wood',c[1]+.32+i*.15,[74,78,81][i],.24]])}}};
