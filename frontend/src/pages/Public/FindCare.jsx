import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FiChevronDown } from "react-icons/fi";
import DoctorCards from "../../components/Home/DoctorCards";
import HospitalCards from "../../components/Home/HospitalCards";
import PatientVoices from "../../components/Home/PatientVoices";
import Particles from "../../components/ui/Particles";
import { body } from "../../components/ui/particleShapes";
import Reveal from "../../components/ui/Reveal";
import SearchBox from "../../components/ui/SearchBox";
import { diseaseImage } from "../../constants/images";
import { BODY_AREAS, symptomInArea } from "../../constants/bodyAreas";
import { usePublicDoctors } from "../../hooks/usePublicDoctors";
import { usePublicStats } from "../../hooks/usePublicStats";

const FIRST = 5; // conditions shown before the visitor searches

// figure coordinates → position in the 4:5 box (the figure is drawn at 47% of its height)
const left = (x) => 50 + x * 58.75;
const top = (y) => 50 + y * 47;

export default function FindCare() {
  const { loading, diseases, hospitals } = usePublicStats();
  const doctors = usePublicDoctors(hospitals);
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const area = BODY_AREAS.find((a) => a.id === params.get("area")) || null;
  const [open, setOpen] = useState(null);

  const show = (next) => setParams(next, { replace: true, preventScrollReset: true });
  const q = query.trim().toLowerCase();
  const isMatch = (s) => (area ? symptomInArea(s, area) : q.length > 1 && s.toLowerCase().includes(q));
  const shown = diseases.filter((d) => {
    const symptoms = d.symptoms || [];
    if (area) return symptoms.some((s) => symptomInArea(s, area));
    return !q || `${d.name} ${d.department} ${symptoms.join(" ")}`.toLowerCase().includes(q);
  });

  const filtered = Boolean(area || q);
  const visible = filtered ? shown : shown.slice(0, FIRST);

  return (
    <>
      <section className="hero-night text-white pt-24 pb-10 sm:pt-28 sm:pb-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_1.05fr] gap-x-12 gap-y-6">
          <div className="lg:order-2">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Where does it hurt?</h1>
            <p className="mt-4 text-lg text-white/90 leading-relaxed">Show us, and we will point you to the right kind of doctor. This is a guide, not a diagnosis. In an emergency, call your hospital straight away.</p>
            <SearchBox label="Symptom or condition" placeholder="e.g. chest pain" value={query} onChange={(v) => show(v ? { q: v } : {})} />
          </div>

          <div className="lg:order-1 lg:row-span-2">
            <div className="relative mx-auto w-full max-w-[27rem] aspect-[4/5] lg:sticky lg:top-20" role="group" aria-label="Part of the body">
              <Particles shape={body} spots={area?.spots || null} count={3600} turn={0.22} scale={0.47} />
              {BODY_AREAS.map((a) => {
                const on = area?.id === a.id;
                const x = left(a.pin[0]);
                return (
                  <div key={a.id} className="absolute inset-x-0 h-0" style={{ top: `${top(a.pin[1])}%` }}>
                    <span aria-hidden className={`absolute h-px transition-colors ${on ? "bg-yellow-300" : "bg-white/35"}`} style={a.side === "right" ? { left: `${x}%`, right: "1rem" } : { right: `${100 - x}%`, left: "1rem" }} />
                    <span aria-hidden className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%` }}>
                      <span className={`block w-3 h-3 rounded-full ${on ? "bg-yellow-300" : "bg-white dark:bg-white"}`} />
                      <span className="absolute inset-0 rounded-full ring-pulse !border-white/70" />
                    </span>
                    <button type="button" aria-pressed={on} onClick={() => { setOpen(null); show(on ? {} : { area: a.id }); }}
                      className={`absolute -translate-y-1/2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold transition-colors ${a.side === "right" ? "right-0" : "left-0"} ${on ? "bg-yellow-300 text-brand-ink" : "bg-white dark:bg-white text-brand-ink hover:bg-yellow-100"}`}>
                      {a.label}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:order-3">
            <div className="flex items-center justify-between gap-4 mb-3 min-h-8">
              <p aria-live="polite" className="font-semibold">
                {loading ? "Loading conditions…" : !diseases.length ? "The conditions could not be loaded. Refresh the page to try again." : !shown.length ? "Nothing matches. Try another word." : area ? `Conditions for ${area.label.toLowerCase()}` : q ? "Matching conditions" : "Common conditions"}
              </p>
              {filtered && <button type="button" onClick={() => show({})} className="font-semibold text-white hover:underline underline-offset-4">Show all</button>}
            </div>
            {loading && [0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-16 rounded-xl mb-2" />)}
            <ul className="space-y-2 overflow-x-clip">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((d) => (
                  <motion.li key={d.id} layout="position" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }} className="rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white overflow-hidden">
                    <button type="button" aria-expanded={open === d.id} onClick={() => setOpen(open === d.id ? null : d.id)} className="w-full flex items-center gap-4 px-5 py-3.5 text-left hover:bg-blue-50 dark:hover:bg-slate-700 transition-colors">
                      <span className="flex-1 min-w-0"><span className="block font-bold">{d.name}</span><span className="block text-sm text-green-700 dark:text-green-400">{d.department}</span></span>
                      <FiChevronDown className={`shrink-0 transition-transform ${open === d.id ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {open === d.id && (
                        <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                          <div className="px-5 pb-5 flex flex-col sm:flex-row gap-5">
                            <div className="flex-1">
                              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{d.description}</p>
                              <ul className="mt-3 flex flex-wrap gap-1.5">
                                {(d.symptoms || []).map((s) => <li key={s} className={`rounded-lg px-2.5 py-1 text-xs ${isMatch(s) ? "bg-green-600 text-white font-semibold" : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200"}`}>{s}</li>)}
                              </ul>
                            </div>
                            {diseaseImage(d) && <img src={diseaseImage(d)} alt="" className="w-full sm:w-36 h-32 object-cover rounded-lg" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {visible.length < shown.length && <p className="mt-4 text-white/90">Not here? Search for a symptom above, or choose where it hurts.</p>}
          </div>
        </div>
      </section>

      <DoctorCards doctors={doctors} departments={filtered && shown.length ? [...new Set(shown.map((d) => d.department))] : undefined} topic={area?.label.toLowerCase()} />

      <section id="hospitals" className="scroll-mt-16 bg-white dark:bg-slate-900 py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <Reveal className="mb-6 sm:mb-10 max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">Now choose where to be treated</h2>
            <p className="mt-4 text-slate-700 dark:text-slate-300">Register with the hospital you want to visit. Going to more than one? Use the same email for each.</p>
          </Reveal>
          {!loading && !hospitals.length ? <p className="text-slate-700 dark:text-slate-300">The hospital list could not be loaded. Refresh the page to try again.</p> : <HospitalCards hospitals={hospitals} loading={loading} />}
        </div>
      </section>

      <PatientVoices />
    </>
  );
}
