import { Story } from "@/components/story/Story";
import { Manifesto } from "@/components/story/Manifesto";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { Process } from "@/components/sections/Process";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Story />
      <Manifesto />
      <Services />
      <Work />
      <Process />
      <Faq />
      <Contact />
    </>
  );
}
