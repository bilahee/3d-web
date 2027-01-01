(() => {
 const stage=document.getElementById('stage'), loading=document.getElementById('loading');
 const replay=document.getElementById('replay'), pause=document.getElementById('pause'), reset=document.getElementById('reset');
 const embedded=document.documentElement.classList.contains('embedded');
 const fail=(err)=>{
  console.error(err);loading.hidden=false;loading.textContent='';
  loading.classList.add('still-fallback');
  const img=document.createElement('img');img.src='preview.jpg';img.alt='Rendered preview of the Daisy at the Desk 3D room';loading.appendChild(img);
  if(!embedded){const p=document.createElement('p');p.textContent='Still preview · Interactive 3D requires WebGL. Try this page on another browser or device.';loading.appendChild(p)}
 };
 try{
  const T=window.THREE;
  if(!T||!T.GLTFLoader||!T.OrbitControls)throw Error('3D libraries unavailable');
  const scene=new T.Scene();scene.background=new T.Color(0x232a38);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
  renderer.setPixelRatio(Math.min(devicePixelRatio,embedded?1.2:1.6));
  renderer.shadowMap.enabled=!embedded;renderer.shadowMap.type=T.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);
  const camera=new T.PerspectiveCamera(40,1,.1,100);
  const controls=new T.OrbitControls(camera,renderer.domElement);
  controls.target.set(0,1.6,-.4);controls.enableDamping=true;controls.dampingFactor=.08;
  controls.minDistance=5;controls.maxDistance=23;controls.minPolarAngle=.2;controls.maxPolarAngle=1.53;controls.enablePan=!embedded;
  controls.enableZoom=!embedded;
  const hemi=new T.HemisphereLight(0xdfe6ff,0x4a3c34,.65);scene.add(hemi);
  const sun=new T.DirectionalLight(0xfff1dd,.65);sun.position.set(3,6,4);sun.castShadow=!embedded;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=3;sun.shadow.normalBias=.02;sun.shadow.bias=-.001;
  sun.shadow.camera.left=-6;sun.shadow.camera.right=6;sun.shadow.camera.top=6;sun.shadow.camera.bottom=-6;scene.add(sun);
  const warm=new T.PointLight(0xffc777,.7,5);warm.position.set(-2.7,2.4,1.6);scene.add(warm);
  const screen=new T.PointLight(0x8cc4ff,.6,3);screen.position.set(0,2.2,-.9);scene.add(screen);
  function fit(){
    const w=stage.clientWidth||320,h=stage.clientHeight||300;
    renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  function resetView(){
    controls.target.set(0,1.6,-.4);
    const r=Math.min(18,Math.max(10.8,10.1/camera.aspect));
    const a=.78,h=.37;
    camera.position.set(Math.sin(a)*Math.cos(h)*r,1.6+Math.sin(h)*r,Math.cos(a)*Math.cos(h)*r);
    controls.update();
  }
  fit();resetView();if(window.ResizeObserver)new ResizeObserver(fit).observe(stage);else addEventListener('resize',fit);
  let mixer,action,model,wallBack=[],wallLeft=[],paused=false,last=0;
  const clock=new T.Clock();
  async function getModel(){
    const res=await fetch('room.glb.gz');if(!res.ok)throw Error('3D model unavailable');
    const bytes=await res.arrayBuffer();
    const head=new Uint8Array(bytes,0,4);
    if(head[0]===103&&head[1]===108&&head[2]===84&&head[3]===70)return bytes;
    if(!window.DecompressionStream)throw Error('This browser does not support compressed models');
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(stream).arrayBuffer();
  }
  getModel().then(data=>new Promise((resolve,reject)=>new T.GLTFLoader().parse(data,'',resolve,reject))).then(g=>{
    model=g.scene;
    const lights=[];model.traverse(o=>{if(o.isLight)lights.push(o);if(o.isMesh){o.castShadow=!embedded;o.receiveShadow=!embedded}});
    lights.forEach(o=>{if(o.parent)o.parent.remove(o)});
    // Preserve the original cutaway walls and their decorations when orbiting.
    wallBack=model.children.filter(o=>o.position.z<-2.5);
    wallLeft=model.children.filter(o=>o.position.x<-3.2);
    scene.add(model);
    if(!g.animations.length)throw Error('Animation missing');
    mixer=new T.AnimationMixer(model);action=mixer.clipAction(g.animations[0]);action.setLoop(T.LoopRepeat,Infinity);action.play();
    replay.disabled=pause.disabled=reset.disabled=false;
    replay.onclick=()=>{paused=false;pause.textContent='Pause';action.reset().play();};
    pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Play':'Pause'};
    reset.onclick=resetView;
    loading.hidden=true;stage.dataset.ready='true';stage.dataset.animation=g.animations[0].name;
    renderer.setAnimationLoop(now=>{
      if(now-last<1000/30)return;last=now;
      const dt=Math.min(.15,clock.getDelta());controls.update();
      if(!paused)mixer.update(dt);
      wallBack.forEach(o=>o.visible=camera.position.z>-2.8);
      wallLeft.forEach(o=>o.visible=camera.position.x>-3.3);
      renderer.render(scene,camera);
    });
  }).catch(fail);
 }catch(err){fail(err)}
})();