import { Environment, Float, Lightformer, MeshTransmissionMaterial, Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import type { MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "../hooks/useMediaQuery";

type HeroSceneProps = {
  /** Pauses the render loop when the hero is off-screen. */
  active: boolean;
  /** Hero scroll progress, used to roll the sculpture as the page moves. */
  scroll: MotionValue<number>;
};

type SceneContentsProps = {
  interactive: boolean;
  reduceMotion: boolean;
  compact: boolean;
  scroll: MotionValue<number>;
};

type OrbitDotProps = {
  radius: number;
  speed: number;
  phase: number;
  color: string;
  size: number;
  animate: boolean;
};

const RING_A_ROTATION: [number, number, number] = [1.12, 0.28, -0.38];
const RING_B_ROTATION: [number, number, number] = [1.3, -0.5, 0.55];
const DPR_DESKTOP: [number, number] = [1, 1.75];
const DPR_MOBILE: [number, number] = [1, 1.35];

const DUST_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aAngle;
  attribute float aRadius;
  attribute float aHeight;
  attribute float aSpeed;
  attribute float aSize;
  attribute float aSeed;
  attribute float aTint;
  varying float vTint;
  varying float vTwinkle;

  void main() {
    float angle = aAngle + uTime * aSpeed;
    float radius = aRadius + sin(uTime * 0.35 + aSeed) * 0.14;

    vec3 p;
    p.x = cos(angle) * radius;
    p.z = sin(angle) * radius * 0.8;
    p.y = aHeight + sin(uTime * 0.5 + aSeed * 1.7) * 0.22 + cos(angle) * 0.24;

    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vTwinkle = 0.5 + 0.5 * sin(uTime * 1.3 + aSeed * 6.0);
    vTint = aTint;
    gl_PointSize = aSize * uPixelRatio * (8.0 / max(0.6, -mvPosition.z));
  }
`;

const DUST_FRAGMENT_SHADER = /* glsl */ `
  varying float vTint;
  varying float vTwinkle;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.02, d);
    float halo = smoothstep(0.5, 0.2, d);

    vec3 cyan = vec3(0.52, 0.95, 1.0);
    vec3 violet = vec3(0.63, 0.48, 1.0);
    vec3 white = vec3(1.0, 0.99, 1.0);

    vec3 col = mix(cyan, violet, smoothstep(0.2, 0.85, vTint));
    col = mix(col, white, core * 0.55);

    float alpha = (core * 0.9 + halo * 0.22) * (0.45 + vTwinkle * 0.55);
    gl_FragColor = vec4(col, alpha);
  }
`;

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vWave;

  void main() {
    float t = uTime;
    float wave = sin(position.x * 3.4 + t * 0.9)
      * sin(position.y * 3.0 - t * 0.7)
      * sin(position.z * 3.6 + t * 1.1);
    wave += 0.45 * sin(position.y * 4.6 + t * 1.25 + position.x * 2.0);
    vWave = wave;

    vec3 displaced = position + normal * wave * 0.085;
    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vWave;

  void main() {
    float fresnel = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.1);
    float swirl = 0.5 + 0.5 * sin(vWave * 2.2 + uTime * 0.6 + vNormal.y * 2.5);

    vec3 deep = vec3(0.014, 0.03, 0.1);
    vec3 cyan = vec3(0.3, 0.92, 1.0);
    vec3 violet = vec3(0.5, 0.32, 1.0);
    vec3 magenta = vec3(0.96, 0.46, 0.9);

    vec3 glow = mix(cyan, violet, swirl);
    vec3 col = mix(deep, glow, clamp(0.24 + fresnel * 0.95 + vWave * 0.16, 0.0, 1.0));
    col += mix(cyan, magenta, swirl) * fresnel * 1.2;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** A tiny glowing body that travels along one of the tilted orbit rings. */
function OrbitDot({ radius, speed, phase, color, size, animate }: OrbitDotProps) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;
    const angle = phase + (animate ? state.clock.elapsedTime * speed : 0);
    ref.current.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  });

  return (
    <mesh ref={ref} position={[Math.cos(phase) * radius, Math.sin(phase) * radius, 0]}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={2.4}
        metalness={0.3}
        roughness={0.2}
        toneMapped={false}
      />
    </mesh>
  );
}

/** Small deterministic PRNG (mulberry32) so dust layout is stable across renders. */
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createOrbitDust(count: number) {
  const rand = seededRandom(20261216);
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const angles = new Float32Array(count);
  const radii = new Float32Array(count);
  const heights = new Float32Array(count);
  const speeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const seeds = new Float32Array(count);
  const tints = new Float32Array(count);

  for (let i = 0; i < count; i += 1) {
    const outerBand = rand() > 0.86;
    angles[i] = rand() * Math.PI * 2;
    radii[i] = 1.45 + Math.pow(rand(), 0.72) * 1.55 + (outerBand ? 0.45 : 0);
    heights[i] = (rand() - 0.5) * (outerBand ? 3.6 : 2.6);
    speeds[i] = (0.05 + rand() * 0.17) * (rand() > 0.3 ? 1 : -0.55);
    sizes[i] = 4.5 + rand() * 12;
    seeds[i] = rand() * 10;
    tints[i] = rand();
  }

  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aAngle", new THREE.BufferAttribute(angles, 1));
  geo.setAttribute("aRadius", new THREE.BufferAttribute(radii, 1));
  geo.setAttribute("aHeight", new THREE.BufferAttribute(heights, 1));
  geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geo.setAttribute("aTint", new THREE.BufferAttribute(tints, 1));

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    vertexShader: DUST_VERTEX_SHADER,
    fragmentShader: DUST_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return { geometry: geo, material: mat };
}

/**
 * Hundreds of GPU-animated points orbiting the sculpture in two loose bands.
 * All motion happens in the vertex shader — no per-frame JavaScript loop.
 */
function OrbitDust({ count, animate }: { count: number; animate: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => createOrbitDust(count), [count]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((state) => {
    const target = pointsRef.current?.material as THREE.ShaderMaterial | undefined;
    if (!target) return;
    target.uniforms.uTime.value = animate ? state.clock.elapsedTime : 1.7;
    target.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}

/** Morphing plasma heart that sits inside the glass knot and refracts through it. */
function AetherCore({ detail, animate }: { detail: number; animate: boolean }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    const mat = materialRef.current;
    if (!mat) return;
    mat.uniforms.uTime.value = animate ? state.clock.elapsedTime : 0.6;
  });

  return (
    <mesh>
      <icosahedronGeometry args={[0.7, detail]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={CORE_VERTEX_SHADER}
        fragmentShader={CORE_FRAGMENT_SHADER}
      />
    </mesh>
  );
}

function SceneContents({ interactive, reduceMotion, compact, scroll }: SceneContentsProps) {
  const root = useRef<THREE.Group>(null);
  const lattice = useRef<THREE.Mesh>(null);
  const smoothed = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const progress = scroll.get();

    if (reduceMotion) {
      if (root.current) {
        root.current.rotation.set(-0.12 + progress * 0.2, -0.38 + progress * 0.8, 0.03);
        root.current.position.set(0, -progress * 0.3, -progress * 1.2);
      }
      return;
    }

    // Fine pointers drive the sculpture directly. Touch devices get a slow,
    // low-cost auto-sway instead of per-frame pointer raycasting.
    const pointerX = interactive ? state.pointer.x : Math.sin(time * 0.22) * 0.32;
    const pointerY = interactive ? state.pointer.y : Math.cos(time * 0.18) * 0.16;

    smoothed.current.x = THREE.MathUtils.damp(smoothed.current.x, pointerX, 3.4, dt);
    smoothed.current.y = THREE.MathUtils.damp(smoothed.current.y, pointerY, 3.4, dt);

    if (root.current) {
      root.current.rotation.y = -0.3 + smoothed.current.x * 0.58 + time * 0.055 + progress * 0.95;
      root.current.rotation.x = -0.08 - smoothed.current.y * 0.3 + Math.sin(time * 0.4) * 0.04 + progress * 0.24;
      root.current.rotation.z = Math.sin(time * 0.27) * 0.035 + progress * 0.12;
      root.current.position.x = smoothed.current.x * 0.14;
      root.current.position.y = Math.sin(time * 0.62) * 0.07 - progress * 0.32;
      root.current.position.z = -progress * 1.3;
    }

    if (lattice.current) {
      lattice.current.rotation.x = 0.25 + Math.sin(time * 0.12) * 0.14;
      lattice.current.rotation.y = -time * 0.035;
    }
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 5, 6]} intensity={2.4} color="#d6fbff" />
      <pointLight position={[-4, -2, 3]} intensity={30} distance={12} decay={2} color="#7b61ff" />
      <pointLight position={[3, -3, 2]} intensity={18} distance={10} decay={2} color="#49eaff" />

      {/* Self-contained studio lighting: no remote HDR download needed. */}
      <Environment resolution={compact ? 128 : 256} frames={1}>
        <group>
          <Lightformer form="rect" intensity={7} color="#c8fbff" position={[0, 4.5, -4]} scale={[7, 2, 1]} />
          <Lightformer form="rect" intensity={9} color="#7b61ff" position={[-5, 0.5, 1.5]} scale={[2.6, 7, 1]} />
          <Lightformer form="rect" intensity={6} color="#68f0ff" position={[5, -1, 2]} scale={[2.6, 6, 1]} />
          <Lightformer form="ring" intensity={5} color="#ffffff" position={[2.5, 4, 4]} scale={2.4} />
          <Lightformer form="rect" intensity={4} color="#ff9de2" position={[0, -4.5, -3]} scale={[6, 1.6, 1]} />
          <Lightformer form="circle" intensity={6} color="#ffffff" position={[-2.5, 3.5, 3.5]} scale={1.3} />
        </group>
      </Environment>

      <group ref={root} position={[0.05, 0, 0]} scale={compact ? 0.9 : 1}>
        {/* Whisper-quiet wireframe atmosphere */}
        <mesh ref={lattice}>
          <icosahedronGeometry args={[3.08, 1]} />
          <meshBasicMaterial color="#a4f5ff" wireframe transparent opacity={0.05} depthWrite={false} />
        </mesh>

        {/* Cyan orbit + travelling lights */}
        <group rotation={RING_A_ROTATION}>
          <mesh>
            <torusGeometry args={[2.45, 0.011, 10, 220]} />
            <meshBasicMaterial color="#7defff" transparent opacity={0.72} toneMapped={false} />
          </mesh>
          <OrbitDot radius={2.45} speed={0.34} phase={0.4} color="#a8f8ff" size={0.105} animate={!reduceMotion} />
          <OrbitDot radius={2.45} speed={0.34} phase={2.5} color="#ffffff" size={0.06} animate={!reduceMotion} />
          <OrbitDot radius={2.45} speed={0.34} phase={4.4} color="#b39dff" size={0.075} animate={!reduceMotion} />
        </group>

        {/* Violet orbit, crystal and a small piece of chrome */}
        <group rotation={RING_B_ROTATION}>
          <mesh>
            <torusGeometry args={[2.82, 0.008, 10, 240]} />
            <meshBasicMaterial color="#8c77ff" transparent opacity={0.64} toneMapped={false} />
          </mesh>
          <OrbitDot radius={2.82} speed={-0.23} phase={1.1} color="#aa98ff" size={0.12} animate={!reduceMotion} />
          <OrbitDot radius={2.82} speed={-0.23} phase={3.8} color="#9df6ff" size={0.065} animate={!reduceMotion} />
          <mesh position={[-1.9, 1.5, -0.8]} rotation={[0.4, 0.8, 0.2]}>
            <octahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color="#b9c8ff" metalness={0.9} roughness={0.18} envMapIntensity={1.8} />
          </mesh>
          <mesh position={[1.65, 2.05, 0.5]} rotation={[0.9, 0.2, 0.6]}>
            <octahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial
              color="#d9fbff"
              metalness={0.95}
              roughness={0.1}
              envMapIntensity={2.2}
              emissive="#6ff3ff"
              emissiveIntensity={0.35}
            />
          </mesh>
        </group>

        {/* Swirling light dust */}
        <OrbitDust count={compact ? 260 : 720} animate={!reduceMotion} />

        <Float
          speed={reduceMotion ? 0 : 1.5}
          rotationIntensity={reduceMotion ? 0 : 0.22}
          floatIntensity={reduceMotion ? 0 : 0.55}
          floatingRange={[-0.14, 0.14]}
        >
          <group>
            {/* Morphing plasma core, seen through the glass */}
            <AetherCore detail={compact ? 10 : 16} animate={!reduceMotion} />

            {/* Hand-blown glass torus knot */}
            <mesh rotation={[0.4, 0.1, 0.2]}>
              <torusKnotGeometry args={[1.06, 0.35, compact ? 150 : 220, 32, 2, 3]} />
              <MeshTransmissionMaterial
                samples={compact ? 2 : 4}
                resolution={compact ? 256 : 512}
                backside={!compact}
                backsideResolution={compact ? 128 : 256}
                transmission={1}
                thickness={1.25}
                roughness={0.05}
                ior={1.44}
                chromaticAberration={0.26}
                anisotropicBlur={0.22}
                distortion={0.26}
                distortionScale={0.34}
                temporalDistortion={0.06}
                clearcoat={1}
                clearcoatRoughness={0.06}
                attenuationColor="#9cefff"
                attenuationDistance={2.6}
                iridescence={1}
                iridescenceIOR={1.35}
                iridescenceThicknessMinimum={120}
                iridescenceThicknessMaximum={620}
                envMapIntensity={1.45}
                color="#ecfcff"
              />
            </mesh>

            {/* Polished chrome halo that circles the knot */}
            <mesh rotation={[1.02, 0.25, -0.4]}>
              <torusGeometry args={[1.62, 0.03, 20, 200]} />
              <meshPhysicalMaterial
                color="#e9f6ff"
                metalness={1}
                roughness={0.07}
                clearcoat={1}
                clearcoatRoughness={0.05}
                envMapIntensity={2.3}
                iridescence={0.8}
                iridescenceIOR={1.8}
                iridescenceThicknessMinimum={200}
                iridescenceThicknessMaximum={480}
              />
            </mesh>
          </group>
        </Float>
      </group>

      <Sparkles
        count={compact ? 14 : 26}
        scale={[7.4, 6.4, 5]}
        size={compact ? 1.8 : 2.2}
        speed={reduceMotion ? 0 : 0.22}
        opacity={0.48}
        color="#a4f7ff"
        noise={0.4}
      />
    </>
  );
}

/**
 * Lazy-loaded centerpiece. It pauses when scrolled out of view, caps its
 * device pixel ratio, and drops sub-sampling / backside passes on phones.
 */
export default function HeroScene({ active, scroll }: HeroSceneProps) {
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  const reduceMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const compact = !useMediaQuery("(min-width: 768px)");

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={compact ? DPR_MOBILE : DPR_DESKTOP}
      camera={{ position: [0, 0, 8.8], fov: 37, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
      aria-label="Interactive glass sculpture with a glowing morphing core, chrome halo and swirling orbit dust. Move your cursor to shift its perspective."
      role="img"
    >
      <SceneContents
        interactive={finePointer && !reduceMotion}
        reduceMotion={reduceMotion}
        compact={compact}
        scroll={scroll}
      />
    </Canvas>
  );
}
