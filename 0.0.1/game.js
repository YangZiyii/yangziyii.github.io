const $=s=>document.querySelector(s),T=THREE,R=new T.WebGLRenderer({canvas:$('canvas'),antialias:false}),S=new T.Scene,C=new T.PerspectiveCamera(54,1,.035,70),V=(...v)=>new T.Vector3(...v),pi=Math.PI
S.background=new T.Color(0x100d16);S.fog=new T.FogExp2(0x201623,.022);S.add(C)
function resize(){let a=innerWidth/innerHeight;C.aspect=a;C.fov=a<1?73:63;C.updateProjectionMatrix();R.setSize(Math.round(460*a),460,false)}
onresize=resize;resize()
function put(p,o,x,y,z){p.add(o);o.position.set(x,y,z);return o}
function group(p,x=0,y=0,z=0){return put(p,new T.Group,x,y,z)}
function texture(color,w=32,h=32,brick=false){
let c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d')
for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=.72+Math.random()*.51;if(brick){if(!x||!y)m=.26;else if(x==1||y==1)m=1.36;else if(x==w-1||y==h-1)m=.52}
ctx.fillStyle='rgb('+[16,8,0].map(i=>Math.floor(((color>>i)&255)*m)).join(',')+')';ctx.fillRect(x,y,1,1)}
let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.NearestFilter;return new T.MeshLambertMaterial({map:t,flatShading:true,side:T.DoubleSide})}
let red=texture(0xaa301c),dark=texture(0x581720),skin=texture(0x811820),bone=texture(0xedc183),belly=texture(0xc68b50),iron=texture(0x626071),steel=texture(0xbdc7d6),gold=texture(0xe6a139),black=texture(0x210d16),cloth=texture(0x93202a),lit=c=>new T.MeshBasicMaterial({color:c}),fire=lit(0xff8017),eye=lit(0xffef56)
let cube=new T.BoxGeometry,ball=new T.SphereGeometry(1,9,7),gem=new T.OctahedronGeometry
function mesh(p,g,m,x,y,z,w=1,h=1,d=1){let o=put(p,new T.Mesh(g,m),x,y,z);o.scale.set(w,h,d);return o}
function box(p,m,...a){return mesh(p,cube,m,...a)}
function orb(p,m,...a){return mesh(p,ball,m,...a)}
function rod(p,m,a,b,r,s=r,n=8){let u=V(...a),v=V(...b),q=u.clone().lerp(v,.5),o=mesh(p,new T.CylinderGeometry(s,r,u.distanceTo(v),n),m,...q.toArray());o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return o}
function chain(p,m,...pts){for(let i=1;i<pts.length;i++)rod(p,m,pts[i-1],pts[i],pts[i-1][3],pts[i][3])}
function face(p,m,...pts){let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));g.computeVertexNormals();return mesh(p,g,m,0,0,0)}
S.add(new T.HemisphereLight(0xffe1d0,0x876682,.94));put(S,new T.DirectionalLight(0xffd19a,2.15),5,9,6);put(S,new T.DirectionalLight(0x898eff,1.3),-4,6,-6)
let stones=[0x514d53,0x625954,0x45414a,0x575058].map(c=>texture(c,24,12,true)),stone=()=>stones[Math.floor(Math.random()*4)]

let arena=group(S),flames=[]
for(let i=-15;i<=15;i++)for(let j=-15;j<=15;j++)if(i*i+j*j<228)box(arena,stone(),i*1.76+j%2*.88,-.15,j*1.76,1.76,.3,1.76)
for(let i=0;i<28;i++){
let a=i*pi/14,g=group(arena,22.2*Math.sin(a),0,22.2*Math.cos(a));g.rotation.y=a+pi
for(let tier=0;tier<2;tier++){
let p=group(g,-2.5,tier*8.2,-tier*.38)
box(p,stones[2],2.5,4,-1,5.5,8.4,1)
for(let j=0;j<4;j++)box(p,stone(),2.5,7.35+j*.3,0,5.1,.3,1.4)
for(let j=0;j<13;j++)box(p,stone(),0,j+.5,0,1.18,1,1.35)
for(let j of [.25,.8,4.7,5.1])box(p,stone(),0,j,0,1.55,.37,1.65)
{for(let j=0;j<13;j++){let a=pi*(j+.5)/13;box(p,stone(),2.5+2.5*Math.cos(a),5+2.5*Math.sin(a),0,.75,.85,1.34).rotation.z=a-pi/2}
box(p,black,2.5,2.45,-.48,3.85,4.9,.1);orb(p,black,2.5,4.84,-.48,2.12,2.38,.1)}

if(i%2===0&&tier===0){
box(p,cloth,0,7.25,.76,1.55,3.6,.1);face(p,cloth,[-.78,5.5,.83],[.78,5.5,.83],[0,4.7,.83])
box(p,gold,0,9,.8,2,.1,.15);box(p,gold,0,6.6,.84,.49,.49,.05).rotation.z=.785
for(let s of [-1,1])chain(p,gold,[0,6.6,.88,.08],[s*.48,7.05,.88,.09],[s*.38,7.68,.88,0])

}}}
arena.updateMatrixWorld()
let batches=new Map()
arena.traverse(o=>{if(o.isMesh){let key=o.material.uuid+o.geometry.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o)}})
for(let list of batches.values()){let m=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((o,i)=>m.setMatrixAt(i,o.matrixWorld));S.add(m)}
S.remove(arena)
function ring(parent,r,w,col,y=.025){let o=mesh(parent,new T.RingGeometry(r-w,r,96),lit(col),0,y,0);o.rotation.x=-pi/2;return o}
for(let r of [5.4,5.54,12.9,13.2,15.4])ring(S,r,.075,0xba8746)
for(let j=0;j<16;j++){let g=group(S);g.rotation.y=j*pi/8;box(g,gold,0,.024,13,.39,.018,.39).rotation.y=.785}
for(let j=0;j<14;j++){
let a=j*pi/7,p=group(S,20.5*Math.sin(a),0,20.5*Math.cos(a))
rod(p,iron,[0,0,0],[0,2.3,0],.13,.09);rod(p,iron,[0,0,0],[0,.44,0],.44,.13);rod(p,gold,[0,2,0],[0,2.35,0],.12,.39)
let f=group(p,0,2.35);mesh(f,gem,fire,0,.39,0,.33,.78,.33);mesh(f,gem,eye,0,.25,.12,.23,.52,.23);if(j%2===0)flames.push([f,put(p,new T.PointLight(0xff771c,98,16),0,2.9,0)])}
let D=group(S),body=group(D,0,1.78,-.6),head=group(body,.28,1.41,2.64),jaw=group(head,0,-.24,.2),wings=[],tail=group(D,0,1,-2)
chain(tail,red,[0,0,0,.78],[-2,-.45,-.6,.52],[-3.8,-.65,.2,.32],[-4.8,-.7,2,.18],[-4.1,-.53,3,0])
orb(body,red,0,0,-.24,1.56,1.39,2.22);orb(body,belly,0,-.24,.56,1.16,1.13,1.52)
chain(body,red,[0,.08,.71,1.24],[-.15,1,1.43,.9],[.28,1.44,2.66,.62])
for(let i=0;i<7;i++)orb(body,belly,.08,i*.22-.62,1.96+i*.09,.79-i*.055,.22,.31)
for(let i=0;i<6;i++)rod(body,bone,[0,1.28+i*.12,-1.3+i*.63],[0,2.02+i*.12,-1.85+i*.63],.27,0)
orb(head,red,0,0,0,.93,.78,.95);orb(head,red,0,-.08,.91,.66,.38,.91);orb(head,dark,0,-.14,1.45,.61,.28,.45)
orb(jaw,dark,0,-.12,.82,.56,.19,.85);orb(jaw,fire,0,.035,.68,.42,.05,.78)
let glow=put(head,new T.PointLight(0xff4910,1,3),0,-.51,1.46)
for(let s of [-1,1]){
let p=group(head);p.scale.x=s
chain(p,bone,[.58,.42,-.18,.3],[1.02,.89,-.43,.215],[1.13,1.42,-.84,.105],[.95,1.94,-1.2,0])
for(let i=0;i<3;i++)rod(p,red,[.62,.22-i*.27,.03],[1.34-i*.12,.65-i*.4,-.64],.28,0)
orb(p,black,.53,.18,.694,.32,.207,.167).rotation.z=.4
orb(p,eye,.52,.19,.78,.224,.107,.126).rotation.z=.4
orb(p,black,.51,.19,.903,.029,.095,.017)
rod(p,red,[.23,.27,.84],[.99,.59,.28],.155,.21)
orb(p,black,.32,.005,1.76,.105,.095,.094)
for(let i=0;i<6;i++){let x=Math.min(.47,.1+i*.178),z=1.78-Math.max(0,i-2)*.22
rod(p,bone,[x,-.29,z],[x*.95,i==2?-.71:-.53,z+.04],.085,0)
rod(jaw,bone,[x,.012,z-.23],[x,.19,z-.18],.061,0)}
let l=group(D);l.scale.x=s
for(let j=0;j<2;j++){let leg=group(l,j?1.21:1,0,j?-1.39:.69);orb(leg,red,.28,1.49,0,.72,.86,.81)
chain(leg,red,[.3,1.6,0,.61],[1,.82,-.22,.43],[.91,.36,1,.36]);orb(leg,dark,.91,.3,1.13,.61,.29,.69)
for(let t=-1;t<2;t++)rod(leg,bone,[.91+t*.34,.31,1.47],[.91+t*.47,.045,2.05-.12*Math.abs(t)],.175,0)}
let w=group(body,s*.96,.72,-.45);wings.push([w,s]);let mirror=group(w);mirror.scale.x=s
let a=[1.86,2.82,.26],b=[4.25,3.59,.03]
chain(mirror,red,[0,0,0,.36],[...a,.245],[...b,.16],[7.52,1.62,-.67,0])
rod(mirror,bone,a,[1.94,3.48,.48],.17,0)
let ribs=[[0,-.82,-.3],[1.68,-.83,-.84],[3.6,-1.19,-.68],[5.77,-1.63,-.21],[7.52,1.62,-.67],b]
face(mirror,skin,[0,0,0],a,ribs[0])
for(let i=1;i<ribs.length;i++){let u=ribs[i-1],v=ribs[i],mid=u.map((n,j)=>(n+v[j])/2+[0,i==5?0:.75,-.28][j]);face(mirror,skin,a,u,mid);face(mirror,skin,a,mid,v);rod(mirror,red,a,v,.135,.022)}
}
let shade=document.createElement('canvas');shade.width=shade.height=128;let pen=shade.getContext('2d'),gradient=pen.createRadialGradient(64,64,0,64,64,64);gradient.addColorStop(0,'#050201');gradient.addColorStop(.52,'#050201dd');gradient.addColorStop(1,'#05020100');pen.fillStyle=gradient;pen.fillRect(0,0,128,128)
let shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false})
for(let [x,z,w,d] of [[0,0,3.6,3.2],[-2,2,1,.8],[2,2,1,.8]])mesh(S,new T.PlaneGeometry(w*2.7,d*2.7),shadow,x,.017,z).rotation.x=-pi/2

D.scale.setScalar(1.36)
let hero=group(S),torso=group(hero,0,1.13),legs=[],sword=group(torso,.52,-.08,-.38),shield=group(torso,-.55,.04,-.27)
orb(torso,iron,0,.1,0,.4,.51,.28)
orb(torso,steel,0,.75,0,.284,.334,.29)
rod(torso,iron,[0,.49,0],[0,.79,0],.29,.29,12)
rod(torso,gold,[0,.75,0],[0,.79,0],.303,.303,12)
box(torso,gold,0,.94,0,.064,.34,.52)
chain(torso,cloth,[0,1.02,0,.105],[0,1.3,.18,.13],[0,1.24,.54,.095],[0,1.05,.79,0])
let cape=group(torso,0,.45,.23)
rod(cape,cloth,[0,-1.18,0],[0,0,0],.51,.32,8).scale.z=.24
box(cape,gold,0,-.56,.12,.068,.72,.023);box(cape,gold,0,-.4,.12,.38,.071,.024)
for(let s of [-1,1]){
let l=group(hero,s*.19,.89);legs.push(l)
rod(l,iron,[0,0,0],[0,-.75,0],.166,.123);orb(l,steel,0,-.48,0,.16,.15,.16);box(l,black,0,-.77,-.066,.27,.24,.43)
orb(torso,steel,s*.434,.32,0,.25,.24,.32);orb(torso,gold,s*.439,.22,0,.256,.093,.33)
rod(torso,iron,[s*.45,.26,0],[s*.53,-.12,-.28],.145,.125)}
mesh(hero,new T.PlaneGeometry(2.35,1.76),shadow,0,.039,0).rotation.x=-pi/2
shield.rotation.y=1.2;shield.scale.setScalar(.84)
rod(sword,black,[0,-.52,0],[0,0,0],.071);rod(sword,gold,[-.31,0,0],[.31,0,0],.044);orb(sword,gold,0,0,0,.13,.12,.09);orb(sword,cloth,0,0,.068,.074,.074,.05)
for(let s of [-1,1]){
orb(sword,gold,.31*s,0,0,.048,.077,.06)
let m=s==1?iron:steel
face(sword,m,[s*.095,.06,0],[0,.06,.049],[0,1.34,0]);face(sword,m,[s*.095,.06,0],[s*.067,1.09,0],[0,1.34,0])
for(let i=0;i<4;i++)box(sword,iron,0,-.12-i*.062,.023,.21,.056,.17)
}
function disc(m,r,z){rod(shield,m,[0,0,z],[0,0,z+.04],r,r,16)}
disc(iron,.74,0);disc(gold,.675,.04);disc(cloth,.645,.08)
for(let i=0;i<16;i++)orb(shield,gold,.704*Math.cos(pi*i/8),.704*Math.sin(pi*i/8),.058,.028,.028,.022)
box(shield,gold,0,0,.136,.12,1,.04);box(shield,gold,0,.18,.137,.73,.11,.04);orb(shield,iron,0,.18,.17,.148,.15,.09)
let sparks=Array.from({length:100},(_,i)=>mesh(S,gem,i%3?fire:eye,0,0,0))
const buttons=[...document.querySelectorAll('article button')],keys=new Set(),names=['斩击','格挡','圣焰斩','药剂'],panel=$('main'),statusBox=$('#status'),video=$('video')
let h,e,q,pots,clock,angle,dist,guard,next,phase,target,paused,started,over,cool,cast,kind,notice,until,muted=false,audio,impact,hit
const area=group(S),mark=ring(area,1,.04,0xff5c21,.062),fill=mesh(area,new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:0xff3106,transparent:true,opacity:.26}),0,.05,0)
fill.rotation.x=-pi/2
const flash=put(S,new T.PointLight(0xff8020,0,9),0,2,0)
function tone(f,d){if(muted)return;try{audio??=new AudioContext;let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(f*.2,audio.currentTime+d);g.gain.value=.17;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}}
$('#sound').onclick=()=>{muted=!muted;$('#sound').textContent=muted?'音关':'♫';tone(600,.2)}
function say(s,d=1.7){notice=s;until=clock+d}
function reset(){
h=100;e=360;q=pots=2;clock=angle=guard=phase=until=0;D.rotation.y=0;dist=11.5;next=12;target=null;paused=over=started=false;cool=[0,0,0,0];cast=impact=hit=-10;kind=-1;panel.hidden=true;keys.clear();$('#help').textContent='战典';area.visible=false;draw()}
function begin(){started=true;paused=false;panel.hidden=true;$('#help').textContent='暂停';say('战斗开始 · 移出红圈可躲避伤害')}
function pause(){
if(over)return
if(paused){if(!started)reset();else begin();return}
paused=true;keys.clear();panel.hidden=false;panel.innerHTML='<h1>灰烬斗场</h1><p>W / S 靠近或后退，A / D 环绕红龙。<br>右手掌心朝向镜头，保持约 0.3 秒。<br>握拳发射剑气，张掌举盾 4 秒。<br>食指和中指比 V 施放圣焰斩，单伸食指喝药。换手势或放下手可再次施放。<br>斩击和格挡积攒剑气，圣焰斩消耗 3 点。<br>数字键 1–4 施法，空格暂停。</p><button onclick="begin()">'+(started?'继续战斗':'开始战斗')+'</button><button onclick="reset()">重新准备</button>'}
$('#help').onclick=pause
function finish(){over=true;draw();keys.clear();panel.hidden=false;panel.innerHTML='<h1>'+(h?'屠龙凯旋':'骑士陨落')+'</h1><p>战斗用时 '+Math.floor(clock)+' 秒 · 剩余生命 '+h+'</p><button onclick="reset()">重新挑战</button>'}
function skill(i){
if(paused||over)return
if(!started)begin()
if(cool[i]>clock||clock-cast<.55)return
if(i===2&&q<3)return say('剑气不足 · 斩击或格挡积攒剑气')
if(i===3&&(!pots||h===100))return say(pots?'生命已满':'药剂已用尽')
kind=i;cast=clock;cool[i]=clock+[1.65,6,4,5][i];tone([670,270,950,1200][i],.4)
q=Math.min(5,q+[1,2,-3,0][i])
if(i===1){guard=clock+4.12;say('格挡生效 · 4 秒')}
else if(i===3){pots--;let n=Math.min(40,100-h);h+=n;say('回复 +'+n)}
else{let damage=(i===2?54:18)+(dist<7?6:0);e=Math.max(0,e-damage);say(names[i]+' −'+damage+(dist<7?' · 近身加成':''));if(!e)finish()}
draw()}
buttons.forEach((b,i)=>{b.onclick=()=>skill(i);b.insertAdjacentHTML('beforeend','<kbd>'+(i+1)+'</kbd>')})
onkeydown=v=>{if(v.repeat)return;let k=v.code;if(k==='Space'||k==='Escape'){v.preventDefault();pause();return}if(paused||over)return
if(/^Digit[1-4]$/.test(k))skill(+k.slice(-1)-1)
if(/^Key[WASD]$/.test(k)){if(!started)begin();keys.add(k)}}
onkeyup=v=>keys.delete(v.code)
onblur=()=>{keys.clear();if(started&&!paused&&!over)pause()}
function draw(){
$('#hp').textContent=h+' / 100';$('#life').style.width=h+'%';$('#enemy').style.width=e/3.6+'%';$('#power').textContent='◆'.repeat(q)+'◇'.repeat(5-q)
$('#turn').innerHTML='WASD 移动<br>'+Math.floor(clock)+' 秒 · '+dist.toFixed(1)+' 米'
$('#intent').textContent=e+' / 360　'+(!started?'等待挑战':(target?(phase%2?'焚城龙息':'陨火'):'下次攻击')+' · '+Math.max(0,next-clock).toFixed(1)+' 秒')
$('#msg').innerHTML=!started?'<button id=begin onclick="begin()">开始战斗</button>　WASD 移动 · 右手施法或按 1–4':(guard>clock?'盾护 '+(guard-clock).toFixed(1)+' 秒　':'')+(until>clock?notice:target?'离开红圈或张掌格挡！':'靠近至 7 米内，攻击额外造成 6 点伤害')
buttons.forEach((b,i)=>{let left=cool[i]-clock;b.disabled=left>0||i==2&&q<3||i==3&&(!pots||h==100);b.querySelector('small').textContent=['握拳','张掌','V 字','食指'][i]+' · '+(left>0?left.toFixed(1)+'s':['+1 气','+2 气','耗3气','×'+pots][i])})}
let ward=mesh(hero,new T.SphereGeometry(1.27,18,12),new T.MeshBasicMaterial({color:0x62cafa,transparent:true,opacity:.17,depthWrite:false}),0,1.11,0)
let prev=performance.now(),ui=0
function frame(now){
let dt=Math.min(.1,(now-prev)/1000);prev=now
let moving=false
if(!paused&&!over&&started){
clock+=dt
let x=+keys.has('KeyD')-keys.has('KeyA'),z=+keys.has('KeyS')-keys.has('KeyW'),step=dt*4.3/Math.max(1,Math.hypot(x,z))
angle+=x*step/dist;dist=T.MathUtils.clamp(dist+z*step,6.4,14);moving=!!(x||z)
}
let t=started?clock:now/1000,dir=V(Math.sin(angle),0,Math.cos(angle)),pos=hero.position.copy(dir).multiplyScalar(dist)
hero.rotation.y=angle
let remaining=next-clock,radius=phase%2?4.6:3.4
if(remaining<=4&&!target){target=pos.clone();area.position.copy(target);area.scale.setScalar(radius);area.visible=true;tone(167,.7)}
if(remaining<=0&&!over){let danger=pos.distanceTo(target)<=radius,dmg=danger?Math.max(0,(phase%2?32:18)-(guard>clock?30:0)):0
h=Math.max(0,h-dmg);say(!danger?'闪避成功':dmg?'受到伤害 −'+dmg:'完美格挡');impact=clock;if(dmg)hit=clock;tone(108,.7);phase++;next=clock+(e<=130?8:10);target=null;area.visible=false;if(!h)finish()}
fill.material.opacity=.24+.11*Math.sin(t*7)
let age=clock-cast,sw=(kind==0||kind==2)?Math.max(0,1-Math.abs(age-.29)*3.2):0,block=guard>clock?1:0,wind=target?1-remaining/4:0
ward.visible=block===1;let run=moving?Math.sin(t*10):0
legs[0].rotation.x=run*.61;legs[1].rotation.x=-run*.61;cape.rotation.x=-.24-Math.abs(run)*.35+.07*Math.sin(3*t)
torso.position.y=1.13+Math.abs(run)*.064;torso.rotation.y=.12+sw*1.35
sword.rotation.set(-.35-sw*1.2,0,-.44+sw*1.7);shield.rotation.y=1.24-block*.85;shield.position.y=.05+block*.28
let facing=target?Math.atan2(target.x,target.z):angle
D.rotation.y+=Math.atan2(Math.sin(facing-D.rotation.y),Math.cos(facing-D.rotation.y))*Math.min(1,dt*2)
D.rotation.z=e?0:-1.3
body.position.y=1.78+.09*Math.sin(t*1.7)+wind*.32
head.rotation.set(.17-wind*.29+Math.max(0,1-(clock-impact)*2)*.47,-.15+Math.sin(t)*.1,0)
jaw.rotation.x=.31+.06*Math.sin(3*t)+wind*.57
tail.rotation.y=.16*Math.sin(t);for(let [w,s] of wings){w.rotation.z=s*(.085*Math.sin(1.6*t)+wind*.22);w.rotation.y=s*.13*Math.sin(t)}
for(let [f,l] of flames){f.scale.y=.96+.24*Math.sin(t*13+l.id);l.intensity=110*f.scale.y}
glow.intensity=2+wind*14
let source=head.localToWorld(V(0,-.55,1.7)),burst=clock-impact
flash.position.copy(area.position);flash.position.y=1;flash.intensity=burst<.66?120*(1-burst/.66):0
sparks.forEach((o,i)=>{let a=i*78.6,r=i/100
if(i<55&&age<.55&&(kind==0||kind==2)){o.position.copy(pos).lerp(source,age*1.8);o.position.y+=1.35*(1-age*1.8)+r-.3;o.position.addScaledVector(V(dir.z,0,-dir.x),(r-.27)*4);o.scale.setScalar(kind==2?.2:.102)}
else if(target&&remaining<1.6){let k=Math.max(0,1-remaining/1.6-r*.39);o.position.copy(source).lerp(target,k);o.position.y+=Math.sin(pi*k)*(phase%2?.5:4)+Math.cos(a)*.39;o.position.x+=Math.sin(a)*.56;o.scale.setScalar(.23)}
else if(kind===3&&age<1){o.position.copy(pos).add(V(Math.sin(a)*.65,(age+r)%1*2.4,Math.cos(a)*.65));o.scale.setScalar(.055)}else if(burst<.8){o.position.copy(area.position).add(V(Math.cos(a)*r*4,Math.sin(burst*4)*r*3,Math.sin(a)*r*4));o.scale.setScalar(.35*(1-burst/.8))}
else{o.position.set(Math.sin(a)*14,(t*.4+i*.61)%8,Math.cos(a*3)*14);o.scale.setScalar(.026)}})
C.position.copy(pos).addScaledVector(dir,7);C.position.y=3.88+(clock-hit<.3?.07*Math.sin(t*99):0)
C.rotation.order='YXZ';C.rotation.set(-.171,angle,0)
if(now-ui>90&&started&&!paused&&!over){draw();ui=now}
R.render(S,C);requestAnimationFrame(frame)}
reset();requestAnimationFrame(frame)

let reversed=false
$('#flip').onclick=()=>{reversed=!reversed;$('#flip').textContent=reversed?'恢复左右手':'左右手校正';gesture=seen=-1;fired=false}
let detector,stream,lastFrame=-1,gesture=-1,since=0,fired=false,seen=-1,loading=false
async function loadHands(){
if(detector)return detector
const {HandLandmarker,FilesetResolver}=await import('./vendor/vision_bundle.mjs')
const engine=await FilesetResolver.forVisionTasks(new URL('./vendor',document.baseURI).href)
detector=await HandLandmarker.createFromOptions(engine,{baseOptions:{modelAssetPath:new URL('./hand.task',document.baseURI).href},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.5,minTrackingConfidence:.5})
return detector}
function classify(p){
let d=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y)
let mask=[8,12,16,20].map(i=>d(i,0)>d(i-2,0)*1.19&&d(i,i-3)>d(i-2,i-3)*1.48?'1':'0').join('')
return ['0000','1111','1100','1000'].indexOf(mask)}
function accept(i,now){
if(i!==gesture){gesture=i;since=now}
if(now-since>180&&i!==seen){seen=i;fired=false}
buttons.forEach((b,j)=>b.classList.toggle('seen',i===j))
statusBox.textContent=i<0?'请举起右手 · 掌心朝前':names[i]+(now-since<320?' …':!started?' · 已识别':fired?' · 换姿势':'')
if(i>=0&&now-since>=320&&!fired&&started&&!paused&&!over){fired=true;if(buttons[i].disabled||clock-cast<.55)say('技能暂不可用 · 换姿势后重试');else skill(i)}}
function scan(now){
if(!stream)return
try{if(video.readyState>=2&&now-lastFrame>=65){
lastFrame=now
let result=detector.detectForVideo(video,now)
let index=result.handedness.findIndex(hand=>hand[0].categoryName===(reversed?'Right':'Left'))
accept(index<0?-1:classify(result.landmarks[index]),now)
}}catch(err){console.error(err);stopCamera('识别中断 · 请重新开启');return}
requestAnimationFrame(scan)}
function stopCamera(message=''){
let old=stream;stream=null;old?.getTracks().forEach(track=>track.stop());video.srcObject=null;video.hidden=true;$('#flip').hidden=true;$('#cam').textContent='开启手势';statusBox.textContent=message;buttons.forEach(b=>b.classList.remove('seen'));gesture=seen=-1;fired=false}
$('#cam').onclick=async()=>{
if(loading)return
if(stream)return stopCamera()
if(started&&!paused&&!over)pause()
loading=true
try{
statusBox.textContent='请允许摄像头 · 画面仅在本机处理'
stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480,facingMode:'user'},audio:false})
video.srcObject=stream;await video.play();video.hidden=false;statusBox.textContent='加载本地识别模型…'
await loadHands();$('#flip').hidden=false;$('#cam').textContent='关闭手势';stream.getVideoTracks()[0].onended=()=>stopCamera('摄像头已断开');requestAnimationFrame(scan)
}catch(err){console.error(err);stopCamera(err.name==='NotAllowedError'?'未获摄像头权限 · 可按 1–4':'摄像头或模型不可用 · 可按 1–4')}finally{loading=false}}
onpagehide=()=>stopCamera()


