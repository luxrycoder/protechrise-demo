import * as THREE from "three";
import { pageRoot } from "./kit";

/** Everything printed in the 3D Process (the phone's screens, the cards that pop out of it), drawn on canvases in the
 *  site's own fonts and colours, so there are no extra images to download. Sizes are in scene units × PPU pixels. */
const PPU = 900;
const GREEN = "#0e9f6e", DEEP = "#065f46", INK = "#0f1a14", MUTED = "#56625b", LINE = "#e3dccb", PAPER = "#fbf8f1";
const NAME = "Ada Okafor", TRACK = "Frontend Development";

type C = CanvasRenderingContext2D;
type Fam = "body" | "disp" | "mono";
const FAM: Record<Fam, string> = { body: "system-ui, sans-serif", disp: "system-ui, sans-serif", mono: "ui-monospace, monospace" };
const IMG: Record<string, HTMLImageElement> = {};
const PHOTOS = { logo: "/img/logo.png", tutor: "/img/hero/f1.webp", a: "/img/hero/f2.webp", b: "/img/hero/f3.webp", c: "/img/hero/f4.webp", d: "/img/hero/f5.webp" };

// ---- drawing helpers
function shape(c: C, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function box(c: C, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, stroke?: string, lw = 2) {
  shape(c, x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function text(c: C, s: string, x: number, y: number, size: number, color = INK, weight = 500, fam: Fam = "body", align: CanvasTextAlign = "left") {
  c.font = `${weight} ${size}px ${FAM[fam]}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = "alphabetic";
  c.fillText(s, x, y);
}
function dot(c: C, x: number, y: number, r: number, fill: string) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function tick(c: C, x: number, y: number, r: number, bg = GREEN, fg = "#fff") {
  dot(c, x, y, r, bg);
  c.beginPath();
  c.moveTo(x - r * 0.42, y + r * 0.02);
  c.lineTo(x - r * 0.1, y + r * 0.34);
  c.lineTo(x + r * 0.45, y - r * 0.3);
  c.lineWidth = r * 0.2;
  c.lineCap = c.lineJoin = "round";
  c.strokeStyle = fg;
  c.stroke();
}
function ring(c: C, x: number, y: number, r: number, frac: number, lw: number, track = "#e3efe8", fill = GREEN) {
  c.lineCap = "round";
  c.lineWidth = lw;
  c.strokeStyle = track;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
  c.strokeStyle = fill;
  c.beginPath();
  c.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  c.stroke();
}
/** An image cropped to fill a rounded box (grey until it has loaded). */
function photo(c: C, key: string, x: number, y: number, w: number, h: number, r: number) {
  const im = IMG[key];
  c.save();
  shape(c, x, y, w, h, r);
  c.clip();
  if (im?.naturalWidth) {
    const s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    c.drawImage(im, x + (w - im.naturalWidth * s) / 2, y + (h - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s);
  } else {
    c.fillStyle = "#2a3a33";
    c.fillRect(x, y, w, h);
  }
  c.restore();
}
function logo(c: C, x: number, y: number, h: number) {
  const im = IMG.logo;
  if (im?.naturalWidth) c.drawImage(im, x, y, (h * im.naturalWidth) / im.naturalHeight, h);
}
function chip(c: C, s: string, x: number, y: number, size: number, fg: string, bg: string) {
  c.font = `800 ${size}px ${FAM.mono}`;
  const w = c.measureText(s).width + size * 1.4;
  box(c, x, y, w, size * 1.9, size * 0.95, bg);
  text(c, s, x + size * 0.7, y + size * 1.32, size, fg, 800, "mono");
  return w;
}

// ---- the tutor's shared screen: an editor with the lesson's code, and the page it makes
const CODE: [number, string, string][] = [
  [0, '<section class="hero">', "#7cc4ff"],
  [1, "<h1>Learn. Build. Rise.</h1>", "#e6edf3"],
  [1, '<a class="btn">Apply now</a>', "#e6edf3"],
  [0, "</section>", "#7cc4ff"],
  [0, "", ""],
  [0, ".hero {", "#ffc66d"],
  [1, "display: grid;", "#9cdcfe"],
  [1, "place-items: center;", "#9cdcfe"],
  [1, "color: #0e9f6e;", "#9cdcfe"],
  [0, "}", "#ffc66d"],
];
function sharedScreen(c: C, x: number, y: number, w: number, h: number, k: number) {
  box(c, x, y, w, h, k * 0.8, "#1e1f24");
  box(c, x, y, w, k * 2.4, k * 0.8, "#2a2c33");
  ["#ff6b4a", "#ffc53d", "#6cc7a1"].forEach((col, i) => dot(c, x + k * (1.1 + i * 1.1), y + k * 1.2, k * 0.36, col));
  text(c, "index.html", x + k * 4.6, y + k * 1.6, k * 0.85, "#c9d1d9", 600, "mono");
  const ew = w * 0.6, top = y + k * 3.6, lh = k * 1.55;
  CODE.forEach(([ind, s, col], i) => {
    if (i === 1) box(c, x + 4, top + i * lh - lh * 0.72, ew - 8, lh, 4, "rgba(255,255,255,.06)");
    text(c, String(i + 1), x + k * 2, top + i * lh, k * 0.8, "#5c6370", 500, "mono", "right");
    if (s) text(c, s, x + k * 2.8 + ind * k * 1.3, top + i * lh, k * 0.82, col, 500, "mono");
  });
  box(c, x + k * 2.8 + k * 1.3 + k * 8.7, top + lh - lh * 0.62, k * 0.12, lh * 0.8, 1, "#fff");   // the tutor's cursor
  // the page it builds
  const px = x + ew + k * 0.4, pw = w - ew - k * 0.8, py = y + k * 3, ph = h - k * 3.6;
  box(c, px, py, pw, ph, k * 0.5, "#fbf8f1");
  box(c, px + k * 0.5, py + k * 0.5, pw - k, k * 1.4, k * 0.7, "#e9e4d8");
  text(c, "localhost:3000", px + k, py + k * 1.55, k * 0.7, MUTED, 600, "mono");
  text(c, "Learn. Build.", px + pw / 2, py + ph * 0.45, k * 1.15, INK, 800, "disp", "center");
  text(c, "Rise.", px + pw / 2, py + ph * 0.45 + k * 1.35, k * 1.15, GREEN, 800, "disp", "center");
  box(c, px + pw / 2 - k * 3.2, py + ph * 0.66, k * 6.4, k * 1.8, k * 0.9, GREEN);
  text(c, "Apply now", px + pw / 2, py + ph * 0.66 + k * 1.22, k * 0.75, "#fff", 700, "body", "center");
}

// ---- the phone's screens (one canvas, redrawn when the stage changes)
const SW = 540, SH = 1163;

function statusBar(c: C, ink: string) {
  text(c, "7:00", 56, 58, 26, ink, 650);
  box(c, SW / 2 - 52, 22, 104, 34, 17, "#000");   // the 18 Pro Max's smaller Dynamic Island
  for (let i = 0; i < 4; i++) box(c, SW - 150 + i * 11, 52 - i * 6, 7, 8 + i * 6, 2, ink);
  box(c, SW - 92, 36, 44, 22, 7, "transparent", ink, 2.5);
  box(c, SW - 88, 40, 30, 14, 4, ink);
  box(c, SW / 2 - 70, SH - 26, 140, 8, 4, ink === "#fff" ? "rgba(255,255,255,.8)" : "rgba(15,26,20,.8)");
}
function appBar(c: C) {
  logo(c, 40, 92, 40);
  text(c, "ProTech Rise", 82, 122, 28, INK, 700, "disp");
}
function button(c: C, label: string, y: number) {
  box(c, 40, y, SW - 80, 96, 48, GREEN);
  text(c, label, SW / 2, y + 60, 30, "#fff", 700, "body", "center");
}

const SCREENS: ((c: C, fee: string) => void)[] = [
  // 0 · lock screen
  (c) => {
    const g = c.createLinearGradient(0, 0, SW * 0.4, SH);
    g.addColorStop(0, "#0a1310");
    g.addColorStop(0.55, DEEP);
    g.addColorStop(1, GREEN);
    c.fillStyle = g;
    c.fillRect(0, 0, SW, SH);
    statusBar(c, "#fff");
    text(c, "Monday", SW / 2, 190, 30, "rgba(255,255,255,.85)", 600, "body", "center");
    text(c, "19:00", SW / 2, 330, 150, "#fff", 700, "disp", "center");
    box(c, 30, 560, SW - 60, 150, 34, "rgba(255,255,255,.18)");
    box(c, 52, 588, 64, 64, 16, "#fff");
    logo(c, 70, 596, 48);
    text(c, "PROTECH RISE", 136, 610, 21, "rgba(255,255,255,.8)", 700, "mono");
    text(c, "now", SW - 58, 610, 22, "rgba(255,255,255,.7)", 500, "body", "right");
    text(c, "Applications are open", 136, 650, 30, "#fff", 700);
    text(c, "Tap to apply in minutes", 136, 688, 25, "rgba(255,255,255,.85)");
  },
  // 1 · application form
  (c) => {
    c.fillStyle = PAPER;
    c.fillRect(0, 0, SW, SH);
    statusBar(c, INK);
    appBar(c);
    text(c, "Application", 40, 236, 54, INK, 800, "disp");
    text(c, "Step 1 of 2 · About you", 40, 278, 24, MUTED);
    [["Full name", NAME], ["Email", "ada.okafor@mail.com"], ["Phone", "+234 801 234 5678"], ["Track", `${TRACK}  ▾`]].forEach(([k, v], i) => {
      const y = 320 + i * 138;
      text(c, k!, 40, y + 22, 22, MUTED, 600);
      box(c, 40, y + 36, SW - 80, 84, 18, "#fff", i === 3 ? GREEN : LINE, i === 3 ? 3 : 2);
      text(c, v!, 64, y + 90, 27, INK, 500);
    });
    button(c, "Submit application", SH - 220);
  },
  // 2 · payment by bank transfer (the account details are masked: this is an illustration, not payment information)
  (c, fee) => {
    c.fillStyle = PAPER;
    c.fillRect(0, 0, SW, SH);
    statusBar(c, INK);
    appBar(c);
    text(c, "Pay by transfer", 40, 236, 48, INK, 800, "disp");
    box(c, 40, 280, SW - 80, 200, 28, "#fff", LINE);
    text(c, "Amount to transfer", 72, 336, 24, MUTED, 600);
    text(c, fee, 72, 440, 96, INK, 800);
    box(c, 40, 510, SW - 80, 300, 24, "#fff", GREEN, 3);
    [["Account name", "ProTech Rise Academy"], ["Account number", "•••• •••• 21"], ["Bank", "••••• Bank"]].forEach(([k, v], i) => {
      const y = 560 + i * 88;
      text(c, k!, 72, y, 21, MUTED, 600);
      text(c, v!, 72, y + 36, 28, INK, 700, i === 1 ? "mono" : "body");
    });
    chip(c, "COPY", SW - 168, 622, 18, DEEP, "#d5f5e6");
    text(c, "Use your bank app or USSD", 40, 856, 22, MUTED);
    button(c, "I've sent the money", SH - 220);
  },
  // 3 · inbox
  (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, SW, SH);
    statusBar(c, INK);
    text(c, "Inbox", 40, 196, 58, INK, 800, "disp");
    box(c, 40, 226, SW - 80, 66, 33, "#f1f1ee");
    text(c, "Search", 80, 268, 24, "#8a948f");
    const rows: [string, string, string, boolean][] = [
      ["ProTech Rise Academy", "Payment received, welcome!", "Hi Ada, your acceptance fee is confirm…", true],
      ["Bank alert", "Debit transaction notification", "A debit transaction occurred on your…", false],
      ["Weekly digest", "Top stories for you", "Here is what happened this week in…", false],
      ["Calendar", "Reminder: study session", "Your study session starts at 7:00 PM…", false],
    ];
    rows.forEach(([who, subj, snip, fresh], i) => {
      const y = 330 + i * 168;
      if (fresh) box(c, 20, y - 14, SW - 40, 156, 24, "#ecfdf5");
      dot(c, 84, y + 48, 38, fresh ? "#fff" : "#e6e8e6");
      if (fresh) logo(c, 70, y + 26, 44);
      else text(c, who[0]!, 84, y + 60, 30, "#9aa39e", 700, "body", "center");
      text(c, who, 140, y + 30, 26, fresh ? INK : "#7d8781", fresh ? 750 : 600);
      text(c, fresh ? "now" : "Mon", SW - 44, y + 30, 21, fresh ? GREEN : "#9aa39e", 650, "body", "right");
      text(c, subj, 140, y + 70, 24, fresh ? INK : "#8a948f", fresh ? 700 : 500);
      text(c, snip, 140, y + 106, 22, fresh ? MUTED : "#a8b0ab");
      if (fresh) dot(c, SW - 52, y + 70, 9, GREEN);
    });
  },
  // 4 · live class: the tutor is sharing their screen (code on the left, the page it builds on the right)
  (c) => {
    c.fillStyle = "#0d1511";
    c.fillRect(0, 0, SW, SH);
    statusBar(c, "#fff");
    const w = chip(c, "● LIVE", 32, 100, 20, "#fff", "#e5484d");
    text(c, "Frontend Dev · Week 3", 48 + w, 132, 25, "#fff", 650);
    box(c, 24, 164, SW - 48, 44, 22, "rgba(108,199,161,.16)");
    text(c, "Tutor is sharing their screen", SW / 2, 193, 21, "#6cc7a1", 650, "body", "center");
    sharedScreen(c, 24, 222, SW - 48, 470, 15);
    photo(c, "tutor", SW - 178, 586, 140, 96, 14);
    box(c, SW - 178, 586, 140, 96, 14, "transparent", "#6cc7a1", 4);
    ["a", "b", "c", "d"].forEach((k, i) => photo(c, k, 24 + i * ((SW - 48 + 10) / 4), 712, (SW - 48 - 30) / 4, 120, 16));
    text(c, "You and 27 others", 24, 868, 21, "rgba(255,255,255,.7)", 600);
    [["#2b3a33", "Mic"], ["#2b3a33", "Cam"], ["#2b3a33", "Hand"], ["#e5484d", "Leave"]].forEach(([bg, l], i) => {
      dot(c, 96 + i * 116, SH - 110, 40, bg!);
      text(c, l!, 96 + i * 116, SH - 102, 19, "#fff", 650, "body", "center");
    });
  },
  // 5 · progress dashboard
  (c) => {
    c.fillStyle = PAPER;
    c.fillRect(0, 0, SW, SH);
    statusBar(c, INK);
    appBar(c);
    text(c, "My progress", 40, 236, 52, INK, 800, "disp");
    box(c, 40, 270, SW - 80, 220, 28, "#fff", LINE);
    ring(c, 140, 380, 66, 0.75, 18);
    text(c, "75%", 140, 392, 32, INK, 800, "body", "center");
    text(c, "Week 9 of 12", 240, 366, 32, INK, 750);
    text(c, `Keep going, ${NAME.split(" ")[0]}!`, 240, 408, 24, MUTED);
    [["Week 6 quiz", "Scored 9/10"], ["Assignment", "Submitted · Grade A"], ["Capstone project", "Approved"]].forEach(([t, s], i) => {
      const y = 530 + i * 140;
      box(c, 40, y, SW - 80, 120, 24, "#fff", LINE);
      tick(c, 100, y + 60, 26);
      text(c, t!, 150, y + 52, 28, INK, 700);
      text(c, s!, 150, y + 90, 23, GREEN, 650);
    });
  },
  // 6 · graduated
  (c) => {
    const g = c.createLinearGradient(0, 0, 0, SH);
    g.addColorStop(0, "#0a1310");
    g.addColorStop(1, DEEP);
    c.fillStyle = g;
    c.fillRect(0, 0, SW, SH);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    ["#ffc53d", "#ff6b4a", "#7c5cff", "#3b82f6", "#6cc7a1", "#fff"].forEach((col) => {
      for (let i = 0; i < 9; i++) box(c, rnd() * SW, 80 + rnd() * 420, 14, 7, 2, col);
    });
    statusBar(c, "#fff");
    text(c, `Congratulations, ${NAME.split(" ")[0]}!`, SW / 2, 300, 44, "#fff", 800, "disp", "center");
    text(c, "You have graduated", SW / 2, 348, 27, "rgba(255,255,255,.85)", 500, "body", "center");
    box(c, 50, 400, SW - 100, 330, 14, "#fbf6ea");
    box(c, 64, 414, SW - 128, 302, 8, "transparent", GREEN, 4);
    text(c, "CERTIFICATE", SW / 2, 480, 22, GREEN, 800, "mono", "center");
    text(c, NAME, SW / 2, 560, 44, INK, 800, "disp", "center");
    box(c, SW / 2 - 130, 600, 260, 4, 2, LINE);
    text(c, TRACK, SW / 2, 650, 23, MUTED, 600, "body", "center");
    dot(c, SW - 120, 680, 26, "#d9a93f");
    box(c, 40, SH - 220, SW - 80, 96, 48, "#fff");
    text(c, "Download certificate", SW / 2, SH - 160, 30, DEEP, 700, "body", "center");
  },
];

// ---- the cards that pop out: [width, height] in scene units, background, drawing
type Panel = { size: [number, number]; draw: (c: C, w: number, h: number, fee: string) => void; flip?: boolean };

function field(label: string, value: string, icon?: string): Panel["draw"] {
  return (c, w, h) => {
    const x = icon ? 140 : 36;
    if (icon) {
      box(c, 30, h / 2 - 42, 84, 84, 18, "#ecfdf5");
      text(c, icon, 72, h / 2 + 12, 30, GREEN, 800, "mono", "center");
    }
    text(c, label, x, h / 2 - 12, 26, MUTED, 600);
    text(c, value, x, h / 2 + 34, 40, INK, 750);
    tick(c, w - 64, h / 2, 28);
  };
}

function card(title: string, tag: string, body: (c: C, w: number, h: number) => void): Panel["draw"] {
  return (c, w, h) => {
    chip(c, tag, 32, 30, 19, DEEP, "#d5f5e6");
    text(c, title, 32, 126, 36, INK, 800, "disp");
    body(c, w, h);
  };
}

export const PANELS = {
  name: { size: [0.66, 0.17], draw: field("Full name", NAME) },
  track: { size: [0.66, 0.17], draw: field("Track", TRACK, "</>") },
  submit: {
    size: [0.66, 0.15],
    draw: (c, w, h) => {
      c.fillStyle = GREEN;
      c.fillRect(0, 0, w, h);
      text(c, "Application submitted", w / 2 - 28, h / 2 + 14, 38, "#fff", 750, "body", "center");
      tick(c, w - 62, h / 2, 26, "#fff", GREEN);
    },
  },
  // the applicant's own debit card (masked number, no real bank or card-network marks); the gold chip is 3D
  card: {
    size: [0.856, 0.54],
    flip: false,
    draw: (c, w, h) => {
      const g = c.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#2b3446");
      g.addColorStop(0.5, "#161b26");
      g.addColorStop(1, "#0b0e15");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.save();                                     // fine guilloche lines, as on real cards
      c.strokeStyle = "rgba(255,255,255,.05)";
      c.lineWidth = 1.5;
      for (let i = 0; i < 26; i++) {
        c.beginPath();
        c.ellipse(w * 0.92, h * 0.15, 60 + i * 22, 30 + i * 13, -0.4, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
      const sheen = c.createLinearGradient(0, h, w, 0);
      sheen.addColorStop(0.35, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5, "rgba(255,255,255,.08)");
      sheen.addColorStop(0.65, "rgba(255,255,255,0)");
      c.fillStyle = sheen;
      c.fillRect(0, 0, w, h);
      text(c, "DEBIT", 44, 70, 26, "rgba(255,255,255,.9)", 800, "mono");
      c.lineWidth = 5;                              // contactless
      c.lineCap = "round";
      c.strokeStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.arc(222, 212, 12 + i * 11, -0.7, 0.7);
        c.stroke();
      }
      text(c, "5399  ••••  ••••  4821", 44, 330, 40, "#eef2f0", 700, "mono");
      text(c, "VALID", 360, 378, 15, "rgba(255,255,255,.6)", 700, "mono");
      text(c, "THRU", 360, 396, 15, "rgba(255,255,255,.6)", 700, "mono");
      text(c, "09/29", 420, 396, 26, "#eef2f0", 700, "mono");
      text(c, NAME.toUpperCase(), 44, 448, 28, "#eef2f0", 700, "mono");
      const holo = c.createLinearGradient(w - 150, h - 110, w - 50, h - 50);   // a small hologram patch
      ["#9ad6ff", "#e8b6ff", "#ffe39a", "#a6ffcf"].forEach((col, i) => holo.addColorStop(i / 3, col));
      box(c, w - 150, h - 112, 106, 64, 10, holo);
      c.fillStyle = "rgba(255,255,255,.35)";
      for (let i = 0; i < 6; i++) box(c, w - 140 + i * 16, h - 104, 6, 48, 3, "rgba(255,255,255,.28)");
    },
  },
  receipt: {
    size: [0.6, 0.32],
    draw: (c, w, h, fee) => {
      tick(c, 74, 78, 38);
      text(c, "Transfer received", 128, 90, 34, INK, 750);
      text(c, fee, 36, 194, 76, INK, 800);
      text(c, "Acceptance / certificate fee", 36, 240, 25, MUTED);
      text(c, "REF · PTR-20491", w - 36, 240, 18, "#8a948f", 700, "mono", "right");
    },
  },
  envelope: {
    size: [0.86, 0.54],
    draw: (c, w, h) => {
      c.fillStyle = "#efe3cb";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#e7d8bb";
      c.beginPath();
      c.moveTo(0, h);
      c.lineTo(w / 2, h * 0.42);
      c.lineTo(w, h);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(120,90,40,.18)";
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(w * 0.42, h * 0.55);
      c.moveTo(w, 0);
      c.lineTo(w * 0.58, h * 0.55);
      c.stroke();
    },
  },
  sticker: {
    size: [0.1, 0.1],
    draw: (c, w, h) => {
      dot(c, w / 2, h / 2, w / 2, GREEN);
      dot(c, w / 2, h / 2, w / 2 - 6, "#fff");
      logo(c, w / 2 - 22, h / 2 - 28, 56);
    },
  },
  letter: {
    size: [0.78, 0.52],
    draw: (c, w, h, fee) => {
      logo(c, 36, 30, 46);
      text(c, "ProTech Rise Academy", 84, 64, 24, INK, 700);
      text(c, "Payment received", 36, 140, 46, GREEN, 800, "disp");
      text(c, `Hi ${NAME.split(" ")[0]}, your acceptance fee is confirmed.`, 36, 190, 24, MUTED);
      text(c, "Welcome aboard! Your class link and timetable", 36, 226, 24, MUTED);
      text(c, "are now in your dashboard.", 36, 262, 24, MUTED);
      box(c, 36, 296, w - 72, 74, 16, "#ecfdf5");
      text(c, "Acceptance fee", 60, 342, 24, INK, 600);
      text(c, fee, w - 172, 342, 26, INK, 800, "body", "right");
      chip(c, "PAID", w - 152, 314, 17, "#fff", GREEN);
      text(c, "The ProTech Rise team", 36, 428, 23, MUTED, 600);
    },
  },
  live: {
    size: [1, 0.62],
    draw: (c, w, h) => {
      c.fillStyle = "#0d1511";
      c.fillRect(0, 0, w, h);
      sharedScreen(c, 18, 18, w - 36, h - 104, 22);
      chip(c, "● LIVE", 40, 40, 18, "#fff", "#e5484d");
      photo(c, "tutor", w - 230, h - 290, 190, 140, 16);
      box(c, w - 230, h - 290, 190, 140, 16, "transparent", "#6cc7a1", 5);
      box(c, w - 220, h - 190, 120, 32, 16, "rgba(0,0,0,.6)");
      text(c, "Tutor", w - 200, h - 167, 18, "#fff", 650);
      box(c, 40, h - 70, 300, 40, 20, "rgba(108,199,161,.16)");
      text(c, "Tutor is sharing their screen", 60, h - 43, 19, "#6cc7a1", 650);
      ["#2b3a33", "#2b3a33", "#2b3a33", "#e5484d"].forEach((bg, i) => dot(c, w / 2 + 40 + i * 76, h - 50, 24, bg));
    },
  },
  faceA: { size: [0.28, 0.21], draw: face("a", "Tobi", true) },
  faceB: { size: [0.28, 0.21], draw: face("b", "Amara") },
  faceC: { size: [0.28, 0.21], draw: face("c", "Kemi") },
  quiz: {
    size: [0.56, 0.34],
    draw: card("Week 6 quiz", "QUIZ", (c, w, h) => {
      ring(c, w - 96, 160, 54, 0.9, 14);
      text(c, "9/10", w - 96, 172, 30, INK, 800, "body", "center");
      tick(c, 52, h - 62, 20);
      text(c, "Passed", 84, h - 52, 26, GREEN, 700);
    }),
  },
  assignment: {
    size: [0.56, 0.34],
    draw: card("Responsive page", "ASSIGNMENT", (c, w, h) => {
      box(c, 32, 160, w - 64, 14, 7, "#e3efe8");
      box(c, 32, 160, w - 64, 14, 7, GREEN);
      tick(c, 52, h - 62, 20);
      text(c, "Submitted", 84, h - 52, 26, GREEN, 700);
      chip(c, "GRADE A", w - 170, h - 84, 20, "#fff", DEEP);
    }),
  },
  capstone: {
    size: [0.56, 0.34],
    draw: card("Portfolio project", "CAPSTONE", (c, w, h) => {
      box(c, 32, 156, w - 64, 70, 12, "#f3f5f4", LINE);
      [0, 1, 2].forEach((i) => dot(c, 52 + i * 18, 174, 5, ["#ff6b4a", "#ffc53d", GREEN][i]!));
      box(c, 52, 196, 150, 12, 6, "#cfe9dd");
      box(c, 220, 196, 90, 12, 6, "#e3e6e4");
      tick(c, 52, h - 46, 20);
      text(c, "Approved", 84, h - 36, 26, GREEN, 700);
      text(c, "★★★★★", w - 36, h - 36, 26, "#e0a800", 700, "body", "right");
    }),
  },
  certificate: {
    size: [1.04, 0.74],
    draw: (c, w, h) => {
      c.fillStyle = "#fbf6ea";
      c.fillRect(0, 0, w, h);
      box(c, 18, 18, w - 36, h - 36, 6, "transparent", GREEN, 10);
      box(c, 38, 38, w - 76, h - 76, 4, "transparent", "#d9a93f", 2.5);
      logo(c, w / 2 - 20, 64, 52);
      text(c, "CERTIFICATE OF COMPLETION", w / 2, 160, 26, GREEN, 800, "mono", "center");
      text(c, "This certifies that", w / 2, 212, 25, MUTED, 500, "body", "center");
      text(c, NAME, w / 2, 300, 80, INK, 800, "disp", "center");
      box(c, w / 2 - 250, 326, 500, 3, 2, LINE);
      text(c, "has successfully completed the 12-week", w / 2, 380, 25, MUTED, 500, "body", "center");
      text(c, `${TRACK} track`, w / 2, 422, 32, INK, 700, "body", "center");
      c.strokeStyle = "#1d4ed8";
      c.lineWidth = 3;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(110, 540);
      for (let x = 0; x <= 200; x += 10) c.lineTo(110 + x, 540 - Math.sin(x / 9) * 14 - (x % 30 === 0 ? 8 : 0));
      c.stroke();
      box(c, 100, 562, 240, 3, 2, LINE);
      text(c, "Programme Director", 220, 600, 21, MUTED, 600, "body", "center");
    },
  },
} satisfies Record<string, Panel>;

function face(key: string, name: string, speaking = false): Panel["draw"] {
  return (c, w, h) => {
    c.fillStyle = "#121b17";
    c.fillRect(0, 0, w, h);
    photo(c, key, 8, 8, w - 16, h - 16, 14);
    if (speaking) box(c, 8, 8, w - 16, h - 16, 14, "transparent", "#6cc7a1", 5);
    box(c, 18, h - 56, name.length * 13 + 40, 38, 19, "rgba(0,0,0,.6)");
    text(c, name, 38, h - 30, 21, "#fff", 650);
  };
}

export type PanelKey = keyof typeof PANELS;
export type Textures = {
  screen: THREE.CanvasTexture;
  drawScreen: (i: number) => void;
  panel: Record<PanelKey, THREE.CanvasTexture>;
  dispose: () => void;
};

function texture(canvas: HTMLCanvasElement, flipY = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.flipY = flipY;
  return t;
}

/** Draws every texture now (fallback fonts, grey photos), then again once the fonts and photos are in. */
export function buildTextures(fee: string): Textures {
  const screenCanvas = Object.assign(document.createElement("canvas"), { width: SW, height: SH });
  const screen = texture(screenCanvas, false);   // the screen is a glTF mesh: its UVs run top-down
  let shown = 0;
  const drawScreen = (i: number) => {
    shown = i;
    const c = screenCanvas.getContext("2d")!;
    c.clearRect(0, 0, SW, SH);
    SCREENS[i]!(c, fee);
    screen.needsUpdate = true;
  };

  const panel = {} as Record<PanelKey, THREE.CanvasTexture>;
  const drawPanels = () =>
    (Object.keys(PANELS) as PanelKey[]).forEach((k) => {
      const p: Panel = PANELS[k];
      const t = (panel[k] ??= texture(Object.assign(document.createElement("canvas"), { width: Math.round(p.size[0] * PPU), height: Math.round(p.size[1] * PPU) }), p.flip ?? true));
      const cv = t.image as HTMLCanvasElement;
      const c = cv.getContext("2d")!;
      c.clearRect(0, 0, cv.width, cv.height);
      c.save();
      shape(c, 0, 0, cv.width, cv.height, k === "card" ? 0 : 20);   // rounded corners match the 3D slab
      c.clip();
      c.fillStyle = "#fff";
      c.fillRect(0, 0, cv.width, cv.height);
      p.draw(c, cv.width, cv.height, fee);
      c.restore();
      t.needsUpdate = true;
    });

  const cs = getComputedStyle(pageRoot());
  (Object.keys(FAM) as Fam[]).forEach((k) => {
    const v = cs.getPropertyValue(`--font-${k}`).trim();
    if (v) FAM[k] = v;
  });
  drawScreen(0);
  drawPanels();
  const loads = Object.entries(PHOTOS).map(([k, src]) => {
    if (IMG[k]?.complete) return Promise.resolve();
    const im = (IMG[k] = new Image());
    im.src = src;
    return im.decode().catch(() => undefined);
  });
  Promise.all([document.fonts.ready, ...loads]).then(() => {
    drawScreen(shown);
    drawPanels();
  });

  return {
    screen,
    drawScreen,
    panel,
    dispose: () => [screen, ...Object.values(panel)].forEach((t) => t.dispose()),
  };
}
