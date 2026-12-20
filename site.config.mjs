// Single source of truth for the site's base URL and static routes.
// Consumed by react-router.config.ts (prerender), scripts/generate-sitemap.mjs,
// and the route modules in src/ (canonical / OpenGraph URLs).
//
// No URL ends in a slash. A product's landing page `/ezvpn` is `ezvpn.html`, beside
// the `ezvpn/` folder of its guides (`ezvpn/server.html`, …): GitHub Pages serves
// `ezvpn.html` at `/ezvpn` rather than redirecting to the folder.

export const SITE_URL = "https://flexaccess.dev";

export const routes = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/guides", changefreq: "weekly", priority: "0.9" },
  { path: "/features", changefreq: "monthly", priority: "0.9" },
  { path: "/connection", changefreq: "monthly", priority: "0.8" },
  { path: "/relays", changefreq: "monthly", priority: "0.7" },
  { path: "/relays/self-hosting", changefreq: "monthly", priority: "0.7" },
  { path: "/keys", changefreq: "monthly", priority: "0.7" },
  { path: "/keys/scripts", changefreq: "monthly", priority: "0.6" },
  { path: "/post-quantum", changefreq: "monthly", priority: "0.6" },
  { path: "/ezvpn", changefreq: "weekly", priority: "0.9" },
  { path: "/ezvpn/server", changefreq: "weekly", priority: "0.7" },
  { path: "/ezvpn/site-gateway", changefreq: "weekly", priority: "0.7" },
  { path: "/ezvpn/service", changefreq: "weekly", priority: "0.7" },
  { path: "/ezvpn/cli", changefreq: "weekly", priority: "0.7" },
  { path: "/ezvpn/apple", changefreq: "weekly", priority: "0.7" },
  { path: "/ezvpn/windows", changefreq: "weekly", priority: "0.7" },
  { path: "/ezvpn/android", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel", changefreq: "weekly", priority: "0.9" },
  { path: "/flextunnel/cli", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/server", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/containers", changefreq: "weekly", priority: "0.7" },
  {
    path: "/flextunnel/from-containers",
    changefreq: "weekly",
    priority: "0.7",
  },
  { path: "/flextunnel/config", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/proxy", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/desktop", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/ios", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/android", changefreq: "weekly", priority: "0.7" },
  { path: "/flextunnel/with-a-vpn", changefreq: "weekly", priority: "0.7" },
];
