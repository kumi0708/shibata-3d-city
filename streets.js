import * as T from 'three'

// One instance batch per layer. Distances are metres along the source centreline.
function batch(scene,capacity,lit=false){
 const obj=new T.Object3D(),mesh=new T.InstancedMesh(new T.BoxGeometry(),lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.78}),capacity)
 mesh.count=0;mesh.receiveShadow=!lit;mesh.frustumCulled=false;scene.add(mesh)
 const color=new T.Color()
 return {mesh,box(x,y,z,w,h,d,angle,c){
  obj.position.set(x,y,z);obj.rotation.y=angle;obj.scale.set(w,h,d);obj.updateMatrix()
  mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,color.set(c))
 },flush(){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}}
}
function path(points){
 let length=0
 const segments=[]
 for(let i=1;i<points.length;i++){
  const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z,d=Math.hypot(dx,dz)
  if(d<.1)continue
  segments.push({x,z,dx:dx/d,dz:dz/d,start:length,d,angle:Math.atan2(dx,dz)})
  length+=d
 }
 function sample(t,side=0){
  const s=segments.find(v=>t<=v.start+v.d)||segments.at(-1)
  const l=t-s.start
  return [s.x+s.dx*l+s.dz*side,s.z+s.dz*l-s.dx*side,s.angle]
 }
 return {segments,length,sample}
}
export async function streets(scene){
 const routes=await (await fetch('routes.json')).json()
 const base=batch(scene,55000),lights=batch(scene,4000,true),traffic=batch(scene,22000)
 const mobile=[],walkers=[]
 base.mesh.material.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 roadPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadPos=(instanceMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec3 roadPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 cell=floor(roadPos.xz*16.);
   float noise=fract(sin(dot(cell,vec2(.413,1.72)))*2345.);
   diffuseColor.rgb*=1.+(noise-.5)*.31*(1.-smoothstep(18.,90.,length(roadPos-cameraPosition)));
  `)
 }
 const paint=[0xdde4e8,0x274264,0xddd9cd,0x7c2322,0xb4b7bc,0x262932]
 const rail=[]
 for(const [rank,points] of routes){
  const route=path(points),{segments,sample,length}=route
  const train=rank===8,wide=rank>=3&&!train,width=train?3.2:rank===4?12:wide?8.4:5.6
  if(train)rail.push(points)
  function strip(t,side,y,w,h,d,c,emissive=false){
   const [x,z,a]=sample(t,side)
   ;(emissive?lights:base).box(x,y,z,w,h,d,a,c)
  }
  for(const {start,d} of segments){
   const t=start+d/2
   strip(t,0,.015+rank*.003,width,.065,d+.3,train?0x736e65:0x56595b)
   for(const sign of [-1,1]){
    if(train){strip(t,.54*sign,.18,.085,.13,d+.1,0xa6a29a);continue}
    strip(t,sign*(width/2-.45),.071+rank*.003,.105,.012,d,0xd8dad3)
    if(wide&&length>32){
     const begin=Math.max(start,8),end=Math.min(start+d,length-8)
     if(end>begin){
      strip((begin+end)/2,sign*(width/2+.8),.078,1.6,.155,end-begin,0xaba59b)
      strip((begin+end)/2,sign*(width/2+.05),.10,.17,.2,end-begin,0xcac7bb)
     }
    }
   }
   if(wide)strip(t,0,.092,.13,.01,d,0xd3994c)
  }
  if(train){
   for(let i=0;i<length;i+=1.4)strip(i,0,.103,2.3,.07,.22,0x48443e)
   continue
  }
  if(!wide)for(let t=5;t<length-5;t+=10)strip(t,0,.09,.1,.012,4,0xd6d5cc)
  if(wide){
   for(let t=23;t<length-10;t+=44){
    strip(t,width/2+.43,3.65,.15,7.3,.15,0x55595a)
    strip(t,width/2-.29,7.22,1.55,.12,.12,0x727572)
    strip(t,width/2-1,7.1,.76,.13,.34,0xffedc1,true)
   }
   if(length>100)for(const t of [10,length-10]){
    for(let j=-width/2+.6;j<width/2-.25;j+=.83)strip(t,j,.101,.4,.01,3.4,0xebe9dd)
    strip(t,-width/2-.4,2.8,.18,5.6,.18,0x747a79)
    strip(t,-width/2+1,5.5,3,.11,.12,0x747a79)
    strip(t,-width/2+2,5.2,1.38,.55,.25,0x343c40)
    for(let j=0;j<3;j++)strip(t-.14,-width/2+1.57+j*.43,5.2,.26,.26,.05,j===0?0x47ffd0:0x482729,true)
   }
  }
  if(length>90){
   for(let j=0;j<Math.ceil(length/85);j++)mobile.push({route,offset:(j+.3)*85,sign:j%2?1:-1,color:paint[mobile.length%6],side:width/4})
   if(wide)for(let j=0;j<length/56;j++)walkers.push({route,offset:j*56,side:(j%2?1:-1)*(width/2+.8)})
  }
 }
 const line=path([...rail[1],...rail[2],...rail[4],...rail[0].slice().reverse()])
 let origin=0
 function animate(time,cam){
  traffic.mesh.count=0
  function at(route,t,side,sign=1){
   const [x,z,a]=route.sample(t,side)
   if(Math.hypot(cam.position.x-x,cam.position.z-z)>1250)return null
   const sin=Math.sin(a)*sign,cos=Math.cos(a)*sign
   return (u,y,v,w,h,d,c)=>traffic.box(x+u*cos+v*sin,y,z+v*cos-u*sin,w,h,d,a,c)
  }
  for(const {route,offset,sign,color,side} of mobile){
   const l=route.length,t=(time*8+offset)%l
   const box=at(route,sign>0?t:l-t,sign*side,sign)
   if(!box)continue
   box(0,.079,0,1.88,.016,4.28,0x2a2929)
   box(0,.64,0,1.73,.72,4.12,color);box(0,1.18,-.22,1.55,.54,2.45,0x283b49);box(0,1.48,-.22,1.58,.09,2.43,color)
   for(const s of [-1,1]){
    box(s*.775,1.19,-.24,.064,.55,.12,color)
    box(s*.88,1.12,.89,.19,.12,.24,color)
    box(s*.59,.71,2.07,.38,.17,.05,0xffefc2)
    box(s*.59,.74,-2.07,.38,.15,.05,0xe32e1c)
    for(const end of [-1,1])box(s*.792,.36,1.32*end,.22,.54,.56,0x181a1d)
   }
  }
  for(const {route,offset,side} of walkers){
   const t=10+(offset+time*1.24)%(route.length-20),box=at(route,t,side)
   if(!box)continue
   box(0,1.65,0,.24,.27,.24,0xc78f6d);box(0,1.77,0,.25,.12,.26,0x342a24)
   for(const s of [-1,1])box(s*.24,1.18,-s*.13*Math.sin(t*5),.115,.51,.15,0x454749)
   box(0,1.22,0,.46,.63,.29,paint[Math.floor(offset/56)%6])
   for(const s of [-1,1])box(s*.125,.54,s*.15*Math.sin(t*5),.16,.76,.2,0x243441)
  }
  const head=((time-origin)*11+1190)%line.length
  for(let j=0;j<3;j++){
   const t=head-20.1*j
   if(t<0)continue
   const box=at(line,t,0)
   if(!box)continue
   box(0,1.98,0,2.86,3.22,19.35,0xd5d8d7)
   box(0,2.41,0,2.9,1.08,19.4,0x273b4a)
   box(0,1.62,0,2.94,.31,19.44,0x419679)
   for(let k=-8;k<=8;k+=2)box(0,2.45,k,2.92,1.13,.19,0xa3a6a5)
   for(const end of [-7,0,7]){box(0,1.98,end,2.96,2.76,1.42,0x949ba0);for(const d of [-.34,.34])box(0,2.4,end+d,3,.94,.48,0x293f4b)}
   for(const s of [-1,1])box(0,3.72,s*5,2,.28,3.2,0x878c8c)
  }
  traffic.flush()
 }
 base.flush();lights.flush()
 animate.arrive=t=>{origin=t}
 return animate
}
