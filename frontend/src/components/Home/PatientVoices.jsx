import { FaBaby, FaBone, FaHeartbeat } from "react-icons/fa";
import Reveal from "../ui/Reveal";

// Sample texts: the app does not collect reviews yet. Replace them (and the note below) with real ones.
const VOICES = [
  { icon: FaHeartbeat, who: "Heart care patient", text: "I chose my doctor at night, from my bed. By the morning my visit was accepted." },
  { icon: FaBaby, who: "Mother of a young boy", text: "My son had a fever and I did not want to sit in a full waiting room. We came at our time and went straight in." },
  { icon: FaBone, who: "Knee pain patient", text: "I always lost my prescriptions. Now they are in my email, and the pharmacy knows what I need." },
];

export default function PatientVoices() {
  return (
    <section className="aurora py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <Reveal><h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">What our patients say</h2></Reveal>
        <div className="mt-6 sm:mt-10 grid md:grid-cols-3 gap-5">
          {VOICES.map(({ icon: Icon, who, text }, i) => (
            <Reveal key={who} delay={i * 0.1} className="h-full">
              <figure className="h-full flex flex-col rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 sm:p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/10">
                <blockquote className="flex-1 text-lg leading-relaxed text-slate-800 dark:text-slate-100">“{text}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 font-bold text-brand-ink dark:text-white">
                  <span className="w-11 h-11 rounded-full grid place-items-center text-xl text-white bg-gradient-to-br from-blue-600 to-green-600"><Icon /></span>{who}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">Sample reviews, shown as an example.</p>
      </div>
    </section>
  );
}
