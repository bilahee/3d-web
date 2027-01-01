// BUKET DAISY — versi partikel 3D, mengikuti kode Python asli.
const canvas=document.getElementById("buket");
const ctx=canvas.getContext("2d");
const W=720,H=960,TAU=2*Math.PI,N=230;
let seed=7;
const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const U=(a,b)=>a+(b-a)*random();
const halus=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const mul=(a,k)=>a.map(x=>x*k);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>mul(a,1/Math.max(.00001,Math.hypot(...a)));
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const rgb=(r,g,b)=>[r,g,b];
const colors=[[206,92,132],[224,122,158],[236,158,186],[186,72,114]];
const points=(p,c,out)=>out.push(p[0],p[1],p[2],c[0],c[1],c[2]);
function normalRandom(){
  return Math.sqrt(-2*Math.log(Math.max(random(),1e-8)))*Math.cos(TAU*random());
}

// 1. Kepala bunga sama seperti versi awal: tiga lapisan partikel.
const pusat=[],normal=[],kepala=[];
for(let i=0;i<N;i++){
  const v=unit([normalRandom(),normalRandom(),normalRandom()]);
  const r=Math.pow(random(),.3);
  const p=[v[0]*r*135,v[1]*r*99+120,v[2]*r*110];
  const n=unit(add(v,[0,.25,.6]));
  pusat.push(p);normal.push(n);
  const a=unit(cross(n,[0,1,0])),b=cross(n,a);
  const rad=U(18,24),warna=colors[i%4],arr=[];
  [[1,0],[.72,5],[.45,9]].forEach(([skala,tinggi],lapis)=>{
    for(let k=0;k<280;k++){
      const t=U(0,TAU),r=Math.sqrt(random());
      const bentuk=.62+.38*Math.pow(Math.abs(Math.cos(2.5*t+i+lapis*.7)),.5);
      const R=rad*skala*r*bentuk;
      let p=add(mul(a,R*Math.cos(t)),mul(b,R*Math.sin(t)));
      p=add(p,mul(n,tinggi+r*r*6));
      let c=mul(warna,.5+.55*r+.06*lapis);
      if(r>.9)c=mix(warna,[255,225,232],.6);
      if(lapis===2&&r<.3)c=[232,192,110];
      points(p,c,arr);
    }
  });
  kepala.push(new Float32Array(arr));
}

// 2. Batang tetap ramping, setiap bunga punya sambungan nyata.
let staticPts=[];
const stems=[];
for(let i=0;i<N;i++){
  const end=add(pusat[i],mul(normal[i],-3));
  const bind=[U(-9,9),-55,U(-9,9)];
  const root=[U(-43,43),U(-205,-180),U(-35,35)];
  const control=add(bind,[0,85,0]);
  const lower=i<120;
  const color=mul([88,118,62],U(.72,1.12));
  stems.push({root,bind,control,end,color});
  for(let k=0;k<94;k++){
    const t=k/93;
    if(lower)points(mix(root,bind,t),color,staticPts);
    const p=add(add(mul(bind,(1-t)*(1-t)),mul(control,2*t*(1-t))),mul(end,t*t));
    points(p,color,staticPts);
  }
}

// 3. Daun diperkecil dan pangkalnya diambil dari batang asli.
function upperStem(s,t){
  return add(add(mul(s.bind,(1-t)*(1-t)),mul(s.control,2*t*(1-t))),mul(s.end,t*t));
}
function leaf(A,B,width,color,count=2200){
  const d=B.map((x,i)=>x-A[i]);
  const side=unit(cross(d,[0,0,1]));
  for(let j=0;j<count;j++){
    const t=random();
    let w=U(-1,1);
    if(j<100)w=U(-.035,.035);
    else if(j<170)w=w<0?-1:1;
    const p=add(add(A,mul(d,t)),mul(side,w*width*Math.sin(Math.PI*Math.pow(t,.8))));
    p[2]+=6*Math.sin(Math.PI*t)+2*Math.abs(w)*Math.sin(Math.PI*t);
    let c=mul(color,.75+.3*t+.08*w);
    if(j<100)c=[150,164,120];
    else if(j<170)c=mul(color,1.13);
    points(p,c,staticPts);
  }
}
const greens=[[92,120,80],[108,132,92],[76,104,72]];
for(let i=0;i<10;i++){
  const s=stems[(i*19+3)%120];
  const A=i<4?mix(s.root,s.bind,.37+.13*i):upperStem(s,.14+(i-4)*.085);
  const sign=i%2===0?-1:1;
  const B=add(A,[sign*U(32,58),U(19,32),U(15,25)]);
  const start=mix(A,B,.1);
  for(let j=0;j<45;j++)points(mix(A,start,j/44),[105,132,78],staticPts);
  leaf(start,B,U(8,11),greens[i%3]);
}
staticPts=new Float32Array(staticPts);

// 4. Sayap partikel: bentuk lebih organik, warna lembut, urat,
 // dan tepi yang lebih gelap. Bentuk depan-belakang tetap terpisah.
const wing=[];
const shapes=[
 [[0,.05],[.24,.56],[.68,.96],[1.2,1.12],[1.42,.74],[1.23,.35],[.7,.08]],
 [[0,-.05],[.44,.02],[.91,-.13],[1.02,-.4],[.77,-.78],[.43,-.76],[.14,-.37]]
];
for(const s of shapes){
  const e=[];
  for(let i=0;i<s.length;i++){
    const a=s[(i+s.length-1)%s.length],b=s[i],c=s[(i+1)%s.length],d=s[(i+2)%s.length];
    for(let k=0;k<33;k++){
      const t=k/33;
      e.push(a.map((v,j)=>.5*(2*b[j]+(c[j]-v)*t+
      (2*v-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-v-3*c[j]+d[j])*t*t*t)));
    }
  }
  for(let i=0;i<3600;i++){
    const r=Math.sqrt(random()),v=e[Math.floor(random()*e.length)];
    const p=mul(v,r);
    const c=mix([171,92,113],[243,189,194],U(.22,.75));
    const color=mix(c,[75,44,55],halus((r-.84)/.16)*.8);
    wing.push(p[0],p[1],color[0],color[1],color[2]);
  }
  for(let j=10;j<e.length;j+=24){
    for(let k=0;k<55;k++){
      const p=mul(e[j],k/54);
      wing.push(p[0],p[1],140,80,96);
    }
  }
  for(const v of e)wing.push(v[0],v[1],193,130,145);
}
const wings=new Float32Array(wing);

// 5. Kamera dan raster partikel 3D: memakai kedalaman asli.
const buffer=ctx.createImageData(W,H);
const data=buffer.data;
const depth=new Float32Array(W*H);
let ca=1,sa=0,pc=1,ps=0;
let viewYaw=0,viewPitch=0;
function pixel(x,y,z,r,g,b){
  if(x<0||x>=W||y<0||y>=H)return;
  const i=y*W+x;
  if(z<depth[i])return;
  depth[i]=z;
  const j=i*4;
  data[j]=r;data[j+1]=g;data[j+2]=b;data[j+3]=255;
}
function titik(x,y,z,r,g,b,besar=true){
  const xx=x*ca+z*sa,z0=-x*sa+z*ca;
  const yy=y*pc-z0*ps,zz=y*ps+z0*pc;
  const f=900/(900-zz)*1.45;
  const X=Math.floor(W/2+xx*f),Y=Math.floor(H/2-yy*f);
  const shade=.8+.2*Math.max(0,Math.min(1,(zz+150)/300));
  r*=shade;g*=shade;b*=shade;
  pixel(X,Y,zz,r,g,b);
  if(besar){
    pixel(X+1,Y,zz,r,g,b);pixel(X,Y+1,zz,r,g,b);
    pixel(X+1,Y+1,zz,r*.78,g*.78,b*.78);
  }
}
function kupu(pos,size,flap,arah,fade=1,miring=0,sampling=1){
  const cf=Math.cos(flap),sf=Math.sin(flap),c=Math.cos(arah),s=Math.sin(arah);
  const cm=Math.cos(miring),sm=Math.sin(miring);
  for(const side of [-1,1]){
    for(let k=0;k<wings.length;k+=5*sampling){
      let x=side*wings[k]*cf*size,y=wings[k+1]*size,z=wings[k]*sf*size;
      const X=x*c+z*s,Z=-x*s+z*c;
      titik(pos[0]+X*cm-y*sm,pos[1]+X*sm+y*cm,pos[2]+Z,
        wings[k+2]*fade,wings[k+3]*fade,wings[k+4]*fade,false);
    }
    // Badan kecil dan antena, tidak menyerupai ikon.
    for(let k=0;k<70;k++){
      const u=k/69;
      titik(pos[0]+side*.035*size,pos[1]+(.34-.81*u)*size,pos[2]+.09*size,
        155*fade,105*fade,109*fade);
      titik(pos[0]+side*.24*u*u*size,pos[1]+(.32+.51*u)*size,pos[2],
        220*fade,163*fade,160*fade,false);
    }
  }
}
const hinggap=[[-125,175,70],[115,195,40],[158,105,60],[-158,55,60],[150,35,85]];
const dust=Array.from({length:260},()=>[U(-360,360),U(-460,460),U(-250,250)]);
const awal=Array.from({length:25},()=>[U(-300,300),U(-380,-140),U(-220,220)]);
const tujuan=pusat.slice(0,25).map((p,i)=>add(p,mul(normal[i],20)));
// Tambahan: pita satin pink kecil, menempel pada ikatan batang.
function pita(t){
  const grow=halus((t-3.0)/1.4);
  if(grow<=0)return;
  const Y=-55,Z=34;
  const rose=[168,69,104],light=[255,194,210];
  const sway=Math.sin(t*2.0)*1.2;
  for(const side of [-1,1]){
    // Dua lingkar pita melengkung di ruang 3D.
    for(let i=0;i<=66;i++){
      const u=i/66,arc=Math.sin(Math.PI*u);
      const x=side*30*arc;
      const y=Y+7*arc+9*Math.sin(TAU*u);
      const z=Z+7*arc+4*Math.cos(TAU*u);
      const width=6.2*Math.pow(Math.max(.03,arc),.45);
      for(let j=0;j<=20;j++){
        const v=2*j/20-1;
        const shine=Math.max(.12,Math.min(.95,.46+.39*Math.cos((v+.22)*Math.PI)+.10*Math.sin(TAU*u)));
        const color=mix(rose,light,shine);
        titik(x*grow,Y+(y-Y+v*width)*grow,
          Z+(z-Z+v*3.4*Math.sin(TAU*u))*grow,
          color[0],color[1],color[2]);
      }
    }
    // Dua ujung pita kecil, sedikit melayang alami.
    for(let i=0;i<=55;i++){
      const u=i/55;
      for(let j=0;j<=18;j++){
        const v=2*j/18-1;
        if(u>.82 && Math.abs(v)<.15+1.2*(u-.82))continue;
        const x=side*(5+15*u)+side*(v*5)+sway*u*u;
        const y=Y-3-29*u;
        const z=Z+1+4*Math.sin(Math.PI*u)+Math.sin(t*2+u*4)*u*1.6+v*2;
        const c=mix(rose,light,.35+.48*Math.cos(v*Math.PI/2));
        titik(x*grow,Y+(y-Y)*grow,z,c[0],c[1],c[2]);
      }
    }
  }
  // Simpul tengah bulat, menutupi pangkal kedua sisi.
  for(let i=0;i<=24;i++){
    const a=Math.PI*i/24;
    for(let j=0;j<50;j++){
      const b=TAU*j/50;
      const c=mix(rose,light,.42+.42*Math.max(0,Math.cos(b)));
      titik(7.3*Math.sin(a)*Math.cos(b)*grow,
        Y+7.7*Math.cos(a)*grow,
        Z+6+5.4*Math.sin(a)*Math.sin(b)*grow,c[0],c[1],c[2]);
    }
  }
}

let glitter=[],last=-1;
function sparkle(pos,t,i,n){
  // Jejak berkilau di belakang kupu-kupu, seperti animasi awal.
  if(Math.floor(t*24)!==last){
    for(let j=0;j<n;j++){
      const a=(i+1)*12.9898+j*78.233+t*141.4;
      const rx=Math.sin(a)*18,ry=Math.cos(a*1.7)*17,rz=Math.sin(a*.7)*14;
      glitter.push({p:add(pos,[rx,ry,rz]),birth:t});
    }
  }
}
function frame(t){
  const yaw=.28*Math.sin(t*.55)+viewYaw;
  ca=Math.cos(yaw);sa=Math.sin(yaw);
  pc=Math.cos(viewPitch);ps=Math.sin(viewPitch);
  data.fill(0);depth.fill(-Infinity);
  for(let i=3;i<data.length;i+=4)data[i]=255;
  // Serbuk putih kecil seperti bintang, berkelip lembut.
  for(let i=0;i<dust.length;i++){
    const p=dust[i];
    const c=223+32*(.5+.5*Math.sin(t*1.5+i*2.39996));
    titik(...p,c,c,c,i%4===0);
    if(i%19===0){
      titik(p[0]-1.3,p[1],p[2],c*.8,c*.8,c*.8,false);
      titik(p[0]+1.3,p[1],p[2],c*.8,c*.8,c*.8,false);
      titik(p[0],p[1]+1.3,p[2],c*.8,c*.8,c*.8,false);
      titik(p[0],p[1]-1.3,p[2],c*.8,c*.8,c*.8,false);
    }
  }
  const grow=-205+440*halus(t/3);
  for(let i=0;i<staticPts.length;i+=6){
    if(staticPts[i+1]>=grow)continue;
    titik(staticPts[i],staticPts[i+1],staticPts[i+2],staticPts[i+3],staticPts[i+4],staticPts[i+5]);
  }
  pita(t);
  for(let i=0;i<N;i++){
    const a=kepala[i],p=pusat[i];
    const m=halus((t-2.2-(p[1]-20)/90-(i%7)*.12)/1.2);
    if(m<=0)continue;
    for(let j=0;j<a.length;j+=6){
      titik(p[0]+a[j]*m,p[1]+a[j+1]*m,p[2]+a[j+2]*m,a[j+3],a[j+4],a[j+5]);
    }
  }
  for(let i=0;i<awal.length;i++){
    const q=halus((t-i*.04)/3.5);
    if(t>=4.5+i*.03)continue;
    const p=mix(awal[i],tujuan[i],q);
    p[0]+=Math.sin(t*3+i)*45*(1-q);
    p[1]+=Math.cos(t*2+i)*45*(1-q);
    p[2]+=Math.sin(t+i)*45*(1-q);
    const fade=1-halus((t-4-i*.03)/.5);
    kupu(p,10,.25+.9*Math.abs(Math.sin(t*9+i)),Math.sin(i+t)*.8,fade,0,5);
    sparkle(p,t,i,1);
  }
  for(let i=0;i<hinggap.length;i++){
    const h=hinggap[i],q=halus((t-4-i*.35)/3);
    if(q<=0)continue;
    const mulai=add(mul(h,2.8),[0,150,200]);
    const p=mix(mulai,h,q);
    const flap=.75+.35*Math.sin(t*(9-7*q)+i)*(1-.6*q);
    kupu(p,[24,25,20,18,17][i],flap,h[0]<0?-.35:.35,1,h[0]<0?.3:-.3);
    sparkle(p,t,i+31,3);
  }
  glitter=glitter.filter(g=>t-g.birth<1.55);
  for(const g of glitter){
    const age=t-g.birth,k=1-age/1.55;
    titik(g.p[0],g.p[1]-age*21,g.p[2],225*k,180*k,140*k,false);
  }
  last=Math.floor(t*24);
  ctx.putImageData(buffer,0,0);
}
let start=performance.now(),raf=0,dragFrame=0;
let currentT=0,playing=true,viewDirty=false;
let activePointer=null,downX=0,downY=0,lastX=0,lastY=0,moved=false;

canvas.style.touchAction="none";
canvas.style.cursor="grab";
canvas.title="Ketuk untuk ulang • Geser untuk melihat sisi 3D";

function loop(now){
  currentT=Math.min(12,(now-start)/1000);
  if(Math.floor(currentT*24)!==last||viewDirty){
    frame(currentT);viewDirty=false;
  }
  if(currentT<12)raf=requestAnimationFrame(loop);
  else playing=false;
}
function replay(){
  cancelAnimationFrame(raf);
  if(dragFrame)cancelAnimationFrame(dragFrame);
  dragFrame=0;glitter=[];last=-1;
  start=performance.now();currentT=0;
  playing=true;viewDirty=true;
  raf=requestAnimationFrame(loop);
}
function redrawView(){
  viewDirty=true;
  if(!playing&&!dragFrame){
    dragFrame=requestAnimationFrame(()=>{
      dragFrame=0;
      if(viewDirty){frame(currentT);viewDirty=false}
    });
  }
}
canvas.addEventListener("pointerdown",e=>{
  if(activePointer!==null)return;
  activePointer=e.pointerId;
  downX=lastX=e.clientX;downY=lastY=e.clientY;
  moved=false;canvas.setPointerCapture(e.pointerId);
  canvas.style.cursor="grabbing";
});
canvas.addEventListener("pointermove",e=>{
  if(activePointer!==e.pointerId)return;
  if(!moved&&Math.hypot(e.clientX-downX,e.clientY-downY)<7)return;
  moved=true;
  viewYaw+=(e.clientX-lastX)*.009;
  viewPitch=Math.max(-1.35,Math.min(1.35,viewPitch+(e.clientY-lastY)*.009));
  lastX=e.clientX;lastY=e.clientY;redrawView();
});
canvas.addEventListener("pointerup",e=>{
  if(activePointer!==e.pointerId)return;
  const tap=!moved;activePointer=null;canvas.style.cursor="grab";
  if(tap)replay();
});
canvas.addEventListener("pointercancel",()=>{
  activePointer=null;canvas.style.cursor="grab";
});
document.getElementById("ulang").onclick=replay;
raf=requestAnimationFrame(loop);