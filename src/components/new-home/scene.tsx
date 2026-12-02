"use client";

import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { createContext, Suspense, useContext, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneRig } from "three/examples/jsm/utils/SkeletonUtils.js";
import { slab, Studio } from "./kit";
import { buildTextures, PANELS, type PanelKey, type Textures } from "./textures";
import { INTRO, SPAN, STEPS } from "./timeline";

/** The live hero and the 3D Process. A student stands in the hero as a full 3D figure (a rigged, animated character:
 *  a Microsoft Rocketbox character, MIT licence, built in Blender outside this repo) who walks in with her phone in her hand, reads it, and turns to your pointer. As you scroll
 *  the phone (an iPhone 18 Pro Max style model, built in Blender outside this repo) lights up and
 *  sets off for the Process; she reaches after it, misses, and walks off. Then, step by step, the next part of the journey comes out
 *  through its screen, rushing at you before it settles. A clipping plane on the glass hides what is still "inside". */
const MODEL = "/models/process.glb";
const SCREEN_Z = 0.0413;  // the screen's surface, in the phone's own space

// The student, in metres.
const STUDENT = "/models/student-v3.glb";
const STUDENT_H = 1.74;
const PHONE_M = 0.163 / 1.508;   // the phone model is 1.508 units tall; a real 18 Pro Max is 16.3 cm
// The models' textures decode through <img> (img-src allows blob:), not by fetching their blob: URLs, which the site's
// CSP (connect-src 'self') blocks.
const imgTextures: Parameters<GLTFLoader["register"]>[0] = (parser) => {
  parser.textureLoader = new THREE.TextureLoader(parser.options.manager);
  return { name: "img-textures" };
};
const withImgTextures = (loader: GLTFLoader) => loader.unregister(imgTextures).register(imgTextures);
useLoader.preload(GLTFLoader, STUDENT, withImgTextures);

// Her arrival, in seconds from when the hero first shows: one walk cycle towards you (2 steps), then the walk's own stop,
// then into texting. The walk's recorded pace (metres a second) moves her, so her feet don't slide.
const WALK = 1.0, STOP = 1.6, SETTLE = 0.45, WALK_SPEED = 1.153, STOP_DIST = 0.605;
const ARRIVED = WALK + STOP;

// The opening, in timeline steps: the phone sets off (from 0.3) and she reaches after it (0.3–1); its screen lights up
// (0.8–1.1); she lowers her arm, turns and walks off (1.2–INTRO), out of the side of the hero.
const DEPART = 0.3, WALK_OFF = 1.2;
useLoader.preload(GLTFLoader, MODEL, withImgTextures);

type Pose = readonly [x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number];
/** What changes every frame (timeline position, layout, the glass plane) lives in a ref; the rest is fixed per scene. */
type Live = { tm: number; spread: number; fit: number; glass: THREE.Plane; from: number[]; at: THREE.Vector3 };
type Shared = { reduced: boolean; clip: THREE.Plane[]; tex: Textures; liveRef: React.RefObject<Live> };
const Ctx = createContext<Shared | null>(null);
const useShared = () => useContext(Ctx)!;
const useLiveRef = () => useContext(Ctx)!.liveRef;

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const ramp = (x: number, a: number, b: number) => ease((x - a) / (b - a));
const lerp = THREE.MathUtils.lerp;
const local = (tm: number, stage: number) => tm - INTRO - stage;

/** How far a stage's piece is out of the screen: 0 inside, 1 out. */
function out(tm: number, stage: number, delay = 0) {
  return ramp(local(tm, stage), 0.04 + delay, 0.4 + delay);
}

/** At the end of its step (not the last), a piece flies off past you, out of the side of the screen: 0 → 1. */
const leave = (tm: number, stage: number) => (stage === STEPS - 1 ? 0 : ramp(local(tm, stage), 0.82, 0.99));

/** Moves a piece between its pose inside the phone and its pose out in front. `spread` narrows how far it goes sideways,
 *  `fit` how far forward and how big (both shrink on small screens), `swoop` how far it rushes at you on the way. */
function place(o: THREE.Object3D, from: Pose, to: Pose, e: number, spread = 1, fit = 1, swoop = 0, gone = 0) {
  o.visible = e > 0.002 && gone < 0.995;
  const side = to[0] < -0.1 ? -1 : 1, g2 = gone * gone;
  o.position.set(lerp(from[0], to[0] * spread, e) + side * 2.4 * g2 * spread, lerp(from[1], to[1] * fit, e) + 0.45 * gone,
    lerp(from[2], to[2] * fit, e) + swoop * 1.9 * fit * 4 * e * (1 - e) + 3.4 * g2 * fit);   // right up to you
  o.rotation.set(lerp(from[3], to[3], e) - 0.3 * gone, lerp(from[4], to[4], e) + side * 0.7 * gone, lerp(from[5], to[5], e) + side * 0.35 * gone);
  o.scale.setScalar(lerp(from[6], to[6] * fit, e));
}

// ---- shapes
/** A card: a rounded slab with its printed face on the front. The face glows a little so the UI stays legible. */
function Panel({ k, d = 0.02, body = "#ffffff", r = 0.022 }: { k: PanelKey; d?: number; body?: string; r?: number }) {
  const { clip, tex } = useShared();
  const [w, h] = PANELS[k].size;
  const map = tex.panel[k];
  return (
    <>
      <mesh geometry={slab(w, h, d, r)} castShadow>
        <meshStandardMaterial color={body} roughness={0.35} clippingPlanes={clip} />
      </mesh>
      <mesh position-z={d / 2 + 0.0012}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={map} emissiveMap={map} emissive="#ffffff" emissiveIntensity={0.55} roughness={0.22} alphaTest={0.5} toneMapped={false} clippingPlanes={clip} />
      </mesh>
    </>
  );
}

/** Rushes at you only on the way out, not when it goes back in. */
const rush = (tm: number, stage: number, swoop: number) => (local(tm, stage) < 0.6 ? swoop : 0);

/** A piece that comes out of the screen during its stage. */
function Pop({ stage, delay = 0, swoop = 0, from, to, children }: { stage: number; delay?: number; swoop?: number; from: Pose; to: Pose; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const S = useShared();
  useFrame(() => {
    const L = S.liveRef.current;
    if (ref.current) place(ref.current, from, to, out(L.tm, stage, delay), L.spread, L.fit, rush(L.tm, stage, swoop), leave(L.tm, stage));
  });
  return <group ref={ref} visible={false}>{children}</group>;
}

// ---- the model
function useNodes() {
  const { scene } = useLoader(GLTFLoader, MODEL, withImgTextures);
  return useMemo(() => {
    const nodes: Record<string, THREE.Object3D> = {};
    scene.traverse((o) => { if (o.name) nodes[o.name] ??= o; });
    return nodes;
  }, [scene]);
}

/** A copy of a model part with its own materials (clipped at the glass, tweaked as needed). */
function part(src: THREE.Object3D, clip: THREE.Plane[] | null, tweak?: (m: THREE.MeshStandardMaterial) => void) {
  const o = src.clone(true);
  o.position.set(0, 0, 0);
  o.traverse((n) => {
    const mesh = n as THREE.Mesh;
    if (!mesh.isMesh) return;
    const m = (mesh.material as THREE.MeshStandardMaterial).clone();
    mesh.castShadow = true;
    if (clip) m.clippingPlanes = clip;
    if (m.name === "Gold") {
      // the studio here is dark, so polished gold needs a warm glow of its own to read as gold
      m.emissive.set("#7a5410");
      m.emissiveIntensity = 0.55;
      m.envMapIntensity = 2.2;
      m.roughness = 0.3;
    }
    tweak?.(m);
    mesh.material = m;
  });
  return o;
}

const FROM: Pose = [0, 0, -0.14, 0, 0, 0, 0.62];   // inside the phone, just behind the glass

type Rig = { model: THREE.Object3D; mixer: THREE.AnimationMixer; text: THREE.AnimationAction; reach: THREE.AnimationAction; walk: THREE.AnimationAction; stop: THREE.AnimationAction;
  hand: THREE.Object3D; index: THREE.Object3D; middle: THREE.Object3D; pinky: THREE.Object3D; neck: THREE.Object3D; head: THREE.Object3D; face: THREE.Vector3 };

/** The student: a rigged 3D character. She walks in with her phone and looks down at it on her open palm (the
 *  texting animation), turning a little towards your pointer; then, as you scroll, she reaches after it as it flies off,
 *  and walks away. */
function Student() {
  const S = useShared();
  const liveRef = useLiveRef();
  const gltf = useLoader(GLTFLoader, STUDENT, withImgTextures);
  const rigRef = useRef<Rig | null>(null);
  const holder = useRef<THREE.Group>(null);
  const tmp = useRef({ hp: new THREE.Vector3(), fp: new THREE.Vector3(), aim: new THREE.Vector3(), ep: new THREE.Vector3(), x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(),
    basis: new THREE.Matrix4(), p: new THREE.Vector3(), q: new THREE.Quaternion(), e: new THREE.Euler(), hq: new THREE.Quaternion(), pq: new THREE.Quaternion() });
  const look = useRef(0);
  const arrive = useRef(0);   // seconds into her walk in
  const model = useMemo(() => cloneRig(gltf.scene), [gltf]);

  useEffect(() => {
    model.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      const m = (mesh.material as THREE.MeshStandardMaterial).clone();
      mesh.material = m;
    });
    const mixer = new THREE.AnimationMixer(model);
    const action = (name: string) => mixer.clipAction(gltf.animations.find((a) => a.name === name)!);
    const text = action("text"), reach = action("present"), walk = action("walk"), stop = action("stop");
    for (const a of [text, reach, walk, stop]) a.play();
    for (const a of [reach, walk, stop]) a.paused = true;   // these are set by hand each frame
    const head = model.getObjectByName("Bip01_Head")!;
    model.updateMatrixWorld(true);   // still in her rest pose: which way her face points, in her head's own space
    const face = new THREE.Vector3(0, 0, 1).applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(head.getWorldQuaternion(new THREE.Quaternion()).invert());
    const bone = (name: string) => model.getObjectByName(`Bip01_${name}`)!;
    rigRef.current = { model, mixer, text, reach, walk, stop, hand: bone("R_Hand"), index: bone("R_Finger1"), middle: bone("R_Finger2"),
      pinky: bone("R_Finger4"), neck: bone("Neck"), head, face };
    return () => { mixer.stopAllAction(); };
  }, [gltf, model]);

  useFrame((state, dt) => {
    const rig = rigRef.current, g = holder.current;
    if (!rig || !g) return;
    const { tm } = liveRef.current;
    const { width, height } = state.viewport;

    // her walk in (sped up if you start scrolling first), then looking at her phone, then (with the scroll) reaching
    // after it, then walking off: the walk again, paced by how far she has gone so her feet don't slide
    const at = arrive.current = S.reduced ? ARRIVED + SETTLE : arrive.current + Math.min(dt, 0.1) * (tm > 0.15 ? 4 : 1);
    const toStop = ramp(at, WALK - 0.12, WALK + 0.12), toText = ramp(at, ARRIVED - 0.2, ARRIVED + SETTLE);
    const st = ramp(tm, DEPART, 1) * (1 - ramp(tm, WALK_OFF, WALK_OFF + 0.25));   // reaching, then her arm drops
    const off = ramp(tm, WALK_OFF, WALK_OFF + 0.25);                                 // walking off
    const wide = state.size.width > 820;   // the same breakpoint as the page's styles
    const tall = wide ? Math.min(height * 0.9, width * 0.6) : height * 0.4;   // tall windows don't blow her up
    const s = tall / STUDENT_H;
    const x0 = wide ? width * 0.24 : 0;
    const OFF_YAW = 2.05, exit = (width / 2 - x0) / Math.sin(OFF_YAW) + 0.7 * s;   // how far (in the scene) takes her out of view
    const gone = exit / s * Math.min(1, Math.max(0, tm - WALK_OFF) / (INTRO - WALK_OFF));   // metres walked off
    rig.walk.time = (at < ARRIVED ? at : gone / WALK_SPEED) % rig.walk.getClip().duration;
    rig.stop.time = Math.min(Math.max(0, at - WALK), rig.stop.getClip().duration - 0.01);
    const still = 1 - Math.max(st, off);
    rig.walk.setEffectiveWeight((1 - toStop) * still + off);
    rig.stop.setEffectiveWeight(toStop * (1 - toText) * still);
    rig.text.setEffectiveWeight(toText * still);
    rig.reach.setEffectiveWeight(st);
    rig.reach.time = lerp(0.25, 0.55, ramp(tm, DEPART, 1)) * rig.reach.getClip().duration;
    rig.mixer.update(S.reduced ? 0 : Math.min(dt, 0.1));
    // how far she still has to come, in metres: the walk at its own pace, then the stop easing in
    const came = at < WALK ? WALK_SPEED * at : WALK_SPEED * WALK + STOP_DIST * (1 - (1 - Math.min(1, (at - WALK) / STOP)) ** 2.2);
    const left = WALK_SPEED * WALK + STOP_DIST - came;

    // where she stands: on the right of the headline (wide screens) or in the top half (narrow ones); she turns a
    // little to your pointer, and to you as she reaches; then turns away and walks out of the side of the hero
    const f = S.reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 2.5);
    look.current += (state.pointer.x * 0.35 - look.current) * f;
    g.visible = gone * s < exit * 0.999;
    g.scale.setScalar(s);
    // she walks in towards you from a little behind and to the side (along a line angled by WALK_YAW), and off along OFF_YAW
    const WALK_YAW = 0.32, back = left * s;
    g.position.set(x0 + Math.sin(WALK_YAW) * back + Math.sin(OFF_YAW) * gone * s, wide ? Math.max(-height / 2 + 0.02, -tall * 0.55) : -height / 2 + 0.02,
      -Math.cos(WALK_YAW) * back + Math.cos(OFF_YAW) * gone * s);
    g.rotation.set(0, lerp(lerp(lerp(-WALK_YAW, -0.35 + look.current, toText), -0.6, ramp(tm, DEPART, 1)), OFF_YAW, off), 0);

    // her eyes stay on her phone: reading it in her hand, then following it as it gets away (a beat behind it, her neck
    // taking some of the turn and her head the rest), until she turns to go
    g.updateMatrixWorld(true);
    const { hp, fp, aim, ep, x, y, z, basis, p, q, e, hq, pq } = tmp.current;
    const gaze = Math.max(toText * still, ramp(tm, DEPART, DEPART + 0.2)) * (1 - off);
    if (!liveRef.current.from.length) aim.copy(liveRef.current.at);
    aim.lerp(liveRef.current.at, S.reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 5));
    for (const [b, w] of [[rig.neck, 0.4 * gaze], [rig.head, gaze]] as const) {
      if (w <= 0) break;
      rig.head.getWorldQuaternion(hq);
      q.setFromUnitVectors(x.copy(rig.face).applyQuaternion(hq), z.subVectors(aim, rig.head.getWorldPosition(ep)).normalize());
      const turn = 2 * Math.acos(Math.min(1, Math.abs(q.w)));
      q.slerp(pq.identity(), 1 - w * Math.min(1, 1 / Math.max(turn, 1e-3)));   // at most ~57 degrees each
      b.parent!.getWorldQuaternion(pq);
      b.quaternion.premultiply(hq.copy(pq).invert().multiply(q).multiply(pq));   // that turn, in its parent's space
      b.updateMatrixWorld(true);
    }

    // her phone, in her hand: its back in her palm and its length along her fingers, as she walks in and then reads it,
    // until it sets off (worked out from her bones every frame)
    if (tm >= DEPART && liveRef.current.from.length) return;
    rig.head.getWorldPosition(ep);
    rig.hand.getWorldPosition(hp);
    y.subVectors(rig.middle.getWorldPosition(fp), hp).normalize();                   // along her fingers
    z.subVectors(rig.index.getWorldPosition(x), rig.pinky.getWorldPosition(p)).cross(y).normalize();   // out of her palm
    x.crossVectors(y, z);
    p.copy(hp).lerp(fp, 0.6).addScaledVector(z, 0.025 * s).addScaledVector(y, 0.055 * s);
    q.setFromRotationMatrix(basis.makeBasis(x, y, z));
    e.setFromQuaternion(q);
    liveRef.current.from = [p.x, p.y, p.z, e.x, e.y, e.z, s * PHONE_M];
  });

  return <group ref={holder}><primitive object={model} /></group>;
}

function Phone({ children }: { children: React.ReactNode }) {
  const S = useShared();
  const liveRef = useLiveRef();
  const nodes = useNodes();
  const body = useMemo(() => part(nodes.Phone!, null), [nodes]);
  const screen = useRef<THREE.MeshStandardMaterial>(null);
  const g = useRef<THREE.Group>(null);
  const look = useRef({ x: 0, y: 0 });
  const shown = useRef(0);
  const tmp = useRef({ n: new THREE.Vector3(), p: new THREE.Vector3(), qa: new THREE.Quaternion(), qb: new THREE.Quaternion(), e: new THREE.Euler() });

  useFrame((state, dt) => {
    const o = g.current;
    if (!o) return;
    const { tm } = liveRef.current;
    const { reduced } = S;
    const { width, height } = state.viewport;
    const wide = state.size.width > 820;   // the same breakpoint as the page's styles
    const pop = ramp(tm, DEPART, INTRO);          // the phone setting off, away from her
    const s = Math.max(0, tm - INTRO);
    const f = reduced ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 3);
    look.current.x += (state.pointer.x - look.current.x) * f;
    look.current.y += (state.pointer.y - look.current.y) * f;

    // where the phone sits: right of the text on wide screens, top half on narrow ones. Pieces spread out sideways only
    // as far as the room between the phone and the steps' text allows.
    const scale = wide ? Math.min(1, height / 2.45) : Math.min(height * 0.4 / 1.5, width * 0.58 / 0.72);
    const px = state.size.width;
    const textEdge = ((Math.max(Math.min(40, Math.max(16, px * 0.04)), (px - 1200) / 2) + 440) / px - 0.5) * width;
    const x = wide ? width * 0.22 : 0;
    liveRef.current.spread = wide ? THREE.MathUtils.clamp((x - textEdge - 0.05) / scale - 0.35, 0.3, 1) : 0.32;
    liveRef.current.fit = wide ? 1 : 0.84;
    const yaw = (wide ? -0.26 : -0.1) + 0.07 * Math.sin(Math.PI * s);
    const to: Pose = [x, (wide ? 0 : -height * 0.2) + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.9) * 0.018), 0,
      0.05 - look.current.y * 0.07 * pop, yaw + look.current.x * 0.12 * pop, 0, scale];
    const from = liveRef.current.from.length ? liveRef.current.from : to;   // her phone's screen, from <Student>

    o.visible = liveRef.current.from.length > 0;   // in front of her from the start
    // it slips out of her reach as it comes towards you (out to the side where she is tall, upwards on phones),
    // turning its screen to you early on
    const arc = Math.sin(Math.PI * pop);
    o.position.set(lerp(from[0]!, to[0], pop) - (wide ? 0.7 : 0.35) * scale * arc, lerp(from[1]!, to[1], pop) + (wide ? -0.15 : 0.5) * scale * arc,
      lerp(from[2]!, to[2], pop) + 1.3 * arc);
    const { qa, qb, e } = tmp.current;
    qa.setFromEuler(e.set(from[3]!, from[4]!, from[5]!));
    qb.setFromEuler(e.set(to[3], to[4] - 0.45 * arc, to[5]));
    o.quaternion.slerpQuaternions(qa, qb, ramp(pop, 0, 0.35));
    o.scale.setScalar(lerp(from[6]!, to[6], pop));

    // the screen: the stage's app page; it dims briefly as it changes page
    const idx = tm < INTRO ? 0 : Math.min(STEPS, 1 + Math.floor(tm - INTRO));
    if (idx !== shown.current) {
      S.tex.drawScreen(idx);
      shown.current = idx;
    }
    let d = 1;
    for (let i = 0; i < STEPS; i++) d = Math.min(d, Math.abs(tm - INTRO - i));
    if (screen.current) screen.current.emissiveIntensity = (0.25 + 0.75 * ramp(d, 0, 0.06)) * (0.55 + 0.45 * ramp(tm, 0.8, 1.1));   // lit in her hand, brighter as it comes to you

    // the glass, as a world-space clipping plane for everything that comes out of it
    o.updateMatrixWorld();
    const { n, p } = tmp.current;
    n.set(0, 0, 1).transformDirection(o.matrixWorld);
    p.set(0, 0, SCREEN_Z).applyMatrix4(o.matrixWorld);
    liveRef.current.glass.setFromNormalAndCoplanarPoint(n, p);
    liveRef.current.at.copy(p);   // where she looks
  });

  return (
    <group ref={g} visible={false}>
      <primitive object={body} />
      <mesh geometry={(nodes.Screen as THREE.Mesh).geometry}>
        <meshStandardMaterial ref={screen} color="#000" roughness={0.08} emissive="#fff" emissiveMap={S.tex.screen} toneMapped={false} />
      </mesh>
      {children}
    </group>
  );
}

/** The camera: still for the hero, then a new angle for each step, swinging between them as the step's pieces fly off.
 *  Offsets from the straight-on view: camera x, y, z, then where it looks (x, y) relative to the phone. */
const SHOTS: readonly (readonly [number, number, number, number, number])[] = [
  [-0.6, 0.25, -0.3, -0.15, 0.05],   // apply
  [0.7, -0.15, -0.5, 0.1, 0],        // pay
  [-0.5, 0.45, -0.2, -0.1, 0.1],     // inbox
  [0, 0.05, 0.6, 0, 0],              // live class: pulled back, to take it all in
  [0.55, 0.35, -0.35, 0.05, 0.05],   // practise
  [-0.35, -0.45, -0.4, -0.05, 0.1],  // graduate: from below, looking up
];

function CameraRig() {
  const liveRef = useLiveRef();
  const at = useRef(new THREE.Vector3());
  useFrame((state) => {
    const { tm } = liveRef.current;
    const { width, height } = state.viewport;
    const wide = state.size.width > 820;
    const amp = wide ? 1 : 0.45;
    const s = Math.min(Math.max(tm - INTRO, 0), STEPS - 0.001);
    const k = Math.floor(s), f = ease(ramp(s - k, 0.78, 1));
    const a = SHOTS[k]!, b = SHOTS[Math.min(k + 1, STEPS - 1)]!;
    const shot = a.map((v, i) => lerp(v, b[i]!, f));
    const into = ramp(tm, INTRO - 0.5, INTRO + 0.2);      // from the hero's still view into the first shot
    const px = wide ? width * 0.22 : 0, py = wide ? 0 : -height * 0.2;
    // sideways moves stay gentle on wide screens, so the pieces stay clear of the text on the left
    state.camera.position.set(shot[0]! * amp * 0.55 * into, shot[1]! * amp * into, 4.4 + shot[2]! * amp * into);
    at.current.set((px * 0.12 + shot[3]! * amp * 0.5) * into, (py * 0.12 + shot[4]! * amp) * into, 0);
    state.camera.lookAt(at.current);
  });
  return null;
}

// ---- the six stages
function Apply() {
  return (
    <>
      <Pop stage={0} from={[0, 0.34, -0.1, 0, 0, 0, 0.7]} to={[-0.5, 0.46, 0.38, 0.06, 0.32, 0.04, 1]}><Panel k="name" /></Pop>
      <Pop stage={0} delay={0.1} from={[0, 0.06, -0.1, 0, 0, 0, 0.7]} to={[-0.64, 0.08, 0.6, 0.02, 0.34, -0.03, 1]}><Panel k="track" /></Pop>
      <Pop stage={0} delay={0.2} swoop={1.1} from={[0, -0.24, -0.1, 0, 0, 0, 0.7]} to={[-0.44, -0.3, 0.82, -0.05, 0.36, 0.02, 1]}><Panel k="submit" body="#0e9f6e" /></Pop>
    </>
  );
}

function Pay() {
  const S = useShared();
  const nodes = useNodes();
  const card = useMemo(() => {   // her own bank card, with a real gold chip; glossy, so it catches the studio light
    const grp = new THREE.Group();
    grp.add(part(nodes.Card!, S.clip, (m) => {
      if (m.name === "CardFront") {
        m.map = S.tex.panel.card;
        m.color.set("#ffffff");
        m.metalness = 0.35;
        m.roughness = 0.22;
      }
    }), part(nodes.Chip!, S.clip));
    return grp;
  }, [nodes, S]);
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    // her card: one full turn on the way out, to rest clear of the text on the phone's screen: in the room to its
    // right on wide screens, just above it on narrow ones
    const L = S.liveRef.current;
    const to: Pose = L.fit < 1 ? [-0.25, 0.99, 0.5, 0.2, 0.42, -0.12, 0.72] : [0.6 / L.spread, 0.5, 0.5, 0.12, -0.42, 0.16, 0.68];
    if (ref.current) place(ref.current, [0, 0.12, -0.16, 0, 0.42 - Math.PI * 2, 0, 0.62], to, out(L.tm, 1), L.spread, L.fit, rush(L.tm, 1, 1.7), leave(L.tm, 1));
  });
  return (
    <>
      <group ref={ref} visible={false}><primitive object={card} /></group>
      <Pop stage={1} delay={0.3} from={[0, -0.28, -0.1, 0, 0, 0, 0.7]} to={[-0.3, -0.38, 0.5, 0, 0.3, 0.03, 1]}><Panel k="receipt" /></Pop>
    </>
  );
}

function Mail() {
  const S = useShared();
  const { clip, tex } = S;
  const env = useRef<THREE.Group>(null);
  const flap = useRef<THREE.Group>(null);
  const letter = useRef<THREE.Group>(null);
  const flapShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.43, 0);
    s.lineTo(0.43, 0);
    s.lineTo(0.03, -0.29);
    s.quadraticCurveTo(0, -0.31, -0.03, -0.29);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const [paper, front, flapPaper] = useMemo(() => {
    const lit = { roughness: 0.8, emissive: new THREE.Color("#efe3cb"), emissiveIntensity: 0.45, clippingPlanes: clip };
    return [
      new THREE.MeshStandardMaterial({ ...lit, color: "#efe3cb" }),
      new THREE.MeshStandardMaterial({ ...lit, map: tex.panel.envelope, emissiveMap: tex.panel.envelope }),
      new THREE.MeshStandardMaterial({ ...lit, color: "#f6eedd", side: THREE.DoubleSide }),
    ];
  }, [clip, tex]);

  useFrame(() => {
    if (!env.current || !flap.current || !letter.current) return;
    const L = S.liveRef.current;
    const u = local(L.tm, 2);
    const e = out(L.tm, 2);
    const drop = ramp(u, 0.62, 0.8);
    const rise = ramp(u, 0.44, 0.64);
    const fwd = ramp(u, 0.6, 0.8);
    const to: Pose = [-0.42, 0.02 - 0.5 * drop, 0.5 - 0.22 * drop, 0.04 + 0.3 * drop, 0.34, 0.05, 1];
    const gone = leave(L.tm, 2);
    place(env.current, [0, 0, -0.2, 0, 0, 0, 0.62], to, e, L.spread, L.fit, rush(L.tm, 2, 1.3), gone);
    flap.current.rotation.x = -Math.PI * 0.88 * ramp(u, 0.3, 0.48);
    // the letter slides up out of the envelope, then comes forward (and down, as the envelope drops away) to be read
    const base: Pose = [-0.42, 0.02, 0.5, 0.04, 0.34, 0.05, 1];
    place(letter.current, [0, 0, -0.2, 0, 0, 0, 0.62], [base[0] + 0.06 * fwd, base[1] + 0.62 * rise - 0.42 * fwd, base[2] - 0.002 + 0.34 * fwd, base[3] * (1 - fwd), base[4] - 0.06 * fwd, base[5] * (1 - fwd), 1 + 0.1 * fwd], e, L.spread, L.fit, 0, gone);
    letter.current.visible &&= rise > 0;
  });

  return (
    <>
      <group ref={env} visible={false}>
        <mesh material={[paper, paper, paper, paper, front, paper]}>
          <boxGeometry args={[0.86, 0.54, 0.018]} />
        </mesh>
        <group ref={flap} position={[0, 0.27, 0.0095]}>
          <mesh geometry={flapShape} material={flapPaper} />
          <mesh position={[0, -0.27, 0.002]}>
            <circleGeometry args={[0.05, 40]} />
            <meshStandardMaterial map={tex.panel.sticker} roughness={0.4} alphaTest={0.5} clippingPlanes={clip} />
          </mesh>
        </group>
      </group>
      <group ref={letter} visible={false}><Panel k="letter" d={0.004} r={0.008} /></group>
    </>
  );
}

function Live() {
  return (
    <>
      <Pop stage={3} swoop={1.1} from={[0, 0.1, -0.16, 0, 0, 0, 0.6]} to={[-0.5, 0.14, 0.5, 0.02, 0.32, 0, 1]}><Panel k="live" body="#0d1511" /></Pop>
      <Pop stage={3} delay={0.16} from={FROM} to={[-0.2, 0.6, 0.78, 0, 0.34, 0.06, 1]}><Panel k="faceA" body="#121b17" /></Pop>
      <Pop stage={3} delay={0.24} from={FROM} to={[-0.82, -0.3, 0.86, 0, 0.4, -0.05, 1]}><Panel k="faceB" body="#121b17" /></Pop>
      <Pop stage={3} delay={0.32} from={FROM} to={[0.18, -0.44, 0.92, 0, 0.3, 0.04, 1]}><Panel k="faceC" body="#121b17" /></Pop>
    </>
  );
}

function Practise() {
  return (
    <>
      <Pop stage={4} from={FROM} to={[-0.62, 0.44, 0.46, 0.04, 0.34, 0.05, 1]}><Panel k="quiz" /></Pop>
      <Pop stage={4} delay={0.13} from={FROM} to={[-0.36, 0, 0.66, 0, 0.32, -0.03, 1]}><Panel k="assignment" /></Pop>
      <Pop stage={4} delay={0.26} swoop={1.2} from={FROM} to={[-0.1, -0.44, 0.86, -0.04, 0.3, 0.03, 1]}><Panel k="capstone" /></Pop>
    </>
  );
}

const CONFETTI = ["#ffc53d", "#ff6b4a", "#7c5cff", "#3b82f6", "#6cc7a1", "#ffffff"];

function Graduate() {
  const S = useShared();
  const nodes = useNodes();
  const seal = useMemo(() => part(nodes.Seal!, S.clip), [nodes, S.clip]);
  const capModel = useMemo(() => {
    const grp = new THREE.Group();
    grp.add(part(nodes.Cap!, S.clip), part(nodes.Tassel!, S.clip));
    return grp;
  }, [nodes, S.clip]);
  const cert = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const bits = useRef<THREE.InstancedMesh>(null);
  const flight = useMemo(() => {
    const rnd = (i: number) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };   // fixed scatter
    return Array.from({ length: 70 }, (_, i) => ({
      v: new THREE.Vector3(-1.2 + rnd(i * 6) * 2, 0.3 + rnd(i * 6 + 1) * 0.9, -0.25 + rnd(i * 6 + 2) * 0.8),
      spin: new THREE.Vector3(rnd(i * 6 + 3) * 9, rnd(i * 6 + 4) * 9, rnd(i * 6 + 5) * 9),
    }));
  }, []);
  useEffect(() => {
    const c = new THREE.Color();
    flight.forEach((_, i) => bits.current?.setColorAt(i, c.set(CONFETTI[i % CONFETTI.length]!)));
  }, [flight]);
  const dummy = useRef(new THREE.Object3D());

  useFrame(() => {
    const L = S.liveRef.current;
    const u = local(L.tm, 5);
    const to: Pose = [-0.5, 0.04, 0.55, 0.03, 0.32, -0.03, 1];
    if (cert.current) place(cert.current, [0, 0.04, -0.18, 0, 0, 0, 0.55], to, out(L.tm, 5), L.spread, L.fit, rush(L.tm, 5, 1.4));
    const c = ramp(u, 0.42, 0.64);
    if (cap.current) place(cap.current, [-0.15, 1.6, 0.5, 1.2, -2.4, 0.6, 0.42], [-0.4, 0.4, 0.14, 0.55, 0.5, 0.25, 0.42], c);
    const b = bits.current;
    if (!b) return;
    const t = Math.max(0, (u - 0.55) * 2.2);
    b.visible = t > 0;
    const m = dummy.current;
    flight.forEach((f, i) => {
      m.position.set(to[0] * L.spread + f.v.x * t * (0.5 + 0.5 * L.spread), (to[1] + f.v.y * t - 0.8 * t * t) * L.fit, (to[2] + f.v.z * t) * L.fit);
      m.rotation.set(f.spin.x * t, f.spin.y * t, f.spin.z * t);
      m.updateMatrix();
      b.setMatrixAt(i, m.matrix);
    });
    b.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <group ref={cert} visible={false}>
        <Panel k="certificate" d={0.012} r={0.012} body="#fbf6ea" />
        <primitive object={seal} position={[0.33, -0.2, 0.016]} scale={0.5} />
        <group ref={cap} visible={false}><primitive object={capModel} /></group>
      </group>
      <instancedMesh ref={bits} args={[undefined, undefined, flight.length]} visible={false}>
        <planeGeometry args={[0.04, 0.022]} />
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.5} />
      </instancedMesh>
    </>
  );
}

/** Eases the timeline toward the scroll position (instantly when motion is reduced). Runs before everything else. */
function Clock({ progress }: { progress: React.RefObject<number> }) {
  const { reduced } = useShared();
  const liveRef = useLiveRef();
  useFrame((_, dt) => {
    const target = progress.current * SPAN;
    const tm = liveRef.current.tm;
    liveRef.current.tm = reduced ? target : tm + (target - tm) * (1 - Math.exp(-Math.min(dt, 0.1) * 6));
  });
  return null;
}

export default function Scene({ progress, running, fee, events }: {
  progress: React.RefObject<number>; running: boolean; fee: string; events: React.RefObject<HTMLElement | null>;
}) {
  const glass = useMemo(() => new THREE.Plane(), []);
  const liveRef = useRef<Live>({ tm: 0, spread: 1, fit: 1, glass, from: [], at: new THREE.Vector3() });
  const shared = useMemo<Shared>(() => ({
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    clip: [glass],
    tex: buildTextures(fee),
    liveRef,
  }), [fee, glass]);
  useEffect(() => () => shared.tex.dispose(), [shared]);

  return (
    <Canvas
      shadows="soft"
      className="pr-canvas"
      aria-hidden="true"
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 4.4], fov: 32 }}
      frameloop={running ? "always" : "never"}
      eventSource={events as React.RefObject<HTMLElement>}
      eventPrefix="client"
      onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
    >
      <Ctx.Provider value={shared}>
        <Clock progress={progress} />
        <CameraRig />
        <ambientLight intensity={0.35} />
        <directionalLight position={[1.5, 2.5, 6]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-radius={8}
          shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-camera-near={0.5} shadow-camera-far={14} />
        {/* the page behind it all: it only shows shadows, so things in front of it read as floating out of the screen */}
        <mesh position-z={-0.9} receiveShadow>
          <planeGeometry args={[30, 20]} />
          <shadowMaterial opacity={0.07} />
        </mesh>
        <Studio />
        <Suspense fallback={null}>
          <Student />
          <Phone>
            <Apply />
            <Pay />
            <Mail />
            <Live />
            <Practise />
            <Graduate />
          </Phone>
        </Suspense>
      </Ctx.Provider>
    </Canvas>
  );
}
