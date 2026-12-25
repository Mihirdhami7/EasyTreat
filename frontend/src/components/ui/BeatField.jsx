import { useEffect, useRef } from "react";
import PropTypes from "prop-types";
import { useReducedMotion } from "framer-motion";

const BEAT = 2000; // ms, same as BEAT in Particles.jsx
const LIFE = 6000; // ms a beat needs to cross the background
const GAP = 60; // px between two plus signs
const BLUE = "37, 99, 235", GREEN = "22, 163, 74";

/** Plus signs behind the hero. Every beat of the heart (`from`) lights them up from the heart outwards. */
export default function BeatField({ from }) {
  const ref = useRef(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let frame = 0, visible = false, w = 0, h = 0, cx = 0, cy = 0, reach = 1;

    const draw = (time) => {
      ctx.clearRect(0, 0, w, h);
      const waves = [];
      if (!still) {
        for (let n = Math.floor(time / BEAT); n >= 0 && time - n * BEAT < LIFE; n -= 1) {
          const age = (time - n * BEAT) / LIFE;
          waves.push({ radius: 60 + reach * (1 - (1 - age) ** 1.6), strength: (1 - age) ** 0.9 });
        }
      }
      for (let y = (h % GAP) / 2; y < h; y += GAP) {
        for (let x = (w % GAP) / 2; x < w; x += GAP) {
          const dx = x - cx, dy = y - cy, away = Math.hypot(dx, dy) || 1;
          const lit = waves.reduce((max, v) => Math.max(max, Math.max(0, 1 - Math.abs(away - v.radius) / 95) * v.strength), 0);
          const px = x + (dx / away) * lit * 9, py = y + (dy / away) * lit * 9; // pushed outwards by the beat
          const arm = 4 + lit * 5, thick = 2 + lit;
          ctx.fillStyle = `rgba(${x < w / 2 ? BLUE : GREEN}, ${0.13 + lit * 0.6})`;
          ctx.fillRect(px - arm, py - thick / 2, arm * 2, thick);
          ctx.fillRect(px - thick / 2, py - arm, thick, arm * 2);
        }
      }
    };
    const loop = (time) => { draw(time); frame = visible && !still ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!frame) frame = requestAnimationFrame(loop); };

    const resize = new ResizeObserver(() => {
      if (!from.current) return; // the page is being left
      const ratio = Math.min(1.5, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const box = canvas.getBoundingClientRect(), heart = from.current.getBoundingClientRect();
      cx = heart.left - box.left + heart.width / 2; cy = heart.top - box.top + heart.height / 2;
      reach = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
      start();
    });
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); });
    resize.observe(canvas); seen.observe(canvas);
    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect(); };
  }, [from, still]);

  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 w-full h-full" />;
}

BeatField.propTypes = { from: PropTypes.shape({ current: PropTypes.object }).isRequired };
