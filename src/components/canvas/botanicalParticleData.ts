/**
 * @file botanicalParticleData.ts
 * @description Procedural Stippled Point-Cloud Botanical Geometry Generator for Celebria.
 *
 * Generates exact point clouds (9,600 particles) for each of the 6 flower varieties:
 * - Stem: 1,800 particles
 * - Leaves: 1,800 particles (4 leaves: 2 upper, 2 lower)
 * - Bloom: 5,900 particles (Rose, Lily, Sunflower, Tulip, Orchid, Peony)
 * - Pollen: 100 particles
 *
 * Sizing & Framing:
 * - The Bloom is centered at (0, 1.35, 0), with max radius ~0.55.
 *   This ensures it sits cleanly in the upper half of the screen, leaving comfortable
 *   breathing room below the navbar (y >= 2.35) and above the login card (y <= 0.35).
 * - The Stem originates at y = 0.75 (receptacle base) and runs continuously down to y = -2.55:
 *   - Section 1 (above card): y = 0.75 down to 0.35 (clearly visible above text)
 *   - Section 2 (behind card): y = 0.35 down to -0.70 (passes behind login controls)
 *   - Section 3 (below card): y = -0.70 down to -2.55 (re-emerges below login pill)
 * - Leaves: 2 upper leaves above the card, 2 lower leaves below the card.
 */

import type { FlowerType } from '../../config/recipients.ts';
import { FLOWERS } from '../../config/flowers.ts';

export const PARTICLE_COUNT = 9600;
export const STEM_COUNT = 1800;
export const LEAF_COUNT = 1800;
export const BLOOM_COUNT = 5900;
export const POLLEN_COUNT = 100;

export interface ParticleSet {
  positions: Float32Array; // [x, y, z] * N
  colors: Float32Array;    // [r, g, b] * N
  sizes: Float32Array;     // [size] * N
  normals: Float32Array;   // [nx, ny, nz] * N
  origins: Float32Array;   // [x, y, z] * N for entrance dispersal
  partTypes: Float32Array; // 0=stem, 1=leaf, 2=petal, 3=center, 4=pollen
}

// Pseudo-random deterministic hash for organic jitter
function hash(i: number, seed: number = 0): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

// Color hex to normalized RGB array
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return [r, g, b];
}

// Color lerp
function lerpRgb(
  c1: [number, number, number],
  c2: [number, number, number],
  t: number
): [number, number, number] {
  return [
    c1[0] + (c2[0] - c1[0]) * t,
    c1[1] + (c2[1] - c1[1]) * t,
    c1[2] + (c2[2] - c1[2]) * t,
  ];
}

/**
 * Computes stem centerline at height y
 */
export function getStemCenter(y: number): { x: number; z: number } {
  // Let the stem curve naturally below, but gently align straight to (0, 0) as it meets the bloom receptacle (y >= 0.70)
  const straightFactor = y > 0.70 ? Math.max(0, 1 - (y - 0.70) / 0.45) : 1.0;
  const x = Math.sin((y + 0.6) * 1.15) * 0.055 * straightFactor;
  const z = Math.cos((y + 0.6) * 1.10) * 0.025 * straightFactor;
  return { x, z };
}

/**
 * Generates the complete particle set for a given flower type and theme.
 */
export function generateFlowerParticleSet(type: FlowerType, isDark: boolean): ParticleSet {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);
  const normals = new Float32Array(PARTICLE_COUNT * 3);
  const origins = new Float32Array(PARTICLE_COUNT * 3);
  const partTypes = new Float32Array(PARTICLE_COUNT);

  const def = FLOWERS[type] || FLOWERS.rose;
  const palette = isDark ? def.palette.dark : def.palette.light;

  const primaryCol = hexToRgb(palette.primary);
  const secondaryCol = hexToRgb(palette.secondary);
  const accentCol = hexToRgb(palette.accent);
  const stemCol = hexToRgb(palette.stem);
  const leafCol = hexToRgb(palette.leaf);

  // In light theme, enrich particle contrast so grains remain sharp against pale background
  const contrastFactor = isDark ? 1.0 : 0.82;

  let pIdx = 0; // Particle index (0 to 9599)

  function setParticle(
    idx: number,
    x: number,
    y: number,
    z: number,
    col: [number, number, number],
    size: number,
    nx: number,
    ny: number,
    nz: number,
    partType: number
  ) {
    const i3 = idx * 3;
    positions[i3] = x;
    positions[i3 + 1] = y;
    positions[i3 + 2] = z;

    colors[i3] = col[0] * contrastFactor;
    colors[i3 + 1] = col[1] * contrastFactor;
    colors[i3 + 2] = col[2] * contrastFactor;

    sizes[idx] = size;

    // Normalize normal
    const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    normals[i3] = nx / len;
    normals[i3 + 1] = ny / len;
    normals[i3 + 2] = nz / len;

    // Dispersal origin for entrance animation
    origins[i3] = x + (hash(idx, 1) - 0.5) * 0.7;
    origins[i3 + 1] = y - 0.5 - hash(idx, 2) * 0.5;
    origins[i3 + 2] = z + (hash(idx, 3) - 0.5) * 0.3;

    partTypes[idx] = partType;
  }

  // =========================================================================
  // 1. STEM PARTICLES: Indices 0 to 1799 (1,800 particles)
  // Slender, dense cylinder from y = +1.15 (bloom receptacle) down to y = -2.55
  // =========================================================================
  const stemTopY = 1.15;
  const stemBottomY = -2.55;
  const stemLength = stemTopY - stemBottomY;

  for (let i = 0; i < STEM_COUNT; i++) {
    const u = i / STEM_COUNT; // 0 (bottom) to 1 (top)
    const y = stemBottomY + u * stemLength;

    const center = getStemCenter(y);
    const theta = i * 2.39996 + hash(i, 4) * 0.3; // Golden angle spiral

    // Flaring botanical calyx receptacle as it meets the base of the flower bloom
    const calyxFlare = u > 0.90 ? Math.pow((u - 0.90) / 0.10, 1.8) * 0.045 : 0.0;
    const radius = 0.030 + 0.006 * (1 - u * 0.4) + calyxFlare + (hash(i, 5) - 0.5) * 0.005;

    const nx = Math.cos(theta);
    const nz = Math.sin(theta);
    const x = center.x + nx * radius;
    const z = center.z + nz * radius;

    // Shading variation along circumference
    const lightAlign = nx * 0.6 + nz * 0.3;
    const colMix = Math.max(0, Math.min(1, lightAlign * 0.5 + 0.5));
    const shadowStem = lerpRgb(stemCol, [0.04, 0.12, 0.06], 0.45);
    const highlightStem = lerpRgb(stemCol, [0.45, 0.88, 0.52], 0.28);
    const pCol = lerpRgb(shadowStem, highlightStem, colMix);

    const size = 2.4 + hash(i, 6) * 0.9;

    setParticle(pIdx++, x, y, z, pCol, size, nx, 0, nz, 0.0);
  }

  // =========================================================================
  // 2. LEAF PARTICLES: Indices 1800 to 3599 (1,800 particles)
  // 4 Leaves: 2 Upper (above login content), 2 Lower (below login content)
  // =========================================================================
  const leafConfigs = [
    // Leaf 1: Upper Left (y = 0.62 to 0.78, x = 0 to -0.58) - Above card
    { count: 500, attachY: 0.62, dirX: -1, length: 0.58, width: 0.22, angleY: 0.22, curlZ: 0.10 },
    // Leaf 2: Upper Right (y = 0.40 to 0.50, x = 0 to +0.52) - Above card
    { count: 450, attachY: 0.40, dirX: 1, length: 0.52, width: 0.20, angleY: 0.18, curlZ: -0.06 },
    // Leaf 3: Lower Right (y = -0.92 to -1.15, x = 0 to +0.65) - Below card
    { count: 500, attachY: -0.92, dirX: 1, length: 0.65, width: 0.24, angleY: -0.22, curlZ: 0.08 },
    // Leaf 4: Lower Left (y = -1.52 to -1.70, x = 0 to -0.50) - Below card
    { count: 350, attachY: -1.52, dirX: -1, length: 0.50, width: 0.18, angleY: -0.16, curlZ: -0.05 },
  ];

  leafConfigs.forEach((cfg, lIdx) => {
    const center = getStemCenter(cfg.attachY);

    for (let i = 0; i < cfg.count; i++) {
      const u = Math.pow(hash(i, lIdx * 10 + 1), 0.85); // 0 (base) to 1 (tip)
      const v = (hash(i, lIdx * 10 + 2) * 2 - 1); // -1 (left) to +1 (right)

      // Leaf width profile (lanceolate)
      const wEnv = Math.sin(Math.PI * Math.pow(u, 0.6)) * Math.pow(1 - u, 0.4);
      const halfW = (cfg.width * wEnv) / 2;

      // Leaf coordinates along arch
      const lx = u * cfg.length * cfg.dirX;
      const ly = cfg.attachY + Math.sin(u * Math.PI * 0.8) * cfg.angleY - u * 0.06;
      const lz = center.z + Math.sin(Math.PI * u) * cfg.curlZ;

      const normalAngle = cfg.dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
      const sideX = Math.cos(normalAngle) * v * halfW;
      const sideY = -Math.sin(normalAngle) * v * halfW * 0.25;
      const cuppingZ = -(1 - v * v) * 0.03 * Math.sin(Math.PI * u);

      const x = center.x + lx + sideX;
      const y = ly + sideY;
      const z = lz + cuppingZ;

      // Color variation: midrib vein is lighter, blade edges are richer green
      const isVein = Math.abs(v) < 0.18;
      const veinCol = lerpRgb(leafCol, [0.55, 0.95, 0.6], 0.35);
      const edgeCol = lerpRgb(leafCol, [0.08, 0.20, 0.1], 0.35);
      const pCol = isVein ? veinCol : lerpRgb(leafCol, edgeCol, Math.abs(v));

      const size = isVein ? 2.8 : 2.1 + hash(i, 8) * 0.7;

      setParticle(pIdx++, x, y, z, pCol, size, 0, 0.4, 0.9, 1.0);
    }
  });

  // =========================================================================
  // 3. BLOOM PARTICLES: Indices 3600 to 9499 (5,900 particles)
  // Centered at (0, 1.35, 0), Radius R ≈ 0.50 - 0.56
  // =========================================================================
  const bloomCenter = { x: 0, y: 1.35, z: 0 };

  switch (type) {
    // -----------------------------------------------------------------------
    // ROSE: Concentric spiraling curling petals in 7 tiers (Fibonacci phyllotaxis)
    // -----------------------------------------------------------------------
    case 'rose': {
      const petalTiers = [
        { count: 4, radius: 0.06, length: 0.12, width: 0.10, cup: 0.40, lean: 0.10, zOff: 0.08 },
        { count: 5, radius: 0.12, length: 0.18, width: 0.15, cup: 0.36, lean: 0.18, zOff: 0.05 },
        { count: 6, radius: 0.18, length: 0.24, width: 0.20, cup: 0.32, lean: 0.26, zOff: 0.02 },
        { count: 7, radius: 0.26, length: 0.30, width: 0.26, cup: 0.26, lean: 0.36, zOff: -0.02 },
        { count: 8, radius: 0.34, length: 0.36, width: 0.32, cup: 0.20, lean: 0.45, zOff: -0.06 },
        { count: 9, radius: 0.42, length: 0.42, width: 0.36, cup: 0.16, lean: 0.54, zOff: -0.10 },
        { count: 9, radius: 0.48, length: 0.46, width: 0.40, cup: 0.12, lean: 0.62, zOff: -0.14 },
      ];

      const pointsPerTier = Math.floor(BLOOM_COUNT / petalTiers.length);

      petalTiers.forEach((tier, tIdx) => {
        const tProgress = tIdx / petalTiers.length;
        const tierPoints = (tIdx === petalTiers.length - 1) ? (BLOOM_COUNT - pIdx + 3600) : pointsPerTier;

        for (let i = 0; i < tierPoints; i++) {
          const petalIdx = Math.floor((i / tierPoints) * tier.count);
          const petalAngle = (petalIdx / tier.count) * Math.PI * 2 + tIdx * 0.42;

          const u = Math.pow(hash(i, tIdx * 20 + 1), 0.7); // 0 (base) to 1 (tip)
          const v = (hash(i, tIdx * 20 + 2) * 2 - 1);

          const wEnv = Math.sin(Math.PI * Math.pow(u, 0.75)) * Math.pow(1 - u * 0.2, 0.5);
          const halfW = (tier.width * wEnv) / 2;

          // Petal local space
          const px = v * halfW;
          const py = u * tier.length;
          const pz = -tier.cup * (1 - v * v) * Math.sin(Math.PI * u) + Math.pow(u, 2) * 0.06;

          // Rotate by petal angle and tilt outward
          const cosA = Math.cos(petalAngle);
          const sinA = Math.sin(petalAngle);
          const lean = tier.lean;

          const radX = cosA * tier.radius;
          const radY = sinA * tier.radius;

          const x = bloomCenter.x + radX + (px * -sinA + py * cosA * Math.cos(lean));
          const y = bloomCenter.y + radY + (px * cosA + py * sinA * Math.cos(lean));
          const z = bloomCenter.z + tier.zOff + pz + py * Math.sin(lean);

          // Color: deep velvety crimson core to bright ruby/rose edge
          const rimHighlight = Math.abs(v) > 0.7 ? 0.35 : 0.0;
          const colMix = tProgress * 0.7 + rimHighlight;
          const col = lerpRgb(secondaryCol, primaryCol, colMix);
          const finalCol = lerpRgb(col, accentCol, rimHighlight);

          const size = 2.4 + hash(i, 9) * 1.0;

          setParticle(pIdx++, x, y, z, finalCol, size, cosA, sinA, 0.8, 2.0);
        }
      });
      break;
    }

    // -----------------------------------------------------------------------
    // LILY: 6 Grand flared star petals, 6 arching filaments, golden anthers
    // -----------------------------------------------------------------------
    case 'lily': {
      const tepalPoints = 4800; // 800 per tepal
      const stamenPoints = BLOOM_COUNT - tepalPoints; // 1,100 points for stamens & pistil

      // 6 Star Tepals (2 alternating tiers of 3)
      for (let t = 0; t < 6; t++) {
        const tier = t % 2;
        const angle = (t * Math.PI * 2) / 6 + (tier === 1 ? Math.PI / 6 : 0);
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);

        const length = 0.52 + tier * 0.04;
        const width = 0.20 - tier * 0.02;
        const pts = Math.floor(tepalPoints / 6);

        for (let i = 0; i < pts; i++) {
          const u = Math.pow(hash(i, t * 10 + 1), 0.85);
          const v = (hash(i, t * 10 + 2) * 2 - 1);

          const wEnv = Math.sin(Math.PI * Math.pow(u, 0.65)) * (1 - u * 0.35);
          const halfW = (width * wEnv) / 2;

          // Petal recurve profile
          const rad = 0.08 + u * length;
          const recurveZ = Math.sin(u * Math.PI * 0.9) * 0.18 - Math.pow(u, 2.2) * 0.24;
          const cupping = -(1 - v * v) * 0.02 * Math.sin(Math.PI * u);

          const sideX = -sinA * v * halfW;
          const sideY = cosA * v * halfW;

          const x = bloomCenter.x + cosA * rad + sideX;
          const y = bloomCenter.y + sinA * rad + sideY;
          const z = bloomCenter.z + recurveZ + cupping - tier * 0.04;

          const throatCol: [number, number, number] = isDark ? [0.4, 0.75, 0.5] : [0.3, 0.6, 0.4];
          const bodyCol = lerpRgb(throatCol, primaryCol, Math.min(1, u * 1.8));
          const pCol = lerpRgb(bodyCol, secondaryCol, Math.abs(v) * 0.4);

          const size = 2.4 + hash(i, 11) * 0.9;

          setParticle(pIdx++, x, y, z, pCol, size, cosA, sinA, 0.7, 2.0);
        }
      }

      // 6 Stamen Filaments + Golden Anthers
      const ptsPerStamen = Math.floor(stamenPoints / 6);
      for (let s = 0; s < 6; s++) {
        const sAngle = (s * Math.PI * 2) / 6 + Math.PI / 12;
        const cosS = Math.cos(sAngle);
        const sinS = Math.sin(sAngle);

        for (let i = 0; i < ptsPerStamen; i++) {
          const u = i / ptsPerStamen;
          let x: number, y: number, z: number;
          let pCol: [number, number, number];
          let size: number;

          if (u < 0.75) {
            // Arching filament
            const fU = u / 0.75;
            const r = fU * 0.25;
            const archZ = Math.sin(fU * Math.PI * 0.8) * 0.20 + fU * 0.10;
            x = bloomCenter.x + cosS * r;
            y = bloomCenter.y + sinS * r;
            z = bloomCenter.z + archZ;
            pCol = isDark ? [0.6, 0.9, 0.65] : [0.25, 0.55, 0.3];
            size = 2.1;
          } else {
            // Pollen anther tip
            const aRad = 0.25 + (hash(i, 13) - 0.5) * 0.04;
            const aZ = 0.28 + (hash(i, 14) - 0.5) * 0.04;
            x = bloomCenter.x + cosS * aRad + (hash(i, 15) - 0.5) * 0.03;
            y = bloomCenter.y + sinS * aRad + (hash(i, 16) - 0.5) * 0.03;
            z = bloomCenter.z + aZ;
            pCol = isDark ? [0.98, 0.75, 0.1] : [0.75, 0.45, 0.05];
            size = 3.0;
          }

          setParticle(pIdx++, x, y, z, pCol, size, cosS, sinS, 0.9, 3.0);
        }
      }
      break;
    }

    // -----------------------------------------------------------------------
    // SUNFLOWER: Densely stippled Fibonacci core disk + 32 radiant ray petals
    // -----------------------------------------------------------------------
    case 'sunflower': {
      const coreCount = 2500;
      const rayCount = BLOOM_COUNT - coreCount; // 3,400 points for rays
      const goldenAngle = 137.508 * (Math.PI / 180);

      // 1. Vogel's Golden Spiral Seed Disk (Radius 0.24)
      for (let i = 0; i < coreCount; i++) {
        const rFrac = Math.sqrt(i / coreCount);
        const r = rFrac * 0.24;
        const theta = i * goldenAngle;

        const x = bloomCenter.x + Math.cos(theta) * r;
        const y = bloomCenter.y + Math.sin(theta) * r;
        const z = bloomCenter.z - Math.pow(rFrac, 2) * 0.04 + 0.03;

        const pCol = lerpRgb(accentCol, secondaryCol, rFrac);
        const size = 2.2 + hash(i, 17) * 0.7;

        setParticle(pIdx++, x, y, z, pCol, size, 0, 0, 1.0, 3.0);
      }

      // 2. Radiating Golden Ray Petals (32 petals in 2 tiers)
      const numPetals = 32;
      const ptsPerPetal = Math.floor(rayCount / numPetals);

      for (let p = 0; p < numPetals; p++) {
        const tier = p % 2;
        const pAngle = (p / numPetals) * Math.PI * 2 + tier * 0.05;
        const cosP = Math.cos(pAngle);
        const sinP = Math.sin(pAngle);

        const length = 0.30 + tier * 0.03;
        const width = 0.10;
        const pts = (p === numPetals - 1) ? (BLOOM_COUNT - (pIdx - 3600)) : ptsPerPetal;

        for (let i = 0; i < pts; i++) {
          const u = Math.pow(hash(i, p * 10 + 1), 0.8);
          const v = (hash(i, p * 10 + 2) * 2 - 1);

          const wEnv = Math.sin(Math.PI * Math.pow(u, 0.6)) * (1 - u * 0.45);
          const halfW = (width * wEnv) / 2;

          const r = 0.22 + u * length;
          const sideX = -sinP * v * halfW;
          const sideY = cosP * v * halfW;
          const pz = -tier * 0.03 + Math.sin(u * Math.PI) * 0.02;

          const x = bloomCenter.x + cosP * r + sideX;
          const y = bloomCenter.y + sinP * r + sideY;
          const z = bloomCenter.z + pz;

          const pCol = lerpRgb(primaryCol, secondaryCol, tier * 0.3);
          const size = 2.4 + hash(i, 18) * 0.8;

          setParticle(pIdx++, x, y, z, pCol, size, cosP, sinP, 0.6, 2.0);
        }
      }
      break;
    }

    // -----------------------------------------------------------------------
    // TULIP: Sculptural upright 3D cup in 3/4 front elevation (6 silky petals)
    // -----------------------------------------------------------------------
    case 'tulip': {
      const innerCount = Math.floor(BLOOM_COUNT * 0.48);
      const outerCount = BLOOM_COUNT - innerCount;

      // 3 Inner Petals
      const ptsPerInner = Math.floor(innerCount / 3);
      for (let p = 0; p < 3; p++) {
        const pAngle = (p * Math.PI * 2) / 3;
        for (let i = 0; i < ptsPerInner; i++) {
          const u = Math.pow(hash(i, p * 20 + 1), 0.85); // 0 (base) to 1 (rim)
          const v = (hash(i, p * 20 + 2) * 2 - 1);

          const wEnv = Math.sin(Math.PI * Math.pow(u, 0.6)) * Math.pow(1 - u * 0.15, 0.5);
          const halfW = (0.26 * wEnv) / 2;

          const cupRadius = 0.05 + Math.sin(u * Math.PI * 0.75) * 0.22;
          const cupAngle = pAngle + v * halfW * 2.4;
          const cupZ = Math.cos(cupAngle) * cupRadius;
          const cupX = Math.sin(cupAngle) * cupRadius;
          const cupY = -0.25 + u * 0.50;

          const x = bloomCenter.x + cupX;
          const y = bloomCenter.y + cupY;
          const z = bloomCenter.z + cupZ;

          const pCol = lerpRgb(secondaryCol, primaryCol, u * 0.8);
          const size = 2.4 + hash(i, 19) * 0.9;

          setParticle(pIdx++, x, y, z, pCol, size, cupX, 0.3, cupZ, 2.0);
        }
      }

      // 3 Outer Petals
      const ptsPerOuter = Math.floor(outerCount / 3);
      for (let p = 0; p < 3; p++) {
        const pAngle = (p * Math.PI * 2) / 3 + Math.PI / 3;
        for (let i = 0; i < ptsPerOuter; i++) {
          const u = Math.pow(hash(i, p * 20 + 5), 0.85);
          const v = (hash(i, p * 20 + 6) * 2 - 1);

          const wEnv = Math.sin(Math.PI * Math.pow(u, 0.55)) * Math.pow(1 - u * 0.1, 0.5);
          const halfW = (0.29 * wEnv) / 2;

          const cupRadius = 0.06 + Math.sin(u * Math.PI * 0.7) * 0.25;
          const cupAngle = pAngle + v * halfW * 2.4;
          const cupZ = Math.cos(cupAngle) * cupRadius;
          const cupX = Math.sin(cupAngle) * cupRadius;
          const cupY = -0.27 + u * 0.54;

          const x = bloomCenter.x + cupX;
          const y = bloomCenter.y + cupY;
          const z = bloomCenter.z + cupZ;

          const pCol = lerpRgb(primaryCol, accentCol, u * 0.7);
          const size = 2.4 + hash(i, 20) * 0.9;

          setParticle(pIdx++, x, y, z, pCol, size, cupX, 0.4, cupZ, 2.0);
        }
      }
      break;
    }

    // -----------------------------------------------------------------------
    // ORCHID: Bilateral symmetry (dorsal sepal, 2 lateral wings, sculpted labellum)
    // -----------------------------------------------------------------------
    case 'orchid': {
      const dorsalCount = 900;
      const lateralSepalCount = 1200;
      const wingCount = 2000;
      const labellumCount = BLOOM_COUNT - (dorsalCount + lateralSepalCount + wingCount);

      // 1. Dorsal Sepal (Top)
      for (let i = 0; i < dorsalCount; i++) {
        const u = Math.pow(hash(i, 30), 0.85);
        const v = (hash(i, 31) * 2 - 1);
        const halfW = (0.18 * Math.sin(Math.PI * Math.pow(u, 0.65))) / 2;
        const x = bloomCenter.x + v * halfW;
        const y = bloomCenter.y + 0.06 + u * 0.44;
        const z = bloomCenter.z - 0.03 + Math.sin(Math.PI * u) * 0.06;
        const pCol = lerpRgb(secondaryCol, primaryCol, u * 0.6);
        setParticle(pIdx++, x, y, z, pCol, 2.3, 0, 0.5, 0.8, 2.0);
      }

      // 2. Lateral Sepals (Lower Left & Right)
      [-1, 1].forEach((dir, sIdx) => {
        const count = Math.floor(lateralSepalCount / 2);
        for (let i = 0; i < count; i++) {
          const u = Math.pow(hash(i, sIdx * 10 + 32), 0.85);
          const v = (hash(i, sIdx * 10 + 33) * 2 - 1);
          const halfW = (0.16 * Math.sin(Math.PI * Math.pow(u, 0.65))) / 2;
          const angle = (Math.PI / 1.4) * dir;
          const x = bloomCenter.x + dir * 0.06 + Math.sin(angle) * u * 0.42 + v * halfW * Math.cos(angle);
          const y = bloomCenter.y - 0.03 - Math.cos(angle) * u * 0.42 * 0.65;
          const z = bloomCenter.z - 0.05 + Math.sin(Math.PI * u) * 0.05;
          const pCol = lerpRgb(secondaryCol, primaryCol, u * 0.5);
          setParticle(pIdx++, x, y, z, pCol, 2.3, dir * 0.5, -0.5, 0.7, 2.0);
        }
      });

      // 3. Wide Spreading Moth Wings (Left & Right Lateral Petals)
      [-1, 1].forEach((dir, wIdx) => {
        const count = Math.floor(wingCount / 2);
        for (let i = 0; i < count; i++) {
          const u = Math.pow(hash(i, wIdx * 10 + 34), 0.8);
          const v = (hash(i, wIdx * 10 + 35) * 2 - 1);
          const halfW = (0.28 * Math.sin(Math.PI * Math.pow(u, 0.5))) / 2;
          const ruffle = Math.sin(v * Math.PI * 4.0) * 0.02 * u;

          const x = bloomCenter.x + dir * (0.06 + u * 0.48) + Math.cos(v * 2.0) * 0.02;
          const y = bloomCenter.y + 0.04 + v * halfW + Math.sin(u * Math.PI * 0.8) * 0.08;
          const z = bloomCenter.z + 0.02 + ruffle;

          const pCol = lerpRgb(primaryCol, accentCol, u * 0.6 + Math.abs(v) * 0.2);
          setParticle(pIdx++, x, y, z, pCol, 2.5, dir * 0.3, 0.2, 0.9, 2.0);
        }
      });

      // 4. Ornate 3-Lobed Labellum Lip + Golden Crest
      for (let i = 0; i < labellumCount; i++) {
        const u = Math.pow(hash(i, 36), 0.85);
        const v = (hash(i, 37) * 2 - 1);
        const isCrest = u < 0.25 && Math.abs(v) < 0.35;

        const lobeW = (0.24 * Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 + 0.3 * Math.cos(v * Math.PI * 3))) / 2;
        const x = bloomCenter.x + v * lobeW;
        const y = bloomCenter.y - 0.01 - u * 0.28;
        const z = bloomCenter.z + 0.10 - Math.sin(Math.PI * u) * 0.08;

        let pCol: [number, number, number];
        let size = 2.4;

        if (isCrest) {
          pCol = [0.98, 0.80, 0.15];
          size = 3.0;
        } else {
          const lipCol: [number, number, number] = [0.85, 0.10, 0.35];
          pCol = lerpRgb(lipCol, accentCol, u);
        }

        setParticle(pIdx++, x, y, z, pCol, size, 0, -0.6, 0.8, 3.0);
      }
      break;
    }

    // -----------------------------------------------------------------------
    // PEONY: Dense, rounded, ruffled rosette bloom in 6 dense tiers
    // -----------------------------------------------------------------------
    case 'peony': {
      const tiers = [
        { count: 5, radius: 0.05, length: 0.12, width: 0.12, ruffle: 0.03, zOff: 0.06 },
        { count: 7, radius: 0.12, length: 0.18, width: 0.16, ruffle: 0.04, zOff: 0.03 },
        { count: 9, radius: 0.20, length: 0.24, width: 0.22, ruffle: 0.06, zOff: 0.00 },
        { count: 11, radius: 0.30, length: 0.32, width: 0.28, ruffle: 0.07, zOff: -0.04 },
        { count: 13, radius: 0.40, length: 0.40, width: 0.34, ruffle: 0.09, zOff: -0.08 },
        { count: 15, radius: 0.48, length: 0.46, width: 0.38, ruffle: 0.10, zOff: -0.12 },
      ];

      const pointsPerTier = Math.floor(BLOOM_COUNT / tiers.length);

      tiers.forEach((tier, tIdx) => {
        const tProgress = tIdx / tiers.length;
        const tierPoints = (tIdx === tiers.length - 1) ? (BLOOM_COUNT - pIdx + 3600) : pointsPerTier;

        for (let i = 0; i < tierPoints; i++) {
          const petalIdx = Math.floor((i / tierPoints) * tier.count);
          const petalAngle = (petalIdx / tier.count) * Math.PI * 2 + tIdx * 0.48;

          const u = Math.pow(hash(i, tIdx * 15 + 1), 0.75);
          const v = (hash(i, tIdx * 15 + 2) * 2 - 1);

          const wEnv = Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - u * 0.2);
          const halfW = (tier.width * wEnv) / 2;

          const ruffle = Math.sin(v * Math.PI * 4.5 + u * 3.0) * tier.ruffle * u;

          const px = v * halfW;
          const py = u * tier.length;
          const pz = -0.16 * (1 - v * v) * Math.sin(Math.PI * u) + ruffle;

          const cosA = Math.cos(petalAngle);
          const sinA = Math.sin(petalAngle);

          const x = bloomCenter.x + cosA * tier.radius + (px * -sinA + py * cosA * 0.75);
          const y = bloomCenter.y + sinA * tier.radius + (px * cosA + py * sinA * 0.75);
          const z = bloomCenter.z + tier.zOff + pz;

          const edgeHighlight = Math.abs(v) > 0.65 ? 0.35 : 0.0;
          const col = lerpRgb(secondaryCol, primaryCol, tProgress * 0.8 + edgeHighlight);
          const finalCol = lerpRgb(col, accentCol, edgeHighlight);

          const size = 2.4 + hash(i, 22) * 1.0;

          setParticle(pIdx++, x, y, z, finalCol, size, cosA, sinA, 0.75, 2.0);
        }
      });
      break;
    }
  }

  // =========================================================================
  // 4. AMBIENT DRIFTING SPORES: Indices 9500 to 9599 (100 particles)
  // Fine circular grains drifting in 3D depth around the flower
  // =========================================================================
  while (pIdx < PARTICLE_COUNT) {
    const angle = pIdx * 2.39996;
    const rad = 0.3 + hash(pIdx, 40) * 1.2;
    const x = bloomCenter.x + Math.cos(angle) * rad;
    const y = bloomCenter.y + (hash(pIdx, 41) - 0.5) * 2.4;
    const z = (hash(pIdx, 42) - 0.5) * 1.2;

    const pCol: [number, number, number] = isDark ? [0.98, 0.92, 0.6] : [0.45, 0.70, 0.45];
    const size = 1.8 + hash(pIdx, 43) * 0.8;

    setParticle(pIdx++, x, y, z, pCol, size, 0, 0, 1, 4.0);
  }

  return { positions, colors, sizes, normals, origins, partTypes };
}
