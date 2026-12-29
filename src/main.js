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
function tree(x,z,s=1){
 const bark=mat(0x59402b),leafMats=[mat(0x294b32),mat(0x365c38),mat(0x426b40),mat(0x527747)];
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.14*s,.25*s,2.25*s,9),bark);trunk.position.set(x,1.12*s,z);trunk.castShadow=true;trunk.receiveShadow=true;scene.add(trunk);
 for(let j=0;j<4;j++){const branch=new THREE.Mesh(new THREE.CylinderGeometry(.045*s,.09*s,.9*s,6),bark);branch.position.set(x+(j%2?1:-1)*.34*s,(1.35+j*.19)*s,z+(j<2?.2:-.2)*s);branch.rotation.z=(j%2?-.85:.85);branch.rotation.x=(j<2?.3:-.3);branch.castShadow=true;scene.add(branch)}
 for(let i=0;i<9;i++){const a=i*2.399,r=(.25+Math.random()*.55)*s;const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((.58+Math.random()*.28)*s,1),leafMats[i%leafMats.length]);crown.position.set(x+Math.cos(a)*r,(2.25+Math.random()*.72)*s,z+Math.sin(a)*r);crown.scale.y=.82;crown.castShadow=true;crown.receiveShadow=true;scene.add(crown)}
}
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
const skin=new THREE.MeshStandardMaterial({color:0xb9825f,roughness:.82});
const skinLight=new THREE.MeshStandardMaterial({color:0xd19a76,roughness:.78});
const darkCloth=mat(0x27332e),vestMat=mat(0x596449),gearMat=mat(0x343e35),metalMat=new THREE.MeshStandardMaterial({color:0x303936,metalness:.72,roughness:.34}),rubberMat=mat(0x171d1b);
function limb(parent, a, b, radius, material, segments=9){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=v2.clone().sub(v1);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius*.82,radius,d.length(),segments),material);mesh.position.copy(v1).add(v2).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.37,.72,7,12),darkCloth);torso.position.y=1.12;torso.castShadow=true;player.add(torso);
const chest=new THREE.Mesh(new THREE.BoxGeometry(.72,.55,.43),vestMat);chest.position.set(0,1.25,-.015);chest.castShadow=true;player.add(chest);
const collar=new THREE.Mesh(new THREE.CylinderGeometry(.17,.19,.18,12),gearMat);collar.position.y=1.61;player.add(collar);
const head=new THREE.Mesh(new THREE.SphereGeometry(.255,24,18),skin);head.position.y=1.91;head.scale.set(.91,1.08,.94);head.castShadow=true;player.add(head);
const faceFront=-.235;
const facePlate=new THREE.Mesh(new THREE.SphereGeometry(.205,20,14),skinLight);facePlate.position.set(0,1.88,faceFront);facePlate.scale.set(.88,.72,.28);player.add(facePlate);
for(const side of [-1,1]){
 const ear=new THREE.Mesh(new THREE.SphereGeometry(.065,12,10),skin);ear.position.set(side*.235,1.91,-.015);ear.scale.set(.65,1,.55);player.add(ear);
 const eyeWhite=new THREE.Mesh(new THREE.SphereGeometry(.038,12,10),new THREE.MeshStandardMaterial({color:0xe8dfce,roughness:.5}));eyeWhite.position.set(side*.083,1.96,-.438);eyeWhite.scale.set(1,.72,.45);player.add(eyeWhite);
 const iris=new THREE.Mesh(new THREE.SphereGeometry(.019,12,10),new THREE.MeshStandardMaterial({color:0x49382a,roughness:.3}));iris.position.set(side*.083,1.96,-.456);player.add(iris);
 const brow=new THREE.Mesh(new THREE.BoxGeometry(.09,.018,.025),mat(0x49352b));brow.position.set(side*.083,2.015,-.438);brow.rotation.z=side*-.08;player.add(brow);
}
const nose=new THREE.Mesh(new THREE.ConeGeometry(.045,.105,8),skinLight);nose.rotation.x=-Math.PI/2;nose.position.set(0,1.91,-.47);player.add(nose);
const mouth=new THREE.Mesh(new THREE.BoxGeometry(.075,.012,.012),mat(0x704638));mouth.position.set(0,1.815,-.438);player.add(mouth);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.258,18,12,0,Math.PI*2,0,Math.PI*.48),mat(0x24231f));hair.position.set(0,2.015,.005);hair.scale.set(1,.75,1);player.add(hair);
const pack=new THREE.Mesh(new THREE.BoxGeometry(.48,.63,.25),gearMat);pack.position.set(0,1.15,.34);pack.castShadow=true;player.add(pack);
for(const side of [-1,1]){
 const shoulder=[side*.36,1.42,-.015],elbow=[side*.48,1.12,-.2],wrist=[side*.42,1.13,-.47];
 limb(player,shoulder,elbow,.145,darkCloth);limb(player,elbow,wrist,.105,vestMat);
 const hand=new THREE.Mesh(new THREE.SphereGeometry(.105,14,12),skin);hand.position.set(...wrist);hand.scale.set(.82,.78,1.15);hand.castShadow=true;player.add(hand);
 for(let f=0;f<4;f++){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.022,.075,3,6),skin);finger.position.set(wrist[0]+(f-1.5)*.035,1.06,wrist[2]-.045);finger.rotation.x=-.35;player.add(finger)}
 const hip=[side*.18,.78,0],knee=[side*.2,.43,-.015],ankle=[side*.2,.12,-.04];
 limb(player,hip,knee,.16,darkCloth);limb(player,knee,ankle,.12,darkCloth);
 const boot=new THREE.Mesh(new THREE.BoxGeometry(.25,.16,.38),rubberMat);boot.position.set(side*.2,.09,-.11);boot.castShadow=true;player.add(boot);
}
// Fictional field rifle prop: receiver, stock, handguard, magazine, optic and muzzle.
const rifle=new THREE.Group();
function gunPart(geo,material,x,y,z){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;rifle.add(m);return m}
gunPart(new THREE.BoxGeometry(.13,.15,.62),metalMat,0,0,0);
gunPart(new THREE.BoxGeometry(.12,.12,.34),rubberMat,0,.015,.47);
gunPart(new THREE.BoxGeometry(.11,.13,.28),gearMat,0,-.015,-.42);
gunPart(new THREE.BoxGeometry(.105,.26,.16),rubberMat,0,-.19,-.08).rotation.x=-.12;
gunPart(new THREE.CylinderGeometry(.025,.025,.57,10),metalMat,0,.025,-.72).rotation.x=Math.PI/2;
gunPart(new THREE.CylinderGeometry(.07,.07,.13,12),rubberMat,0,.025,-1.02).rotation.x=Math.PI/2;
gunPart(new THREE.BoxGeometry(.1,.09,.2),metalMat,0,.13,-.08);
gunPart(new THREE.BoxGeometry(.08,.045,.11),mat(0x202b25),0,.2,-.08);
rifle.position.set(.39,1.18,-.48);rifle.rotation.x=-.08;player.add(rifle);
player.position.set(0,0,5);scene.add(player);

const bots=[];
const botMat=mat(0x8b5141);
for(let i=0;i<11;i++){
 const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.8,4,7),botMat.clone());b.position.y=1;b.castShadow=true;g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.24,18,14),skin);h.position.y=1.75;g.add(h);
 for(const side of [-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.025,8,8),new THREE.MeshStandardMaterial({color:0xe8dfce}));eye.position.set(side*.075,1.79,-.215);g.add(eye);const pupil=new THREE.Mesh(new THREE.SphereGeometry(.012,8,8),rubberMat);pupil.position.set(side*.075,1.79,-.236);g.add(pupil)}
 const botArmL=limb(g,[-.32,1.35,0],[-.42,.98,-.2],.11,botMat),botArmR=limb(g,[.32,1.35,0],[.42,.98,-.2],.11,botMat);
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