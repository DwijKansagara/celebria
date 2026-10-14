import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateCarParticleSet,
  MOTOR_PARTICLE_COUNT,
} from '../src/components/canvas/motorsportParticleData.ts';

test('Motorsport particle generator produces complete 9,600 point sets for all 5 car designs', () => {
  const cars = ['open_wheel', 'gt_race', 'sports_coupe', 'hypercar', 'classic_roadster'];

  cars.forEach((car) => {
    [true, false].forEach((isDark) => {
      const data = generateCarParticleSet(car, isDark);

      assert.equal(data.positions.length, MOTOR_PARTICLE_COUNT * 3);
      assert.equal(data.colors.length, MOTOR_PARTICLE_COUNT * 3);
      assert.equal(data.sizes.length, MOTOR_PARTICLE_COUNT);
      assert.equal(data.normals.length, MOTOR_PARTICLE_COUNT * 3);
      assert.equal(data.origins.length, MOTOR_PARTICLE_COUNT * 3);
      assert.equal(data.partTypes.length, MOTOR_PARTICLE_COUNT);

      // Verify no NaNs or infinities in coordinates
      for (let i = 0; i < data.positions.length; i++) {
        assert.ok(!isNaN(data.positions[i]) && isFinite(data.positions[i]), `NaN in ${car} positions`);
        assert.ok(!isNaN(data.colors[i]) && isFinite(data.colors[i]), `NaN in ${car} colors`);
        assert.ok(!isNaN(data.normals[i]) && isFinite(data.normals[i]), `NaN in ${car} normals`);
      }

      // Verify car body bounds: centered comfortably above login controls
      let minCarY = Infinity;
      let maxCarY = -Infinity;
      for (let i = 0; i < MOTOR_PARTICLE_COUNT - 100; i++) {
        const y = data.positions[i * 3 + 1];
        if (y < minCarY) minCarY = y;
        if (y > maxCarY) maxCarY = y;
      }
      assert.ok(minCarY > 0.40, `${car} must sit comfortably above login card (minCarY=${minCarY})`);
      assert.ok(maxCarY < 2.30, `${car} must leave breathing room below navbar (maxCarY=${maxCarY})`);
    });
  });
});
