"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname.startsWith("/admin") || pathname.startsWith("/student")) return <>{children}</>;

  return (
    <>
      <nav className={menuOpen ? "nav open" : "nav"}>
        <div className="nav-inner wrap">
          <Link className="brand" href="/about" aria-label="CareerColors About page" onClick={() => setMenuOpen(false)}>
            <img src="/images/career color logo.png" alt="Career Colors logo" />
          </Link>
          <button className="menu-btn" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span className="bars"><i /><i /></span> Menu
          </button>
          <div className="nav-links">
            <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
            <Link href="/founder" onClick={() => setMenuOpen(false)}>Founder</Link>
            <Link href="/testimonials" onClick={() => setMenuOpen(false)}>Testimonials</Link>
            <Link href="/pricing" onClick={() => setMenuOpen(false)}>Pricing</Link>
            <Link className="btn btn-small" href="/contact" onClick={() => setMenuOpen(false)}>Contact Us <b>→</b></Link>
            <Link
              className="psychometric-nav-cta"
              href="/student/login"
              onClick={() => setMenuOpen(false)}
            >
              <span>Log In</span>
              <b>→</b>
            </Link>
          </div>
        </div>
      </nav>

      {children}

      <footer>
        <div className="wrap">
          <img src="/images/career color logo.png" alt="Career Colors logo" />
          <p>Discovering potential. Nurturing personalities. Building meaningful futures.</p>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact Us</Link>
            <a href="/terms-and-conditions.pdf" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a>
          </nav>
          <div className="gks-credit">
            <span>Made with 💝 by</span>
            <Link href="https://gks1313.vercel.app" target="_blank" rel="noopener noreferrer" aria-label="Visit GKS">
              <img className="gks-credit-logo" src="/images/gks-logo.png" alt="GKS logo" />
            </Link>
            <Link className="gks-credit-name" href="https://gks1313.vercel.app" target="_blank" rel="noopener noreferrer">GKS</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
