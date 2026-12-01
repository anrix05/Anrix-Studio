export interface ProjectItem {
  name: string;
  problem: string;
  tech: string[];
  url: string;
  screenshot: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
}

export const workContent = {
  label: "Work",
  heading: "Our work.",
  projects: [] as ProjectItem[],
};
