import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { homeForRole, isRole } from "../../constants/roles";
import { CONTACT_PATH } from "../../constants/siteContent";
import BeatField from "../ui/BeatField";
import Particles from "../ui/Particles";
import { heart } from "../ui/particleShapes";
import HeroCards, { HeroNumbers } from "./HeroCards";
import { usePublicDoctors } from "../../hooks/usePublicDoctors";
import { statsShape } from "./shapes";

const COLORS = ["#2563eb", "#0d9488", "#16a34a"];
const ease = [0.22, 1, 0.36, 1];
const line = (delay) => ({ initial: { y: "110%" }, animate: { y: 0 }, transition: { duration: 0.9, delay, ease } });

export default function Hero({ stats }) {
  const doctors = usePublicDoctors(stats.hospitals);
  const { isAuthenticated, user } = useAuth();
  const heartBox = useRef(null);
  const bookLink = !isAuthenticated ? "/login" : isRole(user?.userType, "Patient") ? "/patient/appointments" : homeForRole(user?.userType);

  return (
    <section className="hero-light relative overflow-hidden">
      <BeatField from={heartBox} />
      {/* the heart is the background: centred behind the text, and faint so the text stays easy to read */}
      <div className="absolute inset-x-0 top-16 bottom-0 opacity-30 dark:opacity-35">
        <Particles shape={heart} colors={COLORS} beat count={6500} turn={0.28} follow={0.16} scale={0.41} />
      </div>
      <div ref={heartBox} aria-hidden className="pointer-events-none absolute left-1/2 top-[calc(50%+2rem)] h-px w-px" />
      <HeroCards stats={stats} doctors={doctors} />
      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-28 pb-12 sm:pt-24 sm:pb-8 sm:min-h-[100svh] flex flex-col items-center justify-center text-center">
        <div>
          <h1 className="text-4xl leading-[1.12] sm:text-5xl lg:text-[2.6rem] xl:text-[2.9rem] font-extrabold tracking-tight text-brand-ink dark:text-white">
            <span className="block overflow-hidden pb-[0.18em] -mb-[0.1em]"><motion.span className="block" {...line(0.1)}>Advanced Healthcare Analytics</motion.span></span>
            <span className="block overflow-hidden pb-[0.18em] -mb-[0.1em]"><motion.span className="block pb-[0.18em] -mb-[0.18em] text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-green-600 dark:from-blue-400 dark:to-green-400" {...line(0.25)}>Powering Better Care</motion.span></span>
          </h1>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5, ease }}>
            <p className="mt-5 mx-auto max-w-2xl text-balance text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
              Our platform transforms healthcare delivery with real-time insights, online appointments and digital
              prescriptions, so hospitals can give every patient better care.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to={bookLink} className="btn-shine group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-green-600 px-6 py-3 font-bold text-white">
                Book an appointment <FiArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to={CONTACT_PATH} className="rounded-xl px-6 py-3 font-bold bg-white dark:bg-slate-800 text-brand-ink dark:text-white ring-1 ring-inset ring-slate-300 dark:ring-slate-600 hover:ring-blue-600 transition-shadow">Bring it to your hospital</Link>
            </div>
          </motion.div>
          <HeroNumbers stats={stats} doctors={doctors} />
        </div>
      </div>
    </section>
  );
}

Hero.propTypes = { stats: statsShape.isRequired };
