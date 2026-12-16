import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  useGLTF,
} from "@react-three/drei";
import {
  Bloom,
  EffectComposer,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import {
  LIGHTING_MOODS,
  PAINTS,
  type CameraShotKey,
  type LightingMood,
  type LightingMoodKey,
  type PaintKey,
} from "../data/porscheData";

const MODEL_URL = "/models/porsche-911.glb";

interface StudioLightStripProps {
  mood: LightingMood;
  reducedMotion: boolean;
}

/** Living Stuttgart overhead studio softbox strips that glide across the clearcoat */
function StudioLightRig({ mood, reducedMotion }: StudioLightStripProps) {
  const sweepStripRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!sweepStripRef.current || reducedMotion) return;
    sweepStripRef.current.position.z += delta * 1.1;
    if (sweepStripRef.current.position.z > 7) {
      sweepStripRef.current.position.z = -7;
    }
    sweepStripRef.current.position.y =
      4.9 + Math.sin(state.clock.elapsedTime * 0.6) * 0.25;
  });

  return (
    <Environment resolution={256} frames={reducedMotion ? 1 : Infinity}>
      {/* Wide diffused overhead Stuttgart studio scrim bank */}
      <Lightformer
        form="rect"
        intensity={2.6}
        color={mood.ceilingColor}
        scale={[12, 3.2, 1]}
        position={[0, 5.8, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />

      {/* Crisp dual longitudinal overhead specular ribbons */}
      <Lightformer
        form="rect"
        intensity={4.2}
        color={mood.keyColor}
        scale={[14, 0.55, 1]}
        position={[0, 5.1, 1.55]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={3.6}
        color={mood.keyColor}
        scale={[14, 0.5, 1]}
        position={[0, 5.1, -1.55]}
        rotation={[Math.PI / 2, 0, 0]}
      />

      {/* Animated gliding overhead studio strip for liquid-metal fender highlights */}
      <group ref={sweepStripRef} position={[0, 4.9, -4]}>
        <Lightformer
          form="rect"
          intensity={3.4}
          color={mood.keyColor}
          scale={[0.9, 9, 1]}
          rotation={[Math.PI / 2, 0, Math.PI / 2]}
        />
      </group>

      {/* Low grazing left & right side light tunnels to sculpt wheel arches & doors */}
      <Lightformer
        form="rect"
        intensity={2.6}
        color={mood.fillColor}
        scale={[10, 1.1, 1]}
        position={[6.5, 1.45, 1.2]}
        rotation={[0, -Math.PI / 2.2, 0]}
      />
      <Lightformer
        form="rect"
        intensity={2.1}
        color={mood.fillColor}
        scale={[10, 1.0, 1]}
        position={[-6.5, 1.45, -1.0]}
        rotation={[0, Math.PI / 2.2, 0]}
      />

      {/* Subtle sculptural rim ring separating dark finishes from obsidian backdrop */}
      <Lightformer
        form="ring"
        intensity={2.4}
        color={mood.rimColor}
        scale={4.8}
        position={[0, 1.85, -7.2]}
      />
      <Lightformer
        form="circle"
        intensity={1.5}
        color={mood.fillColor}
        scale={5.5}
        position={[0, 1.6, 7.5]}
        rotation={[0, Math.PI, 0]}
      />
    </Environment>
  );
}

interface ShotConfig {
  camPos: [number, number, number];
  lookAt: [number, number, number];
  carRotY?: number;
}

const CAMERA_PRESETS: Record<Exclude<CameraShotKey, "scroll">, ShotConfig> = {
  front: {
    camPos: [2.5, 1.18, 4.85],
    lookAt: [0, 0.56, 0.12],
    carRotY: 0.42,
  },
  profile: {
    camPos: [0.0, 1.1, 5.25],
    lookAt: [0, 0.58, 0],
    carRotY: 1.57,
  },
  rear: {
    camPos: [-2.1, 1.28, 4.75],
    lookAt: [0, 0.58, -0.15],
    carRotY: 3.68,
  },
  wheel: {
    camPos: [2.35, 0.68, 2.75],
    lookAt: [0.65, 0.44, 0.4],
    carRotY: 0.92,
  },
};

interface PorscheRigProps {
  paintKey: PaintKey;
  weissach: boolean;
  cameraShot: CameraShotKey;
  scrollProgressRef: MutableRefObject<number>;
  dragOffsetRef: MutableRefObject<number>;
  autoSpin: boolean;
  reducedMotion: boolean;
}

function PorscheGLBModel({
  paintKey,
  weissach,
  cameraShot,
  scrollProgressRef,
  dragOffsetRef,
  autoSpin,
  reducedMotion,
}: PorscheRigProps) {
  const { scene } = useGLTF(MODEL_URL);
  const rigRef = useRef<THREE.Group>(null);
  const smoothRotRef = useRef(0.58);
  const autoAngleRef = useRef(0);
  const smoothLookAtRef = useRef(new THREE.Vector3(0, 0.58, 0));

  const targetCamVec = useMemo(() => new THREE.Vector3(), []);
  const targetLookVec = useMemo(() => new THREE.Vector3(), []);
  const targetPaintColor = useMemo(() => new THREE.Color(), []);
  const targetChromeColor = useMemo(() => new THREE.Color(), []);
  const targetRimColor = useMemo(() => new THREE.Color(), []);

  // Cached material buckets for silky per-frame color/finish interpolation
  const matRefs = useRef<{
    paint: THREE.MeshPhysicalMaterial[];
    chrome: THREE.MeshPhysicalMaterial[];
    rim: THREE.MeshPhysicalMaterial[];
  }>({ paint: [], chrome: [], rim: [] });

  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  // Auto-normalize GLB scale, ground contact, and categorize materials once
  useLayoutEffect(() => {
    clonedScene.position.set(0, 0, 0);
    clonedScene.rotation.set(0, 0, 0);
    clonedScene.scale.set(1, 1, 1);
    clonedScene.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxHoriz = Math.max(size.x, size.z, 0.001);
    clonedScene.scale.setScalar(4.65 / maxHoriz);
    clonedScene.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3().setFromObject(clonedScene);
    const scaledCenter = new THREE.Vector3();
    scaledBox.getCenter(scaledCenter);
    clonedScene.position.set(
      -scaledCenter.x,
      -scaledBox.min.y + 0.004,
      -scaledCenter.z
    );

    const paintMats: THREE.MeshPhysicalMaterial[] = [];
    const chromeMats: THREE.MeshPhysicalMaterial[] = [];
    const rimMats: THREE.MeshPhysicalMaterial[] = [];
    const seen = new Set<THREE.Material>();

    clonedScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const rawMat of mats) {
        if (!rawMat || seen.has(rawMat)) continue;
        seen.add(rawMat);
        const name = (rawMat.name || "").toLowerCase();
        const mat = rawMat as THREE.MeshPhysicalMaterial;

        if (name === "paint" || name.includes("body") || name.includes("carpaint")) {
          mat.clearcoat = 1;
          mat.clearcoatRoughness = 0.045;
          mat.envMapIntensity = 2.15;
          if ("aoMapIntensity" in mat) mat.aoMapIntensity = 2.0;
          paintMats.push(mat);
        } else if (name.includes("chrome")) {
          mat.envMapIntensity = 1.9;
          chromeMats.push(mat);
        } else if (name.includes("rim")) {
          mat.metalness = 0.94;
          mat.envMapIntensity = 1.85;
          rimMats.push(mat);
        } else if (name.includes("glass")) {
          mat.color.set("#080b10");
          mat.metalness = 0.9;
          mat.roughness = 0.04;
          mat.clearcoat = 1;
          mat.transparent = true;
          mat.opacity = 0.44;
          mat.envMapIntensity = 2.2;
          mat.needsUpdate = true;
        } else if (name.includes("tire")) {
          mat.color.set("#0f1115");
          mat.roughness = 0.82;
          mat.metalness = 0.06;
          mat.needsUpdate = true;
        } else if (name.includes("plastic")) {
          mat.color.set("#15171c");
          mat.roughness = 0.55;
          mat.metalness = 0.25;
          mat.needsUpdate = true;
        } else if (name.includes("light") && !name.includes("refraction")) {
          if (mat.map) mat.emissiveMap = mat.map;
          mat.emissive = new THREE.Color("#ffeed8");
          mat.emissiveIntensity = 2.35;
          mat.toneMapped = false;
          mat.needsUpdate = true;
        }
      }
    });

    matRefs.current = { paint: paintMats, chrome: chromeMats, rim: rimMats };
  }, [clonedScene]);

  // Reset drag offset cleanly when user clicks a named camera preset
  useEffect(() => {
    if (cameraShot !== "scroll") {
      dragOffsetRef.current = 0;
    }
  }, [cameraShot, dragOffsetRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const damp = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.2);
    const matDamp = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.0);

    // 1. Liquid-lacquer smooth PBR paint & Weissach finish interpolation
    const paint = PAINTS[paintKey];
    targetPaintColor.set(paint.hex);
    const targetRoughness = Math.max(0.06, paint.roughness * 0.65);

    for (const mat of matRefs.current.paint) {
      mat.color.lerp(targetPaintColor, matDamp);
      mat.metalness += (paint.metalness - mat.metalness) * matDamp;
      mat.roughness += (targetRoughness - mat.roughness) * matDamp;
    }

    targetChromeColor.set(weissach ? "#181b22" : "#eef2f8");
    for (const mat of matRefs.current.chrome) {
      mat.color.lerp(targetChromeColor, matDamp);
      mat.metalness += ((weissach ? 0.68 : 1.0) - mat.metalness) * matDamp;
      mat.roughness += ((weissach ? 0.28 : 0.12) - mat.roughness) * matDamp;
    }

    targetRimColor.set(weissach ? "#1c1f27" : "#d5dae2");
    for (const mat of matRefs.current.rim) {
      mat.color.lerp(targetRimColor, matDamp);
      mat.roughness += ((weissach ? 0.3 : 0.14) - mat.roughness) * matDamp;
    }

    // 2. Car turntable rotation & 3-Act cinematic camera choreography
    if (autoSpin && !reducedMotion && cameraShot === "scroll") {
      autoAngleRef.current += dt * 0.22;
    }

    const pointerX = reducedMotion ? 0 : state.pointer.x * 0.14;
    const pointerY = reducedMotion ? 0 : state.pointer.y * 0.06;

    let targetRotY: number;

    if (cameraShot === "scroll") {
      const p = scrollProgressRef.current;
      targetRotY = 0.56 + p * Math.PI * 2 + dragOffsetRef.current + autoAngleRef.current + pointerX;

      // 3-Act director camera glide across scroll progress 0 -> 1
      const act1X = 2.0 * (1 - Math.min(1, p * 2.2));
      const act3X = -1.65 * Math.max(0, (p - 0.55) / 0.45);
      const camX = act1X + act3X;
      const camY = 1.32 - Math.sin(p * Math.PI) * 0.24 + pointerY;
      const camZ = 5.75 - Math.sin(p * Math.PI) * 0.62;

      targetCamVec.set(camX, camY, camZ);
      targetLookVec.set(0, 0.58, (0.5 - p) * 0.22);
    } else {
      const preset = CAMERA_PRESETS[cameraShot];
      targetRotY = (preset.carRotY ?? 0.58) + dragOffsetRef.current + pointerX * 0.65;
      targetCamVec.set(
        preset.camPos[0],
        preset.camPos[1] + pointerY,
        preset.camPos[2]
      );
      targetLookVec.set(preset.lookAt[0], preset.lookAt[1], preset.lookAt[2]);
    }

    smoothRotRef.current += (targetRotY - smoothRotRef.current) * damp;
    if (rigRef.current) {
      rigRef.current.rotation.y = smoothRotRef.current;
    }

    state.camera.position.lerp(targetCamVec, damp);
    smoothLookAtRef.current.lerp(targetLookVec, damp);
    state.camera.lookAt(smoothLookAtRef.current);
  });

  return (
    <group ref={rigRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

function LoadingRing() {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.z += delta * 1.5;
  });
  return (
    <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <ringGeometry args={[1.65, 1.71, 64, 1, 0, Math.PI * 1.4]} />
      <meshBasicMaterial color="#c8102e" />
    </mesh>
  );
}

interface Porsche3DStageProps {
  paintKey: PaintKey;
  weissach: boolean;
  lightingMood: LightingMoodKey;
  cameraShot: CameraShotKey;
  scrollProgressRef: MutableRefObject<number>;
  autoSpin: boolean;
  reducedMotion: boolean;
}

export function Porsche3DStage({
  paintKey,
  weissach,
  lightingMood,
  cameraShot,
  scrollProgressRef,
  autoSpin,
  reducedMotion,
}: Porsche3DStageProps) {
  const dragOffsetRef = useRef(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  const mood = LIGHTING_MOODS[lightingMood];

  return (
    <div
      className="relative h-full w-full cursor-grab active:cursor-grabbing select-none"
      onPointerDown={(e) => {
        draggingRef.current = true;
        lastXRef.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        dragOffsetRef.current += dx * 0.0085;
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
      onPointerLeave={() => {
        draggingRef.current = false;
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [2.0, 1.32, 5.75], fov: 32 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: mood.exposure,
        }}
      >
        <color attach="background" args={[mood.bg]} />
        <fog attach="fog" args={[mood.fog, 10, 24]} />

        {/* Architectural key + rim studio lights */}
        <ambientLight intensity={0.22} color={mood.fillColor} />
        <spotLight
          position={[4.2, 8.8, 5.2]}
          angle={0.36}
          penumbra={0.85}
          intensity={2.6}
          color={mood.keyColor}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0001}
        />
        <spotLight
          position={[-5.5, 4.5, -6.0]}
          angle={0.5}
          penumbra={1}
          intensity={1.8}
          color={mood.rimColor}
        />
        <directionalLight position={[-6, 3.5, 4]} intensity={0.7} color={mood.fillColor} />

        {/* Living Automotive Studio Lightformers */}
        <StudioLightRig mood={mood} reducedMotion={reducedMotion} />

        {/* Real Porsche 911 GLB with Liquid PBR Transitions */}
        <Suspense fallback={<LoadingRing />}>
          <PorscheGLBModel
            paintKey={paintKey}
            weissach={weissach}
            cameraShot={cameraShot}
            scrollProgressRef={scrollProgressRef}
            dragOffsetRef={dragOffsetRef}
            autoSpin={autoSpin}
            reducedMotion={reducedMotion}
          />
        </Suspense>

        {/* Grounded Studio Contact Shadows */}
        <ContactShadows
          position={[0, 0.007, 0]}
          opacity={0.82}
          scale={8.2}
          blur={1.75}
          far={2.6}
          color="#000000"
        />

        {/* Dual Architectural Turntable Hairline Rings */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[2.92, 2.948, 128]} />
          <meshBasicMaterial
            color={weissach ? "#c8102e" : "#444a58"}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
          <ringGeometry args={[3.45, 3.465, 128]} />
          <meshBasicMaterial color="#252932" />
        </mesh>

        {/* High-Res Brushed Basalt Mirror Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[48, 48]} />
          <MeshReflectorMaterial
            blur={[300, 90]}
            resolution={1024}
            mixBlur={0.9}
            mixStrength={1.85}
            roughness={0.8}
            depthScale={0.9}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.45}
            color={mood.floorColor}
            metalness={0.62}
            mirror={0.55}
          />
        </mesh>

        {/* Cinema Film Post-Processing */}
        <EffectComposer multisampling={4}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.25}
            intensity={0.48}
            radius={0.58}
          />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette eskil={false} offset={0.22} darkness={0.48} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
