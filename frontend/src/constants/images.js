import { mediaUrl } from "../services/apiClient";

export const DEFAULT_AVATAR = "/images/avatar.svg";
const DOCTOR_PICTURES = 8; // public/images/doctors/doctor-1.webp ... doctor-8.webp

/**
 * A stock picture that differs between doctors but is always the same for one doctor.
 * The pictures show no face on purpose: a real doctor must never appear with the face of a model.
 */
export const defaultDoctorPhoto = (doctor) => {
  const id = String(doctor?._id || doctor?.id || doctor?.name || "");
  // database ids end in a counter, so doctors added one after another get different pictures
  const number = /^[0-9a-f]{24}$/i.test(id) ? parseInt(id.slice(-6), 16) : [...id].reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return `/images/doctors/doctor-${(number % DOCTOR_PICTURES) + 1}.webp`;
};

/** The photo the doctor uploaded, otherwise the stock picture. */
export const doctorPhoto = (doctor) => mediaUrl(doctor?.photo) || defaultDoctorPhoto(doctor);

const DISEASES = {
  "coronary artery disease": "coronary-artery-disease",
  hypertension: "hypertension",
  acne: "acne",
  allergies: "allergies",
  "common cold": "common-cold",
  "food poisoning": "food-poisoning",
  "influenza (flu)": "influenza",
  migraine: "migraine",
  "alzheimer's disease": "alzheimers",
  "parkinson's disease": "parkinsons",
  osteoarthritis: "osteoarthritis",
  "rheumatoid arthritis": "rheumatoid-arthritis",
  asthma: "asthma",
  "type 1 diabetes": "type-1-diabetes",
};

/** Our own photo for the known conditions, otherwise the image saved with the condition. */
export const diseaseImage = (disease) => {
  const file = DISEASES[String(disease?.name || "").trim().toLowerCase().replace(/’/g, "'")];
  return file ? `/images/diseases/${file}.webp` : disease?.image || "";
};
