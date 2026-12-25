export const GITHUB_ORG_URL = "https://github.com/flexaccessdev";

/** An operating system with a logo to show beside its name. */
export type Os = "linux" | "apple" | "windows" | "android";

export interface ClientApp {
  platform: string;
  /** The systems it runs on, whose logos sit beside `platform`. */
  os: Os[];
  name: string;
  description: string;
  /** How you get it — signed download, unsigned installer, build from source. */
  distribution?: string;
  repo: string;
  /** Slug of this client's guide on the site, under /<product>/. */
  guide?: string;
}

export interface InstallCommand {
  label: string;
  /** The systems the command is for, whose logos sit beside the label. */
  os: Os[];
  command: string;
  note?: string;
}

/** A desktop app, linked to its GitHub releases page (no pinned version). */
export interface AppDownload {
  /** Platform shown in the card's title bar, e.g. "macOS". */
  label: string;
  /** That platform, whose logo sits beside the label. */
  os: Os[];
  /** The release asset to pick on the releases page. */
  file: string;
  href: string;
  note?: string;
}

export interface ProductInstall {
  /** Linux: the CLI one-liner. */
  linux: InstallCommand;
  /** macOS and Windows: the desktop apps. */
  apps: AppDownload[];
  /** The CLI on macOS and Windows, shown collapsed under the apps. */
  otherCli: InstallCommand[];
  note: string;
}

export interface ProductNote {
  title: string;
  body: string;
  link?: { label: string; href: string };
}

export interface Feature {
  title: string;
  body: string;
  /** Heading the feature is grouped under on the product page. */
  group: string;
  /** The guide section that sets the feature up, linked after the body. */
  link?: { label: string; href: string };
}

export interface QuickStartStep {
  title: string;
  body?: string;
  code?: string;
  /** Shown in the code block's header, e.g. a file name or "on the server". */
  codeTitle?: string;
  /** A short remark under the code block. */
  aside?: string;
}

/** A terminal recording shown on the product page. */
export interface ProductDemo {
  /** Anchor of the demo's section; the hero links to the first demo's. */
  id: string;
  /** The asciicast, served from public/. Re-record with scripts/demo/. */
  src: string;
  /** Terminal size of the recording, to reserve its space before it loads. */
  cols: number;
  rows: number;
  /** Frame shown before playback, as an asciinema-player poster spec. */
  poster: string;
  title: string;
  lede: string;
  /** Accessible name of the player. */
  label: string;
  caption: string;
}

/** What the other tool adds beside this one; each product page words its own. */
export interface WithOther {
  title: string;
  lede: string;
  points: string[];
}

export interface Product {
  slug: "ezvpn" | "flextunnel";
  name: string;
  /** Which layer of the platform it is: ezvpn the network, flextunnel the apps. */
  layer: string;
  tagline: string;
  metaDescription: string;
  cardSummary: string;
  chips: string[];
  platforms: string[];
  /** Short reasons to pick this tool, shown on the home page and the product page. */
  pickWhen: string[];
  summary: string[];
  facts: { label: string; value: string }[];
  features: Feature[];
  /** Terminal recordings, each in its own section, the primary one first. */
  demos: ProductDemo[];
  quickStart: QuickStartStep[];
  install: ProductInstall;
  clients: ClientApp[];
  notes?: ProductNote[];
  withOther: WithOther;
}

export const ezvpn: Product = {
  slug: "ezvpn",
  name: "ezvpn",
  layer: "network layer",
  tagline: "The easy-setup VPN for reaching private networks.",
  metaDescription:
    "ezvpn is an open-source IP-over-QUIC VPN for remote access to your home LAN or AWS VPC. Run it on a home server or an EC2 instance without a public IP or inbound port; on EC2 it gives AWS Client VPN-style access to a VPC for the cost of the instance, with no endpoint or connection fees. It supports NAT traversal, dynamic client addressing, and mutual authentication with post-quantum ML-DSA-87 keys over an ML-KEM-1024 key exchange. CLI for Linux, macOS, and Windows, plus native macOS, iOS, Android, and Windows apps.",
  cardSummary:
    "Full IP routing to a private network — whole subnets, any protocol — with dynamic client addressing, post-quantum keys instead of certificates or PKI, and no inbound port to open or forward.",
  chips: ["IP layer", "CLI needs superuser"],
  platforms: ["CLI", "Linux", "macOS", "Windows", "iOS", "Android"],
  pickWhen: [
    "You want a whole subnet reachable — a home or office LAN, or a private cloud subnet — with ezvpn on one gateway and nothing on the other devices",
    "You want one machine behind a dynamic IP, NAT, or CGNAT reachable at the server's VPN address",
    "You can run the CLI as root / Administrator",
    "You'd rather have a native VPN app on your Mac, iPhone, Android phone, or Windows PC",
  ],
  summary: [
    "ezvpn creates a virtual network interface and routes IP packets — IPv4, IPv6, or both — through an encrypted QUIC connection. It runs as a split tunnel, carrying only the private prefixes you ask for; a full tunnel is available in the CLI and every app but is still experimental. Clients dial the server by its stable endpoint identity, so the server needs no public IP and no open inbound port: hole punching finds a direct path through NAT, and an encrypted relay carries traffic when it can't.",
    "The model is WireGuard's remote-access one, without the open port: one ezvpn server on one device at a site — a homelab, an AWS VPC — and remote clients that dial in to it. Nothing else at the site installs anything. Route the site's prefixes and every device there answers at the address it already has; route nothing and you reach the server host alone, at its VPN address. Tailscale starts from the other end: each device you want to reach joins the tailnet as a node of its own, with a subnet router as the add-on for devices that can't run it. In ezvpn the gateway is the whole model.",
    "Choose a VPN prefix on the server and it assigns client addresses dynamically by default. Clients join to reach private resources without managing a static address for each device.",
    "Access control is mutual and uses ML-DSA-87 keypairs, a post-quantum signature, in the shared flexaccess-keys format. The server proves its key first, against a fingerprint each client pins; then each client proves its own, and the server admits it only if its authorized-clients file, kept like SSH's authorized_keys, lists that key's public key ID. The key exchange underneath is ML-KEM-1024. No certificates, no PKI, no shared secret to rotate.",
  ],
  facts: [
    {
      label: "Access level",
      value: "IP routing — whole subnets, any protocol",
    },
    {
      label: "Privileges",
      value:
        "CLI requires root or Administrator privileges to create the network interface; the Windows app needs them only to install, and runs the tunnel through its own service",
    },
    {
      label: "Tunnel modes",
      value: "Split tunnel; full tunnel on every client (experimental)",
    },
    {
      label: "Authentication",
      value:
        "Mutual, with post-quantum ML-DSA-87 keys: clients pin the server's key, the server lists its authorized clients",
    },
    { label: "Server exposure", value: "No public IP, no open inbound port" },
    {
      label: "Topology",
      value:
        "One server per site, clients dial in — no client-to-client, no site-to-site",
    },
  ],
  features: [
    {
      group: "Reachability",
      title: "No inbound ports",
      body: "Clients dial a stable endpoint identity — no port forwarding, no dynamic DNS, and it works from behind CGNAT.",
    },
    {
      group: "Reachability",
      title: "Bring your own relays",
      body: "One custom relay is enough. Configure the same relays on both ends to avoid public iroh relays and discovery services; a server on the relay's own machine can reach it at localhost while clients use its HTTPS address. With two or more distinct relays, the server can fail over in place, without restarting or changing its endpoint ID. Clients that lose their connection can reconnect. For relays behind an HTTP-only front such as Cloudflare Tunnel, disable QUIC address discovery to avoid waiting for its probe.",
    },
    {
      group: "Reachability",
      title: "Waits out outages",
      body: "Every client reconnects on its own when the session drops or the server restarts, and keeps the tunnel through a network change, such as Wi-Fi to cellular or one Wi-Fi to another. The CLI and Windows app also retry a first attempt that fails, with exponential backoff, so they can start before the server does; status shows failed attempts, the last error, and when the next retry is due.",
    },
    {
      group: "Addressing",
      title: "Dynamic client addresses",
      body: "Clients receive VPN addresses from the server's configured pools. Choose prefixes that don't overlap the networks you need to reach.",
    },
    {
      group: "Addressing",
      title: "Dual stack",
      body: "Carry IPv4 traffic, IPv6 traffic, or both. Clients normally receive an address in each family that the server enables. IPv6-only mode is experimental.",
    },
    {
      group: "Addressing",
      title: "Client isolation by design",
      body: "Clients reach the server's network, never each other: inter-client packets are dropped in userspace before they touch the TUN device. Nothing to firewall, no stale-IP bookkeeping.",
    },
    {
      group: "Addressing",
      title: "The site keeps its own addresses",
      body: "One server reaches a whole site: the devices behind it run no VPN software and get no VPN address, and clients use the LAN IPs those devices already have. 192.168.1.20 at home is still 192.168.1.20 from the road.",
    },
    {
      group: "Addressing",
      title: "Forwarding rules can be permanent",
      body: "To reach the site LAN, enable IP forwarding and allow forwarded traffic through the server firewall. Give replies a path back to the VPN prefix using NAT or a route. These rules can stay in place between sessions.",
    },
    {
      group: "Routing & DNS",
      title: "Won't swallow your own LAN",
      body: "Every client, the CLI and each app, stands by while a split-tunnel route overlaps the network the device is on, whether you connect there or arrive while connected. The tunnel stays connected but withdraws the routes you configured, so the local network keeps working, and it routes again on its own once you leave, without reconnecting. A full tunnel's default routes are exempt on their own.",
    },
    {
      group: "Routing & DNS",
      title: "The underlay stays off the tunnel",
      body: "The client adds bypass routes for public server or relay addresses that a VPN route would capture. On the CLI, --exclude-direct-path prefers a direct path outside the specified CIDR or a relay when either is available.",
    },
    {
      group: "Routing & DNS",
      title: "Split DNS on iOS and Android",
      body: "The iOS and Android apps can send DNS for chosen match domains through the tunnel, so private names resolve on the phone without capturing all of its DNS. Android has no per-domain DNS for VPNs, so there the core forwards each query from inside the tunnel. On desktop and macOS, DNS stays with the OS.",
    },
    {
      group: "Security & performance",
      title: "Keys, not certificates",
      body: "Each client authenticates with its own keypair; the server lists the clients it accepts, one short public key ID per line, in an authorized-clients file, much like SSH's authorized_keys. The server has a key too, and clients pin its fingerprint, so they talk only to the server they expect. Generate keys once with flexaccess-keys — no PKI, no shared token.",
    },
    {
      group: "Security & performance",
      title: "End-to-end encrypted",
      body: "Traffic rides QUIC with TLS 1.3 from client to server. Relays that carry it can't decrypt it.",
    },
    {
      group: "Security & performance",
      title: "Post-quantum resistant",
      body: "The key exchange is ML-KEM-1024 and both ends authenticate with ML-DSA-87, the CNSA 2.0 post-quantum algorithms, so recorded traffic and the handshake are built to hold up against a future quantum computer. iroh's Ed25519 endpoint IDs and the relays' certificates are still classical, and the TLS to relays takes the post-quantum hybrid X25519MLKEM768 rather than ML-KEM-1024; they carry routing, metadata and the relay token, not your traffic.",
    },
    {
      group: "Security & performance",
      title: "Fixed MTU and automatic offload",
      body: "The tunnel MTU is 1280. QUIC uses Cubic by default with fixed send and receive windows, and Linux uses TUN GSO where available. The CLI offers congestion-control and initial-window overrides for testing.",
    },
  ],
  demos: [
    {
      id: "demo",
      src: "/demos/ezvpn.cast",
      cols: 165,
      rows: 29,
      poster: "npt:1:45",
      title: "Watch a tunnel come up",
      lede: "Two Linux hosts, recorded as typed. The server, on the left, gets an identity key, an authentication key, and a five-setting config. The client, on the right, dials it by endpoint ID and key fingerprint, pings it at its VPN address through the tunnel, and disconnects. This is the simplest use: one machine reached by its VPN address, with no routes and no NAT.",
      label:
        "Terminal recording: setting up an ezvpn server and connecting a client",
      caption:
        "Real output from both hosts, nothing edited; pauses longer than two seconds are shortened on playback. The same steps are written out in the quick start below.",
    },
  ],
  quickStart: [
    {
      title: "Generate keys",
      body: "The server gets an identity key, which is what clients dial, and an authentication key, whose fingerprint clients pin. Each client gets its own auth key. Install flexaccess-keys on both ends.",
      code: `# on the server
ezvpn generate-server-key --output ./vpn-server.key
flexaccess-keys generate-server-key -o vpn-server-auth.key
flexaccess-keys show-server-key --private-key-file vpn-server-auth.key
#   → SHA384:…

# on each client
flexaccess-keys generate-client-key -o client.key
flexaccess-keys show-client-key --private-key-file client.key
#   → mldsa87-id:…`,
    },
    {
      title: "Write the server config",
      body: "Paste each client's public key ID, its mldsa87-id: line, into ./authorized_clients, one per line, with a name after it if you like. Choose a VPN prefix that doesn't overlap the LAN you want to reach.",
      code: `role = "vpnserver"

[network]
network = "10.0.0.0/24"

[auth]
auth_key_file = "./vpn-server-auth.key"
authorized_clients_file = "./authorized_clients"

[iroh]
secret_file = "./vpn-server.key"`,
      codeTitle: "vpn_server.toml",
    },
    {
      title: "Start the server",
      body: "It prints its endpoint ID and key fingerprint on startup. No port to open, no IP to publish.",
      code: "sudo ezvpn server start -c vpn_server.toml",
      aside:
        "For LAN access, set up IP forwarding, firewall rules, and a return path with NAT or routing — the Reach the whole site LAN guide covers both IPv4 and IPv6.",
    },
    {
      title: "Connect a client",
      body: "Replace SERVER_ENDPOINT_ID and SERVER_KEY_FINGERPRINT with the values printed by the server. This command reaches the server at its VPN address. For access to the LAN behind it, add --route with the site's IPv4 prefix or --route6 with its IPv6 prefix.",
      code: `sudo ezvpn client start \\
  --server-node-id "SERVER_ENDPOINT_ID" \\
  --server-fingerprint "SERVER_KEY_FINGERPRINT" \\
  --auth-key-file ./client.key`,
    },
    {
      title: "Verify the connection",
      body: "From a second terminal on the client, ping the server's VPN address.",
      code: "ping 10.0.0.1",
      aside:
        "On a Mac, iPhone, Android phone, or Windows PC, you can generate a key in the native app, add its public key ID to the server's authorized_clients file, and connect with a profile using the server's endpoint ID and key fingerprint.",
    },
  ],
  install: {
    linux: {
      label: "Linux · CLI",
      os: ["linux"],
      command:
        "curl -sSL https://flexaccessdev.github.io/ezvpn/install.sh | sudo bash",
    },
    apps: [
      {
        label: "macOS · app",
        os: ["apple"],
        file: "ezvpn.dmg",
        href: `${GITHUB_ORG_URL}/ezvpn-apple/releases/latest`,
        note: "Signed and notarized. Drag ezvpn to Applications, launch it, and approve the system extension in System Settings.",
      },
      {
        label: "Windows · app",
        os: ["windows"],
        file: "ezvpn.msi",
        href: `${GITHUB_ORG_URL}/ezvpn-windows/releases/latest`,
        note: "Unsigned, x64, with wintun.dll bundled. If SmartScreen warns, choose More info → Run anyway. Installing asks for an administrator once; the app then runs without one.",
      },
    ],
    otherCli: [
      {
        label: "macOS",
        os: ["apple"],
        command:
          "curl -sSL https://flexaccessdev.github.io/ezvpn/install.sh | sudo bash",
      },
      {
        label: "Windows (elevated PowerShell)",
        os: ["windows"],
        command: "irm https://flexaccessdev.github.io/ezvpn/install.ps1 | iex",
        note: "Place the amd64 wintun.dll from wintun.net next to ezvpn.exe or in the system PATH.",
      },
    ],
    note: "The CLI installer downloads the latest stable release and verifies its checksum. Prebuilt CLI binaries cover Linux amd64/arm64 with glibc 2.28 or newer (RHEL 8, Debian 10, Ubuntu 20.04, and later), Apple Silicon macOS, and Windows amd64. The apps generate client keys in-app; on the command line, use flexaccess-keys.",
  },
  clients: [
    {
      platform: "CLI · client and server",
      os: ["linux", "apple", "windows"],
      name: "ezvpn",
      description:
        "The core — command-line client and server for Linux / macOS / Windows.",
      distribution: "one-line installer, or cargo build",
      repo: `${GITHUB_ORG_URL}/ezvpn`,
      guide: "cli",
    },
    {
      platform: "macOS / iOS app",
      os: ["apple"],
      name: "ezvpn-apple",
      description:
        "Native SwiftUI client with a dual-stack split tunnel, experimental full tunnel, saved profiles, Keychain-backed keys, iOS split DNS, macOS menu-bar controls, and a live connection-path view. Stays connected across network changes, and stands by on a network its routes overlap. On macOS, install the signed, notarized .dmg to Applications and approve the system extension in System Settings. On iOS, build and sign the app under your own Apple Developer team.",
      distribution: "macOS: signed .dmg · iOS: build from source",
      repo: `${GITHUB_ORG_URL}/ezvpn-apple`,
      guide: "apple",
    },
    {
      platform: "Android app",
      os: ["android"],
      name: "ezvpn-android",
      description:
        "Native Kotlin / Jetpack Compose client with the ezvpn core running inside a VpnService: dual-stack split tunnel, experimental full tunnel, saved profiles, in-app keys, optional tunnel DNS with split-DNS match domains, always-on VPN, and a live connection-path view. Stays connected across network changes, and stands by on a network its routes overlap. Android 14+, arm64 and x86_64.",
      distribution: "alpha prerelease · unsigned .apk",
      repo: `${GITHUB_ORG_URL}/ezvpn-android`,
      guide: "android",
    },
    {
      platform: "Windows app",
      os: ["windows"],
      name: "ezvpn-windows",
      description:
        "Native WinUI 3 app driving the ezvpn core through its C FFI: dual-stack split tunnel, experimental full tunnel, multiple profiles, ML-DSA-87 keys kept in Windows Credential Manager, and a live connection-path view. Stays connected across network changes, and stands by on a network its routes overlap. Closing the window hides it to the system tray with the tunnel still up. The app runs without administrator rights: the tunnel runs in a Windows service the MSI installs, so the only administrator prompt is at install. The MSI bundles wintun.dll; it is unsigned and x64-only.",
      distribution: "unsigned .msi (x64)",
      repo: `${GITHUB_ORG_URL}/ezvpn-windows`,
      guide: "windows",
    },
  ],
  notes: [
    {
      title: "Not a firewall, NAT, or DNS manager",
      body: "Configure IP forwarding, NAT, and firewall rules with the operating system's tools. The CLI, macOS app, and Windows app also leave DNS to the OS. The iOS and Android apps handle split DNS themselves, because those platforms offer no other way to do it: on iOS the app configures the VPN's DNS settings, and on Android it runs a forwarder inside the tunnel. To reach other devices on the server's LAN, follow the guide:",
      link: { label: "Reach the whole site LAN", href: "/ezvpn/site-gateway" },
    },
    {
      title: "Not a mesh, not site-to-site, not an anonymity tool",
      body: "ezvpn gives clients the server's network and nothing else: no client-to-client traffic, and no bridging of two LANs. If you want every device to run its own node and have a stable IP so peers can address each other, that's Tailscale's job — and its subnet routers cover the gateway arrangement too. ezvpn shares WireGuard's remote-access shape but not its site-to-site one: for a permanent link between two subnets, use WireGuard. And because relays can see connection metadata when they're involved, ezvpn is not for anonymity — only the payload is guaranteed private.",
    },
    {
      title: "Pre-1.0 · Match protocol versions",
      body: "The server and clients must speak the same protocol version. Check it with ezvpn --version or in the app footer. When the protocol changes, upgrade both ends together and compare your configs with the current examples. Keep the server's identity key so clients can continue using its endpoint ID; if the upgraded deployment still can't connect, regenerating it is the last resort, and every client profile then needs the new endpoint ID.",
      link: {
        label: "Upgrade both ends together",
        href: "/ezvpn/server#upgrades",
      },
    },
  ],
  withOther: {
    title: "With flextunnel",
    lede: "ezvpn gives a device the site's network. flextunnel adds access where a VPN doesn't fit, over the same transport, with the same keys.",
    points: [
      "On a computer where you can't get root or admin, flextunnel reaches the site's TCP services through a local proxy or a forwarded port, as an ordinary user on both ends.",
      "On a phone already running ezvpn or another VPN, flextunnel's app keeps working beside it: it isn't a VPN, so it doesn't take the VPN slot.",
      "Next to a work VPN on a desktop, flextunnel reaches a site's services with nothing to switch off.",
      "Inside a container with no TUN device, such as a serverless or CI job, flextunnel's client runs as an ordinary process and reaches the site's TCP services.",
    ],
  },
};

export const flextunnel: Product = {
  slug: "flextunnel",
  name: "flextunnel",
  layer: "app layer",
  tagline: "The rootless split tunnel for private TCP services.",
  metaDescription:
    "flextunnel is an open-source SOCKS5/HTTP proxy and port-forwarding split tunnel over QUIC: reach TCP services behind a server with server-side DNS, mutual post-quantum (ML-DSA-87) key authentication, no root on either end, no open inbound port — and it isn't a VPN, so it needs no VPN profile, even on iOS. CLI, macOS and Windows tray app, and iOS and Android apps.",
  cardSummary:
    "Reach private TCP services through local SOCKS5 / HTTP proxies or forwarded ports. One client can reach multiple servers on demand, with server-side DNS and a zero-config --quick mode for one-off sessions.",
  chips: ["proxy layer", "no root"],
  platforms: ["CLI", "Linux", "macOS", "Windows", "iOS", "Android"],
  pickWhen: [
    "You need specific TCP services only reachable from the server's network — web UIs, SSH, RDP, databases",
    "You can run a user-space app on the machine you're sitting at, but can't get root or admin",
    "You want it next to a corporate or personal VPN — it isn't one, so there's nothing to switch off",
    "Your services run in Docker or Kubernetes and publish no ports — a server inside the network reaches them by their own names",
    "Your code runs in a container that can't run a VPN — a serverless, GPU or CI job — and needs a private service",
    "You want a temporary tunnel with session-only keys to a machine you can access, using --quick",
    "You want access that ends on its own — the server gives every client an end date, and you extend the ones that stay",
  ],
  summary: [
    "A flextunnel client configures each server as a named destination. The optional local SOCKS5 and HTTP proxies send matching requests through that destination over an encrypted QUIC connection. The server resolves hostnames and opens the TCP connection from its own network. Unmatched proxy requests connect directly from your device. Local port forwards always use a destination.",
    "Because it uses ordinary userspace sockets — no TUN device — neither the client nor the server needs root or admin rights. And because it isn't a VPN, it needs no VPN profile or network extension, so nothing stops you running one next to it, even on iOS.",
    "Both ends authenticate with ML-DSA-87 keys, a post-quantum signature, in the shared flexaccess-keys format, over an ML-KEM-1024 key exchange. The server proves its key first, against a fingerprint each destination pins; then the client proves its own, and the server admits it only if it lists that key's public key ID: in an authorized-clients file, kept like SSH's authorized_keys, or, on a server that gives every client an end date, in its database with the date still ahead. For a throwaway session, --quick makes both keys for the session: you enter the client's public key ID on the server, and the server's endpoint ID and key fingerprint on the client.",
  ],
  facts: [
    {
      label: "Access level",
      value: "TCP via local SOCKS5 / HTTP proxy listeners or forwarded ports",
    },
    { label: "Privileges", value: "None — no root or admin on either end" },
    {
      label: "DNS",
      value: "Tunneled hostnames resolve on the destination server",
    },
    {
      label: "Authentication",
      value:
        "Mutual, with post-quantum ML-DSA-87 keys: clients pin the server's key, the server lists its authorized clients, with an end date for each if you choose",
    },
    {
      label: "VPN profile",
      value: "None — it isn't a VPN, so it sits beside one",
    },
    {
      label: "Routing policy",
      value: "Client selects a destination, server enforces its own allowlist",
    },
  ],
  features: [
    {
      group: "Access",
      title: "SOCKS5 & HTTP proxy",
      body: "The CLI and desktop client can run SOCKS5 and HTTP proxy listeners on 127.0.0.1, and the Android app a SOCKS5 one. Point any proxy-aware app at them and its connections to routed targets ride the tunnel. The HTTP proxy is there for tools that only speak HTTP proxies or whose SOCKS5 resolves DNS on the client: wget, Docker pulls, npm, the JVM.",
    },
    {
      group: "Access",
      title: "Local port forwarding",
      body: "Bind a loopback port to a host and port reached through a destination. Database clients, RDP, and other apps can connect to the local port. Set up forwards in the desktop, iOS, or Android app, or in the CLI client config.",
    },
    {
      group: "Access",
      title: "Zero privileges",
      body: "The client and server run with ordinary user privileges. The Linux and macOS CLI installer writes to ~/.local/bin. The Windows CLI installer needs elevation for its system-wide install.",
    },
    {
      group: "Access",
      title: "In and out of containers",
      body: "A server inside a Compose project or a Kubernetes cluster reaches its services by the names they already have, with no published port and no ingress. A client inside a container needs no TUN device and no capability, so a serverless, GPU or CI job that can't run a VPN still reaches a private service at home or at the office.",
    },
    {
      group: "Routing",
      title: "Routes per destination",
      body: "The client's most specific hostname or IP rule selects a server. That server checks the target against its own allowed domains and IP ranges. Requests through a proxy with no matching route connect directly. Fetch from server fills a destination's routes with the server's own lists, and the status page flags routes that overlap.",
    },
    {
      group: "Routing",
      title: "Server-side DNS and host aliases",
      body: "Resolve private names on the destination server. The server can map exact names or wildcard suffixes to another hostname or IP. Use <name>.localhost.flextunnel.internal to reach the destination server's own loopback.",
    },
    {
      group: "Routing",
      title: "Quick ephemeral tunnels",
      body: "Run flextunnel client start --quick and flextunnel server start --quick, then enter the client's key at the server's prompt, and the server's endpoint ID and key fingerprint at the client's. The keys are made for the session and never stored. All requests through the enabled proxies use the tunnel. The session is temporary, and the server exits if the client fails to connect within five minutes.",
    },
    {
      group: "Security",
      title: "Mutual keys",
      body: "The server proves its key against the fingerprint each destination pins before a client sends its own public key, its proof or any traffic; then every client proves its own keypair. Both proofs sign the connection's TLS session, so a captured handshake can't be replayed, and whoever runs the server decides which keys get in.",
    },
    {
      group: "Security",
      title: "Access that expires (beta)",
      body: "A server can admit each client only until a date, set at most 30 days ahead and moved ahead for as long as the client should keep its access. A client whose date passes is disconnected, and connects again on its own once you give it a date ahead. The flextunnel server clients commands add and list clients, set their dates and remove them on the running server, with no restart, and clients need nothing for it.",
      link: {
        label: "Give every client an end date",
        href: "/flextunnel/server#expiring-clients",
      },
    },
    {
      group: "Security",
      title: "Post-quantum resistant",
      body: "The key exchange is ML-KEM-1024 and both ends authenticate with ML-DSA-87, the CNSA 2.0 post-quantum algorithms, so recorded traffic and the handshake are built to hold up against a future quantum computer. iroh's Ed25519 endpoint IDs and the relays' certificates are still classical, and the TLS to relays takes the post-quantum hybrid X25519MLKEM768 rather than ML-KEM-1024; they carry routing, metadata and the relay token, not your traffic.",
    },
    {
      group: "Security",
      title: "No inbound ports",
      body: "The same dial-by-identity transport: the server needs no public IP and no port forwarding.",
    },
    {
      group: "Security",
      title: "Not a VPN",
      body: "No VPN profile, no network extension, no TUN device. Nothing stops you running it next to a corporate or personal VPN — including on iOS and Android, where the apps are plain apps.",
    },
    {
      group: "Resilience & visibility",
      title: "Connects on demand",
      body: "The first request to a destination waits up to 45 seconds while the client connects. A dropped connection is retried with backoff when requests need it. Unused connections close after five minutes by default, and other destinations can keep serving traffic.",
    },
    {
      group: "Resilience & visibility",
      title: "Bring your own relays",
      body: "One custom relay is enough. Configure the same relays on both ends to avoid public iroh relays and discovery services; a server on the relay's own machine can reach it at localhost while clients use its HTTPS address. With two or more distinct relays, the server can fail over in place, without restarting or changing its endpoint ID, so clients off the LAN aren't stranded. For relays behind an HTTP-only front such as Cloudflare Tunnel, disable QUIC address discovery to avoid waiting for its probe.",
    },
    {
      group: "Resilience & visibility",
      title: "Live control panel",
      body: "flextunnel client control attaches a read-only terminal panel to a running client. It shows each destination's connection state and path, the configured routes, and the live state of port forwards.",
    },
    {
      group: "Resilience & visibility",
      title: "Built-in status page",
      body: "Through a local proxy, http://flextunnel.internal/ shows client status without dialing a server. Open /servers/<name>/ for that destination's server status. Both views also offer status.txt and status.json.",
    },
  ],
  demos: [
    {
      id: "demo",
      src: "/demos/flextunnel.cast",
      cols: 165,
      rows: 39,
      poster: "npt:1:58",
      title: "Watch a tunnel come up",
      lede: "Two Linux hosts install flextunnel as ordinary users. On the right, the client makes a key pair with flexaccess-keys. On the left, the server gets an identity key, an authentication key, the client's public key ID, and a three-line config. The client names the server as a destination by its endpoint ID and key fingerprint, and opens a SOCKS5 port. A second client shell fetches a page served only on the server's loopback, and that first request is what connects the destination.",
      label:
        "Terminal recording: setting up a flextunnel server and connecting a client",
      caption:
        "Real output from both hosts, nothing edited; pauses longer than two seconds are shortened on playback. The same steps are written out in the quick start below.",
    },
    {
      id: "demo-quick",
      src: "/demos/flextunnel-quick.cast",
      cols: 165,
      rows: 39,
      poster: "npt:1:11",
      title: "Or a throwaway tunnel with --quick",
      lede: "Two Linux hosts install flextunnel and run --quick as ordinary users. On the right, the client prints the public key ID of a key made for the session. On the left, the server admits exactly that key and prints its endpoint ID and its own key fingerprint. The client dials it and opens a SOCKS5 port. A second client shell fetches a page served only on the server's loopback, and the panel shows the path went direct. Quitting the panel disconnects without saving keys or configuration.",
      label:
        "Terminal recording: a flextunnel quick-mode session between a server and a client",
      caption:
        "Real output from both hosts, nothing edited; pauses longer than two seconds are shortened on playback.",
    },
  ],
  quickStart: [
    {
      title: "Generate keys",
      body: "The server gets an identity key, which is what clients dial, and an authentication key, whose fingerprint clients pin. Each client gets its own auth key. On the command line flexaccess-keys makes the auth keys, so install it on both ends.",
      code: `# on the server
flextunnel generate-iroh-key -o server.key
flexaccess-keys generate-server-key -o server-auth.key
flexaccess-keys show-server-key --private-key-file server-auth.key
#   → SHA384:…

# on each client
flexaccess-keys generate-client-key -o client.key
flexaccess-keys show-client-key --private-key-file client.key
#   → mldsa87-id:…`,
    },
    {
      title: "Write the server config",
      body: "Paste each client's public key ID, its mldsa87-id: line, into ./authorized_clients, with a name after it if you like. Add the domains and IP ranges this server should accept. Authorized clients can also reach its own loopback unless allow_implicit_loopback = false.",
      code: `secret_file = "./server.key"
auth_key_file = "./server-auth.key"
authorized_clients_file = "./authorized_clients"

# Optional targets behind this server
routed_domains = ["*.corp.example"]
routed_cidrs = ["10.0.0.0/8"]`,
      codeTitle: "server.toml",
    },
    {
      title: "Start the server",
      body: "It prints its endpoint ID and key fingerprint on startup. No port to open, no root needed.",
      code: "flextunnel server start -c server.toml",
    },
    {
      title: "Write the client config",
      body: "Name the destination and replace SERVER_ENDPOINT_ID and SERVER_KEY_FINGERPRINT with the values printed by the server. The example sends the same domains and IP ranges that the server allows to this destination.",
      code: `socks_port = 1080
auth_key_file = "./client.key"

[[destinations]]
name = "office"
server_node_id = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains = ["*.corp.example"]
routed_cidrs = ["10.0.0.0/8"]`,
      codeTitle: "client.toml",
    },
    {
      title: "Start the client",
      body: "The client opens the local SOCKS5 listener and dials a destination on its first request.",
      code: "flextunnel client start -c client.toml",
    },
    {
      title: "Use the tunnel",
      body: "If a web service is listening on the server's loopback port 8000, fetch it from a second terminal on the client. Use socks5h so the proxy receives the hostname.",
      code: "curl -x socks5h://127.0.0.1:1080 http://office.localhost.flextunnel.internal:8000/",
      aside:
        "For a one-off session, run --quick on both ends, client first, and enter what each side prints at the other side's prompts.",
    },
  ],
  install: {
    linux: {
      label: "Linux · CLI",
      os: ["linux"],
      command:
        "curl -sSL https://flexaccessdev.github.io/flextunnel/install.sh | bash",
    },
    apps: [
      {
        label: "macOS · desktop app",
        os: ["apple"],
        file: "flextunnel-desktop-macos-arm64.dmg",
        href: `${GITHUB_ORG_URL}/flextunnel/releases/latest`,
        note: "Signed and notarized, Apple Silicon. Drag flextunnel.app to Applications and launch it.",
      },
      {
        label: "Windows · desktop app",
        os: ["windows"],
        file: "flextunnel-desktop-windows-amd64.msi",
        href: `${GITHUB_ORG_URL}/flextunnel/releases/latest`,
        note: "Unsigned, x64. If SmartScreen warns, choose More info → Run anyway.",
      },
    ],
    otherCli: [
      {
        label: "macOS",
        os: ["apple"],
        command:
          "curl -sSL https://flexaccessdev.github.io/flextunnel/install.sh | bash",
      },
      {
        label: "Windows (elevated PowerShell)",
        os: ["windows"],
        command:
          "irm https://flexaccessdev.github.io/flextunnel/install.ps1 | iex",
        note: "Elevation is only for the installer, which writes to Program Files. Running flextunnel needs none.",
      },
    ],
    note: "No root needed to run the CLI: on Linux/macOS the installer places the binary in ~/.local/bin. Prebuilt CLI binaries cover Linux amd64/arm64 with glibc 2.28 or newer (RHEL 8, Debian 10, Ubuntu 20.04, and later), Apple Silicon macOS, and Windows amd64; a container image is published at ghcr.io/flexaccessdev/flextunnel. The desktop, iOS and Android apps make their own keys; flexaccess-keys is for the command line only.",
  },
  clients: [
    {
      platform: "CLI · client, and server on Linux",
      os: ["linux", "apple", "windows"],
      name: "flextunnel",
      description:
        "The core — command-line client and read-only control panel for Linux / macOS / Windows, and the server on Linux. On macOS and Windows, the desktop app runs the server.",
      distribution: "one-line installer, container image, or cargo build",
      repo: `${GITHUB_ORG_URL}/flextunnel`,
      guide: "cli",
    },
    {
      platform: "macOS / Windows app · client and server",
      os: ["apple", "windows"],
      name: "flextunnel-desktop",
      description:
        "The menu-bar or system-tray app can run a client and a server at the same time. One client manages multiple destinations and shares its optional SOCKS5 and HTTP listeners across them. The app supports local port forwards, in-app keys, live logs, a connection-path view, and import and export for destinations and forwards. It encrypts stored secrets with a key kept in the macOS Keychain or Windows Credential Manager.",
      distribution: "signed .dmg (Apple Silicon) / unsigned .msi (Windows x64)",
      repo: `${GITHUB_ORG_URL}/flextunnel/tree/main/crates/flextunnel-desktop`,
      guide: "desktop",
    },
    {
      platform: "iOS app",
      os: ["apple"],
      name: "flextunnel-ios",
      description:
        "Browse private sites through the in-app browser or forward localhost ports for apps like SSH and RDP. One session can reach multiple saved destinations using their configured routes. The app keeps keys in the Keychain. Port forwarding offers an opt-in, time-limited background keep-alive. The app runs without a VPN profile.",
      distribution:
        "alpha prerelease · unsigned .ipa to sign with your Apple Developer team",
      repo: `${GITHUB_ORG_URL}/flextunnel-ios`,
      guide: "ios",
    },
    {
      platform: "Android app",
      os: ["android"],
      name: "flextunnel-android",
      description:
        "Runs a SOCKS5 proxy on a fixed loopback port and local port forwards in one session, so any app on the phone — SSH and RDP clients, or Firefox through FoxyProxy — can reach private services. A foreground service keeps the session serving in the background. One session can reach multiple saved destinations using their configured routes. Stored secrets are sealed under an Android Keystore key. The app runs without a VPN. Android 14+, arm64 and x86_64.",
      distribution: "alpha prerelease · unsigned .apk",
      repo: `${GITHUB_ORG_URL}/flextunnel-android`,
      guide: "android",
    },
  ],
  notes: [
    {
      title: "Trusted clients, trusted host",
      body: "Authorize keys only for trusted clients. Authorized clients can reach targets allowed by the server's routing policy and, unless allow_implicit_loopback is turned off, its loopback. Use host-level controls to limit the server's network reach. Any local user or process that can reach a proxy listener on 127.0.0.1 can use it without authenticating.",
    },
    {
      title: "Need UDP forwarding?",
      body: "flextunnel carries TCP only. If you need to forward UDP — WireGuard or OpenVPN over P2P, game servers, VoIP, or UDP services in Kubernetes that kubectl port-forward can't reach — use tunnel-rs: peer-to-peer TCP and UDP port forwarding for Linux, macOS, and Windows over the same encrypted QUIC transport, with the same no-open-port NAT traversal, the same flexaccess-keys authentication, and no root on either end.",
      link: {
        label: "tunnel-rs on GitHub",
        href: `${GITHUB_ORG_URL}/tunnel-rs`,
      },
    },
    {
      title: "Check configs when upgrading",
      body: "Compare your server and client configs with the current examples before upgrading: unknown or removed settings are rejected at startup.",
    },
  ],
  withOther: {
    title: "With ezvpn",
    lede: "flextunnel reaches chosen TCP services, app by app. ezvpn adds the whole network underneath, over the same transport, with the same keys.",
    points: [
      "For any protocol, or apps that can't use a proxy or a forwarded port, ezvpn routes IP packets through the system routing table, so apps connect transparently.",
      "To reach every device on a site LAN at the address it already has, one ezvpn server at the site covers the subnet; nothing else there installs anything.",
      "For a native VPN app on a Mac, iPhone, Android phone, or Windows PC, ezvpn has one, with split DNS on iOS and Android.",
    ],
  },
};

/** How the two layers combine; shown on the home page. `href` is the guide a card's title links to. */
export const together: { title: string; body: string; href?: string }[] = [
  {
    title: "Side by side on one computer",
    body: "flextunnel isn't a VPN, so it runs next to ezvpn: ezvpn routes a site's subnets through the routing table, and flextunnel serves the apps you point at its proxies and port forwards.",
  },
  {
    title: "On a phone next to a VPN",
    body: "A phone usually runs one VPN at a time. flextunnel's apps are plain apps, so they keep working while ezvpn, or a work VPN, holds that slot.",
    href: "/flextunnel/with-a-vpn",
  },
  {
    title: "One key format, the same relays",
    body: "Both authenticate with flexaccess-keys keys and a pinned server fingerprint, and both run over iroh relays, so one flexaccess-keys install makes the client keys for both, and a relay you host can serve either tool.",
  },
];

export const products: Product[] = [ezvpn, flextunnel];

/** Platforms covered by at least one tool, in display order. */
export const allPlatforms: string[] = Array.from(
  new Set(products.flatMap((product) => product.platforms)),
);

export interface SharedRepo {
  name: string;
  kind: string;
  summary: string;
  repo: string;
}

export const sharedKeys = {
  name: "flexaccess-keys",
  repo: `${GITHUB_ORG_URL}/flexaccess-keys`,
  tagline: "One key format for every FlexAccess tool.",
  body: "Both tools use the same app-independent key format, with ML-DSA-87, the post-quantum signature in NSA's CNSA 2.0 suite. A client keeps its private key file and the server lists one mldsa87-id: public key ID per client, the SHA-384 of that client's public key with a checksum that catches a mistyped one, in an authorized-clients file kept like SSH's authorized_keys; the server has a key of its own, and clients pin its SHA384: fingerprint. flexaccess-keys is the small CLI that generates and inspects those keys, with one pair of commands for a client's key and one for a server's — install it once and use it for ezvpn and flextunnel alike, or run its standalone Node.js or Python script, which takes the same commands and prints the same output. The GUI apps generate client keys in-app, so a phone or a Mac needs no CLI at all.",
  install: [
    {
      label: "Linux / macOS",
      os: ["linux", "apple"],
      command:
        "curl -sSL https://flexaccessdev.github.io/flexaccess-keys/install.sh | bash",
    },
    {
      label: "Windows (PowerShell)",
      os: ["windows"],
      command:
        "irm https://flexaccessdev.github.io/flexaccess-keys/install.ps1 | iex",
    },
  ] satisfies InstallCommand[],
  example: `# on the server: its own key, and the fingerprint clients pin
flexaccess-keys generate-server-key -o server-auth.key
flexaccess-keys show-server-key --private-key-file server-auth.key
#   → SHA384:…

# on each client: generate a key, then print its public key ID
flexaccess-keys generate-client-key -o client.key
flexaccess-keys show-client-key --private-key-file client.key
#   → mldsa87-id:…

# on the server: authorized_clients, one client per line, each with an optional name
mldsa87-id:<hash and checksum> alice laptop
mldsa87-id:<hash and checksum> build server`,
};

export const sharedRepos: SharedRepo[] = [
  {
    name: "flexaccess-iroh",
    kind: "transport crate",
    summary:
      "The shared crate implements relay configuration, reachability probes, endpoint creation, in-place server relay failover, the post-quantum TLS setup, and the mutual, session-bound authentication. Each tool picks up changes when it updates its dependency.",
    repo: `${GITHUB_ORG_URL}/flexaccess-iroh`,
  },
  {
    name: "flexaccess-keys",
    kind: "key format",
    summary:
      "The shared ML-DSA-87 key format, its mldsa87-id: public key IDs and SHA384: server fingerprints — generate-client-key / generate-server-key and the matching show commands on the CLI — used by both tools, with the same library embedded in their GUI apps.",
    repo: `${GITHUB_ORG_URL}/flexaccess-keys`,
  },
  {
    name: "flexaccess-iroh/docs",
    kind: "design notes",
    summary:
      "Design notes for the transport layer, kept next to the crate that implements it: the cryptography inventory, relays and address lookup, relay failover, and NAT traversal by NAT type. The guides for using relays are on this site.",
    repo: `${GITHUB_ORG_URL}/flexaccess-iroh/tree/main/docs`,
  },
];

/** A row of the home page's "What each layer covers": one cell per tool, or one cell that applies to both. */
export type CompareRow =
  | { label: string; ezvpn: string; flextunnel: string }
  | { label: string; both: string };

export const comparison: CompareRow[] = [
  {
    label: "Both",
    both: "Reach web UIs, SSH, RDP, and databases behind NAT or CGNAT — from a laptop or a phone, with no inbound port on the server",
  },
  {
    label: "Together",
    both: "flextunnel isn't a VPN, so it can run next to ezvpn on the same computer",
  },
  {
    label: "Access",
    ezvpn: "Real IP routing — whole subnets, any protocol",
    flextunnel: "TCP access to specific services — web UIs, SSH, databases",
  },
  {
    label: "Privileges",
    ezvpn:
      "CLI requires root or Administrator privileges; the Windows app needs them only to install",
    flextunnel: "Runs with ordinary user privileges",
  },
  {
    label: "How apps connect",
    ezvpn: "Transparently, through the system routing table",
    flextunnel: "Through a local SOCKS5 / HTTP proxy or a forwarded port",
  },
  {
    label: "Authentication",
    ezvpn: "Pinned server key, per-client key (flexaccess-keys, ML-DSA-87)",
    flextunnel:
      "Pinned server key, per-client key (flexaccess-keys, ML-DSA-87) with an optional end date, or keys made for the session in --quick mode",
  },
  {
    label: "Desktop apps",
    ezvpn:
      "macOS app as a signed .dmg, Windows app as an unsigned .msi — plus the CLI",
    flextunnel:
      "macOS tray app as a signed .dmg, Windows tray app as an unsigned .msi — plus the CLI",
  },
  {
    label: "Phones",
    ezvpn:
      "iOS and Android apps with the same tunnel features as the desktop clients, plus split DNS. Build the iOS app from source under your own team. The Android app is an alpha with always-on VPN, as an unsigned .apk.",
    flextunnel:
      "iOS alpha with browser and port forwards, no VPN profile. Sign the unsigned .ipa with your Apple Developer team. Android alpha with a SOCKS5 proxy and port forwards as an unsigned .apk.",
  },
  {
    label: "Next to another VPN",
    ezvpn: "It is a VPN — on iOS and Android, only one can be active at a time",
    flextunnel: "It isn't a VPN, so there's nothing to switch off",
  },
  {
    label: "Not for",
    ezvpn: "Client-to-client meshes, site-to-site links, anonymity",
    flextunnel: "UDP, or apps that can't use a proxy or a forwarded port",
  },
];
