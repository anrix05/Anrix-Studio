const whatsappNumber = "+918303870726";
const whatsappDigits = whatsappNumber.replace(/\D/g, "");

export const siteContent = {
  name: "Anrix Studio",
  shortName: "ANRIX",
  domain: "https://anrix.tech",
  location: "Mumbai, India",
  tagline: "We build websites and apps that work.",
  description:
    "Anrix Studio designs and develops websites, mobile apps and web apps for startups and small businesses in Mumbai, India.",
  hero: {
    label: "Web and app studio, Mumbai",
    headingPrefix: "We build websites and apps ",
    headingHighlight: "that work.",
    subheading:
      "Anrix Studio designs and develops websites, mobile apps and web apps for startups and small businesses. Tell us what you need and we will reply with a plain scope, a timeline and a price.",
    primaryCta: "Start a project",
    secondaryCta: "See our work",
    panelRows: [
      { label: "Based in", value: "Mumbai, India" },
      { label: "We build", value: "Websites, mobile apps and web apps" },
      { label: "You get", value: "A written scope, a timeline and a price" },
    ],
  },
  nav: [
    { label: "Services", href: "#services" },
    { label: "Work", href: "#work", requiresProjects: true },
    { label: "Process", href: "#process" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ],
  contact: {
    label: "Contact",
    heading: "Tell us what you need.",
    email: "studio@anrix.tech",
    whatsappNumber,
    whatsappUrl: `https://wa.me/${whatsappDigits}`,
    projectTypes: [
      "Website",
      "Mobile app",
      "Web app",
      "Redesign or maintenance",
      "Not sure",
    ] as const,
    budgetRanges: [
      "Under INR 50,000",
      "INR 50,000 to 1,50,000",
      "INR 1,50,000 to 3,00,000",
      "Above INR 3,00,000",
      "Not sure yet",
    ] as const,
  },
  footer: {
    copyright: "© 2026 Anrix Studio",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
} as const;
