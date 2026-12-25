import PropTypes from "prop-types";

/** What usePublicStats() returns. */
export const statsShape = PropTypes.shape({
  loading: PropTypes.bool,
  hospitals: PropTypes.array,
  diseases: PropTypes.array,
  bookingFee: PropTypes.number,
});
