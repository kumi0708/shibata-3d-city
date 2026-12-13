import * as T from 'three'
export const season={value:1},night={value:0},clock={value:0}
export function climate(scene,sky,sun,shadow,texture){
 const hemi=scene.children.find(m=>m.isHemisphereLight)
 const snowGeo=new T.BufferGeometry(),snowPoints=new Float32Array(3900*3)
 for(let i=0;i<snowPoints.length;i++)snowPoints[i]=(Math.random()-.5)*92
 snowGeo.setAttribute('position',new T.BufferAttribute(snowPoints,3))
 const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xffffff,size:.075,transparent:true,opacity:.83,depthWrite:false}))
 scene.add(snow);snow.visible=false
 const times=[
  ['dawn',0xffd4ab,1.85,0xffe3d5,1.08,0xeec6bc,-800,350,230],
  ['sky',0xfff2da,2.24,0xe6f3ff,1.34,0xc6deeb,-600,850,490],
  ['dusk',0xffae68,1.84,0xffd4cd,.91,0xffbda4,730,270,-410],
  ['sky',0xbedcff,.24,0x778ac5,.26,0x253458,420,680,-350]
 ]
 const time=document.querySelector('#time'),weather=document.querySelector('#season')
 let token=0,paused=false
 const cache={sky:sky.material.uniforms.clouds.value}
 async function update(){
  const id=++token
  const k=time.selectedIndex
  const [file,color,power,ambient,strength,fog,x,y,z]=times[k]
  season.value=weather.selectedIndex
  snow.visible=season.value===3
  night.value=k===3?1:k===2?.35:0
  const winter=snow.visible
  scene.fog.color.setHex(fog);scene.fog.density=winter?.00062:k===1?.00023:.00023
  sun.color.setHex(color);sun.intensity=power*(winter?.54:1)
  hemi.color.setHex(ambient);hemi.intensity=strength
  sun.userData.offset=new T.Vector3(x,y,z)
  sky.material.uniforms.horizon.value.copy(scene.fog.color)
  sky.material.uniforms.tint.value.setHex([0xffece0,0xffffff,0xffdfc4,0x34426b][k])
  shadow()
  try{
   if(!cache[file])cache[file]=await texture(file+'.jpg')
   if(id===token){sky.material.uniforms.clouds.value=cache[file];shadow()}
  }catch(e){console.warn(e)}
 }
 time.onchange=weather.onchange=update
 const pause=document.querySelector('#pause')
 pause.onclick=()=>{paused=!paused;pause.textContent=paused?'再生':'停止';shadow()}
 update()
 let prev=0
 return (now,cam,dirty)=>{
  if(paused)return dirty
  const delta=(now-prev)/1000
  if(delta<.05&&!dirty)return false
  clock.value+=Math.min(.2,delta);prev=now
  if(snow.visible){
   snow.position.copy(cam.position)
   for(let i=0;i<snowPoints.length;i+=3){
    snowPoints[i+1]-=Math.min(delta,.2)*3.8
    if(snowPoints[i+1]<-46)snowPoints[i+1]+=92
   }
   snowGeo.attributes.position.needsUpdate=true
  }
  return true
 }
}
