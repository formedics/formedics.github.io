import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BALTICS, MAP_COLOR, PULSE_COLOR } from "@/lib/baltics";
import { MAP_CITIES, MAP_DOTS } from "@/lib/baltic-map";

/**
 * "Baltic network": a tilted dot-matrix map of Lithuania, Latvia and Estonia.
 * All three countries share one colour. A single blue pulse tours the capitals:
 * it starts in Vilnius, rolls out over Lithuania, runs along the arc to Riga,
 * then to Tallinn, and back to Vilnius. Regional hubs feed into their capital.
 * The whole plate can be dragged (mouse) and sways with the pointer.
 */

const SCALE = 2.45; // map units (normalised to 1) -> scene units
const WHITE = new THREE.Color("#ffffff");
const BASE = new THREE.Color(MAP_COLOR);
const PULSE = new THREE.Color(PULSE_COLOR);
/** In pulse order; the index is also the country index used in the map data. */
const CAPITALS = ["Vilnius", "Riga", "Tallinn"] as const;
const HUBS = ["Kaunas", "Klaipėda", "Daugavpils", "Liepāja", "Tartu", "Pärnu"] as const;

type CityName = keyof typeof MAP_CITIES;

/** Map coordinates (x east, y north) -> scene (x east, y up, z south). */
function cityPos(name: CityName) {
  const [x, y] = MAP_CITIES[name];
  return new THREE.Vector3(x * SCALE, 0, -y * SCALE);
}

/** The pulse tour: seconds per capital, of which the last part is spent travelling to the next one. */
const STEP = 3;
const TRAVEL = 1.3;
const TOUR = STEP * CAPITALS.length;
/** Seconds the wave needs to roll from a capital to the far edge of its country. */
const SPREAD = 1.5;

/** Seconds since the pulse last reached capital `i` (Vilnius is reached at t = 0). */
const sincePulse = (t: number, i: number) => (((t - i * STEP) % TOUR) + TOUR) % TOUR;
/** How lit a capital is: a quick attack, then a slow fade while the pulse moves on. */
const pulseHeat = (since: number) => Math.min(1, since / 0.18) * Math.exp(-Math.max(0, since - 0.9) / 0.6);

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Soft radial halo sprite texture. */
function useGlowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.25, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

/** Shared "which country is hovered" state, read inside useFrame without re-renders. */
type Hover = React.MutableRefObject<number>;
/** DOM pills rendered outside the canvas; the scene projects capital positions onto them each frame. */
type LabelRefs = React.MutableRefObject<(HTMLDivElement | null)[]>;

/** Tilted plate: idle sway, pointer parallax, mouse drag with inertia. */
function Rig({ children }: { children: React.ReactNode }) {
  const tiltGroup = useRef<THREE.Group>(null);
  const yawGroup = useRef<THREE.Group>(null);
  const { gl } = useThree();

  const s = useRef({
    tilt: 1.0,
    tiltTarget: 1.0,
    yaw: 0,
    yawTarget: 0,
    velYaw: 0,
    velTilt: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    px: 0,
    py: 0,
  });

  useEffect(() => {
    const el = gl.domElement;
    const st = s.current;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return; // touch keeps scrolling the page
      st.dragging = true;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.velYaw = 0;
      st.velTilt = 0;
      el.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      st.px = ((e.clientX - r.left) / r.width) * 2 - 1;
      st.py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!st.dragging) return;
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.yawTarget += dx * 0.006;
      st.tiltTarget = clamp(st.tiltTarget + dy * 0.005, 0.45, 1.4);
      st.velYaw = dx * 0.006;
      st.velTilt = dy * 0.005;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
    };
    const onUp = () => {
      st.dragging = false;
      el.style.cursor = "grab";
    };
    const onLeave = () => {
      st.dragging = false;
      st.px = 0;
      st.py = 0;
      el.style.cursor = "grab";
    };

    el.style.cursor = "grab";
    el.style.touchAction = "pan-y";
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.style.cursor = "";
      el.style.touchAction = "";
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [gl]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const st = s.current;
    const t = clock.getElapsedTime();

    if (!st.dragging) {
      st.yawTarget += st.velYaw;
      st.tiltTarget = clamp(st.tiltTarget + st.velTilt, 0.45, 1.4);
      const decay = Math.exp(-3.5 * delta);
      st.velYaw *= decay;
      st.velTilt *= decay;
      // drift back toward a gentle idle sway
      st.yawTarget += (Math.sin(t * 0.22) * 0.22 - st.yawTarget) * (1 - Math.exp(-0.35 * delta));
      st.tiltTarget += (1.0 - st.tiltTarget) * (1 - Math.exp(-0.25 * delta));
    }

    const ease = 1 - Math.exp(-6 * delta);
    st.yaw += (st.yawTarget - st.px * 0.16 - st.yaw) * ease;
    st.tilt += (st.tiltTarget + st.py * 0.1 - st.tilt) * ease;

    if (tiltGroup.current) tiltGroup.current.rotation.x = st.tilt;
    if (yawGroup.current) yawGroup.current.rotation.y = st.yaw;
  });

  return (
    <group ref={tiltGroup} position={[0, -0.12, 0]}>
      <group ref={yawGroup}>{children}</group>
    </group>
  );
}

/** Soft glass plate under the map so the scene reads as grounded without a box. */
function Plate() {
  const uniforms = useMemo(() => ({ uColor: { value: new THREE.Color("#dff6f7") } }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={-0.04} renderOrder={-2}>
      <circleGeometry args={[3.2, 96]} />
      <shaderMaterial
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColor;
          varying vec2 vUv;
          void main() {
            float r = length(vUv - 0.5) * 2.0;
            float a = (1.0 - smoothstep(0.35, 1.0, r)) * 0.55;
            // faint latitude rings
            float ring = smoothstep(0.985, 1.0, abs(sin(r * 18.0))) * 0.08 * (1.0 - r);
            gl_FragColor = vec4(uColor + ring, a + ring);
          }
        `}
      />
    </mesh>
  );
}

/** The dot-matrix landmass. Instanced spheres; the blue wave rolls over a country when the pulse reaches its capital. */
function Dots({ hover }: { hover: Hover }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = MAP_DOTS.length / 3;

  const data = useMemo(() => {
    const x = new Float32Array(count);
    const z = new Float32Array(count);
    const country = new Uint8Array(count);
    const dist = new Float32Array(count);
    const capitals = CAPITALS.map(cityPos);
    for (let i = 0; i < count; i++) {
      const px = (MAP_DOTS[i * 3] ?? 0) * SCALE;
      const pz = -(MAP_DOTS[i * 3 + 1] ?? 0) * SCALE;
      const c = MAP_DOTS[i * 3 + 2] ?? 0;
      const cap = capitals[c] ?? capitals[0]!;
      x[i] = px;
      z[i] = pz;
      country[i] = c;
      dist[i] = Math.hypot(px - cap.x, pz - cap.z);
    }
    // distances as a share of the country's reach, so every wave takes equally long
    const reach = CAPITALS.map((_, c) => dist.reduce((max, d, i) => (country[i] === c ? Math.max(max, d) : max), 0));
    for (let i = 0; i < count; i++) dist[i] = (dist[i] ?? 0) / (reach[country[i] ?? 0] || 1);
    return { x, z, country, dist };
  }, [count]);

  const palette = useMemo(
    () => ({
      base: BASE.clone().lerp(WHITE, 0.2),
      bright: BASE.clone().lerp(WHITE, 0.05),
      pulse: PULSE.clone(),
    }),
    [],
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const t = clock.getElapsedTime();
    const h = hover.current;
    const fronts = CAPITALS.map((_, c) => sincePulse(t, c) / SPREAD);
    for (let i = 0; i < count; i++) {
      const c = data.country[i] ?? 0;
      const d = data.dist[i] ?? 0;
      const px = data.x[i] ?? 0;
      const pz = data.z[i] ?? 0;
      const behind = (fronts[c] ?? 0) - d; // > 0 once the wave has passed this dot
      const crest = Math.exp(-((behind / 0.14) ** 2));
      const tint = behind > 0 ? Math.exp(-behind / 0.45) : crest;
      const swell = Math.sin(px * 1.5 + t * 0.7) * Math.cos(pz * 1.2 - t * 0.5);
      const lift = h === c ? 0.06 : 0;
      dummy.position.set(px, crest * 0.14 + swell * 0.025 + lift, pz);
      dummy.scale.setScalar(1 + crest * 0.5 + tint * 0.2 + (h === c ? 0.2 : 0));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      tmp.copy(palette.base).lerp(palette.bright, h === c ? 0.55 : 0).lerp(palette.pulse, tint * 0.9);
      m.setColorAt(i, tmp);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[0.03, 12, 12]} />
      <meshStandardMaterial roughness={0.35} metalness={0.2} envMapIntensity={0.9} />
    </instancedMesh>
  );
}

/** Arc between two cities, rising with their distance. */
function useArc(from: CityName, to: CityName, lift: number) {
  return useMemo(() => {
    const a = cityPos(from);
    const b = cityPos(to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y += a.distanceTo(b) * lift;
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  }, [from, to, lift]);
}

const ARC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

/** Quiet link between a capital and a regional hub, with a small light packet in each direction. */
function HubLink({ from, to, country, lift, speed, hover }: { from: CityName; to: CityName; country: number; lift: number; speed: number; hover: Hover }) {
  const curve = useArc(from, to, lift);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uSpeed: { value: speed }, uBoost: { value: 0 }, uColor: { value: BASE } }), [speed]);
  const packets = useRef<THREE.Group>(null);

  useFrame(({ clock }, rawDelta) => {
    const t = clock.getElapsedTime();
    uniforms.uTime.value = t;
    uniforms.uBoost.value += ((hover.current === country ? 1 : 0) - uniforms.uBoost.value) * Math.min(1, rawDelta * 6);
    packets.current?.children.forEach((child, i) => {
      const dir = i % 2 === 0 ? 1 : -1;
      const u = (((t * speed * 0.85 * dir + i * 0.37) % 1) + 1) % 1;
      curve.getPointAt(u, child.position);
    });
  });

  return (
    <group>
      <mesh renderOrder={2}>
        <tubeGeometry args={[curve, 72, 0.008, 8, false]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={ARC_VERTEX}
          fragmentShader={/* glsl */ `
            uniform float uTime, uSpeed, uBoost;
            uniform vec3 uColor;
            varying vec2 vUv;
            void main() {
              float p = fract(vUv.x - uTime * uSpeed);
              float head = smoothstep(0.0, 0.05, p) * (1.0 - smoothstep(0.05, 0.4, p));
              gl_FragColor = vec4(uColor + head * 0.2, 0.3 + head * 0.4 + uBoost * 0.3);
            }
          `}
        />
      </mesh>
      <group ref={packets}>
        {[0, 1].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.018, 12, 12]} />
            <meshBasicMaterial color={MAP_COLOR} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** One leg of the pulse tour: a calm arc that the blue pulse runs along from capital `leg` to the next one. */
function PulseArc({ leg, lift }: { leg: number; lift: number }) {
  const curve = useArc(CAPITALS[leg]!, CAPITALS[(leg + 1) % CAPITALS.length]!, lift);
  const uniforms = useMemo(() => ({ uHead: { value: -1 }, uBase: { value: BASE }, uPulse: { value: PULSE } }), []);
  const packet = useRef<THREE.Group>(null);
  const glow = useGlowTexture();

  useFrame(({ clock }) => {
    // leaves TRAVEL seconds before the next capital's turn; beyond 1 the tail is still fading out
    const head = (sincePulse(clock.getElapsedTime(), leg) - (STEP - TRAVEL)) / TRAVEL;
    uniforms.uHead.value = head;
    const g = packet.current;
    if (!g) return;
    g.visible = head >= 0 && head <= 1;
    if (g.visible) curve.getPointAt(head, g.position);
  });

  return (
    <group>
      <mesh renderOrder={2}>
        <tubeGeometry args={[curve, 96, 0.016, 8, false]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={uniforms}
          vertexShader={ARC_VERTEX}
          fragmentShader={/* glsl */ `
            uniform float uHead;
            uniform vec3 uBase, uPulse;
            varying vec2 vUv;
            void main() {
              float behind = uHead - vUv.x;
              float lit = behind < 0.0 ? 0.0 : exp(-behind / 0.3);
              gl_FragColor = vec4(mix(uBase, uPulse, lit), 0.35 + lit * 0.6);
            }
          `}
        />
      </mesh>
      <group ref={packet} visible={false}>
        <mesh renderOrder={3}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={PULSE_COLOR} toneMapped={false} />
        </mesh>
        {glow && (
          <sprite scale={[0.5, 0.5, 1]} renderOrder={3}>
            <spriteMaterial map={glow} color={PULSE_COLOR} transparent depthWrite={false} opacity={0.8} />
          </sprite>
        )}
      </group>
    </group>
  );
}

/** Capital: glass core, light pillar, ground rings and HTML label; turns blue and sends out rings while the pulse is here. */
function Capital({ name, country, hover, labels }: { name: CityName; country: number; hover: Hover; labels: LabelRefs }) {
  const pos = useMemo(() => cityPos(name), [name]);
  const glow = useGlowTexture();
  const rings = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>>(null);
  const halo = useRef<THREE.Sprite>(null);
  const light = useRef<THREE.PointLight>(null);
  const anchor = useRef<THREE.Object3D>(null);
  const hot = useRef(false);
  const hotShown = useRef<boolean | null>(null);
  const litShown = useRef<boolean | null>(null);
  const v = useMemo(() => new THREE.Vector3(), []);

  // one colour instance per capital, shared by its pillar and copied to its materials each frame
  const color = useMemo(() => BASE.clone(), []);
  const pillarUniforms = useMemo(() => ({ uColor: { value: color }, uBoost: { value: 0 } }), [color]);

  useFrame(({ clock, camera, size }, rawDelta) => {
    const t = clock.getElapsedTime();
    const since = sincePulse(t, country);
    const heat = pulseHeat(since);
    color.copy(BASE).lerp(PULSE, heat);

    rings.current?.children.forEach((child, i) => {
      const r = child as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
      const phase = (since - i * 0.45) / 1.6;
      r.visible = phase > 0 && phase < 1;
      r.scale.setScalar(0.25 + phase * 1.6);
      r.material.opacity = (1 - phase) * 0.7;
    });
    const want = hot.current ? 1 : 0;
    pillarUniforms.uBoost.value += (want - pillarUniforms.uBoost.value) * Math.min(1, rawDelta * 6);
    if (core.current) {
      core.current.scale.setScalar(1 + heat * 0.35 + pillarUniforms.uBoost.value * 0.25);
      core.current.material.color.copy(color);
      core.current.material.emissive.copy(color);
    }
    if (halo.current) {
      halo.current.material.color.copy(color);
      halo.current.scale.setScalar(0.8 + heat * 0.7);
    }
    light.current?.color.copy(color);

    // project the label anchor into the overlay
    const el = labels.current[country];
    if (el && anchor.current) {
      anchor.current.getWorldPosition(v).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      // whole-pixel offsets keep the pill text crisp (fractional transforms get resampled)
      el.style.transform = `translate(${Math.round(x - el.offsetWidth / 2)}px, ${Math.round(y - el.offsetHeight / 2)}px)`;
      el.style.opacity = v.z < 1 ? "1" : "0";
      if (hot.current !== hotShown.current) {
        hotShown.current = hot.current;
        el.dataset["hot"] = hot.current ? "1" : "0";
      }
      const lit = heat > 0.4;
      if (lit !== litShown.current) {
        litShown.current = lit;
        el.dataset["pulse"] = lit ? "1" : "0";
      }
    }
  });

  return (
    <group position={pos}>
      {/* hit area */}
      <mesh
        visible={false}
        onPointerOver={() => {
          hover.current = country;
          hot.current = true;
        }}
        onPointerOut={() => {
          if (hover.current === country) hover.current = -1;
          hot.current = false;
        }}
      >
        <sphereGeometry args={[0.42, 8, 8]} />
      </mesh>

      <mesh ref={core} position-y={0.08}>
        <sphereGeometry args={[0.085, 32, 32]} />
        <meshPhysicalMaterial
          color={MAP_COLOR}
          emissive={MAP_COLOR}
          emissiveIntensity={1.4}
          roughness={0.1}
          metalness={0.3}
          clearcoat={1}
          clearcoatRoughness={0.1}
          toneMapped={false}
        />
      </mesh>
      {glow && (
        <sprite ref={halo} position-y={0.08}>
          <spriteMaterial map={glow} color={MAP_COLOR} transparent depthWrite={false} opacity={0.6} />
        </sprite>
      )}
      <pointLight ref={light} position-y={0.3} intensity={2.5} distance={2.2} color={MAP_COLOR} />

      {/* light pillar */}
      <mesh position-y={0.62} renderOrder={1}>
        <cylinderGeometry args={[0.012, 0.045, 1.1, 16, 1, true]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          uniforms={pillarUniforms}
          vertexShader={/* glsl */ `
            varying vec2 vUv;
            void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
          `}
          fragmentShader={/* glsl */ `
            uniform vec3 uColor; uniform float uBoost;
            varying vec2 vUv;
            void main() {
              float a = pow(1.0 - vUv.y, 1.6) * (0.55 + uBoost * 0.45);
              gl_FragColor = vec4(uColor + uBoost * 0.25, a);
            }
          `}
        />
      </mesh>

      {/* expanding ground rings */}
      <group ref={rings} rotation-x={-Math.PI / 2} position-y={0.005}>
        {[0, 1].map((i) => (
          <mesh key={i} visible={false}>
            <ringGeometry args={[0.3, 0.325, 64]} />
            <meshBasicMaterial color={PULSE_COLOR} transparent depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>

      <object3D ref={anchor} position-y={1.2} />
    </group>
  );
}

/** Regional hub: small node tied to its capital. */
function Hub({ name }: { name: CityName }) {
  const pos = useMemo(() => cityPos(name), [name]);
  const ring = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>>(null);
  const seed = useMemo(() => name.length * 0.37, [name]);

  useFrame(({ clock }) => {
    const r = ring.current;
    if (!r) return;
    const phase = ((clock.getElapsedTime() * 0.5 + seed) % 1 + 1) % 1;
    r.scale.setScalar(0.3 + phase * 1.1);
    r.material.opacity = (1 - phase) * 0.4;
  });

  return (
    <group position={pos}>
      <mesh position-y={0.04}>
        <sphereGeometry args={[0.045, 20, 20]} />
        <meshStandardMaterial color={MAP_COLOR} emissive={MAP_COLOR} emissiveIntensity={1.2} roughness={0.2} toneMapped={false} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position-y={0.005}>
        <ringGeometry args={[0.16, 0.175, 48]} />
        <meshBasicMaterial color={MAP_COLOR} transparent depthWrite={false} opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Slow drifting motes for depth around the plate. */
function Motes() {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const n = 120;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 2.2 + Math.random() * 2.2;
      const a = Math.random() * Math.PI * 2;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = Math.random() * 2.2 - 0.4;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);
  useFrame((_, rawDelta) => {
    if (points.current) points.current.rotation.y += Math.min(rawDelta, 0.05) * 0.03;
  });
  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#22b8c4" transparent opacity={0.35} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function Scene({ labels }: { labels: LabelRefs }) {
  const hover = useRef(-1);

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 8, 5]} intensity={1.3} />
      <pointLight position={[-4, 3, 2]} intensity={10} color="#22b8c4" />
      <pointLight position={[4, 2, -3]} intensity={8} color="#2f56c9" />

      <Rig>
        <Plate />
        <Dots hover={hover} />

        {/* the pulse tour: Vilnius -> Riga -> Tallinn -> Vilnius */}
        <PulseArc leg={0} lift={0.42} />
        <PulseArc leg={1} lift={0.42} />
        <PulseArc leg={2} lift={0.5} />

        {/* hub feeders */}
        <HubLink from="Vilnius" to="Kaunas" country={0} lift={0.5} speed={0.4} hover={hover} />
        <HubLink from="Vilnius" to="Klaipėda" country={0} lift={0.3} speed={0.3} hover={hover} />
        <HubLink from="Riga" to="Daugavpils" country={1} lift={0.3} speed={0.33} hover={hover} />
        <HubLink from="Riga" to="Liepāja" country={1} lift={0.3} speed={0.28} hover={hover} />
        <HubLink from="Tallinn" to="Tartu" country={2} lift={0.3} speed={0.31} hover={hover} />
        <HubLink from="Tallinn" to="Pärnu" country={2} lift={0.4} speed={0.36} hover={hover} />

        {CAPITALS.map((c, i) => (
          <Capital key={c} name={c} country={i} hover={hover} labels={labels} />
        ))}
        {HUBS.map((h) => (
          <Hub key={h} name={h} />
        ))}
        <Motes />
      </Rig>

      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.4} color="#bff4ef" position={[-6, 1, -1]} rotation-y={Math.PI / 2} scale={[14, 3, 1]} />
        <Lightformer intensity={1.2} color="#c3d2ff" position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[14, 3, 1]} />
      </Environment>
    </>
  );
}

export function Hero3D({ labels: names }: { labels: Record<"LT" | "LV" | "EE", string> }) {
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  return (
    <div className="relative aspect-square w-full">
      {/* absolutely positioned so the canvas's intrinsic size can never stretch the page column */}
      <div className="absolute inset-0 overflow-hidden">
        <Canvas dpr={[1, 2]} camera={{ position: [0, 0.2, 9.2], fov: 30 }} gl={{ antialias: true, alpha: true }}>
          <Suspense fallback={null}>
            <Scene labels={labels} />
          </Suspense>
        </Canvas>
      </div>
      {/* country pills, pinned to the capitals by the scene; may overhang the square */}
      <div className="pointer-events-none absolute inset-0">
        {BALTICS.map((b, i) => (
          <div
            key={b.code}
            ref={(el) => {
              labels.current[i] = el;
            }}
            className="group absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full border bg-card/95 px-3 py-1.5 text-xs font-semibold text-foreground opacity-0 shadow-lg transition-[border-color,box-shadow] duration-300 data-[hot=1]:border-primary data-[hot=1]:shadow-glow"
          >
            <span
              className="h-2 w-2 rounded-full bg-(--map-color) transition-colors duration-300 group-data-[pulse=1]:bg-(--pulse-color)"
              style={{ "--map-color": MAP_COLOR, "--pulse-color": PULSE_COLOR } as React.CSSProperties}
            />
            {names[b.code as "LT" | "LV" | "EE"]}
            <span className="text-[10px] font-bold tracking-widest text-primary">{b.code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
