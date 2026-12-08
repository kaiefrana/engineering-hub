export const CAT: Record<string, string> = { ROBOTICS: "Robotics", AI: "Artificial Intelligence", MECHANICAL: "Mechanical", SOFTWARE: "Software", WEB: "Web", ELECTRONICS: "Electronics & IoT", RESEARCH: "Research" };
export const STATUS: Record<string, string> = { PLANNED: "Planned", ONGOING: "Ongoing", COMPLETED: "Completed" };
export const LABS = {
  ai: { title: "AI Lab", cats: ["AI"], blurb: "Experiments, models, computer vision and agents. Every entry is a working log, not a finished showcase." },
  robotics: { title: "Robotics Lab", cats: ["ROBOTICS", "MECHANICAL", "ELECTRONICS"], blurb: "Robots, mechanical designs, electronics and the testing that connects them." },
} as const;
export const fmt = (d: Date | string | null) => d ? new Date(d).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" }) : "";
