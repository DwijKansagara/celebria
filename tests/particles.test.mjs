import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateFlowerParticleSet,
  PARTICLE_COUNT,
  STEM_COUNT,
  LEAF_COUNT,
  BLOOM_COUNT,
  POLLEN_COUNT,
} from '../src/components/canvas/botanicalParticleData.ts';

test('Particle generator produces complete 9,600 point sets for all 6 flowers', () => {
  const flowers = ['rose', 'lily', 'sunflower', 'tulip', 'orchid', 'peony'];

  flowers.forEach((flower) => {
    [true, false].forEach((isDark) => {
      const data = generateFlowerParticleSet(flower, isDark);

      assert.equal(data.positions.length, PARTICLE_COUNT * 3);
      assert.equal(data.colors.length, PARTICLE_COUNT * 3);
      assert.equal(data.sizes.length, PARTICLE_COUNT);
      assert.equal(data.normals.length, PARTICLE_COUNT * 3);
      assert.equal(data.origins.length, PARTICLE_COUNT * 3);
      assert.equal(data.partTypes.length, PARTICLE_COUNT);

      // Verify no NaNs or infinities in coordinates
      for (let i = 0; i < data.positions.length; i++) {
        assert.ok(!isNaN(data.positions[i]) && isFinite(data.positions[i]), `NaN found in ${flower} positions`);
        assert.ok(!isNaN(data.colors[i]) && isFinite(data.colors[i]), `NaN found in ${flower} colors`);
        assert.ok(!isNaN(data.normals[i]) && isFinite(data.normals[i]), `NaN found in ${flower} normals`);
      }

      // Verify stem bounds: stem starts at top y ~ 0.65 and extends down to y ~ -2.55
      const stemTopY = data.positions[ (STEM_COUNT - 1) * 3 + 1 ];
      const stemBottomY = data.positions[ 1 ];
      assert.ok(stemTopY > 0.4, `Stem top must be above card: ${stemTopY}`);
      assert.ok(stemBottomY < -2.0, `Stem bottom must anchor below card: ${stemBottomY}`);

      // Verify bloom bounds: centered above card around y = 1.30, with radius < 0.90
      const bloomStartIdx = STEM_COUNT + LEAF_COUNT;
      let minBloomY = Infinity;
      let maxBloomY = -Infinity;
      for (let i = bloomStartIdx; i < bloomStartIdx + BLOOM_COUNT; i++) {
        const y = data.positions[i * 3 + 1];
        if (y < minBloomY) minBloomY = y;
        if (y > maxBloomY) maxBloomY = y;
      }
      assert.ok(minBloomY > 0.35, `${flower} bloom must sit above login content (minBloomY=${minBloomY})`);
      assert.ok(maxBloomY < 2.30, `${flower} bloom must leave breathing room below navbar (maxBloomY=${maxBloomY})`);

      // Verify bloom is physically connected to stem top without gap
      assert.ok(
        minBloomY <= stemTopY + 0.05,
        `${flower} bloom base must connect to stem top without gap (minBloomY=${minBloomY}, stemTopY=${stemTopY})`
      );
    });
  });
});
