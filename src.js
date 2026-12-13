import {streets} from './streets.js'
import {climate,season,night,clock} from './environment.js'
let frame,animate
const blocks=[]
import {castle,grove,turret} from './details.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=s=>document.querySelector(s), scene=new T.Scene(), cam=new T.PerspectiveCamera(50,1,.5,50000)
const renderer=new T.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
const controls=new OrbitControls(cam,renderer.domElement)
controls.maxPolarAngle=Math.PI*.499
controls.screenSpacePanning=false
controls.minDistance=3
controls.maxDistance=4700
controls.autoRotateSpeed=.45
scene.background=new T.Color(0xc6deeb)
scene.fog=new T.FogExp2(0xc6deeb,.0002)
const sky=new T.Mesh(new T.SphereGeometry(39000,32,24),new T.ShaderMaterial({
side:T.BackSide,vertexShader:'varying float h;void main(){h=position.y/39000.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.79,.88,.93),vec3(.18,.53,.84),smoothstep(0.,.55,h)),1.);}' }))
scene.add(sky,new T.HemisphereLight(0xe6f3ff,0xffedd9,1.34))
const sun=new T.DirectionalLight(0xfff2da,2.24)
sun.castShadow=true
sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-470,right:470,top:470,bottom:-470,near:1,far:2300})
sun.shadow.normalBias=.08
sun.shadow.bias=-.000018
scene.add(sun,sun.target)
let dirty=true
function redraw(){dirty=true}
function shadow(){
 const extent=Math.min(580,Math.max(80,controls.getDistance()*1.45))
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent})
 sun.shadow.camera.updateProjectionMatrix()
 sun.target.position.copy(controls.target)
 sun.position.copy(controls.target).add(sun.userData.offset||new T.Vector3(-600,850,490))
 renderer.shadowMap.needsUpdate=true;redraw()
}
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);redraw()}
window.onresize=resize;resize()
controls.addEventListener('change',redraw)
controls.addEventListener('end',shadow)
function go(btn,x,z,dx,y,dz){
 if(x===757&&animate)animate.arrive(clock.value)
 controls.target.set(x,z===-597?8:0,z);cam.position.set(x+dx,y,z+dz)
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b===btn))
 controls.update();shadow()
}
for(const [name,...args] of [['市街全景',0,100,-640,700,960],['新発田城',-256,-597,-39,8,6],['市役所',5,228,75,56,88],['駅前',562,606,85,40,-45],['羽越本線',757,632,39,15,37],['駅前通り',480,660,40,8,6],['蔵春閣',417,677,-27,20,42],['表門',-86,-528,4,9,32],['歴史図書館',64,-135,32,24,40]]){
 const btn=document.createElement('button');btn.textContent=name;btn.onclick=()=>go(btn,...args);$('nav').append(btn)
}
$('nav').children[1].click()
function zoom(f){cam.position.sub(controls.target).multiplyScalar(f).add(controls.target);controls.update()}
$('#plus').onclick=()=>zoom(.7)
$('#minus').onclick=()=>zoom(1.43)
$('#north').onclick=()=>{const p=cam.position.sub(controls.target);p.set(0,p.y,Math.hypot(p.x,p.z)).add(controls.target);controls.update()}
$('#spin').onclick=e=>e.target.classList.toggle('active',controls.autoRotate=!controls.autoRotate)
const keys=new Set()
window.addEventListener('keydown',e=>keys.add(e.code))
window.addEventListener('keyup',e=>{keys.delete(e.code);shadow()})
window.addEventListener('blur',()=>keys.clear())
let last=0
renderer.setAnimationLoop(time=>{
 const step=Math.min(.08,(time-last)/1000)*Math.max(5,cam.position.y*.65)
 last=time
 const move=new T.Vector3(keys.has('KeyD')-keys.has('KeyA'),0,keys.has('KeyS')-keys.has('KeyW'))
 if(move.lengthSq()){
 move.normalize().multiplyScalar(step).applyAxisAngle(new T.Vector3(0,1,0),controls.getAzimuthalAngle())
 controls.target.add(move);cam.position.add(move);redraw()
 if(controls.target.distanceTo(sun.target.position)>170)shadow()
 }
 controls.target.clamp(new T.Vector3(-4600,0,-3500),new T.Vector3(4100,12,4600))
 controls.update()
 if(frame&&frame(time,cam,dirty))dirty=true
 if(!dirty)return
 if(animate)animate(clock.value,cam)
 for(const mesh of blocks){
  const b=mesh.geometry.boundingSphere
  mesh.visible=b.center.distanceTo(cam.position)<b.radius+Math.min(7300,1200+cam.position.y*4.8)
 }
 sky.position.copy(cam.position)
 const moat=scene.getObjectByName("moat")
 if(moat)moat.visible=Math.hypot(cam.position.x+210,cam.position.z+550,cam.position.y)<520
 $('#north').style.transform='rotate('+controls.getAzimuthalAngle()+'rad)'
 $('#height').textContent='地上 '+Math.round(cam.position.y).toLocaleString()+' m'
 renderer.render(scene,cam);dirty=false
})
const loader=new T.TextureLoader()
const ao=loader.load('ao.png',redraw)
ao.flipY=false
function surface(material){
 material.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{aoField:{value:ao},season})
 s.vertexShader='varying vec3 place;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplace=(modelMatrix*vec4(position,1.)).xyz;')
 s.fragmentShader='uniform sampler2D aoField;uniform float season;varying vec3 place;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 q=place.xz/3072.+.5;
 float occ=texture2D(aoField,q).r*step(max(abs(q.x-.5),abs(q.y-.5)),.499);
 float grain=fract(sin(dot(floor(place.xz*9.),vec2(21.53,53.7)))*3523.);
 if(season>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.84,.88),.58+grain*.09);
 diffuseColor.rgb*=1.-.78*occ;
 `)
 }
}
async function texture(path){
 let t=await loader.loadAsync(path)
 if(['dawn.jpg','dusk.jpg','sky.jpg'].includes(path)){
  const canvas=document.createElement('canvas')
  canvas.width=3072;canvas.height=1536
  canvas.getContext('2d').drawImage(t.image,0,0,3072,1536)
  t.dispose();t=new T.CanvasTexture(canvas)
 }
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
async function data(path){
 let r=await fetch(path)
 if(!r.ok)throw Error(path)
 const b=await r.arrayBuffer()
 return path.endsWith('.gz')&&new Uint8Array(b)[0]===31?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b
}
function add(g,params,cast=true){
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial(params))
 mesh.receiveShadow=true;mesh.castShadow=cast;scene.add(mesh);shadow();return mesh
}
async function district(n){
 const [x,z,size]=n?[-7091,-7069,13501]:[-1546,-1524,2893]
 const [map,buffer]=await Promise.all([texture(n?'wide.jpg':'center.jpg'),data('blocks'+n+'.gz')])
 const ground=add(new T.PlaneGeometry(size,size).rotateX(-Math.PI/2),{map},false)
 surface(ground.material)
 ground.position.set(x+size/2,n?-.15:0,z+size/2)
 const count=new Uint32Array(buffer,0,1)[0],sizes=new Uint32Array(buffer,4,count)
 let offset=(count+1)*4
 const material=new T.MeshLambertMaterial({side:T.DoubleSide})
 material.customProgramCacheKey=()=>'district'+n
 for(const size of sizes){
  const vertices=new Int16Array(buffer,offset,size*9)
  offset+=size*18
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.scale(.25,.01,.25);g.computeVertexNormals();g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);blocks.push(mesh)
 }
 shadow()
 material.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{photo:{value:map},season,night})
 s.vertexShader='varying vec3 facadeNormal;varying vec3 world;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadeNormal=normal;world=(modelMatrix*vec4(position,1.)).xyz;')
 s.fragmentShader='uniform float night;uniform float season;uniform sampler2D photo;varying vec3 facadeNormal;varying vec3 world;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 vec2 uvp=(world.xz-vec2(${x}.,${z}.))/${size}.;
 vec3 roof=texture2D(photo,vec2(uvp.x,1.-uvp.y)).rgb;
 vec3 norm=normalize(facadeNormal);
 float u=dot(world.xz,vec2(norm.z,-norm.x))/3.25;
 vec2 panel=fract(vec2(u,world.y/3.1));
 float windowMask=step(.25,panel.x)*step(panel.x,.78)*step(.34,panel.y)*step(panel.y,.81);
 windowMask*=1.-smoothstep(180.,460.,length(cameraPosition-world));
 vec3 wall=mix(vec3(.65,.61,.54),roof,.34)*mix(.62,1.,smoothstep(0.,3.,world.y));
 float detail=1.-smoothstep(80.,340.,length(cameraPosition-world));
 float frame=step(.022,abs(panel.x-.52))*step(.025,abs(panel.y-.64));
 float glint=pow(1.-abs(dot(normalize(cameraPosition-world),norm)),3.);
 float shade=fract(sin(floor(u)*12.3+floor(world.y/3.1)*9.)*413.2);
 vec3 glass=mix(vec3(.038,.067,.09)+.085*shade,vec3(.34,.48,.58),glint);
 vec3 pane=mix(vec3(.24,.23,.22),glass,mix(1.,frame,detail));
 wall*=1.-detail*.21*step(.955,panel.y);
 wall*=1.-detail*.14*step(.935,fract(u*4.));
 float tile=1.-detail*.21*step(.85,fract((world.x+world.z)*4.));
 if(season>2.5)roof=mix(roof,vec3(.8,.84,.91),.84);
 diffuseColor.rgb=abs(norm.y)>.7?roof*1.06*tile:mix(wall,pane,windowMask);
 float lamp=step(.62,shade)*windowMask*frame*(1.-step(.7,abs(norm.y)));
 `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=night*lamp*vec3(1.3,.73,.27);')
 }
}
async function landmark(i){
 const [map,b]=await Promise.all([texture(i+'.webp'),data(i+'.bin')])
 map.flipY=false
 if(i===1){
 const points=new Float32Array(b)
 for(let j=0;j<points.length;j+=5){
 if(points[j]<-230)points[j+1]+=4.6
 else if(points[j]<-135)points[j+1]+=3.5
 }
 }
 const g=new T.BufferGeometry(),a=new T.InterleavedBuffer(new Float32Array(b),5)
 g.setAttribute('position',new T.InterleavedBufferAttribute(a,3,0))
 g.setAttribute('uv',new T.InterleavedBufferAttribute(a,2,3))
 g.computeVertexNormals()
 const landmark=add(g,{map,side:T.DoubleSide})
 landmark.material.onBeforeCompile=s=>{
  s.uniforms.night=night
  s.fragmentShader='uniform float night;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=night*diffuseColor.rgb*vec3(.76,.57,.34);')
 }
}
async function landscape(){
 const heights=new Uint16Array(await data('dem.bin')),g=new T.PlaneGeometry(61599,61599,511,511).rotateX(-Math.PI/2)
 g.translate(-.308*15430,-3,-.167*15430)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,Math.max(0,heights[i]-10)*T.MathUtils.smoothstep(Math.hypot(p.getX(i),p.getZ(i)),6500,9500)-5)
 g.computeVertexNormals();add(g,{color:0x537561},false)
}
async function forest(){
 grove(scene,new Int16Array(await data('trees.bin')));shadow()
}
turret(scene)
async function clouds(){
 const t=await texture('sky.jpg')
 sky.material=new T.ShaderMaterial({side:T.BackSide,uniforms:{clouds:{value:t},horizon:{value:new T.Color(0xc6deeb)},tint:{value:new T.Color(0xffffff)}},
 vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D clouds;uniform vec3 horizon,tint;
 varying vec2 coord;
 void main(){
 vec3 c=texture2D(clouds,vec2(coord.x,.65+max(0.,coord.y-.5)*.70)).rgb;
 gl_FragColor=vec4(mix(horizon,c*tint,smoothstep(.5,.57,coord.y)),1.);
 #include <colorspace_fragment>
 }`})
 redraw()
}
Promise.all([streets(scene).then(fn=>{animate=fn}),district(0),castle(scene,texture).then(shadow),clouds(),forest(),...Array.from({length:7},(_,i)=>landmark(i))]).then(()=>{
 frame=climate(scene,sky,sun,shadow,texture)
 setTimeout(()=>$('#hint').style.opacity=0,6000)
 $('#load').remove();return Promise.all([landscape(),district(1)])
}).catch(e=>{console.error(e);if($('#load'))$('#load').textContent='読込に失敗しました。再読み込みしてください'})
