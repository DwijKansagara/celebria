import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FlowerType } from '../../config/recipients';
import { FLOWERS } from '../../config/flowers';

interface BotanicalShaderCanvasProps {
  flowerType: FlowerType;
  isDark: boolean;
  reducedMotion: boolean;
  pointer: { x: number; y: number };
}

// Vertex shader for full-screen atmospheric canvas
const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Fragment shader featuring Simplex noise, fluid currents, film grain, and vignette
const fragmentShader = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uPointer;
  uniform vec3 uAmbientColor;
  uniform float uIsDark;
  uniform float uReducedMotion;

  varying vec2 vUv;

  // 2D Random
  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  // 2D Simplex Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187,  // (3.0-sqrt(3.0))/6.0
                        0.366025403784439,  // 0.5*(sqrt(3.0)-1.0)
                       -0.577350269189626,  // -1.0 + 2.0 * C.x
                        0.024390243902439); // 1.0 / 41.0
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v -   i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float t = (uReducedMotion > 0.5) ? 0.0 : uTime * 0.25;

    // Fluid distortion from pointer and noise
    vec2 pointerOffset = uPointer * 0.1;
    float n1 = snoise(p * 1.8 - pointerOffset + vec2(t * 0.3, t * 0.2));
    float n2 = snoise(p * 3.2 + vec2(-t * 0.25, t * 0.35) + vec2(n1 * 0.5));

    // Base background colors
    vec3 darkBase = vec3(0.024, 0.032, 0.038);   // Deep obsidian
    vec3 lightBase = vec3(0.97, 0.965, 0.95);    // Soft porcelain alabaster

    vec3 baseColor = mix(lightBase, darkBase, uIsDark);

    // Subtle botanical fluid ambient wash
    float washIntensity = (uIsDark > 0.5) ? 0.16 : 0.08;
    vec3 ambientWash = uAmbientColor * (n2 * 0.5 + 0.5) * washIntensity;

    // Radial vignette around center
    float dist = length(uv - 0.5);
    float vignette = smoothstep(0.95, 0.25, dist);

    // Film Grain Noise (fine texture, strictly background layer)
    float grain = (random(uv * 800.0 + fract(uTime * 10.0)) - 0.5);
    float grainFactor = (uIsDark > 0.5) ? 0.032 : 0.018;

    vec3 finalColor = baseColor + ambientWash;
    finalColor *= (0.75 + 0.25 * vignette);
    finalColor += grain * grainFactor;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export const BotanicalShaderCanvas: React.FC<BotanicalShaderCanvasProps> = ({
  flowerType,
  isDark,
  reducedMotion,
  pointer,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const animFrameId = useRef<number | null>(null);
  const isTabVisible = useRef<boolean>(true);
  const smoothPointer = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Update target ambient color when flower or theme changes
  useEffect(() => {
    if (!materialRef.current) return;
    const def = FLOWERS[flowerType] || FLOWERS.rose;
    const palette = isDark ? def.palette.dark : def.palette.light;
    const rgb = palette.ambientRgb;

    materialRef.current.uniforms.uAmbientColor.value.set(rgb[0], rgb[1], rgb[2]);
    materialRef.current.uniforms.uIsDark.value = isDark ? 1.0 : 0.0;
    materialRef.current.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
  }, [flowerType, isDark, reducedMotion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Setup Three.js scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      // Graceful fallback if WebGL fails
      return;
    }

    rendererRef.current = renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);

    // Append canvas
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    container.appendChild(canvas);

    const def = FLOWERS[flowerType] || FLOWERS.rose;
    const palette = isDark ? def.palette.dark : def.palette.light;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uAmbientColor: { value: new THREE.Vector3(...palette.ambientRgb) },
        uIsDark: { value: isDark ? 1.0 : 0.0 },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      },
      depthWrite: false,
      depthTest: false,
    });
    materialRef.current = material;

    const geometry = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    // Particle system: Floating atmospheric botanical spores
    const particleCount = reducedMotion ? 0 : 45;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 2.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2.2;
      positions[i * 3 + 2] = 0;
      speeds[i] = 0.0008 + Math.random() * 0.0015;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 3.5,
      color: new THREE.Color(isDark ? 0xffffff : 0x7a9e6d),
      transparent: true,
      opacity: isDark ? 0.35 : 0.22,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Handle WebGL context loss gracefully
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };

    const handleContextRestored = () => {
      if (rendererRef.current && container) {
        rendererRef.current.setSize(container.clientWidth, container.clientHeight);
      }
    };

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    // Handle visibility changes (pause when hidden)
    const handleVisibilityChange = () => {
      isTabVisible.current = document.visibilityState === 'visible';
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Handle resize
    const handleResize = () => {
      if (!container || !rendererRef.current || !materialRef.current) return;
      const width = container.clientWidth;
      const height = container.clientHeight;
      rendererRef.current.setSize(width, height);
      materialRef.current.uniforms.uResolution.value.set(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      if (!isTabVisible.current) return;

      const elapsed = clock.getElapsedTime();

      // Smooth pointer interpolation
      smoothPointer.current.x += (pointer.x - smoothPointer.current.x) * 0.05;
      smoothPointer.current.y += (pointer.y - smoothPointer.current.y) * 0.05;

      if (materialRef.current) {
        materialRef.current.uniforms.uTime.value = elapsed;
        materialRef.current.uniforms.uPointer.value.set(
          smoothPointer.current.x,
          smoothPointer.current.y
        );
      }

      // Drift particles gently upwards
      if (!reducedMotion && particleGeometry.attributes.position) {
        const pos = particleGeometry.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          pos[i * 3 + 1] += speeds[i];
          pos[i * 3] += Math.sin(elapsed * 0.8 + i) * 0.0003;
          if (pos[i * 3 + 1] > 1.1) {
            pos[i * 3 + 1] = -1.1;
            pos[i * 3] = (Math.random() - 0.5) * 2.2;
          }
        }
        particleGeometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      geometry.dispose();
      material.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas);
      }
    };
  }, []); // Initialize once on mount

  // Sync pointer props to smoothPointer
  useEffect(() => {
    smoothPointer.current.x += (pointer.x - smoothPointer.current.x) * 0.1;
    smoothPointer.current.y += (pointer.y - smoothPointer.current.y) * 0.1;
  }, [pointer]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
      aria-hidden="true"
    />
  );
};
