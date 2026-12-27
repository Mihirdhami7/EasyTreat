import { Link } from "react-router-dom";
import { FaBriefcaseMedical, FaHospital, FaSearchPlus } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { CONTACT_PATH } from "../../constants/siteContent";
import Reveal from "../ui/Reveal";

const PATHS = [
  { icon: FaSearchPlus, need: "I need a doctor", text: "Tell us where it hurts and see which kind of doctor can help.", action: "Find the right care", to: "/find-care" },
  { icon: FaHospital, need: "I run a hospital", text: "Tell us how your day works now. We will show you how it could feel.", action: "Start a conversation", to: CONTACT_PATH },
  { icon: FaBriefcaseMedical, need: "I work with hospitals", text: "Join as a doctor or a supplier and let hospitals welcome you in.", action: "Create your account", to: "/register" },
];

/** The reader picks who they are and goes on from there. */
export default function NextStep() {
  return (
    <section className="aurora py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal><h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">Which one is you?</h2></Reveal>
        <div className="mt-6 sm:mt-10 grid md:grid-cols-3 gap-5">
          {PATHS.map(({ icon: Icon, need, text, action, to }, i) => {
            return (
              <Reveal key={need} delay={i * 0.1} className="h-full">
                <Link to={to} className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 sm:p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/10">
                  <Icon aria-hidden className="text-4xl text-blue-700 dark:text-blue-300 transition-transform duration-300 group-hover:scale-110" />
                  <span className="mt-5 text-2xl font-extrabold tracking-tight text-brand-ink dark:text-white">{need}</span>
                  <span className="mt-2 flex-1 text-slate-700 dark:text-slate-300 leading-relaxed">{text}</span>
                  <span className="mt-6 inline-flex items-center gap-2 font-bold text-green-700 dark:text-green-400">{action}<FiArrowRight className="transition-transform group-hover:translate-x-1" /></span>
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-blue-600 to-green-600 transition-transform duration-500 group-hover:scale-x-100" />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
