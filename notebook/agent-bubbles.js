/* 95 bubbles = 95,000 agents. Locally hosted Three.js, loaded near this section. */
(() => {
 'use strict';
 const host=document.querySelector('[data-agent-bubbles]');if(!host)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,loading=false,disposed=false,api=null;
 async function mount(){
  if(loading||api||disposed)return;loading=true;
  try{
   const THREE=await import('./vendor/three/three.module.min.js');
   const {RoomEnvironment}=await import('./vendor/three/RoomEnvironment.js');
   if(disposed)return;
   const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0x000000,0);
   renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
   const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-2.4,2.4,2,-2,.1,30);
   camera.position.set(0,.2,8);camera.lookAt(0,0,0);
   const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment(),env=pmrem.fromScene(room,.02);
   scene.environment=env.texture;room.dispose();pmrem.dispose();
   scene.add(new THREE.HemisphereLight(0xffffff,0x4b695b,2));
   const keyLight=new THREE.DirectionalLight(0xffffff,3);keyLight.position.set(-3,5,5);scene.add(keyLight);
   const geometry=new THREE.SphereGeometry(1,24,16);
   const material=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.26,metalness:.14,clearcoat:.65,clearcoatRoughness:.2,envMapIntensity:.65});
   const spheres=new THREE.InstancedMesh(geometry,material,95);
   spheres.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
   spheres.frustumCulled=false;scene.add(spheres);
   const points=[];
   for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++){
    if((x+y+z)%2===0)points.push(new THREE.Vector3(x*.36,y*.36,z*.36));
   }
   points.sort((a,b)=>a.lengthSq()-b.lengthSq());
   points.forEach(p=>p.applyEuler(new THREE.Euler(.27,.36,-.16)));
   const bodies=points.slice(0,95).map((p,i)=>({p:p.clone().multiplyScalar(1.2),home:p.clone().multiplyScalar(1.2),v:new THREE.Vector3(),r:.23+(i%5)*.007}));
   const palette=[0xe5efe5,0xd6e6d8,0xf3f2e8,0x34745a,0xbed88c];
   for(let i=0;i<95;i++)spheres.setColorAt(i,new THREE.Color(palette[i%5===3?3:i%11===0?4:i%3]));
   spheres.instanceColor.needsUpdate=true;
   const dummy=new THREE.Object3D(),target=new THREE.Vector3(),separation=new THREE.Vector3();
   const pointer=new THREE.Vector3(100,100,1.2);let pointerInside=false,raf=0,last=0,quiet=0,framesLeft=180;
   function matrices(){
    bodies.forEach((b,i)=>{
     dummy.position.copy(b.p);dummy.quaternion.identity();dummy.scale.setScalar(b.r);dummy.updateMatrix();spheres.setMatrixAt(i,dummy.matrix);
    });
    spheres.instanceMatrix.needsUpdate=true;
   }
   function physics(dt){
    for(const b of bodies){
     target.copy(b.home).multiplyScalar(pointerInside?1.65:1).sub(b.p);b.v.addScaledVector(target,.012*dt);
     if(pointerInside){separation.copy(b.p).sub(pointer);separation.z*=.35;const distance=separation.length();if(distance>0&&distance<1.45)b.v.addScaledVector(separation,.035*(1.45-distance)/distance*dt);}
     b.v.multiplyScalar(Math.pow(.86,dt));b.p.addScaledVector(b.v,dt);
     const bx=Math.max(.5,camera.right-b.r-.08),by=2.55-b.r-.08;
     if(Math.abs(b.p.x)>bx){b.p.x=Math.sign(b.p.x)*bx;b.v.x*= -.2;}
     if(Math.abs(b.p.y)>by){b.p.y=Math.sign(b.p.y)*by;b.v.y*= -.2;}
    }
    for(let pass=0;pass<2;pass++)for(let i=0;i<95;i++)for(let j=i+1;j<95;j++){
     const a=bodies[i],b=bodies[j];separation.copy(b.p).sub(a.p);const distance=separation.length(),limit=a.r+b.r+.008;
     if(distance>0&&distance<limit){separation.multiplyScalar(1/distance);const correction=(limit-distance)*.5;a.p.addScaledVector(separation,-correction);b.p.addScaledVector(separation,correction);
      const speed=b.v.dot(separation)-a.v.dot(separation);if(speed<0){a.v.addScaledVector(separation,speed*.55);b.v.addScaledVector(separation,-speed*.55);}
     }
    }
   }
   function draw(){matrices();renderer.render(scene,camera);}
   function stop(){cancelAnimationFrame(raf);raf=0;last=0;}
   function tick(time){
    raf=0;if(disposed||!visible||document.hidden)return;
    const dt=last?Math.min(1.5,(time-last)/(1000/60)):1;last=time;physics(dt);draw();
    quiet=pointerInside||bodies.some(b=>b.v.lengthSq()>.000002)?0:quiet+1;
    if(quiet<60&&--framesLeft>0&&!reduced.matches)raf=requestAnimationFrame(tick);else last=0;
   }
   function wake(){quiet=0;framesLeft=180;if(visible&&!document.hidden&&!reduced.matches&&!raf)raf=requestAnimationFrame(tick);}
   function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const aspect=w/h;camera.left=-2.55*aspect;camera.right=2.55*aspect;camera.top=2.55;camera.bottom=-2.55;camera.updateProjectionMatrix();draw();}
   function move(e){if(reduced.matches||e.pointerType==='touch')return;const r=host.getBoundingClientRect();pointer.set(((e.clientX-r.left)/r.width*2-1)*camera.right,(1-(e.clientY-r.top)/r.height*2)*2.55,1);pointerInside=true;wake();}
   function leave(){pointerInside=false;wake();}
   const ro=new ResizeObserver(resize);ro.observe(host);host.addEventListener('pointermove',move,{passive:true});host.addEventListener('pointerleave',leave);
   renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);host.classList.add('is-ready');host.dataset.bubbleCount='95';
   // Start from a readable packed cluster, including reduced-motion mode.
   for(let i=0;i<100;i++)physics(1);bodies.forEach(b=>b.home.copy(b.p));resize();wake();
   api={wake,stop,still:()=>{stop();pointerInside=false;bodies.forEach(b=>{b.p.copy(b.home);b.v.set(0,0,0);});draw();},dispose:()=>{stop();ro.disconnect();host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',leave);geometry.dispose();material.dispose();env.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();host.classList.remove('is-ready');}};
  }catch(_){host.dataset.bubbles='fallback';}finally{loading=false;}
 }
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){mount();api?.wake();}else api?.stop();},{rootMargin:'200px 0px'});observer.observe(host);
 const visibility=()=>{if(document.hidden)api?.stop();else if(visible)api?.wake();};
 const motion=()=>{if(reduced.matches)api?.still();else api?.wake();};
 document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',motion);
 addEventListener('pagehide',e=>{api?.stop();if(!e.persisted){disposed=true;observer.disconnect();api?.dispose();document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',motion);}});
 addEventListener('pageshow',e=>{if(e.persisted&&visible)api?.wake();});
})();
