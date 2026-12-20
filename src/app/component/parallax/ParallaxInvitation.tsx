"use client";

import React, { useEffect, useRef } from "react";
import { animate } from "framer-motion";
import "./parallax.css";

interface ParallaxInvitationProps {
  /** Foto latar dinamis, sama dengan cover wedding-invitation-v16. */
  backgroundImage: string;
  leftName?: string;
  rightName?: string;
  /** Tanggal acara terformat (mis. "12 Desember 2026"). */
  eventDate?: string;
  guestName?: string;
  /** Dipanggil saat tombol Buka Undangan diklik (mis. untuk memulai musik). */
  onOpenStart?: () => void;
  /** Dipanggil saat kamera selesai maju ke halaman pertama (hero). */
  onOpened?: () => void;
}

type Bezier = [number, number, number, number];

const TREE_CFG = [
  // Lapisan belakang (paling jauh)
  { sel: ".tree--b3", ex: -760, ey: 360, grow: 0.24, z: 0.34, rot: -7, flip: false, spin: 2.2, sway: 4.8, tilt: 0.5, swayY: 2.2, dur: "5.4s", delay: "-2.2s" },
  { sel: ".tree--b4", ex: 700, ey: 340, grow: 0.25, z: 0.38, rot: 6, flip: true, spin: -2.0, sway: 5.2, tilt: 0.52, swayY: 2.4, dur: "5.8s", delay: "-4.6s" },
  { sel: ".tree--b5", ex: -780, ey: 520, grow: 0.28, z: 0.45, rot: 1, flip: false, spin: 2.0, sway: 5.4, tilt: 0.48, swayY: 2.6, dur: "5.2s", delay: "-0.9s" },
  // Lapisan tengah
  { sel: ".tree--m3", ex: -620, ey: 300, grow: 0.28, z: 0.64, rot: -9, flip: true, spin: 2.4, sway: 6.4, tilt: 0.62, swayY: 3.0, dur: "4.8s", delay: "-3.4s" },
  { sel: ".tree--m4", ex: 640, ey: 280, grow: 0.29, z: 0.66, rot: 7, flip: false, spin: -2.2, sway: 6.6, tilt: 0.6, swayY: 3.0, dur: "5.0s", delay: "-0.8s" },
  { sel: ".tree--m5", ex: -220, ey: 790, grow: 0.34, z: 0.72, rot: 2, flip: false, spin: 2.6, sway: 7.4, tilt: 0.68, swayY: 3.4, dur: "4.6s", delay: "-2.7s" },
  { sel: ".tree--r2", ex: 720, ey: 500, grow: 0.28, z: 0.56, rot: 5, flip: false, spin: -2.2, sway: 5.8, tilt: 0.56, swayY: 2.8, dur: "5.2s", delay: "-1.6s" },
  { sel: ".tree--r1", ex: 780, ey: 430, grow: 0.3, z: 0.6, rot: -6, flip: true, spin: 2.2, sway: 6.4, tilt: 0.6, swayY: 3.0, dur: "4.9s", delay: "-3.0s" },
  // Lapisan depan (dekat kamera, blur)
  { sel: ".tree--f3", ex: -430, ey: 760, grow: 0.42, z: 0.9, rot: -8, flip: false, spin: 3.2, sway: 8.8, tilt: 0.8, swayY: 4.0, dur: "4.4s", delay: "-2.4s" },
  { sel: ".tree--f4", ex: 520, ey: 760, grow: 0.43, z: 0.93, rot: 10, flip: true, spin: -3.2, sway: 9.4, tilt: 0.84, swayY: 4.0, dur: "4.2s", delay: "-0.6s" },
  { sel: ".tree--f5", ex: -120, ey: 760, grow: 0.4, z: 1.0, rot: 0, flip: false, spin: 2.0, sway: 10.0, tilt: 0.72, swayY: 4.4, dur: "4.8s", delay: "-3.2s" },
];

const FLIGHT_PATHS = [
  // emas kiri-atas: terbang kanan lalu balik
  { x: [0, 22, 38, 22, -6, 0], y: [0, -8, -18, -24, -8, 0], z: [0, 60, 110, 50, -30, 0], rx: [0, 8, -4, 8, -2, 0], ry: [0, -10, 6, -8, 5, 0], dur: 10.5 },
  // kuning kanan-atas: terbang kiri lalu balik
  { x: [0, -24, -42, -24, 8, 0], y: [0, -6, -2, -14, -10, 0], z: [0, 45, 85, 35, -35, 0], rx: [0, -6, 8, -4, 4, 0], ry: [0, 10, -8, 6, -5, 0], dur: 12.0 },
  // kuning bawah-tengah: terbang kanan-atas lalu balik
  { x: [0, 18, 34, 14, -10, 0], y: [0, 8, 18, 22, 6, 0], z: [0, 70, 30, -25, 40, 0], rx: [0, 6, 10, -4, 2, 0], ry: [0, -12, 8, 10, -6, 0], dur: 9.6 },
  // emas kiri-bawah
  { x: [0, 22, 38, 18, 2, 0], y: [0, -8, -16, -8, 4, 0], z: [0, 55, 90, 30, -30, 0], rx: [0, 8, -4, 6, -2, 0], ry: [0, -8, 6, -6, 4, 0], dur: 11.3 },
  // krem langit: terbang kiri lalu balik
  { x: [0, -16, -30, -12, 8, 0], y: [0, 6, 14, 18, 6, 0], z: [0, 40, 80, 30, -30, 0], rx: [0, -5, 7, -3, 2, 0], ry: [0, 8, -6, 5, -3, 0], dur: 10.8 },
  // emas kecil kanan-tengah
  { x: [0, 14, 26, 12, -6, 0], y: [0, -6, -10, -4, 6, 0], z: [0, 45, 90, 35, -20, 0], rx: [0, 7, -3, 8, -2, 0], ry: [0, -10, 6, -8, 5, 0], dur: 9.0 },
];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

// Titik hilang kamera (vanishing point) dalam satuan desain panggung 478 x 850.
const VP = { x: 239, y: 418 };

// Skala awal tiap layer adegan saat kamera masih di puncak hutan (p = 0).
const SCENE_SPEC: Record<string, { s0: number }> = {
  sky: { s0: 0.84 },
  sun: { s0: 0.86 },
  cloud1: { s0: 0.86 },
  cloud2: { s0: 0.86 },
  mountainFar: { s0: 0.89 },
  mountainMain: { s0: 0.87 },
  mountainNear: { s0: 0.83 },
  mist1: { s0: 0.87 },
  mist2: { s0: 0.85 },
  mist3: { s0: 0.8 },
  meadow: { s0: 0.79 },
  path: { s0: 0.75 },
  // s0 0.96: pada skala terkecil (p = 0) + lift kamera, foto latar tetap
  // menutup penuh panggung sehingga tepi background tidak bocor saat bunga
  // sedang ber-animation in.
  colosseum: { s0: 0.96 },
  ethereal: { s0: 0.7 },
  pillarL: { s0: 0.67 },
  pillarR: { s0: 0.67 },
  creeperL: { s0: 0.67 },
  creeperR: { s0: 0.67 },
  garden: { s0: 0.6 },
  bouquetL: { s0: 0.52 },
  bouquetR: { s0: 0.52 },
  pinkVine: { s0: 0.52 },
  purpleL: { s0: 0.48 },
  purpleR: { s0: 0.48 },
};

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function flightHeadings(xs: number[], ys: number[]) {
  const n = xs.length - 1; // keyframe unik (key terakhir = key pertama)
  const raw: number[] = [];
  for (let i = 0; i < n; i++) {
    const prev = (i - 1 + n) % n;
    const next = (i + 1) % n;
    const ox = xs[next] - xs[i];
    const oy = ys[next] - ys[i];
    const ix = xs[i] - xs[prev];
    const iy = ys[i] - ys[prev];
    const lo = Math.hypot(ox, oy) || 1;
    const li = Math.hypot(ix, iy) || 1;
    const bx = ox / lo + ix / li;
    const by = oy / lo + iy / li;
    raw.push((Math.atan2(by, bx) * 180) / Math.PI + 90);
  }
  const unwrap = (angle: number, ref: number) => {
    let a = angle;
    while (a - ref > 180) a -= 360;
    while (a - ref < -180) a += 360;
    return a;
  };
  const out = [raw[0]];
  for (let i = 1; i < n; i++) out.push(unwrap(raw[i], out[i - 1]));
  out.push(unwrap(raw[0], out[n - 1]));
  return out;
}

function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, index) =>
        ch === " " ? (
          <span key={index} className="ltr space">
            &nbsp;
          </span>
        ) : (
          <span key={index} className="ltr">
            {ch}
          </span>
        )
      )}
    </>
  );
}

export default function ParallaxInvitation({
  backgroundImage,
  leftName = "",
  rightName = "",
  eventDate = "",
  guestName = "",
  onOpenStart,
  onOpened,
}: ParallaxInvitationProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLHeadingElement | null>(null);
  const butterfliesRef = useRef<HTMLDivElement | null>(null);
  const motesRef = useRef<HTMLDivElement | null>(null);
  const sceneHazeRef = useRef<HTMLDivElement | null>(null);
  const glassRef = useRef<HTMLDivElement | null>(null);
  const forestExitRef = useRef<HTMLDivElement | null>(null);
  const openGateRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);

  const callbacksRef = useRef({ onOpenStart, onOpened });
  useEffect(() => {
    callbacksRef.current = { onOpenStart, onOpened };
  }, [onOpenStart, onOpened]);

  const nameLength = Math.max(leftName.length, rightName.length, 1);
  const nameScale = Math.min(1, 9.5 / nameLength);
  const gateNames = `${leftName}${leftName && rightName ? " & " : ""}${rightName}`;
  const gateNameScale = Math.min(1, 16 / Math.max(gateNames.length, 1));

  useEffect(() => {
    const root = rootRef.current as HTMLDivElement;
    const stage = stageRef.current as HTMLDivElement;
    const world = worldRef.current as HTMLDivElement;
    const hero = heroRef.current as HTMLHeadingElement;
    const butterflies = butterfliesRef.current as HTMLDivElement;
    const forestExit = forestExitRef.current as HTMLDivElement;
    const sceneHaze = sceneHazeRef.current as HTMLDivElement;
    const glass = glassRef.current as HTMLDivElement;
    const openGate = openGateRef.current as HTMLDivElement;
    const openBtn = openBtnRef.current as HTMLButtonElement;
    const motesHost = motesRef.current as HTMLDivElement;

    if (!root || !stage || !world || !hero || !butterflies || !forestExit || !sceneHaze || !glass || !openGate || !openBtn || !motesHost) {
      return;
    }

    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let u = 1; // 1 satuan desain = u piksel
    let lastRenderSig = "";
    let forceNextRender = true;
    let rafId = 0;

    /* ------------------------------------------------------------------------
       STATE
       ------------------------------------------------------------------------ */
    const state = {
      p: 0, // progress kamera: 0 = hutan, 1 = adegan + teks
      sp: 0, // progress halus untuk render
      px: 0, // pointer X ternormalisasi (-1..1)
      py: 0, // pointer Y ternormalisasi (-1..1)
      spx: 0,
      spy: 0,
      opened: false, // undangan sedang terbuka
      busy: false, // transisi buka sedang berjalan
    };

    const layers = new Map<string, { el: HTMLElement; depth: number; _tf?: string; _op?: string }>();
    const layerEls = Array.from(world.querySelectorAll<HTMLElement>("[data-layer]"));
    layerEls.forEach((el) => {
      layers.set(el.dataset.layer || "", {
        el,
        depth: parseFloat(el.dataset.depth || "0"),
      });
    });

    /* ------------------------------------------------------------------------
       HUTAN — parallax murni tanpa masker/fade.
       ------------------------------------------------------------------------ */
    const forestTrees = TREE_CFG.map((cfg) => {
      const el = forestExit.querySelector<HTMLElement>(cfg.sel);
      if (!el) return null;
      el.style.setProperty("--sway", String(cfg.sway));
      el.style.setProperty("--sway-y", String(cfg.swayY));
      el.style.setProperty("--tilt", String(cfg.tilt));
      el.style.setProperty("--dur", cfg.dur);
      el.style.setProperty("--delay", cfg.delay);
      el.dataset.z = String(cfg.z);
      return { el, ...cfg };
    }).filter(Boolean) as Array<(typeof TREE_CFG)[number] & { el: HTMLElement }>;

    /* ------------------------------------------------------------------------
       TEKS: offset awal tiap huruf agar berkumpul di tengah kata
       ------------------------------------------------------------------------ */
    const heroLines = Array.from(hero.querySelectorAll<HTMLElement>(".hero__line")).map((line) => ({
      el: line,
      word: line.dataset.word || "",
      delay: parseFloat(line.dataset.delay || "0"),
      ltrs: Array.from(line.querySelectorAll<HTMLElement>(".ltr")),
    }));

    /* ------------------------------------------------------------------------
       RESPONSIVE STAGE — mengikuti ukuran container komponen (kolom undangan)
       ------------------------------------------------------------------------ */
    function setLayerOrigins() {
      const cx = VP.x * u;
      const cy = VP.y * u;
      layers.forEach(({ el }) => {
        const left = el.offsetLeft;
        const top = el.offsetTop;
        el.style.transformOrigin = `${(cx - left).toFixed(1)}px ${(cy - top).toFixed(1)}px`;
      });
    }

    function computeHeroOffsets() {
      heroLines.forEach((line) => {
        const lineRect = line.el.getBoundingClientRect();
        const centerX = lineRect.left + lineRect.width / 2;
        line.ltrs.forEach((ltr) => {
          if (ltr.classList.contains("space")) return;
          const rect = ltr.getBoundingClientRect();
          const letterCenter = rect.left + rect.width / 2;
          const dx = (centerX - letterCenter) * 0.9;
          ltr.dataset.dx = dx.toFixed(2);
        });
      });
    }

    function layoutStage() {
      const vw = root.clientWidth || window.innerWidth;
      const vh = root.clientHeight || window.innerHeight;
      if (!vw || !vh) return;
      const aspect = 478 / 850;
      const scale = vw / vh >= aspect ? vh / 850 : Math.max(vw / 478, vh / 850);
      u = Math.max(0.2, scale);
      stage.style.width = `${478 * u}px`;
      stage.style.height = `${850 * u}px`;
      stage.style.setProperty("--u", `${u}px`);
      // Card kaca memakai margin seperti card section Pengantin
      // (px-5 = 20px kiri-kanan, py-8 = 32px atas-bawah) dihitung dari
      // area yang terlihat, bukan dari panggung yang terpotong overscan.
      const glassInsetX = Math.max(0, (478 * u - vw) / 2) + 20;
      const glassInsetY = Math.max(0, (850 * u - vh) / 2) + 32;
      stage.style.setProperty("--glass-inset-x", `${glassInsetX}px`);
      stage.style.setProperty("--glass-inset-y", `${glassInsetY}px`);
      setLayerOrigins();
      computeHeroOffsets();
      lastRenderSig = "";
      forceNextRender = true;
    }

    /* ------------------------------------------------------------------------
       REVEAL TEKS (animate per huruf)
       Memakai CSS keyframes (transform + opacity saja) agar dianimasikan di
       compositor dan tidak tersendat saat section lain dirender.
       ------------------------------------------------------------------------ */
    function showHero(immediate = false) {
      hero.style.opacity = "";
      hero.style.filter = "";
      hero.style.visibility = "";

      // Offset awal & delay tiap huruf ditulis sebagai CSS variable.
      heroLines.forEach((line) => {
        const isAmp = line.word === "amp";
        line.ltrs.forEach((ltr, index) => {
          if (ltr.classList.contains("space")) return;
          const dx = isAmp ? 0 : parseFloat(ltr.dataset.dx || "0");
          ltr.style.setProperty("--dx", `${dx.toFixed(2)}px`);
          ltr.style.setProperty("--ld", `${((line.delay + index * 14) / 1000).toFixed(3)}s`);
        });
      });

      if (immediate || reducedMotion.matches) {
        hero.classList.add("is-instant");
      }
      hero.classList.add("is-visible");
    }

    /* ------------------------------------------------------------------------
       KAMERA: buka undangan lewat tombol (tanpa scroll)
       ------------------------------------------------------------------------ */
    let cameraCtl: { stop: () => void } | null = null;
    let transitionId = 0;
    let focusTimer = 0;
    let contentTimer = 0;

    function cancelCameraCtl() {
      if (cameraCtl) {
        try {
          cameraCtl.stop();
        } catch {
          /* ignore */
        }
        cameraCtl = null;
      }
    }

    function wait(ms: number) {
      return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
    }

    function animateCamera(to: number, duration: number, ease: Bezier) {
      cancelCameraCtl();
      return new Promise<void>((resolve) => {
        const controls = animate(state.p, to, {
          duration,
          ease,
          onUpdate: (v: number) => {
            state.p = v;
          },
        });
        cameraCtl = controls;
        Promise.resolve(controls)
          .then(() => {
            if (cameraCtl === controls) cameraCtl = null;
            resolve();
          })
          .catch(() => resolve());
      });
    }

    async function openInvitation({ immediate = false } = {}) {
      if (state.opened || state.busy) return;
      const id = ++transitionId;
      state.opened = true;
      state.busy = true;
      // Animation in bunga (termasuk bunga tengah atas yang langsung turun
      // dari atas layar) dimulai seketika saat tombol diklik.
      root.classList.add("is-opening");
      openGate.classList.add("is-hidden");
      openBtn.setAttribute("aria-expanded", "true");
      callbacksRef.current.onOpenStart?.();

      const instant = immediate || reducedMotion.matches;

      if (instant) {
        state.p = 1;
        state.sp = 1;
      } else {
        await animateCamera(1, 2.55, [0.46, 0.02, 0.2, 1]);
        if (cancelled || id !== transitionId || !state.opened) return;
        await wait(170);
        if (cancelled || id !== transitionId || !state.opened) return;
      }

      state.p = 1;
      state.sp = 1;
      state.busy = false;
      showHero(instant);
      root.classList.add("is-opened");

      // Tunda render section di bawahnya sampai animasi teks selesai agar
      // tidak berebut main thread dengan animasi teks pengantin.
      contentTimer = window.setTimeout(
        () => {
          if (cancelled) return;
          callbacksRef.current.onOpened?.();
        },
        instant ? 0 : 1900
      );

      // Pindahkan fokus ke judul agar pembaca layar langsung membaca undangan.
      focusTimer = window.setTimeout(() => {
        if (cancelled || !state.opened) return;
        hero.setAttribute("tabindex", "-1");
        try {
          hero.focus({ preventScroll: true });
        } catch {
          /* ignore */
        }
      }, instant ? 60 : 1750);
    }

    /* ------------------------------------------------------------------------
       KUPU-KUPU 3D — terbang mondar-mandir
       ------------------------------------------------------------------------ */
    const ambientAnims: Array<{ stop: () => void }> = [];

    function initButterflies() {
      if (reducedMotion.matches) return;
      Array.from(butterflies.querySelectorAll<HTMLElement>(".butterfly")).forEach((el, i) => {
        const path = FLIGHT_PATHS[i % FLIGHT_PATHS.length];
        const px = (arr: number[]) => arr.map((v) => v * u);
        const ctrl = animate(
          el,
          {
            x: px(path.x),
            y: px(path.y),
            z: px(path.z),
            rotateX: path.rx,
            rotateY: path.ry,
            rotateZ: flightHeadings(path.x, path.y),
          },
          {
            duration: path.dur,
            delay: i * 0.22,
            repeat: Infinity,
            ease: "easeInOut",
          }
        );
        ambientAnims.push(ctrl);
      });
    }

    /* ------------------------------------------------------------------------
       PARTIKEL CAHAYA & KELOPAK
       ------------------------------------------------------------------------ */
    function initMotes() {
      motesHost.innerHTML = "";
      const rnd = seededRandom(20261217);
      const count = 9;
      for (let i = 0; i < count; i++) {
        const el = document.createElement("i");
        const petal = i % 4 === 0;
        el.className = `mote${petal ? " mote--petal" : ""}`;
        const size = petal ? 5 + rnd() * 4 : 2 + rnd() * 3.2;
        const x = 8 + rnd() * 84;
        const y = 24 + rnd() * 62;
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.style.setProperty("--size", size.toFixed(2));
        motesHost.appendChild(el);

        if (reducedMotion.matches) continue;
        const rise = 26 + rnd() * 46;
        const sway = (rnd() - 0.5) * 34;
        const duration = 6.5 + rnd() * 7;
        const ctrl = animate(
          el,
          {
            x: [0, sway * 0.4, -sway * 0.2, sway * 0.3, 0],
            y: [0, -rise * 0.35, -rise * 0.7, -rise * 0.9, -rise],
            rotate: petal ? [0, 90 + rnd() * 120, 200 + rnd() * 160, 360 + rnd() * 140] : [0, 0, 0, 0, 0],
            opacity: petal ? [0, 0.8, 0.72, 0.35, 0] : [0, 0.85, 0.55, 0.25, 0],
          },
          {
            duration,
            delay: -rnd() * duration,
            repeat: Infinity,
            ease: "easeInOut",
          }
        );
        ambientAnims.push(ctrl);
      }
    }

    /* ------------------------------------------------------------------------
       RENDER — transform layer dari state.sp + pointer
       ------------------------------------------------------------------------ */
    function applyLayer(name: string, x: number, y: number, rot = 0, scale = 1) {
      const layer = layers.get(name);
      if (!layer) return;
      const tf = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      if (layer._tf !== tf) {
        layer.el.style.transform = tf;
        layer._tf = tf;
      }
    }

    function setTransform(el: HTMLElement & { _tf?: string }, tf: string) {
      if (el._tf !== tf) {
        el.style.transform = tf;
        el._tf = tf;
      }
    }

    function setOpacity(el: HTMLElement & { _op?: string }, op: string) {
      if (el._op !== op) {
        el.style.opacity = op;
        el._op = op;
      }
    }

    function pointerOffset(name: string, k = 1) {
      const layer = layers.get(name);
      if (!layer) return { x: 0, y: 0 };
      // Setelah undangan dibuka, foto latar dibuat statis; bunga & dedaunan
      // tetap mengikuti pergerakan pointer.
      if (state.opened && name === "colosseum") return { x: 0, y: 0 };
      const d = layer.depth * k * u;
      return { x: state.spx * d * 0.72, y: state.spy * d * 0.4 };
    }

    // Skala perspektif: 1/s linear terhadap jarak kamera.
    function approachScale(name: string, approach: number) {
      const spec = SCENE_SPEC[name];
      const s0 = spec ? spec.s0 : 0.8;
      return 1 / (1 + (1 / s0 - 1) * approach);
    }

    const forestHiddenState = { _hidden: false as boolean | null, el: forestExit };

    function render(force = false) {
      const sig = `${state.sp.toFixed(5)}|${state.spx.toFixed(4)}|${state.spy.toFixed(4)}`;
      if (!force && !forceNextRender && sig === lastRenderSig) return;
      lastRenderSig = sig;
      forceNextRender = false;

      const p = state.sp;
      const zoomE = 0.32 * p + 0.68 * easeOutCubic(p);
      const approach = 1 - zoomE;
      const lift = -approach * 14 * u;
      const sc = (name: string) => approachScale(name, approach);

      const place = (name: string, extraX = 0, extraY = 0, rot = 0, k = 1) => {
        const off = pointerOffset(name, k);
        applyLayer(name, off.x + extraX, off.y + extraY + lift, rot, sc(name));
      };

      place("sky", state.spx * -2.5 * u, 0, 0, 0.5);
      place("sun", state.spx * -4 * u, 0, 0, 0.7);
      place("cloud1", 5 * u, 0);
      place("cloud2", -4 * u, 0);

      place("mountainFar");
      place("mountainMain");
      place("mountainNear");
      place("mist1");
      place("mist2");
      place("meadow");
      place("path");
      place("mist3");

      // Background foto pengantin (dinamis dari data undangan v16)
      place("colosseum");

      // Kanopi samar di puncak
      const etherealLayer = layers.get("ethereal");
      if (etherealLayer) {
        place("ethereal");
        setOpacity(etherealLayer.el, smoothstep(0.16, 0.72, p).toFixed(3));
      }

      place("pillarL");
      place("pillarR");
      place("creeperL");
      place("creeperR");
      place("garden");
      place("bouquetL");
      place("bouquetR");
      place("pinkVine");
      place("purpleL");
      place("purpleR");

      // Kupu-kupu tampil saat adegan mulai terbuka
      setOpacity(butterflies, (smoothstep(0.5, 0.88, p) * 0.98).toFixed(3));

      // Kabut di depan adegan menipis saat kamera maju
      setOpacity(sceneHaze, (0.66 * Math.pow(1 - p, 1.35)).toFixed(3));

      // Lapisan kaca penuh satu halaman: muncul saat kamera masuk ke hero,
      // berada di belakang bunga (z-index world) agar bunga tetap tajam.
      setOpacity(glass, smoothstep(0.38, 0.92, p).toFixed(3));

      // Hutan: parallax murni
      const eF = easeInOutSine(clamp(p));
      for (const tr of forestTrees) {
        const x = tr.ex * eF + state.spx * (3 + tr.z * 9) * u;
        const y = tr.ey * eF + state.spy * (1.5 + tr.z * 4.5) * u;
        const s = 1 + tr.grow * eF;
        const phi = (tr.flip ? -tr.rot : tr.rot) + tr.spin * eF;
        const sx = tr.flip ? -s : s;
        const tf = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${phi.toFixed(3)}deg) scale(${sx.toFixed(4)}, ${s.toFixed(4)})`;
        setTransform(tr.el, tf);
      }

      const exitHidden = p > 0.995;
      if (forestHiddenState._hidden !== exitHidden) {
        forestExit.style.visibility = exitHidden ? "hidden" : "visible";
        forestHiddenState._hidden = exitHidden;
      }
    }

    let lastTime = performance.now();
    function tick(now: number) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const easeP = 1 - Math.exp(-dt * 13);
      state.sp += (state.p - state.sp) * easeP;
      if (Math.abs(state.sp - state.p) < 0.00015) state.sp = state.p;

      const easePtr = 1 - Math.exp(-dt * 5.2);
      state.spx += (state.px - state.spx) * easePtr;
      state.spy += (state.py - state.spy) * easePtr;

      render();
      rafId = requestAnimationFrame(tick);
    }

    /* ------------------------------------------------------------------------
       INTERAKSI
       ------------------------------------------------------------------------ */
    const handleOpenClick = () => {
      void openInvitation();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.px = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      state.py = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    };

    const handlePointerLeave = () => {
      state.px = 0;
      state.py = 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      state.px = clamp(((t.clientX - rect.left) / rect.width) * 2 - 1, -1, 1) * 0.6;
      state.py = clamp(((t.clientY - rect.top) / rect.height) * 2 - 1, -1, 1) * 0.4;
    };

    const handleDeviceOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      if (Math.abs(e.gamma) > 45 || Math.abs(e.beta) > 70) return;
      state.px = clamp(e.gamma / 32, -1, 1) * 0.55;
      state.py = clamp((e.beta - 45) / 36, -1, 1) * 0.45;
    };

    openBtn.addEventListener("click", handleOpenClick);
    root.addEventListener("pointermove", handlePointerMove, { passive: true });
    root.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("deviceorientation", handleDeviceOrientation, { passive: true });

    /* ------------------------------------------------------------------------
       RESIZE (container kolom undangan / layar)
       ------------------------------------------------------------------------ */
    let resizeRaf = 0;
    const handleResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (cancelled) return;
        layoutStage();
        render(true);
      });
    };
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(root);
    }
    window.addEventListener("resize", handleResize);

    /* ------------------------------------------------------------------------
       BOOT
       ------------------------------------------------------------------------ */
    layoutStage();
    initButterflies();
    initMotes();
    computeHeroOffsets();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (cancelled) return;
        setLayerOrigins();
        computeHeroOffsets();
        lastRenderSig = "";
        forceNextRender = true;
      });
    }

    // Setelah semua gambar (terutama yang diposisikan dari bawah) selesai
    // dimuat, hitung ulang titik pivot VP dan offset huruf.
    const imageWaiters: Array<{ img: HTMLImageElement; onDone: () => void }> = [];
    const images = Array.from(root.querySelectorAll<HTMLImageElement>("img"));
    const pendingImages = images
      .filter((img) => !img.complete)
      .map(
        (img) =>
          new Promise<void>((resolve) => {
            const onDone = () => resolve();
            imageWaiters.push({ img, onDone });
            img.addEventListener("load", onDone, { once: true });
            img.addEventListener("error", onDone, { once: true });
          })
      );
    const afterImagesReady = () => {
      if (cancelled) return;
      setLayerOrigins();
      computeHeroOffsets();
      lastRenderSig = "";
      forceNextRender = true;
      render(true);
    };
    if (pendingImages.length > 0) {
      Promise.all(pendingImages).then(afterImagesReady);
    } else {
      afterImagesReady();
    }
    const imageFallback = window.setTimeout(afterImagesReady, 1600);

    requestAnimationFrame((now) => {
      if (cancelled) return;
      lastTime = now;
      render(true);
      rafId = requestAnimationFrame(tick);
    });

    /* ------------------------------------------------------------------------
       CLEANUP
       ------------------------------------------------------------------------ */
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      window.clearTimeout(focusTimer);
      window.clearTimeout(contentTimer);
      window.clearTimeout(imageFallback);
      cancelCameraCtl();
      ambientAnims.forEach((a) => {
        try {
          a.stop();
        } catch {
          /* ignore */
        }
      });
      imageWaiters.forEach(({ img, onDone }) => {
        img.removeEventListener("load", onDone);
        img.removeEventListener("error", onDone);
      });
      openBtn.removeEventListener("click", handleOpenClick);
      root.removeEventListener("pointermove", handlePointerMove);
      root.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("deviceorientation", handleDeviceOrientation);
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <div className="parallaxInvite" ref={rootRef}>
      {/* Latar sinematik di luar panggung portrait (terlihat pada layar lebar). */}
      <div className="page-bg" aria-hidden="true">
        <div className="page-bg__glow page-bg__glow--one"></div>
        <div className="page-bg__glow page-bg__glow--two"></div>
        <img className="page-bg__blur page-bg__blur--left" src="/parallax/Tree1.png" alt="" />
        <img className="page-bg__blur page-bg__blur--right" src="/parallax/flower-png-28715.png" alt="" />
      </div>

      <div className="viewport">
        <div className="stage" ref={stageRef}>
          {/* DUNIA PARALLAX — seluruh gambar memakai asset /parallax */}
          <div className="world" ref={worldRef} aria-hidden="true">
            {/* Background foto dinamis (sama seperti cover v16) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="layer art art--couple"
              data-layer="colosseum"
              data-depth="13"
              src={backgroundImage}
              alt=""
              draggable={false}
            />

            {/* Kaca putih transparan penuh satu halaman. Berada di atas foto
                latar tetapi di bawah semua bunga (z-index layer bunga > 6). */}
            <div className="scene-glass" ref={glassRef} aria-hidden="true"></div>

            {/* Kanopi samar yang tetap tinggal di puncak adegan */}
            {/* <div className="layer tree-ethereal" data-layer="ethereal" data-depth="5">
              <img className="ethereal-tree ethereal-tree--1" src="/parallax/Tree1.png" alt="" />
              <img className="ethereal-tree ethereal-tree--2" src="/parallax/Tree1.png" alt="" />
            </div> */}

            {/* Sulur ungu memanjat pilar */}
            <div className="layer pillar-creeper pillar-creeper--left" data-layer="creeperL" data-depth="23">
              <img className="sway" src="/parallax/purple_vine.png" alt="" />
            </div>
            <div className="layer pillar-creeper pillar-creeper--right" data-layer="creeperR" data-depth="23">
              <img className="sway" src="/parallax/purple_vine.png" alt="" />
            </div>

            {/* Hamparan bunga liar foreground */}
            <div className="layer art art--garden" data-layer="garden" data-depth="30">
              <img className="sway" src="/parallax/random1.png" alt="" />
            </div>

            {/* Rangkaian bunga bawah */}
            <div className="layer flower-cluster flower-cluster--bl" data-layer="bouquetL" data-depth="36">
              <div className="flower-cluster__sway">
                <div className="flower-cluster__inner">
                  <img src="/parallax/flower-png-28715.png" alt="" />
                </div>
              </div>
            </div>
            <div className="layer flower-cluster flower-cluster--br" data-layer="bouquetR" data-depth="36">
              <div className="flower-cluster__sway">
                <div className="flower-cluster__inner flower-cluster__inner--mirror">
                  <img src="/parallax/flower-png-28715.png" alt="" />
                </div>
              </div>
            </div>

            {/* Swag mawar pink di bagian atas */}
            <div className="layer vine-pink" data-layer="pinkVine" data-depth="40">
              <img className="sway" src="/parallax/pink_vine.png" alt="" />
            </div>

            {/* Bunga gantung ungu di kedua sudut atas */}
            <div className="layer vine-purple vine-purple--left" data-layer="purpleL" data-depth="44">
              <img className="sway" src="/parallax/purple_vine.png" alt="" />
            </div>
            <div className="layer vine-purple vine-purple--right" data-layer="purpleR" data-depth="44">
              <img className="sway" src="/parallax/purple_vine.png" alt="" />
            </div>
          </div>

          {/* TEKS UNDANGAN — muncul per huruf */}
          <h1
            className="hero"
            id="parallax-hero"
            ref={heroRef}
            aria-label={`The Wedding of ${leftName}${leftName && rightName ? " & " : ""}${rightName}`}
            style={{ "--name-scale": nameScale } as React.CSSProperties}
          >
            <span className="hero__box">
              <span className="hero__line hero__line--intro" data-word="intro" data-delay="0" aria-hidden="true">
                <Letters text="The Wedding of" />
              </span>
              {leftName ? (
                <span className="hero__line hero__line--name hero__line--rahma" data-word="left" data-delay="620" aria-hidden="true">
                  <Letters text={leftName} />
                </span>
              ) : null}
              {leftName && rightName ? (
                <span className="hero__line hero__line--amp" data-word="amp" data-delay="670" aria-hidden="true">
                  <Letters text="&" />
                </span>
              ) : null}
              {rightName ? (
                <span className="hero__line hero__line--name hero__line--dika" data-word="right" data-delay="710" aria-hidden="true">
                  <Letters text={rightName} />
                </span>
              ) : null}
            </span>
          </h1>

          {/* Kupu-kupu CSS dengan kepakan sayap + gerak melayang */}
          <div className="butterflies" ref={butterfliesRef} aria-hidden="true">
            <span className="butterfly butterfly--gold butterfly--one" style={{ "--x": "28%", "--y": "18.6%", "--s": ".9", "--flap": ".44s" } as React.CSSProperties}>
              <span className="butterfly__inner"><i className="bf-wing bf-wing--l"></i><i className="bf-wing bf-wing--r"></i><i className="bf-body"></i></span>
            </span>
            <span className="butterfly butterfly--yellow butterfly--two" style={{ "--x": "79%", "--y": "23.8%", "--s": ".74", "--flap": ".36s" } as React.CSSProperties}>
              <span className="butterfly__inner"><i className="bf-wing bf-wing--l"></i><i className="bf-wing bf-wing--r"></i><i className="bf-body"></i></span>
            </span>
            <span className="butterfly butterfly--yellow butterfly--three" style={{ "--x": "59%", "--y": "72%", "--s": ".56", "--flap": ".33s" } as React.CSSProperties}>
              <span className="butterfly__inner"><i className="bf-wing bf-wing--l"></i><i className="bf-wing bf-wing--r"></i><i className="bf-body"></i></span>
            </span>
            <span className="butterfly butterfly--gold butterfly--four" style={{ "--x": "14%", "--y": "79%", "--s": ".52", "--flap": ".38s" } as React.CSSProperties}>
              <span className="butterfly__inner"><i className="bf-wing bf-wing--l"></i><i className="bf-wing bf-wing--r"></i><i className="bf-body"></i></span>
            </span>
            <span className="butterfly butterfly--cream butterfly--five" style={{ "--x": "36.5%", "--y": "27.5%", "--s": ".44", "--flap": ".35s" } as React.CSSProperties}>
              <span className="butterfly__inner"><i className="bf-wing bf-wing--l"></i><i className="bf-wing bf-wing--r"></i><i className="bf-body"></i></span>
            </span>
            <span className="butterfly butterfly--gold butterfly--six" style={{ "--x": "67%", "--y": "26%", "--s": ".38", "--flap": ".33s" } as React.CSSProperties}>
              <span className="butterfly__inner"><i className="bf-wing bf-wing--l"></i><i className="bf-wing bf-wing--r"></i><i className="bf-body"></i></span>
            </span>
          </div>

          {/* Partikel debu / kelopak melayang */}
          <div className="motes" ref={motesRef} aria-hidden="true"></div>

          {/* Kabut tipis yang menipis saat kamera maju mendekat */}
          <div className="scene-haze" ref={sceneHazeRef} aria-hidden="true"></div>

          {/* HUTAN: pembuka (semua dari asset Tree1.png) */}
          <div className="forest-exit" ref={forestExitRef} aria-hidden="true">
            <div className="forest-group forest-back" data-forest="back">
              <img className="tree tree--b3" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--b4" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--b5" src="/parallax/Tree1.png" alt="" />
            </div>

            <div className="forest-group forest-mid" data-forest="mid">
              <img className="tree tree--m3" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--m4" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--m5" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--r2" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--r1" src="/parallax/Tree1.png" alt="" />
            </div>

            <div className="forest-group forest-front-bottom" data-forest="frontBottom">
              <img className="tree tree--f3" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--f4" src="/parallax/Tree1.png" alt="" />
              <img className="tree tree--f5" src="/parallax/Tree1.png" alt="" />
            </div>
          </div>

          {/* Tombol pembuka: memulai perjalanan kamera maju ke halaman pertama */}
          <div className="open-gate" ref={openGateRef}>
            <div className="open-gate__info">
              <p className="open-gate__eyebrow">THE WEDDING OF</p>
              <p
                className="open-gate__names"
                style={{ "--gate-name-scale": gateNameScale } as React.CSSProperties}
              >
                {leftName}
                {leftName && rightName ? " & " : ""}
                {rightName}
              </p>
              {eventDate ? <p className="open-gate__date">{eventDate}</p> : null}
              <p className="open-gate__guest-label">Kepada Yth :</p>
              <p className="open-gate__guest-name">{guestName}</p>
            </div>
            <button
              className="open-invite"
              ref={openBtnRef}
              type="button"
              aria-controls="parallax-hero"
              aria-expanded="false"
            >
              <span>Buka Undangan</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4.5 12h14" />
                <path d="M12.5 6l6 6-6 6" />
              </svg>
            </button>
          </div>

          {/* Vignette, grain, dan cahaya suasana */}
          <div className="atmosphere atmosphere--vignette" aria-hidden="true"></div>
          <div className="atmosphere atmosphere--warmth" aria-hidden="true"></div>
          <div className="atmosphere atmosphere--grain" aria-hidden="true"></div>
          <div className="atmosphere atmosphere--softlight" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  );
}
