import PropTypes from "prop-types";

/** EasyTreat logo: the mark is public/logo.svg (also the browser tab icon). onLight: always dark text. */
export default function Logo({ onLight = false, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-extrabold tracking-tight ${onLight ? "text-brand-ink" : "text-brand-ink dark:text-white"} ${className}`}>
      <img src="/logo.svg" alt="" className="w-8 h-8" />
      <span>Easy<span className={onLight ? "text-green-600 dark:text-green-600" : "text-green-600 dark:text-green-400"}>Treat</span></span>
    </span>
  );
}

Logo.propTypes = { onLight: PropTypes.bool, className: PropTypes.string };
