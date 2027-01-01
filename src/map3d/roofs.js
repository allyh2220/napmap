// How high above the ground each pin stands: on the roof of its building.
// Kept apart from the model, so that pins are right before it has loaded.
import { height } from "./landmarks.js";
const levels = {
  pd: 6, library: 5, knowledge: 2, future: 5, activity: 5, arts: 9, science: 9,
  civil: 2, mechanical: 12, computer: 2, electrical: 13, management: 6, medicine: 12,
};
export const roofOf = (id) => (levels[id] ? height(levels[id]) + 1.1 : 1.1);
