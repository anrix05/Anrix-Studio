export const storyContent = {
  heroWords: [
    { text: "We", icon: "cursor" as const, highlight: false },
    { text: "build", icon: "browser" as const, highlight: false },
    { text: "websites", icon: "phone" as const, highlight: false },
    { text: "and", icon: "brackets" as const, highlight: false },
    { text: "apps", icon: "server" as const, highlight: false },
    { text: "that", icon: "check" as const, highlight: true },
    { text: "work.", icon: "envelope" as const, highlight: true },
  ],
  stage: {
    line1BeforeChip: [
      { text: "From", muted: true },
      { text: "first", muted: false },
      { text: "call", muted: false },
    ],
    line1AfterChip: [
      { text: "to", muted: true },
      { text: "launch", muted: false },
    ],
    line2: [
      { text: "in", muted: false },
      { text: "four", muted: false },
      { text: "clear", muted: false },
      { text: "steps", muted: false },
    ],
    subline: "Services, process and a plain price before work starts.",
    cta: "See how we work",
  },
  panel: {
    topWords: [
      { text: "Not", muted: true },
      { text: "just", muted: true },
      { text: "a", muted: false },
      { text: "design.", muted: false },
    ],
    bottomWords: [
      { text: "A", muted: false },
      { text: "site", muted: false },
      { text: "or", muted: false },
      { text: "app", muted: false },
      { text: "that", muted: true },
      { text: "works.", muted: true },
    ],
    cta: "Start a project",
  },
  manifesto: {
    fullText:
      "We build websites, mobile apps and web apps for startups and small businesses. You get a written scope, a timeline and a price before work starts. We build in stages and show you working progress. We deploy, hand over everything and fix issues after launch.",
    paragraphs: [
      "We build websites, mobile apps and web apps for startups and small businesses.",
      "You get a written scope, a timeline and a price before work starts. We build in stages and show you working progress.",
      "We deploy, hand over everything and fix issues after launch.",
    ],
  },
} as const;

