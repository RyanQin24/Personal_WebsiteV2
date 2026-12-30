import Link from "next/link";
import type { CSSProperties } from "react";
import ProjectLinks from "./ProjectLinks";
import type { Project } from "./types";
import styles from "./Projects.module.css";

function ProjectImage({
  image,
  priority = false,
}: {
  image: Project["image"];
  priority?: boolean;
}) {
  return (
    <div
      className={styles.imageFrame}
      style={image.aspectRatio ? { "--project-image-ratio": image.aspectRatio } as CSSProperties : undefined}
    >
      <img
        src={image.src}
        alt={image.alt}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        className="absolute inset-0 h-full w-full"
        style={{ objectFit: image.fit ?? "cover", objectPosition: image.position ?? "center" }}
      />
    </div>
  );
}

function ProjectTechnologies({ technologies }: { technologies: string[] }) {
  const skills = technologies.map((technology) => technology.trim()).filter(Boolean);
  if (skills.length === 0) return null;
  return (
    <ul className={styles.tags} aria-label="Technologies">
      {skills.map((technology, index) => (
        <li key={`${technology}-${index}`} className={styles.tag}>{technology}</li>
      ))}
    </ul>
  );
}

export default function ProjectCard({ project, priority = false, starred = false }: {
  project: Project;
  priority?: boolean;
  starred?: boolean;
}) {
  const titleId = `project-${project.slug}`;
  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <ProjectImage image={project.image} priority={priority} />
      <div className={styles.cardBody}>
        <h2 id={titleId} className={styles.cardTitle}>
          {starred && (
            <>
              <span aria-hidden="true" className={styles.star}>★</span>
              <span className="sr-only">Selected project, </span>
            </>
          )}
          {project.detailsHref ? (
            <Link href={project.detailsHref} className={styles.titleLink}>{project.title}</Link>
          ) : project.title}
        </h2>
        <p className={styles.summary}>{project.summary}</p>
        <div className={styles.cardFooter}>
          <ProjectTechnologies technologies={project.technologies} />
          <ProjectLinks links={project.links} projectTitle={project.title} />
        </div>
      </div>
    </article>
  );
}
