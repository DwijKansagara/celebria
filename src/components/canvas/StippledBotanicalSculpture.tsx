import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FlowerType } from '../../config/recipients.ts';
import {
  PARTICLE_COUNT,
  generateFlowerParticleSet,
  ParticleSet,
} from './botanicalParticleData.ts';

interface StippledBotanicalSculptureProps {
  flowerType: FlowerType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
  isSuccess?: boolean;
}

const vertexShader = `
  uniform float uTime;
  uniform float uEntranceProgress;
  uniform float uMorphProgress;
  uniform float uBreezeAmp;
  uniform vec2 uPointer;
  uniform float uPointerDisturb;
  uniform float uSuccessShimmer;
  uniform float uIsDark;
  uniform float uPixelRatio;
  uniform float uReducedMotion;

  attribute vec3 aColor;
  attribute float aSize;
  attribute vec3 aTargetPosition;
  attribute vec3 aTargetColor;
  attribute float aTargetSize;
  attribute vec3 aNormal;
  attribute vec3 aOrigin;
  attribute float aPartType; // 0=stem, 1=leaf, 2=petal, 3=center, 4=pollen

  varying vec3 vColor;
  varying float vAlpha;
  varying float vLighting;

  void main() {
    // 1. Morph interpolation between current flower and target flower
    vec3 basePos = mix(position, aTargetPosition, uMorphProgress);
    vec3 baseCol = mix(aColor, aTargetColor, uMorphProgress);
    float baseSize = mix(aSize, aTargetSize, uMorphProgress);

    // 2. Entrance assembly: particles assemble sequentially along stem into bloom
    float normH = clamp((basePos.y + 2.55) / 4.6, 0.0, 1.0);
    float delay = normH * 0.42;
    float ent = clamp((uEntranceProgress - delay) / 0.58, 0.0, 1.0);
    // Smooth easeOutCubic
    ent = 1.0 - pow(1.0 - ent, 3.0);
    vec3 assembledPos = mix(aOrigin, basePos, ent);

    vec3 finalPos = assembledPos;

    float activeTime = (uReducedMotion > 0.5) ? 0.0 : uTime;

    // 3. Active Theory Breeze Sway (Harmonic wind wave)
    // Anchored at base of stem (normH=0), flexing gently with height
    float stemFlex = pow(normH, 1.6);
    float swayX = sin(activeTime * 0.95 + finalPos.y * 0.85) * 0.065 * uBreezeAmp * stemFlex;
    float swayZ = cos(activeTime * 0.75 + finalPos.y * 0.70) * 0.040 * uBreezeAmp * stemFlex;
    finalPos.x += swayX;
    finalPos.z += swayZ;

    // Delicate organic breathing of petals & bloom center
    if (aPartType >= 2.0 && uReducedMotion < 0.5) {
      float breathe = sin(activeTime * 1.5 + finalPos.x * 2.8) * 0.016 * uBreezeAmp;
      vec2 dirFromCenter = finalPos.xy - vec2(0.0, 1.35);
      float len = length(dirFromCenter);
      if (len > 0.01) {
        finalPos.xy += (dirFromCenter / len) * breathe;
      }
    }

    // 4. Pointer Response: Nearby particles receive elastic displacement
    vec4 screenPos = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
    vec2 ndc = screenPos.xy / screenPos.w;
    vec2 pDiff = ndc - uPointer;
    float pDist = length(pDiff);
    float repelRadius = 0.36;

    if (uReducedMotion < 0.5 && pDist < repelRadius && uPointerDisturb > 0.01) {
      float repelForce = (1.0 - smoothstep(0.0, repelRadius, pDist)) * 0.11 * uPointerDisturb;
      vec2 repelDir = pDist > 0.001 ? normalize(pDiff) : vec2(0.0, 1.0);
      finalPos.x += repelDir.x * repelForce;
      finalPos.y += repelDir.y * repelForce;
      finalPos.z += repelForce * 0.35;
    }

    // Stem attenuation & depth push behind heading and subtitle zone (eliminating text interference)
    if (aPartType < 0.5) { // Stem particles
      if (finalPos.y > -0.65 && finalPos.y < 0.48) {
        // Push stem deeper behind the text card and backdrop-filter
        finalPos.z -= 0.35;
        // Soften particle size and opacity in the text corridor
        float textCenter = 0.22;
        float textDist = abs(finalPos.y - textCenter);
        float textAtten = smoothstep(0.04, 0.28, textDist);
        baseSize *= mix(0.55, 1.0, textAtten);
        ent *= mix(0.20, 0.85, textAtten);
      }
    }

    // 5. Textured Illumination: Moving highlight sweep revealing 3D shape (frozen in reduced motion)
    vec3 lightDir = (uReducedMotion > 0.5)
      ? normalize(vec3(0.5, 1.2, 1.8))
      : normalize(vec3(sin(activeTime * 0.5) * 1.5, cos(activeTime * 0.35) * 0.8 + 0.9, 1.8));

    float diff = max(dot(aNormal, lightDir), 0.0);
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(aNormal, halfVec), 0.0), 14.0);

    // Light sweep wave travelling along flower
    float sweep = (uReducedMotion > 0.5)
      ? (sin(finalPos.y * 3.2) * 0.3 + 0.7)
      : (sin(finalPos.y * 3.2 - activeTime * 1.3) * 0.5 + 0.5);

    float lighting = 0.72 + diff * 0.32 + spec * 0.42 * sweep;

    // 6. Celebratory Shimmer on successful recipient recognition
    if (uSuccessShimmer > 0.01) {
      float shimmerWave = (uReducedMotion > 0.5) ? 0.8 : (sin(activeTime * 7.5 + finalPos.y * 5.0) * 0.5 + 0.5);
      lighting += shimmerWave * 0.45 * uSuccessShimmer;
      baseSize *= (1.0 + 0.30 * uSuccessShimmer);
    }

    vColor = baseCol;
    vLighting = lighting;
    vAlpha = ent;

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Calculate sharp, fine circular point size in pixels (attenuated by depth)
    gl_PointSize = baseSize * (uPixelRatio * 1.45) * (3.6 / -mvPosition.z);
    gl_PointSize = clamp(gl_PointSize, 1.8, 10.0);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vLighting;
  uniform float uIsDark;

  void main() {
    // Fine circular grain: measure distance from dot center (0.5, 0.5)
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);

    // Discard any fragments outside the circle (guarantees zero square edges!)
    if (dist > 0.5) discard;

    // Anti-aliased smooth edge
    float edgeAlpha = smoothstep(0.5, 0.35, dist);

    // Subtle grain illumination
    vec3 finalColor = vColor * vLighting;
    float opacity = vAlpha * edgeAlpha * (uIsDark > 0.5 ? 0.94 : 0.88);

    gl_FragColor = vec4(finalColor, opacity);
  }
`;

export const StippledBotanicalSculpture: React.FC<StippledBotanicalSculptureProps> = ({
  flowerType,
  isDark,
  reducedMotion,
  pointer,
  isSuccess = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Animation states & refs
  const currentFlowerRef = useRef<FlowerType>(flowerType);
  const currentSetRef = useRef<ParticleSet | null>(null);
  const targetSetRef = useRef<ParticleSet | null>(null);

  const morphProgressRef = useRef<number>(1.0);
  const entranceProgressRef = useRef<number>(reducedMotion ? 1.0 : 0.0);
  const successShimmerRef = useRef<number>(0.0);
  const smoothPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // 1. Initial Setup: Build Geometry, Shader Material, and Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Generate initial particle set
    const initialSet = generateFlowerParticleSet(flowerType, isDark);
    currentSetRef.current = initialSet;
    targetSetRef.current = initialSet;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    // On mobile portrait, adjust camera Z to keep bloom framed comfortably above controls
    const baseZ = aspect < 0.8 ? 7.0 / Math.max(aspect * 1.35, 0.70) : 7.0;
    camera.position.set(0, 0, baseZ);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // Fallback handled gracefully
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

    // Setup Buffer Geometry with 9,600 stippled particles
    const geometry = new THREE.BufferGeometry();
    geometryRef.current = geometry;

    geometry.setAttribute('position', new THREE.BufferAttribute(initialSet.positions.slice(), 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(initialSet.colors.slice(), 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(initialSet.sizes.slice(), 1));
    geometry.setAttribute('aTargetPosition', new THREE.BufferAttribute(initialSet.positions.slice(), 3));
    geometry.setAttribute('aTargetColor', new THREE.BufferAttribute(initialSet.colors.slice(), 3));
    geometry.setAttribute('aTargetSize', new THREE.BufferAttribute(initialSet.sizes.slice(), 1));
    geometry.setAttribute('aNormal', new THREE.BufferAttribute(initialSet.normals.slice(), 3));
    geometry.setAttribute('aOrigin', new THREE.BufferAttribute(initialSet.origins.slice(), 3));
    geometry.setAttribute('aPartType', new THREE.BufferAttribute(initialSet.partTypes.slice(), 1));

    // Setup Custom Particle Shader Material
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uEntranceProgress: { value: reducedMotion ? 1.0 : 0.0 },
        uMorphProgress: { value: 1.0 },
        uBreezeAmp: { value: reducedMotion ? 0.0 : 1.0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPointerDisturb: { value: reducedMotion ? 0.0 : 1.0 },
        uSuccessShimmer: { value: 0.0 },
        uIsDark: { value: isDark ? 1.0 : 0.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      },
    });
    materialRef.current = material;

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // Handle Window Resize
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const asp = w / h;
      cameraRef.current.aspect = asp;
      const zPos = asp < 0.8 ? 7.0 / Math.max(asp * 1.35, 0.70) : 7.0;
      cameraRef.current.position.set(0, 0, zPos);
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
      if (materialRef.current) {
        materialRef.current.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
      }
    };
    window.addEventListener('resize', handleResize);

    // Active Theory Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);

      // Pause when browser tab is hidden to conserve energy
      if (document.visibilityState === 'hidden') return;

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Update uniforms (frozen in reduced motion)
      material.uniforms.uTime.value = reducedMotion ? 0.0 : elapsed;

      // 1. Entrance animation progression
      if (entranceProgressRef.current < 1.0) {
        entranceProgressRef.current = Math.min(1.0, entranceProgressRef.current + delta * 0.75);
        material.uniforms.uEntranceProgress.value = entranceProgressRef.current;
      }

      // 2. Flower selection morphing progression
      if (morphProgressRef.current < 1.0) {
        morphProgressRef.current = Math.min(1.0, morphProgressRef.current + delta * 1.6);
        // Smooth easeInOutCubic curve
        const t = morphProgressRef.current;
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        material.uniforms.uMorphProgress.value = eased;
      }

      // 3. Success celebratory shimmer decay
      if (isSuccess) {
        successShimmerRef.current = Math.min(1.0, successShimmerRef.current + delta * 2.5);
      } else if (successShimmerRef.current > 0.0) {
        successShimmerRef.current = Math.max(0.0, successShimmerRef.current - delta * 1.8);
      }
      material.uniforms.uSuccessShimmer.value = successShimmerRef.current;

      // 4. Smooth pointer lerp
      smoothPointerRef.current.x += (pointer.x - smoothPointerRef.current.x) * 0.08;
      smoothPointerRef.current.y += (pointer.y - smoothPointerRef.current.y) * 0.08;
      material.uniforms.uPointer.value.set(smoothPointerRef.current.x, smoothPointerRef.current.y);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);

      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, []);

  // 2. Smooth Flower Selection Morphing (with Rapid Change Safety)
  useEffect(() => {
    if (!geometryRef.current || !materialRef.current) return;
    if (flowerType === currentFlowerRef.current) return;

    const geom = geometryRef.current;
    const posAttr = geom.getAttribute('position') as THREE.BufferAttribute;
    const targetPosAttr = geom.getAttribute('aTargetPosition') as THREE.BufferAttribute;
    const colAttr = geom.getAttribute('aColor') as THREE.BufferAttribute;
    const targetColAttr = geom.getAttribute('aTargetColor') as THREE.BufferAttribute;
    const sizeAttr = geom.getAttribute('aSize') as THREE.BufferAttribute;
    const targetSizeAttr = geom.getAttribute('aTargetSize') as THREE.BufferAttribute;
    const normAttr = geom.getAttribute('aNormal') as THREE.BufferAttribute;

    // If an existing transition was in progress, freeze current intermediate state as source
    const currentMorph = materialRef.current.uniforms.uMorphProgress.value;
    const curPos = posAttr.array as Float32Array;
    const tarPos = targetPosAttr.array as Float32Array;
    const curCol = colAttr.array as Float32Array;
    const tarCol = targetColAttr.array as Float32Array;
    const curSz = sizeAttr.array as Float32Array;
    const tarSz = targetSizeAttr.array as Float32Array;

    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      curPos[i] = curPos[i] + (tarPos[i] - curPos[i]) * currentMorph;
      curCol[i] = curCol[i] + (tarCol[i] - curCol[i]) * currentMorph;
    }
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      curSz[i] = curSz[i] + (tarSz[i] - curSz[i]) * currentMorph;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;

    // Generate new target flower particle set
    const newTargetSet = generateFlowerParticleSet(flowerType, isDark);
    targetSetRef.current = newTargetSet;

    // Update target attributes and normals
    tarPos.set(newTargetSet.positions);
    tarCol.set(newTargetSet.colors);
    tarSz.set(newTargetSet.sizes);
    (normAttr.array as Float32Array).set(newTargetSet.normals);

    targetPosAttr.needsUpdate = true;
    targetColAttr.needsUpdate = true;
    targetSizeAttr.needsUpdate = true;
    normAttr.needsUpdate = true;

    currentFlowerRef.current = flowerType;
    morphProgressRef.current = 0.0;
    materialRef.current.uniforms.uMorphProgress.value = 0.0;
  }, [flowerType, isDark]);

  // 3. Theme & Motion Preferences Synchronization
  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    materialRef.current.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    materialRef.current.uniforms.uBreezeAmp.value = reducedMotion ? 0.0 : 1.0;
    materialRef.current.uniforms.uPointerDisturb.value = reducedMotion ? 0.0 : 1.0;

    if (reducedMotion) {
      entranceProgressRef.current = 1.0;
      materialRef.current.uniforms.uEntranceProgress.value = 1.0;
      materialRef.current.uniforms.uTime.value = 0.0;
    }
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
};
