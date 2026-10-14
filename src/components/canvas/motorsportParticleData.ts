import type { CarType } from '../../config/motorsport.ts';
import { CARS } from '../../config/motorsport.ts';
import type { ParticleSet } from './botanicalParticleData.ts';

export const MOTOR_PARTICLE_COUNT = 9600;

function hash(i: number, seed: number): number {
  const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;
  return [r, g, b];
}

export function generateCarParticleSet(type: CarType, isDark: boolean): ParticleSet {
  const positions = new Float32Array(MOTOR_PARTICLE_COUNT * 3);
  const colors = new Float32Array(MOTOR_PARTICLE_COUNT * 3);
  const sizes = new Float32Array(MOTOR_PARTICLE_COUNT);
  const normals = new Float32Array(MOTOR_PARTICLE_COUNT * 3);
  const origins = new Float32Array(MOTOR_PARTICLE_COUNT * 3);
  const partTypes = new Float32Array(MOTOR_PARTICLE_COUNT);

  const def = CARS[type] || CARS.open_wheel;
  const palette = isDark ? def.palette.dark : def.palette.light;

  const bodyCol = hexToRgb(palette.body);
  const accentCol = hexToRgb(palette.accent);
  const trimCol = hexToRgb(palette.trim);
  const wheelCol = hexToRgb(palette.wheel);
  const glassCol = hexToRgb(palette.glass);
  const lightCol = hexToRgb(palette.light);

  const contrastFactor = isDark ? 1.0 : 0.85;
  let pIdx = 0;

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

    const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    normals[i3] = nx / len;
    normals[i3 + 1] = ny / len;
    normals[i3 + 2] = nz / len;

    origins[i3] = x + (hash(idx, 1) - 0.5) * 0.8;
    origins[i3 + 1] = y - 0.6 - hash(idx, 2) * 0.5;
    origins[i3 + 2] = z + (hash(idx, 3) - 0.5) * 0.4;

    partTypes[idx] = partType;
  }

  // Centered comfortably above the login interface at (0, 1.35, 0)
  const center = { x: 0.0, y: 1.35, z: 0.0 };

  // 3/4 Dynamic Presentation Rotation Angles
  const yaw = 0.42; // ~24 degrees rotation to showcase side profile and front fascia
  const pitch = 0.16; // ~9 degrees tilt downward toward camera to reveal hood/cockpit
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  function transform3D(lx: number, ly: number, lz: number): { x: number; y: number; z: number } {
    // 1. Yaw rotation around local Y
    const x1 = lx * cosY - lz * sinY;
    const z1 = lx * sinY + lz * cosY;
    // 2. Pitch rotation around local X
    const y2 = ly * cosP - z1 * sinP;
    const z2 = ly * sinP + z1 * cosP;

    return {
      x: center.x + x1,
      y: center.y + y2,
      z: center.z + z2,
    };
  }

  // -------------------------------------------------------------------------
  // Helper to generate a 3D wheel with rim and rubber tire
  // -------------------------------------------------------------------------
  function generateWheel(
    count: number,
    wx: number,
    wy: number,
    wz: number,
    wRadius: number,
    wWidth: number
  ) {
    for (let i = 0; i < count; i++) {
      const u = i / count;
      const angle = u * Math.PI * 2;
      const radFrac = Math.sqrt(hash(i, 40));
      const r = radFrac * wRadius;
      const isRim = r < wRadius * 0.68;
      const thickness = (hash(i, 41) - 0.5) * wWidth;

      // Wheel local coordinates (rolling in Z-Y plane, width in X)
      const lx = wx + thickness;
      const ly = wy + Math.sin(angle) * r;
      const lz = wz + Math.cos(angle) * r;

      const pt = transform3D(lx, ly, lz);
      const col = isRim
        ? (hash(i, 42) > 0.4 ? wheelCol : accentCol)
        : (isDark ? [0.12, 0.12, 0.14] : [0.22, 0.22, 0.26]) as [number, number, number];

      const sz = isRim ? 2.6 : 2.2;
      setParticle(pIdx++, pt.x, pt.y, pt.z, col, sz, 1, 0, 0, 1.0);
    }
  }

  // Distribute 9,600 particles:
  // Wheels: 4 * 600 = 2,400
  // Chassis/Body/Aero: 7,100
  // Heat haze/spores: 100
  const WHEEL_PTS = 600;
  const BODY_PTS = 7100;
  const AMBIENT_PTS = 100;

  switch (type) {
    // =======================================================================
    // 1. OPEN-WHEEL RACER (Formula 1 Inspiration)
    // =======================================================================
    case 'open_wheel': {
      // 4 Exposed wide racing slicks
      const rRad = 0.16;
      const fRad = 0.14;
      const trackW = 0.36;
      generateWheel(WHEEL_PTS, -trackW, -0.12, 0.50, fRad, 0.08); // Front Left
      generateWheel(WHEEL_PTS, trackW, -0.12, 0.50, fRad, 0.08);  // Front Right
      generateWheel(WHEEL_PTS, -trackW - 0.02, -0.10, -0.46, rRad, 0.12); // Rear Left
      generateWheel(WHEEL_PTS, trackW + 0.02, -0.10, -0.46, rRad, 0.12);  // Rear Right

      // Body: Nosecone, front wing, halo cockpit, sidepods, engine cover, rear wing
      for (let i = 0; i < BODY_PTS; i++) {
        const u = i / BODY_PTS;
        let lx = 0, ly = 0, lz = 0;
        let pCol = bodyCol;
        let sz = 2.4;

        if (u < 0.22) {
          // Front Wing (Wide multi-element cascade)
          const fU = u / 0.22;
          const wingSpan = (fU - 0.5) * 0.96;
          const flapDepth = hash(i, 50) * 0.15;
          lx = wingSpan;
          ly = -0.15 + (hash(i, 51) * 0.06);
          lz = 0.72 + flapDepth;
          pCol = Math.abs(wingSpan) > 0.40 ? accentCol : trimCol;
        } else if (u < 0.48) {
          // Nosecone & Monocoque Chassis
          const nU = (u - 0.22) / 0.26; // 0 (front tip) to 1 (cockpit)
          const taper = Math.pow(nU, 0.75);
          const halfW = 0.02 + taper * 0.14;
          const v = (hash(i, 52) * 2 - 1);
          lx = v * halfW;
          ly = -0.12 + taper * 0.10 + (hash(i, 53) - 0.5) * 0.05;
          lz = 0.72 - nU * 0.65;
          pCol = (nU > 0.4 && Math.abs(v) < 0.3) ? accentCol : bodyCol;
        } else if (u < 0.62) {
          // Halo Cockpit & Driver Helmet / Steering
          const hU = (u - 0.48) / 0.14;
          const haloAngle = (hU - 0.5) * Math.PI;
          const hRad = 0.11;
          lx = Math.sin(haloAngle) * hRad;
          ly = 0.08 + Math.cos(haloAngle) * 0.05;
          lz = 0.05 + (hash(i, 54) - 0.5) * 0.18;
          pCol = glassCol;
          sz = 2.6;
        } else if (u < 0.82) {
          // Sculpted Sidepods & Radiator Air Inlets
          const sU = (u - 0.62) / 0.20;
          const side = hash(i, 55) > 0.5 ? 1 : -1;
          const podW = 0.12 + Math.sin(sU * Math.PI) * 0.12;
          lx = side * (0.12 + hash(i, 56) * podW);
          ly = -0.12 + sU * 0.12 + (hash(i, 57) - 0.5) * 0.06;
          lz = 0.10 - sU * 0.45;
          pCol = sU < 0.2 ? trimCol : bodyCol;
        } else {
          // Rear Wing Assembly & Endplates
          const rU = (u - 0.82) / 0.18;
          const rSpan = (rU - 0.5) * 0.66;
          lx = rSpan;
          ly = 0.12 + (hash(i, 58) * 0.14);
          lz = -0.52 - hash(i, 59) * 0.10;
          pCol = Math.abs(rSpan) > 0.28 ? accentCol : trimCol;
        }

        const pt = transform3D(lx, ly, lz);
        setParticle(pIdx++, pt.x, pt.y, pt.z, pCol, sz, 0, 1, 0, 2.0);
      }
      break;
    }

    // =======================================================================
    // 2. GT RACE CAR (Widebody, Splitter, Aggressive Aero)
    // =======================================================================
    case 'gt_race': {
      const rRad = 0.15;
      const fRad = 0.15;
      const trackW = 0.32;
      generateWheel(WHEEL_PTS, -trackW, -0.11, 0.44, fRad, 0.07);
      generateWheel(WHEEL_PTS, trackW, -0.11, 0.44, fRad, 0.07);
      generateWheel(WHEEL_PTS, -trackW, -0.11, -0.42, rRad, 0.08);
      generateWheel(WHEEL_PTS, trackW, -0.11, -0.42, rRad, 0.08);

      for (let i = 0; i < BODY_PTS; i++) {
        const u = i / BODY_PTS;
        let lx = 0, ly = 0, lz = 0;
        let pCol = bodyCol;
        let sz = 2.4;

        if (u < 0.14) {
          // Carbon Front Splitter & Dive Planes
          const sU = u / 0.14;
          lx = (sU - 0.5) * 0.72;
          ly = -0.16 + hash(i, 60) * 0.03;
          lz = 0.58 + hash(i, 61) * 0.10;
          pCol = trimCol;
        } else if (u < 0.36) {
          // Low Vented Hood & Endurance Headlights
          const hU = (u - 0.14) / 0.22;
          const v = (hash(i, 62) * 2 - 1);
          lx = v * (0.28 - hU * 0.04);
          ly = -0.08 + hU * 0.10 + (hash(i, 63) - 0.5) * 0.03;
          lz = 0.55 - hU * 0.40;
          if (hU < 0.25 && Math.abs(v) > 0.65) {
            pCol = lightCol; // Glowing endurance headlights
            sz = 3.0;
          } else if (Math.abs(v) < 0.2) {
            pCol = trimCol; // Hood vent
          }
        } else if (u < 0.60) {
          // Aerodynamic Cabin, Windscreen & Roof
          const cU = (u - 0.36) / 0.24;
          const v = (hash(i, 64) * 2 - 1);
          const roofH = Math.sin(cU * Math.PI) * 0.18;
          lx = v * (0.22 - roofH * 0.15);
          ly = 0.04 + roofH;
          lz = 0.15 - cU * 0.45;
          pCol = (cU < 0.3 || cU > 0.8 || Math.abs(v) > 0.75) ? glassCol : bodyCol;
        } else if (u < 0.80) {
          // Muscular Flared Fenders & Side Sills
          const fU = (u - 0.60) / 0.20;
          const side = hash(i, 65) > 0.5 ? 1 : -1;
          lx = side * (0.28 + hash(i, 66) * 0.06);
          ly = -0.12 + fU * 0.14;
          lz = 0.45 - fU * 0.85;
          pCol = accentCol;
        } else {
          // Swan-Neck High GT Rear Wing & Diffuser
          const wU = (u - 0.80) / 0.20;
          if (wU < 0.75) {
            const span = (wU / 0.75 - 0.5) * 0.70;
            lx = span;
            ly = 0.18 + hash(i, 67) * 0.04;
            lz = -0.48 - hash(i, 68) * 0.08;
            pCol = trimCol;
          } else {
            // Diffuser tunnels
            lx = (hash(i, 69) - 0.5) * 0.45;
            ly = -0.15 + hash(i, 70) * 0.05;
            lz = -0.52 - hash(i, 71) * 0.06;
            pCol = accentCol;
          }
        }

        const pt = transform3D(lx, ly, lz);
        setParticle(pIdx++, pt.x, pt.y, pt.z, pCol, sz, 0, 1, 0, 2.0);
      }
      break;
    }

    // =======================================================================
    // 3. SPORTS COUPE (Flowing Fastback Roofline, Clean Agility)
    // =======================================================================
    case 'sports_coupe': {
      const wRad = 0.14;
      const trackW = 0.28;
      generateWheel(WHEEL_PTS, -trackW, -0.11, 0.42, wRad, 0.06);
      generateWheel(WHEEL_PTS, trackW, -0.11, 0.42, wRad, 0.06);
      generateWheel(WHEEL_PTS, -trackW, -0.11, -0.40, wRad, 0.07);
      generateWheel(WHEEL_PTS, trackW, -0.11, -0.40, wRad, 0.07);

      for (let i = 0; i < BODY_PTS; i++) {
        const u = i / BODY_PTS;
        let lx = 0, ly = 0, lz = 0;
        let pCol = bodyCol;
        let sz = 2.4;

        if (u < 0.32) {
          // Sweeping Front Hood & Projector Headlamps
          const hU = u / 0.32;
          const v = (hash(i, 72) * 2 - 1);
          lx = v * (0.26 - hU * 0.03);
          ly = -0.10 + hU * 0.11;
          lz = 0.54 - hU * 0.38;
          if (hU < 0.22 && Math.abs(v) > 0.65) {
            pCol = lightCol;
            sz = 2.8;
          }
        } else if (u < 0.65) {
          // Smooth Fastback Teardrop Roofline
          const rU = (u - 0.32) / 0.33;
          const v = (hash(i, 73) * 2 - 1);
          const arch = Math.sin(rU * Math.PI * 0.85) * 0.19;
          lx = v * (0.23 - rU * 0.05);
          ly = 0.02 + arch;
          lz = 0.16 - rU * 0.52;
          pCol = (rU < 0.28 || rU > 0.85 || Math.abs(v) > 0.72) ? glassCol : bodyCol;
        } else if (u < 0.85) {
          // Muscular Rear Haunches & Side Curves
          const sU = (u - 0.65) / 0.20;
          const side = hash(i, 74) > 0.5 ? 1 : -1;
          lx = side * (0.24 + Math.sin(sU * Math.PI) * 0.05);
          ly = -0.10 + sU * 0.12;
          lz = 0.25 - sU * 0.60;
          pCol = accentCol;
        } else {
          // Ducktail Rear Lip & Dual Exhausts
          const eU = (u - 0.85) / 0.15;
          lx = (eU - 0.5) * 0.44;
          ly = -0.06 + hash(i, 75) * 0.06;
          lz = -0.42 - hash(i, 76) * 0.06;
          pCol = Math.abs(lx) > 0.12 && Math.abs(lx) < 0.18 ? trimCol : bodyCol;
        }

        const pt = transform3D(lx, ly, lz);
        setParticle(pIdx++, pt.x, pt.y, pt.z, pCol, sz, 0, 1, 0, 2.0);
      }
      break;
    }

    // =======================================================================
    // 4. HYPERCAR (Extreme Wedge, Flying Buttresses, Quad Exhaust Cluster)
    // =======================================================================
    case 'hypercar': {
      const wRad = 0.15;
      const trackW = 0.34;
      generateWheel(WHEEL_PTS, -trackW, -0.12, 0.44, wRad, 0.08);
      generateWheel(WHEEL_PTS, trackW, -0.12, 0.44, wRad, 0.08);
      generateWheel(WHEEL_PTS, -trackW - 0.02, -0.11, -0.44, wRad * 1.05, 0.10);
      generateWheel(WHEEL_PTS, trackW + 0.02, -0.11, -0.44, wRad * 1.05, 0.10);

      for (let i = 0; i < BODY_PTS; i++) {
        const u = i / BODY_PTS;
        let lx = 0, ly = 0, lz = 0;
        let pCol = bodyCol;
        let sz = 2.4;

        if (u < 0.25) {
          // Razor Sharp Wedge Nose & Active Aero Ducts
          const nU = u / 0.25;
          const v = (hash(i, 77) * 2 - 1);
          lx = v * (0.32 - nU * 0.06);
          ly = -0.14 + nU * 0.12;
          lz = 0.60 - nU * 0.35;
          if (nU < 0.2 && Math.abs(v) > 0.7) {
            pCol = lightCol;
            sz = 3.0;
          } else if (Math.abs(v) < 0.25) {
            pCol = trimCol;
          }
        } else if (u < 0.55) {
          // Teardrop Glass Canopy Cockpit
          const cU = (u - 0.25) / 0.30;
          const v = (hash(i, 78) * 2 - 1);
          const canopyH = Math.sin(cU * Math.PI) * 0.21;
          lx = v * (0.20 - canopyH * 0.12);
          ly = 0.00 + canopyH;
          lz = 0.25 - cU * 0.50;
          pCol = glassCol;
        } else if (u < 0.80) {
          // Flying Buttresses & Side Air Scoops
          const bU = (u - 0.55) / 0.25;
          const side = hash(i, 79) > 0.5 ? 1 : -1;
          lx = side * (0.26 + Math.sin(bU * Math.PI) * 0.10);
          ly = -0.10 + bU * 0.16;
          lz = 0.15 - bU * 0.55;
          pCol = accentCol;
        } else {
          // Extreme Active Diffuser & Quad Central Exhausts
          const dU = (u - 0.80) / 0.20;
          lx = (dU - 0.5) * 0.56;
          ly = -0.12 + hash(i, 80) * 0.12;
          lz = -0.48 - hash(i, 81) * 0.08;
          pCol = Math.abs(lx) < 0.06 ? lightCol : trimCol;
        }

        const pt = transform3D(lx, ly, lz);
        setParticle(pIdx++, pt.x, pt.y, pt.z, pCol, sz, 0, 1, 0, 2.0);
      }
      break;
    }

    // =======================================================================
    // 5. CLASSIC ROADSTER (Twin Rounded Headlamps, Retro Chrome Curve)
    // =======================================================================
    case 'classic_roadster': {
      const wRad = 0.13;
      const trackW = 0.27;
      generateWheel(WHEEL_PTS, -trackW, -0.11, 0.40, wRad, 0.05);
      generateWheel(WHEEL_PTS, trackW, -0.11, 0.40, wRad, 0.05);
      generateWheel(WHEEL_PTS, -trackW, -0.11, -0.38, wRad, 0.05);
      generateWheel(WHEEL_PTS, trackW, -0.11, -0.38, wRad, 0.05);

      for (let i = 0; i < BODY_PTS; i++) {
        const u = i / BODY_PTS;
        let lx = 0, ly = 0, lz = 0;
        let pCol = bodyCol;
        let sz = 2.4;

        if (u < 0.35) {
          // Long Curving Retro Bonnet & Twin Circular Headlamps
          const bU = u / 0.35;
          const v = (hash(i, 82) * 2 - 1);
          lx = v * 0.24 * (1 - Math.pow(bU - 0.5, 2) * 0.3);
          ly = -0.09 + Math.sin(bU * Math.PI * 0.9) * 0.08;
          lz = 0.52 - bU * 0.42;

          // Twin round headlamps
          if (bU < 0.18 && Math.abs(Math.abs(v) - 0.7) < 0.25) {
            pCol = lightCol;
            sz = 3.2;
          } else if (bU < 0.15 && Math.abs(v) < 0.25) {
            pCol = trimCol; // Chrome vertical grille
          }
        } else if (u < 0.55) {
          // Low Curved Chrome Windscreen Frame & Open Cockpit
          const wU = (u - 0.35) / 0.20;
          const v = (hash(i, 83) * 2 - 1);
          if (wU < 0.4) {
            // Windscreen arc
            lx = v * 0.22;
            ly = 0.02 + (1 - Math.abs(v)) * 0.12;
            lz = 0.10 - wU * 0.06;
            pCol = trimCol; // Chrome frame
          } else {
            // Open 2-seater cabin
            lx = v * 0.18;
            ly = -0.06 + hash(i, 84) * 0.08;
            lz = 0.04 - (wU - 0.4) * 0.30;
            pCol = isDark ? [0.15, 0.08, 0.05] : [0.35, 0.20, 0.12]; // Leather interior
          }
        } else if (u < 0.80) {
          // Rounded Vintage Wheel Arches
          const aU = (u - 0.55) / 0.25;
          const side = hash(i, 85) > 0.5 ? 1 : -1;
          lx = side * (0.24 + (1 - Math.abs(aU - 0.5) * 2) * 0.04);
          ly = -0.10 + aU * 0.11;
          lz = 0.30 - aU * 0.65;
          pCol = accentCol;
        } else {
          // Rounded Teardrop Rear Deck & Chrome Bumper
          const rU = (u - 0.80) / 0.20;
          const v = (hash(i, 86) * 2 - 1);
          lx = v * 0.20 * (1 - rU * 0.5);
          ly = -0.08 + Math.sin((1 - rU) * Math.PI * 0.8) * 0.06;
          lz = -0.36 - rU * 0.16;
          pCol = rU > 0.8 ? trimCol : bodyCol;
        }

        const pt = transform3D(lx, ly, lz);
        setParticle(pIdx++, pt.x, pt.y, pt.z, pCol, sz, 0, 1, 0, 2.0);
      }
      break;
    }
  }

  // Ambient track particulate spores (100 particles)
  for (let i = 0; i < AMBIENT_PTS; i++) {
    const rx = (hash(i, 90) - 0.5) * 2.8;
    const ry = center.y + (hash(i, 91) - 0.5) * 1.8;
    const rz = (hash(i, 92) - 0.5) * 1.4;
    const sz = 1.4 + hash(i, 93) * 1.2;
    setParticle(pIdx++, rx, ry, rz, accentCol, sz, 0, 0, 1, 4.0);
  }

  return { positions, colors, sizes, normals, origins, partTypes };
}
