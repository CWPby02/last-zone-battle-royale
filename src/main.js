import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.querySelector("#world");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91a99a);
scene.fog = new THREE.Fog(0x91a99a, 42, 145);
const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, .1, 220);
const renderer = new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight(0xe2f2e4,0x40503b,2.1));
const sun = new THREE.DirectionalLight(0xffedcf,2.6);
sun.position.set(-28,48,24); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;
scene.add(sun);

const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x536c48);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),groundMat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const grid=new THREE.GridHelper(180,36,0x82916b,0x82916b);grid.position.y=.015;grid.material.transparent=true;grid.material.opacity=.12;scene.add(grid);

const obstacleMeshes=[];
function box(x,y,z,sx,sy,sz,color,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);obstacleMeshes.push(m);return m}
function tree(x,z,s=1){const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16*s,.23*s,1.7*s,7),mat(0x59432d));trunk.position.set(x,.85*s,z);trunk.castShadow=true;scene.add(trunk);for(let i=0;i<3;i++){const crown=new THREE.Mesh(new THREE.ConeGeometry((1.05-i*.12)*s,1.7*s,7),mat(i===1?0x36583b:0x426846));crown.position.set(x,(2.0+i*.55)*s,z);crown.castShadow=true;crown.receiveShadow=true;scene.add(crown)}}
function rock(x,z,s=1){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),mat(0x777d70));r.position.set(x,s*.55,z);r.scale.set(1.25,.8,1);r.castShadow=true;r.receiveShadow=true;scene.add(r);obstacleMeshes.push(r)}
// A compact training island with landmarks and cover.
for(let i=0;i<70;i++){const a=Math.random()*Math.PI*2,d=19+Math.random()*72;tree(Math.cos(a)*d,Math.sin(a)*d,.72+Math.random()*.55)}
for(let i=0;i<26;i++){const x=(Math.random()-.5)*105,z=(Math.random()-.5)*105;if(Math.hypot(x,z)>12)rock(x,z,.5+Math.random()*.8)}
// Training compound
box(-13,1.2,-13,12,2.4,1.1,0x9a9278);box(-18.45,1.2,-8,1.1,2.4,10,0x9a9278);box(-7.55,1.2,-8,1.1,2.4,10,0x9a9278);
box(-13,2.6,-13,12.4,.35,1.5,0x4b5149);box(-18.5,2.6,-8,1.5,.35,10,0x4b5149);box(-7.5,2.6,-8,1.5,.35,10,0x4b5149);
box(13,1.2,-19,8,2.4,7,0x827e6d);box(18,1,-7,5,2,5,0x777e70);
for(let i=0;i<12;i++){const x=-35+Math.random()*70,z=-34+Math.random()*70;if(Math.hypot(x,z)>10)box(x,.65,z,1.8,1.3,1.8,0x777b68)}

const player=new THREE.Group();
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,.85,5,8),mat(0x303e39));body.position.y=1.05;body.castShadow=true;player.add(body);
const vest=new THREE.Mesh(new THREE.BoxGeometry(.72,.5,.48),mat(0x65704a));vest.position.set(0,1.2,-.02);vest.castShadow=true;player.add(vest);
const head=new THREE.Mesh(new THREE.SphereGeometry(.25,12,10),mat(0xc59b76));head.position.y=1.82;head.castShadow=true;player.add(head);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.46,.6,.24),mat(0x3c4c3a));pack.position.set(0,1.15,.38);player.add(pack);
const rifle=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.9),mat(0x202723));rifle.position.set(.42,1.2,-.34);player.add(rifle);
player.position.set(0,0,5);scene.add(player);

const bots=[];
const botMat=mat(0x8b5141);
for(let i=0;i<11;i++){
 const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.8,4,7),botMat.clone());b.position.y=1;b.castShadow=true;g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.24,10,8),mat(0xc29a76));h.position.y=1.75;g.add(h);
 const packBot=new THREE.Mesh(new THREE.BoxGeometry(.42,.55,.2),mat(0x414a3d));packBot.position.set(0,1.1,.35);g.add(packBot);
 const a=i/11*Math.PI*2,r=23+Math.random()*26;g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);scene.add(g);
 bots.push({group:g,alive:true,phase:Math.random()*6,health:100});
}
const ringMat=new THREE.MeshBasicMaterial({color:0xc8f169,transparent:true,opacity:.65});
const zone=new THREE.Mesh(new THREE.RingGeometry(49,49.35,100),ringMat);zone.rotation.x=-Math.PI/2;zone.position.y=.08;scene.add(zone);
const zoneGlow=new THREE.Mesh(new THREE.RingGeometry(48.7,49,100),new THREE.MeshBasicMaterial({color:0xc8f169,transparent:true,opacity:.13,side:THREE.DoubleSide}));zoneGlow.rotation.x=-Math.PI/2;zoneGlow.position.y=.07;scene.add(zoneGlow);

let yaw=0,pitch=-.12,moveX=0,moveZ=0,health=100,kills=0,started=false,paused=false,velocityY=0,onGround=true,zoneRadius=49,elapsed=0;
const keys={};
const clock=new THREE.Clock();
const raycaster=new THREE.Raycaster();
const center=new THREE.Vector2(0,0);
const startScreen=document.querySelector("#start-screen"),pauseScreen=document.querySelector("#pause-screen");
const toast=document.querySelector("#toast");
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(notify.t);notify.t=setTimeout(()=>toast.classList.remove("show"),1700)}
function updateHud(){document.querySelector("#health-value").textContent=Math.round(health);document.querySelector("#health-fill").style.width=health+"%";document.querySelector("#kills").textContent=String(kills).padStart(2,"0");document.querySelector("#survivors").textContent=String(1+bots.filter(b=>b.alive).length).padStart(2,"0")}
function begin(){started=true;paused=false;startScreen.classList.add("hidden");pauseScreen.classList.add("hidden");notify("TRAINING ISLAND — GO!");if(matchMedia("(pointer:fine)").matches)canvas.requestPointerLock?.()}
document.querySelector("#start").addEventListener("click",begin);
document.querySelector("#pause").addEventListener("click",()=>{if(!started)return;paused=true;pauseScreen.classList.remove("hidden");document.exitPointerLock?.()});
document.querySelector("#resume").addEventListener("click",()=>{paused=false;pauseScreen.classList.add("hidden");if(matchMedia("(pointer:fine)").matches)canvas.requestPointerLock?.()});
document.addEventListener("keydown",e=>{keys[e.code]=true;if(e.code==="Space"&&started&&!paused&&onGround){velocityY=7.2;onGround=false}});
document.addEventListener("keyup",e=>keys[e.code]=false);
document.addEventListener("mousemove",e=>{if(document.pointerLockElement===canvas&&started&&!paused){yaw-=e.movementX*.0024;pitch=Math.max(-.55,Math.min(.35,pitch-e.movementY*.0018))}});
let touchLookId=null,lastTouchX=0,lastTouchY=0;
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"&&started&&!paused){touchLookId=e.pointerId;lastTouchX=e.clientX;lastTouchY=e.clientY;canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener("pointermove",e=>{if(e.pointerType==="touch"&&e.pointerId===touchLookId&&started&&!paused){const dx=e.clientX-lastTouchX,dy=e.clientY-lastTouchY;lastTouchX=e.clientX;lastTouchY=e.clientY;yaw-=dx*.006;pitch=Math.max(-.55,Math.min(.35,pitch-dy*.004))}});
function endTouchLook(e){if(e.pointerId===touchLookId)touchLookId=null}
canvas.addEventListener("pointerup",endTouchLook);canvas.addEventListener("pointercancel",endTouchLook);
canvas.addEventListener("click",()=>{if(started&&!paused&&matchMedia("(pointer:fine)").matches&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.()});
function shoot(){if(!started||paused)return;camera.updateMatrixWorld();raycaster.setFromCamera(center,camera);let best=null,bestD=65;for(const bot of bots){if(!bot.alive)continue;const p=bot.group.position.clone().add(new THREE.Vector3(0,1.15,0));const d=p.distanceTo(raycaster.ray.origin);if(d>bestD)continue;const to=p.clone().sub(raycaster.ray.origin).normalize();if(raycaster.ray.direction.dot(to)>.992){best=bot;bestD=d}}if(best){best.health-=50;if(best.health<=0){best.alive=false;scene.remove(best.group);kills++;updateHud();notify("TARGET ELIMINATED")}else notify("TARGET HIT")}else notify("SHOT FIRED")}
document.querySelector("#fire").addEventListener("pointerdown",e=>{e.preventDefault();shoot()});
document.querySelector("#jump").addEventListener("pointerdown",e=>{e.preventDefault();if(onGround){velocityY=7.2;onGround=false}});
let joyPointer=null;
const joy=document.querySelector("#joystick"),stick=document.querySelector("#stick");
function joystickMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=34,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}stick.style.transform=`translate(${dx}px,${dy}px)`;moveX=dx/max;moveZ=dy/max}
joy.addEventListener("pointerdown",e=>{joyPointer=e.pointerId;joy.setPointerCapture(joyPointer);joystickMove(e)});
joy.addEventListener("pointermove",e=>{if(e.pointerId===joyPointer)joystickMove(e)});
function joyEnd(){joyPointer=null;moveX=0;moveZ=0;stick.style.transform="translate(0,0)"}
joy.addEventListener("pointerup",joyEnd);joy.addEventListener("pointercancel",joyEnd);
function movePlayer(dt){let x=0,z=0;if(keys.KeyW||keys.ArrowUp)z-=1;if(keys.KeyS||keys.ArrowDown)z+=1;if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1;x+=moveX;z+=moveZ;const len=Math.hypot(x,z);if(len>1){x/=len;z/=len}const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const dir=forward.multiplyScalar(-z).add(right.multiplyScalar(x));if(dir.lengthSq()>.001){dir.normalize();player.position.addScaledVector(dir,7.2*dt);player.rotation.y=Math.atan2(dir.x,dir.z)}velocityY-=18*dt;player.position.y+=velocityY*dt;if(player.position.y<=0){player.position.y=0;velocityY=0;onGround=true}player.position.x=THREE.MathUtils.clamp(player.position.x,-92,92);player.position.z=THREE.MathUtils.clamp(player.position.z,-92,92)}
function updateCamera(dt){const target=new THREE.Vector3(player.position.x,player.position.y+1.55,player.position.z);const offset=new THREE.Vector3(Math.sin(yaw)*7,3.3+pitch*3,Math.cos(yaw)*7);const desired=target.clone().add(offset);camera.position.lerp(desired,1-Math.pow(.001,dt));camera.lookAt(target.x,target.y+.05,target.z)}
function updateBots(dt,t){for(const b of bots){if(!b.alive)continue;b.phase+=dt*.8;const dx=player.position.x-b.group.position.x,dz=player.position.z-b.group.position.z,d=Math.hypot(dx,dz);if(d<22&&d>5){b.group.position.x+=(dx/d)*dt*1.15;b.group.position.z+=(dz/d)*dt*1.15;b.group.rotation.y=Math.atan2(dx,dz)}else{b.group.position.x+=Math.sin(b.phase)*dt*.55;b.group.position.z+=Math.cos(b.phase*.7)*dt*.55}if(d<3.3&&Math.random()<dt*.16){health=Math.max(0,health-4);updateHud()}}}
function tick(){requestAnimationFrame(tick);const dt=Math.min(clock.getDelta(),.04);if(started&&!paused){elapsed+=dt;movePlayer(dt);updateBots(dt,elapsed);if(elapsed>35){zoneRadius=Math.max(19,49-(elapsed-35)*.22);zone.scale.setScalar(zoneRadius/49);document.querySelector("#zone-label").textContent="SHRINKING";if(Math.hypot(player.position.x,player.position.z)>zoneRadius){health=Math.max(0,health-dt*2);updateHud()}}if(health<=0){paused=true;notify("MATCH OVER — TRY AGAIN");pauseScreen.classList.remove("hidden");pauseScreen.querySelector("h2").textContent="MATCH OVER"}updateCamera(dt)}else if(!started){camera.position.set(9,7,12);camera.lookAt(0,0,0);player.rotation.y=Math.sin(performance.now()*.00025)*.2}renderer.render(scene,camera)}
tick();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
if(matchMedia("(pointer:coarse)").matches)document.querySelector("#hint").textContent="LEFT STICK MOVE  •  JUMP  •  FIRE";
updateHud();