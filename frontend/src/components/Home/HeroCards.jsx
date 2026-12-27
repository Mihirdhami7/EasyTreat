import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FiActivity, FiCheck, FiClock, FiFileText, FiMail, FiUsers } from "react-icons/fi";
import { doctorPhoto } from "../../constants/images";
import { statsShape } from "./shapes";

const ease = [0.22, 1, 0.36, 1];
const STEPS = ["Choose a doctor", "Doctor accepts", "Visit confirmed"];
const PULSE = "M0 20h38l6-8 7 8h12l5 6 8-24 9 32 6-14h14l7-7 7 7h61";

/** Counts up from 0 to `value`. */
function CountUp({ value }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (still) { setShown(value); return undefined; }
    const run = animate(0, value, { duration: 1.6, delay: 0.5, ease, onUpdate: (v) => setShown(Math.round(v)) });
    return () => run.stop();
  }, [value, still]);
  return <span className="tabular-nums">{shown.toLocaleString("en-IN")}</span>;
}
CountUp.propTypes = { value: PropTypes.number.isRequired };

/** Glass card that slides in from its side and then floats slowly. */
function Card({ side, place, delay, icon: Icon, title, children }) {
  const still = useReducedMotion();
  return (
    <motion.li className={`absolute w-60 ${place}`} initial={still ? false : { opacity: 0, x: side * 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay, ease }}>
      <motion.div
        className="rounded-2xl border border-white dark:border-slate-700 bg-white/85 dark:bg-slate-800/85 p-4 shadow-xl shadow-blue-950/10 text-left"
        animate={still ? undefined : { y: [0, -9, 0] }} transition={{ duration: 5.5, delay, repeat: Infinity, ease: "easeInOut" }}
      >
        <p className="flex items-center gap-2.5 text-sm font-bold text-brand-ink dark:text-white">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-blue-600 to-green-600 text-white"><Icon /></span>{title}
        </p>
        <div className="mt-3">{children}</div>
      </motion.div>
    </motion.li>
  );
}
Card.propTypes = { side: PropTypes.number.isRequired, place: PropTypes.string.isRequired, delay: PropTypes.number.isRequired, icon: PropTypes.elementType.isRequired, title: PropTypes.string.isRequired, children: PropTypes.node };

const small = "text-xs text-slate-600 dark:text-slate-300";
const big = "text-3xl font-extrabold text-blue-700 dark:text-blue-300";

/** The three steps of a booking, ticked one after the other, again and again. */
function Booking() {
  const still = useReducedMotion();
  const [done, setDone] = useState(STEPS.length);
  useEffect(() => {
    if (still) return undefined;
    const t = setInterval(() => setDone((n) => (n > STEPS.length ? 0 : n + 1)), 1100);
    return () => clearInterval(t);
  }, [still]);
  return (
    <ol className="space-y-2">
      {STEPS.map((step, i) => (
        <li key={step} className={`flex items-center gap-2.5 ${small}`}>
          <span className={`grid h-5 w-5 place-items-center rounded-full text-white transition-colors duration-500 ${i < done ? "bg-green-600" : "bg-slate-300 dark:bg-slate-600"}`}>
            <FiCheck className={`h-3 w-3 transition-transform duration-300 ${i < done ? "scale-100" : "scale-0"}`} />
          </span>{step}
        </li>
      ))}
    </ol>
  );
}

/** Large screens: what EasyTreat offers, on both sides of the heart. Numbers come from the live data; one that is not there is left out. */
export default function HeroCards({ stats, doctors }) {
  const still = useReducedMotion();
  const loop = (delay = 0) => ({ duration: 4, delay, times: [0, 0.3, 0.9, 1], repeat: Infinity, ease: "easeInOut" });

  return (
    <ul aria-label="What you get" className="pointer-events-none absolute inset-x-0 top-16 bottom-0 z-10 mx-auto hidden max-w-[96rem] xl:block">
      <Card side={-1} place="left-[4%] top-[12%]" delay={0.6} icon={FiUsers} title="Doctors you can trust">
        <div className="flex items-center justify-between gap-3">
          {doctors.length > 0 && <span className={big}><CountUp value={doctors.length} /></span>}
          <span className="flex -space-x-2.5">
            {doctors.slice(0, 4).map((d) => <img key={d._id || d.id || d.name} src={doctorPhoto(d)} alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-white dark:ring-slate-800" />)}
          </span>
        </div>
        <p className={`mt-1 ${small}`}>Checked by their hospital first</p>
      </Card>

      <Card side={-1} place="left-[7%] bottom-[14%]" delay={0.8} icon={FiClock} title="Book 24/7, from home"><Booking /></Card>

      <Card side={1} place="right-[4%] top-[14%]" delay={0.7} icon={FiFileText} title="Digital prescriptions">
        <div aria-hidden className="space-y-2">
          {["w-full", "w-4/5", "w-3/5"].map((w, i) => (
            <div key={w} className={`h-2 ${w}`}>
              <motion.div className="h-full origin-left rounded-full bg-blue-200 dark:bg-blue-500/50" animate={still ? undefined : { scaleX: [0, 1, 1, 0] }} transition={loop(i * 0.25)} />
            </div>
          ))}
        </div>
        <p className={`mt-3 flex items-center gap-2 ${small}`}><FiMail className="text-green-600 dark:text-green-400" /> Sent to your email</p>
      </Card>

      <Card side={1} place="right-[7%] bottom-[12%]" delay={0.9} icon={FiActivity} title="Know your health">
        <svg aria-hidden viewBox="0 0 180 40" className="w-full">
          <path d={PULSE} fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-200 dark:text-slate-700" />
          <motion.path d={PULSE} fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" animate={still ? undefined : { pathLength: [0, 1, 1], opacity: [1, 1, 0] }} transition={{ duration: 3, times: [0, 0.75, 1], repeat: Infinity, ease: "easeInOut" }} />
        </svg>
        <p className={`mt-1 flex items-baseline gap-2 ${small}`}>
          {stats.diseases.length > 0 && <span className={big}><CountUp value={stats.diseases.length} /></span>} Conditions explained simply
        </p>
      </Card>
    </ul>
  );
}

HeroCards.propTypes = { stats: statsShape.isRequired, doctors: PropTypes.array.isRequired };

/** Phones and tablets: only the numbers, under the buttons. */
export function HeroNumbers({ stats, doctors }) {
  const still = useReducedMotion();
  const numbers = [[doctors.length, "Doctors"], [stats.hospitals.length, "Hospitals"], [stats.diseases.length, "Health guides"]].filter(([n]) => n > 0);
  if (!numbers.length) return null;
  return (
    <motion.dl className="mt-8 flex justify-center gap-2.5 sm:gap-4 xl:hidden" initial={still ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
      {numbers.map(([n, label]) => (
        <div key={label} className="flex min-w-[6.5rem] flex-col-reverse rounded-2xl border border-white dark:border-slate-700 bg-white/85 dark:bg-slate-800/85 px-3 py-3 shadow-lg shadow-blue-950/10 sm:min-w-[9rem]">
          <dt className={small}>{label}</dt><dd className="text-2xl font-extrabold text-blue-700 dark:text-blue-300"><CountUp value={n} /></dd>
        </div>
      ))}
    </motion.dl>
  );
}

HeroNumbers.propTypes = HeroCards.propTypes;
