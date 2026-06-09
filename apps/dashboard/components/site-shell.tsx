import Link from "next/link";
import type { ReactNode } from "react";

const navItems = [
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/companies", "Companies"],
  ["/contacts", "Contacts"],
  ["/documents", "Documents"],
  ["/request-briefs", "INTAKE"],
  ["/market-briefs", "PULSE"],
  ["/concept-notes", "NOVA"],
  ["/tasks", "Tasks"],
  ["/decisions", "Decisions"],
  ["/audit-logs", "Audit Logs"],
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <header className="topbar">
        <div>
          <div className="eyebrow">MAIOS V0</div>
          <h1 className="title">Meristina AI Operation System</h1>
        </div>
        <nav className="nav">
          {navItems.map(([href, label]) => (
            <Link key={href} href={href} className="nav-link">
              {label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
