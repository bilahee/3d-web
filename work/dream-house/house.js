'use strict';
const $=id=>document.getElementById(id), rooms={
'1':[
{id:'living',name:'Ruang keluarga',icon:'01',pos:[-3.1,0,3.6],size:[5,4],desc:'Sofa biru kehijauan, meja kopi marmer, bunga segar, televisi dan cahaya hangat. Penghuni duduk santai menonton TV.'},
{id:'dining',name:'Ruang makan',icon:'02',pos:[-2.9,0,-.7],size:[5,3.4],desc:'Meja makan enam kursi, piring, gelas, bunga daisy dan pencahayaan lembut.'},
{id:'kitchen',name:'Dapur',icon:'03',pos:[-3.5,0,-4.5],size:[5,2.8],desc:'Kabinet kayu, meja batu, kulkas, kompor, wastafel, tanaman kecil. Penghuni sedang menyiapkan makanan.'},
{id:'stairs',name:'Tangga melengkung',icon:'04',pos:[.6,0,-4.7],size:[3.4,3],desc:'Tangga kayu dengan railing hitam melengkung. Lampu bulat dan pot tanaman di bawah tangga.'},
{id:'bed1',name:'Kamar tidur utama',icon:'05',pos:[3.9,0,-1.4],size:[4.1,3.8],desc:'Tempat tidur besar, seprai putih, selimut cokelat, lemari pakaian, lampu meja dan dua bantal.'},
{id:'bed2',name:'Kamar anak',icon:'06',pos:[3.9,0,3.4],size:[4.1,3.8],desc:'Tiga tempat tidur, satu anak laki-laki tidur dengan napas halus, selimut senada, meja kecil dan rak.'},
{id:'bath',name:'Kamar mandi',icon:'07',pos:[4.1,0,-4.7],size:[4.1,2.5],desc:'Shower kaca, kloset, wastafel, cermin, rak handuk dan lantai keramik.'}
],
'2':[
{id:'study',name:'Ruang kerja',icon:'01',pos:[-3.3,0,3.3],size:[5,3.5],desc:'Meja kerja kayu, laptop menyala, kursi dan cangkir tanpa tanaman. Penghuni mengetik di laptop.'},
{id:'lounge',name:'Ruang santai',icon:'02',pos:[-3.1,0,-.1],size:[5.5,3.5],desc:'Sofa, TV, meja kopi, dua cangkir kopi dan camilan. Penghuni menonton televisi.'},
{id:'suite',name:'Kamar tidur lantai 2',icon:'03',pos:[1.6,0,-3.3],size:[5.0,4.2],desc:'Tempat tidur dua orang, bantal berlapis, selimut abu-abu, meja samping, lemari, dan hiasan dinding.'},
{id:'bath2',name:'Kamar mandi atas',icon:'04',pos:[4.3,0,.5],size:[3.2,3.2],desc:'Area mandi dengan kaca dan keramik terang; wastafel, cermin, kloset dan handuk.'},
{id:'balcony',name:'Balkon',icon:'05',pos:[2.8,0,5.4],size:[5.9,1.8],desc:'Balkon menghadap taman depan dengan pintu kaca geser, railing hitam, dua kursi menghadap meja dan pot tanaman.'}
],
'outside':[
{id:'garage',name:'Garasi dua mobil',icon:'01',pos:[-9,0,2.8],size:[6,8],desc:'Dua mobil di carport, lantai batu abu-abu dan kanopi kaca dengan rangka hitam.'},
{id:'pool',name:'Kolam renang',icon:'02',pos:[9,0,.2],size:[5.3,10],desc:'Air jernih dengan dasar keramik terlihat, tangga kolam, ban renang, dua pengunjung berenang, akses melalui panel kaca, pot bunga pink dan putih, serta kursi berjemur.'},
{id:'laundry',name:'Area jemur',icon:'03',pos:[-9,0,-6.7],size:[5.8,4.5],desc:'Rak jemur dengan pakaian yang bergerak lembut, ember dan keranjang.'},
{id:'garden',name:'Taman dan kolam ikan',icon:'04',pos:[-.9,0,-9.1],size:[12,4],desc:'Pohon, rumput, semak, ikan koi yang berenang melingkar, meja makan luar ruang dan lampu taman.'},
{id:'front',name:'Teras depan',icon:'05',pos:[0,0,8.8],size:[12,3.5],desc:'Pintu kayu terbuka, tangga dengan lampu tersembunyi, tanaman pot dan dua taman bunga simetris.'}
]};
let currentFloor='1', selectedRoom=null, started=false, running=true, night=true, has3D=false;
const allRooms=[...rooms['1'],...rooms['2'],...rooms.outside], roomMap=Object.fromEntries(allRooms.map(r=>[r.id,r]));
let scene,camera,renderer,ground,f1,f2,facade,roof,poolCanopy,nightLights=[],glows=[],moving=[],waterTex=[],labelEls=[],picks=[],cutawayGroups=[];
let yaw=.07,pitch=.85,distance=41,target={x:0,y:0.4,z:.4},goal={yaw:.07,pitch:.85,distance:41,x:0,y:.4,z:.4};
let last=0,elapsed=0;
const toast=t=>{ $('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').classList.remove('show'),1800); };
function init(){
 if(!window.THREE)throw new Error('Three.js tidak tersedia');
 const T=THREE;
 scene=new T.Scene();scene.background=new T.Color('#17261f');scene.fog=new T.Fog('#17261f',52,110);
 camera=new T.PerspectiveCamera(39,1,.1,180);
 renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.domElement.setAttribute('tabindex','0');
 $('scene').appendChild(renderer.domElement);
 const hemi=new T.HemisphereLight(0xe3e9ee,0x78664d,.85);scene.add(hemi);
 const key=new T.DirectionalLight(0xffe6ca,1.5);key.position.set(-12,25,16);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-20;key.shadow.camera.right=20;key.shadow.camera.top=20;key.shadow.camera.bottom=-20;key.shadow.camera.far=70;key.shadow.normalBias=.035;key.shadow.bias=-.0003;scene.add(key);
 const fill=new T.DirectionalLight(0xc4d4ef,.7);fill.position.set(15,15,-15);scene.add(fill);
 window.changeMode=()=>{scene.background.set(night?'#17261f':'#c5d7dd');scene.fog.color.copy(scene.background);hemi.intensity=night?.43:1.4;key.intensity=night?1.12:2.15;fill.intensity=night?.38:.75;renderer.toneMappingExposure=night?1.01:1.0;nightLights.forEach(l=>l.intensity=night?l.userData.power:0);glows.forEach(g=>g.visible=night);};
 const rnd=(()=>{let s=483;return()=>{s=(1664525*s+1013904223)>>>0;return s/4294967296}})(), rf=(a,b)=>a+(b-a)*rnd();
 const tex=(type,repX=1,repY=1)=>{
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');let pixels=ctx.createImageData(256,256);
  const colors={wood:[153,105,66],floor:[218,207,188],stone:[113,117,115],grass:[60,96,49],water:[61,191,205],roof:[75,77,73],wall:[220,215,201]};
  let col=colors[type]||colors.wall;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){let i=(y*256+x)*4;let n=(rnd()-.5)*(type==='grass'?48:12);if(type==='wood')n+=12*Math.sin(x*.18+Math.sin(y*.046)*2.5)+5*Math.sin(x*.59+y*.025);if(type==='water')n+=19*Math.sin(x*.13+Math.sin(y*.09)*2)+12*Math.sin(y*.12+x*.085);pixels.data[i]=col[0]+n;pixels.data[i+1]=col[1]+n;pixels.data[i+2]=col[2]+n;pixels.data[i+3]=255}
  ctx.putImageData(pixels,0,0);if(type==='floor'||type==='stone'){ctx.strokeStyle=type==='floor'?'#b8ad9a':'#676963';ctx.lineWidth=2;ctx.strokeRect(1,1,254,254);}
  if(type==='wood'){ctx.strokeStyle='#6f482e';ctx.lineWidth=1.2;for(let x=0;x<256;x+=64){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.stroke();}}
  if(type==='water'){ctx.strokeStyle='rgba(226,255,248,.23)';ctx.lineWidth=1.1;for(let j=0;j<22;j++){ctx.beginPath();for(let x=0;x<256;x+=4){let y=(j*14+10*Math.sin(x*.05+j)+5*Math.sin(x*.08-j));x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();}}
  let m=new T.CanvasTexture(c);m.encoding=T.sRGBEncoding;m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(repX,repY);m.anisotropy=4;return m;
 };
 const mat=(color,roughness=.6,metalness=0,opts={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opts});
 const M={
 grass:mat('#8fa17b',.95,0,{map:tex('grass',20,16)}),plaster:mat('#e5dfd3',.82),trim:mat('#f3ede0',.5),tile:mat('#ffffff',.5,0,{map:tex('floor',13,12)}),stone:mat('#cfcbc0',.72,0,{map:tex('stone',11,10)}),wood:mat('#ffffff',.46,0,{map:tex('wood',2,2)}),walnut:mat('#79533b',.52),darkwood:mat('#493529',.55),black:mat('#252c2d',.47,.3),glass:mat('#adcbd2',.13,.08,{transparent:true,opacity:.12,depthWrite:false}),white:mat('#f7f3ed',.55),marble:mat('#d4d3cb',.33),sofa:mat('#7a9e9b',.88),cloth:mat('#b59d87',.95),taupe:mat('#997357',.87),mattress:mat('#eee8db',.9),green:mat('#436c37',.88),leaf:mat('#60864c',.75),pink:mat('#de849d',.8),gold:mat('#b39458',.4,.35),soil:mat('#4b412c',.95),water:mat('#a3dbdc',.24,.06,{map:tex('water',2,4),emissive:'#155463',emissiveIntensity:.14}),blackcar:mat('#18262f',.23,.45),whitecar:mat('#e8e8df',.25,.35),rubber:mat('#13191a',.89),steel:mat('#9ea7a6',.34,.7),skin:mat('#c89472',.76),skin2:mat('#e1b092',.75),hair:mat('#2a201c',.88),dress:mat('#de9baa',.92),shirt:mat('#e5e0d5',.86),pants:mat('#263945',.84),swim:mat('#1c3030',.82),poolside:mat('#dcdacc',.66),blue:mat('#5594bb',.5),lamp:mat('#fff0c4',.42,0,{emissive:'#ffcb7a',emissiveIntensity:.65}),roof:mat('#cfcac0',.58,0,{map:tex('roof',5,5)})
 };
 
 // Surface details from ambientCG CC0 PBR scans, stored locally.
 if(typeof Image!=='undefined'){
  const loader=new T.TextureLoader();
  const pbr=(m,id,repeatX,repeatY,tint='#ffffff',strength=.35)=>{
   const configure=(tex,srgb)=>{tex.encoding=srgb?T.sRGBEncoding:T.LinearEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.anisotropy=4;return tex;};
   const base='assets/'+id;
   loader.load(base+'-Color.jpg',t=>{m.map=configure(t,true);m.color.set(tint);m.needsUpdate=true;});
   loader.load(base+'-NormalGL.jpg',t=>{m.normalMap=configure(t,false);m.normalScale.set(strength,strength);m.needsUpdate=true;});
   loader.load(base+'-Roughness.jpg',t=>{m.roughnessMap=configure(t,false);m.needsUpdate=true;});
  };
  pbr(M.grass,'Grass004',12,10,'#95a583',.7);
  pbr(M.stone,'Concrete010',3.5,3,'#bdb9ae',.5);
  pbr(M.wood,'WoodFloor001',1,1,'#a18b6d',.2);
  pbr(M.tile,'Tiles109',6.0,6.0,'#fff0dc',.23);
  // A neutral dusk reflection map with large warm architectural light sources.
  try{
   const faces=[];for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let g=x.createLinearGradient(0,0,0,128);
    g.addColorStop(0,i===3?'#243022':'#87a2b8');g.addColorStop(.53,'#5f726e');g.addColorStop(1,'#273328');x.fillStyle=g;x.fillRect(0,0,128,128);
    if(i===0||i===4){let l=x.createRadialGradient(86,39,3,86,39,42);l.addColorStop(0,'#fff1c1');l.addColorStop(.16,'#eaca92');l.addColorStop(1,'rgba(231,189,113,0)');x.fillStyle=l;x.fillRect(0,0,128,128);}faces.push(c);}
   const cub=new T.CubeTexture(faces);cub.encoding=T.sRGBEncoding;cub.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const rt=pmrem.fromCubemap(cub);scene.environment=rt.texture;M.blackcar.envMapIntensity=1.65;M.whitecar.envMapIntensity=1.35;M.water.envMapIntensity=.8;pmrem.dispose();cub.dispose();
  }catch(e){console.warn('Reflection environment unavailable',e);}
 }
 // Small-scale normal-map waves give moving water a natural specular highlight.
 {const c=document.createElement('canvas');c.width=c.height=128;let x=c.getContext('2d'),d=x.createImageData(128,128);for(let y=0;y<128;y++)for(let i=0;i<128;i++){let a=i*.18,b=y*.19,nx=.20*Math.cos(a+Math.sin(b)*1.8)+.15*Math.cos(a*.7+b*1.7),ny=.21*Math.cos(b+Math.sin(a)*1.8)+.13*Math.cos(a*1.3+b*.6),j=(y*128+i)*4;d.data[j]=128+nx*127;d.data[j+1]=128+ny*127;d.data[j+2]=249;d.data[j+3]=255;}x.putImageData(d,0,0);let wave=new T.CanvasTexture(c);wave.wrapS=wave.wrapT=T.RepeatWrapping;wave.repeat.set(3,6);M.water.normalMap=wave;M.water.normalScale.set(.55,.55);M.water.roughness=.21;waterTex.push(wave);}
 waterTex.push(M.water.map);

 const geo={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,18,12),cyl:new T.CylinderGeometry(1,1,1,18),torus:new T.TorusGeometry(1,.09,8,32)};
 function mesh(g,m,p,x,y,z,sx=1,sy=1,sz=1,shadow=true){let a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(sx,sy,sz);a.castShadow=shadow;a.receiveShadow=true;p.add(a);return a}
 const rounded2=new T.Shape();rounded2.moveTo(-.44,-.44);rounded2.lineTo(.44,-.44);rounded2.lineTo(.44,.44);rounded2.lineTo(-.44,.44);rounded2.closePath();
 const roundedGeo=new T.ExtrudeGeometry(rounded2,{depth:.88,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:3,curveSegments:4,steps:1});roundedGeo.translate(0,0,-.44);roundedGeo.computeVertexNormals();
 const soft=new Set([M.cloth,M.sofa,M.taupe,M.mattress]);const box=(p,m,x,y,z,w,h,d,shadow=true)=>mesh(soft.has(m)?roundedGeo:geo.box,m,p,x,y,z,w,h,d,shadow), oval=(p,m,x,y,z,rx,ry,rz,sh=true)=>mesh(geo.sphere,m,p,x,y,z,rx,ry,rz,sh);
 const cyl=(p,m,x,y,z,r,h,r2=r)=>mesh(r===r2?geo.cyl:new T.CylinderGeometry(1,r2/r,1,18),m,p,x,y,z,r,h,r);
 const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
 function beam(p,m,a,b,r=.035){let A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),c=mesh(geo.cyl,m,p,0,0,0,r,d.length(),r);c.position.copy(A).addScaledVector(d,.5);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return c;}
 function ring(p,m,x,y,z,r,tube=.06,scaleZ=1){let a=new T.Mesh(new T.TorusGeometry(r,tube,8,32),m);a.rotation.x=Math.PI/2;a.position.set(x,y,z);a.scale.y=scaleZ;a.castShadow=true;p.add(a);return a}
 function glow(p,x,y,z,size=.9){const c=document.createElement('canvas');c.width=c.height=64;const cx=c.getContext('2d'),g=cx.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,214,145,.45)');g.addColorStop(.2,'rgba(255,206,115,.23)');g.addColorStop(1,'rgba(255,210,135,0)');cx.fillStyle=g;cx.fillRect(0,0,64,64);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);s.scale.set(size,size,1);p.add(s);glows.push(s);return s;}
 function point(p,x,y,z,power=1.0,range=6){let l=new T.PointLight(0xffc37b,power,range,2);l.position.set(x,y,z);l.userData.power=power;p.add(l);nightLights.push(l);}
 function wall(p,x,z,w,d,h=1.3,y=0){box(p,M.plaster,x,y+h/2,z,w,h,d);box(p,M.trim,x,y+h+.025,z,w+.035,.05,d+.035);box(p,M.walnut,x,y+.07,z,w+.015,.14,d+.016);}
 function wallV(p,x,a,b,h=1.3){wall(p,x,(a+b)/2,.18,b-a,h)}
 function wallH(p,z,a,b,h=1.3){wall(p,(a+b)/2,z,b-a,.18,h)}
 function door(p,x,z,angle=0,open=true){let g=group(p,x,0,z);g.rotation.y=angle;box(g,M.walnut,0,1.05,0,.09,2.1,.10);box(g,M.walnut,1.0,1.05,0,.09,2.1,.10);box(g,M.walnut,.5,2.1,0,1.1,.10,.10);let leaf=group(g,.045,0,0);leaf.rotation.y=open?-.85:0;box(leaf,M.wood,.48,1.02,.03,.93,2,.08);for(let y of [.52,1.5]){box(leaf,M.walnut,.48,y,.08,.76,.76,.035);box(leaf,M.wood,.48,y,.104,.69,.69,.025)}oval(leaf,M.gold,.86,1.03,.14,.032,.036,.045);return g}
 function balconyDoor(p,x,z){let g=group(p,x,0,z),w=1.62,h=2.32;box(g,M.black,0,h,0,w,.08,.10);box(g,M.black,-w/2,h/2,0,.07,h,.09);box(g,M.black,w/2,h/2,0,.07,h,.09);box(g,M.black,0,.025,0,w,.05,.12);let slide=group(g,.39,0,.04);box(slide,M.glass,0,h/2,0,.73,h-.15,.035,false);for(let a of [-1,1])box(slide,M.black,a*.365,h/2,0,.055,h-.12,.06);box(slide,M.steel,-.29,1.16,.045,.025,.24,.04);return g}
 function windowPanel(p,x,z,w,h,angle=0,y=.78){const g=group(p,x,y,z);g.rotation.y=angle;box(g,M.glass,0,h/2,0,w,h,.042,false);box(g,M.black,0,0,0,w+.09,.07,.07);box(g,M.black,0,h,0,w+.09,.07,.07);for(let i=0;i<=3;i++)box(g,M.black,-w/2+i*w/3,h/2,0,.07,h,.07);}

 function glassPoolSide(p,x,a,b){let g=group(p,x,0,(a+b)/2);g.rotation.y=Math.PI/2;let len=b-a,h=2.53,panels=6;
  let gm=mat('#d0e4e2',.14,.05,{transparent:true,opacity:.095,depthWrite:false,side:T.DoubleSide});
  box(g,M.black,0,.055,0,len,.07,.095);box(g,M.black,0,h,0,len,.09,.10);
  for(let j=0;j<=panels;j++)box(g,M.black,-len/2+j*len/panels,h/2,0,.07,h,.095);
  for(let j=0;j<panels;j++){let w=len/panels,px=-len/2+w*(j+.5);if(j===3){let door=group(g,px-.19,0,.055);box(door,gm,0,h/2,0,w*.78,h-.13,.024,false);box(door,M.black,-w*.39,h/2,0,.05,h-.11,.06);box(door,M.black,w*.39,h/2,0,.05,h-.11,.06);box(door,M.steel,w*.27,1.16,.055,.029,.38,.04);}else box(g,gm,px,h/2,0,w-.08,h-.13,.024,false);}
 }
 function railing(p,x,z,w,angle=0,y=.0){let g=group(p,x,y,z);g.rotation.y=angle;box(g,M.black,0,.96,0,w,.075,.075);box(g,M.black,0,.21,0,w,.055,.05);for(let t=-w/2;t<=w/2+.001;t+=.35)box(g,M.black,t,.55,0,.035,.82,.04);}
 function rug(p,x,z,w,d,color='#b4a38e'){box(p,mat(color,.96),x,.035,z,w,.038,d);let g=group(p,x,.058,z);for(let i=0;i<5;i++){let r=1-i*.12;box(g,mat(i%2?'#c4b5a0':'#d2c6b3',.95),0,.003+i*.006,0,w*r,.005,d*r,false);}}

 // Botanical geometry: pointed, slightly curled lamina with a modeled midrib.
 const leafMesh=(()=>{let v=[],i=[],colors=[],uv=[];const n=9;for(let k=0;k<=n;k++){let t=k/n,w=Math.pow(Math.sin(Math.PI*t),.72)*.48,curve=.16*Math.sin(Math.PI*t)-.10*t*t;for(let j=-1;j<=1;j++){v.push(j*w,curve-.075*Math.abs(j)*Math.sin(Math.PI*t),t-.5);uv.push((j+1)/2,t);let val=j===0?.92:.78+.15*Math.sin(t*2.8);colors.push(val,val, val*.97);}}
 for(let k=0;k<n;k++)for(let j=0;j<2;j++){let a=k*3+j;i.push(a,a+3,a+1,a+1,a+3,a+4)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(i);g.computeVertexNormals();return g;})();
 const leafPalette=['#274d2c','#416b35','#638c45','#365d31','#90a75e'].map(color=>mat(color,.79,0,{side:T.DoubleSide,vertexColors:true}));
 const smallerPetal=(()=>{const g=leafMesh.clone();return g})();
 function foliage(p,entries){const ins=[];for(let c=0;c<leafPalette.length;c++){let a=entries.filter((v,i)=>i%leafPalette.length===c);if(!a.length)continue;let o=new T.InstancedMesh(leafMesh,leafPalette[c],a.length),d=new T.Object3D();for(let j=0;j<a.length;j++){let v=a[j];d.position.set(v[0],v[1],v[2]);d.scale.set(v[3],v[4]||v[3],v[5]||v[3]);d.rotation.set(v[6]||0,v[7]||0,v[8]||0);d.updateMatrix();o.setMatrixAt(j,d.matrix);}o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;p.add(o);ins.push(o);}return ins}

 const petalGeo=new T.SphereGeometry(1,8,6);const blossomM=[mat('#c75a88',.78,0,{emissive:'#661433',emissiveIntensity:.035}),mat('#e6a0b5',.72),mat('#fff6eb',.76),mat('#bc366b',.76)];
 function floralCluster(p,x,y,z,s=1,c=M.pink){
  let g=group(p,x,y,z);g.scale.setScalar(s);
  let bloom=group(g),petalMat=c===M.white?blossomM[2]:blossomM[0];
  for(let j=0;j<8;j++){let a=j*Math.PI/4,petal=mesh(petalGeo,j%3===0&&c!==M.white?blossomM[1]:petalMat,bloom,.079*Math.cos(a),.02,.079*Math.sin(a),.072,.021,.034,false);petal.rotation.y=-a;petal.rotation.z=.12;}
  for(let j=0;j<4;j++){let a=j*Math.PI*2/4+.19,petal=mesh(petalGeo,petalMat,bloom,.043*Math.cos(a),.047,.043*Math.sin(a),.049,.017,.025,false);petal.rotation.y=-a;}
  oval(bloom,M.gold,0,.057,0,.028,.023,.028,false);return g;
 }

 function plant(p,x,y,z,s=1,flower=false){
   const g=group(p,x,y,z);g.scale.setScalar(s);cyl(g,M.cloth,0,.19,0,.24,.38,.18);ring(g,M.cloth,0,.38,0,.235,.023);cyl(g,M.soil,0,.385,0,.21,.025);
   let leaves=[];for(let i=0;i<11;i++){let a=i*2.399,rx=Math.sin(a)*rf(.10,.27),rz=Math.cos(a)*rf(.10,.27),h=rf(.53,.94);beam(g,M.green,[0,.38,0],[rx,h,rz],.009);
    for(let k=0;k<2;k++){let b=a+(-.5+k)*1.2,r=rf(.30,.47),xx=rx+Math.sin(b)*r*.32,zz=rz+Math.cos(b)*r*.32;leaves.push([xx,h-.035*k,zz,r*.88,r,r,rf(-.8,.35),b,rf(-.35,.35)]);}
    if(flower)floralCluster(g,rx,h+.10,rz,1.06,i%3?M.pink:M.white);
   }foliage(g,leaves);return g;
 }
 function shrub(p,x,y,z,s=1,flower=false){let g=group(p,x,y,z);g.scale.setScalar(s);let leaves=[];for(let i=0;i<120;i++){let a=rf(0,Math.PI*2),r=Math.sqrt(rnd())*.35,h=.075+Math.sqrt(Math.max(0,1-r*r/.13))*.30;leaves.push([Math.sin(a)*r,h+rf(-.055,.05),Math.cos(a)*r,rf(.13,.25),.18,rf(.14,.24),rf(-1.2,1.2),a,rf(-.7,.7)]);}foliage(g,leaves);if(flower){for(let k=0;k<9;k++){let a=k*2.4,r=rf(.08,.31);floralCluster(g,Math.sin(a)*r,rf(.40,.50),Math.cos(a)*r,rf(.80,1.03),k%3===0?M.white:M.pink);}}return g;}

 function bouquet(p,x,y,z,s=1){let g=group(p,x,y,z);g.scale.setScalar(s);cyl(g,mat('#ece8de',.3),0,.14,0,.12,.28,.08);for(let i=0;i<9;i++){let a=i*2.4,rx=.155*Math.cos(a),rz=.155*Math.sin(a),h=.39+rf(0,.12);beam(g,M.green,[0,.1,0],[rx,h,rz],.008);for(let j=0;j<6;j++){let b=j*Math.PI/3;oval(g,i%3===0?M.white:M.pink,rx+Math.cos(b)*.06,h,rz+Math.sin(b)*.06,.046,.023,.038)}oval(g,M.gold,rx,h+.018,rz,.029,.025,.029)}return g}
 function lamp(p,x,y,z,standing=false){let g=group(p,x,y,z);if(standing){cyl(g,M.black,0,.045,0,.22,.08);cyl(g,M.black,0,.78,0,.025,1.48);cyl(g,M.lamp,0,1.52,0,.22,.35,.32);glow(g,0,1.52,0,1.4)}else{cyl(g,M.black,0,.025,0,.10,.05);cyl(g,M.gold,0,.18,0,.016,.3);cyl(g,M.lamp,0,.32,0,.11,.22,.16);glow(g,0,.34,0,.8)}return g}
 function sconce(p,x,y,z,angle=0){let g=group(p,x,y,z);g.rotation.y=angle;box(g,M.black,0,0,0,.11,.32,.12);box(g,M.lamp,0,0,.067,.07,.20,.018,false);glow(g,0,0,.1,1.1);}
 function bollard(p,x,z){box(p,M.black,x,.36,z,.115,.72,.115);box(p,M.lamp,x,.54,z+.064,.077,.22,.012,false);glow(p,x,.54,z,.8)}
 function table(p,x,y,z,w,d,h=.78,m=M.wood){let g=group(p,x,y,z);box(g,m,0,h,0,w,.10,d);for(let i of [-1,1])for(let j of [-1,1])box(g,M.walnut,i*(w/2-.13),h/2,j*(d/2-.13),.095,h,.095);return g;}
 function chair(p,x,z,r=0,y=0){let g=group(p,x,y,z);g.rotation.y=r;box(g,M.cloth,0,.45,0,.58,.09,.58);box(g,M.cloth,0,.73,.26,.57,.55,.10);for(let a of [-1,1])for(let b of [-1,1])box(g,M.walnut,a*.23,.21,b*.23,.065,.42,.065);return g}
 function plate(p,x,y,z){cyl(p,M.white,x,y,z,.155,.027);ring(p,M.marble,x,y+.024,z,.11,.012);box(p,M.steel,x+.22,y,z,.028,.018,.25);cyl(p,M.glass,x-.22,y+.09,z,.044,.17);}
 function dining(p,x,z){const g=table(p,x,0,z,2.85,1.48,.83,M.wood);for(let i of [-1,0,1]){chair(g,i*.88,-1.00,Math.PI);chair(g,i*.88,1,0);plate(g,i*.88,.91,-.47);plate(g,i*.88,.91,.47)}bouquet(g,0,.91,0,.85);return g;}
 function sofa(p,x,z,r=0,w=2.6,y=0){const g=group(p,x,y,z);g.rotation.y=r;box(g,M.sofa,0,.35,0,w,.50,1);box(g,M.sofa,0,.83,.43,w,.8,.22);for(let a of [-1,1])box(g,M.sofa,a*(w/2-.10),.62,0,.20,.56,1.05);for(let i=-1;i<=1;i++){box(g,M.sofa,i*(w-.48)/3,.64,-.04,(w-.56)/3,.15,.77);let cushion=oval(g,i===0?M.cloth:M.sofa,i*(w-.4)/3,1.05,.30,.4,.32,.12);cushion.rotation.z=.12*i}return g}
 function tv(p,x,z,w=2.3,r=0,y=0){let g=group(p,x,y,z);g.rotation.y=r;box(g,M.wood,0,.37,0,w+.3,.68,.46);for(let i=-1;i<=1;i++){box(g,M.walnut,i*w/3,.37,.245,w/3-.055,.51,.026);box(g,M.gold,i*w/3,.40,.266,.12,.025,.02)}box(g,M.black,0,1.42,0,w,1.32,.08);const c=document.createElement('canvas');c.width=256;c.height=144;let ctx=c.getContext('2d');const gradient=ctx.createLinearGradient(0,0,0,144);gradient.addColorStop(0,'#357eb1');gradient.addColorStop(.55,'#a0cfda');gradient.addColorStop(.56,'#577e74');gradient.addColorStop(1,'#24423d');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,144);ctx.fillStyle='#c4e3dc';ctx.beginPath();ctx.moveTo(0,87);ctx.lineTo(85,22);ctx.lineTo(161,81);ctx.lineTo(205,46);ctx.lineTo(256,84);ctx.lineTo(256,144);ctx.lineTo(0,144);ctx.fill();let tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;let screen=box(g,mat('#a8d4da',.35,0,{map:tx,emissive:'#275c76',emissiveIntensity:.45}),0,1.42,.047,w-.09,1.23,.008,false);moving.push(t=>screen.material.emissiveIntensity=.40+.075*Math.sin(t*2.3));box(g,M.black,0,.84,0,.20,.14,.26);return g;}
 
 function coffeeTable(p,x,z,w=1.7,d=.9,snacks=false){let g=table(p,x,0,z,w,d,.48,M.marble);if(!snacks){bouquet(g,.15,.53,0,.76);cyl(g,M.white,-.48,.57,.14,.08,.085);}else{
   const coffee=mat('#5d3421',.47),biscuit=mat('#b78146',.9);
   for(let xx of [-.37,.30]){cyl(g,M.white,xx,.632,-.10,.105,.17,.084);cyl(g,coffee,xx,.723,-.10,.082,.012);let handle=new T.Mesh(new T.TorusGeometry(.062,.016,8,18),M.white);handle.rotation.y=Math.PI/2;handle.position.set(xx+.105,.636,-.1);g.add(handle);cyl(g,M.marble,xx,.55,-.10,.16,.022);}
   cyl(g,M.white,.00,.557,.24,.23,.023);for(let i=0;i<5;i++){let a=i*2.4,xc=.12*Math.cos(a),zc=.24+.12*Math.sin(a);cyl(g,biscuit,xc,.590,zc,.067,.033);for(let k=0;k<3;k++)oval(g,coffee,xc+.035*Math.cos(k*2.4),.608,zc+.035*Math.sin(k*2.4),.012,.006,.012,false);}
 }return g;}

 function bed(p,x,z,w=1.85,len=2.4,angle=0){let g=group(p,x,0,z);g.rotation.y=angle;box(g,M.walnut,0,.25,0,w+.09,.36,len+.10);box(g,M.mattress,0,.48,0,w,.22,len);box(g,M.walnut,0,.82,-len/2,w+.15,1.15,.13);let duvet=box(g,M.taupe,0,.63,.40,w+.03,.135,len*.60);box(g,M.cloth,0,.71,-.22,w+.03,.07,.30);for(let i of (w>1.4?[-1,1]:[0])){oval(g,M.white,i*w*.24,.72,-len*.35,w*.23,.12,.35)}return g;}
 function dresser(p,x,z,w=1.55,d=.48,angle=0){let g=group(p,x,0,z);g.rotation.y=angle;box(g,M.wood,0,.46,0,w,.84,d);for(let k=0;k<3;k++){box(g,M.walnut,0,.18+k*.27,d/2+.02,w-.08,.235,.038);box(g,M.gold,0,.18+k*.27,d/2+.048,.16,.04,.025)}return g}
 function wardrobe(p,x,z,w=1.3,angle=0){let g=group(p,x,0,z);g.rotation.y=angle;box(g,M.wood,0,1.02,0,w,2.04,.55);for(let i of [-1,1]){box(g,M.walnut,i*w/4,1.03,.295,w/2-.035,1.94,.045);box(g,M.gold,i*.07,.98,.337,.025,.25,.025)}}
 function bathroom(p,x,z,w=3.8,d=2.5){let g=group(p,x,0,z);box(g,mat('#d2d8d4',.52),0,.017,0,w,.034,d);box(g,M.white,-w*.31,.40,.20,.55,.7,.64);oval(g,M.white,-w*.31,.48,.5,.31,.18,.41);oval(g,M.marble,-w*.31,.585,.56,.22,.025,.29);box(g,M.white,-w*.31,.65,-.05,.47,.45,.27);const sink=table(g,-.15,0,-.75,.85,.52,.82,M.wood);oval(sink,M.white,0,.92,0,.36,.10,.24);oval(sink,M.marble,0,.975,0,.27,.025,.16);cyl(sink,M.steel,0,1.10,-.16,.022,.2);box(g,M.steel,-.15,1.55,-1.01,.67,.75,.025);box(g,M.glass,w*.27,.89,.19,.049,1.55,1.7);box(g,M.black,w*.27,1.67,.19,.042,.055,1.7);box(g,M.black,w*.27,.1,.19,.04,.04,1.7);ring(g,M.steel,w*.37,.045,.55,.08,.012);beam(g,M.steel,[w*.36,.64,-.9],[w*.36,1.99,-.9],.02);beam(g,M.steel,[w*.36,1.99,-.9],[w*.36,1.99,-.58],.02);cyl(g,M.steel,w*.36,1.94,-.58,.12,.035);box(g,M.white,.35,.88,.76,.24,.06,.35);return g;}

 function headGeometry(child=false){
  const profiles=child?[[-.172,.032,.033,.026],[-.135,.080,.075,.018],[-.082,.116,.104,.012],[-.018,.134,.124,0],[.055,.135,.122,-.004],[.115,.112,.108,-.006],[.156,.074,.073,-.010],[.179,.005,.005,-.010]]:[[-.172,.024,.028,.029],[-.135,.074,.075,.017],[-.082,.105,.104,.005],[-.025,.128,.122,-.002],[.044,.132,.122,-.006],[.112,.117,.109,-.009],[.159,.073,.070,-.010],[.180,.006,.006,-.010]];
  const n=32,vs=[],idx=[],uv=[];
  for(let i=0;i<profiles.length;i++){let [y,rx,rz,off]=profiles[i];for(let j=0;j<n;j++){let t=j*2*Math.PI/n;vs.push(rx*Math.sin(t),y,rz*Math.cos(t)+off);uv.push(j/n,i/(profiles.length-1));}}
  for(let i=0;i<profiles.length-1;i++)for(let j=0;j<n;j++){let a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n);}
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vs,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(idx);geom.computeVertexNormals();return geom;
 }
 const adultHeadGeo=headGeometry(false),childHeadGeo=headGeometry(true),hairDark=mat('#201a19',.82),hairWarm=mat('#33241e',.75),hairSoft=mat('#302520',.8),lipShade=mat('#aa6f69',.8),browShade=mat('#49362e',.89),eyeShade=mat('#261a16',.56),cheekShade=mat('#cf9b80',.9);
 function hairCap(p,hair,style){
  const n=40,rows=14,vs=[],ix=[];for(let i=0;i<=rows;i++)for(let j=0;j<n;j++){const a=j*Math.PI*2/n,front=.5+.5*Math.cos(a),side=Math.abs(Math.sin(a)),end=(1.19*front+2.18*(1-front))+.13*side+(style==='short'?.08:0),t=(.03+(end-.03)*i/rows);let rx=.143,rz=.135,ry=.176;vs.push(rx*Math.sin(t)*Math.sin(a),.022+ry*Math.cos(t),rz*Math.sin(t)*Math.cos(a)-.011);}
  for(let i=0;i<rows;i++)for(let j=0;j<n;j++){let a=i*n+j,b=i*n+(j+1)%n;ix.push(a,a+n,b,b,a+n,b+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,hair);m.material.side=T.DoubleSide;m.castShadow=true;p.add(m);
  // Distinct softly layered silhouettes. The daughters have clearly visible tied or long hair.
  if(style==='long'){oval(p,hair,0,-.142,-.102,.146,.32,.102);for(let k of [-1,1]){let lock=oval(p,hair,k*.102,-.12,.025,.052,.245,.05);lock.rotation.z=k*.11;oval(p,hair,k*.115,-.29,-.04,.057,.09,.06)}}
  else if(style==='bun'){oval(p,hair,0,.177,-.090,.096,.096,.10);oval(p,hair,0,.13,-.112,.11,.07,.087);for(let k of [-1,1])oval(p,hair,k*.112,.01,-.015,.022,.094,.055)}
  else if(style==='pigtails'){for(let k of [-1,1]){oval(p,hair,k*.131,.037,-.055,.050,.067,.055);let tail=oval(p,hair,k*.166,-.122,-.065,.055,.153,.051);tail.rotation.z=k*.17;ring(p,M.pink,k*.149,-.01,-.055,.038,.010);oval(p,hair,k*.175,-.226,-.065,.035,.06,.034);}}
  else if(style==='ponytail'){oval(p,hair,0,.10,-.12,.083,.08,.07);let tail=oval(p,hair,0,-.14,-.132,.077,.21,.06);tail.rotation.x=-.18;}
  else{for(let j=0;j<6;j++){let x=(j-2.5)*.037;let lock=oval(p,hair,x,.107,.075,.038,.048,.044);lock.rotation.z=-.38;}}
  // A gentle side part and eyebrow-length fringe, rather than a receding hairline.
  for(let j=0;j<5;j++){let x=-.082+j*.035;let f=oval(p,hair,x,.086+.025*Math.cos(j*.48),.097,.035,.046,.03);f.rotation.z=-.43;}
 }
 function character(p,x,y,z,angle=0,kind='sit',female=false,scale=1){
  let g=group(p,x,y,z);g.userData.dynamic=true;g.rotation.y=angle;g.scale.setScalar(scale);const skin=female?M.skin2:M.skin,top=female?(kind==='sit'?M.sofa:kind==='swim'?M.swim:M.dress):M.shirt,hair=M.hair;const young=female&&kind==='sit'||kind==='swim'||!female;let torso,head,arms=[],legs=[];
  const hip=kind==='stand'?.91:kind==='swim'?.18:.55,shoulder=hip+.47,headY=shoulder+.24;
  oval(g,kind==='swim'?(female&&scale<.8?M.dress:M.swim):top,0,hip+.23,0,.22,.35,.14);if(female&&kind==='stand')mesh(new T.CylinderGeometry(.18,.34,.65,16),top,g,0,hip-.21,0,.78,1,.78);

  const child=female&&kind==='swim'&&scale<.8;
  torso=g;oval(g,skin,0,headY-.16,0,.062,.098,.068);head=group(g,0,headY,0);
  let style=female?(kind==='swim'?(child?'pigtails':'bun'):kind==='sit'?'long':'ponytail'):'short';
  let tint=female?(child?hairWarm:hairDark):hairSoft;mesh(child?childHeadGeo:adultHeadGeo,skin,head,0,0,0,1,1,1);
  hairCap(head,tint,style);head.scale.setScalar(child?1.05:.96);
  // Open, narrow eyes, modest lips and small nose at natural proportions.
  for(let q of [-1,1]){
    oval(head,M.white,q*.047,.022,.107,.025,.0095,.012);oval(head,eyeShade,q*.047,.021,.118,.010,.011,.006);oval(head,M.white,q*.047-.002,.024,.124,.0025,.003,.0025,false);
    let br=oval(head,browShade,q*.048,.047,.111,.026,.006,.009);br.rotation.z=-q*.10;
    oval(head,skin,q*.131,-.015,-.006,.016,.030,.022);if(female)oval(head,cheekShade,q*.074,-.045,.103,.028,.017,.008,false);
  }
  oval(head,skin,0,-.021,.130,.012,.025,.020);oval(head,skin,0,-.040,.137,.016,.011,.011);oval(head,lipShade,0,-.083,.119,.030,.0075,.010);
  if(kind==='swim'&&female){
   // Two modest swimsuits in distinct colors, and visible neckline/straps.
   const suit=child?M.dress:M.swim;
   oval(g,skin,0,shoulder-.043,.008,.19,.080,.122);
   for(let q of [-1,1]){beam(g,suit,[q*.11,hip+.27,.125],[q*.112,shoulder+.008,.065],.031);if(child)oval(g,M.dress,q*.113,shoulder-.01,.037,.05,.047,.057);}
  }

  for(let s of [-1,1]){
   let arm=group(g,s*.19,shoulder-.04,0);arms.push(arm);
   if(kind==='sit'){beam(arm,top,[0,0,0],[s*.05,-.22,.07],.065);beam(arm,skin,[s*.05,-.22,.07],[s*.03,-.18,.34],.044);oval(arm,skin,s*.03,-.18,.365,.047,.04,.08);}
   else if(kind==='swim'){beam(arm,skin,[0,0,0],[s*.26,-.07,.18],.053);beam(arm,skin,[s*.26,-.07,.18],[s*.40,-.11,.39],.042);oval(arm,skin,s*.42,-.11,.41,.047,.04,.075)}
   else{beam(arm,top,[0,0,0],[s*.04,-.20,.06],.064);beam(arm,skin,[s*.04,-.20,.06],[s*.01,-.16,.32],.045);oval(arm,skin,s*.01,-.16,.35,.041,.043,.07);}
   if(kind!=='swim'){let a=[s*.10,hip-.05,0],b=kind==='sit'?[s*.12,hip-.07,.39]:[s*.12,.52,.03],c=kind==='sit'?[s*.13,.10,.45]:[s*.13,.10,.03];beam(g,M.pants,a,b,.09);beam(g,M.pants,b,c,.066);oval(g,M.rubber,s*.13,.075,c[2]+.08,.083,.065,.14);}
  }
  return {g,head,arms};
 }
 // Grounds and architectural details.
 ground=group(scene);f1=group(scene);f2=group(scene,0,3.24,0);facade=group(scene);roof=group(scene);
 box(ground,mat('#313e36',.92),0,-.61,0,55,.35,43,false);box(ground,M.grass,0,-.23,-.4,26,.32,23);box(ground,M.stone,0,-.04,7.1,25.8,.14,6.7);box(ground,mat('#626766',.7),0,-.045,11.9,28,.11,2.0);
 // Boundary walls, warm lights, perimeter hedges.
 wall(ground,0,-11.75,26,.24,2.15);wall(ground,-13,-.25,.24,23,2.15);wall(ground,13,-.25,.24,23,2.15);
 for(let x of [-11,-6,-1,4,9])sconce(ground,x,1.6,-11.60);
 for(let z of [-8,-3,2,7]){sconce(ground,-12.86,1.57,z,Math.PI/2);sconce(ground,12.86,1.57,z,-Math.PI/2);}
 // Front contrasting paved walkway, steps and lit planter beds.
 box(ground,M.tile,0,.04,8.25,3.55,.11,5.0);
 for(let i=0;i<3;i++){box(ground,M.poolside,0,.07+i*.12,6.45-i*.28,3.6,.14+i*.05,.62);box(ground,M.lamp,0,.09+i*.12,6.78-i*.28,3.5,.023,.025,false);}
 
 for(let x of [-6.0,6.0]){box(ground,M.poolside,x,.23,9.45,6.5,.46,2.55);box(ground,M.soil,x,.47,9.45,6.13,.04,2.20);box(ground,M.lamp,x,.13,10.74,6.35,.025,.025,false);
  for(let i=0;i<12;i++){let xx=x-2.5+i*.46,zz=9.69+rf(-.47,.35);shrub(ground,xx,.48,zz,rf(.68,.95),i%3!==0);}
  const pebM=mat('#d8d5c7',.92);let pebs=new T.InstancedMesh(geo.sphere,pebM,80),d=new T.Object3D();for(let i=0;i<80;i++){let a=rf(0,Math.PI*2),r=rf(.24,.84);d.position.set(x+Math.cos(a)*r,.51,9.35+Math.sin(a)*r*.78);d.scale.set(rf(.055,.12),rf(.025,.055),rf(.055,.12));d.rotation.y=rf(0,7);d.updateMatrix();pebs.setMatrixAt(i,d.matrix);}pebs.receiveShadow=true;ground.add(pebs);
 }

 for(let x of [-9,-3,3,9])bollard(ground,x,10.6);
 // Dense landscape with branched trees and instanced elliptical leaf clusters.

 // Branched trees with thousands of individually modeled leaves, not spherical canopies.
 const bark=mat('#71533d',.94),twig=mat('#62432f',.9);
 function tree(p,x,z,s=1,y=0){let g=group(p,x,y,z);g.userData.dynamic=true;g.scale.setScalar(s);beam(g,bark,[0,0,0],[.08,2.28,0],.115);beam(g,bark,[.08,1.4,0],[.12,2.55,.06],.075);let entries=[];
  for(let i=0;i<9;i++){let a=i*2.399,bx=Math.cos(a)*rf(.46,1.15),bz=Math.sin(a)*rf(.46,1.15),by=rf(2.05,3.05);const fork=[bx*.52,by-.44,bz*.52];beam(g,bark,[.04,rf(1.0,1.85),.04],fork,.047);beam(g,twig,fork,[bx,by,bz],.029);
    for(let j=0;j<4;j++){let ang=a+j*1.7,ex=bx+Math.sin(ang)*rf(.23,.50),ez=bz+Math.cos(ang)*rf(.23,.50),ey=by+rf(.20,.56);beam(g,twig,[bx*.80,by-.18,bz*.80],[ex,ey,ez],.014);
      for(let k=0;k<29;k++){let theta=rf(0,Math.PI*2),rad=Math.sqrt(rnd())*.40,h=rf(-.24,.35),len=rf(.13,.25);entries.push([ex+Math.sin(theta)*rad,ey+h,ez+Math.cos(theta)*rad,len*.7,len,len,rf(-1.3,1.3),rf(-Math.PI,Math.PI),rf(-.7,.7)]);}
    }
  }foliage(g,entries);glow(g,0,.2,0,1.5);moving.push(t=>{g.rotation.z=.004*Math.sin(t*.8+x)});return g;
 }
 tree(ground,-6.3,9.35,1.0,.5);tree(ground,6.3,9.35,1.03,.5);for(let [x,z,s] of [[-9.9,-10.5,1.05],[.7,-10.55,1.06],[10.65,-10.1,1.1],[-12.1,-3.5,.7],[12.1,-4.6,.7]])tree(ground,x,z,s);
 // Continuous layered hedge along the boundary, irregular rather than round balls.
 const hedgeEntries=[];for(let i=0;i<62;i++){let x=-12.2+(i%22)*1.13,z=i<22?-11.03:i<42?-10.4+(i-22)*.98:-10.4+(i-42)*.98;if(i>=22)x=i<42?-12.35:12.35;for(let j=0;j<46;j++){let a=rf(0,Math.PI*2),r=rf(.05,.55),len=rf(.14,.25);hedgeEntries.push([x+Math.cos(a)*r,rf(.14,.62),z+Math.sin(a)*r*.65,len*.7,len,len,rf(-1,1),a,rf(-.65,.65)])}}foliage(ground,hedgeEntries);
 // Ornamental grass and low flowering plants around the back patio.
 for(let x of [-11.4,-7.0,-4.5,.5,3.0,8.1,11.2]){shrub(ground,x,0,-10.0,.78,true);shrub(ground,x+.45,0,-9.65,.62,false);}
 for(let [x,z] of [[6.70,6.85],[11.85,6.68],[6.5,-6.1],[10.8,-6.2]])plant(ground,x,.08,z,.82,true);

 // Garage, glass framed canopy, two detailed vehicles.
 box(ground,M.stone,-9.15,.025,2.0,5.8,.13,7.5);
 function canopy(p,x,z,w,d,h=2.9){let g=group(p,x,0,z);for(let a of [-1,1])for(let b of [-1,1])box(g,M.black,a*w/2,h/2,b*d/2,.13,h,.13);for(let a of [-1,1]){box(g,M.black,a*w/2,h,0,.13,.15,d);box(g,M.black,0,h,a*d/2,w,.15,.13);}for(let i=-1;i<=1;i++)box(g,M.black,i*w/3,h,0,.075,.085,d);for(let j=-1;j<=1;j++)box(g,M.black,0,h,j*d/3,w,.085,.075);g.userData.glassRoof=box(g,M.glass,0,h+.045,0,w-.08,.025,d-.08,false);g.userData.glassRoof.userData.dynamic=true;return g}
 canopy(ground,-9.15,2.0,5.9,7.55,3.0);

 function car(p,x,z,paint){
  const g=group(p,x,.08,z),suv=paint===M.whitecar;g.rotation.y=Math.PI;
  const shell=(sections,m)=>{
   let verts=[],ind=[],n=16;
   for(let [zz,w,lo,hi] of sections){for(let j=0;j<n;j++){let q=j*Math.PI*2/n,c=Math.cos(q),sn=Math.sin(q);let xx=Math.sign(c)*Math.abs(c)**.50*w,yy=(lo+hi)/2+Math.sign(sn)*Math.abs(sn)**.62*(hi-lo)/2;verts.push(xx,yy,zz);}}
   for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){let k=i*n+j,l=i*n+(j+1)%n;ind.push(k,l,k+n,l,l+n,k+n)}
   for(let j=1;j<n-1;j++){ind.push(0,j+1,j);let k=(sections.length-1)*n;ind.push(k,k+j,k+j+1);}
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(verts,3));ge.setIndex(ind);ge.computeVertexNormals();let o=new T.Mesh(ge,m);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
  };
  const glazing=mat('#263638',.16,.45,{envMapIntensity:1.4});
  shell([[-2.02,.58,.37,.68],[-1.93,.76,.30,.86],[-1.65,.87,.25,.98],[-1.25,.90,.25,1.02],[-.72,.87,.25,1.03],[.25,.88,.25,1.05],[1.15,.89,.25,.94],[1.63,.83,.30,.83],[1.94,.69,.38,.74],[2.06,.42,.43,.65]],paint);
  const top=suv?1.68:1.47,front=suv?.91:.72,rear=suv?-1.64:-1.23;
  shell([[rear,.63,.94,1.04],[rear+.24,.72,1.00,top-.12],[rear+.66,.72,1.02,top],[.09,.71,1.02,top],[front-.24,.68,1.01,top-.13],[front,.65,.97,1.03]],glazing);
  shell([[rear+.26,.59,top-.12,top-.08],[rear+.55,.66,top-.055,top+.035],[.11,.66,top-.02,top+.035],[front-.27,.58,top-.15,top-.11]],paint);
  for(let d of [-1,1]){
   beam(g,paint,[d*.715,1.0,-1.57],[d*.67,top-.12,rear+.31],.045);beam(g,paint,[d*.67,top-.08,.17],[d*.71,1.0,front],.045);beam(g,M.black,[d*.71,1.03,-.25],[d*.68,top-.05,-.25],.027);
   let mirror=oval(g,paint,d*.93,1.05,.68,.15,.083,.17);oval(g,M.steel,d*.94,1.05,.74,.11,.055,.016);
   for(let z0 of [-.63,.47]){box(g,M.steel,d*.88,.88,z0,.028,.034,.16);box(g,M.darkwood,d*.89,.63,z0+.45,.008,.36,.015);}
   for(let z0 of [-1.33,1.30]){let tire=cyl(g,M.rubber,d*.86,.40,z0,.375,.24);tire.rotation.z=Math.PI/2;let hub=cyl(g,M.steel,d*.99,.40,z0,.245,.055);hub.rotation.z=Math.PI/2;let center=cyl(g,M.black,d*1.025,.40,z0,.083,.035);center.rotation.z=Math.PI/2;for(let j=0;j<5;j++){let a=j*Math.PI*2/5;beam(g,M.steel,[d*1.028,.4,z0],[d*1.028,.4+Math.sin(a)*.21,z0+Math.cos(a)*.21],.022);}}
   oval(g,M.white,d*.61,.73,1.89,.22,.115,.09);oval(g,mat('#801d27',.25,.1,{emissive:'#741c20',emissiveIntensity:.25}),d*.61,.81,-1.91,.24,.105,.085);
   box(g,M.black,d*.69,.45,1.91,.30,.15,.07);
  }
  box(g,M.black,0,.52,1.96,.85,.22,.08);for(let i=0;i<4;i++)box(g,M.steel,0,.43+i*.05,2.005,.83,.012,.015);box(g,M.white,0,.48,-1.98,.48,.115,.026);box(g,M.black,0,.37,-1.96,.95,.11,.07);
  return g;
 }

 car(ground,-10.55,2.2,M.whitecar);car(ground,-7.75,2.2,M.blackcar);
 // Laundry: rotating cloth shade, rack, washing machine.
 box(ground,M.tile,-9.2,.02,-6.6,5.5,.1,4.0);
 let rack=group(ground,-9.3,0,-6.5);for(let x of [-1.8,1.8])for(let z of [-.65,.65])beam(rack,M.steel,[x,0,z],[x,1.75,z],.025);
 for(let z of [-.65,-.20,.25,.65])beam(rack,M.steel,[-1.8,1.75,z],[1.8,1.75,z],.026);

 const laundryM=[M.dress,M.white,M.cloth,M.sofa,M.black];
 function garment(p,m,kind){
  const s=new T.Shape(),pts=kind==='pants'?[[-.145,0],[.145,0],[.155,-.31],[.12,-.74],[.022,-.74],[0,-.35],[-.032,-.74],[-.128,-.74],[-.16,-.31]]:kind==='dress'?[[-.055,0],[-.15,.015],[-.24,-.12],[-.17,-.23],[-.11,-.15],[-.12,-.34],[-.24,-.75],[.24,-.75],[.12,-.34],[.11,-.15],[.17,-.23],[.24,-.12],[.15,.015],[.055,0],[.035,-.075],[-.035,-.075]]:[[-.065,0],[-.15,.02],[-.26,-.10],[-.21,-.25],[-.125,-.19],[-.135,-.53],[.135,-.53],[.125,-.19],[.21,-.25],[.26,-.10],[.15,.02],[.065,0],[.04,-.07],[-.04,-.07]];
  pts.forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v));s.closePath();const ge=new T.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:2}).translate(0,0,-.009);const obj=new T.Mesh(ge,m);obj.castShadow=true;obj.receiveShadow=true;p.add(obj);for(let x of [-.075,.075])beam(p,M.black,[x,.035,0],[x,-.045,0],.006);
  // hanger triangles and cloth folds defined by seam-like small raised ridges.
  beam(p,M.steel,[0,.08,0],[-.12,.015,0],.009);beam(p,M.steel,[0,.08,0],[.12,.015,0],.009);beam(p,M.steel,[-.12,.015,0],[.12,.015,0],.009);return obj;
 }
 for(let i=0;i<7;i++){let x=-1.48+i*.49;let cloth=group(rack,x,1.64,.25);cloth.userData.dynamic=true;garment(cloth,laundryM[i%5],['dress','shirt','pants','shirt','pants','shirt','dress'][i]);moving.push(t=>cloth.rotation.x=.05*Math.sin(t*1.8+i*.75));}

 box(ground,M.white,-11.25,.48,-7.85,.75,.95,.74);let washer=ring(ground,M.steel,-11.25,.49,-7.46,.23,.036);washer.rotation.x=0;oval(ground,M.glass,-11.25,.49,-7.44,.19,.19,.025,false);
 // Pool rounded rectangular shape with raised coping and animated caustics.
 function roundedShape(w,l,r){let s=new T.Shape(),a=-w/2,b=-l/2;s.moveTo(a+r,b);s.lineTo(a+w-r,b);s.quadraticCurveTo(a+w,b,a+w,b+r);s.lineTo(a+w,b+l-r);s.quadraticCurveTo(a+w,b+l,a+w-r,b+l);s.lineTo(a+r,b+l);s.quadraticCurveTo(a,b+l,a,b+l-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);return s}
 function flatShape(p,m,x,y,z,w,l,r){let a=new T.Mesh(new T.ShapeGeometry(roundedShape(w,l,r),12),m);a.rotation.x=-Math.PI/2;a.position.set(x,y,z);a.receiveShadow=true;p.add(a);return a;}

 box(ground,M.wood,9.25,.02,.9,6.05,.14,11.6);flatShape(ground,M.poolside,9.25,.112,-.10,5.15,9.4,1.05);
 const mosaic=(()=>{let c=document.createElement('canvas');c.width=c.height=256;const cx=c.getContext('2d');cx.fillStyle='#d6e6e0';cx.fillRect(0,0,256,256);for(let y=0;y<8;y++)for(let x=0;x<8;x++){let v=Math.floor(rf(0,13));cx.fillStyle='rgb('+(104+v)+','+(178+v)+','+(187+v)+')';cx.fillRect(x*32+1.5,y*32+1.5,29,29);}const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.44,.44);return t})();
 const liner=mat('#ffffff',.43,0,{map:mosaic,emissive:'#287e91',emissiveIntensity:.08});
 flatShape(ground,liner,9.25,.118,-.10,4.71,8.89,.93);
 const clearWater=new T.MeshPhysicalMaterial({color:'#d1f6f2',roughness:.12,metalness:.0,transparent:true,opacity:.24,depthWrite:false,clearcoat:.58,clearcoatRoughness:.10,envMapIntensity:.72,normalMap:M.water.normalMap,normalScale:new T.Vector2(.24,.24),side:T.DoubleSide});
 let pool=flatShape(ground,clearWater,9.25,.155,-.10,4.65,8.83,.91);pool.renderOrder=3;
 // Small translucent caustic lines beneath the water, not bright painted waves.
 const causticM=new T.LineBasicMaterial({color:'#ecf8eb',transparent:true,opacity:.16,depthWrite:false});
 for(let i=0;i<18;i++){let x=9.25+rf(-1.9,1.9),z=rf(-3.7,3.7),pts=[];for(let k=0;k<15;k++)pts.push(new T.Vector3(-.22+k*.030,.001,.054*Math.sin(k*.53+i)));let l=new T.Line(new T.BufferGeometry().setFromPoints(pts),causticM);l.position.set(x,.128,z);ground.add(l);moving.push(t=>{l.position.x=x+.06*Math.sin(t*.8+i);l.position.z=z+.05*Math.cos(t*.8+i)});}

 // Pool glints and wavelets. Thin lines float over surface.
 const waveMat=new T.LineBasicMaterial({color:'#c8f4f1',transparent:true,opacity:.13});for(let j=0;j<24;j++){let x=9.25+rf(-1.9,1.9),z=rf(-3.9,3.9);const pts=[];for(let k=0;k<20;k++)pts.push(new T.Vector3(-.28+k*.03,.15,.06*Math.sin(k*.6+j)));let line=new T.Line(new T.BufferGeometry().setFromPoints(pts),waveMat);line.position.set(x,0,z);ground.add(line);moving.push(t=>{line.position.x=x+.12*Math.sin(t*.9+j);line.position.z=z+.12*Math.cos(t*.8+j)})}
 poolCanopy=canopy(ground,9.25,.90,6.1,11.8,3.35);const enclosure=group(ground,12.29,0,.9);enclosure.rotation.y=Math.PI/2;const safetyGlass=mat('#d5e9e9',.12,.03,{opacity:.09,transparent:true,depthWrite:false,side:T.DoubleSide});for(let i=0;i<4;i++){box(enclosure,safetyGlass,-4.36+i*2.90,1.20,0,2.83,2.25,.028,false);box(enclosure,M.black,-5.85+i*2.90,1.20,0,.075,2.40,.075);}box(enclosure,M.black,0,2.40,0,11.8,.07,.08);
 for(let a of [-1,1]){let x=7.05;beam(ground,M.steel,[x,.12,-3.7+a*.3],[x,.80,-3.7+a*.3],.035);beam(ground,M.steel,[x,.80,-3.7+a*.3],[x+.52,.80,-3.7+a*.3],.035);beam(ground,M.steel,[x+.52,.80,-3.7+a*.3],[x+.52,.17,-3.7+a*.3],.035);}
 for(let i=0;i<3;i++)beam(ground,M.steel,[7.15,.26+i*.16,-4],[7.15,.26+i*.16,-3.4],.027);
 function lounger(x,z,r=0){let g=group(ground,x,.12,z);g.rotation.y=r;box(g,M.walnut,0,.24,0,.79,.13,1.73);for(let a of [-1,1])for(let b of [-1,1])box(g,M.wood,a*.32,.12,b*.72,.08,.24,.1);box(g,M.white,0,.35,.25,.70,.14,1.08);let back=box(g,M.white,0,.57,-.57,.7,.14,.79);back.rotation.x=-.48;return g}
 lounger(8.15,5.58,Math.PI);lounger(10.34,5.58,Math.PI);let pooltable=table(ground,9.25,.12,5.65,.55,.55,.44,M.walnut);bouquet(pooltable,0,.50,0,.7);
 // Clearly visible daisy-like flowering pots along the pool, away from the glass access.
 function flowerPot(p,x,y,z,s=1){let g=group(p,x,y,z);g.scale.setScalar(s);const potMat=mat('#e7d9c1',.72);cyl(g,potMat,0,.29,0,.32,.58,.25);ring(g,potMat,0,.57,0,.32,.035);cyl(g,M.soil,0,.575,0,.29,.025);let entries=[];
  for(let i=0;i<16;i++){let a=i*2.4,r=rf(.06,.30),h=rf(.75,1.09),xx=Math.cos(a)*r,zz=Math.sin(a)*r;beam(g,M.green,[0,.57,0],[xx,h,zz],.010);entries.push([xx*.8,.62,zz*.8,.29,.20,.30,rf(-.6,.1),a,rf(-.2,.2)]);floralCluster(g,xx,h,zz,rf(.85,1.1),i%4===0?M.white:M.pink);}foliage(g,entries);return g}
 flowerPot(ground,7.10,.12,6.40,1.02);flowerPot(ground,11.63,.12,6.38,1.02);
 flowerPot(ground,7.03,.1,-4.50,.84);flowerPot(ground,11.52,.1,-4.49,.92);
 
 const centerpiece=group(pooltable,.0,.55,.0);for(let i=0;i<5;i++){let a=i*2.4;floralCluster(centerpiece,Math.cos(a)*.11,.34+i%2*.03,Math.sin(a)*.11,.75,i%2?M.pink:M.white);}

 let swimmer=character(ground,9.7,.03,-1.75,.4,'swim',true,1.00),kid=character(ground,8.65,.035,1.70,-.35,'swim',true,.67);swimmer.g.scale.set(.91,1.0,.94);kid.g.scale.set(.64,.67,.65);ring(ground,M.pink,8.65,.24,1.70,.5,.15);
 let floatRing=ground.children[ground.children.length-1];floatRing.userData.dynamic=true;moving.push(t=>{swimmer.g.position.x=9.75+.27*Math.sin(t*.65);swimmer.g.position.z=-1.75+.32*Math.sin(t*.4);swimmer.g.position.y=.045+.048*Math.sin(t*2.1);swimmer.arms.forEach((a,i)=>a.rotation.x=.28*Math.sin(t*2.4+i*Math.PI));kid.g.position.x=8.65+.22*Math.cos(t*.7);kid.g.position.z=1.7+.19*Math.sin(t*.6);kid.g.position.y=.04+.04*Math.sin(t*1.9);kid.arms.forEach((a,i)=>a.rotation.z=.17*Math.sin(t*2+i));floatRing.position.set(kid.g.position.x,.23+.03*Math.sin(t*1.9),kid.g.position.z)});
 // Back garden with koi pond and outdoor dining.
 cyl(ground,M.poolside,-2.1,.10,-8.9,1.86,.22);cyl(ground,mat('#55969a',.52),-2.1,.222,-8.9,1.63,.024);let pond=cyl(ground,clearWater,-2.1,.246,-8.9,1.63,.018);pond.renderOrder=3;ring(ground,M.stone,-2.1,.246,-8.9,1.72,.055);
 const koiM=[mat('#ed954f',.45),mat('#f0d0a1',.5),mat('#e8e8dd',.48)];for(let i=0;i<7;i++){let g=group(ground,-2.1,.256,-8.9);g.userData.dynamic=true;oval(g,koiM[i%3],0,0,0,.125,.035,.062);oval(g,M.white,.03,.014,0,.035,.014,.055);let tail=oval(g,koiM[i%3],-.145,0,0,.055,.013,.08);moving.push(t=>{let a=t*(.38+i*.035)+i*2.24,r=.83+.32*Math.sin(i);g.position.set(-2.1+Math.cos(a)*r,.257,-8.9+Math.sin(a)*r);g.rotation.y=-a-Math.PI/2;tail.rotation.y=.35*Math.sin(t*7+i)})}
 // Area taman belakang terbuka tanpa pagar dekoratif di depan kolam koi.
 for(let i=0;i<4;i++)box(ground,M.tile,.4+i*.66,.02,-8.9,.48,.071,.49);
 box(ground,M.tile,5.55,.03,-8.8,4.1,.10,3.55);let outer=group(ground,5.55,.1,-8.8);cyl(outer,M.wood,0,.79,0,1.03,.09);cyl(outer,M.walnut,0,.39,0,.13,.78);for(let i=0;i<4;i++){let a=i*Math.PI/2;chair(outer,Math.sin(a)*1.34,Math.cos(a)*1.34,a);plate(outer,Math.sin(a)*.66,.86,Math.cos(a)*.66);}bouquet(outer,0,.87,0,.85);for(let x of [-10,-5,1.5,10])bollard(ground,x,-9.7);
 // Ground floor, open dollhouse walls.
 box(f1,M.plaster,0,.05,0,11.9,.26,12.1);box(f1,M.tile,0,.18,0,11.65,.08,11.83);
 let inner1=group(f1,0,.22,0);
 // outer wall cutaways and front entrance gap
 let cut1=group(inner1);cutawayGroups.push(cut1);cut1.userData.dynamic=true;wallH(cut1,-5.98,-5.95,5.95,2.25);wallV(cut1,-5.95,-5.98,5.95,1.63);glassPoolSide(cut1,5.95,-5.98,5.95);
 wallH(cut1,5.95,-5.95,-.9,.7);wallH(cut1,5.95,.9,5.95,.7);door(inner1,-.53,5.94,0,true);railing(inner1,-3.58,5.96,4.6,0,.64);railing(inner1,4.0,5.96,3.55,0,.64);
 // room partitions at right and opening positions
 wallV(inner1,1.72,-5.95,-5.20,1.45);wallV(inner1,1.72,-3.97,-2.51,1.42);wallV(inner1,1.72,-1.29,1.10,1.42);wallV(inner1,1.72,2.34,5.95,1.4);door(inner1,1.70,-5.13,-Math.PI/2,true);door(inner1,1.70,-2.44,-Math.PI/2,true);door(inner1,1.70,1.17,-Math.PI/2,true);
 wallH(inner1,-3.22,1.72,5.95,1.45);wallH(inner1,.80,1.72,5.95,1.42);
 // Kitchen back and left cabinet run.
 let k=group(inner1,-3.52,0,-4.78);
 box(k,M.walnut,-.05,.48,-.50,4.04,.92,.76);box(k,M.marble,-.05,.97,-.50,4.14,.10,.84);
 for(let i=0;i<5;i++){let x=-1.65+i*.77;box(k,M.darkwood,x,.45,-.096,.70,.77,.045);box(k,M.gold,x,.66,-.063,.20,.028,.025);box(k,M.wood,x,1.91,-.76,.73,.68,.39);box(k,M.walnut,x,1.91,-.53,.68,.62,.045);box(k,M.gold,x+.19,1.70,-.49,.024,.20,.025)}
 box(k,M.black,-.72,1.035,-.48,.67,.045,.49);for(let a of [-1,1])for(let b of [-1,1])ring(k,M.steel,-.72+a*.16,1.066,-.48+b*.12,.095,.014);
 box(k,M.steel,.81,1.025,-.45,.72,.05,.49);box(k,M.darkwood,.81,1.054,-.45,.56,.018,.34);beam(k,M.steel,[.92,1.04,-.72],[.92,1.30,-.72],.018);beam(k,M.steel,[.92,1.30,-.72],[.92,1.30,-.51],.018);let fridge=group(inner1,-5.34,0,-3.85);fridge.rotation.y=Math.PI/2;box(fridge,M.steel,0,1.10,0,.76,2.18,.80);box(fridge,M.black,0,1.22,.408,.76,.035,.021);box(fridge,M.steel,0,1.67,.421,.72,.91,.038);box(fridge,M.steel,0,.60,.421,.72,1.12,.038);box(fridge,M.black,.23,1.42,.45,.035,.57,.038);box(fridge,M.black,.23,.83,.45,.035,.35,.038);
 box(k,M.lamp,-.08,1.55,-.56,3.84,.03,.05,false);glow(k,-.2,1.25,-.30,3.0);point(k,-.1,1.9,-.2,1.9,5);
 // Pot, cutting board, fruit and kettle.
 cyl(k,M.steel,-.72,1.16,-.48,.16,.20);cyl(k,M.black,-.72,1.275,-.48,.17,.035);beam(k,M.black,[-.84,1.16,-.48],[-1.05,1.16,-.48],.025);box(k,M.wood,.02,1.045,-.4,.46,.035,.31);for(let i=0;i<5;i++)oval(k,koiM[i%3],.02+rf(-.13,.13),1.10,-.4+rf(-.08,.08),.055,.05,.049);plant(k,-1.79,1.03,-.5,.51);let cook=character(k,-.55,0,.53,Math.PI,'stand',true,1.04);moving.push(t=>{cook.arms[0].rotation.x=.15+.13*Math.sin(t*2);cook.arms[1].rotation.x=.12*Math.sin(t*3.1);cook.head.rotation.y=.06*Math.sin(t*1.12);cook.g.rotation.z=.015*Math.sin(t*1.5)});let stir=beam(k,M.wood,[-.71,1.21,-.48],[-.50,1.52,-.40],.018);stir.userData.dynamic=true;moving.push(t=>{stir.rotation.z=.18*Math.sin(t*2.3)});
 // Dining area, living room, decorative objects.
 dining(inner1,-2.8,-.90);
 rug(inner1,-3.05,3.14,4.9,3.65);let sg=sofa(inner1,-1.75,3.28,Math.PI/2,2.9);tv(inner1,-5.42,3.04,2.43,Math.PI/2);coffeeTable(inner1,-3.57,3.30,1.65,.95);plant(inner1,-5.25,0,4.95,.8);plant(inner1,-5.18,0,.96,.73);let seated=character(sg,0,.10,-.09,Math.PI,'sit',false,1.02);seated.g.scale.set(1.17,1.045,1.12);moving.push(t=>{seated.head.rotation.y=.11*Math.sin(t*.72);seated.head.rotation.z=.025*Math.sin(t*1.9);seated.arms[0].rotation.x=.10*Math.sin(t*.95)});
 lamp(inner1,-5.46,0,1.45,true);sconce(inner1,-5.82,1.75,1.3,Math.PI/2);
 // Staircase curved upward, walnut wood treads and metal handrail.
 const stair=group(inner1,.23,0,-3.86), count=15,rad=1.38;let spine=[];
 for(let i=0;i<count;i++){let a=-Math.PI*.88+i*Math.PI*1.05/(count-1),h=.14+i*.205,x=Math.cos(a)*rad,z=Math.sin(a)*rad;let step=box(stair,M.wood,x,h,z,1.00,.17,.49);step.rotation.y=-a;let ox=Math.cos(a)*(rad+.45),oz=Math.sin(a)*(rad+.45);beam(stair,M.black,[ox,h,oz],[ox,h+.93,oz],.023);spine.push(new T.Vector3(ox,h+.94,oz));}
 let curve=new T.CatmullRomCurve3(spine);let rail=new T.Mesh(new T.TubeGeometry(curve,48,.043,8,false),M.black);stair.add(rail);plant(inner1,.40,0,-3.5,.91);oval(inner1,M.lamp,.84,.25,-3.2,.22,.22,.22);glow(inner1,.84,.29,-3.2,1.4);point(inner1,.75,1.65,-3.5,1.1,4.5);
 // Two bedrooms and bathroom.
 bed(inner1,3.97,-1.20,2.02,2.72);dresser(inner1,5.16,-2.72,.80,.46);lamp(inner1,5.16,.92,-2.72);wardrobe(inner1,2.28,.36,.92,Math.PI);plant(inner1,5.25,.0,.31,.58);
 
 for(let i=0;i<3;i++){let cb=bed(inner1,2.54+i*1.19,4.28,1.02,2.27,Math.PI);if(i===1){let sleeper=group(cb);sleeper.userData.dynamic=true;const pajamas=mat('#a4b9ce',.87),blanket=M.taupe;

   let sleepingHead=group(sleeper,0,.895,-.80);sleepingHead.rotation.x=-Math.PI/2;sleepingHead.scale.setScalar(.76);
   mesh(childHeadGeo,M.skin2,sleepingHead,0,0,0);hairCap(sleepingHead,hairSoft,'short');
   for(let q of [-1,1]){oval(sleepingHead,M.skin2,q*.13,-.014,0,.014,.027,.019);let shut=oval(sleepingHead,browShade,q*.045,.019,.115,.025,.004,.007);shut.rotation.z=-q*.05;}
   oval(sleepingHead,M.skin2,0,-.025,.129,.012,.018,.015);oval(sleepingHead,lipShade,0,-.080,.117,.023,.006,.008);
   // Rounded shoulders and the visible top part of pyjamas above a voluminous duvet.
   oval(sleeper,pajamas,0,.765,-.45,.195,.125,.26);oval(sleeper,M.skin2,.184,.776,-.44,.044,.049,.095);
   let cover=oval(sleeper,blanket,0,.77,.19,.398,.18,.63);
   moving.push(t=>{cover.scale.y=.18+.004*Math.sin(t*1.8);});}}


 dresser(inner1,3.82,1.49,1.53,.48);lamp(inner1,3.55,.92,1.49);plant(inner1,2.15,0,1.38,.70);
 bathroom(inner1,3.84,-4.64,3.75,2.32);plant(inner1,-1.22,0,5.45,.7);plant(inner1,1.04,0,5.45,.7);
 // Floor 2: open study, lounge, suite, storage, bath and balcony.
 box(f2,M.plaster,0,.05,0,11.9,.26,12.1);box(f2,M.tile,0,.18,0,11.65,.08,11.83);
 let inner2=group(f2,0,.22,0),cut2=group(inner2);cutawayGroups.push(cut2);cut2.userData.dynamic=true;wallH(cut2,-5.98,-5.95,5.95,2.05);wallV(cut2,-5.95,-5.98,5.95,1.55);wallV(cut2,5.95,-5.98,5.95,1.55);wallH(inner2,4.55,-5.95,.45,.65);wallH(inner2,3.15,1.98,2.22,.65);wallH(inner2,3.15,3.86,5.95,.65);balconyDoor(inner2,3.04,3.15);railing(inner2,2.05,5.96,7.72,0,.0);railing(inner2,5.95,5.24,1.40,Math.PI/2,0);railing(inner2,-5.95,5.24,1.40,Math.PI/2,0);
 let desk=table(inner2,-3.30,0,3.48,2.4,1.06,.81,M.wood);box(desk,M.black,.13,.91,-.02,.72,.05,.48);let laptop=box(desk,M.black,.13,1.17,-.23,.72,.47,.035);laptop.rotation.x=-.18;let lapScreen=box(desk,mat('#96bfcd',.42,0,{emissive:'#6f9db2',emissiveIntensity:.5}),.13,1.17,-.206,.65,.40,.008,false);lapScreen.rotation.x=-.18;box(desk,M.marble,.13,.949,.012,.62,.015,.34);for(let i=0;i<5;i++)box(desk,M.black,.13,.964,-.095+i*.045,.54,.007,.013);cyl(desk,M.white,-.66,.94,-.05,.09,.17);chair(inner2,-3.3,4.25,0);let worker=character(inner2,-3.27,.06,4.14,Math.PI,'sit',true,1.03);moving.push(t=>{worker.arms.forEach((a,i)=>a.rotation.x=.11*Math.sin(6.4*t+i*2));worker.head.rotation.x=.07+.03*Math.sin(t*1.1)});
 rug(inner2,-3.14,-.36,4.65,3.56);let upstairsSofa=sofa(inner2,-2.1,-.58,Math.PI/2,2.6);tv(inner2,-5.46,-.66,2.1,Math.PI/2);coffeeTable(inner2,-3.85,-.48,1.34,.82,true);let watcher=character(upstairsSofa,0,.11,-.10,Math.PI,'sit',false,1);moving.push(t=>{watcher.head.rotation.y=.10*Math.sin(t*.66);watcher.arms[1].rotation.x=.12*Math.sin(t*1.2)});
 bed(inner2,1.78,-3.58,2.52,2.78);dresser(inner2,.12,-4.85,.73,.5);lamp(inner2,.12,.92,-4.85);dresser(inner2,3.47,-4.85,.76,.50);lamp(inner2,3.47,.92,-4.85);wardrobe(inner2,5.17,-4.25,1.8,-Math.PI/2);wardrobe(inner2,-1.56,-5.52,1.35,0);box(inner2,M.marble,1.65,.035,-1.75,3.2,.025,.92);plant(inner2,5.20,-.01,-2.55,.8);
 wallV(inner2,2.55,-1.47,.54,1.45);wallV(inner2,2.55,1.78,2.55,1.45);wallH(inner2,-1.47,2.55,5.95,1.48);wallH(inner2,2.55,2.55,5.95,1.48);door(inner2,2.55,.60,-Math.PI/2,true);bathroom(inner2,4.18,.53,3.05,3.5);
 dresser(inner2,-5.26,3.97,1.25,.45,Math.PI/2);
 chair(inner2,3.1,5.25,-Math.PI/2);chair(inner2,4.8,5.25,Math.PI/2);let bt=table(inner2,3.96,0,5.22,.68,.47,.52,M.marble);bouquet(bt,0,.58,0,.65);plant(inner2,5.41,0,5.63,.65);plant(inner2,-4.78,0,5.37,.67);
 // Art on walls; warm accents.
 function art(p,x,y,z,w,h,r=0){let g=group(p,x,y,z);g.rotation.y=r;box(g,M.walnut,0,0,0,w,h,.045);box(g,M.white,0,0,.026,w-.09,h-.09,.018);oval(g,M.cloth,0,0,.046,w*.20,h*.25,.012,false);return g}

 art(inner1,-5.81,1.18,.02,1.46,.80,Math.PI/2);art(inner2,1.79,1.54,-5.86,1.38,.88,0);
 art(inner2,-2.95,1.55,-5.86,1.25,.75);art(inner1,3.96,1.50,-3.13,1.12,.56);sconce(inner2,-5.82,1.72,1.06,Math.PI/2);point(inner2,-2.4,2.6,-1.0,1.6,7);
 // Upper and lower complete exterior walls, dark glass windows, roof and fascia.
 function fullWallLevel(p,y){let level=group(p,0,y,0);wallH(level,-5.98,-5.95,5.95,2.95);wallV(level,-5.95,-5.98,5.95,2.95);glassPoolSide(level,5.95,-5.98,5.95);wallH(level,5.95,-5.95,-.88,.8);wallH(level,5.95,.88,5.95,.80);windowPanel(level,-3.40,5.94,4.55,1.63,0,.8);windowPanel(level,3.57,5.94,4.72,1.63,0,.8);box(level,M.plaster,0,2.70,5.95,11.9,.57,.18);for(let x of [-5.95,-.86,.86,5.95])box(level,M.plaster,x,1.52,5.95,.19,2.96,.18);return level}

 fullWallLevel(facade,.22);
 const upper=group(facade,0,3.46,0);
 wallH(upper,-5.98,-5.95,5.95,2.95);wallV(upper,-5.95,-5.98,5.95,2.95);glassPoolSide(upper,5.95,-5.98,3.15);
 // Left volume continues to the facade; right volume is set back a bay for the terrace.
 wallH(upper,5.95,-5.95,1.98,.72);windowPanel(upper,-2.0,5.94,7.65,1.66,0,.75);box(upper,M.plaster,-1.98,2.71,5.95,7.95,.53,.18);
 box(upper,M.plaster,-5.95,1.50,5.95,.20,2.9,.2);box(upper,M.plaster,1.98,1.50,5.95,.20,2.9,.2);
 wallV(upper,1.98,3.15,5.95,1.08);windowPanel(upper,1.98,4.52,2.72,1.53,Math.PI/2,1.08);
 wallH(upper,3.15,1.98,2.22,.70);wallH(upper,3.15,3.86,5.95,.70);windowPanel(upper,4.91,3.15,1.93,1.75,0,.71);balconyDoor(upper,3.04,3.15);box(upper,M.plaster,3.96,2.70,3.15,3.98,.55,.18);
 railing(upper,4.0,5.95,3.93,0,0);railing(upper,5.95,4.55,2.79,Math.PI/2,0);
 // L-shaped parapet and stepped roof. No roof covers the front-right terrace.
 const roofShape=()=>{const sh=new T.Shape();sh.moveTo(-6.13,-6.16);sh.lineTo(6.13,-6.16);sh.lineTo(6.13,3.30);sh.lineTo(2.12,3.30);sh.lineTo(2.12,6.16);sh.lineTo(-6.13,6.16);sh.closePath();return sh;};
 // Shape coordinates are in XZ; rotate geometry to horizontal with Z preserved.
 const rg=new T.ExtrudeGeometry(roofShape(),{depth:.23,bevelEnabled:false});rg.rotateX(Math.PI/2);
 let slab=new T.Mesh(rg,M.roof);slab.position.y=6.77;slab.castShadow=slab.receiveShadow=true;roof.add(slab);
 for(let [x,z,w,d] of [[0,-6.15,12.27,.19],[-6.06,0,.19,12.36],[6.06,-1.42,.19,9.46],[-1.99,6.12,8.15,.19],[2.12,4.70,.19,2.86],[4.12,3.31,4.05,.19]])box(roof,M.trim,x,6.98,z,w,.42,d);
 box(roof,M.darkwood,-3.85,7.12,-3.60,3.65,.08,3.3);for(let a of [-1,1])for(let b of [-1,1])box(roof,M.black,-3.85+a*.8,7.19,-3.6+b*.75,1.48,.05,1.38);

 // lights at entrance and garden.
 point(ground,0,1.55,6.55,1.4,5.5);point(ground,9.1,2.6,2.0,1.25,6);point(ground,9.1,.36,-3.25,.75,3.3);point(ground,-4.8,2.3,-9.5,.8,6);sconce(inner1,-1.15,1.38,5.86);sconce(inner1,1.15,1.38,5.86);
 // Set interactive room pick targets, invisible but raycast via ground-plane projection.
 for(const r of allRooms){let level=rooms['2'].includes(r)?'2':rooms['1'].includes(r)?'1':'outside';let p=level==='2'?f2:level==='1'?f1:ground;let hit=box(p,new T.MeshBasicMaterial({visible:false}),r.pos[0],.25,r.pos[2],r.size[0],.06,r.size[1],false);hit.userData.room=r.id;picks.push({mesh:hit,level});}
 
 // Instance repeated architectural meshes per floor without changing their appearance.
 // Animated people, plants, koi, laundry and moving props stay individually addressable.
 function batchStatic(root){
  root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),sets=new Map();
  const visit=(obj,skip=false)=>{skip=skip||obj.userData.dynamic;if(skip)return;
   if(obj.isMesh&&!obj.isInstancedMesh&&obj.geometry&&obj.material&&!Array.isArray(obj.material)&&!obj.material.transparent&&obj.material.visible!==false&&obj.geometry.isBufferGeometry){
    const key=obj.geometry.uuid+'|'+obj.material.uuid+'|'+obj.castShadow+'|'+obj.receiveShadow;
    if(!sets.has(key))sets.set(key,[]);sets.get(key).push(obj);
   }
   for(const child of obj.children)visit(child,skip);
  };visit(root);
  for(const entries of sets.values()){if(entries.length<4)continue;const o=entries[0], inst=new T.InstancedMesh(o.geometry,o.material,entries.length),mx=new T.Matrix4();
   entries.forEach((m,i)=>{mx.multiplyMatrices(inv,m.matrixWorld);inst.setMatrixAt(i,mx);});
   inst.castShadow=o.castShadow;inst.receiveShadow=o.receiveShadow;inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=false;
   root.add(inst);entries.forEach(m=>m.parent.remove(m));
  }
 }

 function batchInstances(root){
  root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(root.matrixWorld).invert(),sets=new Map();
  function visit(o,dynamic=false){if(dynamic||o.userData.dynamic)return;if(o.isInstancedMesh&&o.material&&!o.material.transparent){let key=o.geometry.uuid+'|'+o.material.uuid+'|'+o.castShadow+'|'+o.receiveShadow;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(o)}o.children.forEach(c=>visit(c,false));}
  visit(root);
  for(let entries of sets.values()){if(entries.length<2)continue;let o=entries[0],n=entries.reduce((a,m)=>a+m.count,0),inst=new T.InstancedMesh(o.geometry,o.material,n),local=new T.Matrix4(),matr=new T.Matrix4(),final=new T.Matrix4(),i=0;for(let m of entries){local.multiplyMatrices(inv,m.matrixWorld);for(let k=0;k<m.count;k++){m.getMatrixAt(k,matr);final.multiplyMatrices(local,matr);inst.setMatrixAt(i++,final);}}
   inst.castShadow=o.castShadow;inst.receiveShadow=o.receiveShadow;inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=false;root.add(inst);entries.forEach(m=>m.parent.remove(m));}
 }
 [ground,f1,f2,facade,roof].forEach(r=>{batchStatic(r);batchInstances(r)});

 function fit(){let w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();if(!selectedRoom)goal.distance=homeDistance();}window.addEventListener('resize',fit);fit();
 has3D=true;setFloor('1',true);changeMode();setupPointer();frame(0);
}
function homeDistance(){let a=innerWidth/innerHeight;return a<.83?Math.min(72,40/a):a<1.2?43:36;}
function setFloor(f,instant=false){currentFloor=f;if(poolCanopy?.userData.glassRoof)poolCanopy.userData.glassRoof.visible=true;if(!has3D){let image=$('fallback').querySelector('img');if(image){image.src='preview-'+f+'.jpg';image.alt='Render model rumah '+(f==='whole'?'utuh':'lantai '+f);image.onerror=()=>{image.onerror=null;image.src='preview-1.jpg';image.alt='Render model rumah';};}}selectedRoom=null;document.querySelectorAll('[data-floor]').forEach(b=>b.classList.toggle('selected',b.dataset.floor===f));if(has3D){f1.visible=f!=='2';f2.visible=f!=='1';f2.position.y=f==='whole'?3.24:0;facade.visible=roof.visible=f==='whole';cutawayGroups.forEach(g=>g.visible=f!=='whole');goal.x=0;goal.y=f==='whole'?2.3:.7;goal.z=.30;goal.distance=homeDistance();goal.yaw=.09;goal.pitch=f==='whole'?.72:.88;if(instant){yaw=goal.yaw;pitch=goal.pitch;distance=goal.distance;Object.assign(target,{x:goal.x,y:goal.y,z:goal.z})}}renderRooms();renderLabels();$('roomLevel').textContent=f==='whole'?'RUMAH UTUH':f==='2'?'LANTAI 2':'LANTAI 1';$('roomTitle').textContent=f==='whole'?'Arsitektur keseluruhan':f==='2'?'Ruang pribadi & kreativitas':'Rumah yang terasa hidup.';$('roomDesc').textContent=f==='whole'?'Putar rumah untuk melihat fasad, kanopi kaca, taman, dua lantai dan atap. Pilih lantai untuk melihat bagian dalam.':f==='2'?'Ruang kerja, ruang santai, kamar utama, kamar mandi dan balkon. Ketuk ruang untuk tur lebih dekat.':'Ruang tamu, dapur, kamar, taman dan kolam. Pilih ruangan untuk melihat detail serta kegiatan yang berlangsung.';}
function renderRooms(){let a=currentFloor==='whole'?rooms.outside:currentFloor==='2'?rooms['2']:[...rooms['1'],...rooms.outside];$('rooms').replaceChildren();a.forEach(r=>{let b=document.createElement('button');b.textContent=r.name;b.classList.toggle('selected',selectedRoom===r.id);b.addEventListener('click',()=>focus(r.id));let s=document.createElement('span');s.textContent=r.icon;b.appendChild(s);$('rooms').appendChild(b);});}
function focus(id){let r=roomMap[id];if(!r)return;let level=rooms['2'].includes(r)?'2':rooms['1'].includes(r)?'1':'outside';if(level!=='outside'&&currentFloor!==level)setFloor(level);selectedRoom=id;if(poolCanopy?.userData.glassRoof)poolCanopy.userData.glassRoof.visible=id!=='pool';renderRooms();renderLabels();$('details').classList.remove('closed');$('toggleDetails').textContent='−';$('roomLevel').textContent=level==='outside'?'AREA LUAR':level==='2'?'LANTAI 2':'LANTAI 1';$('roomTitle').textContent=r.name;$('roomDesc').textContent=r.desc;if(has3D){goal.x=r.pos[0];goal.z=r.pos[2];goal.y=.75;goal.distance=Math.max(8.8,Math.max(...r.size)*1.55)*(innerWidth/innerHeight<.75?1.37:1);goal.pitch=id==='pool'?.32:.64;goal.yaw=id==='garage'?-.12:id==='pool'?.12:id==='kitchen'?.15:yaw;if(id==='pool'){goal.distance=innerWidth/innerHeight<.75?12.6:10.4;goal.pitch=innerWidth/innerHeight<.75?.18:.23;goal.y=.68;}};if(!has3D&&id==='pool'){let im=$('fallback').querySelector('img');if(im){im.src='preview-pool.jpg';im.onerror=()=>{im.onerror=null;im.src='preview-1.jpg';};}}toast('Menjelajahi '+r.name);}
function renderLabels(){let wrap=$('labels');wrap.replaceChildren();labelEls=[];if(!has3D)return;let a=currentFloor==='whole'?rooms.outside:currentFloor==='2'?rooms['2']:[...rooms['1'],...rooms.outside];a.forEach(r=>{let b=document.createElement('button');b.className='label';b.textContent=r.name;b.classList.toggle('selected',selectedRoom===r.id);b.addEventListener('click',e=>{e.stopPropagation();focus(r.id)});wrap.appendChild(b);labelEls.push({el:b,r});});}
function updateLabels(){const w=innerWidth,h=innerHeight,p=new THREE.Vector3(),seen=[];for(let {el,r} of labelEls){if(!started||selectedRoom&&selectedRoom!==r.id){el.style.display='none';continue;}let y=1.13;if(r.id==='pool'||r.id==='garage')y=3.75;else if(r.id==='garden')y=1.0;else if(r.id==='front')y=.9;else if(r.id==='stairs')y=2.45;else if(r.id==='laundry')y=2.10;else if(r.id==='bed1'||r.id==='bed2'||r.id==='suite')y=1.0; p.set(r.pos[0],y,r.pos[2]);p.project(camera);let x=(p.x*.5+.5)*w,yy=(-p.y*.5+.5)*h;let bad=p.z>1||p.z<0||x<55||x>w-55||yy<115||yy>h-(w<720?220:85);if(!selectedRoom&&w<720){if(seen.some(q=>Math.abs(q[0]-x)<95&&Math.abs(q[1]-yy)<30))bad=true;}if(bad){el.style.display='none';continue;}el.style.display='block';el.style.left=x+'px';el.style.top=yy+'px';seen.push([x,yy]);}}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function setupPointer(){let el=renderer.domElement,pts=new Map(),origin=null,dragged=false,pinch=0;
 const span=()=>{const a=[...pts.values()];return Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);};
 el.addEventListener('pointerdown',e=>{pts.set(e.pointerId,{x:e.clientX,y:e.clientY});try{el.setPointerCapture(e.pointerId)}catch{}if(pts.size===1){origin=[e.clientX,e.clientY];dragged=false;}else{dragged=true;pinch=span();}});
 el.addEventListener('pointermove',e=>{let p=pts.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size>1){let q=span();if(pinch>3)goal.distance=clamp(goal.distance*pinch/q,4,85);pinch=q;dragged=true;}else{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>5)dragged=true;if(dragged){goal.yaw-=dx*.007;goal.pitch=clamp(goal.pitch+dy*.007,.14,1.47);}}});
 function up(e){if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size===0){if(!dragged&&origin&&e.type==='pointerup'){let rc=new THREE.Raycaster(),v=new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);rc.setFromCamera(v,camera);let plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.25),hit=new THREE.Vector3();if(rc.ray.intersectPlane(plane,hit)){let available=currentFloor==='whole'?rooms.outside:currentFloor==='2'?rooms['2']:[...rooms['1'],...rooms.outside];let r=available.find(r=>Math.abs(hit.x-r.pos[0])<r.size[0]/2&&Math.abs(hit.z-r.pos[2])<r.size[1]/2);if(r)focus(r.id)}}origin=null;pinch=0;}else if(pts.size===1){const q=[...pts.values()][0];origin=[q.x,q.y];pinch=0;dragged=true;}}
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('lostpointercapture',up);
 el.addEventListener('wheel',e=>{e.preventDefault();goal.distance=clamp(goal.distance*Math.exp(e.deltaY*.001),4,85);},{passive:false});el.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')goal.yaw+=.18;else if(e.key==='ArrowRight')goal.yaw-=.18;else if(e.key==='ArrowUp')goal.pitch=clamp(goal.pitch+.14,.14,1.47);else if(e.key==='ArrowDown')goal.pitch=clamp(goal.pitch-.14,.14,1.47);else if(e.key==='+')goal.distance=clamp(goal.distance*.85,4,85);else if(e.key==='-')goal.distance=clamp(goal.distance*1.18,4,85);else return;e.preventDefault();});
}
let labelsTick=0;
function frame(now){requestAnimationFrame(frame);const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(document.body.classList.contains&&document.body.classList.contains('photo-mode'))return;if(started&&running)elapsed+=dt;
 if(started&&running){moving.forEach(fn=>fn(elapsed));waterTex.forEach(m=>{m.offset.x=elapsed*.018;m.offset.y=elapsed*.012;});}
 const t=1-Math.pow(.78,dt*60||1);yaw+=(goal.yaw-yaw)*t;pitch+=(goal.pitch-pitch)*t;distance+=(goal.distance-distance)*t;target.x+=(goal.x-target.x)*t;target.y+=(goal.y-target.y)*t;target.z+=(goal.z-target.z)*t;
 camera.position.set(target.x+Math.sin(yaw)*Math.cos(pitch)*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(target.x,target.y,target.z);renderer.render(scene,camera);if(++labelsTick%3===0)updateLabels();
}
document.querySelectorAll('[data-floor]').forEach(b=>b.addEventListener('click',()=>setFloor(b.dataset.floor)));
document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{let d=b.dataset.dir;if(d==='left')goal.yaw+=.25;if(d==='right')goal.yaw-=.25;if(d==='up')goal.pitch=clamp(goal.pitch+.16,.14,1.47);if(d==='down')goal.pitch=clamp(goal.pitch-.16,.14,1.47)}));
$('day').onclick=()=>{night=!night;$('day').textContent=night?'☀':'☾';if(has3D)changeMode();toast(night?'Suasana sore menuju malam':'Suasana siang')};
$('play').onclick=()=>{running=!running;$('play').textContent=running?'Ⅱ':'▶';$('activityText').textContent=running?'Animasi penghuni aktif':'Animasi dijeda';$('activityDot').style.background=running?'#afd2a4':'#a9a697'};
$('reset').onclick=()=>setFloor(currentFloor);$('zoomIn').onclick=()=>{goal.distance=clamp(goal.distance*.83,4,85)};$('zoomOut').onclick=()=>{goal.distance=clamp(goal.distance*1.2,4,85)};
$('fullscreen').onclick=()=>{if(document.fullscreenElement){document.exitFullscreen?.();}else if(document.documentElement.requestFullscreen){document.documentElement.requestFullscreen().catch(()=>toast('Layar penuh tidak tersedia'));}else toast('Gunakan mode layar penuh browser');};
$('toggleDetails').onclick=()=>{let c=$('details').classList.toggle('closed');$('toggleDetails').textContent=c?'+':'−'};
$('start').onclick=()=>{started=true;$('intro').classList.add('hide');setTimeout(()=>$('intro').hidden=true,500);if(innerWidth<720){$('details').classList.add('closed');$('toggleDetails').textContent='+';}toast(has3D?'Geser satu jari, cubit dua jari':'Mode pratinjau gambar');};
window.addEventListener('load',()=>{try{init();$('start').disabled=false;$('start').textContent='Ketuk untuk mulai';}catch(e){console.error(e);has3D=false;$('activityText').textContent='Tampilan render statis';$('activityDot').style.background='#a9a697';document.body.classList.add('fallback');$('fallback').hidden=false;$('scene').hidden=true;$('start').disabled=false;$('start').textContent='Lihat pratinjau & ruangan';setFloor('1');}});
