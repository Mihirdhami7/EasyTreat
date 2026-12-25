import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FiMapPin, FiPhone } from "react-icons/fi";
import Reveal from "../ui/Reveal";

/** Live hospital cards, used on the home page and on /hospitals. */
export default function HospitalCards({ hospitals, loading }) {
  if (loading) return <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy>{[0, 1, 2].map((i) => <div key={i} className="skeleton h-64 rounded-2xl" />)}</div>;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {hospitals.map((h, i) => (
        <Reveal key={h.id} delay={(i % 3) * 0.08} className="h-full">
          <article className="glow-card h-full flex flex-col rounded-2xl bg-white dark:bg-slate-800 p-6 border border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-bold text-brand-ink dark:text-white">{h.name}</h3>
            {h.description && <p className="mt-2 text-slate-600 dark:text-slate-300">{h.description}</p>}
            <div className="mt-5 mb-6 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              {h.address && <a target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name}, ${h.address}`)}`} className="flex gap-2.5 hover:text-blue-700 dark:hover:text-blue-300"><FiMapPin className="mt-0.5 shrink-0" />{h.address}</a>}
              {h.contactNo && <a href={`tel:${h.contactNo}`} className="flex gap-2.5 hover:text-blue-700 dark:hover:text-blue-300"><FiPhone className="mt-0.5 shrink-0" />{h.contactNo}</a>}
            </div>
            <Link to="/register" className="mt-auto rounded-xl py-3 text-center font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/40 hover:bg-brand hover:text-white transition-colors">Become a patient</Link>
          </article>
        </Reveal>
      ))}
    </div>
  );
}

HospitalCards.propTypes = { hospitals: PropTypes.array.isRequired, loading: PropTypes.bool };
