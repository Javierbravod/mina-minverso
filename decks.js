import * as THREE from 'three';

// V5 slab outlines in the decoded model's XZ plane. Keep the excavation
// under the crusher and the access road at their original elevations.
const decks=[
 [32.742,[[14.01,2.91],[26.92,.69],[25.23,-9.14],[12.25,-6.91]]],
 [32.742,[[25.23,-18.45],[26.92,-28.28],[14.01,-30.51],[12.32,-20.67]]],
 [8.923,[[-4.69,-7.17],[27.65,-7.17],[27.65,-20.66],[-4.69,-20.66]]]
];
export function recess(g){
 const pos=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal;
 const points=Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i),pos.getZ(i),uv.getX(i),uv.getY(i),n.getX(i),n.getY(i),n.getZ(i)]);
 let indices=Array.from(g.index.array);
 for(const [height,corners] of decks){
  const lines=corners.map(([x,z],i)=>{
   const [a,b]=corners[(i+1)%4],len=Math.hypot(a-x,b-z);
   return p=>((p[0]-x)*(b-z)-(p[2]-z)*(a-x))/len;
  });
  const out=[],cache=new Map();
  function emit(poly){
   for(let j=2;j<poly.length;j++)out.push(poly[0],poly[j-1],poly[j]);
  }
  for(let k=0;k<indices.length;k+=3){
   let poly=indices.slice(k,k+3);
   if(poly.every(i=>points[i][1]<height-2)||poly.every(i=>points[i][1]>height+2)||lines.some(f=>poly.every(i=>f(points[i])<0))){
    emit(poly);continue;
   }
   // Cut at the perimeter, then again just inside it. Only the inner
   // strip slopes down, so the road still meets the edge of the slab.
   for(const inset of [0,.22]){
    for(const [side,f] of lines.entries()){
     const inside=[],outside=[];
     for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],p=points[a],q=points[b],u=f(p)-inset,v=f(q)-inset;
      (u>=0?inside:outside).push(a);
      if((u>=0)!==(v>=0)){
       const key=[inset,side,Math.min(a,b),Math.max(a,b)].join('/');
       if(!cache.has(key))cache.set(key,points.push(p.map((x,j)=>x+(q[j]-x)*u/(u-v)))-1);
       inside.push(cache.get(key));outside.push(cache.get(key));
      }
     }
     emit(outside);poly=inside;
     if(!poly.length)break;
    }
   }
   emit(poly);
  }
  for(const p of points){
   if(Math.abs(p[1]-height)>2)continue;
   const depth=Math.min(...lines.map(f=>f(p)));
   if(depth>=-.015)p[1]=Math.min(p[1],height-.014-Math.min(.22,Math.max(0,depth)));
  }
  indices=out;
 }
 for(const [key,start,width] of [['position',0,3],['uv',3,2],['normal',5,3]]){
  const array=new Float32Array(points.length*width);
  points.forEach((p,i)=>array.set(p.slice(start,start+width),i*width));
  g.setAttribute(key,new THREE.BufferAttribute(array,width));
 }
 g.setIndex(indices);g.computeBoundingBox();g.computeBoundingSphere();
}

// Keep the existing index order for the drone's precomputed detail levels.
export function deckGroups(g,height){
 const ix=g.index.array,p=g.attributes.position;
 let start=0,last=-1;
 for(let i=0;i<ix.length;i+=3){
  const top=Number(Math.abs(p.getY(ix[i])-height)<.006&&Math.abs(p.getY(ix[i+1])-height)<.006&&Math.abs(p.getY(ix[i+2])-height)<.006);
  if(top!==last){
   if(i)g.addGroup(start,i-start,last);
   last=top;start=i;
  }
 }
 g.addGroup(start,ix.length-start,last);
}
export function finishDecks(gltf,materials,refresh){
 const tile=new THREE.TextureLoader().load('/assets/concreto-v1.png',refresh);
 tile.colorSpace=THREE.SRGBColorSpace;tile.channel=3;
 tile.wrapS=tile.wrapT=THREE.RepeatWrapping;tile.anisotropy=4;
 const concrete=new THREE.MeshStandardMaterial({map:tile,roughness:.93,side:THREE.DoubleSide});
 materials.add(concrete);
 gltf.scene.traverse(o=>{
  if(!o.isMesh)return;
  const id=gltf.parser.associations.get(o),g=o.geometry;
  if(id?.meshes===7){recess(g);return;}
  const h=id?.meshes===1&&id.primitives===0?8.923:id?.meshes===2&&id.primitives===1?32.742:null;
  if(!h)return;
  const p=g.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)/9;uv[i*2+1]=p.getZ(i)/9;}
  g.setAttribute('uv3',new THREE.BufferAttribute(uv,2));
  g.userData.deckHeight=h;
  deckGroups(g,h);o.material=[o.material,concrete];
 });
}
