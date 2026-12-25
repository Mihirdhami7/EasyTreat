import { useState } from "react";
import PropTypes from "prop-types";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";

/** Question list; one answer open at a time. */
export default function Faq({ items }) {
  const [open, setOpen] = useState(0);
  return (
    <div>
      {items.map((f, i) => (
        <div key={f.q} className="border-b border-slate-200 dark:border-slate-700">
          <h3>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between gap-6 py-4 text-left text-base sm:text-lg font-bold text-brand-ink dark:text-white hover:text-blue-700 dark:hover:text-blue-300">
              {f.q}<FiPlus className={`shrink-0 text-xl transition-transform duration-300 ${open === i ? "rotate-45" : ""}`} />
            </button>
          </h3>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="pb-6 max-w-2xl text-slate-700 dark:text-slate-300 leading-relaxed">{f.a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

Faq.propTypes = { items: PropTypes.arrayOf(PropTypes.shape({ q: PropTypes.string, a: PropTypes.string })).isRequired };
