import { CodeBlock } from "../../components/code-block";
import { TerminalDemo } from "../../components/terminal-demo";
import { ezvpn } from "../../data";
import type { GuideText } from "../types";
import { Callout, Steps, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/ezvpn";
const IROH_DOCS = "https://github.com/flexaccessdev/flexaccess-iroh/blob/main/docs";

const demo = {
  ...ezvpn.demos[0],
  caption:
    "Real output from both hosts, nothing edited; pauses longer than two seconds are shortened on playback. The server's config is the four-setting one above.",
};

const text: GuideText = {
  intro: (
    <>
      One ezvpn server runs on one device at a site — a home LAN, an AWS VPC — and clients dial it by its
      endpoint ID, so it needs no public IP and no open inbound port. This guide installs the CLI, gives the
      server its identity, authorizes client keys, and starts it. With no routes, a client then reaches the
      server host itself at its VPN address; to reach the other devices at the site, continue with{" "}
      <a href="/ezvpn/site-gateway">Reach the whole site LAN</a>.
    </>
  ),
  sections: [
    {
      id: "install",
      title: "Install ezvpn",
      body: (
        <>
          <p>
            The same <code>ezvpn</code> binary is the server and the CLI client; it only has to be in your{" "}
            <code>PATH</code>. It creates a TUN device and edits routes, so it runs as root on Linux and macOS
            and as Administrator on Windows.
          </p>
          <h3>Linux and macOS</h3>
          <CodeBlock code="curl -sSL https://flexaccessdev.github.io/ezvpn/install.sh | sudo bash" wrap />
          <p>
            The installer downloads the latest stable release, verifies its checksum, and puts the binary in{" "}
            <code>/usr/local/bin</code>. Prebuilt binaries cover Linux <code>amd64</code> and <code>arm64</code>{" "}
            and Apple Silicon macOS; on other Macs, <a href="#from-source">build from source</a>.
          </p>
          <h3>Windows</h3>
          <p>Run this from an elevated (Administrator) PowerShell:</p>
          <CodeBlock code="irm https://flexaccessdev.github.io/ezvpn/install.ps1 | iex" wrap />
          <p>
            It installs the binary system-wide in <code>%ProgramData%\ezvpn</code> — the same directory that
            holds config and runtime files — lets only SYSTEM and Administrators write to that directory, and
            adds it to the machine <code>PATH</code>.
          </p>
          <p>
            Windows also needs <code>wintun.dll</code> from the WireGuard project's{" "}
            <a href="https://www.wintun.net/">WinTun</a>:
          </p>
          <Steps>
            <li>Download and extract the WinTun zip.</li>
            <li>
              Copy <code>wintun/bin/amd64/wintun.dll</code> next to <code>ezvpn.exe</code> (by default{" "}
              <code>%ProgramData%\ezvpn\</code>) or into a directory on the system <code>PATH</code>.
            </li>
            <li>
              Run <code>ezvpn.exe</code> as Administrator.
            </li>
          </Steps>
          <p>
            <code>Failed to create TUN device: LoadLibraryExW failed</code> means the DLL is missing or not in a
            directory Windows searches.
          </p>
          <h3>A specific release, or a prerelease</h3>
          <p>
            Pass a release tag to install that release, or ask for the newest prerelease:
          </p>
          <CodeBlock
            title="Linux and macOS"
            code={`curl -sSL https://flexaccessdev.github.io/ezvpn/install.sh | sudo bash -s <RELEASE_TAG>
curl -sSL https://flexaccessdev.github.io/ezvpn/install.sh | sudo bash -s -- --prerelease`}
          />
          <CodeBlock
            title="Windows PowerShell"
            code={`& ([scriptblock]::Create((irm https://flexaccessdev.github.io/ezvpn/install.ps1))) <RELEASE_TAG>
& ([scriptblock]::Create((irm https://flexaccessdev.github.io/ezvpn/install.ps1))) -PreRelease`}
          />
          <h3 id="from-source">From source</h3>
          <p>With a Rust toolchain, from a clone of the repository:</p>
          <CodeBlock
            code={`git clone ${REPO}
cd ezvpn
cargo install --path .      # or: cargo build --release`}
          />
        </>
      ),
    },
    {
      id: "server-key",
      title: "Give the server its identity",
      body: (
        <>
          <p>
            The server's identity is a secret key file. Its public half is the server's <strong>endpoint ID</strong>,
            the stable address clients dial instead of an IP and port:
          </p>
          <CodeBlock code="ezvpn generate-server-key --output ./vpn-server.key" />
          <p>
            The file is created readable by its owner only. The command will not replace an existing file unless
            you add <code>--force</code>, and <code>--json</code> prints the result for scripts.
          </p>
          <p>Print the endpoint ID of a key at any time:</p>
          <CodeBlock code="ezvpn show-server-id --secret-file ./vpn-server.key" />
          <p>
            The endpoint ID stays the same for as long as the server uses the same key, across restarts, address
            changes, and moves to another network. Keep the key safe: a new key means a new endpoint ID, and
            every client has to be given it.
          </p>
        </>
      ),
    },
    {
      id: "authorize-clients",
      title: "Authorize client keys",
      body: (
        <>
          <p>
            Each client authenticates with an Ed25519 keypair of its own. The client generates it, keeps the
            secret half, and hands the server operator only the public entry. Secret keys never leave the client.
          </p>
          <p>
            On the command line, keys are made with{" "}
            <a href="/#keys">
              <code>flexaccess-keys</code>
            </a>
            , the key tool shared by the FlexAccess projects. Install it once on each client:
          </p>
          <CodeBlock
            title="Linux and macOS"
            code="curl -sSL https://flexaccessdev.github.io/flexaccess-keys/install.sh | bash"
            wrap
          />
          <CodeBlock
            title="Windows PowerShell"
            code="irm https://flexaccessdev.github.io/flexaccess-keys/install.ps1 | iex"
            wrap
          />
          <p>Then, on the client:</p>
          <CodeBlock
            code={`flexaccess-keys generate-auth-key "alice laptop" -o client.key
flexaccess-keys show-auth-key --private-key-file client.key
#   → ed25519-pub:… alice laptop`}
          />
          <p>
            The first command writes the secret key file; the second prints the public entry, with the comment
            you gave it, to send to the server operator. The{" "}
            <a href="/ezvpn/apple">macOS and iOS</a>, <a href="/ezvpn/windows">Windows</a>, and{" "}
            <a href="/ezvpn/android">Android</a> apps generate keys themselves and show the same kind of entry.
          </p>
          <p>
            On the server, collect the entries in an <code>authorized_keys</code> file, ssh style: one{" "}
            <code>ed25519-pub:…</code> per line with an optional trailing comment. Lines starting with{" "}
            <code>#</code> and blank lines are ignored.
          </p>
          <CodeBlock
            title="authorized_keys"
            code={`# who may connect
ed25519-pub:AAAA...  alice laptop
ed25519-pub:BBBB...  build server`}
          />
          <p>
            The server reads this file when it starts and refuses to start without at least one key in it.{" "}
            <strong>Restart the server after adding or removing a key</strong> for the change to take effect.
          </p>
          <p>
            Beyond the key, the connection negotiates a fixed protocol identifier in the QUIC handshake, so a
            peer that does not speak ezvpn's protocol is turned away before anything else happens.
          </p>
        </>
      ),
    },
    {
      id: "config",
      title: "Write the server config",
      body: (
        <>
          <p>
            The server takes all its settings from a TOML file. The smallest one sets an IPv4 address pool, the
            authorized keys, and the identity key:
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`role = "vpnserver"

[network]
network = "10.0.0.0/24"

[auth]
authorized_keys_file = "./authorized_keys"

[iroh]
secret_file = "./vpn-server.key"`}
          />
          <p>
            <code>role</code>, <code>authorized_keys_file</code>, <code>secret_file</code>, and at least one of{" "}
            <code>network</code> and <code>network6</code> are required. A key the server does not know — a typo,
            or a setting that no longer exists — is an error at startup, not silently ignored. The annotated{" "}
            <a href={`${REPO}/blob/main/vpn_server.toml.example`}>
              <code>vpn_server.toml.example</code>
            </a>{" "}
            in the repository has every setting.
          </p>
          <Table
            head={["Setting", "What it does"]}
            rows={[
              [<code>role</code>, <>Always <code>"vpnserver"</code>. Guards against starting a server with a client config.</>],
              [
                <code>[network] network</code>,
                <>
                  The IPv4 VPN prefix. The server assigns client addresses from it, for example{" "}
                  <code>10.0.0.0/24</code>.
                </>,
              ],
              [
                <code>[network] server_ip</code>,
                <>
                  The server's own IPv4 address in the VPN, the clients' gateway. Optional; defaults to the
                  first address of <code>network</code> (<code>10.0.0.1</code>). Must lie inside{" "}
                  <code>network</code>.
                </>,
              ],
              [
                <code>[network] network6</code>,
                <>
                  The IPv6 VPN prefix, for dual stack (with <code>network</code>) or IPv6 only (without it). Each
                  client gets one <code>/128</code> from it, for example from <code>fd00::/64</code>.
                </>,
              ],
              [
                <code>[network] ip6_strategy</code>,
                <>
                  How IPv6 addresses are handed out: <code>"sequential"</code> (default) or{" "}
                  <code>"node-id"</code>. See below.
                </>,
              ],
              [
                <code>[network] server_ip6</code>,
                <>
                  The server's own IPv6 address in the VPN. Optional; defaults to the first address of{" "}
                  <code>network6</code> (<code>fd00::1</code>). Must lie inside <code>network6</code>; not allowed
                  with <code>"node-id"</code>.
                </>,
              ],
              [
                <code>[auth] authorized_keys_file</code>,
                <>The file of client public keys described above.</>,
              ],
              [
                <code>[iroh] secret_file</code>,
                <>The server's identity key. It is what keeps the endpoint ID the same across restarts.</>,
              ],
              [
                <>
                  <code>[iroh] relay_urls</code>, <code>relay_auth_token</code>,{" "}
                  <code>relay_quic_addr_discovery</code>
                </>,
                <>
                  Custom relays. Leave them out to use the default public relays; see{" "}
                  <a href="#relays">Relays and address lookup</a>.
                </>,
              ],
            ]}
          />
          <h3>Paths</h3>
          <p>
            A relative <code>secret_file</code> or <code>authorized_keys_file</code> is resolved against the
            directory the server is started from, not against the config file's directory; a leading{" "}
            <code>~/</code> is expanded to the home directory. Under a service manager, which usually starts
            processes in <code>/</code>, use absolute paths.
          </p>
          <h3>Choosing the address pools</h3>
          <p>
            Pick VPN prefixes that overlap neither the networks the clients need to reach nor the LANs they
            connect from. Every client always routes the server's own VPN address, and if that address also
            exists on the client's LAN it is hidden there for the length of the session. The server accepts up
            to 254 connected clients.
          </p>
          <p>
            Client addresses are dynamic: the server assigns them, so there is nothing to plan or keep apart by
            hand. A reconnecting client normally gets its previous address back; a server restart can change it.
          </p>
          <p>For IPv6 there are two assignment strategies:</p>
          <ul>
            <li>
              <code>"sequential"</code> gives the server the first address (<code>fd00::1</code>) and clients{" "}
              <code>fd00::2</code>, <code>fd00::3</code>, … in the order they connect.
            </li>
            <li>
              <code>"node-id"</code> derives each address's 64-bit host part from the peer's iroh node ID, with
              no allocation state kept, so the same node ID gets the same address across reconnects and server
              restarts. Clients currently use a fresh node ID per run, so this is stable only for clients that
              keep the same iroh identity. The server's own address is derived from its node ID too. It needs a{" "}
              <code>network6</code> of <code>/64</code> or wider and cannot be combined with{" "}
              <code>server_ip6</code>.
            </li>
          </ul>
          <p>An IPv6-only server leaves out <code>network</code>:</p>
          <CodeBlock
            title="vpn_server.toml (IPv6 only)"
            code={`[network]
network6 = "fd00::/64"
ip6_strategy = "node-id"   # or leave out for sequential`}
          />
          <Callout kind="note">
            <p>IPv6-only mode works but is still experimental.</p>
          </Callout>
          <h3>No tuning knobs</h3>
          <p>
            Like WireGuard and Tailscale, the server has no performance or security settings. The tunnel MTU is
            fixed at 1280 on both ends, the QUIC transport settings and queue sizes are fixed, a slow client's
            packets are dropped when its queue fills so it never holds up the others, and source-address spoofing
            checks are always on. Linux TUN segmentation offload is used automatically when available.
          </p>
        </>
      ),
    },
    {
      id: "start",
      title: "Start the server",
      body: (
        <>
          <CodeBlock code="sudo ezvpn server start -c vpn_server.toml" />
          <p>
            Or keep the config in the system config directory as <code>vpn_server.toml</code> and start with{" "}
            <code>--default-config</code>:
          </p>
          <Table
            head={["Platform", "System config directory"]}
            rows={[
              ["Linux", <code>/etc/ezvpn</code>],
              ["macOS", <code>/usr/local/etc/ezvpn</code>],
              ["Windows", <code>%ProgramData%\ezvpn</code>],
            ]}
          />
          <p>
            On startup the server logs how many client keys it loaded and the command clients connect with,
            including its endpoint ID:
          </p>
          <CodeBlock
            code="Clients connect with: ezvpn client start --server-node-id SERVER_ENDPOINT_ID --auth-key-file <KEY FILE>"
            wrap
            noCopy
          />
          <p>
            Give that endpoint ID to each client. From a client whose key you authorized,{" "}
            <a href="/ezvpn/cli#connect">connect</a> and ping the server at its VPN address:
          </p>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --auth-key-file ./client.key

# in a second terminal
ping 10.0.0.1`}
          />
          <p>
            The recording shows exactly this between two Linux hosts: the server key, the config, the client's
            connect, and a ping through the tunnel.
          </p>
          <TerminalDemo demo={demo} />
          <p>
            Only one ezvpn server runs on a machine. It runs in the foreground until stopped; there is no{" "}
            <code>server stop</code> command. <kbd>Ctrl</kbd>+<kbd>C</kbd> or a <code>SIGTERM</code> closes every
            client connection before exiting, so the clients notice at once and start reconnecting. To keep it
            running across reboots, see <a href="/ezvpn/service">Run it as a service</a>.
          </p>
          <Callout kind="warn" title="Windows servers">
            <p>
              The tunnel adapter comes up in Windows Firewall's Public profile, so traffic from clients to the
              server's VPN address — pings and services alike — is dropped until you allow the VPN prefix. See{" "}
              <a href="/ezvpn/service#windows-firewall">Windows Firewall</a>.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "status",
      title: "Check on the server",
      body: (
        <>
          <CodeBlock
            code={`ezvpn server status          # uptime, mode, clients, packet counters
ezvpn server status --json
ezvpn server list            # server instances on this host`}
          />
          <p>
            <code>server status</code> shows the running server's uptime, mode, the connected clients with their
            assigned addresses and iroh paths (direct or relay), and packet counters. Neither command needs root
            or Administrator; both take <code>--json</code>.
          </p>
          <p>
            By default the server logs its own lifecycle — the startup summary, clients connecting and
            disconnecting — plus warnings. <a href="/ezvpn/service#logs">Logs</a> covers <code>RUST_LOG</code> and
            where the output goes under each service manager.
          </p>
        </>
      ),
    },
    {
      id: "relays",
      title: "Relays and address lookup",
      body: (
        <>
          <p>
            A client finds the server by endpoint ID, then iroh hole-punches a direct path when it can. A relay
            carries the connection's signalling, and its traffic when no direct path works. Traffic stays
            end-to-end encrypted with QUIC and TLS 1.3, so a relay cannot read it, but relay operators can see
            connection metadata: ezvpn is not an anonymity network.
          </p>
          <h3>Default relays</h3>
          <p>
            With no relay settings, both ends use the public default relays and iroh's{" "}
            <a href="https://docs.iroh.computer/concepts/address-lookup">address lookup</a>: the server publishes
            its home relay (pkarr, through <code>dns.iroh.link</code>), and clients look it up by endpoint ID.
            This is endpoint-ID resolution, not DNS for the VPN: it has nothing to do with how clients resolve
            names (for that, see <a href="/ezvpn/cli#split-dns">Split DNS</a>).
          </p>
          <h3>Custom relays</h3>
          <p>
            Set <code>relay_urls</code> and the server uses only those relays, and address lookup is switched
            off: nothing is published to or looked up from public iroh infrastructure. The two go together and
            cannot be set separately. Clients then reach the server only through the relay URLs they attach to
            the connection, so <strong>configure every client with the same full list</strong> (
            <code>relay_urls</code> in its config, or <code>--relay-url</code>).
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`[iroh]
secret_file = "./vpn-server.key"
relay_urls = [
    "https://relay1.example.com",
    "https://relay2.example.com",
]
# relay_auth_token = "your-shared-relay-token"
# relay_quic_addr_discovery = false`}
          />
          <ul>
            <li>
              <strong>Use two or more distinct relays.</strong> If the server's home relay fails, the server moves
              onto another configured relay in place — same endpoint ID, same sockets, nothing torn down — so
              off-LAN clients, the mobile apps included, are not left with connect timeouts until someone restarts
              it. It does this when it has had no connected home relay for 60 seconds and iroh has not re-homed
              it by itself, and puts the failed relay back once it is connectable again (design:{" "}
              <a href={`${REPO}/blob/main/docs/Architecture.md#relay-failover-server-custom-relays`}>
                Relay Failover
              </a>
              ).
            </li>
            <li>
              <strong>A single relay works</strong>, in reduced-redundancy mode: the server warns at startup and
              has nothing to fail over to. While that relay is down, new off-LAN connections and connections
              that run only through it fail; direct connections carry on.
            </li>
            <li>
              <strong>Every relay is probed at startup.</strong> Startup fails only when none of them comes
              online. A relay that does not is named in a warning and taken out of the relay map, so a relay
              that answers probes but refuses connections cannot keep the server from coming up; the server
              puts it back once it is connectable, while a client leaves it out for the rest of its session.
            </li>
            <li>
              <code>relay_auth_token</code> is a shared bearer token for a private relay deployment, sent to
              every custom relay as an <code>Authorization: Bearer</code> header and checked by the same startup
              probe. It is only valid with <code>relay_urls</code>, and the server, every client, and the relays
              must use the same token. Clients set it in their config or with <code>--relay-token</code>.
            </li>
            <li>
              <code>relay_quic_addr_discovery</code> (default <code>true</code>) says whether the custom relays
              serve QUIC address discovery — all of them or none. Set it to <code>false</code>, on the server and
              the clients, for relays behind a Cloudflare Tunnel or another HTTP-only front: they cannot serve
              it, and left on, every start waits out a 3-second probe timeout. Only valid with{" "}
              <code>relay_urls</code>.
            </li>
          </ul>
          <p>
            The shared design is documented once for all the FlexAccess tools:{" "}
            <a href={`${IROH_DOCS}/relays-and-address-lookup.md`}>relays and address lookup</a>, and{" "}
            <a href={`${IROH_DOCS}/self-hosting.md`}>self-hosting a relay</a>.
          </p>
        </>
      ),
    },
    {
      id: "reconnects",
      title: "Restarts and reconnects",
      body: (
        <>
          <p>
            Clients reconnect on their own by default, so the server can be restarted, upgraded, or started
            after its clients:
          </p>
          <ul>
            <li>
              A client retries a failed attempt — the very first one included — or a lost connection with
              exponential backoff, up to one attempt a minute, until the server is back. The details and the
              switches are in <a href="/ezvpn/cli#reconnects">Reconnect behavior</a>.
            </li>
            <li>
              QUIC keep-alives run every 15 seconds and a connection is declared dead after 30 seconds of
              silence. A server that stops cleanly tells its clients straight away.
            </li>
            <li>
              A client normally gets the same VPN address back when it reconnects. After a server restart it may
              be assigned a different one; the client accepts that, rebuilds its interface and routes, and logs a
              warning.
            </li>
            <li>
              Any other change to the server's network — <code>network</code>, <code>network6</code>, or the
              gateway address — makes a connected client exit instead of reconfiguring into an inconsistent
              state. After changing those settings, restart the clients.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "site-lan",
      title: "Reaching more than the server host",
      body: (
        <>
          <p>
            Traffic to the server's own VPN address is never forwarded, so the setup so far needs nothing more.
            For clients to reach the other devices on the server's network at their own addresses, they add{" "}
            <code>--route</code> for the site's prefixes, and the server host needs IP forwarding, a firewall
            that lets forwarded traffic through, and a return path for the VPN prefix — NAT, or a route on the
            site's router. ezvpn never touches the host's firewall or NAT; you set it up once with the OS's
            own tools, and the rules can be permanent. <a href="/ezvpn/site-gateway">Reach the whole site LAN</a>{" "}
            walks through it.
          </p>
          <p>
            You need no firewall rule to keep clients apart — the server drops client-to-client packets itself —
            and none to let ezvpn in, since it has no inbound port.
          </p>
        </>
      ),
    },
    {
      id: "upgrades",
      title: "Upgrade both ends together",
      body: (
        <>
          <p>
            Keep the server and its clients — CLI and apps alike — on the same core release. ezvpn does not yet
            keep backward compatibility between protocol versions: a client and a server work together only
            when they speak the same protocol version (the number in the <code>ezvpn/&lt;n&gt;</code> protocol
            identifier). The release number itself is never compared, but a release can change the protocol, and
            a mismatched pair does not connect.
          </p>
          <p>When an upgrade changes the protocol version:</p>
          <Steps>
            <li>Upgrade the server and every client.</li>
            <li>
              Compare your configs with the current{" "}
              <a href={`${REPO}/blob/main/vpn_server.toml.example`}>server</a> and{" "}
              <a href={`${REPO}/blob/main/vpn_client.toml.example`}>client</a> examples, since unknown or removed
              settings are rejected at startup.
            </li>
            <li>
              If the upgraded pair still cannot connect, regenerate the server's identity key as a last resort.
              That changes the endpoint ID, so update every client profile with the new one.
            </li>
          </Steps>
        </>
      ),
    },
    {
      id: "reference",
      title: "Command reference",
      body: (
        <>
          <Table
            head={["Command", "What it does"]}
            rows={[
              [
                <code>ezvpn server start</code>,
                <>
                  Start the server from <code>-c, --config &lt;FILE&gt;</code>, or from{" "}
                  <code>vpn_server.toml</code> in the system config directory with <code>--default-config</code>.
                  A config is required.
                </>,
              ],
              [
                <code>ezvpn server status</code>,
                <>
                  Uptime, mode, connected clients with assigned addresses and paths, packet counters.{" "}
                  <code>--json</code> for machine-readable output.
                </>,
              ],
              [
                <code>ezvpn server list</code>,
                <>
                  Server instances on this host. <code>--json</code>.
                </>,
              ],
              [
                <code>ezvpn generate-server-key</code>,
                <>
                  <code>-o, --output &lt;PATH&gt;</code> writes a new identity key. <code>--force</code> overwrites
                  an existing file; <code>--json</code>.
                </>,
              ],
              [
                <code>ezvpn show-server-id</code>,
                <>
                  <code>-s, --secret-file &lt;PATH&gt;</code> prints the endpoint ID of a key. <code>--json</code>.
                </>,
              ],
            ]}
          />
          <h3>Environment variables</h3>
          <Table
            head={["Variable", "Effect"]}
            rows={[
              [
                <code>RUST_LOG</code>,
                <>
                  Log filter; see <a href="/ezvpn/service#logs">Logs</a>.
                </>,
              ],
              [
                <code>EZVPN_RUNTIME_DIR</code>,
                <>
                  Moves the runtime directory of lock files and control sockets (an absolute path); see{" "}
                  <a href="/ezvpn/service#runtime-directory">The runtime directory</a>.
                </>,
              ],
            ]}
          />
          <h3>Testing knobs</h3>
          <p>
            For measuring throughput, <code>server start</code> and <code>client start</code> accept two
            command-line-only flags. They apply to the whole process, reconnects included, are logged at startup
            when they differ from the defaults, and govern only the local sender, so the two ends can differ —
            which helps tell apart the two directions.
          </p>
          <Table
            head={["Flag", "Effect"]}
            rows={[
              [
                <code>--congestion-control &lt;NAME&gt;</code>,
                <>
                  QUIC congestion controller: <code>cubic</code> (default), <code>bbr3</code>, or{" "}
                  <code>new-reno</code>.
                </>,
              ],
              [
                <code>--congestion-initial-window &lt;BYTES&gt;</code>,
                <>
                  Initial congestion window, from 2660 (two initial-size packets) to 8388608 (the flow-control
                  window). Defaults to the controller's own, 12000.
                </>,
              ],
            ]}
          />
          <p>
            Cubic is the default because it outran BBRv3 on every path measured through the tunnel. Measured
            numbers are in <a href={`${REPO}/blob/main/docs/Benchmarks.md`}>Benchmarks</a>, and the internals in{" "}
            <a href={`${REPO}/blob/main/docs/Architecture.md`}>Architecture</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
