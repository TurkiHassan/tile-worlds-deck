// What every world is made with: sizes, colours, tiles, motion, loops of tiles, furniture-sized boxes.
// The tile maths is the Awan page's own; only the content moved out to deck.json.
const GP=3.4,FX=49,FL=FX*FX,W0=FX*GP,M=1520,NQ=33;
const C={porc:hex(0xEFECE4),white:hex(0xF6F5F1),paper:hex(0xFBFAF7),sand:hex(0xE2D3B7),ink:hex(0x0E1C18),night:hex(0x0C1720),em:hex(0x0B6B53),deep:hex(0x063D30),emL:hex(0x18A37F),gold:hex(0xE0A93A),brass:hex(0xD9A441),cream:hex(0xF3E9D2),mint:hex(0xDCEBE3),violet:hex(0xCDBDF0),sky:hex(0xBBD2F7),leaf:hex(0xB6E3D0),amber:hex(0xE59A1C),red:hex(0xCB4040),blue:hex(0x3B82FF),grey:hex(0xC9CCC8),skin:hex(0xE7C39C),wood:hex(0xB98552)};
let ASP=1.78,RTL=true,SX=1;const tall=()=>ASP<1.15;

// ---- colour: linear rgb inside, OKLCH to derive a whole theme from one brand colour ----
const lab=c=>{const l=Math.cbrt(.4122214708*c[0]+.5363325363*c[1]+.0514459929*c[2]),m=Math.cbrt(.2119034982*c[0]+.6806995451*c[1]+.1073969566*c[2]),s=Math.cbrt(.0883024619*c[0]+.2817188376*c[1]+.6299787005*c[2]);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const unlab=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
const lch=c=>{const[L,a,b]=lab(c);return[L,Math.hypot(a,b),Math.atan2(b,a)]};
const ok=(L,Ch,H)=>{for(let c=Ch;;c*=.94){const r=unlab([L,c*Math.cos(H),c*Math.sin(H)]);if(c<.002||r.every(v=>v>-.002&&v<1.002))return r.map(v=>clamp(v))}};
const css=c=>'#'+c.map(v=>{v=clamp(v);return Math.round((v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055)*255).toString(16).padStart(2,'0')}).join('');
const rgb=h=>hex(parseInt(String(h).replace('#','').replace(/^(.)(.)(.)$/,'$1$1$2$2$3$3'),16));
const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],contrast=(a,b)=>{const x=lum(a)+.05,y=lum(b)+.05;return x>y?x/y:y/x};
const until=(c,bg,min)=>{let[L,h,H]=lch(c),d=lum(bg)>.2?-.01:.01;for(let i=0;i<90&&contrast(ok(L,h,H),bg)<min;i++)L=clamp(L+d,.05,.98);return ok(L,h,H)}; // move a colour until it can be read on bg
const isDark=c=>contrast(c,C.cream)>contrast(c,C.ink);
const PAL={}; // the same colours as text for canvas drawing
const TONE={}; // meaning → colours: tile on the floor, plate with white words, soft tray
function theme(t={}){
  const br=rgb(t.brand??'#0B6B53'),[L,Ch,H]=lch(br),set=(k,v)=>C[k]=t.colors?.[k]?rgb(t.colors[k]):v;
  set('em',L>.62?ok(.56,Ch,H):br);set('field',L>.76?br:C.em);set('deep',ok(clamp(L*.7,.22,.36),Ch*.78,H));const red=Math.max(0,1-Math.abs(H-.25)/.6);set('emL',ok(clamp(L+.175-.115*red,.5-.06*red,.74),Ch*(1.36-.34*Math.max(0,1-Math.abs(H-.95)/.6)),H));set('mint',ok(.927,Math.min(.022,Ch*.24),H));set('leaf',ok(.872,Math.min(.062,Ch*.65),H));set('ink',ok(.212,Math.min(.022,Ch*.24),H));
  const ac=rgb(t.accent??'#D9A441'),[l,c,h]=lch(ac);set('brass',ac);set('gold',ok(Math.min(l+.015,.9),c,h));for(const k of['porc','white','paper','sand','night','cream','violet','sky','amber','red','blue','grey','skin','wood'])if(t.colors?.[k])C[k]=rgb(t.colors[k]);
  const btn=until(C.em,rgb('#ffffff'),4.6);Object.assign(PAL,{ink:css(C.ink),brand:css(btn),accent:css(C.brass),red:'#C23B3B',amber:'#A9660A',mute:css(ok(.56,.018,H)),soft:css(ok(.368,Math.min(.022,Ch*.24),H)),line:css(ok(.88,.012,H)),paper:'#FCFCFA',cream:css(C.cream),deep:css(C.deep),mark:css(until(ok(Math.min(l+.07,.88),c,h),C.deep,4.5))});
  const T=(k,tile,plate,soft)=>TONE[k]={tile:typeof tile==='number'?hex(tile):tile,plate:rgb(plate),css:plate,soft:typeof soft==='number'?hex(soft):soft};
  T('brand',C.emL,PAL.brand,C.leaf);T('good',0x18A37F,'#0B7A5E',0xB6E3D0);T('warn',0xE59A1C,'#C77A0C',0xF6DFB0);T('bad',0xCB4040,'#B93636',0xF2C9C5);T('info',0x2F78E6,'#2563C9',0xBBD2F7);T('violet',0x8B5FD8,'#7A4CC2',0xCDBDF0);T('rose',0xD0527E,'#B53A62',0xF1C6D5);T('grey',C.grey,'#5D6A65',0xDFE2DE);T('accent',C.brass,css(until(C.brass,rgb('#ffffff'),3.4)),C.cream);T('ink',C.ink,css(C.ink),0xDFE2DE);
  HUE.splice(0,9,...(t.hues??[PAL.brand==='#0b6b53'?'#0B7A5E':PAL.brand,'#2563C9','#7A4CC2','#B4730E','#B53A62']))}
const SEQ=['brand','info','violet','accent','rose','good'],tone=(x,i=0)=>TONE[x]??(x?{tile:rgb(x),plate:until(rgb(x),rgb('#ffffff'),3.4),css:css(until(rgb(x),rgb('#ffffff'),3.4)),soft:(([L,c,h])=>ok(.87,Math.min(c,.07),h))(lch(rgb(x)))}:TONE[SEQ[i%SEQ.length]]);
const FLOOR={paper:'porc',white:'white',sand:'sand',brand:'field',deep:'deep',tint:'mint',night:'night'},floorOf=f=>FLOOR[f]?C[FLOOR[f]]:rgb(f);
const HUE=['#0B7A5E','#2563C9','#7A4CC2','#B4730E','#B53A62'];

// ---- one tile: x y z, turn, size, colour, metal, roughness, glow ----
const A=()=>new Float32Array(17),V=(o,x,y,z,sx,sy,sz,c,me=0,ro=.35,gl=0,a=0)=>{o[0]=x;o[1]=y;o[2]=z;o[3]=0;o[4]=0;o[5]=Math.sin(a/2);o[6]=Math.cos(a/2);o[7]=sx;o[8]=sy;o[9]=sz;o[10]=c[0];o[11]=c[1];o[12]=c[2];o[13]=me;o[14]=ro;o[15]=gl;return o};
const Z=(o,x=0,y=0,z=-3)=>{V(o,x,y,z,0,0,0,C.ink);return o},QS=(o,q)=>{o[3]=q[0];o[4]=q[1];o[5]=q[2];o[6]=q[3]},tint=(o,c)=>{o[10]=c[0];o[11]=c[1];o[12]=c[2]},grow=(o,s)=>{o[7]*=s;o[8]*=s;o[9]*=s};
const spin=(o,ax,ay,a)=>{const s=Math.sin(a/2),x=ax*s,y=ay*s,w=Math.cos(a/2),q=o,a0=q[3],a1=q[4],a2=q[5],a3=q[6];q[3]=a3*x+a0*w-a2*y;q[4]=a3*y+a2*x+a1*w;q[5]=a2*w+a0*y-a1*x;q[6]=a3*w-a0*x-a1*y};
const pop=(t,t0,d=.6,s=1.5)=>t<=t0?0:t>=t0+d?1:back((t-t0)/d,s),ease=(t,t0,d)=>io(clamp((t-t0)/d));
const TA=A(),TB=A();
// from one arrangement to another, every tile turning over on its way
function swap(o,a,b,u,i,lift=9){if(u<=0){o.set(a);return}if(u>=1){o.set(b);return}const e=io(u),ha=a[7]<.01,hb=b[7]<.01;for(let k=0;k<3;k++)o[k]=mix(a[k],b[k],e);o[2]+=Math.sin(PI*u)*lift*(.55+.7*h1(i));const s=a[3]*b[3]+a[4]*b[4]+a[5]*b[5]+a[6]*b[6]<0?-1:1;let l=0;for(let k=3;k<7;k++){o[k]=a[k]+(b[k]*s-a[k])*e;l+=o[k]*o[k]}l=1/Math.sqrt(l||1);for(let k=3;k<7;k++)o[k]*=l;
  for(let k=7;k<10;k++)o[k]=mix(a[k],b[k],ha?sst(0,.45,u):hb?sst(.55,1,u):e);const w=u<.5&&!ha||hb;for(let k=10;k<16;k++)o[k]=(w?a:b)[k];const h=h1(i+.5)*6.28;spin(o,Math.cos(h),Math.sin(h),PI*e*(1+2*(i%3===0)));o[16]=1}
const pad=(r,n=M)=>{while(r.length<n)r.push(Z(A()));return r.length>n?r.slice(0,n):r};
const memo=(f,n=M,key=()=>0)=>{const L={};return()=>L[key()]??=pad(f(),n)}; // built once (once for each value of key, for a layout that differs on tall screens)
const byShape=f=>memo(f,M,tall);
const byShapeOf=f=>{const L={};return()=>L[tall()]??=f()}; // any layout that differs between wide and tall screens
const box=(L,x,y,z,sx,sy,sz,c,me=0,ro=.4,q,x2={})=>{const o=V(A(),x,y,z,sx,sy,sz,c,me,ro);if(q)QS(o,q);Object.assign(o,x2);L.push(o);return o};
const rotv=(q,v)=>{const u=[q[0],q[1],q[2]],w=q[3],c=cross(u,v),t=[c[0]+w*v[0],c[1]+w*v[1],c[2]+w*v[2]],d=cross(u,t);return[v[0]+2*d[0],v[1]+2*d[1],v[2]+2*d[2]]};
const onto=(p,v)=>{const r=rotv(p.quat,v);return[p.pos[0]+r[0],p.pos[1]+r[1],p.pos[2]+r[2]]};
const fly=(t,t0,d,a,b,lift=8)=>{const e=ease(t,t0,d),u=clamp((t-t0)/d);return[mix(a[0],b[0],e),mix(a[1],b[1],e),mix(a[2],b[2],e)+Math.sin(PI*u)*lift]};
const rnd=n=>Array.from({length:n},()=>'23456789ABCDEFGHJKMNPQRSTVWXYZ'[Math.random()*29|0]).join('');

// ---- loops: walk round a shape by distance; tiles stand along it ----
function ringPath(u,h,c){ // a square ring with round corners: from noon, clockwise; h half side, c corner
  const s=h-c,q=PI/2*c,P=8*s+4*q;let d=u*P;const legs=[[0,h,1,0,s],['a',s,s,PI/2],[h,s,0,-1,2*s],['a',s,-s,0],[s,-h,-1,0,2*s],['a',-s,-s,-PI/2],[-h,-s,0,1,2*s],['a',-s,s,-PI],[-s,h,1,0,s]];
  for(const l of legs){if(l[0]==='a'){if(d<=q){const a=l[3]-d/c;return[l[1]+Math.cos(a)*c,l[2]+Math.sin(a)*c,a-PI/2,1]}d-=q}else{if(d<=l[4]+1e-6)return[l[0]+l[2]*d,l[1]+l[3]*d,Math.atan2(l[3],l[2]),0];d-=l[4]}}return[0,h,0,0]}
function ringPath2(u,a,b,c){const sx=a-c,sy=b-c,q=PI/2*c,P=4*sx+4*sy+4*q;let d=((u%1)+1)%1*P;const L=[[0,b,1,0,sx],['a',sx,sy,PI/2],[a,sy,0,-1,2*sy],['a',sx,-sy,0],[sx,-b,-1,0,2*sx],['a',-sx,-sy,-PI/2],[-a,-sy,0,1,2*sy],['a',-sx,sy,-PI],[-sx,b,1,0,sx]];for(const l of L){if(l[0]==='a'){if(d<=q){const g=l[3]-d/c;return[l[1]+Math.cos(g)*c,l[2]+Math.sin(g)*c,g-PI/2]}d-=q}else{if(d<=l[4])return[l[0]+l[2]*d,l[1]+l[3]*d,Math.atan2(l[3],l[2])];d-=l[4]}}return[0,b,0]}
// any convex shape with round corners: points clockwise from the top
function loopOf(pts,c){const n=pts.length,legs=[];let P=0;const cor=pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],u=nrm([a[0]-p[0],a[1]-p[1],0]),v=nrm([b[0]-p[0],b[1]-p[1],0]),half=Math.acos(clamp(dot(u,v),-1,1))/2,d=c/Math.tan(half),m=nrm([u[0]+v[0],u[1]+v[1],0]),r=c/Math.sin(half);return{s:[p[0]+u[0]*d,p[1]+u[1]*d],e:[p[0]+v[0]*d,p[1]+v[1]*d],o:[p[0]+m[0]*r,p[1]+m[1]*r],turn:PI-2*half}});
  cor.forEach((k,i)=>{const N=cor[(i+1)%n],a0=Math.atan2(k.s[1]-k.o[1],k.s[0]-k.o[0]),l1=c*k.turn;legs.push({a:1,o:k.o,a0,l:l1});P+=l1;const dx=N.s[0]-k.e[0],dy=N.s[1]-k.e[1],l=Math.hypot(dx,dy);legs.push({s:k.e,dx:dx/l,dy:dy/l,l});P+=l});
  const mid=legs[0].l/2;return{P,c,at:u=>{let d=(((u%1)+1)%1*P+mid)%P;for(const g of legs){if(d<=g.l){if(g.a){const a=g.a0-d/c;return[g.o[0]+Math.cos(a)*c,g.o[1]+Math.sin(a)*c,a-PI/2,1]}return[g.s[0]+g.dx*d,g.s[1]+g.dy*d,Math.atan2(g.dy,g.dx),0]}d-=g.l}return[0,0,0,0]}}}
const LOOPS={squircle:h=>{const c=h*.54;return{P:8*(h-c)+2*PI*c,c,at:u=>ringPath(((u%1)+1)%1,h,c)}},circle:h=>({P:2*PI*h,c:h,at:u=>{const a=PI/2-u*2*PI;return[Math.cos(a)*h,Math.sin(a)*h,a-PI/2,1]}}),
  hexagon:h=>loopOf([0,1,2,3,4,5].map(i=>{const a=PI/2-i*PI/3;return[Math.cos(a)*h*1.1,Math.sin(a)*h*1.1]}),h*.24),diamond:h=>loopOf([0,1,2,3].map(i=>{const a=PI/2-i*PI/2;return[Math.cos(a)*h*1.26,Math.sin(a)*h*1.26]}),h*.3),
  shield:h=>loopOf([[0,h*1.02],[h*.98,h*.8],[h*.98,-h*.1],[h*.55,-h*.78],[0,-h*1.16],[-h*.55,-h*.78],[-h*.98,-h*.1],[-h*.98,h*.8]],h*.2),drop:h=>loopOf([[0,h*1.42],[h*.86,h*.12],[h*.86,-h*.62],[h*.3,-h*1.1],[-h*.3,-h*1.1],[-h*.86,-h*.62],[-h*.86,h*.12]],h*.3)};

// ---- a tray of tiles with rounded corners: cols × rows of pitch p, centred at cx cy ----
const trayT=(o,i,cols,rows,cx,cy,p,c,h=.7)=>{const x=i%cols,y=(i/cols)|0;if(y>=rows)return Z(o,cx,cy);const ex=Math.max(0,Math.abs(x-(cols-1)/2)-(cols-1)/2+2.2),ey=Math.max(0,Math.abs(y-(rows-1)/2)-(rows-1)/2+2.2);if(Math.hypot(ex,ey)>2.5)return Z(o,cx,cy);return V(o,cx+(x-(cols-1)/2)*p,cy+(y-(rows-1)/2)*p,h/2,p*.97,p*.97,h,c,0,.45)};
// a tile that arrives: falls in from lift above, turning; false while it has not started
const land=(o,t,t0,d=.62,lift=6,ax=1,ay=0)=>{const u=clamp((t-t0)/d);if(u<=0){Z(o,o[0],o[1]);return false}if(u<1){o[2]=mix(-2,o[2],outq(u))+Math.sin(PI*u)*lift;spin(o,ax,ay,(1-outq(u))*PI*1.5);grow(o,sst(0,.3,u))}return true};
// nineteen tiles in the shape of a coin: the marker that travels between steps, rows and places
const COIN=[[0,1],[1,6],[2,12]].flatMap(([k,n])=>Array.from({length:n},(_,i)=>{const a=i/n*2*PI+k*.3;return[Math.cos(a)*k*1.13,Math.sin(a)*k*1.13,a]}));
const coin=(o,k,x,y,z,s=1,c=C.brass)=>{const[a,b,q]=COIN[k];return V(o,x+a*s,y+b*s,z,1.06*s,1.06*s,1.5*s,c,1,.22,0,q)};
// the slab whose back holds the next (or the last) world: the story turns it over through X
const turning=(X,pos,quat=[0,0,0,1])=>X.q?{pos:pos.map((v,i)=>v+X.up[i]),quat:X.q,colB:X.door}:{pos,quat};
// how the camera of this world stands now; a slab turned this way faces the viewer
const facing=(I,t,c,k=1)=>{const v=I.cam(t,c,ASP),q=qm(qx(0,1,0,v.yaw*SX),qx(1,0,0,v.pit));return k===1?q:qn([0,0,0,1],q,k)};
// a jump from a to b along an arc, u from 0 to 1
const hop=(a,b,u,lift=6)=>{const e=io(clamp(u));return[mix(a[0],b[0],e),mix(a[1],b[1],e),mix(a[2],b[2],e)+Math.sin(PI*clamp(u))*lift]};
// one of several things chosen by the viewer: a spring for each, 0 at rest and 1 when chosen
const chosen=(K,n,dt,E,key='s')=>{if(K.want.sel===undefined)return;for(let i=0;i<n;i++){K.spr[key+i]??=0;K.v[key+i]=K.to(key+i,K.want.sel===i?1:0,dt,E)}};
const boxPts=(...B)=>B.flatMap(b=>[0,1,2,3,4,5,6,7].map(i=>[b[i&1?3:0],b[i&2?4:1],b[i&4?5:2]])); // the corners of boxes [x0,y0,z0,x1,y1,z1], for the camera to keep in view
const WORLD={},IMG={};let ICONS={},DECK={};
