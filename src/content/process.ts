export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export const processContent = {
  label: "Process",
  heading: "How we work.",
  steps: [
    {
      number: "01",
      title: "Discuss",
      description:
        "We learn what you need, who it is for and what it must do.",
    },
    {
      number: "02",
      title: "Plan",
      description:
        "You get a written scope, timeline and price before work starts.",
    },
    {
      number: "03",
      title: "Build",
      description:
        "We build in stages and show you working progress along the way.",
    },
    {
      number: "04",
      title: "Launch and support",
      description:
        "We deploy, hand over everything and fix issues after launch.",
    },
  ] satisfies ProcessStep[],
} as const;

