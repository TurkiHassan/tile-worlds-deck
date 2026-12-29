// The journey: one camera; every slide is a world, and each world is inside the one before it, or on the back of its tiles.
const TR={in:1.75,out:1.9,flip:1.35},SLABS={};
const sl=(w,h,d=1,r=1.6,b=.18,bz=b,seg=8,bs=2)=>{const k=[w,h,d,r,b,bz,seg,bs].map(v=>+v.toFixed(3)).join();SLABS[k]=[w,h,d,r,b,bz,seg,bs];return k}; // a slab of this size; the same size is made once
const mixc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));

class Story{
  constructor(W,list){this.W=W;this.S=Object.fromEntries(list.map(s=>[s.id,s]));this.T={};this.free={};this.made=0;this.L=[0,1].map(()=>({floor:W.set(FL,1,1,1,.05,.018,.09,2,1),act:W.set(M,1,1,1,.17,.07,.12,3,2)}));this.tmp=A()}
  tex(k){if(k===undefined)return;if(this.T[k])return this.T[k];const r=TEX[k];if(!r)return;NOW=r.slide;this.made++;return this.T[k]=this.W.texture(cv(r.w,r.h,r.draw))}
  redraw(k){if(this.T[k]){this.W.gl.deleteTexture(this.T[k]);delete this.T[k]}}
  // one world into its buffers; o: {from, tf, cf} when tiles pass over from the world before
  fill(L,k,t,c,o={}){const S=this.S,s=S[k],D=L.act.D,x=this.tmp,mo=s.mosaic?.(t,c),m0=o.from&&!mo?S[o.from].mosaic?.(o.tf,o.cf):null;for(let i=0;i<M;i++){let pic=mo;x[16]=0;if(o.from){const d=.42*Math.min(1,Math.hypot((i*37%100)/100,(i*61%100)/100)),u=clamp((t-.05-d-h1(i)*.1)/.72);if(u<1){const a=this.ta??=A(),b=this.tb??=A();S[o.from].form(i,o.tf,a,o.cf);if(u<=0){x.set(a);pic=m0}else{s.form(i,t,b,c);x[16]=0;swap(x,a,b,u,i);if(x[16]){this.put(D,i,x,a[7]<.01?b:a,b[7]<.01?a:b);continue}}}else s.form(i,t,x,c)}else s.form(i,t,x,c);this.put(D,i,x,x,x);if(pic&&x[7]>.01&&i<pic.n){const j=i*20,[u,v]=pic.uv(i);D[j+10]=u;D[j+11]=v;D[j+12]=pic.du;D[j+13]=u;D[j+14]=v;D[j+15]=pic.dv;D[j+19]=1}}L.act.dirty=true;{const p=mo??m0;L.act.tex=p?[this.tex(p.a),this.tex(p.b??p.a)]:null}
    const rip=(s.rip?.(t,c)??[]).filter(r=>t>r.t&&t<r.t+2.6),F=L.floor.D,grow=o.grow??1e9,turn=o.turn&&t<1.4,key=k+(rip.length||grow<120||turn?Math.random():'')+grow;if(L.key===key)return;L.key=key;const col=s.floor;
    const old=turn?S[o.from].floor:col;for(let i=0;i<FL;i++){const gx=i%FX-(FX-1)/2,gy=((i/FX)|0)-(FX-1)/2,X=gx*GP,Y=gy*GP,v=.975+h1(i*1.7)*.05,j=i*20;let z=-.3,tx=(h1(i*2.1)-.5)*.008,ty=(h1(i*3.9)-.5)*.008,sc=1;for(const r of rip){const d=Math.hypot(X-r.x,Y-r.y),w=(t-r.t)*46-d;if(w>0&&w<26){const e=Math.sin(w*.42)*Math.exp(-w*.12-d*.022)*r.a;z+=e*1.3;tx+=(Y-r.y)/(d+1)*e*.16;ty-=(X-r.x)/(d+1)*e*.16}}
      if(grow<120){const d=Math.pow(X*X*X*X+Y*Y*Y*Y,.25);sc=sst(0,9,grow-d+4)}let cl=col,q=[tx/2,ty/2,0,1];if(turn){const u=clamp((t-.05-Math.hypot(X,Y)/118*.62-h1(i*1.3)*.06)/.5);if(u<.5)cl=old;if(u>0&&u<1){const a=PI*io(u)/2;q=[Math.sin(a)*.7071,Math.sin(a)*.7071,0,Math.cos(a)];z+=Math.sin(PI*u)*2.4}}F[j]=X;F[j+1]=Y;F[j+2]=z;F.set(q,j+3);const w=GP*.988*sc;F[j+7]=w;F[j+8]=w;F[j+9]=.6*Math.min(1,sc*2);for(let n=0;n<3;n++){F[j+10+n]=cl[n]*v;F[j+13+n]=cl[n]*v}F[j+16]=0;F[j+17]=.34;F[j+18]=0;F[j+19]=0}L.floor.dirty=true}
  put(D,i,x,a,b){const j=i*20;for(let n=0;n<10;n++)D[j+n]=x[n];for(let n=0;n<3;n++){D[j+10+n]=a[10+n];D[j+13+n]=b[10+n]}D[j+16]=x[13];D[j+17]=x[14];D[j+18]=x[15];D[j+19]=0}
  panels(k,t,c,X={}){const P=[];NOW=k;this.S[k].panels?.(t,c,P,X);return P.map(p=>({...p,mesh:this.W.mesh(p.mesh,...SLABS[p.mesh]),tex:this.tex(p.tex),texB:this.tex(p.texB),name:p.tex}))}
  // the haze is complete before the floor ends, so its edge is never seen; what must be seen (P) stays clear of it. Returned as multiples of the camera's distance
  mist(tar,dist,P){const end=Math.min(dist*1.05,W0/2-2-Math.max(Math.abs(tar[0]),Math.abs(tar[1]))),r=2+Math.max(...P.map(p=>Math.hypot(p[0]-tar[0],p[1]-tar[1])));return[Math.min(Math.max(r,end*.59),end-9)/dist,end/dist]}
  // the camera of a world. The page's own worlds carry a hand-made distance; the others give points to keep in view (keep) and are framed into the space the words leave free
  view(k,t,c,as,shift=[0,0]){const s=this.S[k],v=s.cam(t,c,as);if(!RTL){v.tar&&(v.tar=[-v.tar[0],v.tar[1],v.tar[2]]);v.yaw=-v.yaw}const q=qm(qx(0,1,0,v.yaw),qx(1,0,0,v.pit)),fit=as<1.15?Math.max(s.least??1,1.02/as*(s.tight??.86)):Math.max(1,1.62/as)*(s.roomy??1.1);
    const P=(s.keep??s.within)?.(t,c,as)??[];if(v.tar&&!P.length)return{tar:v.tar.slice(),dist:v.dist*fit,q,lens:v.lens,fr:[.62,1.05]};
    const F=this.free[k]??(as<1.15?[-.94,.94,.02,.92]:RTL?[-.95,.24,-.78,.9]:[-.24,.95,-.78,.9]),qi=[-q[0],-q[1],-q[2],q[3]],R=P.map(p=>rotv(qi,p)),T=Math.tan(.26);
    if(v.tar){const e=rotv(qi,v.tar),d=v.dist*fit;let g=1;for(const p of R){const z=d-(p[2]-e[2]),x=(p[0]-e[0])/(z*T*as)+2*shift[0],y=(p[1]-e[1])/(z*T)+2*shift[1],cx=2*shift[0],cy=2*shift[1];g=Math.max(g,(x-cx)/(x>cx?F[1]-cx:F[0]-cx),(y-cy)/(y>cy?F[3]-cy:F[2]-cy))}const D=d*Math.min(g,1.6);return{tar:v.tar.slice(),dist:D,q,lens:v.lens,fr:s.keep?this.mist(v.tar,D,P):[.62,1.05]}}
    let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of R)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i])}const e=lo.map((v,i)=>(v+hi[i])/2),mx=(F[0]+F[1])/2-2*shift[0],my=(F[2]+F[3])/2-2*shift[1];let d=100;
    for(let n=0;n<9;n++){let x0=9,x1=-9,y0=9,y1=-9;for(const p of R){const z=Math.max(8,d-(p[2]-e[2])),x=(p[0]-e[0])/(z*T*as),y=(p[1]-e[1])/(z*T);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}const g=clamp(Math.max((x1-x0)/(F[1]-F[0]),(y1-y0)/(F[3]-F[2])),.5,2);e[0]+=((x0+x1)/2/g-mx)*d*g*T*as;e[1]+=((y0+y1)/2/g-my)*d*g*T;d*=g}
    const tar=rotv(q,e),D=Math.max(d,30)/(v.zoom??.96);return{tar,dist:D,q,lens:v.lens??.9,fr:this.mist(tar,D,P)}}
  // now: world k at its own time t; before it, world j at time tj; kind says how the two are joined
  at({k,t,c,j,tj,cj,kind,as,shift=[0,0],p0}){ASP=as;const S=this.S;
    const fr={sun:[-.6,.52,.6]},sunOf=w=>{const v=w.sun??fr.sun;return RTL?v:[-v[0],v[1],v[2]]},TT=TR[kind]??0,p=p0??(j&&kind?clamp(t/TT):1),set=(cam,layers,a,b,e,rq)=>{const s=S[a],n=S[b],m=(x,y)=>x.map((v,i)=>mix(v,y[i],e)),f=m(s.floor,n.floor),sc=m(s.sunC??[1.12,1.04,.9],n.sunC??[1.12,1.04,.9]),kc=m(s.skyC??[.5,.55,.6],n.skyC??[.5,.55,.6]);const hz=mix(s.haze??.017,n.haze??.017,e),lamp=mix(s.lamp,n.lamp,e),lit=[0,1,2].map(i=>f[i]*(sc[i]*lamp+kc[i]*.86)+hz*(.8+i*.22));return{fr:cam.fr,cam:{tar:cam.tar,dist:cam.dist,eye:rotv(cam.q,[0,0,cam.dist]).map((v,i)=>v+cam.tar[i]),up:rotv(cam.q,[0,1,0]),fov:.52,shift,lens:cam.lens*cam.dist/90},ground:f,fog:lit,sunC:sc,skyC:kc,sun:m(rq?rotv(rq,sunOf(s)):sunOf(s),sunOf(n)),layers}};
    const I={p:[0,0,0],q:[0,0,0,1],s:1},one=(L,P,g)=>({sets:[L.floor,L.act],panels:P,g});
    if(p>=1){const L=this.L[0];this.fill(L,k,t,c);return set(this.view(k,t,c,as,shift),[one(L,this.panels(k,t,c),I)],k,k,1)}
    if(kind==='flip'){const L=this.L[0];this.fill(L,k,t,c,{from:j,tf:tj,cf:cj,turn:css(S[j].floor)!==css(S[k].floor)});const e=sst(0,1,p),a=this.view(j,tj,cj,as,shift),b=this.view(k,t,c,as,shift),now=this.panels(k,t,c),both=new Set(now.map(q=>q.id).filter(Boolean)),old=this.panels(j,tj,cj,{out:t}).filter(q=>!both.has(q.id)).map((q,i)=>{const u=ease(t,i%5*.03,.6);return{...q,pos:[q.pos[0],q.pos[1],q.pos[2]+Math.sin(PI*u)*6-u*14],quat:qm(q.quat,qx(1,0,0,PI*u)),scale:Array.isArray(q.scale)?q.scale.map(v=>v*(1-sst(.6,1,u))):(q.scale??1)*(1-sst(.6,1,u))}});const cam={tar:a.tar.map((v,i)=>mix(v,b.tar[i],e)),dist:mix(a.dist,b.dist,e),q:qn(a.q,b.q,e),lens:mix(a.lens,b.lens,e),fr:mixc(a.fr,b.fr,e)};return set(cam,[one(L,[...old.filter(q=>(q.scale[0]??q.scale)>.01),...now],I)],j,k,e)}
    // a world inside a world: 'in' dives into the next one, 'out' leaves this one for the one around it
    const inn=kind==='in',ch=inn?k:j,pa=inn?j:k,tc=inn?t:tj,tp=inn?tj:t,cc=inn?c:cj,cp=inn?cj:c,e=inn?sst(0,1,sst(0,1,p)*.35+p*.65):1-sst(0,1,sst(0,1,p)*.35+p*.65),P=S[pa].port(tp,cp),Pq=P.q??[0,0,0,1],sg=P.w/W0,qi=[-Pq[0],-Pq[1],-Pq[2],Pq[3]],hz=(P.h??0)/2,th=P.turn?PI*(1-sst(.02,.64,e)):0,lift=P.turn?Math.sin(th)*P.w*(P.leaf?.95:.62):0,over=a=>P.axis==='x'?qx(1,0,0,a):qx(0,1,0,a),R=over(th); // a long low slab turns over its long edge (axis:'x')

    const off=rotv(R,[0,0,hz]);const Lc=this.L[0],Lp=this.L[1];const grow=P.grow?mix(P.grow,110,sst(.35,.95,e)):P.seed?mix(2,110,sst(0,.55,e)):mix(62,110,sst(.6,1,e));
    this.fill(Lc,ch,tc,cc,{grow:Math.round(grow*4)/4});this.fill(Lp,pa,tp,cp);
    const slabTurn=P.turn&&!P.leaf,gc={p:[off[0]/sg,off[1]/sg,(off[2]-hz+lift)/sg+(slabTurn?0:.02)],q:R,s:1};
    const base=slabTurn?rotv(Pq,[0,0,hz]).map((v,i)=>v+P.p[i]):P.p,gp={p:rotv(qi,base.map(v=>-v/sg)),q:qi,s:1/sg};
    const X={q:P.turn?qm(qm(Pq,R),over(PI)):undefined,lift,up:rotv(Pq,[0,0,lift]),door:S[ch].floor};let pp=this.panels(pa,tp,cp,X);if(P.leaf){pp=pp.filter(q=>q.name!==P.leaf.tex);pp.push({mesh:this.W.mesh(P.leaf.mesh,...SLABS[P.leaf.mesh]),tex:this.tex(P.leaf.tex),pos:[P.p[0],P.p[1],P.p[2]-hz+lift],quat:qm(R,qx(0,1,0,PI)),col:C.paper,colB:S[ch].floor.map((v,i)=>mix(C.paper[i],v*.3,sst(.72,1,e))),rough:.6,lit:.12})}
    const a=this.view(pa,tp,cp,as,shift),b=this.view(ch,tc,cc,as,shift),Fa={tar:rotv(qi,sub(a.tar,base)).map(v=>v/sg),dist:a.dist/sg,q:qm(qi,a.q),lens:a.lens},d=Math.exp(mix(Math.log(Fa.dist),Math.log(b.dist),e)),w=(d-b.dist)/(Fa.dist-b.dist),q=qn(Fa.q,b.q,sst(0,1,e)),cam={tar:b.tar.map((v,i)=>mix(v,Fa.tar[i],w)),dist:d,q,lens:mix(b.lens,Fa.lens,w),fr:mixc(b.fr,a.fr,w)};
    const away=1-sst(.84,.995,e);if(away<1){const D=Lp.act.D;for(let i=0;i<M;i++)if(!S[pa].keepTile?.(i)){const j=i*20;D[j+7]*=away;D[j+8]*=away;D[j+9]*=away}Lp.act.dirty=true}
    const under=S[pa].under?.(ch)??0;for(let i=0;i<under;i++)Lp.act.D[i*20+7]=Lp.act.D[i*20+8]=Lp.act.D[i*20+9]=0; // tiles the child draws itself
    const showC=th<PI*.5||!P.turn;const layers=[one(Lp,pp,gp)];if(showC||!P.leaf)layers.push(one(Lc,showC?this.panels(ch,tc,cc):[],gc));return set(cam,layers,pa,ch,sst(.45,.95,e),qi)}
}

// the colour an empty floor has under this light, as it reaches the eye (0..1)
const litFloor=(f,sc=[1.12,1.04,.9],kc=[.5,.55,.6],hz=.017,lamp=.62)=>f.map((v,n)=>srgb(v*(sc[n]*lamp+kc[n]*.86)+hz*(.8+n*.22))),unsrgb=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
// a floor between light and dark is darkened until light words can be read on it; a colour the theme names itself stays as it is
const readable=(f,named)=>{const on=(g,w)=>contrast(litFloor(g,undefined,undefined,undefined,.69).map(unsrgb),w);if(named||on(f,C.ink)>=7.4||on(f,C.cream)>=5.75)return f;let[L,h,H]=lch(f),g=f;for(let i=0;i<70&&on(g,C.cream)<5.75;i++){L-=.008;g=ok(L,h,H)}return g};

// ---- a slide of the deck becomes a world with its own memory ----
function build(deck){const list=[],SL=deck.slides,enter=SL.map((s,i)=>i===0?null:s.enter??(i===SL.length-1?'out':'in')),floors=SL.map(s=>{const f=s.floor??WORLD[s.world].floor??'paper';return readable(floorOf(f),deck.theme?.colors?.[FLOOR[f]])});
  SL.forEach((s,i)=>{const w=WORLD[s.world];NOW=s.id;const K={slide:s,id:s.id,i,n:SL.length,first:i===0,last:i===SL.length-1,enter:enter[i],prev:list[i-1],next:SL[i+1],floor:floors[i],v:{},want:{},spr:{},T:deck.words,
    door:(t,def)=>{const a=enter[i]==='out'?floors[i-1]:null,b=enter[i+1]==='in'?floors[i+1]:null;return a&&b?mixc(a,b,ease(t,2,.8)):a?mixc(a,def??a,ease(t,2,.8)):b??def??C.em},
    to:(n,to,dt,r=7)=>{const v=K.spr[n]??to;return K.spr[n]=Math.abs(v-to)<.001?to:v+(to-v)*(1-Math.exp(-dt*r))}};
    const I=w.make(s.data??{},K);I.id=s.id;I.K=K;I.world=s.world;I.enter=enter[i];I.floor=floors[i];I.cues??=[.95];I.hold??=Math.max(...I.cues)+2.2;I.controls??=[];
    I.fresh=()=>{for(const o of[K.v,K.want,K.spr])for(const k in o)delete o[k];I.reset?.()};if((s.floor??w.floor)==='night'&&!I.sunC){I.sun??=[-.5,.6,.55];I.sunC??=[.62,.72,.95];I.skyC??=[.2,.26,.36];I.haze??=.021}
    I.lamp=I.keep?nrm(I.sun??[-.6,.52,.6])[2]*1.028:.62;const b=litFloor(I.floor,I.sunC,I.skyC,I.haze,I.lamp),l=b.map(unsrgb);I.bg=b.map(v=>Math.round(clamp(v)*255));I.dark=contrast(l,C.cream)>contrast(l,C.ink);list.push(I)});
  return list}
