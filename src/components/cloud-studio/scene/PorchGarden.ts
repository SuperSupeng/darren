import * as T from 'three';
import { Kit } from './kit';

/** A low enclosure and a solid distant ridge give the tea porch borrowed scenery. */
export function PorchGarden(k: Kit) {
  const group = new T.Group(); group.name = 'PorchGarden'; group.userData.decorative = true;
  const wall = new T.Group(); group.add(wall);
  k.block(wall, [6.72, .62, -3.55], [3.1, 1.12, .17], k.palette.plaster);
  k.block(wall, [6.72, .13, -3.55], [3.2, .12, .25], k.palette.stone);
  k.block(wall, [6.72, 1.2, -3.55], [3.25, .07, .29], k.palette.edge);
  k.batch(wall);

  // Continuous ground surface, rather than a camera-facing mountain card.
  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const columns = 80, rows = 40;
  const hills = [[-6, -26, 8.8, 7, 6], [7, -29, 7.8, 8, 7], [19, -25, 9, 7, 6]];
  for (let row = 0; row <= rows; row++) for (let col = 0; col <= columns; col++) {
    const x = -24 + col / columns * 62, z = -48 + row / rows * 38;
    const relief = Math.max(...hills.map(([cx, cz, h, wx, wz]) => h * Math.exp(-(((x-cx)/wx)**2+((z-cz)/wz)**2))));
    const detail = Math.sin(x*.8+z*.35)*.35 + Math.sin(x*1.7-z*.4)*.15 + Math.sin(x*.37-z*.55)*.48;
    positions.push(x, -6 + relief + detail * Math.min(1,relief/4), z);
    const tint = .83 + .07*Math.sin(x*.43+z*.27) + .05*relief/11.5;
    colors.push(tint*.96,tint,tint*.97);
    if (row < rows && col < columns) { const a = row*(columns+1)+col, b = a+columns+1; indices.push(a,b,a+1,a+1,b,b+1); }
  }
  const geometry = k.geometry(new T.BufferGeometry());
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const material = k.material('#657f75',1); material.vertexColors = true;
  const ridge = k.mesh(group, geometry, material, [0,0,0]); ridge.castShadow = false; ridge.receiveShadow = false;
  return { group };
}
