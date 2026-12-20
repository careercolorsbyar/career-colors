"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname.startsWith("/admin")) return <>{children}</>;

  return (
    <>
      <nav className={menuOpen ? "nav open" : "nav"}>
        <div className="nav-inner wrap">
          <Link className="brand" href="/" aria-label="CareerColors home" onClick={() => setMenuOpen(false)}>
            <img src="/images/career color logo.png" alt="CareerColors" />
          </Link>
          <button className="menu-btn" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span className="bars"><i /><i /></span> Menu
          </button>
          <div className="nav-links">
            <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
            <Link href="/founder" onClick={() => setMenuOpen(false)}>Founder</Link>
            <Link href="/testimonials" onClick={() => setMenuOpen(false)}>Testimonials</Link>
            <Link className="btn btn-small" href="/contact" onClick={() => setMenuOpen(false)}>Start your journey <b>→</b></Link>
            <a
              className="psychometric-nav-cta"
              href="https://careercolors.edumilestones.com/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              <span>Psychometric Test</span>
              <b>↗</b>
            </a>
          </div>
        </div>
      </nav>

      {children}

      <footer>
        <div className="wrap">
          <img src="/images/career color logo.png" alt="CareerColors" />
          <p>Discovering potential. Nurturing personalities. Building meaningful futures.</p>
          <Link href="/">Back to top ↑</Link>
        </div>
      </footer>
    </>
  );
}
