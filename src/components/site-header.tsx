import Link from "next/link";
import { NAV_LINKS } from "@/lib/site";
import styles from "./site-header.module.css";

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label="ProTech Rise Academy home">
          ProTech <span>Rise</span>
        </Link>
        <nav aria-label="Primary" className={styles.nav}>
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/apply" className="btn btn-primary">
          Apply now
        </Link>
      </div>
    </header>
  );
}
