import * as THREE from './three.module.min.js';

// The landscape, each span and the locomotive move independently. Batch repeated
// shapes within those groups so that the forest doesn't cost one draw per tree.
export function makeRailway(host) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) throw new Error('WebGL unavailable');
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.6));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10,10,6,-6,.1,110);
  const sky = new THREE.HemisphereLight(0xfffdee,0xb8daee,1.95);
  const sun = new THREE.DirectionalLight(0xffefcd,2.05);
  sun.position.set(-7,12,6);
  scene.add(sun,sky);
  const fog = scene.fog = new THREE.Fog(0xd5ebeb,34,63);
  const cube = new THREE.BoxGeometry(1,1,1);
  const drum = new THREE.CylinderGeometry(.5,.5,1,12);
  const cone = new THREE.ConeGeometry(.5,1,7);
  const orb = new THREE.DodecahedronGeometry(.5);
  const paint = new THREE.MeshLambertMaterial({flatShading:true});
  const light = new THREE.MeshBasicMaterial();
  const stamp = new THREE.Object3D();
  let seed = 720;
  const random = () => (seed = seed*16807 % 2147483647) / 2147483647;
  let batches;
  function group(draw) {
    const result = new THREE.Group();
    batches = new Map();
    draw();
    for (const [shape,parts] of batches) {
      const mesh = new THREE.InstancedMesh(shape,shape===bulb ? light : paint,parts.length);
      parts.forEach(([matrix,color],i) => {
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,color);
      });
      result.add(mesh);
    }
    scene.add(result);
    return result;
  }
  function put(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    stamp.position.set(x,y,z);
    stamp.scale.set(w,h,d);
    stamp.rotation.set(rx,ry,rz);
    stamp.updateMatrix();
    if (!batches.has(shape)) batches.set(shape,[]);
    batches.get(shape).push([stamp.matrix.clone(),new THREE.Color(color)]);
  }
  const bulb = cube.clone();
  const box = (...p) => put(cube,...p);
  const red = 0xb43828, scarlet = 0xeb5432, cream = 0xffedca;
  const slate = 0x28434a, iron = 0x273039, gold = 0xeab458, jade = 0x277368;
  function fir(x,y,z,h) {
    const green = [0x25674d,0x30845d,0x509346,0x185655][Math.floor(4*random())];
    box(0x674139,x,y+h*.2,z,h*.085,h*.46,h*.085);
    for(let i=0;i<3;i++) {
      const size = h*(.57-i*.089);
      put(cone,i===2 ? 0x68a455 : green,x,y+h*(.39+i*.186),z,size,h*.56,size,0,i*.27);
    }
  }
  function tower(x,y,z,s) {
    put(drum,cream,x,y+1.2*s,z,1.5*s,2.4*s,1.5*s);
    for (const level of [.15,1.35,2.36]) put(drum,0xd8b992,x,y+level*s,z,1.62*s,.13*s,1.62*s);
    for(let j=0;j<10;j++) {
      const r=j*Math.PI/5;
      box(slate,x+.73*s*Math.sin(r),y+1.87*s,z+.73*s*Math.cos(r),.16*s,.54*s,.08*s,0,r);
    }
    put(orb,jade,x,y+2.52*s,z,1.59*s,1.63*s,1.59*s);
    put(cone,gold,x,y+3.46*s,z,.19*s,.64*s,.19*s);
    put(orb,gold,x,y+3.72*s,z,.15*s,.15*s,.15*s);
  }
  function cottage(x,y,z,s) {
    box(cream,x,y+.5*s,z,1.4*s,s,1.14*s);
    for(const a of [-1,1]) {
      box(red,x,y+1.16*s,z+a*.32*s,1.65*s,.14*s,.88*s,-a*.58);
      box(jade,x+a*.41*s,y+.54*s,z+.576*s,.25*s,.42*s,.04*s);
      put(bulb,0xffd776,x+a*.41*s,y+.56*s,z+.61*s,.14*s,.24*s,.04*s);
    }
    box(0x76452c,x,y+.32*s,z+.586*s,.32*s,.64*s,.05*s);
    box(cream,x-.39*s,y+1.32*s,z,.19*s,.8*s,.24*s);
  }
  group(() => {
    box(0x42b5c5,0,-2.21,0,95,.4,80);
    for (let i=0;i<34;i++) {
      const x=random()*67-34;
      const y=6+random()*12;
      const z=-13-random()*16;
      const w=8+random()*10;
      put(cone,0x81abbe,x,y/2-2,z,w,y,w);
      put(cone,0xfffdf5,x,y*.895-1.86,z,w*.215,y*.215,w*.215);
    }
    for(let i=0;i<42;i++) {
      const x=random()*65-32;
      const h=random()*4+3;
      put(orb,0x499181,x,-1,-10-random()*6,8,h*2,6);
    }
    for (const side of [-1,1]) {
      for(let i=0;i<100;i++) {
        const x=side*(4.8+random()*21);
        const z=random()*17-8;
        const y=z<-3?1+random()*1.6:0;
        const s=random()*2+1.4;
        put(orb,0x799189,x,-1.62+y/2,z,s,4+y,s);
        put(orb,0x78ad52,x,y-.1,z,s*1.04,1,s*1.04);
        if (Math.abs(z)>1.5 && (Math.abs(x)>10 || z>1.6 && z<5 || z<-5)) {
          fir(x,y+.08,z,z>1 ? random()+.95 : random()*2.1+1);
        }
      }
      for (let i=0; i<25;i++) {
        const x = (random()*4+2.7)*side, z=random()*18-8, s=random()*1.35+.3;
        put(orb,0x909e94,x,-2,z,s,s*1.35,s);
      }
      box(0x6fa64c,side*14.45,-.52,0,21,2.3,5);
      for(let i=0;i<5;i++) {
        const x=(5+i*2.2)*side;
        cottage(x,.63,-1.7,.8+random()*.52);
        fir(x+.97*side,.63,-1.76,2.1);
      }
      for(let i=0;i<16;i++) {
        const x = side*(5.15+random()*12);
        const z = 1.38+random()*.95;
        put(orb,0x84bf4b,x,.73,z,.77,.52,.82);
        put(orb,random()>.48?0xffbf55:0xffe9d1,x,.93,z,.17,.19,.19);
      }
      box(0x999981,side*4.25,-.45,0,1.08,3.4,1.6);
      box(cream,side*4.25,1.15,0,1.27,.27,1.85);
      box(0xa4937b,side*11,.94,0,14,.58,1.27);
      for (let i=0;i<4;i++) {
        box(slate,side*(4.14+i*.1),1.81,.64,.13,1.31,.13);
        put(bulb,0xffdb65,side*(4.14+i*.1),2.45,.64,.14,.15,.14);
      }
    }
    for (const x of [-1.3,1.3]) {
      box(0xae9384,x,-.63,0,.41,2.95,.87);
      box(cream,x,-1.6,0,.72,.7,1.15);
      box(0xe5c79e,x,.7,0,.68,.23,1.22);
      box(red,x,1,0,.39,.48,.92);
    }
    tower(6.7,1.73,-4.45,1.16);
    tower(4.8,1.8,-4.9,.74);
    tower(8.4,1.86,-5,.8);
    box(cream,6.7,2.1,-4.68,4.6,1.7,1.36);
    tower(-6.1,1.25,-4,.82);
    for(let i=0;i<4;i++) {
      box(0x527669,-5.08+1.88*i,1.6,-10,2.28,5,2.98);
      box(i%2?0xb5f8f7:0x91e1ef,-4.98+1.87*i,1.1,-8.45,1.88,6.24,.55);
    }
    for(let i=0;i<40;i++) {
      put(orb,0xe1ffff,random()*7.3-5,-1.96+random()*.27,-8+random()*.85,.9,.6,.74);
    }
    for(const s of [-1,1]) track(11*s,14.2);
  });
  function track(x,w) {
    for (let i=0;i<Math.ceil(w*4);i++) box(0x654031,x-w/2+.1+i*.25,1.28,0,.123,.11,1.05);
    for(const z of [-.33,.33]) box(slate,x,1.38,z,w,.1,.075);
  }
  const spans = [-2.6,0,2.6].map(x=>{
    const span = group(() => {
      track(x,2.6);
      for(const z of [-.51,.51]) {
        box(red,x,1.1,z,2.6,.26,.16);
        box(scarlet,x,1.23,z,2.6,.06,.2);
        for(let i=0;i<12;i++) {
          const a = Math.PI*(i+.5)/12;
          box(red,x+1.3*Math.cos(a),-.52+1.32*Math.sin(a),z,.38,.14,.13,0,0,a-Math.PI/2);
        }
        for(let i=-4;i<=4;i++) {
          const h=1.53-Math.sqrt(1.69-i*i*.084);
          box(scarlet,x+i*.29,1-h/2,z,.075,h,.08);
        }
      }
    });
    return span;
  });

  const train = group(() => {
    for(let car=0; car<3; car++) {
      const x = -2.08*car;
      box(iron,x,1.72,0,1.99,.2,.92);
      for(const i of [-1,1]) {
        for(const z of [-.39,.39]) {
          put(drum,iron,x+i*.61,1.61,z,.38,.16,.38,Math.PI/2);
          put(drum,gold,x+i*.61,1.61,z*1.22,.19,.035,.19,Math.PI/2);
        }
      }
      if(car) {
        box(red,x,2.12,0,1.91,.8,.85);
        box(cream,x,2.32,0,1.89,.4,.87);
        box(slate,x,2.55,0,2.02,.145,1);
        for(let i=-2;i<=2;i++) box(jade,x+i*.35,2.32,0,.24,.27,.91);
        box(gold,x,1.91,0,1.9,.065,.88);
      }
    }
    box(red,-.59,2.22,0,.76,.94,.88);
    box(cream,-.59,2.37,0,.53,.38,.9);
    box(jade,-.59,2.37,0,.38,.29,.91);
    box(iron,-.57,2.75,0,.98,.16,1.06);
    put(drum,scarlet,.34,2.08,0,.73,1.18,.73,0,0,Math.PI/2);
    for(const x of [-.1,.43,.88]) put(drum,gold,x,2.08,0,.75,.06,.75,0,0,Math.PI/2);
    put(drum,iron,.68,2.59,0,.24,.58,.24);
    put(drum,slate,.68,2.88,0,.36,.14,.36);
    put(orb,gold,.12,2.48,0,.32,.33,.32);
    box(red,.97,1.68,0,.27,.34,1);
    put(bulb,0xffed93,.96,2.12,0,.17,.24,.23);
  });
  const surf = group(()=>{
    for(let i=0;i<110;i++) {
      const x = random()*6-3;
      box(0xc8f5ed,x,-1.99,random()*16-8,.15+random()*.5,.02,.08);
    }
  });
  const clouds = group(()=>{
    for(let i=0;i<18;i++){
      const x=random()*44-22, y=5.6+random()*3, z=-10-random()*12;
      for(let j=0;j<4;j++) put(orb,0xfffdf5,x+j*.8,y+random()*.42,z,2.1,1.07,1.25);
    }
  });
  const steam = new THREE.InstancedMesh(orb,new THREE.MeshBasicMaterial({color:0xfaffff,transparent:true,opacity:.78}),10);
  train.add(steam);
  host.append(canvas);
  let count=0, route=null, age=0, time=0, width=0, height=0;
  let previous=0, frame=0, visible=false, paused=false, lost=false, view=0, mouse=0;
  const clamp = x => Math.min(1,Math.max(0,x));
  const ease = x => x*x*(3-2*x);

  function draw(now) {
    frame=0;
    if (!visible || document.hidden || lost || !width || !height) return;
    const dt = previous ? Math.min(.12,(now-previous)*.001) : 0;
    if (dt>0 && dt<.032 && !paused) {frame=requestAnimationFrame(draw);return;}
    previous=now;
    time+=paused?0:dt;
    age=paused?10:age+dt;
    const target = route==='river' ? .32 : route==='tower' ? -.41 : 0;
    view += (target+mouse-view)*(paused?1:Math.min(1,dt*3.4));
    const angle = -.32 + view + .052*Math.sin(time*.24);
    const aspect = width/height;
    const arrival = count===3 ? ease(clamp((age-.64)/4)) : 0;
    const focus = route==='tower' ? 4.2 : route==='river' ? -.8 : 0;
    const cx = focus + (route ? 0 : (arrival-.5)*Math.max(0,1.1-aspect)*2.4);
    camera.position.set(cx+Math.sin(angle)*28,10.4+Math.sin(time*.22)*.5,Math.cos(angle)*28);
    camera.lookAt(cx,route==='river' ? .45 : 1.95,0);
    train.position.x = -5.08 + 11.33*arrival;
    spans.forEach((part,i) => {
      part.visible = i<count;
      const rise = i===count-1 ? ease(clamp(age/.64)) : 1;
      part.position.y = -3.6*(1-rise);
    });
    for(let i=0;i<10;i++) {
      const t=(i/10+time*.43)%1;
      const radius=.15+Math.sin(t*Math.PI)*.41;
      stamp.position.set(.7-t*(1.06+Math.sin(t*2.7))+.09*Math.sin(i),2.94+t*1.64,.09*Math.cos(i));
      stamp.rotation.set(0,i,0);
      stamp.scale.setScalar(radius*(1-t*t));
      stamp.updateMatrix();
      steam.setMatrixAt(i,stamp.matrix);
    }
    steam.instanceMatrix.needsUpdate=true;
    surf.position.z = Math.sin(time*1.44)*.44;
    clouds.position.x = 2*Math.sin(time*.085);
    renderer.render(scene,camera);
    if (!paused) frame=requestAnimationFrame(draw);
  }
  function invalidate() {
    cancelAnimationFrame(frame);
    previous=0;
    frame=requestAnimationFrame(draw);
  }
  function resize() {
    width=host.clientWidth;
    height=host.clientHeight;
    if (!width || !height) return;
    const aspect=width/height;
    const w=Math.max(15,aspect*11.8);
    Object.assign(camera,{left:-w/2,right:w/2,top:w/aspect/2,bottom:-w/aspect/2});
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    invalidate();
  }
  function preferences() {
    const night=document.body.classList.contains('night');
    paused=document.body.classList.contains('motion-paused');
    sky.intensity=night ? 1.04 : 1.95;
    sky.color.set(night ? 0x9fbffe : 0xfffdee);
    sun.intensity=night ? 1.35 : 2.05;
    sun.color.set(night ? 0xc2e2ff : 0xffefcd);
    fog.color.set(night ? 0x225174 : 0xd5ebeb);
    if (paused) mouse=0;
    invalidate();
  }
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; invalidate(); }).observe(host);
  new MutationObserver(preferences).observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',invalidate);
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    lost=true;
    canvas.hidden=true;
    host.classList.add('illustrated');
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;
    canvas.hidden=false;
    host.classList.remove('illustrated');
    resize();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!paused && e.pointerType==='mouse') mouse=(e.offsetX/width-.5)*.34;
  });
  canvas.addEventListener('pointerleave',()=>{mouse=0;});
  resize();
  preferences();
  return {
    update(repaired,branch) {
      if (count!==repaired) age=0;
      count=repaired;
      route=branch;
      resize();
    }
  };
}
