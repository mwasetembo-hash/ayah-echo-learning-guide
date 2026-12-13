import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

interface QuranSceneProps {
  selectedSurah: number;
  onSelectSurah: (number: number) => void;
}

interface ScenePalette {
  night: string;
  emerald: string;
  brass: string;
  ivory: string;
  glow: string;
}

const COLOR_VARIABLES: Record<keyof ScenePalette, string> = {
  night: "--scene-night",
  emerald: "--scene-emerald",
  brass: "--scene-brass",
  ivory: "--scene-ivory",
  glow: "--scene-glow",
};

function resolveCssColor(variable: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context || !value) throw new Error(`Unable to resolve scene color ${variable}.`);
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const pixel = context.getImageData(0, 0, 1, 1).data;
  return `#${[pixel[0], pixel[1], pixel[2]]
    .map((channel) => (channel ?? 0).toString(16).padStart(2, "0"))
    .join("")}`;
}

function useScenePalette() {
  const [palette, setPalette] = useState<ScenePalette | null>(null);
  useEffect(() => {
    setPalette(
      Object.fromEntries(
        Object.entries(COLOR_VARIABLES).map(([key, variable]) => [key, resolveCssColor(variable)]),
      ) as unknown as ScenePalette,
    );
  }, []);
  return palette;
}

function createStarGeometry(points: number, outer: number, inner: number) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelSegments: 3,
    bevelSize: 0.045,
    bevelThickness: 0.045,
    curveSegments: 2,
  });
}

function SurahLights({
  selectedSurah,
  onSelectSurah,
  palette,
}: QuranSceneProps & { palette: ScenePalette }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const transform = useMemo(() => new THREE.Object3D(), []);
  const selectedColor = useMemo(() => new THREE.Color(palette.ivory), [palette.ivory]);
  const restingColor = useMemo(() => new THREE.Color(palette.brass), [palette.brass]);

  useLayoutEffect(() => {
    if (!mesh.current) return;
    for (let i = 0; i < 114; i += 1) {
      const ring = Math.floor(i / 38);
      const index = i % 38;
      const angle = (index / 38) * Math.PI * 2 + ring * 0.22;
      const radius = 2.02 + ring * 0.43;
      transform.position.set(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.79,
        -0.4 - ring * 0.28 + Math.sin(angle * 2) * 0.2,
      );
      const scale = i + 1 === selectedSurah ? 2.2 : 1;
      transform.scale.setScalar(scale);
      transform.updateMatrix();
      mesh.current.setMatrixAt(i, transform.matrix);
      mesh.current.setColorAt(i, i + 1 === selectedSurah ? selectedColor : restingColor);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [restingColor, selectedColor, selectedSurah, transform]);

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, 114]}
      onClick={(event) => {
        event.stopPropagation();
        if (event.instanceId !== undefined) onSelectSurah(event.instanceId + 1);
      }}
    >
      <icosahedronGeometry args={[0.045, 1]} />
      <meshStandardMaterial color={palette.brass} emissive={palette.brass} emissiveIntensity={0.65} />
    </instancedMesh>
  );
}

function CelestialDust({ color }: { color: string }) {
  const positions = useMemo(() => {
    const values = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i += 1) {
      const angle = i * 2.399963;
      const radius = 2.8 + ((i * 37) % 100) / 24;
      values[i * 3] = Math.cos(angle) * radius;
      values[i * 3 + 1] = Math.sin(angle) * radius * 0.72;
      values[i * 3 + 2] = -2 - ((i * 17) % 50) / 16;
    }
    return values;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.025} transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

function SceneReady() {
  const announced = useRef(false);
  useFrame(({ gl }) => {
    if (announced.current) return;
    announced.current = true;
    gl.domElement.closest("[data-quran-scene]")?.setAttribute("data-scene-ready", "true");
  });
  return null;
}

function World({ selectedSurah, onSelectSurah, palette }: QuranSceneProps & { palette: ScenePalette }) {
  const group = useRef<THREE.Group>(null);
  const reducedMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const frontStar = useMemo(() => createStarGeometry(8, 1.22, 0.61), []);
  const backStar = useMemo(() => createStarGeometry(8, 1.48, 0.73), []);
  useEffect(() => () => {
    frontStar.dispose();
    backStar.dispose();
  }, [backStar, frontStar]);

  useFrame((_, delta) => {
    if (!group.current || reducedMotion) return;
    group.current.rotation.z += Math.min(delta, 0.05) * 0.025;
  });

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} color={palette.ivory} />
      <pointLight position={[-4, -1, 3]} intensity={18} color={palette.glow} distance={10} />
      <Environment>
        <Lightformer intensity={2} position={[0, 5, 2]} scale={[10, 10, 1]} color={palette.ivory} />
        <Lightformer
          intensity={1.5}
          position={[-5, 1, 1]}
          rotation-y={Math.PI / 2}
          scale={[16, 2, 1]}
          color={palette.glow}
        />
      </Environment>
      <CelestialDust color={palette.ivory} />
      <group ref={group} rotation={[-0.12, 0.08, 0]}>
        <SurahLights selectedSurah={selectedSurah} onSelectSurah={onSelectSurah} palette={palette} />
        <mesh geometry={backStar} position={[0, 0, -0.2]} rotation={[0, 0, Math.PI / 8]}>
          <meshStandardMaterial color={palette.emerald} metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh geometry={frontStar}>
          <meshStandardMaterial
            color={palette.brass}
            metalness={0.78}
            roughness={0.24}
            emissive={palette.brass}
            emissiveIntensity={0.08}
          />
        </mesh>
        <mesh position={[0, 0, 0.24]}>
          <torusGeometry args={[0.48, 0.025, 12, 80]} />
          <meshStandardMaterial color={palette.ivory} metalness={0.7} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, -0.55]} rotation={[0.35, 0.1, 0]}>
          <torusGeometry args={[1.75, 0.012, 8, 120]} />
          <meshBasicMaterial color={palette.brass} transparent opacity={0.6} />
        </mesh>
      </group>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 1.7}
        minAzimuthAngle={-0.45}
        maxAzimuthAngle={0.45}
        dampingFactor={0.08}
        enableDamping
      />
      <SceneReady />
    </>
  );
}

export function QuranScene(props: QuranSceneProps) {
  const palette = useScenePalette();
  return (
    <div className="quran-scene" data-quran-scene data-scene-ready="false">
      <div className="scene-fallback" aria-hidden="true" />
      {palette ? (
        <Canvas
          aria-label="Interactive three-dimensional constellation of 114 surah lights around a geometric star"
          camera={{ position: [0, 0.2, 7.3], fov: 46, near: 0.1, far: 50 }}
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <World {...props} palette={palette} />
        </Canvas>
      ) : null}
      <div className="scene-caption">
        <span className="scene-live-dot" />
        Drag to explore · Select a surah light
      </div>
    </div>
  );
}
