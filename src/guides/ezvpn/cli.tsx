import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/ezvpn";

const text: GuideText = {
  intro: (
    <>
      The <code>ezvpn</code> CLI is the client on Linux, macOS, and Windows. This guide connects it to a server,
      chooses what goes through the tunnel, keeps it connected, and resolves the site's private names. You need
      the server's endpoint ID and a key the server has authorized; setting up the other end is in{" "}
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
                <a href="/ezvpn/server#install">Install ezvpn</a>; Windows also needs <code>wintun.dll</code>).
                The client creates a TUN device and routes, so it runs as root, or as Administrator on Windows.
              </p>
            </li>
            <li>
              <p>
                Make your key with <a href="/#keys">flexaccess-keys</a> and print its public entry:
              </p>
              <CodeBlock
                code={`flexaccess-keys generate-auth-key "alice laptop" -o client.key
flexaccess-keys show-auth-key --private-key-file client.key
#   → ed25519-pub:… alice laptop`}
              />
            </li>
            <li>
              <p>
                Send the <code>ed25519-pub:…</code> line to the server operator, who adds it to the server's{" "}
                <code>authorized_keys</code> and restarts the server. Keep <code>client.key</code> to yourself; it
                never leaves this machine.
              </p>
            </li>
            <li>
              <p>
                Get the server's endpoint ID from the operator. It is printed when the server starts, and by{" "}
                <code>ezvpn server status</code>.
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
  --auth-key-file ./client.key`}
          />
          <p>
            On Windows, run it from an elevated PowerShell, on one line and without <code>sudo</code>:
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`ezvpn client start --server-node-id SERVER_ENDPOINT_ID --auth-key-file .\\client.key`}
          />
          <p>
            The client logs its public key, connects, gets its VPN address from the server, and stays in the foreground until
            you press <kbd>Ctrl</kbd>+<kbd>C</kbd>. Check the new interface and ping the server's VPN address from
            a second terminal:
          </p>
          <CodeBlock
            code={`ip addr show      # Linux
ifconfig          # macOS
ping 10.0.0.1     # the server's VPN address`}
          />
          <p>
            With no routes, this is all the client reaches: the server host itself, at its VPN address. To reach
            the network behind it, add <a href="#split-tunnel">routes</a>.
          </p>
          <p>
            <code>--auth-key ed25519-sec:…</code> passes the secret inline instead of from a file. Prefer the
            file: an inline secret is visible in the process list.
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
            Everything on the command line can live in a TOML file instead, apart from the instance name and the
            testing knobs. The annotated{" "}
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
            The system config directory is <code>/etc/ezvpn</code> on Linux, <code>/usr/local/etc/ezvpn</code> on
            macOS, and <code>%ProgramData%\ezvpn</code> on Windows — machine-wide rather than per user, since the
            client runs as root or LocalSystem.
          </p>
          <ul>
            <li>
              Command-line options take precedence over the file. A repeatable option replaces the file's list
              rather than adding to it: one <code>--route</code> on the command line drops the file's{" "}
              <code>routes</code>.
            </li>
            <li>
              <code>role</code> and <code>server_node_id</code> are required. An unknown key is an error at
              startup, not silently ignored.
            </li>
            <li>
              A config file can only point at a key file; the inline <code>--auth-key</code> has no config
              equivalent. A leading <code>~/</code> in the path is expanded to the home directory.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "routing",
      title: "What goes through the tunnel",
      body: (
        <>
          <p>
            The server's own VPN address (<code>/32</code>, and <code>/128</code> with IPv6) is always routed. The
            server advertises only that host route, never the whole VPN prefix, because it is the only VPN address
            a client can reach: traffic between clients is dropped by the server.
          </p>
          <p>
            Everything else goes through the tunnel only if you route it, with the repeatable{" "}
            <code>--route</code> (IPv4) and <code>--route6</code> (IPv6), or <code>routes</code> and{" "}
            <code>routes6</code> in the config — like WireGuard's <code>AllowedIPs</code>. IPv6 routes are used
            only if the server has IPv6 configured. Routed traffic is forwarded by the server host according to
            its own forwarding, NAT, and firewall setup (see <a href="/ezvpn/site-gateway">Reach the whole site LAN</a>
            ).
          </p>
          <Callout kind="note" title="When the server's VPN address is on your LAN">
            <p>
              The always-routed host route is exempt from the <a href="#overlap">overlap check</a>. In the rare
              case that the server's VPN address falls inside the network the client is on — VPN{" "}
              <code>10.0.0.0/24</code> while the client sits on a <code>10.0.0.0/24</code> LAN — the session still
              starts, and that single LAN address is hidden behind the tunnel for the session. The rest of the LAN
              is unaffected, but if that address is the LAN router doubling as your DNS server, local DNS goes into
              the tunnel with it. The fix is on the server: a VPN prefix unlikely to collide with clients' LANs.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "split-tunnel",
      title: "Split tunnel",
      body: (
        <>
          <p>
            Route the private prefixes you need and nothing else. This is the main design target, and the most
            predictable choice:
          </p>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --auth-key-file ./client.key \\
  --route 192.168.1.0/24 \\
  --route 172.16.0.0/12`}
          />
          <p>
            Devices in those ranges are then reached at their own addresses, through the server, as long as the
            server host forwards them.
          </p>
          <h3>An IPv6-only client through NAT64</h3>
          <p>
            An IPv6-only client can reach IPv4 destinations through a NAT64 on the server's side: set the
            system's DNS to a DNS64 resolver (Google Public DNS64 is <code>2001:4860:4860::6464</code> and{" "}
            <code>2001:4860:4860::64</code>) and route the NAT64 prefix through the tunnel:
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
  --auth-key-file ./client.key \\
  --route 0.0.0.0/0 \\
  --route6 ::/0`}
          />
          <Callout kind="warn" title="Experimental">
            <p>
              Full tunnel works, and is useful for testing and controlled environments, but it is more
              experimental than routing private prefixes. It touches more of the routing table and depends on the{" "}
              <a href="#bypass-routes">bypass routes</a> that keep the tunnel's own traffic out of the tunnel.
            </p>
          </Callout>
          <p>
            Default routes are installed as half-routes — <code>0.0.0.0/1</code> and <code>128.0.0.0/1</code>,{" "}
            <code>::/1</code> and <code>8000::/1</code> — so the system's default route is left in place. Your own
            LAN stays off the tunnel, because its connected route is more specific than the halves. Full tunnel
            is available in the CLI and the Windows app; the macOS, iOS, and Android apps are split-tunnel only.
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
            The client refuses to start when a route you configured overlaps a network this machine is on, since
            routing the local subnet into the tunnel would cut off the hosts on it — including the gateway that
            carries the tunnel itself:
          </p>
          <CodeBlock
            code="refusing to start: split-tunnel route 192.168.1.0/24 overlaps current network 192.168.1.0/24 on en0"
            wrap
            noCopy
          />
          <ul>
            <li>
              The same check runs during a session. If a conflicting network appears while connected — you arrive
              home with the VPN to your home network still up — the client stops itself with the same message
              instead of sending local traffic through the tunnel.
            </li>
            <li>
              It is not retried: the client exits, and you reconnect deliberately once the conflict is gone.
            </li>
            <li>
              Default routes and their <code>/1</code> halves are exempt, so a <a href="#full-tunnel">full tunnel</a>{" "}
              still starts on any network.
            </li>
          </ul>
          <p>
            A consequence: a site LAN in a common range such as <code>192.168.1.0/24</code> cannot be routed from
            another LAN numbered the same way.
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
            Every VPN has to keep the packets that carry the tunnel out of the tunnel, or the encrypted transport
            gets routed into itself and the link deadlocks. A conventional client pins one host route to the one
            server address you typed in. ezvpn's transport has no single address: iroh may use several of the
            server's addresses, IPv4 and IPv6, and fall back to relays. So ezvpn pins a set of them — the server's
            own underlay addresses, which the server publishes to the client over the connection, and the
            resolved addresses of the client's configured relays.
          </p>
          <ul>
            <li>
              Only <strong>global</strong> addresses that fall <strong>inside one of your routes</strong> get a
              bypass route, a <code>/32</code> or <code>/128</code> through the physical gateway. If none of your
              routes contains a server or relay address, none is installed.
            </li>
            <li>
              Private addresses — RFC 1918, ULA, link-local, such as the server's LAN address — are never
              bypassed. With a split tunnel, the <a href="#overlap">overlap check</a> means such an address is
              not reachable off the tunnel anyway, and bypassing it would only cut off a real destination behind
              the tunnel that shares it, like a DNS server on the VPN host.
            </li>
            <li>
              Only those exact addresses are pinned, not the rest of the prefix: other hosts in the same route
              still go through the tunnel. The bypass routes stay for the whole session.
            </li>
          </ul>
          <p>
            In a split tunnel this usually means no bypass routes at all. The common exception is a routed IPv6
            prefix that contains the server's own public IPv6 — routing an AWS VPC's IPv6 CIDR, for example — where
            that one address gets a <code>/128</code>. In a full tunnel the routes cover everything, so the server
            and relay addresses are always pinned.
          </p>
          <Callout kind="note" title="Reach the server by its VPN address">
            <p>
              A pinned address is reachable only outside the tunnel while connected. That is why the VPN server
              itself can look odd: an egress-only IPv6 on another host answers through the tunnel, while the
              identical-looking address on the VPN server does not — it is the tunnel's own endpoint. Address the
              server, and anything else in the VPN, by its VPN address (<code>10.0.0.1</code>,{" "}
              <code>fd00::1</code>), and keep its public addresses for carrying the tunnel.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "exclude-direct-path",
      title: "Keep the tunnel off another VPN",
      body: (
        <>
          <p>
            The server offers every address it has as a direct-path candidate, including its address on another
            VPN. If this client is on that VPN too, the overlay is often the fastest path, and ezvpn ends up
            carried inside it — over Tailscale's <code>100.x</code> addresses, say. Sometimes that is the point,
            so it is not blocked by default; an overlay cannot be told from a LAN by its addresses. To keep the
            tunnel off it, list the overlay's networks:
          </p>
          <CodeBlock
            title="vpn_client.toml"
            code={`[iroh]
exclude_direct_paths = ["100.64.0.0/10", "fd7a:115c:a1e0::/48"]  # Tailscale`}
          />
          <p>
            Or pass <code>--exclude-direct-path</code>, repeatable, which replaces the config's list. Path selection
            then skips direct paths to server addresses in those networks, and moves the tunnel off one it is on,
            to another direct path or else the relay.
          </p>
          <p>
            It is a preference, not a block. If no allowed path is available at all, not even the relay, the
            current path is kept rather than dropping the connection, excluded or not; a connection dialed over an
            excluded address uses it until the first path selection; and iroh still sends its small path probes to
            the excluded addresses.
          </p>
        </>
      ),
    },
    {
      id: "reconnects",
      title: "Reconnect behavior",
      body: (
        <>
          <p>Auto-reconnect is on by default.</p>
          <ul>
            <li>
              A failed connection attempt — <strong>the first one included</strong> — or a lost connection is
              retried with exponential backoff: 1 second, doubling up to 60 seconds, with up to half a second of
              random jitter. A server that is down, or not up yet, is the ordinary case: the client waits it out and
              connects when the server appears.
            </li>
            <li>
              A long outage is cheap to sit through: at the cap, the client makes one bounded attempt a minute, so
              it notices the server's return within a minute.
            </li>
            <li>
              A permanent error — a rejected key, a malformed config, a TUN device that cannot be created, a{" "}
              <a href="#overlap">route that overlaps your network</a> — is never retried. Those are the errors the
              client exits on.
            </li>
            <li>
              While it is down, <code>ezvpn client status</code> shows the failed attempts so far, the last error,
              and when the next attempt is due.
            </li>
          </ul>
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
            The retry cap counts retries within one outage, and a successful connection resets it; it must be 1 or
            more. Unset, retries are unlimited.
          </p>
          <h3>Liveness and changes on the server</h3>
          <p>
            QUIC sends keep-alives every 15 seconds and closes a connection after 30 seconds of silence. The
            client tears the session down and reconnects when the connection closes, the server stops answering,
            or reading or writing the TUN device fails.
          </p>
          <p>On reconnect, the client compares the server's network settings with its first successful connection:</p>
          <ul>
            <li>
              A new client address (IPv4 or IPv6) is accepted: the client logs a warning, adopts it, and rebuilds
              its interface and routes. The client keeps one device ID for its lifetime, so the server normally
              hands back the same address; a new one comes mainly after a server restart.
            </li>
            <li>
              Any other change — the VPN prefix or the gateway, IPv4 or IPv6 — makes the client exit rather than
              reconfigure into an inconsistent routing state. Start it again to pick up the new settings.
            </li>
          </ul>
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
            <code>client status</code> shows the connection state, the assigned VPN address and gateway, the MTU,
            the GSO status, the live iroh path (direct or relay), the configured custom relays with their live
            health when available, and the daemon's log path when there is one. <code>status</code> and{" "}
            <code>list</code> need no root or Administrator; all three take <code>--json</code>.
          </p>
          <p>
            <code>client stop</code> (Linux and macOS) sends the client a <code>SIGTERM</code> for a clean
            shutdown and needs <code>sudo</code>. It reports <code>not_running</code>, <code>stopped</code>, or{" "}
            <code>signal_sent</code> — signaled, but still shutting down after 5 seconds. On Windows, stop a
            foreground client with <kbd>Ctrl</kbd>+<kbd>C</kbd> and a service through its service manager.
          </p>
          <p>
            <code>client list</code> finds instances by their lock files and asks each one; a client that has just
            stopped may show as <code>not responding (stale lock)</code> for a while. How the runtime directory,
            the background <code>--daemon</code> mode, and the logs work is in{" "}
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
            Clients are scoped by <code>--instance &lt;NAME&gt;</code>, <code>default</code> unless you name one,
            so several can run on one host as long as each has its own name — one per server, for example. Names
            may contain ASCII letters, digits, and underscores. The instance is a command-line option only, not a
            config setting.
          </p>
          <CodeBlock
            code={`sudo ezvpn client start -c work.toml --instance work
sudo ezvpn client start -c home.toml
ezvpn client status --instance work`}
          />
          <p>
            Each instance has its own lock file and a local control endpoint named after it: a Unix socket in the
            runtime directory on Linux and macOS, a global named pipe on Windows. A machine runs only one server.
          </p>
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
            The CLI does not push DNS settings or match domains over the tunnel. That is by design: it does one
            thing, tunneling, and DNS stays with the OS. To resolve an internal zone — and its subdomains —
            through a resolver at the site while every other name keeps using your normal DNS, set up conditional
            forwarding on each client. If the internal resolver is down, only the internal zone fails.
          </p>
          <Table
            head={["Placeholder", "Meaning"]}
            rows={[
              [<code>&lt;RESOLVER_IP&gt;</code>, "The internal DNS resolver that answers for the zone."],
              [
                <code>&lt;INTERNAL_ZONE&gt;</code>,
                <>
                  The zone to send there, for example <code>internal.example</code>.
                </>,
              ],
            ]}
          />
          <p>
            When the resolver is reachable only through the tunnel, its replies on UDP port 53 must come back from
            the same address the query went to — on the server side, for example with a NAT redirect rule. The
            server's VPN address generally works as <code>&lt;RESOLVER_IP&gt;</code> without such a rule.
          </p>

          <h3 id="split-dns-windows">Windows</h3>
          <p>
            Windows has no per-domain DNS setting in its UI, and listing several DNS servers does not route by
            domain. The mechanism is the Name Resolution Policy Table (NRPT). In an Administrator PowerShell:
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`Add-DnsClientNrptRule -Namespace ".<INTERNAL_ZONE>" -NameServers "<RESOLVER_IP>"

Get-DnsClientNrptRule                          # verify
Resolve-DnsName test.<INTERNAL_ZONE>           # test (respects NRPT)

# undo
Get-DnsClientNrptRule | ? { $_.Namespace -eq ".<INTERNAL_ZONE>" } | Remove-DnsClientNrptRule -Force`}
          />
          <p>
            The rule persists across reboots and can be deployed fleet-wide by Group Policy (
            <em>Computer Configuration › Policies › Windows Settings › Name Resolution Policy</em>).
          </p>
          <p>
            To see which server a name is sent to — <code>Resolve-DnsName</code> does not print it — ask for the
            effective policy:
          </p>
          <CodeBlock code={`Get-DnsClientNrptPolicy -Effective -Namespace "test.<INTERNAL_ZONE>"`} />
          <ul>
            <li>
              A name inside the zone returns a policy with <code>NameServers : &lt;RESOLVER_IP&gt;</code>: it goes to
              the internal resolver.
            </li>
            <li>
              A name outside it, such as <code>example.com</code>, returns <code>Failed to retrieve NRPT policy</code>
              . That looks like an error but is the result you want: no rule matches, so the name resolves through
              the adapter's normal DNS.
            </li>
          </ul>
          <p>
            A quick cross-check: <code>Resolve-DnsName test.&lt;INTERNAL_ZONE&gt;</code> succeeds while plain{" "}
            <code>nslookup test.&lt;INTERNAL_ZONE&gt;</code> fails, showing the name resolves only when routed to the
            internal resolver. For proof on the wire, <code>pktmon filter add -p 53</code> and{" "}
            <code>pktmon start --etw -m real-time</code> show the query leaving for{" "}
            <code>&lt;RESOLVER_IP&gt;:53</code>.
          </p>
          <Callout kind="warn" title="Windows gotchas">
            <ul>
              <li>
                <code>nslookup</code> bypasses the NRPT: it queries the adapter's DNS directly, so the rule looks
                ignored. Verify with <code>Resolve-DnsName</code>.
              </li>
              <li>
                Per-adapter encrypted DNS (DoH), or a VPN client that enforces its own resolver, can bypass the
                NRPT. Turn those off on the adapter if a rule seems ignored.
              </li>
              <li>
                The effective policy may show <code>QueryPolicy : QueryIPv6Only</code> as a default value. It is not
                actually enforced (A records resolve fine); look into it only if IPv4 lookups for the zone fail.
              </li>
            </ul>
          </Callout>

          <h3 id="split-dns-macos">macOS</h3>
          <CodeBlock
            code={`sudo mkdir -p /etc/resolver
printf 'nameserver <RESOLVER_IP>\\n' | sudo tee /etc/resolver/<INTERNAL_ZONE>`}
          />

          <h3 id="split-dns-linux">Linux with systemd-resolved</h3>
          <p>
            Set the resolver on the tunnel interface, not on the link facing the network, and route only the
            zone to it. <code>&lt;TUN_IFACE&gt;</code> is the name the client logs once the tunnel is up, as in{" "}
            <code>TUN device: tun0</code>; the kernel picks it, so it can differ.
          </p>
          <CodeBlock
            code={`sudo resolvectl dns <TUN_IFACE> <RESOLVER_IP>
sudo resolvectl domain <TUN_IFACE> '~<INTERNAL_ZONE>'`}
          />
          <p>
            The leading <code>~</code> makes it a routing-only domain, so only that zone goes to the internal
            resolver and every other lookup stays on your usual one. The settings last only as long as the
            interface, and the client creates a new one each time the tunnel comes up — after a restart and
            after an automatic reconnect — so apply them again each time it logs{" "}
            <code>VPN tunnel established!</code>.
          </p>

          <h3>iOS and Android</h3>
          <p>
            The mobile apps are the exception, because the OS leaves no other way. The iOS app applies split DNS
            in the tunnel itself, with match domains in the profile; see{" "}
            <a href="/ezvpn/apple">The macOS and iOS app</a>. Android has no per-domain DNS for VPNs at all, so the
            Android app forwards the match domains' queries through a forwarder inside the tunnel; see{" "}
            <a href="/ezvpn/android">The Android app</a>.
          </p>
          <p>
            iroh's address lookup, which finds the server by endpoint ID, is unrelated to any of this: it is not
            DNS for the VPN.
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
            If the server uses its own relays, the client needs the <strong>same full list</strong>: with custom
            relays there is no address lookup, and the relay URLs the client attaches to the connection are the
            only way to reach the server, which can be homed on any of them and moves between them when one fails.
          </p>
          <CodeBlock
            code={`sudo ezvpn client start -c vpn_client.toml \\
  --relay-url https://relay1.example.com \\
  --relay-url https://relay2.example.com`}
          />
          <ul>
            <li>
              <code>--relay-token</code> (<code>relay_auth_token</code>) is the shared bearer token of a private
              relay deployment; it must match the server's and the relays'.
            </li>
            <li>
              <code>--relay-quic-addr-discovery false</code> (<code>relay_quic_addr_discovery = false</code>) is for
              relays behind a Cloudflare Tunnel or another HTTP-only front, set the same as on the server;
              otherwise each start waits up to 3 seconds for it.
            </li>
            <li>
              Both are valid only with custom relays. Each relay is probed at startup; the client starts as long
              as one comes online, and leaves a relay that did not out for the rest of the session.
            </li>
          </ul>
          <p>
            How relays, failover, and address lookup work is in{" "}
            <a href="/ezvpn/server#relays">Relays and address lookup</a>.
          </p>
        </>
      ),
    },
    {
      id: "reference",
      title: "Command reference",
      body: (
        <>
          <h3>
            <code>ezvpn client start</code>
          </h3>
          <Table
            head={["Option", "Config setting", "What it does"]}
            rows={[
              [<code>-c, --config &lt;FILE&gt;</code>, "—", "Read settings from this config file."],
              [
                <code>--default-config</code>,
                "—",
                <>
                  Read <code>vpn_client.toml</code> from the system config directory.
                </>,
              ],
              [
                <code>-n, --server-node-id &lt;ID&gt;</code>,
                <code>[iroh] server_node_id</code>,
                "The server's endpoint ID. Required.",
              ],
              [
                <code>--auth-key-file &lt;PATH&gt;</code>,
                <code>[auth] auth_key_file</code>,
                <>
                  The key file from <code>flexaccess-keys generate-auth-key</code>.
                </>,
              ],
              [
                <code>--auth-key &lt;SECRET&gt;</code>,
                "—",
                <>
                  Inline secret (<code>ed25519-sec:…</code>), instead of a file; visible in the process list.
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
                "Bearer token for the custom relays.",
              ],
              [
                <code>--relay-quic-addr-discovery &lt;BOOL&gt;</code>,
                <code>[iroh] relay_quic_addr_discovery</code>,
                <>
                  Whether the custom relays serve QUIC address discovery, all or none. Default <code>true</code>.
                </>,
              ],
              [
                <code>--exclude-direct-path &lt;CIDR&gt;</code>,
                <code>[iroh] exclude_direct_paths</code>,
                "Keep the tunnel off direct paths to server addresses in this network when another path exists. Repeatable.",
              ],
              [<code>--auto-reconnect</code>, <code>auto_reconnect = true</code>, "Reconnect even if the config turns it off."],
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
                  Instance name for the lock and control endpoint. Default <code>default</code>.
                </>,
              ],
              [
                <code>--daemon</code>,
                "—",
                <>
                  Fork into the background (Linux and macOS); see{" "}
                  <a href="/ezvpn/service#foreground-or-daemon">Run it as a service</a>.
                </>,
              ],
              [
                <code>--congestion-control</code>, "—",
                <>
                  Testing knob; see <a href="/ezvpn/server#reference">Testing knobs</a>.
                </>,
              ],
              [
                <code>--congestion-initial-window</code>, "—",
                <>
                  Testing knob; see <a href="/ezvpn/server#reference">Testing knobs</a>.
                </>,
              ],
            ]}
          />
          <h3>Other client commands</h3>
          <Table
            head={["Command", "Options"]}
            rows={[
              [<code>ezvpn client status</code>, <><code>--instance &lt;NAME&gt;</code>, <code>--json</code></>],
              [<code>ezvpn client stop</code>, <><code>--instance &lt;NAME&gt;</code>, <code>--json</code>. Linux and macOS.</>],
              [<code>ezvpn client list</code>, <code>--json</code>],
            ]}
          />
        </>
      ),
    },
  ],
};

export default text;
