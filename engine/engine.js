// Awan's world: a floor of two-faced tiles, a swarm of tiles above it, and thin slabs (phones, pages, cards).
// One renderer for the page (live) and the film (many samples a frame: soft light, lens and shutter).
'use strict';
const PI=Math.PI,clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,outq=x=>1-Math.pow(1-x,4),back=(x,s=1.4)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2);
const h1=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)},hex=h=>[h>>16&255,h>>8&255,h&255].map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});
const qx=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]},qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qe=(x=0,y=0,z=0)=>qm(qm(qx(0,0,1,z),qx(0,1,0,y)),qx(1,0,0,x)),qn=(a,b,t)=>{const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=d<0?-1:1,q=[0,1,2,3].map(i=>a[i]+(b[i]*s-a[i])*t),l=Math.hypot(...q)||1;return q.map(v=>v/l)};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const mm=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const look=(e,t,u)=>{const z=nrm(sub(e,t)),x=nrm(cross(u,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const frus=(l,r,b,t,n,f)=>new Float32Array([2*n/(r-l),0,0,0,0,2*n/(t-b),0,0,(r+l)/(r-l),(t+b)/(t-b),-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0]);
const orth=(s,n,f)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);

// a slab with round corners and a rounded edge, centred, real size
function slab(w,h,d,r,b,bz=b,seg=5,bs=2){
  const P=[],N=[],I=[],per=[];r=Math.min(r,w/2,h/2);
  for(let c=0;c<4;c++){const sx=[1,-1,-1,1][c],sy=[1,1,-1,-1][c],cx=sx*(w/2-r),cy=sy*(h/2-r);for(let k=0;k<=seg;k++){const a=(c+k/seg)*PI/2;per.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}}
  const n=per.length,ring=(ins,z,up,out)=>{const o=P.length/3;for(const[x,y,nx,ny]of per){P.push(x-nx*ins,y-ny*ins,z);const l=Math.hypot(out,up)||1;N.push(nx*out/l,ny*out/l,up/l)}return o};
  const strip=(a,b)=>{for(let i=0;i<n;i++){const j=(i+1)%n;I.push(a+i,b+i,a+j,a+j,b+i,b+j)}},fan=(o,z,s)=>{const c=P.length/3;P.push(0,0,z);N.push(0,0,s);for(let i=0;i<n;i++){const j=(i+1)%n;s>0?I.push(c,o+i,o+j):I.push(c,o+j,o+i)}};
  let f=ring(b,d/2,1,0);fan(f,d/2,1);let p=null;for(let k=0;k<=bs;k++){const a=k/bs*PI/2,o=ring(b-b*Math.sin(a),d/2-bz+bz*Math.cos(a),Math.cos(a),Math.sin(a));if(p!==null)strip(p,o);p=o}
  for(let k=0;k<=bs;k++){const a=(1-k/bs)*PI/2,o=ring(b-b*Math.sin(a),-d/2+bz-bz*Math.cos(a),-Math.cos(a),Math.sin(a));strip(p,o);p=o}f=ring(b,-d/2,-1,0);fan(f,-d/2,-1);
  return{P:new Float32Array(P),N:new Float32Array(N),I:new Uint16Array(I),hw:w/2,hh:h/2}
}

const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 iP;layout(location=3)in vec4 iQ;layout(location=4)in vec3 iS;layout(location=5)in vec3 iF;layout(location=6)in vec3 iB;layout(location=7)in vec4 iM;
uniform mat4 uVP;uniform vec2 uHalf;uniform vec4 uGp,uGq;out vec3 vP,vN,vL,vF,vB;out vec4 vM;out vec2 vU;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){vec3 s=iS;vP=rot(uGq,rot(iQ,aP*s)+iP)*uGp.w+uGp.xyz;vN=rot(uGq,rot(iQ,aN/max(s,vec3(1e-4))));vL=aN;vF=iF;vB=iB;vM=iM;vU=aP.xy/uHalf;gl_Position=uVP*vec4(vP,1.);}`;
const LIGHT=`
uniform highp sampler2DShadow uS0,uS1;uniform mat4 uL0,uL1;uniform vec3 uD0,uD1,uEye,uGround,uSunC,uSkyC;uniform float uR0,uR1,uK;uniform vec4 uFog;uniform vec3 uFogC;
const vec2 K[12]=vec2[](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598));
float vis(highp sampler2DShadow m,mat4 L,vec3 p,float r){vec3 c=(L*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;float s=0.;for(int i=0;i<12;i++)s+=texture(m,vec3(c.xy+K[i]*r,c.z));return s/12.;}
float box(vec3 r,vec3 d,vec2 h,float k){vec3 u=normalize(cross(abs(d.z)>.9?vec3(0,1,0):vec3(0,0,1),d)),v=cross(d,u);float f=dot(r,d);if(f<=0.)return 0.;vec2 q=abs(vec2(dot(r,u),dot(r,v))/f)-h;return smoothstep(k,-k,q.x)*smoothstep(k,-k,q.y);}
vec3 env(vec3 r,float g){float k=.04+g*.9;vec3 c=mix(uGround*.55,vec3(.62,.66,.68),smoothstep(-.35,.5,r.z));c+=vec3(1.9,1.85,1.75)*box(r,normalize(vec3(-.55,.5,.62)),vec2(.55,.22),k)*(1.-g*.45);c+=vec3(.75,.85,.95)*box(r,normalize(vec3(.85,.1,.45)),vec2(.14,.9),k)*(1.-g*.45);return c;}
vec3 shade(vec3 a,vec3 N,vec3 P,float metal,float rough,float glow){vec3 V=normalize(uEye-P),L=uD0;if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
float nl=max(dot(N,L),0.),nv=max(dot(N,V),.02),s0=nl>0.?vis(uS0,uL0,P+(N*.12+L*.06)*uK,uR0):0.,sk=max(dot(N,uD1),0.),s1=vis(uS1,uL1,P+(N*.14+uD1*.08)*uK,uR1);
vec3 H=normalize(L+V);float nh=max(dot(N,H),0.),vh=max(dot(V,H),0.),r=max(rough,.06),al=r*r,d=nh*nh*(al*al-1.)+1.,D=al*al/(3.14159*d*d),k=(r+1.)*(r+1.)/8.,G=1./((nv*(1.-k)+k)*(nl*(1.-k)+k)*4.);
vec3 F0=mix(vec3(.04),a,metal),F=F0+(1.-F0)*pow(1.-vh,5.),Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);
vec3 amb=mix(uGround*.35,uSkyC,.5+.5*N.z)*(.42+.58*s1*mix(1.,sk,.35)),dif=a*(1.-metal)*(uSunC*nl*s0+amb);
return dif+uSunC*nl*s0*min(D*G,6.)*F*.9+env(reflect(-V,N),rough)*Fe*(.35+.65*s1)*(.55+.45*s0)+a*glow;}
vec3 tone(vec3 x){vec3 y=mix(x,.72+.28*(1.-exp(-(x-.72)/.28)),step(.72,x));return mix(y*12.92,1.055*pow(max(y,1e-5),vec3(1./2.4))-.055,step(.0031308,y));}`;
const FS=`#version 300 es
precision highp float;in vec3 vP,vN,vL,vF,vB;in vec4 vM;in vec2 vU;out vec4 o;uniform sampler2D uT,uTb;uniform vec4 uTx;uniform float uLin;${LIGHT}
void main(){vec3 N=normalize(vN),a=vL.z>.35?vF:vL.z<-.35?vB:mix(vF,vB,.5)*.82;float g=vM.z,ro=vM.y,me=vM.x;
if(vM.w>.5){float s=vL.z<-.35?-1.:1.;vec2 u=vF.xy+vec2(vU.x*s*vF.z,-vU.y*vB.z);a=s>0.?texture(uT,u).rgb:texture(uTb,u).rgb;if(abs(vL.z)<=.35)a*=.5;}
if(uTx.x>.5&&vL.z>.9){vec4 t=texture(uT,vec2(vU.x*.5+.5,.5-vU.y*.5));a=mix(vF,t.rgb,t.a);g=uTx.z;}
if(uTx.y>.5&&vL.z<-.9){vec4 t=texture(uTb,vec2(.5-vU.x*.5,.5-vU.y*.5));a=mix(vB,t.rgb,t.a);g=uTx.w;}
vec3 c=shade(a*(1.-min(g,1.)*.86),N,vP,me,ro,0.)+a*g;c=mix(c,uFogC,smoothstep(uFog.z,uFog.w,length(vP.xy-uFog.xy)));o=vec4(uLin>.5?c:tone(c),1.);}`;
const DV=VS.replace(/out vec3 vP.*?vU;/s,'').replace(/vP=(.*?);vN=.*?gl_Position=uVP\*vec4\(vP,1\.\);/s,'gl_Position=uVP*vec4($1,1.);'),DF=`#version 300 es
precision mediump float;void main(){}`;
const QV=`#version 300 es
layout(location=0)in vec2 aP;out vec2 u;void main(){u=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}`;
const ADD=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform float uK;void main(){o=texture(uT,u)*uK;}`;
const srgb=v=>{v=v>.72?.72+.28*(1-Math.exp(-(v-.72)/.28)):v;return v<.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055};
const BRT=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;void main(){vec3 c=min(texture(uT,u).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.86,1.9,l),1.);}`;
const FIN=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT,uB;uniform vec2 uRes;uniform float uSeed;vec3 bl(float l){vec2 e=exp2(l)*2./uRes*.7;return(textureLod(uB,u+e,l).rgb+textureLod(uB,u-e,l).rgb+textureLod(uB,u+vec2(e.x,-e.y),l).rgb+textureLod(uB,u+vec2(-e.x,e.y),l).rgb)*.25;}
vec3 tone(vec3 x){vec3 y=mix(x,.72+.28*(1.-exp(-(x-.72)/.28)),step(.72,x));return mix(y*12.92,1.055*pow(max(y,1e-5),vec3(1./2.4))-.055,step(.0031308,y));}
float h(vec2 p){p=fract(p*vec2(.1031,.1030)+uSeed);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec3 c=texture(uT,u).rgb+(bl(2.)*.30+bl(3.)*.26+bl(4.)*.22+bl(5.)*.2+bl(6.)*.14)*.62;c=tone(c);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.06);vec2 q=(u-.5)*vec2(uRes.x/uRes.y,1.);c*=1.-.11*smoothstep(.45,1.25,length(q));c+=(h(gl_FragCoord.xy)-.5)*.012;o=vec4(c,1.);}`;
// words in the film: a quad that turns about its own line
const TV=`#version 300 es
layout(location=0)in vec2 aP;uniform vec4 uBox;uniform vec2 uRes;uniform vec3 uRot;out vec2 u;void main(){u=vec2(aP.x*.5+.5,.5-aP.y*.5);vec2 h=uBox.zw*.5;vec3 p=vec3(aP*h,0.);float c=cos(uRot.x),s=sin(uRot.x);p=vec3(p.x,(p.y+h.y*uRot.z)*c-h.y*uRot.z,(p.y+h.y*uRot.z)*s);float w=1.-p.z/(uRes.y*.9);vec2 q=(uBox.xy+p.xy/w);gl_Position=vec4(q/uRes*2.-1.,0.,1.);}`;
const TF=`#version 300 es
precision highp float;in vec2 u;out vec4 o;uniform sampler2D uT;uniform vec4 uC;void main(){float a=texture(uT,u).a*uC.a;o=vec4(uC.rgb*a,a);}`;

class World{
  constructor(cv,{film=false,shadow=2048}={}){
    const gl=this.gl=cv.getContext('webgl2',{antialias:!film,alpha:false,preserveDrawingBuffer:film,powerPreference:'high-performance'});if(!gl)throw Error('webgl2');
    this.cv=cv;this.film=film;gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');this.an=gl.getExtension('EXT_texture_filter_anisotropic');
    const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name;u[n]=gl.getUniformLocation(p,n)}return{p,u}};
    this.main=prog(VS,RTL?FS:FS.replace('vec3(-.55,.5,.62)','vec3(.55,.5,.62)').replace('vec3(.85,.1,.45)','vec3(-.85,.1,.45)'));this.dep=prog(DV,DF);if(film){this.add=prog(QV,ADD);this.fin=prog(QV,FIN);this.txt=prog(TV,TF);this.brt=prog(QV,BRT)}
    this.q=gl.createVertexArray();gl.bindVertexArray(this.q);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    this.sz=shadow;this.sh=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,shadow,shadow);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return{t,f}});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);this.white=this.texture(null);this.sets=[];this.meshes={};this.w=this.h=0
  }
  mesh(k,...a){return this.meshes[k]??=(()=>{const gl=this.gl,m=slab(...a),v=gl.createVertexArray();gl.bindVertexArray(v);[m.P,m.N].forEach((d,i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.I,gl.STATIC_DRAW);return{v,n:m.I.length,hw:m.hw,hh:m.hh,m,e}})()}
  set(n,...a){const gl=this.gl,m=slab(...a),v=gl.createVertexArray(),D=new Float32Array(n*20);gl.bindVertexArray(v);[m.P,m.N].forEach((d,i)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)});const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.I,gl.STATIC_DRAW);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,D.byteLength,gl.DYNAMIC_DRAW);let o=0;[3,4,3,3,3,4].forEach((s,i)=>{gl.enableVertexAttribArray(2+i);gl.vertexAttribPointer(2+i,s,gl.FLOAT,false,80,o);gl.vertexAttribDivisor(2+i,1);o+=s*4});const S={v,n:m.I.length,b,D,c:n,hw:.5,hh:.5};return S}
  texture(src,{mip=true}={}){const gl=this.gl,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);if(!src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));else gl.texImage2D(gl.TEXTURE_2D,0,mip?gl.SRGB8_ALPHA8:gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,src);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(src&&mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(this.an)gl.texParameterf(gl.TEXTURE_2D,this.an.TEXTURE_MAX_ANISOTROPY_EXT,8)}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t}
  size(w,h){if(w===this.w&&h===this.h)return;this.w=this.cv.width=w;this.h=this.cv.height=h;if(!this.film)return;const gl=this.gl;const mk=(d)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,d?gl.RGBA16F:gl.RGBA32F,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(d){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r)}return{t,f}};gl.getExtension('EXT_float_blend');this.tmp=mk(1);this.acc=mk(0);{const t=gl.createTexture(),W=w>>1,H=h>>1;gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,8,gl.RGBA16F,W,H);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);this.blm={t,f,W,H}}gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  geometry(P,layers){for(const l of layers)this.layer(P,l)}
  layer(P,{sets,panels,g}){const gl=this.gl,u=P.u;gl.uniform4f(u.uGp,...g.p,g.s);gl.uniform4f(u.uGq,...g.q);for(const s of sets){if(!s.c)continue;gl.bindVertexArray(s.v);u.uHalf&&gl.uniform2f(u.uHalf,.5,.5);u.uTx&&gl.uniform4f(u.uTx,0,0,0,0);if(s.tex&&u.uT)s.tex.forEach((t,i)=>{if(t){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t)}});gl.drawElementsInstanced(gl.TRIANGLES,s.n,gl.UNSIGNED_SHORT,0,s.c)}
    for(const p of panels){const m=p.mesh,s=p.scale??1;if(s<=.002||p.pos[2]<-9)continue;gl.bindVertexArray(m.v);gl.vertexAttrib3f(2,...p.pos);gl.vertexAttrib4f(3,...p.quat);Array.isArray(s)?gl.vertexAttrib3f(4,...s):gl.vertexAttrib3f(4,s,s,s);gl.vertexAttrib3f(5,...(p.col??[.9,.9,.9]));gl.vertexAttrib3f(6,...(p.colB??p.col??[.9,.9,.9]));gl.vertexAttrib4f(7,p.metal??0,p.rough??.4,p.glow??0,0);
      if(u.uTx){gl.uniform2f(u.uHalf,m.hw,m.hh);gl.uniform4f(u.uTx,p.tex?1:0,p.texB?1:0,p.lit??0,p.litB??0);if(p.tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,p.tex)}if(p.texB){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,p.texB)}}
      gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}}
  // f: {cam:{eye,tar,fov,shift,focus,lens}, ground, panels, sun, sky}
  pass(f,j,target){const gl=this.gl,c=f.cam,R=c.dist*(f.reach??.72),K=c.dist/90;for(const l of f.layers)for(const s of l.sets)if(s.dirty){s.dirty=false;gl.bindBuffer(gl.ARRAY_BUFFER,s.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,s.D,0,s.c*20)}
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(this.dep.p);const d0=nrm([f.sun[0]+j.s[0],f.sun[1]+j.s[1],f.sun[2]]),d1=nrm(j.k),Ls=[d0,d1].map(d=>mm(orth(R,-1.6*R,1.6*R),look([c.tar[0]+d[0],c.tar[1]+d[1],d[2]],[c.tar[0],c.tar[1],0],[0,1,.001])));
    gl.viewport(0,0,this.sz,this.sz);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);Ls.forEach((L,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,this.sh[i].f);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(this.dep.u.uVP,false,L);this.geometry(this.dep,f.layers)});gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,this.w,this.h);gl.clearColor(...(target?f.fog:f.fog.map(srgb)),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const as=this.w/this.h,n=c.dist*.012,F=c.dist*7,fz=c.focus??Math.hypot(...sub(c.eye,c.tar)),z=nrm(sub(c.eye,c.tar)),x=nrm(cross(c.up??[0,1,0],z)),y=cross(z,x),l=j.l.map(v=>v*(c.lens??0)),e=c.eye.map((v,i)=>v+x[i]*l[0]+y[i]*l[1]),V=look(e,e.map((v,i)=>v-z[i]),c.up??[0,1,0]),t=Math.tan(c.fov/2)*n,sx=-(c.shift?.[0]??0)*2*t*as-l[0]*n/fz+j.a[0]*2*t*as/this.w,sy=-(c.shift?.[1]??0)*2*t-l[1]*n/fz+j.a[1]*2*t/this.h,VP=mm(frus(-t*as+sx,t*as+sx,-t+sy,t+sy,n,F),V),u=this.main.u;this.VP=VP;
    gl.useProgram(this.main.p);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uL0,false,Ls[0]);gl.uniformMatrix4fv(u.uL1,false,Ls[1]);gl.uniform3f(u.uD0,...d0);gl.uniform3f(u.uD1,...d1);gl.uniform3f(u.uEye,...e);gl.uniform3f(u.uGround,...f.ground);gl.uniform3f(u.uSunC,...(f.sunC??[1.02,.98,.9]));gl.uniform3f(u.uSkyC,...(f.skyC??[.5,.54,.58]));gl.uniform1f(u.uR0,j.r0);gl.uniform1f(u.uR1,j.r1);gl.uniform1f(u.uLin,target?1:0);gl.uniform1f(u.uK,K);gl.uniform4f(u.uFog,c.tar[0],c.tar[1],c.dist*(f.fr?.[0]??.62),c.dist*(f.fr?.[1]??1.05));gl.uniform3f(u.uFogC,...f.fog);gl.uniform1i(u.uT,0);gl.uniform1i(u.uTb,1);gl.uniform1i(u.uS0,2);gl.uniform1i(u.uS1,3);[0,1].forEach(i=>{gl.activeTexture(gl.TEXTURE2+i);gl.bindTexture(gl.TEXTURE_2D,this.sh[i].t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.white)});this.geometry(this.main,f.layers);gl.bindVertexArray(null)}
  live(f){this.pass(f,{s:[0,0],k:[.12,.1,1],l:[0,0],a:[0,0],r0:.0022,r1:.017},null)}
  // the film: n samples across the shutter, the lens, the lamp and the sky
  frame(at,n,seed,words){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,this.acc.f);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const g=.61803398875;
    for(let i=0;i<n;i++){const f=at((i+.5)/n),a=i*2.39996323,r=Math.sqrt((i+.5)/n),o=(i*7+3)%n,ao=o*2.39996323+1,ro=Math.sqrt((o+.5)/n),k=(i*5+1)%n,ak=k*2.39996323+2,rk=Math.sqrt((k+.5)/n)*.93,hx=((i+.5)*g)%1-.5,hy=((i+.5)*.7548776662)%1-.5;
      this.pass(f,{s:[Math.cos(a)*r*.085,Math.sin(a)*r*.085],k:[Math.cos(ak)*rk,Math.sin(ak)*rk,Math.sqrt(1-rk*rk)],l:[Math.cos(ao)*ro,Math.sin(ao)*ro],a:[hx,hy],r0:.0009,r1:.004},this.tmp.f);if(words)this.words(f.words??[]);
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.acc.f);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(this.add.p);gl.uniform1f(this.add.u.uK,1/n);gl.uniform1i(this.add.u.uT,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.tmp.t);gl.bindVertexArray(this.q);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
    gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.acc.t);gl.bindVertexArray(this.q);gl.bindFramebuffer(gl.FRAMEBUFFER,this.blm.f);gl.viewport(0,0,this.blm.W,this.blm.H);gl.useProgram(this.brt.p);gl.uniform1i(this.brt.u.uT,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindTexture(gl.TEXTURE_2D,this.blm.t);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.w,this.h);gl.useProgram(this.fin.p);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.blm.t);gl.uniform1i(this.fin.u.uB,1);gl.uniform1i(this.fin.u.uT,0);gl.uniform2f(this.fin.u.uRes,this.w,this.h);gl.uniform1f(this.fin.u.uSeed,seed%97*.0137);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.acc.t);gl.bindVertexArray(this.q);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  words(L){const gl=this.gl,u=this.txt.u;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(this.txt.p);gl.uniform1i(u.uT,0);gl.uniform2f(u.uRes,this.w,this.h);gl.bindVertexArray(this.q);gl.activeTexture(gl.TEXTURE0);for(const w of L){if(w.a<=0)continue;gl.bindTexture(gl.TEXTURE_2D,w.t);gl.uniform4f(u.uBox,w.x,this.h-w.y,w.w,w.h);gl.uniform3f(u.uRot,w.r??0,0,w.piv??0);gl.uniform4f(u.uC,...w.c,w.a);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
}
