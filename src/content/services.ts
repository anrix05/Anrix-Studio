export interface ServiceItem {
  number: string;
  title: string;
  description: string;
}

export const servicesContent = {
  label: "Services",
  heading: "What we do.",
  items: [
    {
      number: "01",
      title: "Websites",
      description:
        "Business sites, landing pages and portfolios. Fast, responsive and easy to update.",
    },
    {
      number: "02",
      title: "Mobile apps",
      description:
        "iOS and Android apps built with React Native, from first screen to store release.",
    },
    {
      number: "03",
      title: "Web apps",
      description:
        "Dashboards, booking tools, internal systems and customer portals.",
    },
    {
      number: "04",
      title: "Redesign and maintenance",
      description:
        "Fix, speed up or redesign an existing site or app, and keep it running after launch.",
    },
  ] satisfies ServiceItem[],
} as const;

