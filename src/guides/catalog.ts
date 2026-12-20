import type { Os } from "../data";
import type { ProductSlug } from "./types";

/**
 * Where a guide is used: the command line, a server, or one of the apps. Each
 * product has its own list, because the two are not built alike: an ezvpn
 * server is the command line on every OS, while a flextunnel server is the
 * command line on Linux and the desktop app on macOS and Windows.
 */
export interface Surface {
  id: string;
  label: string;
  detail?: string;
  /** The systems it is on, whose logos stand for it; none for containers. */
  os: Os[];
}

/** A guide's listing: its title, one line about it, the group it is shown under, and where it's used. */
export interface GuideInfo {
  slug: string;
  title: string;
  description: string;
  group: string;
  /** Ids from its product's surfaces. */
  surfaces: string[];
}

const cliOs: Os[] = ["linux", "apple", "windows"];

export const ezvpnSurfaces: Surface[] = [
  {
    id: "cli",
    label: "Command line",
    detail: "Linux · macOS · Windows",
    os: cliOs,
  },
  { id: "macos", label: "macOS app", os: ["apple"] },
  { id: "windows", label: "Windows app", os: ["windows"] },
  { id: "ios", label: "iOS app", os: ["apple"] },
  { id: "android", label: "Android app", os: ["android"] },
];

export const flextunnelSurfaces: Surface[] = [
  {
    id: "cli",
    label: "Command line",
    detail: "Linux · macOS · Windows",
    os: cliOs,
  },
  {
    id: "linux-server",
    label: "Server on Linux",
    detail: "command line",
    os: ["linux"],
  },
  {
    id: "containers",
    label: "Containers",
    detail: "Docker · Kubernetes",
    os: [],
  },
  {
    id: "desktop",
    label: "macOS and Windows app",
    os: ["apple", "windows"],
  },
  { id: "ios", label: "iOS app", os: ["apple"] },
  { id: "android", label: "Android app", os: ["android"] },
];

export const ezvpnGuides: GuideInfo[] = [
  {
    slug: "server",
    title: "Set up a server",
    description:
      "Install ezvpn, generate the server's identity and authentication keys, authorize client keys, choose address pools, and start it. Plus relays, what protects the connection, and the server's options.",
    group: "Run the server",
    surfaces: ["cli"],
  },
  {
    slug: "site-gateway",
    title: "Reach the whole site LAN",
    description:
      "Turn the server into a gateway: IP forwarding, firewall rules, and a return path by NAT or routing, for IPv4 and IPv6.",
    group: "Run the server",
    surfaces: ["cli"],
  },
  {
    slug: "service",
    title: "Run it as a service",
    description:
      "Keep a server or client running across reboots with systemd, launchd, or a Windows service, and run several instances side by side.",
    group: "Run the server",
    surfaces: ["cli"],
  },
  {
    slug: "cli",
    title: "Connect with the CLI",
    description:
      "Client options, split and full tunnels, bypass routes, runtime controls and instances, and split DNS on Windows, macOS, and Linux.",
    group: "Connect a client",
    surfaces: ["cli"],
  },
  {
    slug: "apple",
    title: "The macOS and iOS app",
    description:
      "Install the Mac app, approve its network extension, make a key, add a profile, and connect — with split DNS on iOS.",
    group: "Connect a client",
    surfaces: ["macos", "ios"],
  },
  {
    slug: "windows",
    title: "The Windows app",
    description:
      "Install the MSI, create an auth key, add a profile, and connect from the window or the system tray.",
    group: "Connect a client",
    surfaces: ["windows"],
  },
  {
    slug: "android",
    title: "The Android app",
    description:
      "Install the APK, make a key, add a profile with routes and split DNS, and connect.",
    group: "Connect a client",
    surfaces: ["android"],
  },
];

export const flextunnelGuides: GuideInfo[] = [
  {
    slug: "cli",
    title: "Get started with the CLI",
    description:
      "Install on Linux, macOS or Windows, make your key, add a server as a destination, use the tunnel, try --quick, and read the status pages and the control panel.",
    group: "Command line",
    surfaces: ["cli"],
  },
  {
    slug: "server",
    title: "Set up a server on Linux",
    description:
      "Give a server its identity and authentication keys, authorize client keys, choose what clients reach, start it, and keep it running with systemd or a container. Plus relays and what protects the connection.",
    group: "Server on Linux",
    surfaces: ["linux-server"],
  },
  {
    slug: "containers",
    title: "Reach services in Docker and Kubernetes",
    description:
      "Run the server inside a Compose project or a Kubernetes cluster and reach its services by their own names, with no published ports or ingress. Plus kubectl through the tunnel, and what an authorized client can reach.",
    group: "Containers",
    surfaces: ["containers"],
  },
  {
    slug: "from-containers",
    title: "Reach private services from a container",
    description:
      "Run the client inside a container that cannot run a VPN, such as a serverless, GPU or CI job: add it to an image or run it as a sidecar in Kubernetes or Amazon ECS, give it a key, and point the job at its proxy. No TUN device, no capabilities, no root.",
    group: "Containers",
    surfaces: ["containers"],
  },
  {
    slug: "config",
    title: "Configuration and routing",
    description:
      "Every command and setting: client and server configs, how requests pick a destination, host aliases, the HTTP front-end, the connection lifecycle, and what protects the connection.",
    group: "Command line",
    surfaces: ["cli", "linux-server"],
  },
  {
    slug: "proxy",
    title: "Use the proxy from your apps",
    description:
      "curl, git, kubectl, browsers, ssh, and tools that only speak HTTP proxies — and port forwards for everything else.",
    group: "Command line",
    surfaces: ["cli"],
  },
  {
    slug: "desktop",
    title: "The macOS and Windows app (client and server)",
    description:
      "The tray app: a client with destinations, proxies and port forwards, and this computer's own server, side by side. It makes its own keys.",
    group: "Apps",
    surfaces: ["desktop"],
  },
  {
    slug: "ios",
    title: "The iOS app",
    description:
      "Install the IPA, add destinations, and browse private sites in the in-app browser or forward ports for SSH and RDP apps.",
    group: "Apps",
    surfaces: ["ios"],
  },
  {
    slug: "android",
    title: "The Android app",
    description:
      "Install the APK, add destinations and port forwards, and point other apps at its SOCKS5 proxy.",
    group: "Apps",
    surfaces: ["android"],
  },
  {
    slug: "with-a-vpn",
    title: "Use flextunnel next to a split-tunnel VPN",
    description:
      "Keep a split-tunnel VPN, ezvpn or another, in the one VPN slot of a phone or an app, and reach further sites with flextunnel at the same time: who carries what, how to divide the routes, where flextunnel's own connection goes, and why a full tunnel is a different case.",
    group: "Next to a VPN",
    surfaces: ["cli", "desktop", "ios", "android"],
  },
];

export const guidesByProduct: Record<ProductSlug, GuideInfo[]> = {
  ezvpn: ezvpnGuides,
  flextunnel: flextunnelGuides,
};

export const surfacesByProduct: Record<ProductSlug, Surface[]> = {
  ezvpn: ezvpnSurfaces,
  flextunnel: flextunnelSurfaces,
};

export const products: ProductSlug[] = ["ezvpn", "flextunnel"];

for (const product of products) {
  for (const guide of guidesByProduct[product]) {
    for (const id of guide.surfaces) {
      if (!surfacesByProduct[product].some((surface) => surface.id === id))
        throw new Error(`${product} guide "${guide.slug}": no surface "${id}"`);
    }
  }
}

const surfaceOf = (product: ProductSlug, id: string) =>
  surfacesByProduct[product].find((surface) => surface.id === id)!;

/**
 * Whether a guide is used on the command line. Its card then leads with a
 * terminal and ends with the logos of the systems the command line runs on.
 */
export const onCommandLine = (guide: GuideInfo) =>
  guide.surfaces.includes("cli");

/**
 * Whether a surface is the command line, which a terminal stands for and
 * whose systems are shown as logos instead of being spelled out.
 */
export const isCommandLine = (surface: Surface) => surface.id === "cli";

/** The systems the command line runs on, in words: "Linux · macOS · Windows". */
export const commandLineSystems = (product: ProductSlug) =>
  surfaceOf(product, "cli").detail;

/**
 * The systems of a guide's surfaces, each once, in the order first listed:
 * the logos the card of a guide off the command line leads with. Empty for a
 * guide about containers only.
 */
export const surfacesOs = (product: ProductSlug, ids: string[]): Os[] =>
  Array.from(new Set(ids.flatMap((id) => surfaceOf(product, id).os)));

export const productPath = (product: ProductSlug) => `/${product}`;
export const guidePath = (product: ProductSlug, slug: string) =>
  `/${product}/${slug}`;

export function guideInfo(product: ProductSlug, slug: string): GuideInfo {
  const info = guidesByProduct[product].find((guide) => guide.slug === slug);
  if (!info) throw new Error(`no ${product} guide "${slug}"`);
  return info;
}

/** The guides of one product, grouped as the catalog lists them. */
export function groupedGuides(product: ProductSlug) {
  const groups = new Map<string, GuideInfo[]>();
  for (const guide of guidesByProduct[product]) {
    const list = groups.get(guide.group) ?? [];
    list.push(guide);
    groups.set(guide.group, list);
  }
  return Array.from(groups, ([name, items]) => ({ name, items }));
}

/** One product's surfaces, each with that product's guides used on it. */
export function guidesBySurface(product: ProductSlug) {
  return surfacesByProduct[product].map((surface) => ({
    surface,
    guides: guidesByProduct[product].filter((guide) =>
      guide.surfaces.includes(surface.id),
    ),
  }));
}
