"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { flagFor } from "./geo";
import { isDark, loadImage, pageRoot, paint, siteFont, slab, Studio } from "./kit";

/** Where applicants come from, after protechrise.com's own section (a ticker of countries with lines flowing into a
 *  hub), in 3D: country tokens glide and bob along a curved track, and fine tubes fanning in from the whole width of
 *  the screen carry pulses of light down into a small white disc with the ProTech Rise mark. */
export type HubCountry = { name: string; count: number };

const R = 5.2;              // the track's curve: tokens ride round a cylinder this far behind the centre
const TOKEN: [number, number] = [0.86, 0.3];
const TRACK_Y = 1.15, HUB_Z = 0.55;

/** A token's face: the flag, the name and how many applied; painted for the light or the dark page. */
const faces = new Map<string, THREE.CanvasTexture>();
function tokenFace(c: HubCountry, dark: boolean) {
  const key = `${c.name}|${dark}`;
  if (faces.has(key)) return faces.get(key)!;
  const { ctx, tex } = paint(860, 300);
  ctx.fillStyle = dark ? "#121b17" : "#ffffff";
  ctx.beginPath();
  ctx.roundRect(0, 0, 860, 300, 150);
  ctx.fill();
  ctx.font = "120px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji'";
  ctx.fillText(flagFor(c.name), 54, 192);
  ctx.fillStyle = dark ? "#eef2f0" : "#0f1a14";
  let size = 74;
  do ctx.font = `700 ${size}px ${siteFont("--font-body")}`; while (ctx.measureText(c.name).width > 440 && (size -= 4) > 34);
  ctx.fillText(c.name, 230, 140);
  ctx.fillStyle = dark ? "#5cb893" : "#0e9f6e";
  ctx.font = `800 52px ${siteFont("--font-mono", "monospace")}`;
  ctx.fillText(c.count.toLocaleString("en-US"), 232, 220);
  faces.set(key, tex);
  return tex;
}

/** The tokens riding round the curved track, repeated so the track is always full. */
function Track({ countries }: { countries: HubCountry[] }) {
  // tokens all the way round the circle (the countries repeated), so it can turn for ever without a jump
  const count = Math.floor((2 * Math.PI * R) / (TOKEN[0] + 0.14)), step = (2 * Math.PI) / count;
  const list = useMemo(() => Array.from({ length: count }, (_, i) => countries[i % countries.length]!), [countries, count]);
  const group = useRef<THREE.Group>(null);
  const tokens = useRef<(THREE.Group | null)[]>([]);
  const faceMats = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const shown = useRef<boolean | null>(null);
  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.y = (g.rotation.y + Math.min(dt, 0.05) * 0.05) % (Math.PI * 2);   // slides along, like the ticker
    tokens.current.forEach((o, i) => {
      if (!o) return;
      o.visible = Math.cos(i * step + g.rotation.y) > 0.55;   // only the stretch facing you
      o.position.y = Math.sin(state.clock.elapsedTime * 1.2 + i * 0.9) * 0.025;   // each one bobbing gently
    });
    const dark = isDark();
    if (shown.current !== dark) {
      shown.current = dark;
      faceMats.current.forEach((m, i) => { if (m) { m.map = tokenFace(list[i]!, dark); m.needsUpdate = true; } });
    }
  });
  return (
    <group position={[0, TRACK_Y, -R + 0.4]}>
      <group ref={group}>
        {list.map((c, i) => {
          const a = i * step;
          return (
            <group key={i} ref={(o) => { tokens.current[i] = o; }} position={[Math.sin(a) * R, 0, Math.cos(a) * R]} rotation-y={a}>
              <mesh geometry={slab(TOKEN[0], TOKEN[1], 0.05, 0.15)}>
                <meshStandardMaterial color="#e9eeeb" roughness={0.25} metalness={0.2} />
              </mesh>
              <mesh position-z={0.0262}>
                <planeGeometry args={TOKEN} />
                <meshBasicMaterial ref={(m) => { faceMats.current[i] = m; }} transparent toneMapped={false} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

const RAIL_Y = TRACK_Y - TOKEN[1] / 2 - 0.035;   // the rail the tokens ride on, just under them
/** Where the track's curve is at a point across the screen (the tokens ride round a cylinder behind the centre). */
const railZ = (x: number) => -R + 0.4 + Math.sqrt(R * R - x * x);

/** The support line under the tokens, with a socket for each line: pulses leave from the sockets (which light up as one
 *  goes) and run down the lines into the hub, so it reads as the countries on the rail sending applications in. The
 *  fan spreads right across the screen, every line the same curve. */
type View = { z: number; ta: number };   // the camera's distance, and tan(half the field of view) × the aspect ratio

/** Where along the rail a point shows at a given fraction of the half-width of the screen (-1 left edge … 1 right). */
const railAt = (u: number, v: View) => { let x = 0; for (let i = 0; i < 6; i++) x = Math.max(-R * 0.9, Math.min(R * 0.9, u * (v.z - railZ(x)) * v.ta)); return x; };

function Flow({ lanes, view, drop }: { lanes: number; view: View; drop: number }) {
  // spaced evenly across the screen as you see it (the rail curves away, so not evenly along the rail itself), from
  // where it comes in at one edge to where it leaves at the other
  const xs = useMemo(() => Array.from({ length: lanes }, (_, k) => railAt((k / (lanes - 1) - 0.5) * 2 * 0.97, view)), [lanes, view]);
  const span = 2 * railAt(1, view);
  const curves = useMemo(() => {
    const hub = new THREE.Vector3(0, RAIL_Y - drop, HUB_Z);
    // the same curve as protechrise.com's (and usedivest.com's) fan: down a little, across towards the middle, then in
    return xs.map((x) => {
      const z = railZ(x);
      return new THREE.CubicBezierCurve3(new THREE.Vector3(x, RAIL_Y - 0.02, z + 0.03), new THREE.Vector3(x, RAIL_Y - 0.52 * drop, z + 0.15),
        new THREE.Vector3(0, RAIL_Y - 0.48 * drop, HUB_Z), hub);
    });
  }, [xs, drop]);
  // the support line: a slim band along the curve, lighter along its top edge and darker underneath (a bevel), fading
  // out towards both ends
  const rail = useMemo(() => {
    const half = Math.min(R * 0.95, span / 2 + 0.6), n = 80, H = 0.028, pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const x = -half + (2 * half * i) / n, z = railZ(x), fade = Math.min(1, Math.sin((Math.PI * i) / n) * 2.2);
      pos.push(x, RAIL_Y + H / 2, z, x, RAIL_Y, z + 0.004, x, RAIL_Y - H / 2, z);
      col.push(1, 1, 1, fade, 0.86, 0.86, 0.86, fade, 0.62, 0.62, 0.62, fade * 0.8);
      if (i) for (const r of [0, 1]) { const a = (i - 1) * 3 + r, b = i * 3 + r; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setAttribute("color", new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    return g;
  }, [span]);
  const tubes = useMemo(() => curves.map((c) => new THREE.TubeGeometry(c, 64, 0.0065, 6)), [curves]);
  useEffect(() => () => { tubes.forEach((t) => t.dispose()); rail.dispose(); }, [tubes, rail]);
  const pulses = useRef<(THREE.Mesh | null)[]>([]);
  const lines = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const railMat = useRef<THREE.MeshBasicMaterial>(null);
  const sockets = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const base = useMemo(() => new THREE.Color(), []), lit = useMemo(() => new THREE.Color("#6fae93"), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime, dark = isDark();
    lines.current.forEach((m) => m?.color.set(dark ? "#33443d" : "#c9d5cf"));   // a quiet grey-green
    railMat.current?.color.set(dark ? "#5b6e65" : "#b3c1ba");
    base.set(dark ? "#5b6e65" : "#a9b8b1");
    pulses.current.forEach((p, k) => {
      if (!p) return;
      const f = (t * 0.42 + k * 0.37) % 1;
      p.position.copy(curves[k]!.getPoint(f));
      p.scale.setScalar(0.6 + 0.6 * Math.sin(Math.PI * f));
      const s = sockets.current[k];
      if (s) s.color.copy(base).lerp(lit, Math.max(0, 1 - f * 5));   // the socket's ring brightens as a pulse leaves it
    });
  });
  return (
    <group>
      <mesh geometry={rail}>
        <meshBasicMaterial ref={railMat} vertexColors transparent opacity={0.18} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {/* a socket for each line: a small ring set into the band, with a dot in its middle */}
      {curves.map((c, k) => {
        const at = c.getPoint(0).add(new THREE.Vector3(0, 0.02, 0.006));
        return (
          <group key={k} position={at}>
            <mesh>
              <ringGeometry args={[0.017, 0.026, 32]} />
              <meshBasicMaterial ref={(m) => { sockets.current[k] = m; }} transparent opacity={0.3} />
            </mesh>
            <mesh>
              <circleGeometry args={[0.008, 20]} />
              <meshBasicMaterial color="#6fae93" transparent opacity={0.4} />
            </mesh>
          </group>
        );
      })}
      {tubes.map((g, k) => (
        <mesh key={k} geometry={g}>
          <meshStandardMaterial ref={(m) => { lines.current[k] = m; }} color="#c9d5cf" roughness={0.4} transparent opacity={0.26} />
        </mesh>
      ))}
      {curves.map((_, k) => (
        <mesh key={k} ref={(m) => { pulses.current[k] = m; }}>
          <sphereGeometry args={[0.014, 10, 10]} />
          <meshBasicMaterial color="#6fae93" toneMapped={false} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/** The hub: a small disc in the page's own colour (cream on the light page, near-black on the dark one) carrying the
 *  ProTech Rise mark, like the node on usedivest.com, turning a little and nodding as pulses land. No glow: just a fine
 *  rim and a soft shadow. */
function Coin({ size, y }: { size: number; y: number }) {
  const mark = useMemo(() => {
    const p = paint(512, 512);
    loadImage("/img/logo.png").then((img) => { const h = 300, w = (img.width / img.height) * h; p.ctx.drawImage(img, 256 - w / 2, 256 - h / 2, w, h); p.tex.needsUpdate = true; }, () => {});
    return p.tex;
  }, []);
  useEffect(() => () => mark.dispose(), [mark]);
  const coin = useRef<THREE.Group>(null);
  const faces = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const rim = useRef<THREE.MeshStandardMaterial>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime, c = coin.current;
    const dark = isDark(), paper = getComputedStyle(pageRoot()).getPropertyValue("--paper").trim() || (dark ? "#0b110e" : "#fbf8f1");
    faces.current.forEach((m) => m?.color.set(paper));
    rim.current?.color.set(dark ? "#2c3a34" : "#d9dfdb");
    if (!c) return;
    c.rotation.y = Math.sin(t * 0.6) * 0.35;
    c.position.y = Math.sin(t * 0.42 * Math.PI * 2 * 2.7) ** 8 * 0.02;   // a small nod as a pulse lands
  });
  return (
    <group position={[0, y, HUB_Z]} scale={size}>
      <group ref={coin}>
        <mesh rotation-x={Math.PI / 2} castShadow>
          <cylinderGeometry args={[1, 1, 0.22, 64]} />
          <meshStandardMaterial ref={rim} color="#d9dfdb" metalness={0.3} roughness={0.45} />
        </mesh>
        {[1, -1].map((s, i) => (
          <group key={s} position-z={s * 0.112} rotation-y={s < 0 ? Math.PI : 0}>
            <mesh>
              <circleGeometry args={[0.92, 64]} />
              <meshBasicMaterial ref={(m) => { faces.current[i] = m; }} toneMapped={false} />
            </mesh>
            <mesh position-z={0.002}>
              <planeGeometry args={[1.8, 1.8]} />
              <meshBasicMaterial map={mark} transparent toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/** Frames the track and the hub, leaning a little with your pointer, and reports how wide the view is at the front. */
function Rig({ onView, bottom }: { onView: (v: View) => void; bottom: number }) {
  const last = useRef({ z: 0, ta: 0 });
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera, aspect = state.size.width / state.size.height, t = Math.tan((cam.fov * Math.PI) / 360);
    const top = TRACK_Y + TOKEN[1] / 2 + 0.12, mid = (top + bottom) / 2;
    const z = Math.max((aspect > 1 ? 5.2 : 2.5) / (2 * t * aspect), (top - bottom) / (2 * t)) + 0.4;
    cam.position.set(state.pointer.x * 0.25, mid + 0.1 + state.pointer.y * 0.1, z);
    cam.lookAt(0, mid, 0);
    const v = { z, ta: t * aspect }, l = last.current;
    if (Math.abs(v.z - l.z) > 0.02 || Math.abs(v.ta - l.ta) > 0.005) { last.current = v; onView(v); }
  });
  return null;
}

export default function HubScene({ countries, running, narrow }: { countries: HubCountry[]; running: boolean; narrow: boolean }) {
  const [view, setView] = useState<View>({ z: 6, ta: 0.4 });
  const size = narrow ? 0.17 : 0.15;
  const drop = narrow ? 1.05 : 0.85;   // from the rail down to the top of the hub: a wide, flat fan, like the reference
  const coinY = RAIL_Y - drop - size, floor = coinY - size - 0.03;
  return (
    <Canvas shadows="soft" dpr={[1, 1.75]} camera={{ fov: 32, position: [0, 0.4, 7] }} frameloop={running ? "always" : "never"} aria-hidden="true"
      style={{ touchAction: "pan-y" }}>
      <Rig onView={setView} bottom={floor} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[1.5, 3, 4]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={3} shadow-camera-bottom={-2} />
      <mesh position-y={floor} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[16, 10]} /><shadowMaterial opacity={0.12} /></mesh>
      <Studio />
      <Track countries={countries} />
      <Flow lanes={narrow ? 8 : 12} view={view} drop={drop} />
      <Coin size={size} y={coinY} />
    </Canvas>
  );
}
