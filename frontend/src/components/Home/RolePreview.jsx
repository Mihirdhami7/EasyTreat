import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { motion, useReducedMotion } from "framer-motion";
import { FiCreditCard, FiCheck, FiClock, FiFileText, FiMail, FiPackage, FiTruck } from "react-icons/fi";

/** Counts 0..n-1 in a loop, to play a preview. Stays on the last step when motion is reduced. */
function useLoop(n, ms) {
  const still = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still) { setI(n - 1); return undefined; }
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [n, ms, still]);
  return i;
}

const Row = ({ children, on }) => (
  <div className={`flex items-center justify-between gap-3 rounded-xl px-4 py-3 text-sm transition-colors duration-500 ${on ? "bg-green-50 dark:bg-green-900/30" : "bg-slate-50 dark:bg-slate-700/50"}`}>{children}</div>
);
Row.propTypes = { children: PropTypes.node, on: PropTypes.bool };

const Tag = ({ tone = "blue", children }) => {
  const tones = { blue: "bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200", green: "bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200", yellow: "bg-yellow-100 text-yellow-900 dark:bg-yellow-900/50 dark:text-yellow-200" };
  return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>{children}</span>;
};
Tag.propTypes = { tone: PropTypes.string, children: PropTypes.node };

function Patients() {
  const slots = ["09:30", "10:00", "10:30", "11:00", "11:30", "12:00"];
  const i = useLoop(4, 1500);
  const picked = [1, 4, 2, 2][i];
  return (
    <>
      <p className="font-bold">Cardiology, choose a time</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {slots.map((s, n) => (
          <span key={s} className={`rounded-xl py-3 text-center text-sm font-semibold transition-all duration-300 ${n === picked ? "bg-gradient-to-r from-blue-600 to-green-600 text-white scale-105" : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300"}`}>{s}</span>
        ))}
      </div>
      <div className={`mt-5 rounded-xl py-3 text-center text-sm font-bold transition-colors duration-500 ${i === 3 ? "bg-green-600 text-white" : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"}`}>
        {i === 3 ? "Request sent to the doctor" : "Book this time"}
      </div>
    </>
  );
}

function Doctors() {
  const i = useLoop(4, 1300);
  return (
    <>
      <p className="font-bold">Today&apos;s patients</p>
      <div className="mt-4 space-y-2.5">
        {["10:00, follow-up", "10:30, chest pain", "11:30, first visit"].map((t, n) => (
          <Row key={t} on={i > n}>
            <span className="flex items-center gap-2.5"><FiClock className="text-slate-400" />{t}</span>
            {i > n ? <Tag tone="green">Approved</Tag> : <Tag tone="yellow">Waiting</Tag>}
          </Row>
        ))}
      </div>
    </>
  );
}

function Hospitals() {
  const i = useLoop(4, 1500);
  const cards = [["Today's appointments", 24], ["Waiting for approval", 3 - Math.min(i, 1)], ["To dispense", 5 - Math.max(0, Math.min(i, 2) - 1)], ["Low on stock", 2 - Math.max(0, i - 2)]];
  const todo = ["Appointment request", "Prescription to bill", "Cetirizine to reorder"];
  return (
    <>
      <p className="font-bold">Hospital dashboard</p>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {cards.map(([label, n]) => <div key={label} className="rounded-xl bg-slate-50 dark:bg-slate-700/50 px-4 py-3"><p className="text-xs text-slate-600 dark:text-slate-300">{label}</p><p className="text-2xl font-extrabold tabular-nums">{n}</p></div>)}
      </div>
      <p className="mt-5 text-sm font-bold">Needs attention</p>
      <div className="mt-2 space-y-2">
        {todo.map((t, n) => <Row key={t} on={i > n}><span>{t}</span>{i > n ? <Tag tone="green">Done</Tag> : <Tag tone="yellow">Open</Tag>}</Row>)}
      </div>
    </>
  );
}

function Suppliers() {
  const i = useLoop(4, 1400);
  const steps = ["Order received", "Fulfilled", "Paid by hospital"];
  return (
    <>
      <p className="font-bold flex items-center gap-2"><FiPackage className="text-blue-600 dark:text-blue-400" />New hospital order</p>
      <ol className="mt-5 space-y-5">
        {steps.map((s, n) => (
          <li key={s} className="flex items-center gap-3 text-sm">
            <span className={`w-8 h-8 rounded-full grid place-items-center transition-colors duration-500 ${i > n ? "bg-green-600 text-white" : "bg-slate-200 text-slate-400 dark:bg-slate-700"}`}><FiCheck /></span>
            <span className={i > n ? "font-semibold" : "text-slate-500 dark:text-slate-400"}>{s}</span>
          </li>
        ))}
      </ol>
    </>
  );
}

const PREVIEWS = { patients: Patients, doctors: Doctors, hospitals: Hospitals, suppliers: Suppliers };

// the moment that follows, on a small card in the corner
const NEXT = {
  hospitals: { icon: FiCreditCard, title: "Booking fee received", text: "Paid online just now" },
  doctors: { icon: FiFileText, title: "Prescription signed", text: "Ready at the pharmacy" },
  patients: { icon: FiMail, title: "Prescription in your inbox", text: "Open it any time" },
  suppliers: { icon: FiTruck, title: "On its way", text: "Packed and sent" },
};

/** Small animated example of the real screens (sample data, decorative). */
export default function RolePreview({ id }) {
  const Preview = PREVIEWS[id];
  const { icon: Icon, title, text } = NEXT[id];
  return (
    <div aria-hidden className="relative mx-auto max-w-md pb-12 pr-3 sm:pr-8">
      <span className="absolute -inset-x-2 top-8 bottom-4 sm:-inset-x-6 rounded-[2.5rem] -rotate-3 bg-gradient-to-br from-blue-200 to-green-200 dark:from-blue-900/60 dark:to-green-900/60" />
      <div className="relative min-h-[17.5rem] rounded-3xl bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-6 sm:p-8 shadow-2xl shadow-blue-950/15"><Preview /></div>
      <motion.div className="absolute bottom-0 right-0 flex items-center gap-3 rounded-2xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white p-4 pr-6 shadow-xl shadow-blue-950/20"
        initial={{ opacity: 0, y: 30, scale: 0.9 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.7, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
        <span className="w-11 h-11 rounded-xl grid place-items-center text-xl text-white bg-gradient-to-br from-blue-600 to-green-600"><Icon /></span>
        <span><span className="block text-sm font-bold">{title}</span><span className="block text-xs text-slate-600 dark:text-slate-300">{text}</span></span>
      </motion.div>
    </div>
  );
}

RolePreview.propTypes = { id: PropTypes.oneOf(Object.keys(PREVIEWS)).isRequired };
