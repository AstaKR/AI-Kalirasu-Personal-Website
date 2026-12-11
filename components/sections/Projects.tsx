import { Section, SectionHeading } from "@/components/design";
import { projects } from "@/lib/projects";
import { ProjectSwitcher } from "./projects/ProjectSwitcher";

export default function Projects() {
  return (
    <Section id="projects">
      <SectionHeading eyebrow="Projects" title="Projects I've run and built" />
      <ProjectSwitcher projects={projects} />
    </Section>
  );
}
