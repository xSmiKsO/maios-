import type { ReactNode } from "react";
import "./styles.css";
import { SiteShell } from "../components/site-shell";

export const metadata = {
  title: "MAIOS V0",
  description: "Meristina AI Operation System",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
