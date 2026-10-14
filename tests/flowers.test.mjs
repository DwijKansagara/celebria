import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOWERS, FLOWER_LIST } from '../src/config/flowers.ts';

test('FLOWERS contains all 6 required botanical specimens', () => {
  const expected = ['rose', 'lily', 'sunflower', 'tulip', 'orchid', 'peony'];
  assert.equal(FLOWER_LIST.length, 6);

  expected.forEach((flowerId) => {
    assert.ok(FLOWERS[flowerId], `Missing flower definition: ${flowerId}`);
    const def = FLOWERS[flowerId];
    assert.ok(def.name);
    assert.ok(def.scientificName);
    assert.ok(def.symbolism);
    assert.ok(def.palette.dark.primary);
    assert.ok(def.palette.light.primary);
    assert.equal(def.palette.dark.ambientRgb.length, 3);
    assert.equal(def.palette.light.ambientRgb.length, 3);
  });
});

test('Each flower has distinct color silhouettes across dark and light themes', () => {
  const darkPrimaries = new Set(FLOWER_LIST.map((f) => f.palette.dark.primary));
  assert.equal(darkPrimaries.size, 6, 'All 6 flowers must have distinct dark primaries');

  const lightPrimaries = new Set(FLOWER_LIST.map((f) => f.palette.light.primary));
  assert.equal(lightPrimaries.size, 6, 'All 6 flowers must have distinct light primaries');
});
