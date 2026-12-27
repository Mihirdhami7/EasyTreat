import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { FiCheck, FiX } from "react-icons/fi";
import Logo from "../ui/Logo";

const steps = (fee) => [
  { who: "Patient", problem: "Busy phone lines all morning", title: "A patient books from the sofa.", text: "No calls, no queue at the desk. They choose the doctor and the time that suits them.", field: "Visit", value: "Knee pain, Monday 10:30" },
  { who: "Patient", problem: "Queues while someone counts cash", title: "The fee is settled before they arrive.", text: "Paid safely online, so reception can greet people instead of counting change.", field: "Booking fee", value: fee ? `₹${fee}, paid online` : "Paid online" },
  { who: "Doctor", problem: "A day full of surprises", title: "The doctor stays in charge of the day.", text: "Every visit waits for a yes. A busy morning can move to a calmer afternoon.", field: "Status", value: "Accepted by the doctor" },
  { who: "Doctor", problem: "Handwriting nobody can read", title: "The prescription is clear, and never lost.", text: "Chosen from medicines your hospital has, then sent straight to the patient's email.", field: "Prescription", value: "Ibuprofen, 3 days" },
  { who: "Pharmacy", problem: "One more wait for the medicines", title: "The pharmacy already knows.", text: "The medicines are billed in moments, the stock updates itself, and the patient goes home.", field: "Medicines", value: "Billed and collected" },
];

const PINNED = "(min-width: 1024px)"; // same as the lg: classes below
const STEP_MS = 3500;

/** Large screens: a pinned story, each scroll step crosses out one problem, shows how it is solved and fills in one line of the visit (example data).
 * Phones and tablets: a normal section without the pinned empty space; the steps go on by themselves until one is tapped. */
export default function VisitRecord({ bookingFee }) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const list = steps(bookingFee);
  const [pinned, setPinned] = useState(() => window.matchMedia(PINNED).matches);
  const [tapped, setTapped] = useState(false);
  const cardRef = useRef(null);
  const visible = useInView(cardRef, { amount: 0.4 });
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const media = window.matchMedia(PINNED);
    const onChange = () => setPinned(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (pinned || tapped || reducedMotion || !visible || step >= list.length - 1) return undefined;
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [pinned, tapped, reducedMotion, visible, step, list.length]);

  useMotionValueEvent(scrollYProgress, "change", (v) => pinned && setStep(Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)))));

  const goTo = (i) => {
    if (!pinned) {
      setTapped(true);
      setStep(i);
      return;
    }
    const room = ref.current.offsetHeight - window.innerHeight;
    window.scrollTo({ top: ref.current.getBoundingClientRect().top + window.scrollY + (room * (i + 0.5)) / list.length });
  };

  return (
    <section ref={ref} id="visit" className="relative lg:h-[380vh] scroll-mt-16 bg-white dark:bg-slate-900">
      <div className="py-10 sm:py-14 overflow-hidden lg:sticky lg:top-0 lg:h-[100svh] lg:flex lg:items-center lg:pt-16 lg:pb-0">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-3 sm:gap-6 lg:gap-16 items-center">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-green-700 dark:text-green-400">One visit with EasyTreat</h2>
            <div className="relative mt-2 h-[11.75rem] sm:h-60 lg:h-[19rem]">
              <AnimatePresence initial={false}>
                <motion.div key={step} className="absolute inset-0 flex flex-col justify-center sm:block" initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -60 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
                  <p className="mb-2 lg:mb-4 flex items-center gap-2.5 sm:text-lg font-semibold text-slate-600 dark:text-slate-400">
                    <span className="shrink-0 w-6 h-6 rounded-full grid place-items-center bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 text-sm"><FiX /></span>
                    <span className="relative">{list[step].problem}
                      <motion.span aria-hidden className="absolute left-0 right-0 top-1/2 h-0.5 origin-left bg-red-600 dark:bg-red-400" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.45, duration: 0.4 }} />
                    </span>
                  </p>
                  <p className="text-[1.7rem] sm:text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.08] text-brand-ink dark:text-white">{list[step].title}</p>
                  <p className="mt-2.5 lg:mt-6 sm:text-lg max-w-md text-slate-700 dark:text-slate-300 leading-relaxed">{list[step].text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-1 lg:mt-6 flex gap-2 max-w-md">
              {list.map((s, i) => (
                <button key={s.field} type="button" aria-label={s.title} aria-current={i === step ? "step" : undefined} onClick={() => goTo(i)} className="flex-1 py-3">
                  <span className={`block h-1.5 rounded-full transition-colors duration-500 ${i <= step ? "bg-green-600" : "bg-slate-200 dark:bg-slate-700"}`} />
                </button>
              ))}
            </div>
          </div>

          <div ref={cardRef} aria-hidden className="brand-panel rounded-3xl p-3 sm:p-8">
            <motion.div className="mx-auto max-w-md rounded-2xl bg-white dark:bg-slate-800 p-4 sm:p-7 shadow-2xl" animate={{ rotate: [-1.5, 1, -0.8, 1.2, 0][step] }} transition={{ type: "spring", stiffness: 90, damping: 12 }}>
              <div className="hidden sm:flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700">
                <Logo />
                <span className="text-sm text-slate-500 dark:text-slate-400">Example visit</span>
              </div>
              {list.map((s, i) => {
                const done = i <= step;
                return (
                  <div key={s.field} className="flex items-center gap-3 sm:gap-4 py-1.5 sm:py-3.5">
                    <motion.span className={`w-8 h-8 shrink-0 rounded-full grid place-items-center transition-colors duration-300 ${done ? "bg-green-600 text-white" : "bg-slate-100 dark:bg-slate-700 text-transparent"}`} animate={{ scale: i === step ? [1, 1.35, 1] : 1 }} transition={{ duration: 0.45 }}><FiCheck /></motion.span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">{s.field}</p>
                      <div className="relative h-5 sm:h-6">
                        <span className={`absolute inset-y-1.5 left-0 w-2/3 rounded bg-slate-100 dark:bg-slate-700 transition-opacity ${done ? "opacity-0" : ""}`} />
                        <motion.p initial={false} animate={{ clipPath: done ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }} transition={{ duration: 0.6 }} className="absolute inset-0 truncate text-sm sm:text-base font-bold text-slate-900 dark:text-white">{s.value}</motion.p>
                      </div>
                    </div>
                    <span className={`text-xs font-semibold transition-opacity duration-500 text-blue-700 dark:text-blue-300 ${done ? "" : "opacity-0"}`}>{s.who}</span>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

VisitRecord.propTypes = { bookingFee: PropTypes.number };
