export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const faqContent = {
  label: "FAQ",
  heading: "Questions.",
  items: [
    {
      id: "timeline",
      question: "How long does a project take?",
      // TODO: Confirm typical project timelines before launch.
      answer:
        "A marketing website usually takes two to four weeks. Web apps and mobile apps take four to ten weeks depending on features. You get a written schedule before we start.",
    },
    {
      id: "pricing",
      question: "How does pricing work?",
      // TODO: Confirm pricing model and payment milestone terms before launch.
      answer:
        "We quote a fixed price based on the written scope. Payment is split into clear stages: part at kickoff, part at a midpoint review, and the rest before launch.",
    },
    {
      id: "ownership",
      question: "Who owns the code?",
      // TODO: Confirm code and asset ownership terms before launch.
      answer:
        "You do. Once final payment is complete, we transfer the repository, domain setup, and all project files to your accounts.",
    },
    {
      id: "support",
      question: "What happens after launch?",
      // TODO: Confirm post-launch bug-fix window and ongoing maintenance terms before launch.
      answer:
        "We fix any bugs found in the first 30 days after launch at no extra cost. After that, you can keep us on a monthly maintenance plan or reach out whenever you need updates.",
    },
  ] satisfies FaqItem[],
} as const;

