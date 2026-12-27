import { useState } from "react";
import { FAQS } from "../../constants/siteContent";
import Reveal from "../ui/Reveal";
import Faq from "./Faq";

const GROUPS = [...new Set(FAQS.map((f) => f.group))];

export default function HelpSection() {
  const [group, setGroup] = useState(GROUPS[0]);
  return (
    <section id="help" className="scroll-mt-16 bg-white dark:bg-slate-900 py-10 sm:py-16">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_1.7fr] gap-8 sm:gap-10">
        <Reveal>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">Good questions</h2>
          <div className="mt-8 flex flex-wrap lg:flex-col lg:items-start gap-2" role="group" aria-label="Topic">
            {GROUPS.map((g) => (
              <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)} className={`rounded-xl px-5 py-2.5 font-semibold transition-colors ${g === group ? "bg-gradient-to-r from-blue-600 to-green-600 text-white" : "text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-800"}`}>{g}</button>
            ))}
          </div>
        </Reveal>
        <Reveal delay={0.1} className="lg:min-h-[21rem]"><Faq key={group} items={FAQS.filter((f) => f.group === group)} /></Reveal>
      </div>
    </section>
  );
}
