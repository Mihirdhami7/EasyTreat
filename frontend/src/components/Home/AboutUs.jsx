import { useRef } from "react";
import PropTypes from "prop-types";
import { motion, useScroll, useTransform } from "framer-motion";
import { PROMISES } from "../../constants/siteContent";
import Reveal from "../ui/Reveal";

const STORY = "People come to a hospital to be cared for, not to fill in forms and wait in line. EasyTreat exists to give that time back: to the patient who is worried, the doctor who wants to listen, and the staff who hold it all together.";
const WORDS = STORY.split(" ");

function Word({ progress, index, children }) {
  const opacity = useTransform(progress, [index / WORDS.length, (index + 3) / WORDS.length], [0.28, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}
Word.propTypes = { progress: PropTypes.object.isRequired, index: PropTypes.number.isRequired, children: PropTypes.node };

/** Our reason for being; the words light up as the reader scrolls. */
export default function AboutUs() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 50%"] });
  return (
    <section id="about" className="hero-night scroll-mt-16 text-white py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-[1.25fr_1fr] gap-x-10 items-end border-b border-white/20">
          <div className="self-center pb-12">
            <h2 className="text-xl font-bold text-green-200">About us</h2>
            <p ref={ref} className="mt-6 text-2xl sm:text-3xl font-bold leading-[1.28] tracking-tight">
              {WORDS.map((w, i) => <Word key={i} progress={scrollYProgress} index={i}>{w}</Word>)}
            </p>
          </div>
          <motion.div className="relative mx-auto w-full max-w-md lg:max-w-none" initial={{ opacity: 0, y: 70 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <span aria-hidden className="absolute inset-x-[12%] bottom-0 h-[82%] rounded-t-full bg-gradient-to-b from-white/45 to-white/10" />
            <div className="relative overflow-hidden">
              <img src="/images/Hero-doctor.png" alt="Smiling doctor with a stethoscope" width="540" height="360" loading="lazy" className="block w-[150%] max-w-none -ml-[25%] h-auto" />
            </div>
          </motion.div>
        </div>
        <div className="mt-14 grid md:grid-cols-3 gap-10">
          {PROMISES.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.1}>
              <motion.span aria-hidden className="block h-1 bg-white dark:bg-white origin-left" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.2 + i * 0.15 }} />
              <h3 className="mt-6 text-xl font-bold">{p.title}</h3>
              <p className="mt-3 text-white/90 leading-relaxed">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
