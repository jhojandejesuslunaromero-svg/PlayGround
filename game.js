import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const $=s=>document.querySelector(s), canvas=$('#world');
const worlds=[['GLOAMWOOD','The Hollow Path','MISTWOOD','#4d5264','#191c2d'],['GOTHIC KEEP','The Widow’s Hall','CASTLE','#57404d','#171322'],['HAUNTED WOOD','The Whispering Boughs','FOREST','#375346','#121b20'],['INFERNAL DEEP','The Cinder March','HELL','#70433d','#231719'],['FROSTFALL','The Glass Kingdom','ICE','#477087','#16232d'],['SKYREALM','The Shattered Aeries','SKY','#687a91','#20253b'],['PELAGIA','The Drowned City','SEA','#287785','#122331'],['SANDS OF TIME','The Hourglass Sea','DESERT','#9b7a50','#34251c'],['ASTRAL SEA','The Quiet Galaxy','SPACE','#53406e','#17132a'],['THE LAST VEIL','The Cosmic Garden','COSMOS','#714b86','#211731']];
const cards=[
 {name:'The Seer',level:1,symbol:'✧',rarity:'COMMON',color:'#b9a2ff',type:'bolt',desc:'A true beginning. A radiant arcana bolt.'},
 {name:'The Dragon',level:3,symbol:'♨',rarity:'RARE',color:'#ff876a',type:'fire',desc:'A living flame dragon tears through the veil.'},
 {name:'The Aegis',level:5,symbol:'⬡',rarity:'RARE',color:'#f4d276',type:'shield',desc:'A golden shield turns aside harm.'},
 {name:'The Tempest',level:8,symbol:'ϟ',rarity:'EPIC',color:'#9bd8ff',type:'lightning',desc:'Call a lightning strike from the heavens.'},
 {name:'The Hanged Frost',level:12,symbol:'❄',rarity:'EPIC',color:'#96eaff',type:'ice',desc:'Freeze foes in a crystal breath.'},
 {name:'The Tea',level:15,symbol:'♨',rarity:'RARE',color:'#e4c99c',type:'heal',desc:'A restorative tea, steeped in moonlight.'},
 {name:'The Chains',level:18,symbol:'∞',rarity:'EPIC',color:'#ffd77a',type:'chains',desc:'Bind an enemy in celestial gold.'},
 {name:'The Blades',level:22,symbol:'⚔',rarity:'EPIC',color:'#e8d9ff',type:'swords',desc:'A rain of luminous blades.'},
 {name:'The Moon',level:27,symbol:'☾',rarity:'LEGENDARY',color:'#c4afff',type:'moon',desc:'Time holds its breath for five seconds.'},
 {name:'The Star',level:32,symbol:'✹',rarity:'LEGENDARY',color:'#ffe69b',type:'star',desc:'A newborn sun blooms in a supernova.'},
 {name:'Death',level:38,symbol:'☠',rarity:'LEGENDARY',color:'#a9e3ca',type:'death',desc:'The ghost army answers the call.'},
 {name:'The Tower',level:45,symbol:'♜',rarity:'LEGENDARY',color:'#ff9d87',type:'tower',desc:'The old order crumbles into starlight.'},
 {name:'The Sun',level:52,symbol:'☼',rarity:'LEGENDARY',color:'#ffdb65',type:'sun',desc:'A golden dawn burns across the field.'},
 {name:'The World',level:60,symbol:'◎',rarity:'COSMIC',color:'#82e8d7',type:'world',desc:'The battlefield changes its nature.'},
 {name:'The Universe',level:70,symbol:'✺',rarity:'COSMIC',color:'#c89bff',type:'universe',desc:'Planets turn; a black hole opens.'},
 {name:'Reality',level:80,symbol:'❋',rarity:'COSMIC',color:'#ff99d5',type:'reality',desc:'Rewrite the rules. Turn harm to flowers.'},
 {name:'Destiny',level:90,symbol:'⚖',rarity:'COSMIC',color:'#f3d9a1',type:'destiny',desc:'Fate has already chosen your victory.'},
 {name:'The Goddess',level:100,symbol:'♕',rarity:'COSMIC',color:'#fff0af',type:'goddess',desc:'Become the cosmos. Magic without end.'}
];
const bosses=['The Skeleton King','The Ice Queen','The Ember Wyrm','Chthon, Red Demon','The Scarlet Witch','The Void Emperor','The Drowned Oracle','The Sand Chronarch','The Star Eater','Evanora, Witch of the End'];
const enemyNames=['Shadow Wraith','Hollow Skeleton','Nightfang','Ash Imp','Ruin Golem','Thorn Witch','Frost Revenant','Void Stalker','Clockwork Husk'];
let saved={};try{saved=JSON.parse(localStorage.getItem('lilia-save')||'{}')}catch{}
let state={started:false,paused:false,level:Math.max(1,saved.level||1),xp:saved.xp||0,stage:Math.max(1,saved.stage||1),health:100,mana:100,kills:saved.kills||0,wave:1,dead:false,selected:0,combo:null,shield:0,castCooldown:0,enemyCooldown:0,cleared:false};
let scene,camera,renderer,clock,player,playerRoot,ground,worldGroup,enemyGroup,fxGroup,decorGroup,playerParts=[],enemies=[],projectiles=[],effects=[],keys={},moveStick={x:0,y:0},audioCtx=null,soundOn=true,cardMeshes=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function init3d(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x191724);scene.fog=new THREE.FogExp2(0x191724,.018);
 camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,180);camera.position.set(0,6.6,10.5);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
 scene.add(new THREE.HemisphereLight(0xc9c9ed,0x272330,2.1));let key=new THREE.DirectionalLight(0xffdfbd,3.2);key.position.set(-5,12,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);let rim=new THREE.DirectionalLight(0x9c75ff,2.4);rim.position.set(5,6,-8);scene.add(rim);
 worldGroup=new THREE.Group();scene.add(worldGroup);decorGroup=new THREE.Group();worldGroup.add(decorGroup);enemyGroup=new THREE.Group();scene.add(enemyGroup);fxGroup=new THREE.Group();scene.add(fxGroup);
 makeWorld();player=makeLilia();scene.add(player);player.position.set(0,0,1.2);
 clock=new THREE.Clock();window.addEventListener('resize',resize);animate();
}
function mat(color,rough=.72,metal=0,emissive=0){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive:emissive||color,emissiveIntensity:emissive?0.18:0})}
function box(parent,x,y,z,sx,sy,sz,material){let m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,x,y,z,s,material){let m=new THREE.Mesh(new THREE.SphereGeometry(s,14,12),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function makeWorld(){
 while(decorGroup.children.length)decorGroup.remove(decorGroup.children[0]);
 let idx=Math.floor((state.stage-1)/5)%worlds.length,w=worlds[idx],col=new THREE.Color(w[3]),night=new THREE.Color(w[4]);scene.background=night;scene.fog.color=night;scene.fog.density=idx===8?.012:.018;
 let floorMat=mat(col,1);floorMat.color.multiplyScalar(.47);let floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;decorGroup.add(floor);
 // Carved circular arena and luminous runic ring.
 let disk=new THREE.Mesh(new THREE.CircleGeometry(8,64),new THREE.MeshStandardMaterial({color:0x282132,roughness:.89,metalness:.18}));disk.rotation.x=-Math.PI/2;disk.position.y=-.09;decorGroup.add(disk);
 for(let r of [6.8,7.15]){let ring=new THREE.Mesh(new THREE.TorusGeometry(r,.018,6,100),new THREE.MeshBasicMaterial({color:idx===4?0x83d8ff:idx>7?0xc38cff:0xb19261,transparent:true,opacity:.35}));ring.rotation.x=Math.PI/2;ring.position.y=-.045;decorGroup.add(ring)}
 let tilemat=mat(0x514753);for(let i=0;i<36;i++){let a=i*2.399,r=3.1+(i%5)*.8,x=Math.cos(a)*r,z=Math.sin(a)*r;let p=box(decorGroup,x,-.07,z,.55,.09,.38,tilemat);p.rotation.y=a*.45}
 const treeMat=mat(idx===4?0x7394a1:idx===3?0x70483b:0x34423e),trunk=mat(0x40313a),stone=mat(0x5b5260),glow= new THREE.MeshBasicMaterial({color:idx===4?0xa9e6ff:0x9b75c6});
 for(let i=0;i<22;i++){let a=i*Math.PI*2/22,r=10+Math.sin(i*4)*1.5,x=Math.cos(a)*r,z=Math.sin(a)*r;let g=new THREE.Group();g.position.set(x,0,z);decorGroup.add(g);
  if(idx===7||idx===8||idx===9){let ob=sphere(g,0,1.1,0,.7,treeMat);ob.scale.set(1.6,.5,1.1);let sp=sphere(g,Math.sin(i)*1,1.8,0,.38,glow);sp.material=glow;}
  else{let t=new THREE.Mesh(new THREE.CylinderGeometry(.13,.25,2.8,7),trunk);t.position.y=1.4;t.castShadow=true;g.add(t);for(let j=0;j<3;j++){let crown=new THREE.Mesh(new THREE.ConeGeometry(1.2-j*.19,2.2,7),treeMat);crown.position.set(Math.sin(i+j)*.35,2.4+j*.65,0);crown.castShadow=true;g.add(crown)}}
 }
 // ancient stone arch behind the combat space
 for(let side of [-1,1]){let pillar=box(decorGroup,side*5.7,2.2,-11,.8,4.4,.75,stone);pillar.rotation.z=side*-.04;let cap=box(decorGroup,side*5.7,4.5,-11,1.25,.25,1.1,mat(0x817087,.5,.3));}
 let lintel=box(decorGroup,0,4.5,-11,11.8,.38,.8,mat(0x65546b,.45,.2));
 for(let i=0;i<7;i++){let orb=sphere(decorGroup,-4.5+i*1.5,4.08,-10.48,.08,glow);orb.material=glow}
 for(let i=0;i<24;i++){let x=(Math.random()-.5)*25,z=(Math.random()-.5)*25;if(Math.abs(x)<4&&z<3&&z>-8)continue;let p=sphere(decorGroup,x,.15+Math.random()*1.7,z,.025+Math.random()*.04,new THREE.MeshBasicMaterial({color:Math.random()>.5?0xc0a1ff:0xd9c38b,transparent:true,opacity:.55}));p.userData.float=Math.random()*6}
}
function makeLilia(){
 let root=new THREE.Group();playerRoot=root;const purple=mat(0x553b72,.56,.12),dark=mat(0x281d38),skin=mat(0xd0ac9b),white=mat(0xe4dfe0,.7),gold=new THREE.MeshStandardMaterial({color:0xd9b35f,metalness:.77,roughness:.25,emissive:0x7a4b11,emissiveIntensity:.23}),shoe=mat(0x2d2338);
 let body=new THREE.Mesh(new THREE.CylinderGeometry(.26,.64,1.28,12,1),purple);body.position.y=1.02;body.castShadow=true;root.add(body);playerParts.push(body);
 let waist=new THREE.Mesh(new THREE.CylinderGeometry(.26,.31,.23,12),dark);waist.position.y=1.54;root.add(waist);
 let neck=new THREE.Mesh(new THREE.CylinderGeometry(.105,.12,.19,10),skin);neck.position.y=1.76;root.add(neck);
 let head=sphere(root,0,2.02,0,.34,skin);head.scale.set(.82,1.08,.88);
 let hair=sphere(root,0,2.17,-.06,.39,white);hair.scale.set(1,1.18,.88);
 let faceCover=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12,0,Math.PI*2,0,Math.PI*.56),skin);faceCover.position.set(0,2.02,.08);root.add(faceCover);
 // long silver locks, framing a composed, aged face
 for(let side of [-1,1]){let lock=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,.95,8),white);lock.position.set(side*.28,1.69,.06);lock.rotation.z=side*.09;root.add(lock);let earring=new THREE.Mesh(new THREE.TorusGeometry(.09,.025,7,16),gold);earring.position.set(side*.32,1.65,.16);root.add(earring);}
 let bun=sphere(root,0,2.43,-.14,.28,white);bun.scale.set(1,.8,1);
 let hatBrim=new THREE.Mesh(new THREE.CylinderGeometry(.64,.64,.075,24),dark);hatBrim.position.y=2.38;root.add(hatBrim);let hat=new THREE.Mesh(new THREE.ConeGeometry(.39,.82,16),purple);hat.position.y=2.78;hat.rotation.z=-.12;root.add(hat);let hatband=new THREE.Mesh(new THREE.TorusGeometry(.33,.035,6,20),gold);hatband.position.y=2.56;root.add(hatband);
 for(let yy of [1.32,.93,.58]){let chain=new THREE.Mesh(new THREE.TorusGeometry(yy===1.32?.39:yy===.93?.49:.56,.018,6,32),gold);chain.rotation.x=Math.PI/2;chain.position.y=yy;root.add(chain)}
 let arms=[];for(let side of [-1,1]){let arm=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,.66,9),purple);arm.position.set(side*.39,1.45,.02);arm.rotation.z=side*-.3;root.add(arm);arms.push(arm);let cuff=new THREE.Mesh(new THREE.TorusGeometry(.12,.028,6,14),gold);cuff.position.set(side*.5,1.18,.02);cuff.rotation.x=Math.PI/2;root.add(cuff);let foot=new THREE.Mesh(new THREE.SphereGeometry(.15,10,8),shoe);foot.position.set(side*.2,.12,.03);foot.scale.set(1,.65,1.5);root.add(foot)}
 root.userData.arms=arms;
 let card=new THREE.Group();let cm=new THREE.Mesh(new THREE.BoxGeometry(.36,.5,.025),new THREE.MeshStandardMaterial({color:0xe9d9b4,emissive:0xc9aaff,emissiveIntensity:1.2,metalness:.35,roughness:.3}));card.add(cm);let sig=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshBasicMaterial({color:0xe5bdff}));card.add(sig);card.position.set(.56,1.43,.2);card.rotation.y=-.25;root.add(card);root.userData.card=card;
 let aura=new THREE.Mesh(new THREE.TorusGeometry(.62,.018,6,36),new THREE.MeshBasicMaterial({color:0xbca0ff,transparent:true,opacity:.42}));aura.rotation.x=Math.PI/2;aura.position.y=.08;root.add(aura);
 return root;
}
function makeEnemy(boss=false){
 let g=new THREE.Group(),id=Math.floor(Math.random()*enemyNames.length),bossName=bosses[(Math.ceil(state.stage/5)-1)%bosses.length];
 let col=boss?0x9b344f:[0x51475f,0x6a5560,0x394b60,0x6f493e,0x45495a][id%5],bodymat=mat(col,.48,.2,boss?0x330819:0x100716),bone=mat(0xbba987),eye=new THREE.MeshBasicMaterial({color:boss?0xff434f:0xc881ff});
 let torso=new THREE.Mesh(new THREE.IcosahedronGeometry(boss?0.78:.46,1),bodymat);torso.position.y=boss?1.35:.84;torso.scale.set(.85,1.08,.75);torso.castShadow=true;g.add(torso);
 let head=sphere(g,0,boss?2.34:1.55,0,boss?.53:.35,boss?bone:bodymat);head.scale.set(.85,1.05,.8);
 for(let s of [-1,1]){let e=sphere(g,s*(boss?.19:.13),boss?2.4:1.59,.28,.075,eye);let arm=new THREE.Mesh(new THREE.CylinderGeometry(.13,.21,boss?1.25:.82,8),bodymat);arm.position.set(s*(boss?.68:.48),boss?1.28:.78,0);arm.rotation.z=s*.28;g.add(arm);let spike=new THREE.Mesh(new THREE.ConeGeometry(boss?.17:.12,boss?.75:.45,7),bone);spike.position.set(s*(boss?.61:.4),boss?2.8:1.9,-.08);spike.rotation.z=s*-.25;g.add(spike)}
 let legmat=bodymat;for(let s of [-1,1]){let l=new THREE.Mesh(new THREE.CylinderGeometry(.14,.11,boss?.9:.58,7),legmat);l.position.set(s*.23,boss?.42:.28,.02);g.add(l)}
 if(boss){let ring=new THREE.Mesh(new THREE.TorusGeometry(1.05,.04,8,32),new THREE.MeshBasicMaterial({color:0xff708d,transparent:true,opacity:.75}));ring.position.y=3;ring.rotation.x=Math.PI/2;g.add(ring);let crown=new THREE.Mesh(new THREE.ConeGeometry(.67,.58,5),mat(0xd0a361,.25,.7));crown.position.y=2.84;g.add(crown)}
 let hp=boss?300+state.stage*9:55+state.stage*8;g.userData={boss,hp,maxHp:hp,name:boss?bossName:enemyNames[id],speed:boss?.85:1.05+Math.random()*.32,attack:Math.random()*.8,phase:Math.random()*6,dead:false};
 let a=Math.random()*Math.PI*2,r=boss?7:5+Math.random()*4;g.position.set(Math.cos(a)*r,0,-4+Math.sin(a)*r*.58);enemyGroup.add(g);enemies.push(g);return g
}
function clearEnemies(){enemies.forEach(e=>enemyGroup.remove(e));enemies=[]}
function spawnWave(){
 clearEnemies();let boss=state.stage%5===0&&state.wave===3,count=boss?1:Math.min(3+state.wave-1+Math.floor(state.stage/3),8);for(let i=0;i<count;i++)makeEnemy(boss);
 let w=worlds[Math.floor((state.stage-1)/5)%worlds.length];$('#world-name').textContent=`${w[0]} · CHAPTER ${String(Math.floor((state.stage-1)/5)+1).padStart(2,'0')}`;$('#level-name').textContent=w[1];$('#stage-count').textContent=`${String(state.stage).padStart(2,'0')} / 50`;
 $('#wave-label').textContent=`WAVE ${String(state.wave).padStart(2,'0')}`;$('#enemy-count').textContent=boss?'BOSS ENCOUNTER':`${count} ${count===1?'FOE':'FOES'}`;
 $('#quest-title').textContent=boss?`Defeat ${bosses[(Math.ceil(state.stage/5)-1)%bosses.length]}`:'A whisper in the dark';$('#quest-copy').textContent=boss?'The omen has taken shape':'Defeat the shadow wraiths';$('#quest-check').textContent=`0/${count}`;
 $('#boss-hud').classList.toggle('show',boss);if(boss){$('#boss-title').textContent=bosses[(Math.ceil(state.stage/5)-1)%bosses.length].toUpperCase();$('#boss-health-label').textContent='100%';$('#boss-fill').style.width='100%'}
 $('#objective-banner strong').textContent=boss?`A great enemy stirs: ${bosses[(Math.ceil(state.stage/5)-1)%bosses.length]}`:'Clear the hollow path';$('#objective-banner').classList.add('show');setTimeout(()=>$('#objective-banner').classList.remove('show'),2500);
}
function activeCards(){return cards.filter(c=>state.level>=c.level)}
function renderCards(){let unlocked=activeCards(),deck=unlocked.slice(-4);if(deck.length<4)deck=unlocked.slice(0,4);let row=$('#card-row');row.innerHTML='';cardMeshes=[];deck.forEach((c,i)=>{let b=document.createElement('button');b.className='tarot-card'+(i===state.selected?' selected':'');b.style.setProperty('--card-color',c.color);b.innerHTML=`<i class="rarity-dot"></i><div class="card-symbol">${c.symbol}</div><small>${c.name}</small>`;b.title=`${c.name} · ${c.rarity} · Tap to cast`;b.addEventListener('click',()=>{state.selected=i;renderCards();castCard(c)});row.appendChild(b);cardMeshes.push(b)});if(state.selected>=deck.length)state.selected=0;updateHud()}
function currentDeck(){let u=activeCards();return u.length<=4?u:u.slice(-4)}
function updateHud(){let h=Math.round(state.health),m=Math.round(state.mana),xpNeed=100+(state.level-1)*35;$('#health-fill').style.width=`${h}%`;$('#health-text').textContent=`${h} / 100`;
 $('#mana-fill').style.width=`${m}%`;$('#mana-text').textContent=`${m} / 100`;
 let xp=state.level>=100?100:Math.min(100,state.xp/xpNeed*100);$('#xp-fill').style.width=`${xp}%`;$('#xp-text').textContent=state.level>=100?'MAX LEVEL':`${state.xp} / ${xpNeed}`;
 $('#level-badge').textContent=state.level;$('#level-label').textContent=`LEVEL ${String(state.level).padStart(2,'0')}`;
 if(enemies.length){let e=enemies[0],pct=e.userData.hp/e.userData.maxHp*100;if(e.userData.boss){$('#boss-fill').style.width=`${pct}%`;$('#boss-health-label').textContent=`${Math.ceil(pct)}%`}}
}
function showToast(text){let t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),1900)}
function save(){try{localStorage.setItem('lilia-save',JSON.stringify({level:state.level,xp:state.xp,stage:state.stage,kills:state.kills}))}catch{};showToast('YOUR PROPHECY HAS BEEN SAVED')}
function playTone(freq=440,dur=.1,type='sine',vol=.025){if(!soundOn)return;try{audioCtx ||= new AudioContext();let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur)}catch{}}
function nearestEnemy(){let best=null,dist=1000;for(let e of enemies){let d=e.position.distanceTo(player.position);if(d<dist){dist=d;best=e}}return best}
function damageEnemy(e,amount,card){if(!e||e.userData.dead)return;e.userData.hp-=amount;burst(e.position.clone().add(new THREE.Vector3(0,1,0)),card?.color||'#d8baff',e.userData.boss?20:9);e.userData.hit=.18;playTone(110,.08,'triangle',.018);
 if(e.userData.boss)updateHud();if(e.userData.hp<=0){e.userData.dead=true;let boss=e.userData.boss;burst(e.position.clone().add(new THREE.Vector3(0,1,0)),boss?'#ffe18c':'#bda1ff',boss?56:22);enemyGroup.remove(e);enemies=enemies.filter(x=>x!==e);state.kills++;gainXP(boss?120:35+Math.floor(state.stage*2));$('#quest-check').textContent=`${boss?1:Math.max(0,3-enemies.length)}/${boss?1:3}`;updateHud();if(enemies.length===0)clearStage();else $('#enemy-count').textContent=`${enemies.length} REMAINING`;}
}
function gainXP(amount){if(state.level>=100)return;state.xp+=amount;let need=100+(state.level-1)*35;while(state.xp>=need&&state.level<100){state.xp-=need;state.level++;need=100+(state.level-1)*35;levelUp()}updateHud();renderCards()}
function levelUp(){let unlocked=cards.find(c=>c.level===state.level);$('#levelup-num').textContent=String(state.level).padStart(2,'0');$('#unlock-text').textContent=unlocked?`${unlocked.name} · ${unlocked.rarity} arcana joins your deck.`:'Your spellcraft grows stronger. Health and magic restored.';state.health=Math.min(100,state.health+15);state.mana=100;$('#level-up').classList.add('show');playTone(740,.45,'sine',.04);setTimeout(()=>$('#level-up').classList.remove('show'),4200);save()}
function clearStage(){if(state.stage>=50&&state.wave>=3){state.stage=50;state.cleared=true;showToast('THE LAST VEIL IS QUIET · YOU ARE THE GODDESS');save();$('#pause-screen').classList.remove('hidden');$('.pause-card h2').textContent='The prophecy is fulfilled';$('.pause-card p').textContent='Lilia rewrote the ending. The worlds can breathe again.';$('#resume-btn').textContent='PLAY ON';return}
 let bossFell=state.stage%5===0&&state.wave===3;state.mana=Math.min(100,state.mana+22);state.health=Math.min(100,state.health+12);state.cleared=false;
 if(state.wave<3){state.wave++;showToast(`WAVE ${state.wave} · THE VEIL GROWS THIN`)}else{state.wave=1;state.stage++;showToast(bossFell?'THE BOSS HAS FALLEN · THE VEIL THINS':'CHAPTER CLEARED · FATE TURNS');makeWorld()}
 save();setTimeout(spawnWave,1000);updateHud();}
function burst(pos,color,count=14){let c=new THREE.Color(color);for(let i=0;i<count;i++){let mesh=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.045,6,6),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.95}));mesh.position.copy(pos);let v=new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*5);fxGroup.add(mesh);effects.push({mesh,v,life:.45+Math.random()*.8,max:.8})}}
function ringEffect(pos,color,radius=2){let mesh=new THREE.Mesh(new THREE.TorusGeometry(.35,.07,8,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));mesh.position.copy(pos);mesh.rotation.x=Math.PI/2;fxGroup.add(mesh);effects.push({mesh,life:.8,max:.8,expand:radius,ring:true})}
function castCard(card){if(!state.started||state.paused||state.dead)return;if(state.castCooldown>0)return;
 let special=!['bolt'].includes(card.type);let cost=special?18:5;if(state.mana<cost){showToast('NOT ENOUGH MAGIC');playTone(100,.13,'sawtooth');return}state.mana-=cost;state.castCooldown=special?.48:.23;updateHud();
 let target=nearestEnemy(),type=card.type,origin=player.position.clone().add(new THREE.Vector3(0,1.55,0));player.userData.card.rotation.z=-.42;setTimeout(()=>{if(player?.userData.card)player.userData.card.rotation.z=0},170);
 if(type==='heal'){state.health=Math.min(100,state.health+42);burst(origin,'#f1d8a6',30);showToast('MOONLIT TEA · HEALTH RESTORED');return}
 if(type==='shield'){state.shield=5;showToast('THE AEGIS · WARD RAISED');burst(origin,'#f4d276',20);return}
 if(type==='moon'){state.enemyCooldown=5;showToast('THE MOON · TIME STANDS STILL');ringEffect(player.position.clone(),'#d7c6ff',7);return}
 if(type==='reality'||type==='destiny'||type==='goddess'||type==='universe'||type==='world'||type==='sun'||type==='star'||type==='death'||type==='tower'||type==='swords'||type==='lightning'){
  let color=card.color,range=(type==='universe'||type==='goddess'||type==='destiny'||type==='reality')?24:type==='lightning'?18:11;ringEffect(player.position.clone().add(new THREE.Vector3(0,.1,0)),color,range);
  for(let e of [...enemies])if(e.position.distanceTo(player.position)<range){let dmg=type==='goddess'||type==='destiny'?9999:type==='reality'?160:type==='universe'?140:type==='star'||type==='sun'?120:type==='death'?90:type==='tower'?110:type==='swords'?100:85;if(type==='lightning'||type==='ice'||type==='chains')e.userData.stun=1.5;damageEnemy(e,dmg,card)}
  if(type==='goddess'){state.mana=100;showToast('THE GODDESS · UNLIMITED MAGIC')}else if(type==='reality')showToast('REALITY REWRITTEN · ATTACKS BECOME FLOWERS');else if(type==='destiny')showToast('DESTINY DECIDED · DEFEAT IS IMPOSSIBLE');else showToast(`${card.name.toUpperCase()} · ARCANA UNLEASHED`);playTone(180,.5,'sine',.05);return
 }
 if(!target){showToast('NO FOE IN SIGHT');return}
 let projectile=new THREE.Group();let color=new THREE.Color(card.color);let cardMesh=new THREE.Mesh(new THREE.BoxGeometry(.37,.52,.06),new THREE.MeshStandardMaterial({color:0xe9d9c4,emissive:color,emissiveIntensity:1.15,metalness:.25,roughness:.3}));projectile.add(cardMesh);let symbol=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshBasicMaterial({color}));projectile.add(symbol);projectile.position.copy(origin);projectile.userData={target,card,life:2.5,type,speed:type==='fire'?11:16};scene.add(projectile);projectiles.push(projectile);playTone(type==='fire'?245:520,.1,'triangle');
}
function comboAttack(c1,c2){let a=cards.find(c=>c.name===c1),b=cards.find(c=>c.name===c2);if(!a||!b)return;state.mana=Math.max(0,state.mana-25);let t=nearestEnemy();if(!t){showToast('NO FOE IN SIGHT');return}let color=new THREE.Color(a.color).lerp(new THREE.Color(b.color),.5);ringEffect(t.position.clone().add(new THREE.Vector3(0,.7,0)),`#${color.getHexString()}`,9);for(let e of [...enemies])if(e.position.distanceTo(t.position)<6)damageEnemy(e,135,{color:`#${color.getHexString()}`});showToast(`${a.name.toUpperCase()} + ${b.name.toUpperCase()} · FATE COMBINED`);playTone(350,.35,'sine',.05);updateHud()}
function castSelected(){let d=currentDeck();if(d.length)castCard(d[state.selected%d.length])}
function beginGame(){state.started=true;state.paused=false;state.dead=false;state.stage=1;state.wave=1;$('#overlay').classList.add('hidden');$('#pause-screen').classList.add('hidden');clearEnemies();makeWorld();spawnWave();updateHud();$('#controls-hint').classList.add('visible');playTone(480,.18);}
function damagePlayer(amount){if(state.shield>0){state.shield=0;showToast('THE AEGIS ABSORBS THE BLOW');burst(player.position.clone().add(new THREE.Vector3(0,1,0)),'#f4d276',18);return}state.health=Math.max(0,state.health-amount);$('#damage-flash').classList.add('hit');setTimeout(()=>$('#damage-flash').classList.remove('hit'),170);playTone(90,.15,'sawtooth');updateHud();if(state.health<=0){state.dead=true;state.started=false;$('#pause-screen').classList.remove('hidden');$('.pause-card h2').textContent='The veil has claimed you';$('.pause-card p').textContent='Your prophecy is not over. Return to the battlefield.';$('#resume-btn').textContent='RISE AGAIN';}}
function dodge(){if(!state.started||state.paused||state.dead)return;player.userData.dodge=.43;player.userData.invuln=.6;playTone(260,.12,'triangle');burst(player.position.clone().add(new THREE.Vector3(0,.3,0)),'#c7a5ff',10)}
function ward(){let c=cards.find(x=>x.type==='shield');if(state.level>=c.level)castCard(c);else showToast('THE AEGIS AWAKENS AT LEVEL 5')}
function special(){let d=currentDeck();let c=[...d].reverse().find(x=>x.type!=='bolt');if(c)castCard(c);else castSelected()}
function update(dt){if(!state.started||state.paused||state.dead)return;state.castCooldown=Math.max(0,state.castCooldown-dt);state.enemyCooldown=Math.max(0,state.enemyCooldown-dt);state.shield=Math.max(0,state.shield-dt);
 let dx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+moveStick.x,dz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+moveStick.y;let len=Math.hypot(dx,dz);if(len>1){dx/=len;dz/=len}let moving=len>.08;let speed=3.55+(state.level-1)*.008;
 if(player.userData.dodge>0){player.userData.dodge-=dt;speed=10;player.userData.invuln=Math.max(player.userData.invuln||0,0)}
 if(moving){player.position.x+=dx*speed*dt;player.position.z+=dz*speed*dt;player.position.x=clamp(player.position.x,-8,8);player.position.z=clamp(player.position.z,-8,7);player.rotation.y=Math.atan2(dx,-dz);player.position.y=player.userData.jumpY||0;}
 player.userData.walk=(player.userData.walk||0)+dt*(moving?9:2);let bob=moving?Math.abs(Math.sin(player.userData.walk))*.055:Math.sin(performance.now()*.0012)*.012;player.position.y=(player.userData.jumpY||0)+bob;if(player.userData.arms){player.userData.arms[0].rotation.x=moving?Math.sin(player.userData.walk)*.15:0;player.userData.arms[1].rotation.x=moving?-Math.sin(player.userData.walk)*.15:0}
 let targetCam=new THREE.Vector3(player.position.x*.5,player.position.y+6.1,player.position.z+9.4);camera.position.lerp(targetCam,1-Math.exp(-dt*2.7));camera.lookAt(player.position.x,1.15,player.position.z-1.6);
 // Threats circle and close in; a small grace window makes room to learn controls.
 for(let e of [...enemies]){let u=e.userData;if(u.dead)continue;u.phase+=dt;let to=new THREE.Vector3(player.position.x-e.position.x,0,player.position.z-e.position.z),d=to.length();if(u.stun>0)u.stun-=dt;else if(d>1.55){to.normalize();e.position.x+=to.x*u.speed*dt;e.position.z+=to.z*u.speed*dt}e.rotation.y=Math.atan2(player.position.x-e.position.x,player.position.z-e.position.z);e.position.y=Math.sin(u.phase*2)*.06;if(u.hit>0){u.hit-=dt;e.scale.setScalar(1.05)}else e.scale.lerp(new THREE.Vector3(1,1,1),dt*8);
  u.attack-=dt;if(d<1.7&&u.attack<=0&&state.enemyCooldown<=0&&(player.userData.invuln||0)<=0){u.attack=u.boss?1.35:1.75;damagePlayer(u.boss?13:7)} }
 for(let p of [...projectiles]){let t=p.userData.target;if(!t||t.userData.dead){scene.remove(p);projectiles.splice(projectiles.indexOf(p),1);continue}let aim=t.position.clone().add(new THREE.Vector3(0,t.userData.boss?1.5:1,0)),vec=aim.clone().sub(p.position),dist=vec.length();p.rotation.x+=dt*8;p.rotation.y+=dt*10;p.position.addScaledVector(vec.normalize(),Math.min(p.userData.speed*dt,dist));p.userData.life-=dt;
  if(dist<.45||p.userData.life<=0){let card=p.userData.card,typ=p.userData.type;let dmg=typ==='bolt'?30:typ==='fire'?95:typ==='ice'?72:typ==='chains'?83:55;let pos=t.position.clone().add(new THREE.Vector3(0,1,0));if(typ==='fire'){ringEffect(pos,card.color,4);for(let e of [...enemies])if(e.position.distanceTo(t.position)<2.7)damageEnemy(e,dmg,card)}else{if(typ==='ice'||typ==='chains')t.userData.stun=1.6;damageEnemy(t,dmg,card);if(typ==='ice'||typ==='chains')ringEffect(pos,card.color,2.3)}burst(pos,card.color,typ==='fire'?24:12);scene.remove(p);projectiles.splice(projectiles.indexOf(p),1)} }
 for(let ef of [...effects]){ef.life-=dt;if(ef.ring){let p=1-ef.life/ef.max;ef.mesh.scale.setScalar(.6+p*ef.expand);ef.mesh.material.opacity=Math.max(0,1-p)}else{ef.mesh.position.addScaledVector(ef.v,dt);ef.v.y-=dt*2.2;ef.mesh.material.opacity=clamp(ef.life/ef.max,0,1)}if(ef.life<=0){fxGroup.remove(ef.mesh);effects.splice(effects.indexOf(ef),1)}}
 for(let p of decorGroup.children){if(p.userData.float!==undefined)p.position.y=.2+Math.sin(performance.now()*.001+p.userData.float)*.18}
 if(state.mana<100)state.mana=Math.min(100,state.mana+dt*2.15);updateHud();
}
function animate(){requestAnimationFrame(animate);let dt=Math.min(.04,clock?.getDelta()||.016);update(dt);renderer.render(scene,camera)}
function resize(){if(!renderer)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
function panel(title,kicker,subtitle,html){$('#panel-title').textContent=title;$('#panel-kicker').textContent=kicker;$('#panel-subtitle').textContent=subtitle;$('#panel-content').innerHTML=html;$('#panel-overlay').classList.remove('hidden')}
function showCollection(){let html='<div class="collection-grid">'+cards.map(c=>`<div class="collection-item ${state.level<c.level?'locked':''}" style="--c:${c.color}"><div class="symbol">${state.level>=c.level?c.symbol:'?'}</div><strong>${state.level>=c.level?c.name:'Sealed Arcana'}</strong><small>${state.level>=c.level?`${c.rarity} · ${c.desc}`:`Unlock at level ${c.level}`}</small></div>`).join('')+'</div>';panel('The card collection','THE LIVING ARCHIVE','Cards awaken as Lilia grows. Combine any two with C for a card combo.',html)}
function showJournal(){panel('Journey journal','THE PROPHECY','Your deeds, recorded between worlds.',`<div class="journal-list"><div class="journal-line"><span>Current world</span><b>${worlds[Math.floor((state.stage-1)/5)%10][0]}</b></div><div class="journal-line"><span>Chapter</span><b>${state.stage} of 50</b></div><div class="journal-line"><span>Seer level</span><b>${state.level} / 100</b></div><div class="journal-line"><span>Foes banished</span><b>${state.kills}</b></div><div class="journal-line"><span>Arcana awakened</span><b>${activeCards().length} / ${cards.length}</b></div><div class="journal-line"><span>Next omen</span><b>${state.stage%5===0?'Boss encounter':`Chapter ${Math.ceil(state.stage/5)} · Wave ${state.wave}`}</b></div></div>`)}
function setPaused(value){state.paused=value;$('#pause-screen').classList.toggle('hidden',!value)}
function bind(){
 $('#start-btn').addEventListener('pointerup',e=>{e.preventDefault();beginGame()});$('#start-btn').addEventListener('click',beginGame);$('#pause-btn').addEventListener('click',()=>setPaused(true));$('#resume-btn').addEventListener('click',()=>{if(state.dead){state.health=100;state.mana=100;state.stage=Math.max(1,state.stage);state.dead=false;state.started=true;spawnWave();updateHud()}else{state.started=true}setPaused(false)});$('#save-btn').addEventListener('click',save);$('#sound-btn').addEventListener('click',()=>{soundOn=!soundOn;$('#sound-btn').textContent=soundOn?'♫':'♩';showToast(soundOn?'SOUND ON':'SOUND OFF')});$('#journal-btn').addEventListener('click',showJournal);$('#collection-btn').addEventListener('click',showCollection);$('#panel-close').addEventListener('click',()=>$('#panel-overlay').classList.add('hidden'));$('#levelup-close').addEventListener('click',()=>$('#level-up').classList.remove('show'));
 document.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='KeyF'||e.code==='Enter')castSelected();if(e.code==='KeyE')special();if(e.code==='KeyQ')ward();if(e.code==='ShiftLeft'||e.code==='ShiftRight')dodge();if(e.code==='Space'&&state.started){player.userData.jumpY=.85;setTimeout(()=>player.userData.jumpY=0,360)}if(/^Digit[1-4]$/.test(e.code)){state.selected=Number(e.code.slice(-1))-1;renderCards()}if(e.code==='KeyC'){let d=currentDeck();if(d.length>=2)comboAttack(d[0].name,d[1].name)}if(e.code==='Escape'){if(!$('#panel-overlay').classList.contains('hidden'))$('#panel-overlay').classList.add('hidden');else setPaused(!state.paused)}});document.addEventListener('keyup',e=>keys[e.code]=false);
 document.querySelectorAll('.action-btn').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();let action=b.dataset.action;if(action==='throw')castSelected();if(action==='special')special();if(action==='ward')ward();if(action==='dodge')dodge()}));
 let stick=$('#stick'),nub=$('#stick-nub'),active=false;function stickMove(e){let r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=32,l=Math.hypot(dx,dy);if(l>max){dx*=max/l;dy*=max/l}nub.style.transform=`translate(${dx}px,${dy}px)`;moveStick.x=dx/max;moveStick.y=dy/max}
 stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);stickMove(e)});stick.addEventListener('pointermove',e=>{if(active)stickMove(e)});let stop=()=>{active=false;moveStick={x:0,y:0};nub.style.transform=''};stick.addEventListener('pointerup',stop);stick.addEventListener('pointercancel',stop);
 $('#world').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&state.started&&!e.target.closest('button'))castSelected()});
}
init3d();bind();renderCards();updateHud();
if(saved.stage){$('#continue-note').textContent=`Prophecy restored · Chapter ${saved.stage} · Level ${saved.level}`}
