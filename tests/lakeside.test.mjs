import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
const require = createRequire(import.meta.url);
const { Kit } = require('../src/components/cloud-studio/scene/kit.ts');
const { lakeside } = require('../src/components/cloud-studio/scene/Lakeside.ts');

test('the courtyard exterior fits a single pass and mirrors share buffers', () => {
  const kit = new Kit();
  try {
    const world = lakeside(kit);
    world.update(0, 0, true, true);
    const solids = new Set();
    let draws = 0, triangles = 0;
    world.group.traverseVisible(node => {
      if (!node.geometry) return;
      draws++;
      const { position, pigment } = node.geometry.attributes;
      assert.ok(position.array.every(Number.isFinite));
      if (pigment) {
        assert.equal(pigment.count, position.count);
        assert.ok(pigment.array.every(Number.isFinite));
      }
      if (node.isMesh) {
        if (node.parent !== world.mirrors) solids.add(node.geometry);
        triangles += (node.geometry.index?.count ?? position.count) / 3;
      }
    });
    assert.ok(draws <= 32, String(draws));
    assert.ok(triangles < 240_000, String(triangles));
    for (const mesh of world.mirrors.children) assert.ok(solids.has(mesh.geometry));
    assert.ok(world.caps.children.length > 0);
    world.update(3, 1, false, true);
    assert.equal(world.caps.visible, false);
    const roofGeometry = new Set(world.caps.children.map(o => o.geometry));
    assert.ok(world.mirrors.children.every(o => !roofGeometry.has(o.geometry) || !o.visible));
    world.update(4, 1, true, false);
    assert.equal(world.mirrors.visible, false);
    assert.equal(world.caps.visible, true);
  } finally {
    kit.dispose();
  }
});
