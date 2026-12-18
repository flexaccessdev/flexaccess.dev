import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";
import { BookOpen, Layers } from "lucide-react";
import type { Route } from "./+types/root";
import indexStylesheet from "./index.css?url";
import appStylesheet from "./app.css?url";
import { GITHUB_ORG_URL, sharedRepos } from "./data";

export const links: Route.LinksFunction = () => [
  { rel: "icon", type: "image/svg+xml", href: "/flexaccess.svg" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap",
  },
  { rel: "stylesheet", href: indexStylesheet },
  { rel: "stylesheet", href: appStylesheet },
];

function navLinkClass(currentPath: string, target: string) {
  // A product is active on its landing page ("/ezvpn") and on its guides
  // ("/ezvpn/server"), or the same paths ending in ".html" on a static host. The
  // guides index is "/guides", or "/guides.html".
  const active =
    currentPath === target ||
    currentPath === `${target}.html` ||
    currentPath.startsWith(`${target}/`);
  return `nav-link${active ? " active" : ""}`;
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <div className="site">
          <header className="site-header">
            <div className="container header-inner">
              <a href="/" className="brand">
                <img src="/flexaccess.svg" alt="" className="brand-logo" />
                <span className="brand-name">flexaccess.dev</span>
              </a>

              <nav className="site-nav" aria-label="Main">
                <a href="/ezvpn" className={navLinkClass(pathname, "/ezvpn")}>
                  <img src="/ezvpn.svg" alt="" className="nav-product-icon" />
                  ezvpn
                </a>
                <a
                  href="/flextunnel"
                  className={navLinkClass(pathname, "/flextunnel")}
                >
                  <img
                    src="/flextunnel.svg"
                    alt=""
                    className="nav-product-icon"
                  />
                  flextunnel
                </a>
                <a
                  href="/features"
                  className={navLinkClass(pathname, "/features")}
                >
                  <Layers className="nav-product-icon" aria-hidden="true" />
                  Features
                </a>
                <a href="/guides" className={navLinkClass(pathname, "/guides")}>
                  <BookOpen className="nav-product-icon" aria-hidden="true" />
                  Guides
                </a>
              </nav>
            </div>
          </header>

          <main className="content">{children}</main>

          <footer className="site-footer">
            <div className="container footer-inner">
              <div className="footer-brand">
                <a href="/" className="brand">
                  <img src="/flexaccess.svg" alt="" className="brand-logo" />
                  <span className="brand-name">flexaccess.dev</span>
                </a>
                <p>
                  Open-source tunneling and VPN utilities for reaching private
                  networks.
                </p>
              </div>
              <div className="footer-col">
                <span className="footer-heading">Tools</span>
                <a href="/ezvpn">ezvpn · network layer</a>
                <a href="/flextunnel">flextunnel · app layer</a>
                <a href="/guides">Guides</a>
              </div>
              <div className="footer-col">
                <span className="footer-heading">Platform</span>
                <a href="/features">Common features</a>
                <a href="/connection">Connection</a>
                <a href="/relays">Relays</a>
                <a href="/relays/self-hosting">Self-host a relay</a>
                <a href="/keys">Keys</a>
                <a href="/post-quantum">Post-quantum scope</a>
              </div>
              <div className="footer-col">
                <span className="footer-heading">Shared</span>
                {sharedRepos.map((repo) => (
                  <a key={repo.name} href={repo.repo}>
                    {repo.name}
                  </a>
                ))}
              </div>
              <div className="footer-col">
                <span className="footer-heading">Source</span>
                <a href={GITHUB_ORG_URL}>flexaccessdev on GitHub</a>
                <a href="https://iroh.computer">Built on iroh</a>
              </div>
            </div>
          </footer>
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}
