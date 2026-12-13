/* Cena 3D: Jeep Renegade na frente da loja e no estúdio */
import * as THREE from "three";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
import DATA from "./jeep.js";

const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
const [texImg,maskImg]=await Promise.all([img(DATA.tex),img(DATA.mask)]);
const map=new THREE.Texture(texImg);map.flipY=false;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;map.needsUpdate=true;
const mask=new THREE.Texture(maskImg);mask.flipY=false;map.wrapS=map.wrapT=mask.wrapS=mask.wrapT=THREE.RepeatWrapping;mask.needsUpdate=true;

/* pintura: só as áreas marcadas na máscara mudam de cor */
function buildCar(color){
  const paint={value:new THREE.Color(color)};
  const body=new THREE.MeshPhysicalMaterial({map,metalness:.12,roughness:.38,clearcoat:.8,clearcoatRoughness:.08,side:THREE.DoubleSide});
  body.onBeforeCompile=s=>{s.uniforms.paint=paint;s.uniforms.maskMap={value:mask};
    s.fragmentShader="uniform vec3 paint;uniform sampler2D maskMap;\n"+s.fragmentShader.replace("#include <map_fragment>",
    `#include <map_fragment>
     float mk=texture2D(maskMap,vMapUv).r;
     float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
     diffuseColor.rgb=mix(diffuseColor.rgb,paint*lum*1.12,mk);`);};
  const plain=new THREE.MeshStandardMaterial({color:0x141416,roughness:.5,metalness:.3,side:THREE.DoubleSide});
  const inner=new THREE.Group();
  for(const p of DATA.parts){
    const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(p.p,3));
    g.setAttribute("normal",new THREE.Float32BufferAttribute(p.n,3));
    if(p.u)g.setAttribute("uv",new THREE.Float32BufferAttribute(p.u,2));
    g.setIndex(p.i);inner.add(new THREE.Mesh(g,p.u?body:plain));
  }
  inner.rotation.y=Math.PI/2; // frente para +x
  const car=new THREE.Group();car.add(inner);
  return {car,paint:paint.value,body};
}

function world(renderer){
  const scene=new THREE.Scene();
  scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
  const key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(3,6,4);scene.add(key);
  const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");
  const gr=g.createRadialGradient(128,128,30,128,128,126);gr.addColorStop(0,"rgba(0,0,0,.85)");gr.addColorStop(.65,"rgba(0,0,0,.45)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.fillRect(0,0,256,256);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(5.8,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  sh.rotation.x=-Math.PI/2;sh.position.y=0;scene.add(sh);return scene;
}
function setup(r){r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.95;r.setClearColor(0,0);}

/* miniaturas dos carros que têm modelo 3D */
function thumbs(){
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});setup(r);r.setSize(720,450);
  const scene=world(r),cam=new THREE.PerspectiveCamera(24,1.6,.1,50);cam.position.set(7.4,2.6,6.6);cam.lookAt(0,.85,0);
  CARS.filter(c=>c.m).forEach(c=>{const {car,body}=buildCar(c.c);scene.add(car);r.render(scene,cam);shots[c.id]=r.domElement.toDataURL("image/png");scene.remove(car);body.dispose();});
  document.querySelectorAll("[data-img]").forEach(i=>{if(shots[i.dataset.img])i.src=shots[i.dataset.img]});
  r.dispose();r.forceContextLoss();
}

function glow(rgb,size){
  const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d"),gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,`rgba(${rgb},1)`);gr.addColorStop(.18,`rgba(${rgb},.75)`);gr.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=gr;g.fillRect(0,0,128,128);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));
  s.scale.set(size,size,1);return s;
}

function hero(){
  const canvas=document.getElementById("cv"),stage=document.getElementById("stage"),top=document.getElementById("topo");
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});setup(r);r.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=world(r),cam=new THREE.PerspectiveCamera(30,1,.1,60);
  const {car,paint}=buildCar("#ffffff");scene.add(car);
  /* faróis e lanternas: brilho colado na carroceria */
  const lamps=[];car.updateMatrixWorld(true);
  const ray=new THREE.Raycaster();
  for(const [dir,y,z,rgb,size] of[[-1,.93,.62,"225,235,255",.75],[-1,.93,-.62,"225,235,255",.75],[1,1.02,.7,"255,40,40",.55],[1,1.02,-.7,"255,40,40",.55]]){
    ray.set(new THREE.Vector3(-dir*6,y,z),new THREE.Vector3(dir,0,0));const hit=ray.intersectObject(car.children[0],true)[0];
    if(!hit)continue;const g=glow(rgb,size);g.position.copy(hit.point);g.position.x-=dir*.07;g.visible=false;car.add(g);lamps.push(g);
  }
  const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
  /* momentos do scroll: azimute, elevação, distância */
  const K=[[.72,.11,12],[1.05,.12,8.4],[-1.0,.22,9.2],[1.57,.08,10]];
  const colors=[["Branco","#ffffff"],["Preto","#0d0e10"],["Azul","#1d3a86"],["Grafite","#4a4e55"],["Vermelho","#a3161c"]];
  const box=document.getElementById("colors");
  box.innerHTML=colors.map((c,i)=>`<button class="sw" style="background:${c[1]}" aria-label="Cor ${c[0]}" aria-pressed="${!i}"></button>`).join("");
  const target=new THREE.Color("#ffffff");
  [...box.children].forEach((b,i)=>b.onclick=()=>{target.set(colors[i][1]);[...box.children].forEach(x=>x.setAttribute("aria-pressed",x==b));});
  const VIEWS={front:1.57,side:0,rear:-1.57},views=[...document.querySelectorAll("[data-view]")];
  let view=null,drag=0,dragging=false,px=0,last=-1,lights=false;
  views.forEach(b=>b.onclick=()=>{view=VIEWS[b.dataset.view];drag=0;views.forEach(x=>x.setAttribute("aria-pressed",x==b));});
  const bl=document.getElementById("bLight");
  bl.onclick=()=>{lights=!lights;bl.setAttribute("aria-pressed",lights);lamps.forEach(l=>l.visible=lights);stage.style.filter=lights?"brightness(.88)":"";};
  const free=()=>{view=null;views.forEach(x=>x.setAttribute("aria-pressed","false"));};
  canvas.addEventListener("pointerdown",e=>{dragging=true;px=e.clientX;canvas.setPointerCapture(e.pointerId);});
  canvas.addEventListener("pointermove",e=>{if(dragging){drag-=(e.clientX-px)*.008;px=e.clientX;}});
  addEventListener("pointerup",()=>dragging=false);addEventListener("pointercancel",()=>dragging=false);
  const caps=[...document.querySelectorAll(".cap")],bar=document.getElementById("bar"),photo=document.getElementById("photo"),shade=document.getElementById("shade");
  const cur={a:K[0][0],e:K[0][1],d:K[0][2]};
  let W=0,H=0,visible=true;new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(stage);
  const clock=new THREE.Clock();
  r.setAnimationLoop(()=>{
    const dt=Math.min(clock.getDelta(),.05);if(!visible)return;
    if(stage.clientWidth!=W||stage.clientHeight!=H){W=stage.clientWidth;H=stage.clientHeight;r.setSize(W,H,false);cam.aspect=W/H;}
    const p=Math.min(1,Math.max(0,-top.getBoundingClientRect().top/(top.offsetHeight-H)));bar.style.width=p*100+"%";
    const f=p*(K.length-1),i=Math.min(K.length-2,Math.floor(f));let t=f-i;t=Math.min(1,Math.max(0,(t-.2)/.6));t=t*t*(3-2*t);
    const at=j=>K[i][j]+(K[i+1][j]-K[i][j])*t,chap=Math.round(f);
    if(chap!=last){last=chap;caps.forEach((c,n)=>c.classList.toggle("on",n==chap));free();drag=0;}
    const s=still?1:1-Math.exp(-6*dt);
    const az=(view??at(0))+drag;
    cur.a+=(az-cur.a)*s;cur.e+=(at(1)-cur.e)*s;cur.d+=(at(2)-cur.d)*s;
    const out=Math.min(1,Math.max(0,f/.6)),home=1-out; // 0 = na frente da loja
    photo.style.opacity=home;shade.style.opacity=out;
    const narrow=cam.aspect<1,dist=cur.d*(narrow?Math.max(1,.9/cam.aspect):1.07*Math.max(1,1.75/cam.aspect));
    cam.position.set(Math.sin(cur.a)*Math.cos(cur.e)*dist,.85+Math.sin(cur.e)*dist,Math.cos(cur.a)*Math.cos(cur.e)*dist);cam.lookAt(0,.85,0);
    cam.setViewOffset(W,H,narrow?0:-W*(.15-.05*home),narrow?H*(.17-.13*home):-H*(.02+.23*home),W,H);cam.updateProjectionMatrix();
    paint.lerp(target,s);
    r.render(scene,cam);
  });
}

try{hero();thumbs();}catch(e){console.error(e);document.getElementById("stage").classList.add("nogl");}
