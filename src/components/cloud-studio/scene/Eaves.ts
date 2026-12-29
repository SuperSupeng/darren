import type { BufferGeometry } from 'three';

// A single continuous profile deforms the baked bed, clay courses and rafter tips.
// Transform the normals by the inverse transpose of this shear, retaining the tile ridges.
export function curlEaves(cx:number,cz:number,width:number,depth:number) {
  const height=depth > 3 ? .49 : .26;
  return (mesh:BufferGeometry)=>{
    const p=mesh.getAttribute('position'), n=mesh.getAttribute('normal');
    for(let i=0;i<p.count;i++) {
      const u=(p.getX(i)-cx)*2/width, v=(p.getZ(i)-cz)*2/depth;
      const a=u*u, b=v*v;
      const bend=height*(.25+.75*b*b);
      p.setY(i,p.getY(i)+bend*a*a*a);
      const dx=12*bend*a*a*u/width, dz=6*height*a*a*a*v*b/depth;
      const y=n.getY(i), x=n.getX(i)-dx*y, z=n.getZ(i)-dz*y;
      const inv=1/(Math.hypot(x,y,z)||1);
      n.setXYZ(i,x*inv,y*inv,z*inv);
    }
  };
}
