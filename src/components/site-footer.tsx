import Link from "next/link";
import { FOOTER_LINKS } from "@/lib/site";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.note}>
          © {new Date().getFullYear()} ProTech Rise Academy. Development build, not the live site.
        </p>
        <nav aria-label="Footer" className={styles.links}>
          {FOOTER_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
