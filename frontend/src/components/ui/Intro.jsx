import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// the shape of public/logo.svg
const LINES = [["#2563eb", "M18 43h-5a8 8 0 0 1-8-8v-6a8 8 0 0 1 8-8h8v-8a8 8 0 0 1 8-8h6a8 8 0 0 1 8 8v5"], ["#16a34a", "M46 21h5a8 8 0 0 1 8 8v6a8 8 0 0 1-8 8h-8v8a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8v-5"]];
const KEY = "easytreat_intro_seen";

/** Short logo opening, shown once per browser session. It never blocks clicks. */
export default function Intro() {
  const still = useReducedMotion();
  const [show, setShow] = useState(() => !still && !sessionStorage.getItem(KEY));
  useEffect(() => {
    if (!show) return undefined;
    const t = setTimeout(() => { sessionStorage.setItem(KEY, "1"); setShow(false); }, 1300);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-white dark:bg-slate-900" exit={{ clipPath: "inset(0 0 100% 0)" }} initial={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}>
          <svg viewBox="0 0 64 64" className="w-28 h-28">
            {LINES.map(([color, d]) => <motion.path key={color} d={d} fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.75, ease: "easeInOut" }} />)}
            <motion.path d="M32 40.5c-6-4.6-9-7.9-9-11.6a4.9 4.9 0 0 1 9-2.7 4.9 4.9 0 0 1 9 2.7c0 3.7-3 7-9 11.6z" fill="#1e79a0" style={{ transformOrigin: "center" }} initial={{ scale: 0 }} animate={{ scale: [0, 1.25, 1, 1.15, 1] }} transition={{ duration: 0.7, delay: 0.5 }} />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
