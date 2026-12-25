import PropTypes from "prop-types";
import { motion } from "framer-motion";

/** Fades content in once, when it scrolls into view. */
export default function Reveal({ children, delay = 0, className = "" }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

Reveal.propTypes = { children: PropTypes.node, delay: PropTypes.number, className: PropTypes.string };
