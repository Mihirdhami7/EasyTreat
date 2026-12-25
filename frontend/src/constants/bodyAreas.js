/**
 * Areas of the body picture on the Find care page. A condition belongs to an area when one of its
 * symptoms contains one of the words. spots: [x, y, radius] on the figure (-1 to 1); pin: where the label points.
 */
export const BODY_AREAS = [
  { id: "head", label: "Head", side: "right", pin: [0.06, -0.86], spots: [[0, -0.86, 0.15]], words: ["head", "memory", "confusion", "dizz", "throbbing", "vision", "light", "tremor", "judgment"] },
  { id: "throat", label: "Nose, throat", side: "left", pin: [-0.03, -0.72], spots: [[0, -0.7, 0.1]], words: ["nose", "throat", "sneez", "congestion"] },
  { id: "chest", label: "Chest", side: "right", pin: [0.1, -0.42], spots: [[0, -0.44, 0.19]], words: ["chest", "breath", "cough", "wheez", "heart"] },
  { id: "stomach", label: "Stomach", side: "left", pin: [-0.08, -0.12], spots: [[0, -0.1, 0.17]], words: ["nausea", "vomit", "diarrhea", "abdom", "hunger", "appetite"] },
  { id: "skin", label: "Skin", side: "right", pin: [0.37, 0.05], spots: [[0.37, 0.05, 0.16], [-0.37, 0.05, 0.16]], words: ["skin", "pimple", "blackhead", "whitehead", "scar"] },
  { id: "joints", label: "Joints, muscles", side: "left", pin: [-0.13, 0.48], spots: [[0.12, 0.48, 0.12], [-0.12, 0.48, 0.12], [0.34, -0.15, 0.08], [-0.34, -0.15, 0.08]], words: ["joint", "muscle", "bone", "movement", "motion", "posture"] },
];

export const symptomInArea = (symptom, area) => area.words.some((w) => symptom.toLowerCase().includes(w));
