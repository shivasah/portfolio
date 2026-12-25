/* Four miniature objects, one lazy WebGL renderer, and the page's existing GSAP clock. */
const grid=document.querySelector('.experiment-grid,[data-tool-gallery]');
if(grid){
 const ending=grid.closest('#next-case'),hosts=[...grid.querySelectorAll('[data-tool-scene]')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let initialized=false,destroyed=false,raf=0,renderer,resizeObserver,visibilityObserver,context;
 const items=[],disposables=new Set(),cleanups=[];
 const listen=(node,type,fn,options)=>{node.addEventListener(type,fn,options);cleanups.push(()=>node.removeEventListener(type,fn,options));};
 const request=()=>{if(!raf&&!document.hidden&&(!ending||ending.classList.contains('is-revealing'))&&!document.documentElement.classList.contains('sheet-locked'))raf=requestAnimationFrame(draw);};
 function draw(){
  raf=0;if(!renderer||destroyed||document.hidden)return;
  const bounds=grid.getBoundingClientRect();renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true);
  items.forEach(item=>{
   const r=item.host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
   const w=r.width,h=r.height,x=r.left-bounds.left,y=bounds.height-(r.bottom-bounds.top);
   item.camera.aspect=w/h;item.camera.updateProjectionMatrix();
   item.update();renderer.setViewport(x,y,w,h);renderer.setScissor(x,y,w,h);renderer.render(item.scene,item.camera);item.host.dataset.rendered='true';
  });
 }
 async function init(){
  if(initialized||destroyed)return;initialized=true;
  try{
   const [T,{RoomEnvironment},qr]=await Promise.all([import('./vendor/three/three.module.min.js'),import('./vendor/three/RoomEnvironment.js'),fetch('./assets/tools/squarekin-qr.json').then(r=>r.json())]);
   if(destroyed)return;
   renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);renderer.autoClear=false;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
   renderer.domElement.className='tool-scene-canvas';renderer.domElement.setAttribute('aria-hidden','true');grid.append(renderer.domElement);
   const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.02);room.dispose();pmrem.dispose();disposables.add(environment);
   const own=x=>(disposables.add(x),x),mat=(color,extra={})=>own(new T.MeshStandardMaterial({color,roughness:.38,metalness:.04,...extra}));
   const sphere=own(new T.SphereGeometry(1,40,28)),box=own(new T.BoxGeometry(1,1,1));
   const colors={paper:mat('#f9f7f0'),green:mat('#1b0803'),mint:mat('#77c69c'),lime:mat('#ffd37d'),ink:mat('#1b0803'),rose:mat('#dd91ad'),white:mat('#fffdf5',{roughness:.18}),iris:mat('#55402e',{roughness:.12}),black:mat('#0d1521',{roughness:.08})};
   function mesh(parent,geometry,material,pos=[0,0,0],scale=[1,1,1]){const m=new T.Mesh(geometry,material);m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m;}
   function orb(parent,material,pos,scale){return mesh(parent,sphere,material,pos,scale);}
   function rounded(w,h,d,r=.12){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=own(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.025,bevelThickness:.025,curveSegments:8}));g.translate(0,0,-d/2);return g;}
   function line(parent,points,material,r=.018){return mesh(parent,own(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),24,r,8,false)),material);}
   function triangle(parent,points,material){const shape=new T.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(p=>shape.lineTo(...p));shape.closePath();return mesh(parent,own(new T.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.01,bevelThickness:.01,bevelSegments:2})),material);}
   function label(parent,text,pos,size=.3,color='#1b0803'){
    const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.font='600 72px Inter, Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,64);const texture=own(new T.CanvasTexture(c)),material=own(new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));return mesh(parent,own(new T.PlaneGeometry(size*2,size)),material,pos);
   }
   // A contact shadow keeps the objects grounded without a continuous shadow pass.
   const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=128;const sc=shadowCanvas.getContext('2d'),gradient=sc.createRadialGradient(64,64,4,64,64,64);gradient.addColorStop(0,'rgba(24,47,39,.26)');gradient.addColorStop(.5,'rgba(24,47,39,.12)');gradient.addColorStop(1,'rgba(24,47,39,0)');sc.fillStyle=gradient;sc.fillRect(0,0,128,128);const shadowMap=own(new T.CanvasTexture(shadowCanvas));
   const shadowMaterial=own(new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));
   function setup(host){
    const scene=new T.Scene();scene.environment=environment.texture;scene.environmentIntensity=.65;
    scene.add(new T.HemisphereLight('#fffaf3','#8da797',1.1));const light=new T.DirectionalLight('#fff3de',2.2);light.position.set(-3,5,4);scene.add(light);
    const camera=new T.PerspectiveCamera(34,1,.1,30);camera.position.set(0,1.3,6.9);camera.lookAt(0,.3,0);
    const root=new T.Group();scene.add(root);const shadow=mesh(scene,own(new T.PlaneGeometry(3.5,2.6)),shadowMaterial,[0,-1.06,0]);shadow.rotation.x=-Math.PI/2;
    const state={x:0,y:0,hover:0,appear:1},item={host,scene,camera,root,state,update:()=>{},visible:false};items.push(item);return item;
   }
   function bunny(item){
    const {root,state}=item;const body=new T.Group();root.add(body);body.position.y=-.12;
    const coat=own(sphere.clone()),v=coat.attributes.position,n=coat.attributes.normal,vertexColors=[];
    const lilac=new T.Color('#c399d5'),aqua=new T.Color('#72c6ca');
    for(let i=0;i<v.count;i++){const y=v.getY(i);v.setXYZ(i,v.getX(i)*.76*(1-.12*y),y*.86,v.getZ(i)*.68);const color=aqua.clone().lerp(lilac,T.MathUtils.smoothstep(y,-.7,.5));vertexColors.push(color.r,color.g,color.b);}
    coat.setAttribute('color',new T.Float32BufferAttribute(vertexColors,3));coat.computeVertexNormals();mesh(body,coat,mat('#ffffff',{vertexColors:true,roughness:.85}));
    const soft=mat('#aaa4d2',{roughness:.8}),foot=mat('#7dbecb',{roughness:.72});
    const ears=[];[-1,1].forEach(side=>{const ear=new T.Group();ear.position.set(side*.38,.61,-.09);body.add(ear);orb(ear,soft,[0,.57,0],[.17,.72,.145]);orb(ear,colors.rose,[0,.61,.12],[.085,.51,.028]);ears.push(ear);orb(body,foot,[side*.46,-.72,.25],[.26,.18,.34]);const hand=orb(body,soft,[side*.73,-.23,.1],[.16,.3,.18]);hand.rotation.z=side*.3;});
    // Fine fibers preserve the Bun family's plush silhouette at thumbnail scale.
    let seed=47;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),fur=[],furColors=[];
    for(let i=0;i<3800;i++){const y=random()*2-1,angle=random()*Math.PI*2,r=Math.sqrt(1-y*y),x=Math.cos(angle)*r,z=Math.sin(angle)*r;const length=.018+random()*.045;const color=aqua.clone().lerp(lilac,T.MathUtils.smoothstep(y,-.7,.5)).multiplyScalar(.9+random()*.2);for(const f of [1,1+length]){fur.push(x*.76*(1-.12*y)*f,y*.86*f,z*.68*f);furColors.push(color.r,color.g,color.b);}}
    const fg=own(new T.BufferGeometry());fg.setAttribute('position',new T.Float32BufferAttribute(fur,3));fg.setAttribute('color',new T.Float32BufferAttribute(furColors,3));body.add(new T.LineSegments(fg,own(new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.6}))));
    const eyes=[],pupils=[];[-1,1].forEach(side=>{const eye=new T.Group();eye.position.set(side*.29,.22,.59);body.add(eye);orb(eye,colors.white,[0,0,0],[.265,.3,.18]);const gaze=new T.Group();eye.add(gaze);orb(gaze,colors.iris,[0,-.015,.153],[.182,.205,.065]);orb(gaze,colors.black,[0,-.01,.204],[.117,.145,.036]);orb(gaze,colors.white,[-.048,.06,.236],[.047,.05,.016]);orb(gaze,colors.white,[.055,-.068,.237],[.017,.019,.009]);eyes.push(eye);pupils.push(gaze);});
    orb(body,colors.rose,[0,-.06,.7],[.075,.055,.045]);line(body,[[-.13,-.18,.65],[0,-.235,.69],[.13,-.18,.65]],colors.ink,.017);
    const key=new T.Group();root.add(key);mesh(key,rounded(.48,.48,.16,.09),colors.paper);label(key,'A',[0,0,.105],.25);
    item.update=()=>{root.rotation.set(state.y*.1,-.12+state.x*.23,0);root.position.y=(1-state.appear)*-.2;body.position.y=-.12+state.hover*.1;body.rotation.z=state.x*-.055;ears.forEach((ear,i)=>ear.rotation.z=(i?-.12:.16)+(i?-.18:.26)*state.hover+state.x*.07);pupils.forEach(p=>p.position.set(state.x*.035,-state.y*.024,0));key.position.set(-1.05,-.36+state.hover*.22,.23);key.rotation.set(.08,-.2,-.2-state.hover*.1);};
   }
   function squarekin(item){
    const {root,state}=item;root.rotation.set(-.06,-.25,-.055);const tile=new T.Group();root.add(tile);mesh(tile,rounded(2.38,2.38,.18,.18),colors.paper);
    const count=qr.flat().filter(Boolean).length,N=qr.length,unit=1.98/N,blocks=new T.InstancedMesh(own(new T.BoxGeometry(unit*.9,unit*.9,.15)),colors.green,count),dummy=new T.Object3D(),cells=[];tile.add(blocks);
    qr.forEach((row,y)=>row.forEach((on,x)=>{if(on)cells.push({x:(x-(N-1)/2)*unit,y:((N-1)/2-y)*unit,phase:(x+y)*.3});}));
    item.update=()=>{root.rotation.y=-.25+state.x*.27;root.rotation.x=-.08+state.y*.16;root.rotation.z=-.055+state.hover*.025;root.position.y=state.hover*.08;cells.forEach((c,i)=>{const distance=Math.hypot(c.x-state.x*.7,c.y+state.y*.7);const lift=state.hover*(.035+.16*Math.max(0,1-distance));dummy.position.set(c.x,c.y,.16+lift);dummy.updateMatrix();blocks.setMatrixAt(i,dummy.matrix);});blocks.instanceMatrix.needsUpdate=true;};
   }
   function envelope(item){
    const {root,state}=item;const pack=new T.Group();root.add(pack);pack.rotation.set(-.06,-.18,-.09);
    mesh(pack,rounded(2.35,1.52,.12,.08),mat('#e1cbb0'),[0,-.22,0]);
    const letter=new T.Group();pack.add(letter);mesh(letter,rounded(1.94,1.35,.035,.04),colors.paper);label(letter,'a little music',[0,.3,.04],.19,'#53705e');[-.04,-.22,-.4].forEach((y,i)=>mesh(letter,box,colors.mint,[i===2?-.2:0,y,.05],[i===2?.8:1.2,.035,.018]));
    triangle(pack,[[-1.17,-.98],[1.17,-.98],[1.17,.51],[0,-.22],[-1.17,.51]],mat('#f3debf')).position.z=.18;
    line(pack,[[-1.14,-.95],[0,-.2],[1.14,-.95]],mat('#d7b88f'),.009);
    const flap=new T.Group();flap.position.set(0,.52,.2);pack.add(flap);triangle(flap,[[-1.17,0],[1.17,0],[0,-.87]],mat('#f5e4cb',{side:T.DoubleSide}));
    const seal=orb(flap,colors.green,[0,-.62,.06],[.16,.16,.038]);label(flap,'♪',[0,-.61,.105],.19,'#f4f2c8');
    const notes=[];[-1,1].forEach((side,i)=>{const note=new T.Group();root.add(note);orb(note,colors.green,[0,0,0],[.105,.075,.065]);mesh(note,box,colors.green,[.08,.18,0],[.035,.37,.04]);orb(note,colors.green,[.15,.33,0],[.09,.035,.035]);notes.push(note);});
    item.update=()=>{root.rotation.set(state.y*.14,state.x*.25,0);pack.position.y=state.hover*.03;letter.position.set(0,.06+state.hover*.52,.1);flap.rotation.x=-state.hover*2.72;seal.visible=state.hover<.8;notes.forEach((note,i)=>{note.position.set(i?1.2:-1.1,(i?.45:.1)+state.hover*.3,.18);note.rotation.z=(i?-.15:.15)+state.hover*(i?.13:-.13);note.scale.setScalar(.8+state.hover*.2);});};
   }
   function feedback(item){
    const {root,state}=item,cards=[];
    [colors.mint,colors.green,colors.paper].forEach((material,i)=>{
     const card=new T.Group();root.add(card);mesh(card,rounded(1.9,1.45,.1,.14),material);cards.push(card);
     if(i===2){label(card,'Feedback',[0,.42,.075],.25);[-.48,-.12,.24,.6].forEach((x,j)=>{const h=[.25,.4,.32,.64][j];mesh(card,rounded(.21,h,.04,.04),j===3?colors.lime:colors.green,[x,-.42+h/2,.085]);});orb(card,colors.green,[-.65,.39,.09],[.085,.085,.025]);}
     else{[-.15,.1].forEach(y=>mesh(card,box,i?colors.mint:colors.paper,[0,y,.07],[1.1,.045,.02]));}
    });
    item.update=()=>{root.rotation.set(state.y*.12,-.2+state.x*.25,0);cards.forEach((card,i)=>{card.position.set((i-1)*(.12+state.hover*.16),(1-i)*(.15+state.hover*.08),i*.19);card.rotation.z=(1-i)*(.12+state.hover*.18);});};
   }
   const builders={keygobblin:bunny,squarekin,letterwave:envelope,feedback};hosts.forEach(host=>{const item=setup(host);builders[host.dataset.toolScene](item);});
   const gsap=window.gsap;context=gsap?.context(()=>{},grid);
   function animate(item,vars){if(reduced.matches||!gsap){Object.assign(item.state,{x:0,y:0,hover:0,appear:1});request();return;}Object.entries(vars).forEach(([key,value])=>item.controls[key](value));}
   items.forEach(item=>{
    item.controls={};context?.add(()=>{['x','y','hover','appear'].forEach(key=>item.controls[key]=gsap.quickTo(item.state,key,{duration:.65,ease:'power3.out',onUpdate:request}));});
    const card=item.host.closest('.experiment,.explore-tool');
    listen(item.host,'pointermove',e=>{if(e.pointerType!=='mouse'||!item.visible)return;const r=item.host.getBoundingClientRect();animate(item,{x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1,hover:1});},{passive:true});
    listen(item.host,'pointerleave',()=>animate(item,{x:0,y:0,hover:0}));
    listen(card,'focusin',()=>animate(item,{hover:1}));listen(card,'focusout',e=>{if(!card.contains(e.relatedTarget))animate(item,{x:0,y:0,hover:0});});
    listen(item.host,'pointerdown',e=>{if(e.pointerType==='touch')animate(item,{hover:item.state.hover>.5?0:1});},{passive:true});
   });
   const resize=()=>{const r=grid.getBoundingClientRect();renderer.setSize(r.width,r.height,false);renderer.domElement.style.width=r.width+'px';renderer.domElement.style.height=r.height+'px';request();};
   resizeObserver=new ResizeObserver(resize);resizeObserver.observe(grid);resize();
   const rest=item=>{Object.values(item.controls).forEach(fn=>fn.tween.pause());Object.assign(item.state,{hover:0,x:0,y:0,appear:1});};
   visibilityObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{const item=items.find(i=>i.host===entry.target);item.visible=entry.isIntersecting;if(item.visible){if(!item.revealed){item.revealed=true;item.state.appear=0;animate(item,{appear:1});}request();}else rest(item);}),{threshold:0});hosts.forEach(host=>visibilityObserver.observe(host));
   listen(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;items.forEach(rest);}else request();});listen(reduced,'change',()=>{items.forEach(rest);request();});
   listen(document,'close',request,true);
   listen(renderer.domElement,'webglcontextlost',()=>{hosts.forEach(host=>delete host.dataset.rendered);cancelAnimationFrame(raf);raf=0;});
   request();
  }catch(error){hosts.forEach(host=>delete host.dataset.rendered);renderer?.domElement.remove();renderer?.dispose();console.warn('Tool thumbnails use their still previews.',error);}
 }
 const lazy=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)&&(!ending||ending.classList.contains('is-revealing'))){lazy.disconnect();init();}},{rootMargin:'350px'});lazy.observe(grid);
 const endingObserver=ending?new MutationObserver(()=>{if(ending.classList.contains('is-revealing')){init();request();}}):null;endingObserver?.observe(ending,{attributes:true,attributeFilter:['class']});
 addEventListener('pagehide',e=>{cancelAnimationFrame(raf);raf=0;if(e.persisted)return;destroyed=true;lazy.disconnect();endingObserver?.disconnect();visibilityObserver?.disconnect();resizeObserver?.disconnect();context?.revert();cleanups.forEach(fn=>fn());disposables.forEach(d=>d.dispose?.());renderer?.dispose();renderer?.domElement.remove();});
 addEventListener('pageshow',e=>{if(e.persisted)request();});
}
