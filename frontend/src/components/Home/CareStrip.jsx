import { Link } from "react-router-dom";
import { FaBaby, FaBone, FaBrain, FaHeartbeat, FaStethoscope } from "react-icons/fa";
import { statsShape } from "./shapes";

// department as saved in the live data → how a patient would say it
const CARE = [
  { department: "Cardiology", icon: FaHeartbeat, name: "Heart care", note: "For a steady, healthy heart" },
  { department: "Pediatrics", icon: FaBaby, name: "Child care", note: "Gentle care for little ones" },
  { department: "Neurology", icon: FaBrain, name: "Brain and nerve care", note: "From headaches to memory" },
  { department: "Orthopedic", icon: FaBone, name: "Bone and joint care", note: "Move without the pain" },
  { department: "General Medicine", icon: FaStethoscope, name: "Family medicine", note: "For everyday illness" },
];

/** Slowly moving strip of the kinds of care on offer; pauses under the pointer. */
export default function CareStrip({ stats }) {
  const care = CARE.filter((c) => stats.loading || stats.diseases.some((d) => d.department === c.department));
  if (!care.length) return null;
  const items = Array.from({ length: Math.ceil(15 / care.length) }, () => care).flat(); // wide enough for large screens
  const strip = (copy) => (
    <ul className="flex shrink-0" aria-hidden={copy || undefined}>
      {items.map((c, i) => {
        const repeated = copy || i >= care.length;
        return (
          <li key={i} className="px-6" aria-hidden={repeated || undefined}>
            <Link to={`/find-care?q=${encodeURIComponent(c.department)}`} tabIndex={repeated ? -1 : undefined} className="group flex items-center gap-3.5 whitespace-nowrap">
              <span className="w-11 h-11 rounded-xl grid place-items-center text-xl text-white bg-gradient-to-br from-blue-600 to-green-600"><c.icon /></span>
              <span>
                <span className="block text-sm font-bold text-brand-ink dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">{c.name}</span>
                <span className="block text-xs text-slate-600 dark:text-slate-400">{c.note}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
  return (
    <section aria-label="Kinds of care" className="marquee-box overflow-x-hidden bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-4 min-h-[4.75rem]">
      <div className="marquee">{strip(false)}{strip(true)}</div>
    </section>
  );
}

CareStrip.propTypes = { stats: statsShape.isRequired };
