
// ---- the code itself, worked out module by module (byte mode, level M) ----
const ECC=[0,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24],BLK=[0,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10];
const EXP=[],LOG=[];for(let i=0,x=1;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=285}const mul=(a,b)=>a&&b?EXP[(LOG[a]+LOG[b])%255]:0;
const raw=v=>{let r=(16*v+128)*v+64;if(v>1){const n=Math.floor(v/7)+2;r-=(25*n-10)*n-55;if(v>6)r-=36}return r};
function rs(data,n){let g=[1];for(let i=0;i<n;i++){const h=new Array(g.length+1).fill(0);g.forEach((c,j)=>{h[j]^=c;h[j+1]^=mul(c,EXP[i])});g=h}const r=[...data,...new Array(n).fill(0)];for(let i=0;i<data.length;i++){const f=r[i];if(f)g.forEach((c,j)=>r[i+j]^=mul(c,f))}return r.slice(data.length)}
function qr(text){const d=[...new TextEncoder().encode(text)];let v=1,cap;for(;;v++){cap=(raw(v)>>3)-ECC[v]*BLK[v];if(4+(v<10?8:16)+8*d.length<=8*cap)break}
const bits=[];const put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};put(4,4);put(d.length,v<10?8:16);d.forEach(b=>put(b,8));put(0,Math.min(4,cap*8-bits.length));while(bits.length%8)bits.push(0);const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=236;cw.length<cap;p^=253)cw.push(p);
const total=raw(v)>>3,nb=BLK[v],short=nb-total%nb,len=Math.floor(total/nb),ds=[],es=[];for(let i=0,k=0;i<nb;i++){const n=len-ECC[v]+(i<short?0:1),b=cw.slice(k,k+n);k+=n;ds.push(b);es.push(rs(b,ECC[v]))}
const all=[];for(let i=0;i<=len;i++)ds.forEach(b=>i<b.length&&all.push(b[i]));for(let i=0;i<ECC[v];i++)es.forEach(b=>all.push(b[i]));
const N=17+4*v,m=Array.from({length:N},()=>new Array(N).fill(0)),f=Array.from({length:N},()=>new Array(N).fill(false));const set=(x,y,b)=>{if(x>=0&&y>=0&&x<N&&y<N){m[y][x]=b?1:0;f[y][x]=true}};
for(let i=0;i<N;i++){set(6,i,i%2===0);set(i,6,i%2===0)}for(const[cx,cy]of[[3,3],[N-4,3],[3,N-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const r=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,r!==2&&r!==4)}
if(v>1){const n=Math.floor(v/7)+2,st=Math.floor((v*8+n*3+5)/(n*4-4))*2,pos=[6];for(let i=n-2;i>=0;i--)pos.push(0);for(let i=n-1,p=N-7;i>=1;i--,p-=st)pos[i]=p;pos.forEach((a,i)=>pos.forEach((b,j)=>{if((i||j)&&!(i===0&&j===0)&&!(i===0&&j===n-1)&&!(i===n-1&&j===0))for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(a+x,b+y,Math.max(Math.abs(x),Math.abs(y))!==1)}))}
const fmt=k=>{let r=k;for(let i=0;i<10;i++)r=(r<<1)^((r>>9)*1335);const b=((k<<10)|r)^21522,g=i=>b>>i&1;for(let i=0;i<=5;i++)set(8,i,g(i));set(8,7,g(6));set(8,8,g(7));set(7,8,g(8));for(let i=9;i<15;i++)set(14-i,8,g(i));for(let i=0;i<8;i++)set(N-1-i,8,g(i));for(let i=8;i<15;i++)set(8,N-15+i,g(i));set(8,N-8,1)};fmt(0);
if(v>=7){let r=v;for(let i=0;i<12;i++)r=(r<<1)^((r>>11)*7973);const b=v<<12|r;for(let i=0;i<18;i++){const a=N-11+i%3,c=Math.floor(i/3);set(a,c,b>>i&1);set(c,a,b>>i&1)}}
let i=0;for(let R=N-1;R>=1;R-=2){if(R===6)R=5;for(let q=0;q<N;q++)for(let j=0;j<2;j++){const x=R-j,y=((R+1)&2)===0?N-1-q:q;if(!f[y][x]&&i<all.length*8){m[y][x]=all[i>>3]>>(7-(i&7))&1;i++}}}
const M=[(x,y)=>(x+y)%2,(x,y)=>y%2,(x)=>x%3,(x,y)=>(x+y)%3,(x,y)=>(Math.floor(x/3)+Math.floor(y/2))%2,(x,y)=>x*y%2+x*y%3,(x,y)=>(x*y%2+x*y%3)%2,(x,y)=>((x+y)%2+x*y%3)%2];
const flip=k=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!f[y][x]&&M[k](x,y)===0)m[y][x]^=1};
const cost=()=>{let s=0,dark=0;const line=a=>{let run=1;for(let i=1;i<=N;i++){if(i<N&&a[i]===a[i-1])run++;else{if(run>=5)s+=run-2;run=1}}const t=a.join('');for(const p of['10111010000','00001011101'])for(let i=t.indexOf(p);i>=0;i=t.indexOf(p,i+1))s+=40};for(let y=0;y<N;y++){line(m[y]);line(m.map(r=>r[y]));for(let x=0;x<N;x++){dark+=m[y][x];if(x&&y&&m[y][x]===m[y-1][x]&&m[y][x]===m[y][x-1]&&m[y][x]===m[y-1][x-1])s+=3}}return s+Math.floor(Math.abs(dark*20/N/N-10))*10};
let best=0,low=1e9;for(let k=0;k<8;k++){fmt(k);flip(k);const c=cost();if(c<low){low=c;best=k}flip(k)}fmt(best);flip(best);return m}
