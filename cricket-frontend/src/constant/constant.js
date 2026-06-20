export const scoreButtons = [
  { value: 0, label: "0", color: "secondary" },
  { value: 1, label: "1", color: "secondary" },
  { value: 2, label: "2", color: "secondary" },
  { value: 3, label: "3", color: "secondary" },
  { value: 4, label: "4", color: "success", isBoundary: true },
  { value: 6, label: "6", color: "warning", isBoundary: true },
];

export const extraTypes = [
  { value: "wide", label: "WD", baseRuns: 1, color: "yellow" },
  { value: "noball", label: "NB", baseRuns: 1, color: "yellow" },
  { value: "bye", label: "BY", baseRuns: 0, color: "blue" },
  { value: "legbye", label: "LB", baseRuns: 0, color: "blue" },
];

export const dismissalTypes = [
  "Bowled",
  "Caught",
  "LBW",
  "Run Out",
  "Stumped",
  "Hit Wicket",
  "Retired Hurt",
];
