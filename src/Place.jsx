import React from "react";
import { Building2, BookOpen, Coffee, Dumbbell, Trees, Lock } from "lucide-react";
const icons = { study: BookOpen, social: Coffee, sports: Dumbbell, outdoor: Trees };
export function PlaceIcon({ place, ...rest }) {
  const Icon = place.locked ? Lock : icons[place.kind] || Building2;
  return <Icon {...rest} />;
}
// Same Low / Medium / High as the space details.
export const noiseWord = (t, n) =>
  [t("噪音低", "Low noise"), t("噪音中", "Medium noise"), t("噪音高", "High noise")][n];
export const privacyWord = (t, n) =>
  [t("隱私低", "low privacy"), t("隱私中", "medium privacy"), t("隱私高", "high privacy")][n];
