import * as THREE from 'three';

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#171923');
scene.fog = new THREE.FogExp2('#171923', 0.012);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 130);
const clock = new THREE.Clock();

const hemi = new THREE.HemisphereLight(0xaab8d4, 0x25251e, 1.45); scene.add(hemi);
const moon = new THREE.DirectionalLight(0xd6c9ff, 2.25); moon.position.set(-12, 19, 12); moon.castShadow = true; moon.shadow.mapSize.set(1024,1024); moon.shadow.camera.left=-28; moon.shadow.camera.right=28; moon.shadow.camera.top=28; moon.shadow.camera.bottom=-28; moon.shadow.bias=-0.0004; scene.add(moon);
const warm = new THREE.PointLight(0xffc879, 34, 15, 2); warm.position.set(2,4,-3); scene.add(warm);
const violet = new THREE.PointLight(0x8865ff, 22, 17, 2); violet.position.set(-5,3,3); scene.add(violet);
const mat = (color, roughness=.8, metalness=0, extra={}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const mats = {
  ground: mat('#323b35'), bark:mat('#302b2b'), leaf:mat('#263b35'), leaf2:mat('#35473b'), stone:mat('#4b4b55'), moss:mat('#56614c'), gold:mat('#d4aa58',.34,.72), goldLight:mat('#ffe3a0',.28,.45), purple:mat('#49315e'), purple2:mat('#775187'), cloth:mat('#31203f'), skin:mat('#d6b59c'), hair:mat('#dedbd2'), hair2:mat('#f2eee2'), dark:mat('#171724'), enemy:mat('#242032',.48,.12,{emissive:'#34234f',emissiveIntensity:.45}), eye:mat('#ff54aa',.3,.05,{emissive:'#ff1684',emissiveIntensity:2.8}), card:mat('#f1d38b',.3,.25,{emissive:'#9b6de0',emissiveIntensity:.65}), glow:mat('#b996ff',.3,.1,{emissive:'#8d55ff',emissiveIntensity:2}), blueglow:mat('#93d9ff',.3,.1,{emissive:'#36b9ff',emissiveIntensity:2})
};
const unitSphere = new THREE.SphereGeometry(1, 12, 9);
const unitBox = new THREE.BoxGeometry(1,1,1);
function mesh(geometry, material, parent, pos=[0,0,0], scale=[1,1,1]) { const m=new THREE.Mesh(geometry,material); m.position.set(...pos); m.scale.set(...scale); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m; }
function cylinder(rt, rb, h, material, parent, pos=[0,0,0], seg=8) { return mesh(new THREE.CylinderGeometry(rt,rb,h,seg),material,parent,pos); }

// The clearing: an uneven, mossy island of ground under a canopy of blue moonlight.
const ground = mesh(new THREE.CircleGeometry(75, 96), mats.ground, scene, [0,-.16,0]); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true;
const groundDisk = mesh(new THREE.CircleGeometry(30, 64), mat('#414940'), scene, [0,-.145,0]); groundDisk.rotation.x=-Math.PI/2; groundDisk.receiveShadow=true;
const pathMat=mat('#554b43');
const path = mesh(new THREE.CircleGeometry(5,40),pathMat,scene,[0,-.13,-8],[1,1,1]); path.scale.set(1.5,1,3.4); path.rotation.x=-Math.PI/2;
const groundRings = [];
for(let i=0;i<34;i++){
  const a=Math.random()*Math.PI*2, r=5+Math.random()*27, x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(r<18 && Math.random()<.7) continue;
  const g=new THREE.Group(); g.position.set(x,-.1,z); g.rotation.y=Math.random()*6.28; scene.add(g);
  const rock=mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.55,0),Math.random()<.5?mats.stone:mats.moss,g,[0,.16,0],[1,.5,.8]);
  if(Math.random()>.5){const cap=mesh(new THREE.SphereGeometry(.14,8,6),mats.glow,g,[.15,.25,0],[1,.42,1]);cap.material=mats.blueglow;}
}
// Dense trees frame the playable clearing; warm lantern fruit gives depth to the forest.
for(let i=0;i<74;i++){
  const a=Math.random()*Math.PI*2, r=19+Math.random()*22, x=Math.cos(a)*r,z=Math.sin(a)*r;
  const tree=new THREE.Group(); tree.position.set(x,0,z); tree.rotation.y=Math.random()*6.28; const s=.72+Math.random()*1.2;tree.scale.setScalar(s);scene.add(tree);
  cylinder(.12,.32,3.4,mats.bark,tree,[0,1.55,0],7);
  for(let j=0;j<3;j++){
    const y=2.1+j*.82, radius=1.12-j*.2;
    const crown=mesh(new THREE.ConeGeometry(radius,2.1,7),j===1?mats.leaf2:mats.leaf,tree,[0,y,0]); crown.rotation.y=j*.77;
  }
  if(i%4===0){const orb=mesh(new THREE.SphereGeometry(.12,8,8),mats.goldLight,tree,[.36,2.75,.14]);orb.material=mat('#ffe8ad',.25,0,{emissive:'#ffb849',emissiveIntensity:2});const lamp=new THREE.PointLight(0xffbd67,1.4,4);lamp.position.copy(orb.position);tree.add(lamp);}
}
// Broken standing stones and an ancient, rune-lit ring of pillars.
for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7, x=Math.cos(a)*5.4,z=Math.sin(a)*5.4;
  const pillar=new THREE.Group();pillar.position.set(x,0,z);pillar.rotation.y=-a;scene.add(pillar);
  const stone=cylinder(.36,.5,2.3,mats.stone,pillar,[0,1.05,0],6);stone.rotation.z=(Math.random()-.5)*.11;
  mesh(new THREE.BoxGeometry(.78,.15,.65),mats.moss,pillar,[0,2.15,0]);
  const rune=mesh(new THREE.TorusGeometry(.22,.025,5,20),mats.blueglow,pillar,[0,1.45,.38]);rune.rotation.x=Math.PI/2;
}
const altar=mesh(new THREE.CylinderGeometry(1.35,1.65,.4,8),mats.stone,scene,[0,.08,0]);
const altarTop=mesh(new THREE.CylinderGeometry(1.18,1.35,.12,8),mats.moss,scene,[0,.34,0]);
const runeRing=mesh(new THREE.TorusGeometry(1.9,.025,5,64),mats.goldLight,scene,[0,.43,0]);runeRing.rotation.x=Math.PI/2;
for(let i=0;i<8;i++){const a=i*Math.PI/4;const crystal=mesh(new THREE.OctahedronGeometry(.15),mats.blueglow,scene,[Math.cos(a)*1.7,.56,Math.sin(a)*1.7]);}

// Lilia, seer of the old paths. Local forward is -Z.
const player=new THREE.Group();scene.add(player);
const lilia=new THREE.Group();player.add(lilia);
const skirt=mesh(new THREE.CylinderGeometry(.25,.57,1.28,12,1),mats.purple,lilia,[0,.76,0]);
skirt.rotation.z=.025;
const hem=mesh(new THREE.TorusGeometry(.55,.045,7,18),mats.gold,lilia,[0,.15,0]);hem.rotation.x=Math.PI/2;
const bodice=mesh(new THREE.CylinderGeometry(.27,.22,.63,10),mats.purple2,lilia,[0,1.55,0]);
const collar=mesh(new THREE.TorusGeometry(.22,.045,7,14),mats.gold,lilia,[0,1.87,0]);collar.rotation.x=Math.PI/2;
const belt=mesh(new THREE.TorusGeometry(.275,.042,7,16),mats.gold,lilia,[0,1.26,0]);belt.rotation.x=Math.PI/2;
mesh(new THREE.OctahedronGeometry(.095),mats.goldLight,lilia,[0,1.27,-.28],[.75,1.15,.5]);
const neck=cylinder(.105,.12,.22,mats.skin,lilia,[0,1.93,0],9);
const face=mesh(new THREE.SphereGeometry(.27,16,12),mats.skin,lilia,[0,2.18,-.015],[.83,1.05,.8]);
// Nose, eyes, brows: facing the negative Z axis.
mesh(new THREE.SphereGeometry(.045,8,6),mats.skin,lilia,[0,2.15,-.24],[.7,1,.8]);
for(const side of [-1,1]){mesh(new THREE.SphereGeometry(.025,8,6),mats.dark,lilia,[side*.095,2.23,-.23],[1,.62,.5]);mesh(new THREE.SphereGeometry(.044,8,6),mats.hair,lilia,[side*.18,2.3,.03],[.65,1.1,.8]);}
const hairCap=mesh(new THREE.SphereGeometry(.3,12,9),mats.hair,lilia,[0,2.39,.02],[1.08,.7,1]);
// Long, sculpted silver locks flow down her back and frame her face.
for(let side of [-1,1]){
  const lock=mesh(new THREE.CapsuleGeometry(.085,.96,3,7),side<0?mats.hair:mats.hair2,lilia,[side*.21,1.72,.16]);lock.rotation.z=side*.1;lock.rotation.x=-.1;
  const frontLock=mesh(new THREE.CapsuleGeometry(.06,.58,3,7),mats.hair2,lilia,[side*.22,2.05,-.13]);frontLock.rotation.z=-side*.12;frontLock.rotation.x=-.22;
  for(let j=0;j<3;j++){const curl=mesh(new THREE.SphereGeometry(.082,8,6),mats.hair2,lilia,[side*(.22+j*.025),1.21-j*.1,.17+j*.03],[.9,1.15,.9]);}
}
// Fine braids and a moonstone circlet.
const braid=mesh(new THREE.CylinderGeometry(.035,.045,.8,7),mats.gold,lilia,[0,2.38,.12]);braid.rotation.z=Math.PI/2;
mesh(new THREE.OctahedronGeometry(.075),mats.blueglow,lilia,[0,2.48,-.12]);
for(let side of [-1,1]){
  const arm=cylinder(.105,.14,.67,mats.purple,lilia,[side*.36,1.49,-.01],8);arm.rotation.z=-side*.34;
  const cuff=mesh(new THREE.TorusGeometry(.105,.027,6,12),mats.gold,lilia,[side*.46,1.22,-.035]);cuff.rotation.z=side*.34;
  mesh(new THREE.SphereGeometry(.075,8,6),mats.skin,lilia,[side*.48,1.15,-.04]);
}
const bookDeck=new THREE.Group();bookDeck.position.set(.53,1.35,-.12);lilia.add(bookDeck);
function makeCard(parent,scale=1){const g=new THREE.Group();parent.add(g);mesh(new THREE.BoxGeometry(.29*scale,.4*scale,.025*scale),mats.gold,g);mesh(new THREE.BoxGeometry(.25*scale,.36*scale,.029*scale),mat('#30213e',.42,.2,{emissive:'#4e3372',emissiveIntensity:.6}),g,[0,0,.008]);mesh(new THREE.OctahedronGeometry(.07*scale),mats.goldLight,g,[0,0,.03]);const r=mesh(new THREE.TorusGeometry(.08*scale,.008*scale,4,12),mats.blueglow,g,[0,0,.03]);return g;}
for(let i=0;i<4;i++){const c=makeCard(bookDeck,.55);c.position.set((i-1.5)*.055,(i-1.5)*.026,i*.009);c.rotation.z=(i-1.5)*.08;}
const satchel=mesh(new THREE.SphereGeometry(.23,9,7),mats.cloth,lilia,[-.32,.76,.31],[1,.83,.58]);
const charm=mesh(new THREE.OctahedronGeometry(.075),mats.goldLight,lilia,[-.32,.72,.08]);
const feet=[];for(let side of [-1,1]){const foot=mesh(new THREE.SphereGeometry(.12,8,6),mats.dark,lilia,[side*.19,.1,-.05],[1,.55,1.4]);feet.push(foot);}
const playerGlow=new THREE.PointLight(0x9f6eff,2.2,5);playerGlow.position.set(0,1.2,0);player.add(playerGlow);

// A shadow-wolf assembled from low-poly forms, animated by the update loop.
const enemies=[];const projectiles=[];const particles=[];let defeated=0,health=100,mana=100,castTimer=0,moonTimer=0,hitTimer=0,dodgeTimer=0,dodgeCooldown=0,elapsed=0,gameOver=false;
function createEnemy(x,z){
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
  const body=new THREE.Group();root.add(body);
  mesh(new THREE.SphereGeometry(.52,10,8),mats.enemy,body,[0,.64,0],[.78,.7,1.1]);
  mesh(new THREE.SphereGeometry(.3,10,7),mats.enemy,body,[0,.95,-.45],[.85,.8,.83]);
  for(const side of [-1,1]){
    const eye=mesh(new THREE.SphereGeometry(.065,8,6),mats.eye,body,[side*.17,1.03,-.69]);
    const horn=mesh(new THREE.ConeGeometry(.11,.42,5),mats.stone,body,[side*.23,1.28,-.42]);horn.rotation.z=side*.3;horn.rotation.x=-.18;
    for(const xleg of [-1,1]){const leg=cylinder(.07,.105,.48,mats.enemy,body,[side*.31,.26,xleg*.33],6);leg.rotation.z=side*.12;}
  }
  const tail=mesh(new THREE.ConeGeometry(.13,.72,6),mats.enemy,body,[0,.71,.76]);tail.rotation.x=Math.PI/2;tail.rotation.z=.25;
  const lamp=new THREE.PointLight(0xd42c91,1.35,3);lamp.position.set(0,1,-.45);root.add(lamp);
  const healthbg=mesh(new THREE.PlaneGeometry(1.12,.075),mat('#19151f'),root,[0,1.63,0]);healthbg.rotation.x=-.18;
  const healthbar=mesh(new THREE.PlaneGeometry(1,.045),mat('#dc6eaa',.5,0,{emissive:'#8d2861',emissiveIntensity:.6}),root,[0,1.64,-.008]);healthbar.rotation.x=-.18;
  const enemy={root,body,hp:3,maxHp:3,attack:0,phase:Math.random()*6,healthbar,alive:true};enemies.push(enemy);return enemy;
}
const initialSpawns=[[-12,-10],[13,-12],[-16,2],[15,5],[1,-20]];
initialSpawns.forEach(([x,z],i)=>setTimeout(()=>{if(!gameOver)createEnemy(x,z)},750+i*850));

const keys=new Set();let joy={x:0,y:0,active:false},pointerWorld=null,toastTimer=0;
const ui={health:document.querySelector('#health-bar'),healthText:document.querySelector('#health-text'),mana:document.querySelector('#mana-bar'),manaText:document.querySelector('#mana-text'),count:document.querySelector('#objective-count'),progress:document.querySelector('#quest-progress'),wave:document.querySelector('#wave-banner'),boss:document.querySelector('#boss-banner'),toast:document.querySelector('#toast'),reticle:document.querySelector('#reticle'),flash:document.querySelector('#damage-flash'),completion:document.querySelector('#completion')};
function showToast(text){ui.toast.textContent=text;ui.toast.classList.add('show');toastTimer=2.1;}
function updateHud(){ui.health.style.width=`${health}%`;ui.healthText.textContent=Math.ceil(health);ui.mana.style.width=`${mana}%`;ui.manaText.textContent=Math.floor(mana);ui.count.textContent=`${defeated} / 5`;ui.progress.style.width=`${defeated/5*100}%`;}
function makeBurst(position,color,count=12,power=1){
  for(let i=0;i<count;i++){
    const material=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95});
    const p=mesh(new THREE.SphereGeometry(.035+Math.random()*.045,6,5),material,scene,position.toArray());
    p.userData.velocity=new THREE.Vector3((Math.random()-.5)*power*3,Math.random()*power*2,(Math.random()-.5)*power*3);p.userData.life=.45+Math.random()*.55;particles.push(p);
  }
  const flash=new THREE.PointLight(color,5,4,2);flash.position.copy(position);scene.add(flash);flash.userData.life=.22;particles.push(flash);
}
function makeRaven(){
  const g=new THREE.Group();
  mesh(new THREE.SphereGeometry(.12,8,6),mats.glow,g,[0,0,0],[.78,.62,1.55]);
  const head=mesh(new THREE.SphereGeometry(.09,8,6),mats.card,g,[0,.03,-.17]);
  const beak=mesh(new THREE.ConeGeometry(.055,.18,5),mats.goldLight,g,[0,.01,-.3]);beak.rotation.x=-Math.PI/2;
  const wings=[];
  for(const s of [-1,1]){const wing=mesh(new THREE.BoxGeometry(.08,.035,.46),mats.blueglow,g,[s*.22,.02,0]);wing.rotation.y=s*.27;wings.push(wing);const feather=mesh(new THREE.ConeGeometry(.06,.32,5),mats.glow,g,[s*.31,.01,.19]);feather.rotation.x=Math.PI/2;feather.rotation.z=s*.38;}
  g.userData.wings=wings;return g;
}
function throwCard(){
  if(gameOver||castTimer>0)return;castTimer=.4;
  const candidates=enemies.filter(e=>e.alive&&e.root.position.distanceTo(player.position)<22);
  let target=null;
  if(candidates.length){candidates.sort((a,b)=>a.root.position.distanceTo(player.position)-b.root.position.distanceTo(player.position));target=candidates[0];}
  let dir;
  if(pointerWorld){dir=pointerWorld.clone().sub(player.position);dir.y=0;}
  else if(target)dir=target.root.position.clone().sub(player.position);
  else dir=new THREE.Vector3(0,0,-1);
  if(dir.lengthSq()<.01)dir.set(0,0,-1);dir.normalize();
  lilia.rotation.y=Math.atan2(-dir.x,-dir.z);
  const start=player.position.clone().add(new THREE.Vector3(0,1.47,0)).addScaledVector(dir,.55);
  const card=makeCard(scene,.78);card.position.copy(start);card.rotation.x=-.12;
  const cardGlow=new THREE.PointLight(0xb487ff,1.4,3);card.add(cardGlow);
  projectiles.push({object:card,start,target,dir:dir.clone(),age:0,phase:0,kind:'card'});
  makeBurst(start,new THREE.Color('#c7a4ff'),3,.35);
}
function moonfall(){
  if(gameOver||moonTimer>0)return;
  if(mana<35){showToast('Not enough arcana');return;}
  mana-=35;moonTimer=5.8;updateHud();showToast('THE MOON REMEMBERS');
  const center=player.position.clone();
  const disc=mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:'#b79cff',transparent:true,opacity:.28,side:THREE.DoubleSide}),scene,[center.x,.08,center.z]);disc.rotation.x=-Math.PI/2;disc.userData.life=.75;disc.userData.max=.75;particles.push(disc);
  const ring=mesh(new THREE.TorusGeometry(1,.07,7,48),mats.blueglow,scene,[center.x,.14,center.z]);ring.rotation.x=Math.PI/2;ring.userData.life=.75;ring.userData.ring=true;particles.push(ring);
  const beam=mesh(new THREE.CylinderGeometry(.35,2.8,8,20,1,true),new THREE.MeshBasicMaterial({color:'#c5aaff',transparent:true,opacity:.18,side:THREE.DoubleSide}),scene,[center.x,4,center.z]);beam.userData.life=.55;beam.userData.beam=true;particles.push(beam);
  makeBurst(center.clone().add(new THREE.Vector3(0,.6,0)),new THREE.Color('#b19aff'),34,2.4);
  for(const enemy of enemies){if(enemy.alive&&enemy.root.position.distanceTo(center)<8){enemy.hp-=3;updateEnemyHealth(enemy);makeBurst(enemy.root.position.clone().add(new THREE.Vector3(0,1,0)),new THREE.Color('#bd9aff'),18,2);if(enemy.hp<=0)killEnemy(enemy);}}
}
function updateEnemyHealth(e){e.healthbar.scale.x=Math.max(.01,e.hp/e.maxHp);e.healthbar.position.x=-(1-e.hp/e.maxHp)*.5;}
function killEnemy(e){if(!e.alive)return;e.alive=false;makeBurst(e.root.position.clone().add(new THREE.Vector3(0,.7,0)),new THREE.Color('#ec8bd1'),25,2.3);scene.remove(e.root);defeated++;mana=Math.min(100,mana+9);updateHud();if(defeated>=5){gameOver=true;ui.boss.classList.add('show');setTimeout(()=>ui.completion.classList.add('show'),1800);}else if(defeated===2)showToast('A memory stirs in the cards');}
function hurt(amount){if(hitTimer>0||dodgeTimer>0||gameOver)return;health=Math.max(0,health-amount);hitTimer=1.05;ui.flash.classList.remove('hit');void ui.flash.offsetWidth;ui.flash.classList.add('hit');updateHud();if(health<=0){health=100;mana=Math.max(30,mana-20);player.position.set(0,0,7);showToast('The old paths give you another chance');updateHud();}}

window.addEventListener('keydown',e=>{keys.add(e.code);if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Space')dodge();if(e.code==='KeyQ')moonfall();if(e.code==='KeyE'||e.code==='Enter')throwCard();});
window.addEventListener('keyup',e=>keys.delete(e.code));
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const ndc=new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);const ray=new THREE.Raycaster();ray.setFromCamera(ndc,camera);const plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);const hit=new THREE.Vector3();if(ray.ray.intersectPlane(plane,hit)){pointerWorld=hit;const target=enemies.some(a=>a.alive&&a.root.position.distanceTo(hit)<2);ui.reticle.style.left=`${e.clientX}px`;ui.reticle.style.top=`${e.clientY}px`;ui.reticle.style.opacity=target?'.8':'0';}});
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0)throwCard();});
function dodge(){if(gameOver||dodgeCooldown>0)return;dodgeCooldown=1.25;dodgeTimer=.43;const move=new THREE.Vector3((keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+joy.x,0,(keys.has('KeyS')?1:0)-(keys.has('KeyW')?1:0)+joy.y);if(move.lengthSq()<.05)move.set(0,0,1);move.normalize();player.userData.dodge=move.multiplyScalar(9);makeBurst(player.position.clone().add(new THREE.Vector3(0,.7,0)),new THREE.Color('#ba9cff'),10,1.5);}
document.querySelector('#cast-button').addEventListener('pointerdown',e=>{e.preventDefault();throwCard();});document.querySelector('#moon-button').addEventListener('pointerdown',e=>{e.preventDefault();moonfall();});document.querySelector('#dodge-button').addEventListener('pointerdown',e=>{e.preventDefault();dodge();});
document.querySelector('#again-button').addEventListener('click',()=>location.reload());
document.querySelector('#sound-toggle').addEventListener('click',e=>{e.currentTarget.textContent=e.currentTarget.textContent==='♫'?'♪':'♫';showToast('The forest listens');});
const joystick=document.querySelector('#joystick'),knob=document.querySelector('#joy-knob');
function joyUpdate(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),max=42,k=Math.min(1,len/max);joy.x=dx/(len||1)*k;joy.y=dy/(len||1)*k;knob.style.transform=`translate(${joy.x*max}px,${joy.y*max}px)`;}
joystick.addEventListener('pointerdown',e=>{e.preventDefault();joy.active=true;joystick.setPointerCapture(e.pointerId);joyUpdate(e);});joystick.addEventListener('pointermove',e=>{if(joy.active)joyUpdate(e);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])joystick.addEventListener(ev,()=>{joy.active=false;joy.x=joy.y=0;knob.style.transform='translate(0,0)';});
setTimeout(()=>ui.wave.classList.add('show'),450);setTimeout(()=>ui.wave.classList.remove('show'),3900);

function update(dt){
  elapsed+=dt;castTimer=Math.max(0,castTimer-dt);moonTimer=Math.max(0,moonTimer-dt);hitTimer=Math.max(0,hitTimer-dt);dodgeTimer=Math.max(0,dodgeTimer-dt);dodgeCooldown=Math.max(0,dodgeCooldown-dt);toastTimer=Math.max(0,toastTimer-dt);if(toastTimer===0)ui.toast.classList.remove('show');
  const input=new THREE.Vector3((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+joy.x,0,(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+joy.y);
  if(input.lengthSq()>1)input.normalize();
  const speed=4.2;
  if(dodgeTimer>0&&player.userData.dodge){player.position.addScaledVector(player.userData.dodge,dt);}
  else{player.position.x+=input.x*speed*dt;player.position.z+=input.z*speed*dt;}
  player.position.x=THREE.MathUtils.clamp(player.position.x,-27,27);player.position.z=THREE.MathUtils.clamp(player.position.z,-27,26);
  if(input.lengthSq()>.03){lilia.rotation.y=Math.atan2(-input.x,-input.z);}
  else if(pointerWorld){const face=pointerWorld.clone().sub(player.position);if(face.lengthSq()>.2)lilia.rotation.y=Math.atan2(-face.x,-face.z);}
  const bob=Math.sin(elapsed*8)*(input.lengthSq()>.02?.045:.018);lilia.position.y=bob+(dodgeTimer>0?Math.sin((.43-dodgeTimer)/.43*Math.PI)*.22:0);lilia.rotation.z=input.lengthSq()>.02?-.035*input.x:0;
  feet.forEach((f,i)=>{f.position.y=.1+Math.max(0,Math.sin(elapsed*8+i*Math.PI))*.04;});
  // A close, slightly elevated over-the-shoulder view keeps Lilia and the path readable.
  const desiredCamera=new THREE.Vector3(player.position.x,player.position.y+4.3,player.position.z+8.7);
  camera.position.lerp(desiredCamera,1-Math.exp(-dt*4.4));
  const look=new THREE.Vector3(player.position.x,player.position.y+1.18,player.position.z-2.1);camera.lookAt(look);
  // Shadow-wraiths prowl toward Lilia, circling to keep their approach visible.
  for(const e of enemies){if(!e.alive)continue;e.phase+=dt*4.7;e.attack=Math.max(0,e.attack-dt);const delta=player.position.clone().sub(e.root.position);delta.y=0;const distance=delta.length();
    if(distance>1.48){delta.normalize();const speedEnemy=distance>11?1.05:1.38;e.root.position.addScaledVector(delta,speedEnemy*dt);e.root.rotation.y=Math.atan2(delta.x,delta.z);}
    else if(e.attack<=0){e.attack=1.12;hurt(9);}
    e.body.position.y=Math.sin(e.phase)*.055;e.body.rotation.z=Math.sin(e.phase*.5)*.04;
    e.healthbar.quaternion.copy(camera.quaternion);
    if(e.root.position.distanceTo(player.position)<1.3&&e.attack<.7)e.root.position.addScaledVector(e.root.position.clone().sub(player.position).normalize(),dt*.4);
  }
  for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.age+=dt;
    if(p.kind==='card'&&p.age>.23){const pos=p.object.position.clone();scene.remove(p.object);p.object=makeRaven();p.object.position.copy(pos);scene.add(p.object);p.kind='raven';p.phase=1;makeBurst(pos,new THREE.Color('#c8a5ff'),8,.8);}
    const target=p.target&&p.target.alive?p.target:null;
    let dest;
    if(target)dest=target.root.position.clone().add(new THREE.Vector3(0,.8,0));
    else dest=p.start.clone().add(p.dir.clone().multiplyScalar(19)).add(new THREE.Vector3(0,.7,0));
    const d=dest.sub(p.object.position),dist=d.length();
    if(dist>0.001){d.normalize();p.object.position.addScaledVector(d,(p.kind==='card'?12:17)*dt);p.object.lookAt(p.object.position.clone().add(d));}
    p.object.rotation.z+=Math.sin(elapsed*28)*dt*.18;
    if(p.kind==='raven'&&p.object.userData.wings){const flap=Math.sin(elapsed*25)*.5;p.object.userData.wings.forEach((w,j)=>w.rotation.z=(j===0?-1:1)*flap);}
    if(target&&dist<.72){target.hp-=1;updateEnemyHealth(target);makeBurst(target.root.position.clone().add(new THREE.Vector3(0,.85,0)),new THREE.Color('#d5b4ff'),13,1.5);if(target.hp<=0)killEnemy(target);scene.remove(p.object);projectiles.splice(i,1);}
    else if(p.age>2.6||(!target&&p.age>1.7)){if(p.kind==='raven')makeBurst(p.object.position,new THREE.Color('#b791ff'),5,.5);scene.remove(p.object);projectiles.splice(i,1);}
  }
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.userData.life-=dt;const life=p.userData.life;
    if(p.userData.velocity){p.position.addScaledVector(p.userData.velocity,dt);p.userData.velocity.y-=dt*2.5;p.material.opacity=Math.max(0,life);p.scale.multiplyScalar(1-dt*.45);}
    if(p.userData.ring){const progress=1-life/.75;p.scale.setScalar(1+progress*7);p.material.opacity=Math.max(0,life/.75);}
    if(p.userData.beam){p.material.opacity=Math.max(0,life*0.45);}
    if(p.userData.max&&p.geometry.type==='CircleGeometry'){const progress=1-life/p.userData.max;p.scale.setScalar(1+progress*7);p.material.opacity=Math.max(0,.28*(life/p.userData.max));}
    if(life<=0){scene.remove(p);if(p.material&&p.material.dispose)p.material.dispose();particles.splice(i,1);}
  }
  mana=Math.min(100,mana+dt*1.7);updateHud();
}
function render(){requestAnimationFrame(render);const dt=Math.min(clock.getDelta(),.05);if(!gameOver)update(dt);renderer.render(scene,camera);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<700?58:54;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);}
window.addEventListener('resize',resize);resize();player.position.set(0,0,7);updateHud();render();
