import { CodeBlock } from "../../components/code-block";
import { TerminalDemo } from "../../components/terminal-demo";
import { ezvpn } from "../../data";
import type { GuideText } from "../types";
import { ConnectionSecurity, RelayTlsNote } from "../security";
import { Callout, Steps, Table, Ui } from "../visuals";

const REPO = "https://github.com/flexaccessdev/ezvpn";
const IROH_DOCS =
  "https://github.com/flexaccessdev/flexaccess-iroh/blob/main/docs";

const demo = {
  ...ezvpn.demos[0],
  caption:
    "Real output from both hosts, nothing edited; pauses longer than two seconds are shortened on playback. The server's config is the five-setting one above.",
};

const text: GuideText = {
  intro: (
    <>
      One ezvpn server runs on one device at a site — a home LAN, an AWS VPC —
      and clients dial it by its endpoint ID, so it needs no public IP and no
      open inbound port. This guide installs the CLI, gives the server its
      identity and its authentication key, authorizes client keys, and starts
      it. With no routes, a client then reaches the server host itself at its
      VPN address; to reach the other devices at the site, continue with{" "}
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
            The same <code>ezvpn</code> binary is the server and the CLI client.
            It creates a TUN device and edits routes, so it runs as root on
            Linux and macOS and as Administrator on Windows.
          </p>
          <h3 id="install-linux-macos">Linux and macOS</h3>
          <CodeBlock
            code="curl -sSL https://flexaccessdev.github.io/ezvpn/install.sh | sudo bash"
            wrap
          />
          <p>
            The binary goes in <code>/usr/local/bin</code>. Prebuilt binaries
            cover Linux <code>amd64</code> and <code>arm64</code> with glibc
            2.28 or newer (RHEL 8, Debian 10, Ubuntu 20.04, and later) and Apple
            Silicon macOS; on an older Linux, or other Macs,{" "}
            <a href="#from-source">build from source</a>.
          </p>
          <h3 id="install-windows">Windows</h3>
          <p>Run this from an elevated (Administrator) PowerShell:</p>
          <CodeBlock
            code="irm https://flexaccessdev.github.io/ezvpn/install.ps1 | iex"
            wrap
          />
          <p>
            It installs the binary in <code>%ProgramData%\ezvpn</code> and adds
            that directory to the machine <code>PATH</code>. Windows also needs{" "}
            <code>wintun.dll</code> from{" "}
            <a href="https://www.wintun.net/">WinTun</a>:
          </p>
          <Steps>
            <li>Download and extract the WinTun zip.</li>
            <li>
              Copy <code>wintun/bin/amd64/wintun.dll</code> next to{" "}
              <code>ezvpn.exe</code> (by default{" "}
              <code>%ProgramData%\ezvpn\</code>) or into a directory on the
              system <code>PATH</code>.
            </li>
          </Steps>
          <p>
            <code>Failed to create TUN device: LoadLibraryExW failed</code>{" "}
            means Windows cannot find the DLL.
          </p>
          <h3 id="install-release">A specific release, or a prerelease</h3>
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
          <p>
            <code>--prerelease</code> (<code>-PreRelease</code>) installs the
            newest release, prereleases included. A tag must be v0.0.89 or
            later, the releases that ship their binaries compressed, which is
            what the installers download.
          </p>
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
      title: "Give the server its keys",
      body: (
        <>
          <p>The server has two secret key files, with different jobs.</p>
          <p>
            The <strong>identity key</strong> says where the server is. Its
            public half is the server's <strong>endpoint ID</strong>, the stable
            address clients dial instead of an IP and port:
          </p>
          <CodeBlock
            code={`ezvpn generate-server-key --output ./vpn-server.key
ezvpn show-server-id --secret-file ./vpn-server.key    # print the endpoint ID`}
          />
          <p>
            The <strong>authentication key</strong> proves the server is the one
            clients expect. It is an ML-DSA-87 key made with{" "}
            <a href="/keys">flexaccess-keys</a>, the same tool clients use, so
            install that on the server too. Every client pins the key's{" "}
            <strong>fingerprint</strong> (<code>SHA384:…</code>), and on every
            connection the server has to prove the key before a client sends it
            its own key or any traffic:
          </p>
          <CodeBlock
            code={`flexaccess-keys generate-server-key -o ./vpn-server-auth.key
flexaccess-keys show-server-key --private-key-file ./vpn-server-auth.key
#   → SHA384:…`}
          />
          <p>
            The two commands share a name and make different keys:{" "}
            <code>ezvpn generate-server-key</code> the identity key,{" "}
            <code>flexaccess-keys generate-server-key</code> the authentication
            key.
          </p>
          <p>
            Keep both keys safe. A new identity key means a new endpoint ID, and
            a new authentication key a new fingerprint; either way every client
            has to be given the new value.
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
            Each client makes its own key, keeps the key file, and sends you
            only the key's <strong>public key ID</strong>: a line like{" "}
            <code>mldsa87-id:…</code>, which is the SHA-384 of its public key
            with a checksum, and not a secret. The CLI prints it with{" "}
            <code>flexaccess-keys show-client-key</code> (see{" "}
            <a href="/ezvpn/cli#before-you-start">Install and make a key</a>);
            the <a href="/ezvpn/apple">macOS and iOS</a>,{" "}
            <a href="/ezvpn/windows">Windows</a>, and{" "}
            <a href="/ezvpn/android">Android</a> apps generate keys themselves
            and show each key's public key ID.
          </p>
          <p>
            On the server, collect the public key IDs in an{" "}
            <code>authorized_clients</code> file, one per line. Anything after a
            public key ID is a comment, which is where you name the client.
            Lines starting with <code>#</code> and blank lines are ignored.
          </p>
          <CodeBlock
            title="authorized_clients"
            code={`# who may connect
mldsa87-id:AAAA...  alice laptop
mldsa87-id:BBBB...  build server`}
          />
          <p>
            Only <code>mldsa87-id:</code> lines belong here. The server refuses
            to start on a file that holds a server fingerprint (
            <code>SHA384:…</code>), a whole public key (
            <code>mldsa87-pub:…</code>) or a secret key, and on a public key ID
            that was mistyped: the checksum catches it, and the error names the
            line. It reads the file at startup, and the file must exist. With no
            client in it the server still starts, so you can set it up before
            its first client has a key: it logs a warning and refuses every
            client.{" "}
            <strong>
              Restart the server after adding or removing a client.
            </strong>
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
            The smallest config sets an IPv4 address pool, the authentication
            key, the authorized clients, and the identity key:
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`role = "vpnserver"

[network]
network = "10.0.0.0/24"

[auth]
auth_key_file = "./vpn-server-auth.key"
authorized_clients_file = "./authorized_clients"

[iroh]
secret_file = "./vpn-server.key"`}
          />
          <p>
            Unknown settings are an error at startup. The annotated{" "}
            <a href={`${REPO}/blob/main/vpn_server.toml.example`}>
              <code>vpn_server.toml.example</code>
            </a>{" "}
            has every setting.
          </p>
          <Table
            head={["Setting", "What it does"]}
            rows={[
              [
                <code>role</code>,
                <>
                  Always <code>"vpnserver"</code>.
                </>,
              ],
              [
                <code>[network] network</code>,
                <>
                  The IPv4 VPN prefix clients get addresses from. The server
                  takes the first address (<code>10.0.0.1</code>) unless you set{" "}
                  <code>server_ip</code>.
                </>,
              ],
              [
                <code>[network] network6</code>,
                <>
                  The IPv6 VPN prefix, for dual stack or IPv6 only, for example{" "}
                  <code>fd00::/64</code>. At least one of <code>network</code>{" "}
                  and <code>network6</code> is required.
                </>,
              ],
              [
                <code>[network] ip6_strategy</code>,
                <>
                  <code>"sequential"</code> (default) hands out{" "}
                  <code>fd00::2</code>, <code>fd00::3</code>, …;{" "}
                  <code>"node-id"</code> derives each address from the peer's
                  node ID (needs a <code>/64</code> or wider, and no{" "}
                  <code>server_ip6</code>).
                </>,
              ],
              [
                <code>[auth] auth_key_file</code>,
                <>
                  The server's authentication key, whose fingerprint clients
                  pin. Required.
                </>,
              ],
              [
                <code>[auth] authorized_clients_file</code>,
                <>The authorized-clients file described above.</>,
              ],
              [
                <code>[iroh] secret_file</code>,
                <>The server's identity key.</>,
              ],
              [
                <>
                  <code>[iroh] relay_urls</code>, <code>relay_auth_token</code>,{" "}
                  <code>relay_quic_addr_discovery</code>
                </>,
                <>
                  Custom relays; see{" "}
                  <a href="#relays">Relays and address lookup</a>.
                </>,
              ],
            ]}
          />
          <p>
            Relative paths are resolved against the directory the server is
            started from, not the config file's, so under a service manager use
            absolute paths.
          </p>
          <p>
            Pick VPN prefixes that overlap neither the networks clients need to
            reach nor the LANs they connect from. The server caps concurrent
            clients at 254, and a smaller address pool can limit that further.
            The example IPv4 <code>/24</code> has room for 253 clients after
            reserving the server, network, and broadcast addresses.
          </p>
          <p>
            An IPv6-only server leaves out <code>network</code>:
          </p>
          <CodeBlock
            title="vpn_server.toml (IPv6 only)"
            code={`[network]
network6 = "fd00::/64"
ip6_strategy = "node-id"   # or leave out for sequential`}
          />
          <Callout kind="note">
            <p>IPv6-only mode works but is still experimental.</p>
          </Callout>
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
            Or keep the config in the system config directory as{" "}
            <code>vpn_server.toml</code> and start with{" "}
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
            On startup the server logs its key fingerprint and the command
            clients connect with, including its endpoint ID:
          </p>
          <CodeBlock
            code={`Server key fingerprint: SHA384:…
Clients connect with: ezvpn client start --server-node-id SERVER_ENDPOINT_ID --server-fingerprint SHA384:… --auth-key-file <KEY FILE>`}
            wrap
            noCopy
          />
          <p>
            Give the endpoint ID and the fingerprint to each client, over a
            channel you trust: a client checks the server against the
            fingerprint it was given, never against one the connection offers.
            From a client whose key you authorized,{" "}
            <a href="/ezvpn/cli#connect">connect</a> and ping the server at its
            VPN address:
          </p>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --server-fingerprint SERVER_KEY_FINGERPRINT \\
  --auth-key-file ./client.key

# in a second terminal
ping 10.0.0.1`}
          />
          <p>The recording shows exactly this between two Linux hosts.</p>
          <TerminalDemo demo={demo} />
          <p>
            The server runs in the foreground until <kbd>Ctrl</kbd>+<kbd>C</kbd>{" "}
            or <code>SIGTERM</code>; only one runs per machine. To keep it
            running across reboots, see{" "}
            <a href="/ezvpn/service">Run it as a service</a>. On a Windows
            server, also allow the VPN prefix through{" "}
            <a href="/ezvpn/service#windows-firewall">Windows Firewall</a>.
          </p>
        </>
      ),
    },
    {
      id: "status",
      title: "Check on the server",
      body: (
        <>
          <CodeBlock
            code={`ezvpn server status          # uptime, clients and their paths, packet counters
ezvpn server status --json
ezvpn server list            # server instances on this host`}
          />
          <p>
            Neither needs root or Administrator. For log levels and where output
            goes, see <a href="/ezvpn/service#logs">Logs</a>.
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
            A client finds the server by endpoint ID, then iroh hole-punches a
            direct path when it can, and falls back to a relay when it cannot.
            Traffic stays end-to-end encrypted, so a relay cannot read it.
          </p>
          <p>
            ezvpn is built for the direct path. A relay is the last resort, for
            the few networks that leave no direct path, such as some
            carrier-grade NATs or networks that block UDP, and a tunnel that
            stays on one works as best effort. The public default relays limit
            the rate of what they carry. A relay of your own need not, but even
            through one a packet the relay connection cannot take at once is
            dropped rather than queued, so that a slow relay never holds up a
            direct path. The tunnel does not send it again: TCP inside the
            tunnel retransmits, and a UDP application gets it back only if it
            retries itself. <code>ezvpn client status</code> shows the path in
            use.
          </p>
          <p>
            With no relay settings, both ends use the public default relays and
            iroh's{" "}
            <a href="https://docs.iroh.computer/concepts/address-lookup">
              address lookup
            </a>
            .
          </p>
          <h3 id="custom-relays">Custom relays</h3>
          <p>
            One custom relay is enough. Set <code>relay_urls</code> and the
            server uses only those relays, with public address lookup off.{" "}
            <strong>Configure every client with the same full list</strong> (
            <code>relay_urls</code> in its config, or <code>--relay-url</code>);
            a relay on the server's own machine is the one case where they reach
            it at another URL (see <a href="#relay-on-this-machine">below</a>).
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`[iroh]
secret_file = "./vpn-server.key"
relay_urls = ["https://relay.example.com"]
# relay_auth_token = "your-shared-relay-token"
# relay_quic_addr_discovery = false`}
          />
          <ul>
            <li>
              Failover requires at least two distinct relays. With a single
              relay, the server logs a startup warning about reduced redundancy.
            </li>
            <li>
              <code>relay_auth_token</code> is a shared bearer token for a
              private relay deployment; the server, clients, and relays must all
              use the same one. It never crosses a network unencrypted: with a
              token set, every relay URL must be <code>https://</code> or{" "}
              <code>wss://</code>, or <code>http://</code> or <code>ws://</code>{" "}
              on this machine (a loopback address or <code>localhost</code>), or
              the server refuses to start.
            </li>
            <li>
              Set <code>relay_quic_addr_discovery = false</code>, on the server
              and the clients, for relays behind a Cloudflare Tunnel or another
              HTTP-only front.
            </li>
            <li>
              <RelayTlsNote />
            </li>
          </ul>
          <h3 id="relay-on-this-machine">A relay on the server's machine</h3>
          <p>
            Some networks leave a relay as the only path: a carrier-grade NAT
            that defeats hole punching, say, with no machine on a public address
            to host a relay. There the relay can run on the server's own
            machine, published through a{" "}
            <a
              href={`${IROH_DOCS}/self-hosting.md#simple-production-setup-relay-behind-cloudflare-tunnel-single-tcp-port`}
            >
              Cloudflare Tunnel
            </a>
            . Neither the relay nor the server needs an inbound port:{" "}
            <code>cloudflared</code> dials out to Cloudflare, and the server
            dials the relay at <code>localhost</code>, so its leg never leaves
            the machine. Clients dial the tunnel's <code>https://</code>{" "}
            address, and both sides send the same token.
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`[iroh]
secret_file               = "./vpn-server.key"
relay_urls                = ["http://localhost:3340"]
relay_auth_token          = "shared-relay-secret"
relay_quic_addr_discovery = false`}
          />
          <CodeBlock
            title="vpn_client.toml"
            code={`[iroh]
relay_urls                = ["https://relay.example.com"]
relay_auth_token          = "shared-relay-secret"
relay_quic_addr_discovery = false`}
          />
          <ul>
            <li>
              The two URLs name one relay, so the clients still find the server
              through it. The port is the relay's <code>http_bind_addr</code>,
              which the tunnel forwards to.
            </li>
            <li>
              Require the token on the relay (
              <a href={`${IROH_DOCS}/self-hosting.md#relay-access-token`}>
                relay access token
              </a>
              ): through the tunnel it is reachable from anywhere. If the relay
              sets <code>relay_urls</code>, list both URLs there.
            </li>
            <li>
              Relayed traffic then runs through Cloudflare, still end-to-end
              encrypted between client and server. A direct path still takes
              over whenever the NATs allow one.
            </li>
            <li>
              In the <a href="/ezvpn/apple">Apple</a>,{" "}
              <a href="/ezvpn/windows">Windows</a> and{" "}
              <a href="/ezvpn/android">Android</a> apps, a profile takes the
              tunnel's URL, the same <Ui>Relay token</Ui>, and{" "}
              <Ui>QUIC address discovery</Ui> off.
            </li>
          </ul>
          <p>
            More in the shared docs:{" "}
            <a href={`${IROH_DOCS}/relays-and-address-lookup.md`}>
              relays and address lookup
            </a>
            , <a href={`${IROH_DOCS}/self-hosting.md`}>self-hosting a relay</a>,
            and{" "}
            <a href={`${IROH_DOCS}/iroh-relay-connection-trace.md`}>
              tracing a relay connection by hand
            </a>{" "}
            when a self-hosted relay won't connect.
          </p>
        </>
      ),
    },
    {
      id: "security",
      title: "What protects the connection",
      body: (
        <ConnectionSecurity
          authorizedClients={<code>authorized_clients</code>}
        />
      ),
    },
    {
      id: "reconnects",
      title: "Restarts and reconnects",
      body: (
        <>
          <p>
            Clients reconnect on their own, so the server can be restarted,
            upgraded, or started after its clients (see{" "}
            <a href="/ezvpn/cli#reconnects">Reconnect behavior</a>). After
            changing <code>network</code> or <code>network6</code>, restart the
            clients too.
          </p>
        </>
      ),
    },
    {
      id: "site-lan",
      title: "Reaching more than the server host",
      body: (
        <>
          <p>
            To reach other devices on the server's network, add{" "}
            <code>--route</code> for IPv4 prefixes or <code>--route6</code> for
            IPv6 prefixes on the client. The server host needs IP forwarding,
            firewall rules that allow forwarding, and a return path for the VPN
            prefix. ezvpn never touches the host's firewall or NAT;{" "}
            <a href="/ezvpn/site-gateway">Reach the whole site LAN</a> walks
            through it.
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
            The server and clients must speak the same protocol version.
            Releases that share a protocol version can connect to one another.
          </p>
          <p>
            To see which protocol each end speaks, run{" "}
            <code>ezvpn --version</code> on the server and on any CLI client. It
            prints the release and the protocol, as in{" "}
            <code>ezvpn X.Y.Z (protocol N)</code>. The apps show the same number
            after the core version, as in <code>core X.Y.Z · protocol N</code>:
            in the footer on Apple and Android, and under the app's name at the
            top of the profile list on Windows.
          </p>
          <p>When an upgrade changes the protocol version:</p>
          <Steps>
            <li>Upgrade the server and every client.</li>
            <li>
              Compare your configs with the current{" "}
              <a href={`${REPO}/blob/main/vpn_server.toml.example`}>server</a>{" "}
              and{" "}
              <a href={`${REPO}/blob/main/vpn_client.toml.example`}>client</a>{" "}
              examples, since unknown or removed settings are rejected at
              startup.
            </li>
            <li>
              Keep the server's identity key so clients can keep dialing the
              same endpoint ID. If a client still cannot connect, check that its
              public key ID is in <code>authorized_clients</code>, then its
              relay settings and the logs on both ends. As a last resort,
              regenerate the server's identity key. That changes the endpoint
              ID, so update every client profile with the new one.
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
                  Start the server from <code>-c, --config &lt;FILE&gt;</code>,
                  or from <code>vpn_server.toml</code> in the system config
                  directory with <code>--default-config</code>.
                </>,
              ],
              [
                <code>ezvpn server status</code>,
                <>
                  Uptime, connected clients with addresses and paths, packet
                  counters. <code>--json</code>.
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
                  <code>-o, --output &lt;PATH&gt;</code> writes a new identity
                  key. <code>--force</code> overwrites an existing file;{" "}
                  <code>--json</code>.
                </>,
              ],
              [
                <code>ezvpn show-server-id</code>,
                <>
                  <code>-s, --secret-file &lt;PATH&gt;</code> prints the
                  endpoint ID of a key. <code>--json</code>.
                </>,
              ],
              [
                <code>flexaccess-keys generate-server-key</code>,
                <>
                  <code>-o, --output &lt;PATH&gt;</code> writes a new
                  authentication key for the server; <code>--force</code>{" "}
                  overwrites an existing file. <code>--json</code>, without{" "}
                  <code>-o</code>, prints the fingerprint and the private key as
                  JSON instead of writing a file.
                </>,
              ],
              [
                <code>flexaccess-keys show-server-key</code>,
                <>
                  <code>--private-key-file &lt;PATH&gt;</code> prints the
                  fingerprint of the server's authentication key, which the
                  server also logs at startup. <code>--json</code>.
                </>,
              ],
              [
                <code>flexaccess-keys show-client-key</code>,
                <>
                  <code>--private-key-file &lt;PATH&gt;</code>, run on a client,
                  prints its key's <code>mldsa87-id:…</code> public key ID, for{" "}
                  <code>authorized_clients</code>. <code>--json</code>.
                </>,
              ],
            ]}
          />
          <h3 id="environment">Environment variables</h3>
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
                  Moves the runtime directory; see{" "}
                  <a href="/ezvpn/service#runtime-directory">
                    The runtime directory
                  </a>
                  .
                </>,
              ],
            ]}
          />
          <h3 id="testing-knobs">Testing knobs</h3>
          <p>
            For measuring throughput, <code>server start</code> and{" "}
            <code>client start</code> accept two command-line-only flags. Each
            governs only the local sender, so the two ends can differ.
          </p>
          <Table
            head={["Flag", "Effect"]}
            rows={[
              [
                <code>--congestion-control &lt;NAME&gt;</code>,
                <>
                  <code>cubic</code> (default), <code>bbr3</code>, or{" "}
                  <code>new-reno</code>.
                </>,
              ],
              [
                <code>--congestion-initial-window &lt;BYTES&gt;</code>,
                <>
                  Initial congestion window, from 2660 to 8388608. Default
                  12000.
                </>,
              ],
            ]}
          />
          <p>
            Measurements are in{" "}
            <a href={`${REPO}/blob/main/docs/Benchmarks.md`}>Benchmarks</a>, and
            the internals in{" "}
            <a href={`${REPO}/blob/main/docs/Architecture.md`}>Architecture</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
