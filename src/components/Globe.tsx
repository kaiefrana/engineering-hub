"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import * as THREE from "three";

type Props = {
  className?: string;
  style?: CSSProperties;
  arcs?: number;
  speed?: number;
};

const RAD = 2.7;
const FOV = 40;
const DIST = 15.8;

const DUST_VERT = /* glsl */ `
attribute float seed;
uniform float uT, uScale, uIn, uScan;
uniform vec3 uM;
varying float vL, vS, vA;
void main(){
  vec3 p = position * (.55 + .45 * uIn) * (1. + .018 * sin(uT * .9 + seed * 9.));
  vec4 wp = modelMatrix * vec4(p, 1.);
  vec3 dd = wp.xyz - uM; dd.z *= .5;
  float f = smoothstep(1.7, 0., length(dd));
  wp.xyz += normalize(dd + vec3(1e-4)) * f * f * .55;
  vec4 mv = viewMatrix * wp;
  float scan = exp(-pow((position.y - uScan) / .24, 2.));
  float far = smoothstep(-18.6, -12.6, mv.z);
  vL = scan + f * .9; vS = seed; vA = uIn * (.28 + .72 * far);
  gl_PointSize = uScale * (.026 + .028 * seed + .07 * scan + .05 * f) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const DUST_FRAG = /* glsl */ `
precision highp float;
varying float vL, vS, vA;
void main(){
  float d = length(gl_PointCoord - .5); if (d > .5) discard;
  vec3 c = mix(vec3(.30,.50,.18), vec3(.86,1.,.64), clamp(vL + .12 * vS, 0., 1.));
  gl_FragColor = vec4(c, smoothstep(.5, .1, d) * (.42 + .58 * vL) * vA);
}`;

const LINK_VERT = /* glsl */ `
attribute float aT, aS;
varying float vT, vS;
void main(){ vT = aT; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

const LINK_FRAG = /* glsl */ `
precision highp float;
uniform float uT, uIn;
varying float vT, vS;
void main(){
  float d = abs(vT - fract(uT * .33 + vS * 3.)); d = min(d, 1. - d);
  float g = exp(-d * d * 300.);
  gl_FragColor = vec4(mix(vec3(.45,.72,.32), vec3(.92,1.,.78), g), (.09 + .9 * g) * uIn);
}`;

const NODE_VERT = /* glsl */ `
attribute float seed;
uniform float uT, uScale, uIn;
varying float vP, vA;
void main(){
  vec4 mv = modelViewMatrix * vec4(position, 1.);
  vP = .5 + .5 * sin(uT * 1.5 + seed * 14.); vA = uIn;
  gl_PointSize = uScale * (.085 + .07 * vP) / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const NODE_FRAG = /* glsl */ `
precision highp float;
varying float vP, vA;
void main(){
  float d = length(gl_PointCoord - .5); if (d > .5) discard;
  float g = smoothstep(.5, 0., d);
  gl_FragColor = vec4(vec3(.85,1.,.7) * (g * .7 + smoothstep(.15, .04, d)), (g * .7 + .3) * vA * (.5 + .5 * vP));
}`;

const GLOW_VERT = /* glsl */ `
uniform float uT, uScale, uIn;
varying float vA;
void main(){
  vec4 mv = modelViewMatrix * vec4(0., 0., 0., 1.);
  vA = uIn * (.8 + .2 * sin(uT * 1.8));
  gl_PointSize = uScale * 3.4 / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const GLOW_FRAG = /* glsl */ `
precision highp float;
varying float vA;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  gl_FragColor = vec4(.62, .85, .38, pow(max(1. - d, 0.), 2.4) * .42 * vA);
}`;

function sph(la: number, lo: number, r: number): [number, number, number] {
  const c = Math.cos(la);
  return [Math.cos(lo) * c * r, Math.sin(la) * r, Math.sin(lo) * c * r];
}

export default function Globe({ className, style, arcs = 0, speed = 1 }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [telemetry, setTelemetry] = useState({ yaw: 0, pitch: 0, vel: 0.36 });
  const hovRef = useRef(false);
  hovRef.current = hovered;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    const small = window.innerWidth < 900;
    const DPR = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 2);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y";
    el.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.set(0, 0, DIST);
    const root = new THREE.Group();
    const world = new THREE.Group();
    root.add(world);
    scene.add(root);

    let seedN = 4242;
    const R = () => ((seedN = (seedN * 16807) % 2147483647) - 1) / 2147483646;
    const f32 = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n);

    const uni: Record<string, THREE.IUniform> = {
      uT: { value: 0 },
      uScale: { value: 600 },
      uIn: { value: reduced ? 1 : 0 },
      uScan: { value: 0 },
      uM: { value: new THREE.Vector3(99, 99, 0) },
    };
    const mat = (vertexShader: string, fragmentShader: string) =>
      new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

    // 1. Original 3200 glowing dust sphere
    const N = small ? 1800 : 3200, GA = Math.PI * (3 - Math.sqrt(5));
    const dp: number[] = [], ds: number[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = GA * i;
      dp.push(Math.cos(a) * r * RAD, y * RAD, Math.sin(a) * r * RAD);
      ds.push(R());
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", f32(dp, 3));
    dg.setAttribute("seed", f32(ds, 1));
    const dust = new THREE.Points(dg, mat(DUST_VERT, DUST_FRAG));
    dust.frustumCulled = false;
    world.add(dust);

    // 2. Original neural network + travelling signals
    const M = small ? 80 : 130, np: number[][] = [];
    for (let i = 0; i < M; i++) {
      const y = 1 - (2 * (i + 0.5)) / M, r = Math.sqrt(1 - y * y), a = GA * i * 1.7;
      const k = RAD * (0.35 + 0.65 * Math.pow(R(), 0.5));
      np.push([Math.cos(a) * r * k, y * k, Math.sin(a) * r * k]);
    }
    const lp: number[] = [], lt: number[] = [], ls: number[] = [], seen: Record<string, 1> = {};
    np.forEach((p, ia) => {
      np.map((q, ib) => [ib, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2])
        .filter((o) => o[0] !== ia)
        .sort((x, y) => x[1] - y[1])
        .slice(0, 3)
        .forEach((o) => {
          const key = Math.min(ia, o[0]) + "_" + Math.max(ia, o[0]);
          if (seen[key]) return;
          seen[key] = 1;
          const q = np[o[0]], sd = R();
          lp.push(p[0], p[1], p[2], q[0], q[1], q[2]);
          lt.push(0, 1);
          ls.push(sd, sd);
        });
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", f32(lp, 3));
    lg.setAttribute("aT", f32(lt, 1));
    lg.setAttribute("aS", f32(ls, 1));
    const linkMat = mat(LINK_VERT, LINK_FRAG);
    world.add(new THREE.LineSegments(lg, linkMat));

    const nf: number[] = [], nsd: number[] = [];
    np.forEach((p) => { nf.push(p[0], p[1], p[2]); nsd.push(R()); });
    const ng = new THREE.BufferGeometry();
    ng.setAttribute("position", f32(nf, 3));
    ng.setAttribute("seed", f32(nsd, 1));
    world.add(new THREE.Points(ng, mat(NODE_VERT, NODE_FRAG)));

    // 2b. Original surface data arcs
    if (arcs > 0) {
      const ap: number[] = [], at: number[] = [], asd: number[] = [];
      for (let n = 0; n < arcs; n++) {
        const p1 = sph((R() - 0.5) * 2.0, R() * 6.2832, RAD), p2 = sph((R() - 0.5) * 2.0, R() * 6.2832, RAD);
        const sd0 = R(), md = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2];
        const ml = Math.hypot(md[0], md[1], md[2]) || 1, cr = (RAD * 1.7) / ml;
        const bz = (t: number): number[] => {
          const u = 1 - t;
          return [0, 1, 2].map((k) => u * u * p1[k] + 2 * u * t * md[k] * cr + t * t * p2[k]);
        };
        for (let s = 0; s < 28; s++) {
          ap.push(...bz(s / 28), ...bz((s + 1) / 28));
          at.push(s / 28, (s + 1) / 28);
          asd.push(sd0, sd0);
        }
      }
      const ag = new THREE.BufferGeometry();
      ag.setAttribute("position", f32(ap, 3));
      ag.setAttribute("aT", f32(at, 1));
      ag.setAttribute("aS", f32(asd, 1));
      world.add(new THREE.LineSegments(ag, linkMat));
    }

    // 3. Original AI Core + soft glow
    const core = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.78, 1)),
      new THREE.LineBasicMaterial({ color: 0xdff3bd, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending })
    );
    world.add(core);
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", f32([0, 0, 0], 3));
    world.add(new THREE.Points(gg, mat(GLOW_VERT, GLOW_FRAG)));

    // 4. 3 Saturn-like Rings OUTSIDE the globe (RAD = 2.7 -> rings at 3.3, 3.6, 3.9)
    const orbits: { tiltG: THREE.Group; pivot: THREE.Group; speed: number; idx: number }[] = [];
    [
      { r: 3.3, tilt: [1.18, 0.25, 0.1] as [number, number, number], sp: 0.48, op: 0.42, ms: 0.065, st: 0.4 },
      { r: 3.6, tilt: [1.34, -0.32, -0.18] as [number, number, number], sp: -0.34, op: 0.28, ms: 0.052, st: 2.5 },
      { r: 3.9, tilt: [0.95, 0.42, 0.26] as [number, number, number], sp: 0.24, op: 0.18, ms: 0.044, st: 4.3 },
    ].forEach((o) => {
      const tiltG = new THREE.Group();
      tiltG.rotation.set(...o.tilt);
      const pivot = new THREE.Group();
      pivot.rotation.z = o.st;
      pivot.add(new THREE.Mesh(
        new THREE.TorusGeometry(o.r, 0.008, 8, 180),
        new THREE.MeshBasicMaterial({ color: 0xc4f296, transparent: true, opacity: o.op, blending: THREE.AdditiveBlending, depthWrite: false })
      ));
      const moon = new THREE.Group();
      moon.position.set(o.r, 0, 0);
      moon.add(
        new THREE.Mesh(new THREE.SphereGeometry(o.ms, 16, 16), new THREE.MeshBasicMaterial({ color: 0xeeffdb })),
        new THREE.Mesh(new THREE.SphereGeometry(o.ms, 16, 16), new THREE.MeshBasicMaterial({ color: 0xeeffdb })),
        new THREE.Mesh(new THREE.SphereGeometry(o.ms * 2.5, 16, 16), new THREE.MeshBasicMaterial({ color: 0xa6eb73, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      pivot.add(moon);
      tiltG.add(pivot);
      root.add(tiltG);
      orbits.push({ tiltG, pivot, speed: o.sp, idx: orbits.length });
    });

    // Sizing
    let W = 1, H = 1, baseS = 1, curHH = 5;
    const resize = () => {
      const r = el.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      curHH = Math.tan((FOV * Math.PI) / 360) * DIST;
      uni.uScale.value = (H * DPR) / (2 * Math.tan((FOV * Math.PI) / 360));
      const pxu = H / (2 * curHH);
      baseS = Math.min(1.18, (Math.min(W, H) * 0.88) / (2 * 4.0 * pxu));
      root.scale.setScalar(baseS);
      if (reduced) renderer.render(scene, camera);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    // Pointer drag (360deg rotation) + cursor interaction
    const ptr = { x: 0, y: 0 }, sm = { x: 0, y: 0 };
    let live = false, drag = false, px = 0, py = 0, rotY = 0, rotX = 0, velY = 0.36 * speed, velX = 0;

    const onDown = (e: PointerEvent) => { drag = true; setDragging(true); px = e.clientX; py = e.clientY; };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      live = true;
      if (drag) {
        const dx = e.clientX - px, dy = e.clientY - py;
        rotY += dx * 0.008;
        rotX = Math.max(-1.25, Math.min(1.25, rotX + dy * 0.007));
        velY = dx * 0.18; velX = dy * 0.14;
        px = e.clientX; py = e.clientY;
      }
    };
    const onUp = () => { drag = false; setDragging(false); };
    const onLeave = () => { live = false; drag = false; setDragging(false); setHovered(false); };

    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    el.addEventListener("pointerleave", onLeave);

    let visible = true;
    const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; });
    io.observe(el);
    const onLost = (e: Event) => { e.preventDefault(); visible = false; };
    canvas.addEventListener("webglcontextlost", onLost);

    let last = performance.now(), raf = 0, tick = 0;
    const start = last;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      uni.uT.value += dt;

      const e = Math.min(1, Math.max(0, (now - start - 250) / 2200));
      const ease = 1 - Math.pow(1 - e, 3);
      uni.uIn.value = ease;

      const hov = hovRef.current ? 1 : 0;
      root.position.y += (hov * 0.24 - root.position.y) * 0.1;
      root.scale.setScalar(baseS * (0.82 + 0.18 * ease));

      sm.x += (ptr.x - sm.x) * 0.05;
      sm.y += (ptr.y - sm.y) * 0.05;

      if (!drag) {
        const baseSp = (0.36 + (live ? 0.22 : 0)) * speed;
        velY += (baseSp - velY) * 0.04;
        velX *= 0.92;
        rotY += dt * velY;
        rotX = Math.max(-1.25, Math.min(1.25, rotX + dt * velX));
      }

      world.rotation.y = rotY;
      world.rotation.x = rotX + Math.sin(uni.uT.value * 0.3) * 0.04;
      world.rotation.z = sm.x * 0.06;
      camera.position.x = -sm.x * 0.5;
      camera.position.y = -sm.y * 0.3;
      camera.lookAt(0, 0, 0);

      core.rotation.y -= dt * 0.5;
      core.rotation.x += dt * 0.3;
      orbits.forEach((o) => { o.pivot.rotation.z += dt * o.speed; o.tiltG.rotation.y += dt * (o.idx % 2 === 0 ? 0.22 : -0.18); o.tiltG.rotation.x += Math.sin(uni.uT.value * 0.6 + o.idx) * dt * 0.14; });

      (uni.uM.value as THREE.Vector3).set(live ? ptr.x * curHH * camera.aspect : 99, live ? ptr.y * curHH : 99, 0);
      const tgt = live ? Math.max(-RAD, Math.min(RAD, sm.y * RAD * 1.35)) : Math.sin(uni.uT.value * 0.7) * RAD * 0.95;
      uni.uScan.value += (tgt - uni.uScan.value) * 0.08;

      tick++;
      if (tick % 5 === 0) {
        const yD = Math.round(((rotY * 180) / Math.PI) % 360);
        setTelemetry({
          yaw: yD < 0 ? yD + 360 : yD,
          pitch: Math.round((rotX * 180) / Math.PI),
          vel: Number(Math.abs(velY).toFixed(2)),
        });
      }

      renderer.render(scene, camera);
    };

    if (reduced) renderer.render(scene, camera);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      scene.traverse((o: THREE.Object3D) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mm = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mm)) mm.forEach((x) => x.dispose());
        else mm?.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [arcs, speed]);

    const pillStyle: CSSProperties = {
    position: "absolute",
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    padding: "4px 11px",
    borderRadius: "999px",
    background: "rgba(18, 22, 18, 0.72)",
    border: hovered
      ? "1px solid rgba(168, 226, 122, 0.36)"
      : "1px solid rgba(195, 220, 180, 0.16)",
    backdropFilter: "blur(6px)",
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    fontSize: "10.5px",
    letterSpacing: "0.02em",
    color: "rgba(226, 238, 218, 0.88)",
    pointerEvents: "none",
    zIndex: 5,
    whiteSpace: "nowrap",
    transition: "border-color 0.25s ease",
  };

  const dotStyle: CSSProperties = {
    width: "4.5px",
    height: "4.5px",
    borderRadius: "50%",
    background: dragging ? "#ffd166" : "#9fe06e",
    boxShadow: "0 0 6px rgba(159, 224, 110, 0.7)",
    flexShrink: 0,
  };

  return (
    <div
      ref={host}
      className={className}
      onPointerEnter={() => setHovered(true)}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        cursor: dragging ? "grabbing" : "grab",
        ...style,
      }}
    >
      <div style={{ ...pillStyle, top: "14%", left: "46%", transform: "translateX(-50%)" }}>
        <span style={dotStyle} />
        <span>vel {telemetry.vel.toFixed(2)} r/s</span>
      </div>

      <div style={{ ...pillStyle, top: "48%", left: "6%" }}>
        <span style={dotStyle} />
        <span>yaw {telemetry.yaw}°</span>
      </div>

      <div style={{ ...pillStyle, bottom: "14%", left: "54%", transform: "translateX(-50%)" }}>
        <span>
          pitch {telemetry.pitch}° · {dragging ? "manual" : "auto"}
        </span>
        <span style={dotStyle} />
      </div>
    </div>
  );
}

      