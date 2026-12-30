"use client";

import { ArrowLeftIcon, ArrowRightIcon } from "@radix-ui/react-icons";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import ProjectCard from "./ProjectCard";
import type { Project } from "./types";
import styles from "./Projects.module.css";

export default function ProjectList({ projects }: { projects: Project[] }) {
  const [showAll, setShowAll] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const visible = showAll ? projects : projects.filter((project) => project.selected);

  function switchView() {
    setShowAll(!showAll);
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <div className={styles.page}>
      <div className={styles.headingRow}>
        <h1 ref={heading} tabIndex={-1} className={styles.heading}>
          {showAll ? "Projects" : "Selected Projects"}
        </h1>
        {showAll && (
          <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={switchView}>
            <ArrowLeftIcon aria-hidden="true" /> View Selected
          </Button>
        )}
      </div>
      <div className={styles.list} aria-label="Projects">
        {visible.map((project, index) => (
          <ProjectCard key={project.slug} project={project} priority={index === 0}
            starred={showAll && project.selected} />
        ))}
      </div>
      {!showAll && (
        <Button type="button" variant="outline" className={styles.viewAll} onClick={switchView}>
          View All <ArrowRightIcon aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
