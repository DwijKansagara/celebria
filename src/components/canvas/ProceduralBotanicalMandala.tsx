import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';

interface BotanicalMandalaProps {
  flowerType: FlowerType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
}

/**
 * Procedural Petal Mesh Generator
 * Generates curved 3D botanical petal geometry with thickness, cupping, and edge ruffling.
 */
function createPetalGeometry(
  length: number,
  maxWidth: number,
  cupping: number,
  ruffleFreq: number = 0,
  ruffleAmp: number = 0,
  tipTaper: number = 1.0,
  uSegments: number = 20,
  vSegments: number = 16
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= uSegments; i++) {
    const u = i / uSegments; // 0 (base) to 1 (tip)

    // Petal width envelope along length
    const widthFactor = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.7)), 0.7) * Math.pow(1 - u * (1 - tipTaper), 0.5);
    const halfWidth = (maxWidth * widthFactor) / 2;

    for (let j = 0; j <= vSegments; j++) {
      const v = (j / vSegments) * 2 - 1; // -1 (left edge) to +1 (right edge)

      // Base coordinates in local petal space (Y is length, X is width, Z is depth/curve)
      const x = v * halfWidth;
      const y = u * length;

      // 3D cupping curvature: curls inward along width and curves back along length
      const cupZ = -cupping * (1 - v * v) * Math.sin(Math.PI * u);
      const curlZ = (Math.pow(u, 2.2) - u * 0.3) * length * 0.18;

      // Organic edge ruffle for flowers like Peony
      const ruffle = ruffleAmp > 0 ? Math.sin(v * Math.PI * ruffleFreq + u * 4.0) * ruffleAmp * (1 - Math.abs(v * 0.2)) * u : 0;

      const z = cupZ + curlZ + ruffle;

      positions.push(x, y, z);
      uvs.push(v * 0.5 + 0.5, u);
    }
  }

  const stride = vSegments + 1;
  for (let i = 0; i < uSegments; i++) {
    for (let j = 0; j < vSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);

      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Builds the specific 3D procedural mandala for each flower type.
 */
function buildFlowerMeshGroup(
  type: FlowerType,
  isDark: boolean
): THREE.Group {
  const flowerGroup = new THREE.Group();
  const flowerDef = FLOWERS[type] || FLOWERS.rose;
  const palette = isDark ? flowerDef.palette.dark : flowerDef.palette.light;

  const primaryCol = new THREE.Color(palette.primary);
  const secondaryCol = new THREE.Color(palette.secondary);
  const accentCol = new THREE.Color(palette.accent);

  const sharedMatProps: THREE.MeshStandardMaterialParameters = {
    roughness: 0.38,
    metalness: 0.04,
    transparent: true,
    opacity: isDark ? 0.94 : 0.90,
    side: THREE.DoubleSide,
    depthWrite: false,
  };

  switch (type) {
    case 'rose': {
      // 56 petals arranged in a tight logarithmic golden spiral (phyllotaxis)
      const petalCount = 56;
      const goldenAngle = 137.508 * (Math.PI / 180);

      for (let i = 0; i < petalCount; i++) {
        const progress = i / petalCount; // 0 (center) to 1 (outer rim)
        const radius = Math.pow(progress, 0.65) * 1.85 + 0.12;
        const angle = i * goldenAngle;

        const length = 0.65 + progress * 1.6;
        const width = 0.5 + progress * 1.45;
        const cupping = 0.42 - progress * 0.18; // Center is cupped tightly, outer is flatter

        const geom = createPetalGeometry(length, width, cupping, 0, 0, 0.9);
        const col = secondaryCol.clone().lerp(primaryCol, progress * 0.8).lerp(accentCol, Math.sin(progress * Math.PI) * 0.4);

        const mat = new THREE.MeshStandardMaterial({
          ...sharedMatProps,
          color: col,
          emissive: primaryCol,
          emissiveIntensity: isDark ? 0.14 * (1 - progress * 0.5) : 0.06,
        });

        const petalMesh = new THREE.Mesh(geom, mat);
        petalMesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -progress * 0.35);
        petalMesh.rotation.z = angle - Math.PI / 2;
        petalMesh.rotation.x = 0.35 + progress * 0.45; // Lean outwards
        petalMesh.rotation.y = (Math.random() - 0.5) * 0.08;

        flowerGroup.add(petalMesh);
      }
      break;
    }

    case 'peony': {
      // 68 lush ruffled concentric petals in 6 dense tiers
      const tiers = [
        { count: 5, radius: 0.2, length: 0.8, width: 0.65, cupping: 0.38, ruffle: 0.07, z: 0.04 },
        { count: 7, radius: 0.45, length: 1.1, width: 0.9, cupping: 0.34, ruffle: 0.1, z: 0.0 },
        { count: 9, radius: 0.8, length: 1.45, width: 1.15, cupping: 0.28, ruffle: 0.14, z: -0.06 },
        { count: 11, radius: 1.2, length: 1.85, width: 1.45, cupping: 0.23, ruffle: 0.18, z: -0.13 },
        { count: 13, radius: 1.6, length: 2.2, width: 1.7, cupping: 0.18, ruffle: 0.22, z: -0.2 },
        { count: 15, radius: 2.05, length: 2.5, width: 1.95, cupping: 0.14, ruffle: 0.25, z: -0.28 },
      ];

      tiers.forEach((tier, tIdx) => {
        const tierProgress = tIdx / tiers.length;
        for (let i = 0; i < tier.count; i++) {
          const angle = (i / tier.count) * Math.PI * 2 + tIdx * 0.45;
          const geom = createPetalGeometry(tier.length, tier.width, tier.cupping, 5, tier.ruffle, 0.85);

          const col = primaryCol.clone().lerp(secondaryCol, tierProgress * 0.5).lerp(accentCol, (1 - tierProgress) * 0.5);
          const mat = new THREE.MeshStandardMaterial({
            ...sharedMatProps,
            color: col,
            emissive: accentCol,
            emissiveIntensity: isDark ? 0.16 * (1 - tierProgress) : 0.07,
          });

          const mesh = new THREE.Mesh(geom, mat);
          mesh.position.set(Math.cos(angle) * tier.radius, Math.sin(angle) * tier.radius, tier.z);
          mesh.rotation.z = angle - Math.PI / 2;
          mesh.rotation.x = 0.3 + tierProgress * 0.48;
          flowerGroup.add(mesh);
        }
      });

      // Golden glowing staminode center
      const staminodeCount = 35;
      for (let s = 0; s < staminodeCount; s++) {
        const sAngle = s * 2.399; // Golden angle
        const sRad = Math.sqrt(s / staminodeCount) * 0.28;
        const sGeom = new THREE.SphereGeometry(0.038, 8, 8);
        const sMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
        const sMesh = new THREE.Mesh(sGeom, sMat);
        sMesh.position.set(Math.cos(sAngle) * sRad, Math.sin(sAngle) * sRad, 0.1);
        flowerGroup.add(sMesh);
      }
      break;
    }

    case 'lily': {
      // 6 grand flared recurved star petals (2 alternating tiers of 3)
      for (let tier = 0; tier < 2; tier++) {
        const tierOffset = tier * (Math.PI / 3);
        const zPos = tier * -0.12;
        for (let i = 0; i < 3; i++) {
          const angle = (i * 2 * Math.PI) / 3 + tierOffset;
          const geom = createPetalGeometry(2.8, 1.15, 0.28, 0, 0, 0.4);

          const col = primaryCol.clone().lerp(secondaryCol, 0.2);
          const mat = new THREE.MeshStandardMaterial({
            ...sharedMatProps,
            color: col,
            emissive: accentCol,
            emissiveIntensity: isDark ? 0.12 : 0.05,
          });

          const mesh = new THREE.Mesh(geom, mat);
          mesh.position.set(Math.cos(angle) * 0.18, Math.sin(angle) * 0.18, zPos);
          mesh.rotation.z = angle - Math.PI / 2;
          mesh.rotation.x = 0.55 + tier * 0.15; // Flared outwards
          flowerGroup.add(mesh);
        }
      }

      // 6 Stamen filaments with golden-amber anthers
      for (let s = 0; s < 6; s++) {
        const angle = (s * Math.PI * 2) / 6 + Math.PI / 6;
        const curve = new THREE.CubicBezierCurve3(
          new THREE.Vector3(0, 0, 0.08),
          new THREE.Vector3(Math.cos(angle) * 0.32, Math.sin(angle) * 0.32, 0.32),
          new THREE.Vector3(Math.cos(angle) * 0.65, Math.sin(angle) * 0.65, 0.45),
          new THREE.Vector3(Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0.32)
        );
        const tubeGeom = new THREE.TubeGeometry(curve, 12, 0.016, 6, false);
        const tubeMat = new THREE.MeshBasicMaterial({ color: isDark ? 0x86efac : 0x16a34a });
        const filament = new THREE.Mesh(tubeGeom, tubeMat);
        flowerGroup.add(filament);

        // Anther on tip
        const antherGeom = new THREE.BoxGeometry(0.13, 0.05, 0.05);
        const antherMat = new THREE.MeshBasicMaterial({ color: isDark ? 0xf59e0b : 0xd97706 });
        const anther = new THREE.Mesh(antherGeom, antherMat);
        anther.position.set(Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0.32);
        anther.rotation.z = angle;
        flowerGroup.add(anther);
      }

      // Central Stigma Pistil
      const pistilGeom = new THREE.CylinderGeometry(0.025, 0.035, 0.55, 8);
      const pistilMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
      const pistil = new THREE.Mesh(pistilGeom, pistilMat);
      pistil.position.set(0, 0, 0.28);
      pistil.rotation.x = Math.PI / 2;
      flowerGroup.add(pistil);
      break;
    }

    case 'sunflower': {
      // 36 Radiant outer golden ray petals in 2 alternating tiers
      for (let tier = 0; tier < 2; tier++) {
        const count = 18;
        const tierAngleOffset = tier * (Math.PI / count);
        const radius = 1.1 + tier * 0.12;
        const length = 1.9 - tier * 0.16;
        const width = 0.46;

        for (let i = 0; i < count; i++) {
          const angle = (i * Math.PI * 2) / count + tierAngleOffset;
          const geom = createPetalGeometry(length, width, 0.14, 0, 0, 0.4);

          const col = primaryCol.clone().lerp(secondaryCol, tier * 0.3);
          const mat = new THREE.MeshStandardMaterial({
            ...sharedMatProps,
            color: col,
            emissive: accentCol,
            emissiveIntensity: isDark ? 0.14 : 0.06,
          });

          const mesh = new THREE.Mesh(geom, mat);
          mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, -0.06 * tier);
          mesh.rotation.z = angle - Math.PI / 2;
          mesh.rotation.x = 0.24;
          flowerGroup.add(mesh);
        }
      }

      // Rotating Fibonacci phyllotaxis disc (300 golden seed florets in Vogel's spiral)
      const seedCount = 300;
      const goldenAngle = 137.508 * (Math.PI / 180);
      const seedPositions: number[] = [];
      const seedColors: number[] = [];

      for (let n = 0; n < seedCount; n++) {
        const r = Math.sqrt(n / seedCount) * 1.1;
        const theta = n * goldenAngle;
        const x = Math.cos(theta) * r;
        const y = Math.sin(theta) * r;
        const z = -Math.pow(r / 1.1, 2) * 0.2 + 0.06;

        seedPositions.push(x, y, z);

        const seedCol = secondaryCol.clone().lerp(primaryCol, r / 1.1);
        seedColors.push(seedCol.r, seedCol.g, seedCol.b);
      }

      const seedGeom = new THREE.BufferGeometry();
      seedGeom.setAttribute('position', new THREE.Float32BufferAttribute(seedPositions, 3));
      seedGeom.setAttribute('color', new THREE.Float32BufferAttribute(seedColors, 3));

      const seedMat = new THREE.PointsMaterial({
        size: 0.08,
        vertexColors: true,
        depthWrite: false,
      });

      const seedPoints = new THREE.Points(seedGeom, seedMat);
      flowerGroup.add(seedPoints);
      break;
    }

    case 'tulip': {
      // 6 Broad overlapping cup petals (3 inner, 3 outer) seen from top-down macro angle
      for (let tier = 0; tier < 2; tier++) {
        const count = 3;
        const tierOffset = tier * (Math.PI / 3);
        const radius = 0.35 + tier * 0.28;
        const length = 2.5 - tier * 0.24;
        const width = 1.7 - tier * 0.16;
        const cupping = 0.5 - tier * 0.12;

        for (let i = 0; i < count; i++) {
          const angle = (i * Math.PI * 2) / count + tierOffset;
          const geom = createPetalGeometry(length, width, cupping, 0, 0, 0.75);

          const col = primaryCol.clone().lerp(secondaryCol, tier * 0.4).lerp(accentCol, 0.2);
          const mat = new THREE.MeshStandardMaterial({
            ...sharedMatProps,
            color: col,
            emissive: accentCol,
            emissiveIntensity: isDark ? 0.13 : 0.05,
          });

          const mesh = new THREE.Mesh(geom, mat);
          mesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, tier * -0.12);
          mesh.rotation.z = angle - Math.PI / 2;
          mesh.rotation.x = 0.52 + tier * 0.14;
          flowerGroup.add(mesh);
        }
      }

      // Deep dark nectar core & yellow/pistil center
      const coreGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16);
      const coreMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
      const coreMesh = new THREE.Mesh(coreGeom, coreMat);
      coreMesh.position.set(0, 0, 0.02);
      coreMesh.rotation.x = Math.PI / 2;
      flowerGroup.add(coreMesh);
      break;
    }

    case 'orchid': {
      // Exotic bilateral symmetry: 3 sepals, 2 sweeping lateral wings, sculpted labellum
      // 1. Dorsal Sepal (Top)
      const dorsalGeom = createPetalGeometry(2.4, 1.15, 0.22, 0, 0, 0.65);
      const sepalMat = new THREE.MeshStandardMaterial({
        ...sharedMatProps,
        color: secondaryCol,
        emissive: accentCol,
        emissiveIntensity: isDark ? 0.12 : 0.04,
      });
      const dorsal = new THREE.Mesh(dorsalGeom, sepalMat);
      dorsal.position.set(0, 0.2, -0.04);
      dorsal.rotation.x = 0.42;
      flowerGroup.add(dorsal);

      // 2. Lateral Sepals (Lower left and right)
      [-1, 1].forEach((dir) => {
        const latGeom = createPetalGeometry(2.3, 1.1, 0.22, 0, 0, 0.65);
        const latMesh = new THREE.Mesh(latGeom, sepalMat);
        latMesh.position.set(dir * 0.28, -0.16, -0.06);
        latMesh.rotation.z = (dir * Math.PI) / 1.5;
        latMesh.rotation.x = 0.42;
        flowerGroup.add(latMesh);
      });

      // 3. Wide Moth Wings (Left & Right undulating petals)
      [-1, 1].forEach((dir) => {
        const wingGeom = createPetalGeometry(2.6, 1.9, 0.26, 4, 0.13, 0.85);
        const wingMat = new THREE.MeshStandardMaterial({
          ...sharedMatProps,
          color: primaryCol,
          emissive: accentCol,
          emissiveIntensity: isDark ? 0.15 : 0.06,
        });
        const wing = new THREE.Mesh(wingGeom, wingMat);
        wing.position.set(dir * 0.32, 0.08, 0.02);
        wing.rotation.z = (dir * Math.PI) / 2.3;
        wing.rotation.x = 0.32;
        flowerGroup.add(wing);
      });

      // 4. Labellum (Lip Petal) + Golden Callus Crest
      const lipGeom = createPetalGeometry(1.5, 1.25, 0.45, 6, 0.16, 0.85);
      const lipMat = new THREE.MeshStandardMaterial({
        ...sharedMatProps,
        color: new THREE.Color(0xbe123c),
        emissive: new THREE.Color(0xf43f5e),
        emissiveIntensity: isDark ? 0.28 : 0.12,
      });
      const lip = new THREE.Mesh(lipGeom, lipMat);
      lip.position.set(0, -0.12, 0.1);
      lip.rotation.z = -Math.PI;
      lip.rotation.x = -0.28;
      flowerGroup.add(lip);

      // Golden Callus Trigger
      const callusGeom = new THREE.SphereGeometry(0.09, 12, 12);
      const callusMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      const callus = new THREE.Mesh(callusGeom, callusMat);
      callus.position.set(0, 0, 0.18);
      flowerGroup.add(callus);
      break;
    }
  }

  return flowerGroup;
}

export const ProceduralBotanicalMandala: React.FC<BotanicalMandalaProps> = ({
  flowerType,
  isDark,
  reducedMotion,
  pointer,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const activeFlowerGroup = useRef<THREE.Group | null>(null);
  const coreLightRef = useRef<THREE.PointLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const particleMatRef = useRef<THREE.PointsMaterial | null>(null);
  const animFrameId = useRef<number | null>(null);
  const smoothPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Update Flower Group & Lighting on flowerType or theme change
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    // Update dynamic lights
    if (coreLightRef.current) {
      coreLightRef.current.color.set(isDark ? 0xfff1f2 : 0xffffff);
      coreLightRef.current.intensity = isDark ? 2.8 : 2.0;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.color.set(isDark ? 0x1e293b : 0xf8fafc);
      ambientLightRef.current.intensity = isDark ? 1.6 : 1.2;
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = isDark ? 1.4 : 0.9;
    }
    if (particleMatRef.current) {
      particleMatRef.current.color.set(isDark ? 0xfef08a : 0x7a9e6d);
      particleMatRef.current.opacity = isDark ? 0.45 : 0.3;
    }

    // Remove existing flower group cleanly
    if (activeFlowerGroup.current) {
      scene.remove(activeFlowerGroup.current);
      activeFlowerGroup.current.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Points) {
          child.geometry?.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => m.dispose());
          } else {
            child.material?.dispose();
          }
        }
      });
    }

    // Build new 3D procedural mandala
    const newFlower = buildFlowerMeshGroup(flowerType, isDark);
    activeFlowerGroup.current = newFlower;
    scene.add(newFlower);
  }, [flowerType, isDark]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Setup Three.js Scene with Macro Perspective Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    const targetZ = aspect < 1.0 ? 7.5 / Math.max(aspect * 1.3, 0.72) : 7.5;
    camera.position.set(0, 0, targetZ);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);

    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    container.appendChild(canvas);

    // Dynamic Lighting Rig
    // 1. Central Core PointLight illuminating petals from the heart outwards
    const coreLight = new THREE.PointLight(isDark ? 0xfff1f2 : 0xffffff, isDark ? 2.8 : 2.0, 12);
    coreLight.position.set(0, 0, 1.2);
    coreLightRef.current = coreLight;
    scene.add(coreLight);

    // 2. Soft Ambient Botanical Wash
    const ambientLight = new THREE.AmbientLight(isDark ? 0x1e293b : 0xf8fafc, isDark ? 1.6 : 1.2);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    // 3. Directional Rim Light for sculptural edge definition
    const rimLight = new THREE.DirectionalLight(0xffffff, isDark ? 1.4 : 0.9);
    rimLight.position.set(5, 5, 4);
    rimLightRef.current = rimLight;
    scene.add(rimLight);

    // Floating Bioluminescent Pollen Particles (80 drifting spores across viewport)
    const particleCount = reducedMotion ? 0 : 80;
    const particleGeom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 3 + 0.5;
      speeds[i] = 0.0008 + Math.random() * 0.0016;
    }

    particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.08,
      color: new THREE.Color(isDark ? 0xfef08a : 0x7a9e6d),
      transparent: true,
      opacity: isDark ? 0.45 : 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    particleMatRef.current = particleMat;

    const particles = new THREE.Points(particleGeom, particleMat);
    scene.add(particles);

    // Build initial flower
    const initialFlower = buildFlowerMeshGroup(flowerType, isDark);
    activeFlowerGroup.current = initialFlower;
    scene.add(initialFlower);

    // Handle Resize
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const asp = w / h;
      cameraRef.current.aspect = asp;
      const tz = asp < 1.0 ? 7.5 / Math.max(asp * 1.3, 0.72) : 7.5;
      cameraRef.current.position.set(0, 0, tz);
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop with breathing and smooth mouse parallax
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      if (document.visibilityState === 'hidden') return;

      const elapsed = clock.getElapsedTime();

      // Smooth pointer lerp
      smoothPointer.current.x += (pointer.x - smoothPointer.current.x) * 0.04;
      smoothPointer.current.y += (pointer.y - smoothPointer.current.y) * 0.04;

      if (activeFlowerGroup.current) {
        const flower = activeFlowerGroup.current;

        if (!reducedMotion) {
          // Slow, hypnotic breathing rotation
          flower.rotation.z = elapsed * 0.035;

          // Organic breathing scale oscillation
          const breathe = 1.0 + Math.sin(elapsed * 0.7) * 0.025;
          flower.scale.set(breathe, breathe, breathe);

          // Subtle 3D mouse parallax tilt
          flower.rotation.x = -smoothPointer.current.y * 0.2;
          flower.rotation.y = smoothPointer.current.x * 0.2;
        }
      }

      // Drift floating spores
      if (!reducedMotion && particleGeom.attributes.position) {
        const pos = particleGeom.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          pos[i * 3 + 1] += speeds[i];
          pos[i * 3] += Math.sin(elapsed * 0.6 + i) * 0.0005;
          if (pos[i * 3 + 1] > 4.5) {
            pos[i * 3 + 1] = -4.5;
            pos[i * 3] = (Math.random() - 0.5) * 9;
          }
        }
        particleGeom.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', handleResize);

      renderer.dispose();
      particleGeom.dispose();
      particleMat.dispose();
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
};
