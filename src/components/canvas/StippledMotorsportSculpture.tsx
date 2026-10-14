import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CarType } from '../../config/motorsport.ts';
import {
  generateCarParticleSet,
  MOTOR_PARTICLE_COUNT,
} from './motorsportParticleData.ts';
import { ParticleSet } from './botanicalParticleData.ts';

interface StippledMotorsportSculptureProps {
  carType: CarType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
  isSuccess?: boolean;
}

const vertexShader = `
  uniform float uTime;
  uniform float uEntranceProgress;
  uniform float uMorphProgress;
  uniform float uVibrationAmp;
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
  attribute float aPartType; // 1=wheel, 2=body, 4=spore

  varying vec3 vColor;
  varying float vAlpha;
  varying float vLighting;

  void main() {
    // 1. Morph interpolation between cars
    vec3 basePos = mix(position, aTargetPosition, uMorphProgress);
    vec3 baseCol = mix(aColor, aTargetColor, uMorphProgress);
    float baseSize = mix(aSize, aTargetSize, uMorphProgress);

    // 2. Entrance assembly
    float normZ = clamp((basePos.z + 1.0) / 2.0, 0.0, 1.0);
    float delay = normZ * 0.45;
    float ent = clamp((uEntranceProgress - delay) / 0.55, 0.0, 1.0);
    ent = 1.0 - pow(1.0 - ent, 3.0);
    vec3 assembledPos = mix(aOrigin, basePos, ent);

    vec3 finalPos = assembledPos;

    float activeTime = (uReducedMotion > 0.5) ? 0.0 : uTime;

    // 3. Subtle Engine Idle Vibration & Floating
    if (uReducedMotion < 0.5) {
      float engineVibe = sin(activeTime * 32.0 + finalPos.z * 10.0) * 0.003 * uVibrationAmp;
      float floatY = sin(activeTime * 1.2) * 0.015 * uVibrationAmp;
      finalPos.y += engineVibe + floatY;
    }

    // 4. Pointer Response
    vec4 screenPos = projectionMatrix * modelViewMatrix * vec4(finalPos, 1.0);
    vec2 ndc = screenPos.xy / screenPos.w;
    vec2 pDiff = ndc - uPointer;
    float pDist = length(pDiff);
    float repelRadius = 0.38;

    if (uReducedMotion < 0.5 && pDist < repelRadius && uPointerDisturb > 0.01) {
      float repelForce = (1.0 - smoothstep(0.0, repelRadius, pDist)) * 0.12 * uPointerDisturb;
      vec2 repelDir = pDist > 0.001 ? normalize(pDiff) : vec2(0.0, 1.0);
      finalPos.x += repelDir.x * repelForce;
      finalPos.y += repelDir.y * repelForce;
      finalPos.z += repelForce * 0.35;
    }

    // 5. Studio Specular Lighting
    vec3 lightDir = (uReducedMotion > 0.5)
      ? normalize(vec3(0.8, 1.4, 1.8))
      : normalize(vec3(cos(activeTime * 0.45) * 1.8, 1.2, sin(activeTime * 0.45) * 1.8));

    float diff = max(dot(aNormal, lightDir), 0.0);
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);
    float spec = pow(max(dot(aNormal, halfVec), 0.0), 16.0);

    float sweep = (uReducedMotion > 0.5)
      ? (sin(finalPos.x * 2.8) * 0.3 + 0.7)
      : (sin(finalPos.x * 3.0 - activeTime * 1.5) * 0.5 + 0.5);

    float lighting = 0.75 + diff * 0.35 + spec * 0.55 * sweep;

    // 6. Celebratory Shimmer
    if (uSuccessShimmer > 0.01) {
      float shimmerWave = (uReducedMotion > 0.5) ? 0.8 : (sin(activeTime * 8.0 + finalPos.x * 6.0) * 0.5 + 0.5);
      lighting += shimmerWave * 0.50 * uSuccessShimmer;
      baseSize *= (1.0 + 0.30 * uSuccessShimmer);
    }

    vColor = baseCol;
    vLighting = lighting;
    vAlpha = ent;

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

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
    vec2 coord = gl_PointCoord - vec2(0.5);
    float dist = length(coord);
    if (dist > 0.5) discard;

    float edgeAlpha = smoothstep(0.5, 0.35, dist);
    vec3 finalColor = vColor * vLighting;

    float alpha = vAlpha * edgeAlpha * (uIsDark > 0.5 ? 0.92 : 0.85);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const StippledMotorsportSculpture: React.FC<StippledMotorsportSculptureProps> = ({
  carType,
  isDark,
  reducedMotion,
  pointer,
  isSuccess = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const geometryRef = useRef<THREE.BufferGeometry | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const currentCarRef = useRef<CarType>(carType);
  const targetSetRef = useRef<ParticleSet | null>(null);
  const morphProgressRef = useRef<number>(1.0);
  const entranceProgressRef = useRef<number>(reducedMotion ? 1.0 : 0.0);
  const successShimmerRef = useRef<number>(0.0);
  const smoothPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialSet = generateCarParticleSet(carType, isDark);
    targetSetRef.current = initialSet;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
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
        uVibrationAmp: { value: reducedMotion ? 0.0 : 1.0 },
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

    const clock = new THREE.Clock();

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate);
      if (document.visibilityState === 'hidden') return;

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      material.uniforms.uTime.value = reducedMotion ? 0.0 : elapsed;

      if (entranceProgressRef.current < 1.0) {
        entranceProgressRef.current = Math.min(1.0, entranceProgressRef.current + delta * 0.75);
        material.uniforms.uEntranceProgress.value = entranceProgressRef.current;
      }

      if (morphProgressRef.current < 1.0) {
        morphProgressRef.current = Math.min(1.0, morphProgressRef.current + delta * 1.6);
        const t = morphProgressRef.current;
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        material.uniforms.uMorphProgress.value = eased;
      }

      if (isSuccess) {
        successShimmerRef.current = Math.min(1.0, successShimmerRef.current + delta * 2.5);
      } else if (successShimmerRef.current > 0.0) {
        successShimmerRef.current = Math.max(0.0, successShimmerRef.current - delta * 1.8);
      }
      material.uniforms.uSuccessShimmer.value = successShimmerRef.current;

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

  useEffect(() => {
    if (!geometryRef.current || !materialRef.current) return;
    if (carType === currentCarRef.current) return;

    const geom = geometryRef.current;
    const posAttr = geom.getAttribute('position') as THREE.BufferAttribute;
    const targetPosAttr = geom.getAttribute('aTargetPosition') as THREE.BufferAttribute;
    const colAttr = geom.getAttribute('aColor') as THREE.BufferAttribute;
    const targetColAttr = geom.getAttribute('aTargetColor') as THREE.BufferAttribute;
    const sizeAttr = geom.getAttribute('aSize') as THREE.BufferAttribute;
    const targetSizeAttr = geom.getAttribute('aTargetSize') as THREE.BufferAttribute;
    const normAttr = geom.getAttribute('aNormal') as THREE.BufferAttribute;

    const currentMorph = materialRef.current.uniforms.uMorphProgress.value;
    const curPos = posAttr.array as Float32Array;
    const tarPos = targetPosAttr.array as Float32Array;
    const curCol = colAttr.array as Float32Array;
    const tarCol = targetColAttr.array as Float32Array;
    const curSz = sizeAttr.array as Float32Array;
    const tarSz = targetSizeAttr.array as Float32Array;

    for (let i = 0; i < MOTOR_PARTICLE_COUNT * 3; i++) {
      curPos[i] = curPos[i] + (tarPos[i] - curPos[i]) * currentMorph;
      curCol[i] = curCol[i] + (tarCol[i] - curCol[i]) * currentMorph;
    }
    for (let i = 0; i < MOTOR_PARTICLE_COUNT; i++) {
      curSz[i] = curSz[i] + (tarSz[i] - curSz[i]) * currentMorph;
    }

    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
    sizeAttr.needsUpdate = true;

    const newTargetSet = generateCarParticleSet(carType, isDark);
    targetSetRef.current = newTargetSet;

    tarPos.set(newTargetSet.positions);
    tarCol.set(newTargetSet.colors);
    tarSz.set(newTargetSet.sizes);
    (normAttr.array as Float32Array).set(newTargetSet.normals);

    targetPosAttr.needsUpdate = true;
    targetColAttr.needsUpdate = true;
    targetSizeAttr.needsUpdate = true;
    normAttr.needsUpdate = true;

    currentCarRef.current = carType;
    morphProgressRef.current = 0.0;
    materialRef.current.uniforms.uMorphProgress.value = 0.0;
  }, [carType, isDark]);

  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    materialRef.current.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
    materialRef.current.uniforms.uVibrationAmp.value = reducedMotion ? 0.0 : 1.0;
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
