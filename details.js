import {season,clock} from './environment.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Branches and sunlit leaf clusters, baked once for crossed tree cards.
function canopy(seed){
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const c=document.createElement('canvas');c.width=c.height=768
 const ctx=c.getContext('2d'),clumps=[]
 ctx.translate(70,70);ctx.scale(.82,.91);ctx.lineCap='round'
 function branch(x,y,angle,len,depth){
  const X=x+Math.sin(angle)*len,Y=y-Math.cos(angle)*len
  ctx.strokeStyle=depth>3?'#49392a':'#423626'
  ctx.lineWidth=1+Math.pow(depth,1.68)
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  if(depth>1){
   for(let i=-1;i<=1;i++)branch(X,Y,angle*.72+i*(.37+rand()*.59)+(rand()-.5)*.48,len*(.60+rand()*.19),depth-1)
  }else clumps.push([X,Y])
 }
 branch(384,765,0,191,6)
 clumps.sort((a,b)=>b[1]-a[1])
 for(const [x,y] of clumps){
  const radius=22+rand()*39,light=rand()*15+12+(600-y)/42
  for(let i=0;i<215;i++){
   const a=rand()*6.28,r=radius*Math.sqrt(rand()),dx=Math.cos(a)*r,dy=Math.sin(a)*r*.72
   const lum=light+rand()*12-7-(dy+.45*dx)*.32
   ctx.fillStyle='hsl('+(84+rand()*19-lum*.32)+',38%,'+lum+'%)'
   ctx.beginPath();ctx.ellipse(x+dx,y+dy,2+rand()*5,1+rand()*3,a,0,6.29);ctx.fill()
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function grove(scene,a){
 const obj=new T.Object3D()
 for(let type=0;type<3;type++){
  const material=new T.MeshLambertMaterial({map:canopy(431+type*35),alphaTest:.32,side:T.DoubleSide})
  material.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{season,clock})
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=.009*position.y*position.y*sin(clock*1.6+instanceMatrix[3].x*.4+position.y);')
   s.fragmentShader='uniform float season;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float v=diffuseColor.g;
    if(vMapUv.y>.22){
     if(season<.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.61,.69)*(.32+v*4.),.87);
     if(season>1.5&&season<2.5) diffuseColor.rgb=vec3(v*2.8,v*.71,v*.08);
     if(season>2.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.97,1.),smoothstep(.02,.16,v));
    }`)
  }
  const trees=new T.InstancedMesh(new T.PlaneGeometry(1,1).translate(0,.5,0),material,a.length)
  let k=0
  for(let i=type*2;i<a.length;i+=6){
   const x=a[i],z=a[i+1],h=5+Math.abs(Math.sin(i*81))*6
   const d=(x+265)*.75-(z+598)*.66
   if(x< -149&&x> -279&&z< -501&&z> -615&&d<10)continue
   if(Math.hypot(x+256,z+597)<13)continue
   obj.position.set(x,0,z);obj.scale.set(h*(.89+.14*Math.sin(i)),h,1)
   for(let j=0;j<3;j++){
    obj.rotation.y=i+j*Math.PI/3;obj.updateMatrix()
    trees.setMatrixAt(k,obj.matrix)
    trees.setColorAt(k++,new T.Color().setRGB(.66+.26*Math.sin(i),.76+.17*Math.cos(i),.7))
   }
  }
  trees.count=k;trees.castShadow=trees.receiveShadow=true;scene.add(trees)
 }
}
export async function castle(scene,texture){
 const [stone,normal]=await Promise.all([texture('diff.jpg'),texture('nor_gl.jpg')])
 normal.colorSpace=T.NoColorSpace
 for(const t of [stone,normal])t.wrapS=t.wrapT=T.RepeatWrapping
 // Shoreline traced on GSI imagery. The horizontal plane uses local (east,north).
 const pts=[[75,253],[205,193],[228,222],[267,303],[385,407],[402,424],[426,408],[550,379],[560,405],[446,432],[439,457],[462,505],[435,509],[361,476]]
 const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(-350+x*.471,700-y*.471)))
 const water=new Reflector(new T.ShapeGeometry(shape),{textureWidth:768,textureHeight:512,multisample:0,clipBias:.00005})
 water.rotation.x=-Math.PI/2;water.position.y=.085
 const mat=water.material;mat.uniforms.clock=clock
 mat.vertexShader='varying vec2 shore;\n'+mat.vertexShader.replace('vUv =','shore=position.xy;vUv =')
 mat.fragmentShader='uniform float clock;varying vec2 shore;\n'+mat.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 uv=vUv.xy/vUv.w;
 float wave=sin(shore.y*18.+clock*1.4+sin(shore.x*4.))*sin(shore.x*7.+shore.y*12.)+sin(shore.x*23.-shore.y*25.+clock)*.45;
 vec4 base=texture2D(tDiffuse,uv+vec2(.001,.004)*wave);
 `).replace('blendOverlay( base.rgb, color )','mix(vec3(.023,.071,.065),base.rgb,.45)+wave*.009')
 water.name='moat';scene.add(water)
 const path=[[-232,-614],[-250,-611],[-266.6,-598],[-256,-585],[-251,-588],[-227,-562],[-224,-565],[-167,-506],[-160,-497],[-148,-504],[-150,-509],[-113,-519]]
 const heights=[4.6,4.6,4.6,4.6,4.6,4,4,3.5,3.5,3.5,3.5,0]
 const positions=[],uv=[],colors=[]
 function quad(a,b,c,d,w,top){
  for(const [p,u,v] of [[a,0,0],[b,w,0],[c,w,1],[c,w,1],[d,0,1],[a,0,0]]){
   positions.push(...p);uv.push(u,v)
   const f=top?.35:(v?.89:.26)
   colors.push(f,f,f)
  }
 }
 const edge=path.map(([x,z],i)=>[x,heights[i],z])
 const foot=edge.map(([x,y,z])=>[x-y*.37,-.18,z+y*.28])
 const back=edge.map(([x,y,z],i)=>i<5?[x+8,y,z-8]:[x+8,0,z-8])
 for(let i=1;i<=5;i++){
  const a=back[i-1],b=back[i]
  quad([a[0],0,a[2]],[b[0],0,b[2]],b,a,2,false)
 }
 for(let i=1;i<edge.length;i++){
  const j=i-1,w=Math.hypot(path[i][0]-path[j][0],path[i][1]-path[j][1])/6
  quad(foot[j],foot[i],edge[i],edge[j],w,false)
  quad(edge[j],edge[i],back[i],back[j],w,true)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const wall=new T.Mesh(g,new T.MeshStandardMaterial({map:stone,normalMap:normal,side:T.DoubleSide,vertexColors:true}))
 wall.castShadow=wall.receiveShadow=true;scene.add(wall)
}

// Eaves aligned to the measured upper-storey corners. Details are illustrative.
export function turret(scene){
 const group=new T.Group()
 group.position.set(-255.685,4.6,-596.905)
 group.rotation.y=.736
 scene.add(group)
 const roof=new T.MeshStandardMaterial({color:0x3a4552,roughness:.44,side:T.DoubleSide})
 const plaster=new T.MeshLambertMaterial({color:0xede8dc})
 const dark=new T.MeshLambertMaterial({color:0x2c2522})
 const beams=[]
 function beam(a,b,w,h,mat){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  const box=new T.Mesh(new T.BoxGeometry(w,h,v.length()),mat)
  box.position.set(...a).addScaledVector(v,.5);box.lookAt(new T.Vector3(...b))
  box.castShadow=box.receiveShadow=true
  group.add(box)
 }
 function point(s,x,z,y){
  return [[x,y,z],[-x,y,-z],[z,y,-x],[-z,y,x]][s]
 }
 for(const [level,x,z,tx,tz,rise] of [[13,5.58,6.05,.09,2.7,2.17],[7.2,5.86,6.26,4.46,4.74,1.95],[3,6.95,7.46,4.95,5.32,2.16]]){
  for(let s=0;s<4;s++){
   const [w,d,u,v]=s<2?[x,z,tx,tz]:[z,x,tz,tx]
   const edge=(t,k)=>point(s,t*(w+(u-w)*k),d+(v-d)*k,level+rise*k+.28*t**6*(1-k)-.14*Math.sin(k*Math.PI))
   const pos=[],idx=[]
   const n=68
   for(let i=0;i<=n;i++)for(let j=0;j<=5;j++){
    pos.push(...edge(i*2/n-1,j/5))
    const a=i*6+j
    if(i*j)idx.push(a-7,a-6,a,a-7,a,a-1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
   const m=new T.Mesh(g,roof);m.castShadow=m.receiveShadow=true;group.add(m)
   for(let i=0;i<=n;i++){
    const t=i*2/n-1
    if(i%2===0||level<13){
     for(let j=0;j<3;j++)beams.push([edge(t,j/3),edge(t,(j+1)/3),.045])
    }
    if(i%4===0&&i<n){
     const a=edge(t,0),b=edge(t+8/n,0)
     beam(a,b,.15,.15,roof)
     a[1]-=.14;b[1]-=.14;beam(a,b,.13,.12,plaster)
    }
   }
   if(level===13){
    const depth=s<2?4.835:4.53
    for(const center of [-2.47,2.47]){
     const p=(a,y,r=0)=>point(s,center+a,depth+.04+r,y)
     beam(p(-.59,11.05),p(.59,11.05),.09,1.41,dark)
     for(let j=-3;j<=3;j++)beam(p(j*.16,10.35,.065),p(j*.16,11.76,.065),.066,.066,plaster)
     for(const y of [10.33,11.78])beam(p(-.71,y,.09),p(.71,y,.09),.18,.12,plaster)
    }
   }
  }
 }
 beam([0,15.23,-3],[0,15.23,3],.46,.4,roof)
 const ribs=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshStandardMaterial({color:0x56616c,roughness:.37}),beams.length)
 const obj=new T.Object3D()
 beams.forEach(([a,b,r],i)=>{
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  obj.position.set(...a).addScaledVector(v,.5);obj.scale.set(r,v.length(),r)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());obj.updateMatrix();ribs.setMatrixAt(i,obj.matrix)
 })
 for(const material of [dark,plaster,roof]){
  const parts=group.children.filter(m=>m.material===material&&m.geometry.type==='BoxGeometry')
  const merged=mergeGeometries(parts.map(m=>{m.updateMatrix();return m.geometry.applyMatrix4(m.matrix)}))
  group.remove(...parts);parts.forEach(m=>m.geometry.dispose())
  const mesh=new T.Mesh(merged,material);mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
 }
 ribs.receiveShadow=true;group.add(ribs)
}
