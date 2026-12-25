import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { animate, motion, useReducedMotion } from "framer-motion";
import { FiDollarSign, FiFileText, FiHome, FiSettings, FiTruck } from "react-icons/fi";

// Example data. "All hospitals" is the sum of the others.
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOSPITALS = [
  { name: "City Care", doctors: 18, patients: 640, revenue: 86400, visits: [22, 30, 28, 35, 33, 40, 24] },
  { name: "Green Valley", doctors: 11, patients: 380, revenue: 51200, visits: [14, 18, 16, 20, 19, 24, 15] },
  { name: "Sunrise", doctors: 7, patients: 215, revenue: 28900, visits: [8, 10, 9, 12, 11, 15, 9] },
];
const sum = (list) => list.reduce((a, b) => a + b, 0);
const total = (key) => sum(HOSPITALS.map((h) => h[key]));
const VIEWS = [
  { name: "All hospitals", doctors: total("doctors"), patients: total("patients"), revenue: total("revenue"), visits: DAYS.map((_, i) => sum(HOSPITALS.map((h) => h.visits[i]))) },
  ...HOSPITALS,
];
const TOP = Math.max(...VIEWS[0].visits);
const MOST = Math.max(...HOSPITALS.map((h) => sum(h.visits)));
const MENU = [[FiHome, "Dashboard"], [FiFileText, "Hospitals"], [FiTruck, "Suppliers"], [FiDollarSign, "Finance"], [FiSettings, "Settings"]];
const ease = [0.22, 1, 0.36, 1];

function Count({ value, prefix = "" }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (still) { setShown(value); return undefined; }
    const run = animate(shown, value, { duration: 0.7, ease, onUpdate: (v) => setShown(Math.round(v)) });
    return () => run.stop();
    // starts from the number on screen, only when the value changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, still]);
  return <span className="tabular-nums">{prefix}{shown.toLocaleString("en-IN")}</span>;
}
Count.propTypes = { value: PropTypes.number.isRequired, prefix: PropTypes.string };

const BOX = "rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 sm:p-5";

/** Live example of the super admin dashboard: choose one hospital or see them all. Plays by itself until the reader chooses. */
export default function NetworkDashboard() {
  const still = useReducedMotion();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (still || !auto) return undefined;
    const t = setInterval(() => setActive((v) => (v + 1) % VIEWS.length), 3200);
    return () => clearInterval(t);
  }, [auto, still]);
  const view = VIEWS[active];
  const cards = [["Appointments", sum(view.visits)], ["Revenue", view.revenue, "₹"], ["Doctors", view.doctors], ["Patients", view.patients]];

  return (
    <div className="overflow-hidden rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl shadow-blue-950/20 text-slate-900 dark:text-white lg:grid lg:grid-cols-[12.5rem_1fr]">
      <div aria-hidden className="hidden lg:block bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 py-6">
        <p className="px-5 text-lg font-bold text-blue-700 dark:text-blue-400">Super Admin</p>
        <ul className="mt-5 text-sm">
          {MENU.map(([Icon, label], i) => <li key={label} className={`flex items-center gap-3 px-5 py-3 ${i === 0 ? "bg-blue-100 dark:bg-slate-700 font-semibold text-blue-800 dark:text-white border-r-4 border-blue-600" : "text-slate-600 dark:text-slate-300"}`}><Icon />{label}</li>)}
        </ul>
      </div>

      <div className="p-3 sm:p-6 space-y-3 sm:space-y-4">
        <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-green-600 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div><p className="text-xl font-bold">{view.name}</p><p className="text-sm text-white/90">Last 7 days, example data</p></div>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Hospital">
            {VIEWS.map((v, i) => (
              <button key={v.name} type="button" aria-pressed={i === active} onClick={() => { setAuto(false); setActive(i); }} className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${i === active ? "bg-white dark:bg-white text-blue-800" : "bg-white/20 hover:bg-white/30"}`}>{v.name}</button>
            ))}
          </div>
        </div>

        <dl className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {cards.map(([label, value, prefix]) => (
            <div key={label} className={BOX}><dt className="text-sm text-slate-600 dark:text-slate-300">{label}</dt><dd className="mt-1 text-2xl sm:text-3xl font-extrabold"><Count value={value} prefix={prefix} /></dd></div>
          ))}
        </dl>

        <div aria-hidden className="grid md:grid-cols-[1.5fr_1fr] gap-3 sm:gap-4">
          <div className={BOX}>
            <p className="font-bold">Appointments over time</p>
            <div className="mt-5 flex items-end gap-2 sm:gap-4 h-36">
              {view.visits.map((n, i) => (
                <div key={DAYS[i]} className="flex-1 h-full flex flex-col justify-end items-center gap-2">
                  <div className="w-full flex-1 flex items-end"><motion.div className="w-full rounded-t-lg bg-blue-600 dark:bg-blue-500" initial={false} animate={{ height: `${(n / TOP) * 100}%` }} transition={{ duration: 0.7, delay: i * 0.03, ease }} /></div>
                  <span className="text-xs text-slate-600 dark:text-slate-300">{DAYS[i]}</span>
                </div>
              ))}
            </div>
          </div>
          <div className={BOX}>
            <p className="font-bold">Appointments by hospital</p>
            <div className="mt-5 space-y-4">
              {HOSPITALS.map((h, i) => (
                <div key={h.name} className={`transition-opacity duration-500 ${active === 0 || active === i + 1 ? "" : "opacity-40"}`}>
                  <p className="flex justify-between text-sm"><span>{h.name}</span><b className="tabular-nums">{sum(h.visits)}</b></p>
                  <div className="mt-1.5 h-2.5 rounded-full bg-slate-100 dark:bg-slate-700"><motion.div className="h-full rounded-full bg-green-600" initial={{ width: 0 }} whileInView={{ width: `${(sum(h.visits) / MOST) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, delay: i * 0.12, ease }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
