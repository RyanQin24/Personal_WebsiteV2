import BackButton from "@/components/common/links/BackButton";
import { Button } from "@/components/ui/button";
import { PATH_HOME } from "@/lib/constants";
import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1 className="sr-only">404 — Page not found</h1>
      <div className={styles.frame}>
        <picture>
          <source media="(orientation: portrait)" srcSet="/images/404-mobile.png" />
          <img src="/images/404-desktop.png" alt="LC Core Crash — Invalid page specification" />
        </picture>
        <nav aria-label="Page recovery" className={styles.actions}>
          <BackButton variant="ghost" keepVisible />
          <Button variant="ghost" asChild>
            <Link href={PATH_HOME}>Back to Home</Link>
          </Button>
        </nav>
      </div>
    </main>
  );
}
