import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { FaUserMd } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { homeForRole, isRole } from "../../constants/roles";
import Reveal from "../ui/Reveal";

const FIRST = 6;
const title = (name) => (/^dr\b/i.test(name) ? name : `Dr. ${name}`);

/** A few real, approved doctors; the full list is for logged-in patients. `departments` (from the chosen body area or search) puts the fitting doctors in view. */
export default function DoctorCards({ doctors, departments, topic }) {
  const { isAuthenticated, user } = useAuth();
  if (!doctors.length) return null;
  const fitting = departments ? doctors.filter((d) => departments.includes(d.department)) : doctors;
  const list = fitting.length ? fitting : doctors;
  const book = !isAuthenticated ? "/login" : isRole(user?.userType, "Patient") ? "/patient/appointments" : homeForRole(user?.userType);
  return (
    <section id="doctors" className="aurora scroll-mt-16 py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">Meet our doctors{topic && fitting.length ? <span className="text-green-700 dark:text-green-400"> for {topic}</span> : null}</h2>
          {list.length > FIRST && <Link to={book} className="font-bold text-blue-700 dark:text-blue-300 hover:underline underline-offset-4">See all doctors</Link>}
        </Reveal>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {list.slice(0, FIRST).map((d) => (
            <li key={d.id} className="flex items-center gap-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 transition duration-300 hover:border-green-600 hover:shadow-lg hover:shadow-blue-950/10">
              <span aria-hidden className="shrink-0 w-12 h-12 rounded-full grid place-items-center text-xl text-white bg-gradient-to-br from-blue-600 to-green-600"><FaUserMd /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold leading-snug text-brand-ink dark:text-white">{title(d.name)}</span>
                <span className="block text-sm text-slate-600 dark:text-slate-300">{d.department}, {d.hospital}</span>
              </span>
              <Link to={book} aria-label={`Book a visit with ${title(d.name)}`} className="shrink-0 rounded-lg px-4 py-2 text-sm font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/40 hover:bg-brand hover:text-white transition-colors">Book</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

DoctorCards.propTypes = { doctors: PropTypes.array.isRequired, departments: PropTypes.array, topic: PropTypes.string };
