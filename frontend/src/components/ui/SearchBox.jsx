import PropTypes from "prop-types";
import { FiSearch } from "react-icons/fi";

export default function SearchBox({ label, value, onChange, placeholder }) {
  return (
    <label className="mt-8 flex items-center gap-3 rounded-xl bg-white dark:bg-slate-800 px-5 border border-slate-300 dark:border-slate-600 focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/30">
      <FiSearch className="text-xl text-blue-700 dark:text-blue-400 shrink-0" />
      <span className="sr-only">{label}</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full py-3 bg-transparent dark:bg-transparent outline-none text-slate-900 dark:text-white placeholder:text-slate-500" />
    </label>
  );
}

SearchBox.propTypes = { label: PropTypes.string.isRequired, value: PropTypes.string.isRequired, onChange: PropTypes.func.isRequired, placeholder: PropTypes.string };
