import { Link } from "react-router-dom";
import { FaBoxOpen, FaHospitalUser, FaNotesMedical, FaRegCalendarCheck } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import Reveal from "../ui/Reveal";

// Only for the Home page: the Features page tells each story in full, in other words.
const GAINS = [
  { id: "hospitals", icon: FaHospitalUser, title: "A calmer front desk", text: "Fewer calls, fewer files and no guessing. Your team knows what comes next.", link: "For hospital teams" },
  { id: "doctors", icon: FaNotesMedical, title: "Less writing, more listening", text: "The paperwork takes moments, so the conversation can take its time.", link: "For medical staff" },
  { id: "patients", icon: FaRegCalendarCheck, title: "No more waiting on hold", text: "Pick a time from your sofa and arrive knowing you are expected.", link: "For you and your family" },
  { id: "suppliers", icon: FaBoxOpen, title: "Orders that find you", text: "Hospitals see what you sell and tell you exactly what they need.", link: "For medical suppliers" },
];

export default function Roles() {
  return (
    <section className="aurora py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal><h2 className="max-w-2xl text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">Everyone gets the day they hoped for</h2></Reveal>
        <div className="mt-6 sm:mt-10 grid sm:grid-cols-2 gap-5">
          {GAINS.map(({ id, icon: Icon, title, text, link }, i) => (
            <Reveal key={id} delay={(i % 2) * 0.1} className="h-full">
              <Link to={`/features#${id}`} className="group flex flex-col h-full overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 transition duration-300 hover:-translate-y-1 hover:border-green-600 hover:shadow-xl hover:shadow-blue-950/10">
                <img src={`/images/roles/${id}.webp`} alt="" width="720" height="360" loading="lazy" className="w-full h-36 sm:h-48 object-cover" />
                <span className="flex flex-1 gap-4 sm:gap-5 p-5 sm:p-7">
                <span className="shrink-0 w-12 h-12 rounded-xl grid place-items-center text-2xl text-white bg-gradient-to-br from-blue-600 to-green-600 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"><Icon /></span>
                <span>
                  <span className="block text-xl font-bold text-brand-ink dark:text-white">{title}</span>
                  <span className="mt-2 block text-slate-700 dark:text-slate-300 leading-relaxed">{text}</span>
                  <span className="mt-4 inline-flex items-center gap-2 font-bold text-blue-700 dark:text-blue-400">{link}<FiArrowRight className="transition-transform group-hover:translate-x-1" /></span>
                </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
