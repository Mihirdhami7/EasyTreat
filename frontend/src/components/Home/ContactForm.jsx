import { useState } from "react";
import PropTypes from "prop-types";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import { sendContactMessage } from "../../services/contactService";
import Reveal from "../ui/Reveal";

const EMPTY = { name: "", contact: "", hospital: "", message: "", website: "" };
const INPUT = "mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3.5 py-2.5 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-700/30";

function Field({ label, name, form, onChange, ...rest }) {
  return (
    <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{label}
      <input name={name} value={form[name]} onChange={onChange} className={INPUT} {...rest} />
    </label>
  );
}
Field.propTypes = { label: PropTypes.string.isRequired, name: PropTypes.string.isRequired, form: PropTypes.object.isRequired, onChange: PropTypes.func.isRequired };

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ step: "edit", error: "" });
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ step: "sending", error: "" });
    const result = await sendContactMessage(form);
    if (result.success) { setForm(EMPTY); setState({ step: "sent", error: "" }); }
    else setState({ step: "edit", error: result.status === 429 ? "You have sent several messages already. Please try again later." : result.status === 400 ? result.message : "Your message could not be sent. Please try again in a minute." });
  };

  return (
    <section id="contact" className="aurora scroll-mt-16 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-[1fr_1.7fr] gap-x-10 gap-y-6">
        <Reveal>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-brand-ink dark:text-white">Contact us</h2>
          <p className="mt-3 max-w-sm text-slate-700 dark:text-slate-300 leading-relaxed">Want EasyTreat in your hospital, or just have a question? Leave your details and we will get back to you.</p>
        </Reveal>
        <div aria-live="polite">
          {state.step === "sent" ? (
            <div className="flex items-center gap-4 rounded-2xl bg-white dark:bg-slate-800 border border-green-600 p-6">
              <span className="shrink-0 w-11 h-11 rounded-full grid place-items-center text-xl text-white bg-green-600"><FiCheck /></span>
              <p className="flex-1 font-semibold text-slate-900 dark:text-white">Thank you. We will get back to you soon.</p>
              <button type="button" onClick={() => setState({ step: "edit", error: "" })} className="font-semibold text-blue-700 dark:text-blue-300 hover:underline underline-offset-4">Write again</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid sm:grid-cols-3 gap-4">
              <Field label="Your name" name="name" form={form} onChange={onChange} required maxLength={80} autoComplete="name" />
              <Field label="Phone or email" name="contact" form={form} onChange={onChange} required maxLength={120} />
              <Field label="Hospital (optional)" name="hospital" form={form} onChange={onChange} maxLength={120} autoComplete="organization" />
              <div className="sm:col-span-2"><Field label="Message (optional)" name="message" form={form} onChange={onChange} maxLength={1000} /></div>
              <button type="submit" disabled={state.step === "sending"} className="btn-shine group self-end inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-green-600 px-6 h-[2.85rem] font-bold text-white disabled:opacity-60">{state.step === "sending" ? "Sending…" : <>Send <FiArrowRight className="transition-transform group-hover:translate-x-1" /></>}</button>
              <input name="website" value={form.website} onChange={onChange} tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
              {state.error && <p role="alert" className="sm:col-span-3 font-semibold text-red-700 dark:text-red-300">{state.error}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
