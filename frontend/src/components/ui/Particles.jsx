import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useReducedMotion } from "framer-motion";

const DOT = "#dbeafe";
const LIT = "#fde047";
const BEAT = 2000; // ms
const bump = (phase, at, width) => Math.exp(-((phase - at) ** 2) / width);

/**
 * A 3D cloud of dots that takes a shape and flows into the next one when `shape` changes.
 * It turns a little (`turn`) and with the pointer (`follow`), and dots move away from it. `spots` ([x, y, radius]) light up part of the shape.
 * `colors` are picked by the 4th value of a point, `beat` makes it beat every 2 seconds.
 * A 5th value (the direction the surface faces) gives the shape light and shadow, so it looks solid.
 * Drawing stops while the canvas is off screen; with reduced motion only still frames are drawn.
 */
export default function Particles({ shape, spots = null, colors = null, beat = false, count = 1900, turn = 0.55, follow = 0.5, scale = 0.46, className = "" }) {
  const canvasRef = useRef(null);
  const live = useRef({});
  const still = useReducedMotion();
  Object.assign(live.current, { spots, colors, beat, turn, follow, scale });

  useEffect(() => {
    const n = window.innerWidth < 640 ? Math.round(count * 0.6) : count;
    live.current.target = shape(n);
    live.current.dots ??= live.current.target.map(() => ({ x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 4, z: (Math.random() - 0.5) * 3, ease: 0.025 + Math.random() * 0.06, px: 0, py: 0 }));
  }, [shape, count]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const pointer = { x: -9999, y: -9999, turn: 0, tilt: 0 };
    let frame = 0, visible = false, w = 0, h = 0, angle = 0, tilt = 0;

    const draw = (time) => {
      const s = live.current;
      ctx.clearRect(0, 0, w, h);
      angle += ((still ? 0 : Math.sin(time / 2600) * s.turn + pointer.turn * s.follow) - angle) * 0.06;
      tilt += (pointer.tilt * s.follow * 0.5 - tilt) * 0.06;
      const phase = (time % BEAT) / BEAT;
      const thump = s.beat && !still ? 1 + 0.11 * bump(phase, 0.08, 0.0016) + 0.06 * bump(phase, 0.24, 0.0022) : 1;
      const size = Math.min(h, w * 1.25) * s.scale * thump;
      const cos = Math.cos(angle), sin = Math.sin(angle);
      s.dots.forEach((d, i) => {
        const [tx, ty, tz, tone, face] = s.target[i];
        const e = still ? 1 : d.ease;
        d.x += (tx - d.x) * e; d.y += (ty - d.y) * e; d.z += (tz - d.z) * e;
        const x3 = d.x * cos + d.z * sin, z3 = d.z * cos - d.x * sin;
        const y3 = d.y + z3 * tilt;
        const near = 1 / (1 - z3 * 0.35);
        let x = w / 2 + x3 * size * near, y = h / 2 + y3 * size * near;
        const dx = x - pointer.x, dy = y - pointer.y, dist = Math.hypot(dx, dy);
        const push = dist < 70 ? (70 - dist) * 0.45 : 0;
        d.px += ((push ? (dx / (dist || 1)) * push : 0) - d.px) * 0.14;
        d.py += ((push ? (dy / (dist || 1)) * push : 0) - d.py) * 0.14;
        x += d.px; y += d.py;
        let alpha = Math.max(0.15, Math.min(1, 0.6 + z3)) * (s.spots ? 0.45 : 1), dot = 2.2;
        if (face) {
          const fx = face[0] * cos + face[2] * sin, fz = face[2] * cos - face[0] * sin;
          if (fz < -0.05) return; // the back is hidden, as on a solid object
          const light = Math.max(0, -0.5 * fx - 0.55 * face[1] + 0.67 * fz); // from the top left
          alpha = 1 - 0.85 * light ** 1.5; dot = 2.9 - light * 1.1;
        }
        const lit = s.spots?.some(([sx, sy, r]) => Math.hypot(tx - sx, ty - sy) < r);
        ctx.globalAlpha = lit ? 1 : alpha;
        ctx.fillStyle = lit ? LIT : s.colors ? s.colors[tone] : DOT;
        const r = (lit ? 2.9 : dot) * near;
        ctx.fillRect(x, y, r, r);
      });
    };
    const loop = (time) => { draw(time); frame = visible && !still ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!frame) frame = requestAnimationFrame(loop); };
    live.current.redraw = start;

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      start();
    });
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    const move = (e) => {
      if (!visible || e.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      Object.assign(pointer, { x: e.clientX - box.left, y: e.clientY - box.top, turn: (e.clientX / window.innerWidth - 0.5) * 2, tilt: (e.clientY / window.innerHeight - 0.5) * 2 });
    };
    resize.observe(canvas); seen.observe(canvas);
    if (!still) window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); window.removeEventListener("pointermove", move); };
  }, [still]);

  useEffect(() => { live.current.redraw?.(); }, [shape, spots, still]);

  return <canvas ref={canvasRef} aria-hidden className={`block w-full h-full ${className}`} />;
}

Particles.propTypes = {
  shape: PropTypes.func.isRequired, spots: PropTypes.array, colors: PropTypes.arrayOf(PropTypes.string), beat: PropTypes.bool, count: PropTypes.number, turn: PropTypes.number, follow: PropTypes.number,
  scale: PropTypes.number, className: PropTypes.string,
};
