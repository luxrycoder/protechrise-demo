"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/** Small pieces shared by the home page's 3D scenes (the live hero, the tracks laptop and the reach map). */

export const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const ramp = (x: number, a: number, b: number) => ease((x - a) / (b - a));
/** Eases out past the target and settles back, for things that pop up. */
export const back = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2);
/** The page's wrapper, which carries its theme, fonts and colours (protechrise-web's own pages don't set them). */
export const pageRoot = () => document.querySelector<HTMLElement>(".new-home") ?? document.body;
export const isDark = () => pageRoot().dataset.theme === "dark";

const slabs = new Map<string, THREE.ExtrudeGeometry>();
/** A rounded slab w × h × d, centred, with softened rims (what every card is made of). */
export function slab(w: number, h: number, d: number, r = 0.022) {
  const key = [w, h, d, r].join();
  if (!slabs.has(key)) {
    const b = Math.min(0.004, d / 3);
    const s = new THREE.Shape();
    const [x, y, iw, ih, ir] = [-w / 2 + b, -h / 2 + b, w - 2 * b, h - 2 * b, Math.max(0.001, r - b)];
    s.moveTo(x + ir, y);
    s.lineTo(x + iw - ir, y);
    s.absarc(x + iw - ir, y + ir, ir, -Math.PI / 2, 0, false);
    s.lineTo(x + iw, y + ih - ir);
    s.absarc(x + iw - ir, y + ih - ir, ir, 0, Math.PI / 2, false);
    s.lineTo(x + ir, y + ih);
    s.absarc(x + ir, y + ih - ir, ir, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + ir);
    s.absarc(x + ir, y + ir, ir, Math.PI, Math.PI * 1.5, false);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * b) / 2);
    slabs.set(key, g);
  }
  return slabs.get(key)!;
}

/** Studio lighting for reflections: a few glowing panels around the stage, baked once into an environment map. */
export function Studio() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const room = new THREE.Scene();
    const panel = (color: string, power: number, size: [number, number], pos: [number, number, number], rot: [number, number, number], ring = false) => {
      const m = new THREE.Mesh(ring ? new THREE.RingGeometry(size[0] * 0.35, size[0] * 0.5, 48) : new THREE.PlaneGeometry(...size),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.rotation.set(...rot);
      room.add(m);
    };
    panel("#ffffff", 3, [8, 3], [0, 4, 2], [Math.PI / 2, 0, 0]);          // softbox overhead
    panel("#c9ffe6", 2.2, [5, 4], [-5, 1, 1], [0, Math.PI / 2, 0]);      // mint fill, left
    panel("#ffffff", 1.6, [3, 6], [5, 0.5, 2], [0, -Math.PI / 2, 0]);    // strip, right
    panel("#ffe8b0", 1.2, [2, 2], [2, 2, -4], [0, 0, 0], true);          // warm ring, behind
    const pmrem = new THREE.PMREMGenerator(gl);
    const tex = pmrem.fromScene(room, 0.04).texture;
    pmrem.dispose();
    room.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    });
    return tex;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return <primitive attach="environment" object={env} />;
}

/** A 2D canvas to paint a texture on, and the texture made from it. */
export function paint(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { ctx: canvas.getContext("2d")!, tex };
}

/** A font stack from the site's own fonts (next/font sets them as CSS variables), for painting on canvases. */
export function siteFont(v: "--font-disp" | "--font-body" | "--font-mono" | "--font-serif", fallback = "system-ui") {
  const f = getComputedStyle(pageRoot()).getPropertyValue(v).trim();
  return f ? `${f}, ${fallback}` : fallback;
}

/** Writes text over up to `rows` lines, ending with "…" if it runs over. Returns how many lines it used. */
export function wrapText(c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, rows: number) {
  const words = text.split(" ");
  let line = "", row = 0;
  for (const w of words) {
    if (c.measureText(line + w).width > max && line) {
      if (row === rows - 1) { c.fillText(line.trim() + "…", x, y + row * lh); return rows; }
      c.fillText(line.trim(), x, y + row++ * lh);
      line = "";
    }
    line += w + " ";
  }
  c.fillText(line.trim(), x, y + row * lh);
  return row + 1;
}

const images = new Map<string, Promise<HTMLImageElement>>();
/** An image, loaded once and decoded, for painting on canvases. */
export function loadImage(src: string) {
  if (!images.has(src)) {
    const img = new Image();
    img.src = src;
    images.set(src, img.decode().then(() => img));
  }
  return images.get(src)!;
}

/** Draws an image to fill a box, cropping what doesn't fit (like CSS object-fit: cover). */
export function cover(c: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  c.drawImage(img, x + (w - img.width * s) / 2, y + (h - img.height * s) / 2, img.width * s, img.height * s);
}

/** For a section holding a 3D stage: `near` once it is close (load the scene), `running` while it is on screen (draw
 *  frames), and `progress`, how far the stage has come into view: 0 as it enters at the bottom, 1 once it is centred. */
export function useStage<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const progress = useRef(0);
  const [near, setNear] = useState(false);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nearIO = new IntersectionObserver(([e]) => e?.isIntersecting && setNear(true), { rootMargin: "80% 0px" });
    const runIO = new IntersectionObserver(([e]) => setRunning(!!e?.isIntersecting));
    nearIO.observe(el);
    runIO.observe(el);
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      progress.current = Math.min(1, Math.max(0, (innerHeight - r.top) / Math.max(1, (innerHeight + r.height) / 2)));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      nearIO.disconnect();
      runIO.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);
  return { ref, progress, near, running };
}
