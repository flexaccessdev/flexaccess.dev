import type { Os } from "../data";
import type { ProductSlug } from "./types";

/** A guide's listing: its title, one line about it, the task it is listed under, and where it's used. */
export interface GuideInfo {
  slug: string;
  title: string;
  description: string;
  /** The name of one of its product's groups. */
  group: string;
  /** Used on the command line: its entry is marked with a terminal. */
  cli: boolean;
  /** The systems it is used on, shown as logos; none for containers. */
  os: Os[];
}

/**
 * A heading the guides are listed under: something a reader sets out to do.
 * Each product has its own groups, in its own order, because the two are not
 * built alike, and each guide is in one group only, so no list repeats it.
 */
export interface GuideGroup {
  name: string;
  /** A pointer to a part of a guide listed under another group. */
  note?: { text: string; href: string; label: string };
}

const cliOs: Os[] = ["linux", "apple", "windows"];

export const ezvpnGroups: GuideGroup[] = [
  { name: "Run the server" },
  { name: "Connect a client" },
];

export const flextunnelGroups: GuideGroup[] = [
  { name: "Connect a client" },
  {
    name: "Run a server",
    // The desktop app is one guide, listed with the clients. Its server is
    // pointed to from here, since a flextunnel server is the command line on
    // Linux and that app on macOS and Windows.
    note: {
      text: "On macOS and Windows, the server is part of the desktop app:",
      href: "/flextunnel/desktop#server",
      label: "The server",
    },
  },
  { name: "Use the tunnel" },
  { name: "Reference" },
];

export const ezvpnGuides: GuideInfo[] = [
  {
    slug: "server",
    title: "Set up a server",
    description:
      "Install ezvpn, generate the server's identity and authentication keys, authorize client keys, choose address pools, and start it. Plus relays, what protects the connection, and the server's options.",
    group: "Run the server",
    cli: true,
    os: cliOs,
  },
  {
    slug: "site-gateway",
    title: "Reach the whole site LAN",
    description:
      "Turn the server into a gateway: IP forwarding, firewall rules, and a return path by NAT or routing, for IPv4 and IPv6.",
    group: "Run the server",
    cli: true,
    // Its steps are Linux's (sysctl, iptables); a Windows gateway is not
    // documented and a macOS one has no walkthrough.
    os: ["linux"],
  },
  {
    slug: "service",
    title: "Run it as a service",
    description:
      "Keep a server or client running across reboots with systemd, launchd, or a Windows service, and run several instances side by side.",
    group: "Run the server",
    cli: true,
    os: cliOs,
  },
  {
    slug: "cli",
    title: "Connect with the CLI",
    description:
      "Client options, split and full tunnels, bypass routes, runtime controls and instances, and split DNS on Windows, macOS, and Linux.",
    group: "Connect a client",
    cli: true,
    os: cliOs,
  },
  {
    slug: "apple",
    title: "The macOS and iOS app",
    description:
      "Install the Mac app, approve its network extension, make a key, add a profile, and connect — with split DNS on iOS.",
    group: "Connect a client",
    cli: false,
    os: ["apple"],
  },
  {
    slug: "windows",
    title: "The Windows app",
    description:
      "Install the MSI, create an auth key, add a profile, and connect from the window or the system tray.",
    group: "Connect a client",
    cli: false,
    os: ["windows"],
  },
  {
    slug: "android",
    title: "The Android app",
    description:
      "Install the APK, make a key, add a profile with routes and split DNS, and connect.",
    group: "Connect a client",
    cli: false,
    os: ["android"],
  },
];

export const flextunnelGuides: GuideInfo[] = [
  {
    slug: "cli",
    title: "Get started with the CLI",
    description:
      "Install on Linux, macOS or Windows, make your key, add a server as a destination, use the tunnel, try --quick, and read the status pages and the control panel.",
    group: "Connect a client",
    cli: true,
    os: cliOs,
  },
  {
    slug: "desktop",
    title: "The macOS and Windows app (client and server)",
    description:
      "The tray app: a client with destinations, proxies and port forwards, and this computer's own server, side by side. It makes its own keys.",
    group: "Connect a client",
    cli: false,
    os: ["apple", "windows"],
  },
  {
    slug: "ios",
    title: "The iOS app",
    description:
      "Install the IPA, add destinations, and browse private sites in the in-app browser or forward ports for SSH and RDP apps.",
    group: "Connect a client",
    cli: false,
    os: ["apple"],
  },
  {
    slug: "android",
    title: "The Android app",
    description:
      "Install the APK, add destinations and port forwards, and point other apps at its SOCKS5 proxy.",
    group: "Connect a client",
    cli: false,
    os: ["android"],
  },
  {
    slug: "from-containers",
    title: "Reach private services from a container",
    description:
      "Run the client inside a container that cannot run a VPN, such as a serverless, GPU or CI job: add it to an image or run it as a sidecar in Kubernetes or Amazon ECS, give it a key, and point the job at its proxy. No TUN device, no capabilities, no root.",
    group: "Connect a client",
    cli: false,
    os: [],
  },
  {
    slug: "server",
    title: "Set up a server on Linux",
    description:
      "Give a server its identity and authentication keys, authorize client keys, choose what clients reach, start it, and keep it running with systemd or a container. Plus relays and what protects the connection.",
    group: "Run a server",
    cli: false,
    os: ["linux"],
  },
  {
    slug: "containers",
    title: "Reach services in Docker and Kubernetes",
    description:
      "Run the server inside a Compose project or a Kubernetes cluster and reach its services by their own names, with no published ports or ingress. Plus kubectl through the tunnel, and what an authorized client can reach.",
    group: "Run a server",
    cli: false,
    os: [],
  },
  {
    slug: "proxy",
    title: "Use the proxy from your apps",
    description:
      "curl, git, kubectl, browsers, ssh, and tools that only speak HTTP proxies — port forwards for everything else, and what to use in place of ssh -R.",
    group: "Use the tunnel",
    cli: true,
    os: cliOs,
  },
  {
    slug: "with-a-vpn",
    title: "Use flextunnel next to a split-tunnel VPN",
    description:
      "Keep a split-tunnel VPN, ezvpn or another, in the one VPN slot of a phone or an app, and reach further sites with flextunnel at the same time: who carries what, how to divide the routes, where flextunnel's own connection goes, and why a full tunnel is a different case.",
    group: "Use the tunnel",
    cli: true,
    os: ["linux", "apple", "windows", "android"],
  },
  {
    slug: "config",
    title: "Configuration and routing",
    description:
      "Every command and setting: client and server configs, how requests pick a destination, host aliases, the HTTP front-end, the connection lifecycle, and what protects the connection.",
    group: "Reference",
    cli: true,
    os: cliOs,
  },
];

export const guidesByProduct: Record<ProductSlug, GuideInfo[]> = {
  ezvpn: ezvpnGuides,
  flextunnel: flextunnelGuides,
};

export const groupsByProduct: Record<ProductSlug, GuideGroup[]> = {
  ezvpn: ezvpnGroups,
  flextunnel: flextunnelGroups,
};

export const products: ProductSlug[] = ["ezvpn", "flextunnel"];

for (const product of products) {
  for (const guide of guidesByProduct[product]) {
    if (!groupsByProduct[product].some((group) => group.name === guide.group))
      throw new Error(
        `${product} guide "${guide.slug}": no group "${guide.group}"`,
      );
  }
}

const osName: Record<Os, string> = {
  linux: "Linux",
  apple: "Apple",
  windows: "Windows",
  android: "Android",
};

/**
 * Where a guide is used, in words, for a reader who doesn't see its marks:
 * "Command line · Linux · Apple · Windows". Empty for a guide about
 * containers only.
 */
export const usedOn = (guide: GuideInfo) =>
  [
    ...(guide.cli ? ["Command line"] : []),
    ...guide.os.map((os) => osName[os]),
  ].join(" · ");

export const productPath = (product: ProductSlug) => `/${product}`;
export const guidePath = (product: ProductSlug, slug: string) =>
  `/${product}/${slug}`;

export function guideInfo(product: ProductSlug, slug: string): GuideInfo {
  const info = guidesByProduct[product].find((guide) => guide.slug === slug);
  if (!info) throw new Error(`no ${product} guide "${slug}"`);
  return info;
}

/**
 * One product's groups, in their own order, each with its guides. Every list
 * of guides on the site is built from this, so each lists a guide once.
 */
export function groupedGuides(product: ProductSlug) {
  return groupsByProduct[product].map((group) => ({
    ...group,
    items: guidesByProduct[product].filter(
      (guide) => guide.group === group.name,
    ),
  }));
}
