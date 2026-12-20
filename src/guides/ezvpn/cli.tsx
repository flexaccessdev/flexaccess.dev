import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/ezvpn";

const text: GuideText = {
  intro: (
    <>
      The <code>ezvpn</code> CLI is the client on Linux, macOS, and Windows.
      This guide connects it to a server, chooses what goes through the tunnel,
      keeps it connected, and resolves the site's private names. You need the
      server's endpoint ID and key fingerprint, and a key the server has
      authorized; setting up the other end is in{" "}
      <a href="/ezvpn/server">Set up a server</a>.
    </>
  ),
  sections: [
    {
      id: "before-you-start",
      title: "Install and make a key",
      body: (
        <>
          <Steps>
            <li>
              <p>
                Install ezvpn with the one-line installer for your platform (see{" "}
                <a href="/ezvpn/server#install">Install ezvpn</a>; Windows also
                needs <code>wintun.dll</code>). The client creates a TUN device
                and routes, so it runs as root, or as Administrator on Windows.
              </p>
            </li>
            <li>
              <p>
                Make your key with <a href="/keys">flexaccess-keys</a> and print
                its public key ID:
              </p>
              <CodeBlock
                code={`flexaccess-keys generate-client-key -o client.key
flexaccess-keys show-client-key --private-key-file client.key
#   → mldsa87-id:…`}
              />
            </li>
            <li>
              <p>
                Send that public key ID, the <code>mldsa87-id:…</code> line, to
                the server operator, who adds it to the server's{" "}
                <code>authorized_clients</code>, with a name for the client
                after it if they like, and restarts the server. It ends in a
                checksum, so the server refuses a mistyped one instead of taking
                it for another key. The line is also in <code>client.key</code>,
                and the client logs it when it starts. Keep{" "}
                <code>client.key</code> to yourself; it never leaves this
                machine.
              </p>
            </li>
            <li>
              <p>
                Get two values from the operator: the server's{" "}
                <strong>endpoint ID</strong>, which says where to dial, and the{" "}
                <strong>fingerprint</strong> of its authentication key (
                <code>SHA384:…</code>), which says who must answer. The server
                logs both when it starts. Get the fingerprint from the operator
                rather than from the connection: the client sends neither its
                public key and proof nor any traffic until the server has proven
                the key it names.
              </p>
            </li>
          </Steps>
        </>
      ),
    },
    {
      id: "connect",
      title: "Connect",
      body: (
        <>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --server-fingerprint SERVER_KEY_FINGERPRINT \\
  --auth-key-file ./client.key`}
          />
          <p>
            On Windows, run it from an elevated PowerShell, on one line and
            without <code>sudo</code>:
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`ezvpn client start --server-node-id SERVER_ENDPOINT_ID --server-fingerprint SERVER_KEY_FINGERPRINT --auth-key-file .\\client.key`}
          />
          <p>
            The client connects, gets its VPN address from the server, and stays
            in the foreground until you press <kbd>Ctrl</kbd>+<kbd>C</kbd> or
            run{" "}
            <a href="#status">
              <code>client stop</code>
            </a>
            . From a second terminal, ping the server's VPN address:
          </p>
          <CodeBlock code="ping 10.0.0.1" />
          <p>
            With no routes, this is all the client reaches: the server host
            itself, at its VPN address. To reach the network behind it, add{" "}
            <a href="#split-tunnel">routes</a>.
          </p>
        </>
      ),
    },
    {
      id: "config-file",
      title: "Use a config file",
      body: (
        <>
          <p>
            Most command-line options can live in a TOML file instead. The
            annotated{" "}
            <a href={`${REPO}/blob/main/vpn_client.toml.example`}>
              <code>vpn_client.toml.example</code>
            </a>{" "}
            has every setting.
          </p>
          <CodeBlock
            title="vpn_client.toml"
            code={`role = "vpnclient"

# auto_reconnect = true
# max_reconnect_attempts = 5

[auth]
server_fingerprint = "SERVER_KEY_FINGERPRINT"
auth_key_file = "/etc/ezvpn/client.key"

[network]
routes = ["192.168.1.0/24"]
# routes6 = ["fd00::/8"]

[iroh]
server_node_id = "SERVER_ENDPOINT_ID"
# relay_urls = ["https://relay1.example.com", "https://relay2.example.com"]
# exclude_direct_paths = ["100.64.0.0/10", "fd7a:115c:a1e0::/48"]`}
          />
          <CodeBlock
            code={`sudo ezvpn client start -c vpn_client.toml
sudo ezvpn client start --default-config     # vpn_client.toml in the system config directory`}
          />
          <p>
            The system config directory is <code>/etc/ezvpn</code> on Linux,{" "}
            <code>/usr/local/etc/ezvpn</code> on macOS, and{" "}
            <code>%ProgramData%\ezvpn</code> on Windows. <code>role</code>,{" "}
            <code>server_node_id</code> and <code>server_fingerprint</code> are
            required, and unknown keys are an error. Command-line options take
            precedence, and a repeatable one replaces the file's list: one{" "}
            <code>--route</code> drops the file's <code>routes</code>.
          </p>
        </>
      ),
    },
    {
      id: "routing",
      title: "What goes through the tunnel",
      body: (
        <>
          <p>
            The server's own VPN address is always routed; other clients are not
            reachable. Everything else goes through the tunnel only if you route
            it, with the repeatable <code>--route</code> (IPv4) and{" "}
            <code>--route6</code> (IPv6), or <code>routes</code> and{" "}
            <code>routes6</code> in the config. IPv6 routes are used only if the
            server has IPv6. The server host then forwards that traffic (see{" "}
            <a href="/ezvpn/site-gateway">Reach the whole site LAN</a>).
          </p>
          <p>
            If the server's VPN address also exists on your LAN, that one LAN
            address is hidden behind the tunnel for the session; the fix is a
            different VPN prefix on the server.
          </p>
        </>
      ),
    },
    {
      id: "split-tunnel",
      title: "Split tunnel",
      body: (
        <>
          <p>Route the private prefixes you need and nothing else:</p>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --server-fingerprint SERVER_KEY_FINGERPRINT \\
  --auth-key-file ./client.key \\
  --route 192.168.1.0/24 \\
  --route 172.16.0.0/12`}
          />
          <p>
            Devices in those ranges are then reached at their own addresses, as
            long as the server host forwards them.
          </p>
          <h3 id="nat64">An IPv6-only client through NAT64</h3>
          <p>
            With a NAT64 on the server's side, set the system's DNS to a DNS64
            resolver (such as Google's <code>2001:4860:4860::6464</code>) and
            route the NAT64 prefix:
          </p>
          <CodeBlock
            title="vpn_client.toml"
            code={`[network]
routes6 = ["64:ff9b::/96"]`}
          />
        </>
      ),
    },
    {
      id: "full-tunnel",
      title: "Full tunnel (experimental)",
      body: (
        <>
          <p>Route everything with the default routes:</p>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --server-fingerprint SERVER_KEY_FINGERPRINT \\
  --auth-key-file ./client.key \\
  --route 0.0.0.0/0 \\
  --route6 ::/0`}
          />
          <p>
            With both routes this is a dual-stack full tunnel: all IPv4 and IPv6
            traffic goes through the server, as with a WireGuard client's{" "}
            <code>AllowedIPs = 0.0.0.0/0, ::/0</code>. A family is tunneled only
            if the server assigns it an address, so the IPv6 half needs{" "}
            <code>network6</code> on the server. Route one family alone and the
            other goes out directly.
          </p>
          <p>
            On the server, give clients both families and let the host forward
            and NAT their traffic out of its uplink (<code>eth0</code> here).
            ezvpn does none of this itself:
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`[network]
network = "10.0.0.0/24"
network6 = "fd00::/64"`}
          />
          <CodeBlock
            code={`sudo sysctl -w net.ipv4.ip_forward=1
sudo sysctl -w net.ipv6.conf.all.forwarding=1
sudo iptables -t nat -A POSTROUTING -s 10.0.0.0/24 -o eth0 -j MASQUERADE
sudo ip6tables -t nat -A POSTROUTING -s fd00::/64 -o eth0 -j MASQUERADE`}
          />
          <p>
            <code>fd00::/64</code> is a private (ULA) prefix, so IPv6 needs NAT
            as well to reach the internet. If the host takes its IPv6 default
            route from router advertisements, set <code>accept_ra=2</code>{" "}
            before turning on forwarding, and allow the forwarded traffic in the
            host's firewall: see{" "}
            <a href="/ezvpn/site-gateway#forwarding">Enable IP forwarding</a>{" "}
            and the steps after it, which also cover making the rules permanent.
          </p>
          <Callout kind="warn" title="Experimental">
            <p>
              Full tunnel works, but is more experimental than routing private
              prefixes: it depends on the{" "}
              <a href="#bypass-routes">bypass routes</a> that keep the tunnel's
              own traffic out of the tunnel.
            </p>
          </Callout>
          <p>
            Your own LAN stays off the tunnel. Full tunnel is available in the
            CLI, the Windows app, the macOS and iOS app, and the Android app. It
            does not make you anonymous: see{" "}
            <a href="#not-anonymity">Full tunnel does not hide you</a>.
          </p>
        </>
      ),
    },
    {
      id: "not-anonymity",
      title: "Full tunnel does not hide you",
      body: (
        <>
          <p>
            Full tunnel sends your traffic out through the server's network, but
            ezvpn is not built for anonymity, and some of your traffic still
            leaves over your own connection. Some examples, not a complete list:
          </p>
          <ul>
            <li>
              <strong>Relay addresses go around the tunnel.</strong> The client
              looks up every relay it may use, the default ones or your own, and
              routes each address it gets back outside the tunnel, for every app
              on the device, for the whole session. Those addresses are not
              necessarily the relay's alone: a relay behind a CDN or a
              Cloudflare Tunnel shares them with many unrelated websites, and
              those sites then see your own IP address.
            </li>
            <li>
              <strong>So do the server's public addresses.</strong> Anything
              else at one of them, such as another service behind the same home
              router, is reached over your own connection.
            </li>
            <li>
              <strong>Your local network stays off the tunnel.</strong> If your
              DNS server is on it, such as your home router, every name you look
              up goes out over your own connection. The CLI, the Windows app and
              the macOS app leave DNS settings as they are.
            </li>
            <li>
              <strong>Only the address families you route are covered.</strong>{" "}
              With <code>--route 0.0.0.0/0</code> alone, or when the server
              assigns no IPv6 address, IPv6 traffic goes out directly, and a
              site reachable over IPv6 sees your own IPv6 address.
            </li>
            <li>
              <strong>There is no kill switch.</strong> Once the tunnel is torn
              down, traffic goes out directly: after the client stops or
              disconnects, and while the CLI or the Windows app reconnects. The
              macOS, iOS and Android apps keep the tunnel in place while they
              reconnect.
            </li>
            <li>
              <strong>The exit is the server's network.</strong> Sites see the
              server's public address, typically that of your home, office or
              cloud account, and the server's network can see every destination
              you reach.
            </li>
          </ul>
          <p>
            The Android app keeps relay and server addresses in the tunnel for
            other apps (only its own traffic goes around it); the other examples
            apply to it too. Relays and discovery services can also see
            connection metadata, such as which endpoints connect and when.
          </p>
        </>
      ),
    },
    {
      id: "overlap",
      title: "Routes that overlap your network",
      body: (
        <>
          <p>
            While a route you configured overlaps a network this machine is on,
            the client stands by, since routing the local subnet into the tunnel
            would cut off the hosts on it. The tunnel stays connected but
            withdraws the routes you configured, so the local network works
            normally, and <code>ezvpn client status</code> says why:
          </p>
          <CodeBlock
            code="Standby:        split-tunnel route 192.168.1.0/24 overlaps current network 192.168.1.0/24 on en0"
            wrap
            noCopy
          />
          <p>
            This applies whether the client starts on such a network or one
            appears while it is connected — you arrive home with the VPN to home
            still up. Within a few seconds of leaving that network, the routes
            come back on their own, without reconnecting. A{" "}
            <a href="#full-tunnel">full tunnel</a>'s default routes are exempt,
            but when another, more specific route overlaps, standby withdraws
            them too. So a site LAN on <code>192.168.1.0/24</code> cannot be
            routed from another LAN numbered the same way. In{" "}
            <code>--json</code> status the reason is <code>standby</code>, and{" "}
            <code>routes</code> is empty meanwhile.
          </p>
          <p>
            Standby keeps the host route to the server's own VPN address, the
            gateway, and the <a href="#bypass-routes">bypass routes</a>. If that
            VPN address also exists on the local network, that one address stays
            behind the tunnel, as <a href="#routing">at any time</a>.
          </p>
        </>
      ),
    },
    {
      id: "bypass-routes",
      title: "Bypass routes for the tunnel's own traffic",
      body: (
        <>
          <p>
            When one of your routes contains a public address of the server or
            of a relay the client uses, custom or default, the client pins that
            exact address (a <code>/32</code> or <code>/128</code>) to the
            physical gateway for the session, so the tunnel is not routed into
            itself. Private addresses are never pinned. In a split tunnel this
            usually means no bypass routes at all; in a full tunnel the server
            and relay addresses are always pinned.
          </p>
          <p>
            A pinned address is not reachable through the tunnel, so reach the
            server by its VPN address (<code>10.0.0.1</code>,{" "}
            <code>fd00::1</code>), not its public one.
          </p>
        </>
      ),
    },
    {
      id: "exclude-direct-path",
      title: "Keep the tunnel off another VPN",
      body: (
        <>
          <p>
            If the server and this client are both on another VPN, such as
            Tailscale, ezvpn may run inside it. To keep the tunnel off it, list
            the overlay's networks:
          </p>
          <CodeBlock
            title="vpn_client.toml"
            code={`[iroh]
exclude_direct_paths = ["100.64.0.0/10", "fd7a:115c:a1e0::/48"]  # Tailscale`}
          />
          <p>
            Or pass <code>--exclude-direct-path</code>, repeatable. The tunnel
            then moves to another direct path or the relay. It is a preference,
            not a block: if no other path exists, the excluded one is kept.
          </p>
        </>
      ),
    },
    {
      id: "reconnects",
      title: "Reconnect behavior",
      body: (
        <>
          <p>
            Auto-reconnect is on by default. A failed attempt —{" "}
            <strong>the first one included</strong> — or a lost connection is
            retried with backoff from 1 second up to one attempt a minute, so
            the client waits out a server that is down or not up yet. A
            permanent error — a rejected key, a server that does not prove the
            pinned fingerprint, a bad config — is not retried. While it is down,{" "}
            <code>ezvpn client status</code> shows the last error and the next
            attempt.
          </p>
          <Table
            head={["To", "Config", "Command line"]}
            rows={[
              [
                "Exit on the first failed attempt or drop",
                <code>auto_reconnect = false</code>,
                <code>--no-auto-reconnect</code>,
              ],
              [
                "Reconnect even if the config says not to",
                "—",
                <code>--auto-reconnect</code>,
              ],
              [
                "Give up after N consecutive retries",
                <code>max_reconnect_attempts = N</code>,
                <code>--max-reconnect-attempts N</code>,
              ],
            ]}
          />
          <p>
            A dead connection is noticed after 30 seconds of silence. Moving to
            another network does not end the session by itself; if the
            connection is lost in the move, it is retried like any other drop.
            On reconnect, a new client address is accepted with a warning, but a
            changed server VPN address, or IPv4 or IPv6 added or removed on the
            server, makes the client exit; start it again to pick up the new
            settings.
          </p>
        </>
      ),
    },
    {
      id: "status",
      title: "Status, stop, and list",
      body: (
        <>
          <CodeBlock
            code={`ezvpn client status                  # the default instance
ezvpn client status --instance work --json
ezvpn client list                    # every client instance on this host
sudo ezvpn client stop --instance work`}
          />
          <p>
            <code>client status</code> shows the connection state, VPN address,
            the iroh path (direct or relay), and, with custom relays, each
            relay's health. <code>status</code> and <code>list</code> need no
            root or Administrator; <code>client stop</code> needs root, or an
            elevated prompt on Windows. Background and service setups are in{" "}
            <a href="/ezvpn/service">Run it as a service</a>.
          </p>
        </>
      ),
    },
    {
      id: "instances",
      title: "Several clients on one host",
      body: (
        <>
          <p>
            Several clients can run on one host — one per server, for example —
            as long as each has its own <code>--instance &lt;NAME&gt;</code>{" "}
            (letters, digits, and underscores; <code>default</code> if left
            out). The instance is a command-line option only, not a config
            setting.
          </p>
          <CodeBlock
            code={`sudo ezvpn client start -c work.toml --instance work
sudo ezvpn client start -c home.toml
ezvpn client status --instance work`}
          />
          <p>
            To start instances at boot, see{" "}
            <a href="/ezvpn/service#multiple-instances">Run it as a service</a>.
          </p>
        </>
      ),
    },
    {
      id: "split-dns",
      title: "Split DNS",
      body: (
        <>
          <p>
            The CLI does not push DNS settings or match domains over the tunnel.
            That is by design: it does one thing, tunneling, and DNS stays with
            the OS. To resolve an internal zone — and its subdomains — through a
            resolver at the site while every other name keeps using your normal
            DNS, set up conditional forwarding on each client. Set it up once
            and leave it on: while the tunnel or the internal resolver is down,
            only the internal zone fails. The commands below are one example per
            OS; any way your system offers to forward a zone to a resolver
            works.
          </p>
          <Table
            head={["Placeholder", "Meaning"]}
            rows={[
              [
                <code>&lt;RESOLVER_IP&gt;</code>,
                "The internal DNS resolver that answers for the zone.",
              ],
              [
                <code>&lt;INTERNAL_ZONE&gt;</code>,
                <>
                  The zone to send there, for example{" "}
                  <code>internal.example</code>.
                </>,
              ],
            ]}
          />
          <h3 id="split-dns-windows">Windows</h3>
          <p>
            Windows uses the Name Resolution Policy Table (NRPT). In an
            Administrator PowerShell:
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`Add-DnsClientNrptRule -Namespace ".<INTERNAL_ZONE>" -NameServers "<RESOLVER_IP>"

Get-DnsClientNrptRule                          # verify; Name is the new rule's ID
Resolve-DnsName test.<INTERNAL_ZONE>           # test`}
          />
          <p>
            The rule persists across reboots. Test with{" "}
            <code>Resolve-DnsName</code>, not <code>nslookup</code>, which
            ignores the NRPT.
          </p>
          <p>
            To undo it, remove that one rule by its <code>Name</code>, the ID in
            braces that <code>Get-DnsClientNrptRule</code> shows for it, so that
            any other rule for the same zone is left alone:
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`Remove-DnsClientNrptRule -Name "<RULE_NAME>" -Force`}
          />

          <h3 id="split-dns-macos">macOS</h3>
          <CodeBlock
            code={`sudo mkdir -p /etc/resolver
printf 'nameserver <RESOLVER_IP>\\n' | sudo tee /etc/resolver/<INTERNAL_ZONE>`}
          />

          <h3 id="split-dns-linux">Linux with systemd-resolved</h3>
          <p>
            For example, on the tunnel interface — the client logs its name, as
            in <code>TUN device: tun0</code> — add the resolver and route the
            zone to it:
          </p>
          <CodeBlock
            code={`sudo resolvectl dns <TUN_IFACE> <RESOLVER_IP>
sudo resolvectl domain <TUN_IFACE> '~<INTERNAL_ZONE>'`}
          />
          <p>
            The leading <code>~</code> makes it a routing-only domain, so only
            that zone goes to the internal resolver. The two settings last only
            while that interface exists, and the client creates a new tunnel
            interface on every connect and reconnect, under a name that can
            change. To have them applied each time, put the same two settings in
            your network manager's config and match the interface there, for
            example a systemd-networkd <code>.network</code> file with{" "}
            <code>Name=tun*</code>.
          </p>

          <h3 id="split-dns-mobile">iOS and Android</h3>
          <p>
            The mobile apps are the exception, because the OS leaves no other
            way. The iOS app applies split DNS in the tunnel itself, with match
            domains in the profile; see{" "}
            <a href="/ezvpn/apple">The macOS and iOS app</a>. Android has no
            per-domain DNS for VPNs at all, so the Android app forwards the
            match domains' queries through a forwarder inside the tunnel; see{" "}
            <a href="/ezvpn/android">The Android app</a>.
          </p>
        </>
      ),
    },
    {
      id: "custom-relays",
      title: "Custom relays",
      body: (
        <>
          <p>
            One custom relay is enough. Give the client the{" "}
            <strong>same relays</strong> as the server, at the same URLs unless
            the relay is on the server's own machine, and the same{" "}
            <code>--relay-token</code> if the relays require one. A token never
            crosses a network unencrypted, so with one set every relay URL must
            be <code>https://</code> or <code>wss://</code>, or{" "}
            <code>http://</code> or <code>ws://</code> on this machine (a
            loopback address or <code>localhost</code>). For a relay on the
            server's own machine, give the client its <code>https://</code>{" "}
            address (see{" "}
            <a href="/ezvpn/server#relay-on-this-machine">
              A relay on the server's machine
            </a>
            ):
          </p>
          <CodeBlock
            code={`sudo ezvpn client start -c vpn_client.toml \\
  --relay-url https://relay.example.com`}
          />
          <p>
            Repeat <code>--relay-url</code> for each additional relay if the
            server is configured for failover. For relays behind a Cloudflare
            Tunnel or another HTTP-only front, also pass{" "}
            <code>--relay-quic-addr-discovery false</code>, or each start waits
            out a probe timeout. The setting is the client's own and need not
            match the server's. See <a href="/ezvpn/server#relays">Relays</a>.
          </p>
        </>
      ),
    },
    {
      id: "reference",
      title: "Command reference",
      body: (
        <>
          <h3 id="client-start">
            <code>ezvpn client start</code>
          </h3>
          <Table
            head={["Option", "Config setting", "What it does"]}
            rows={[
              [
                <code>-c, --config &lt;FILE&gt;</code>,
                "—",
                "Read settings from this config file.",
              ],
              [
                <code>--default-config</code>,
                "—",
                <>
                  Read <code>vpn_client.toml</code> from the system config
                  directory.
                </>,
              ],
              [
                <code>-n, --server-node-id &lt;ID&gt;</code>,
                <code>[iroh] server_node_id</code>,
                "The server's endpoint ID. Required.",
              ],
              [
                <code>--server-fingerprint &lt;FINGERPRINT&gt;</code>,
                <code>[auth] server_fingerprint</code>,
                <>
                  The fingerprint of the server's authentication key (
                  <code>SHA384:…</code>), which the server logs at startup. The
                  server must prove that key before the client sends its own
                  key, its proof or any traffic. Required.
                </>,
              ],
              [
                <code>--auth-key-file &lt;PATH&gt;</code>,
                <code>[auth] auth_key_file</code>,
                <>
                  The key file from{" "}
                  <code>flexaccess-keys generate-client-key</code>.
                </>,
              ],
              [
                <code>--auth-key &lt;SECRET&gt;</code>,
                "—",
                <>
                  Inline secret (<code>mldsa87-sec:…</code>), instead of a file;
                  visible in the process list.
                </>,
              ],
              [
                <code>--route &lt;CIDR&gt;</code>,
                <code>[network] routes</code>,
                "An IPv4 prefix to route through the tunnel. Repeatable.",
              ],
              [
                <code>--route6 &lt;CIDR&gt;</code>,
                <code>[network] routes6</code>,
                "An IPv6 prefix to route through the tunnel. Repeatable.",
              ],
              [
                <code>--relay-url &lt;URL&gt;</code>,
                <code>[iroh] relay_urls</code>,
                "A custom relay, the server's full set. Repeatable.",
              ],
              [
                <code>--relay-token &lt;TOKEN&gt;</code>,
                <code>[iroh] relay_auth_token</code>,
                <>
                  Bearer token for the custom relays, which must then all be{" "}
                  <code>https://</code> or <code>wss://</code>, or{" "}
                  <code>http://</code> or <code>ws://</code> on this machine.
                </>,
              ],
              [
                <code>--relay-quic-addr-discovery &lt;BOOL&gt;</code>,
                <code>[iroh] relay_quic_addr_discovery</code>,
                <>
                  Whether the custom relays serve QUIC address discovery, all or
                  none. Default <code>true</code>.
                </>,
              ],
              [
                <code>--exclude-direct-path &lt;CIDR&gt;</code>,
                <code>[iroh] exclude_direct_paths</code>,
                "Keep the tunnel off direct paths to server addresses in this network when another path exists. Repeatable.",
              ],
              [
                <code>--auto-reconnect</code>,
                <code>auto_reconnect = true</code>,
                "Reconnect even if the config turns it off.",
              ],
              [
                <code>--no-auto-reconnect</code>,
                <code>auto_reconnect = false</code>,
                "Exit on the first failed attempt or drop.",
              ],
              [
                <code>--max-reconnect-attempts &lt;N&gt;</code>,
                <code>max_reconnect_attempts</code>,
                "Give up after N consecutive retries. Unlimited if unset.",
              ],
              [
                <code>--instance &lt;NAME&gt;</code>,
                "—",
                <>
                  Instance name for the lock and control endpoint. Default{" "}
                  <code>default</code>.
                </>,
              ],
              [
                <code>--daemon</code>,
                "—",
                <>
                  Fork into the background (Linux and macOS); see{" "}
                  <a href="/ezvpn/service#foreground-or-daemon">
                    Run it as a service
                  </a>
                  .
                </>,
              ],
              [
                <>
                  <code>--congestion-control</code>,{" "}
                  <code>--congestion-initial-window</code>
                </>,
                "—",
                <>
                  Testing knobs; see{" "}
                  <a href="/ezvpn/server#reference">Testing knobs</a>.
                </>,
              ],
            ]}
          />
          <h3 id="other-commands">Other client commands</h3>
          <Table
            head={["Command", "Options"]}
            rows={[
              [
                <code>ezvpn client status</code>,
                <>
                  <code>--instance &lt;NAME&gt;</code>, <code>--json</code>
                </>,
              ],
              [
                <code>ezvpn client stop</code>,
                <>
                  <code>--instance &lt;NAME&gt;</code>, <code>--json</code>
                </>,
              ],
              [<code>ezvpn client list</code>, <code>--json</code>],
            ]}
          />
        </>
      ),
    },
  ],
};

export default text;
