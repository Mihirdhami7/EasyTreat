import { motion } from "framer-motion";
import { FaChartLine, FaCoins, FaHospital, FaSlidersH } from "react-icons/fa";
import { FiCheck } from "react-icons/fi";
import NetworkDashboard from "../../components/Home/NetworkDashboard";
import RolePreview from "../../components/Home/RolePreview";
import Reveal from "../../components/ui/Reveal";
import { AUDIENCES, NETWORK } from "../../constants/siteContent";

const ICONS = [FaHospital, FaChartLine, FaCoins, FaSlidersH];
const ease = [0.22, 1, 0.36, 1];
const enter = (x, delay = 0) => ({ initial: { opacity: 0, x }, whileInView: { opacity: 1, x: 0 }, viewport: { once: true, amount: 0.25 }, transition: { duration: 0.7, delay, ease } });

export default function Features() {
  return (
    <>
      <section className="hero-light pt-24 pb-10 sm:pt-28 sm:pb-16 lg:pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <motion.div className="max-w-3xl" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-brand-ink dark:text-white">{NETWORK.title}</h1>
            <p className="mt-4 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">{NETWORK.text}</p>
          </motion.div>
          <motion.div className="mt-9" initial={{ opacity: 0, y: 70 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }}><NetworkDashboard /></motion.div>
          <div className="mt-8 sm:mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {NETWORK.points.map((p, i) => {
              const Icon = ICONS[i];
              return (
                <Reveal key={p.title} delay={i * 0.08}>
                  <Icon aria-hidden className="text-3xl text-blue-700 dark:text-blue-300" />
                  <h2 className="mt-4 text-lg font-bold text-brand-ink dark:text-white">{p.title}</h2>
                  <p className="mt-2 text-slate-700 dark:text-slate-300 leading-relaxed">{p.text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {AUDIENCES.map((a, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={a.id} id={a.id} aria-label={a.label} className={`scroll-mt-16 overflow-hidden py-10 sm:py-16 lg:py-24 ${flip ? "aurora" : "bg-white dark:bg-slate-900"}`}>
            <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-x-16 gap-y-8 sm:gap-y-12 items-center">
              <motion.div className={flip ? "lg:order-2" : ""} {...enter(flip ? 40 : -40)}>
                <p className="font-bold text-green-700 dark:text-green-400">{a.label}</p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight text-brand-ink dark:text-white">{a.title}</h2>
                <p className="mt-5 text-lg text-slate-700 dark:text-slate-300 leading-relaxed">{a.text}</p>
                <ul className="mt-7 grid sm:grid-cols-2 gap-x-6 gap-y-4">
                  {a.points.map((p) => (
                    <li key={p} className="flex gap-3 text-slate-800 dark:text-slate-200"><span className="mt-0.5 shrink-0 w-6 h-6 rounded-full grid place-items-center bg-green-600 text-white text-sm"><FiCheck /></span>{p}</li>
                  ))}
                </ul>
              </motion.div>
              <motion.div {...enter(flip ? -40 : 40, 0.1)}><RolePreview id={a.id} /></motion.div>
            </div>
          </section>
        );
      })}
    </>
  );
}
