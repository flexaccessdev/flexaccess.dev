import type { CSSProperties } from "react";
import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/ezvpn";

/* ------------------------------------------------------------------ */
/* Diagram: the forward path through the gateway, and the two ways a   */
/* reply finds its way back to it. Colours come from the site's theme  */
/* tokens, so it follows light and dark mode.                          */
/* ------------------------------------------------------------------ */

const box: CSSProperties = { fill: "var(--surface)", stroke: "var(--line-strong)", strokeWidth: 1.5 };
const serverBox: CSSProperties = { fill: "var(--surface-2)", stroke: "var(--accent)", strokeWidth: 1.5 };
const name: CSSProperties = { fill: "var(--ink)", fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 600 };
const addr: CSSProperties = { fill: "var(--ink-soft)", fontSize: 11.5 };
const heading: CSSProperties = { fill: "var(--ink)", fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 600 };
const note: CSSProperties = { fill: "var(--ink-soft)", fontSize: 11 };
const tunnel: CSSProperties = { stroke: "var(--accent)", strokeWidth: 3, fill: "none" };
const lan: CSSProperties = { stroke: "var(--ink-soft)", strokeWidth: 1.5, fill: "none" };
const reply: CSSProperties = { stroke: "var(--accent)", strokeWidth: 1.5, strokeDasharray: "5 4", fill: "none" };

/** One row of client, gateway, and LAN device, `y` being the top of the boxes. */
function row(y: number) {
  return (
    <>
      <rect x="16" y={y} width="150" height="60" rx="10" style={box} />
      <text x="91" y={y + 25} textAnchor="middle" style={name}>
        client
      </text>
      <text x="91" y={y + 45} textAnchor="middle" style={addr}>
        10.0.0.2
      </text>

      <rect x="300" y={y} width="180" height="60" rx="10" style={serverBox} />
      <text x="390" y={y + 25} textAnchor="middle" style={name}>
        ezvpn server
      </text>
      <text x="390" y={y + 45} textAnchor="middle" style={addr}>
        10.0.0.1 · 192.168.1.10
      </text>

      <rect x="604" y={y} width="140" height="60" rx="10" style={box} />
      <text x="674" y={y + 25} textAnchor="middle" style={name}>
        LAN device
      </text>
      <text x="674" y={y + 45} textAnchor="middle" style={addr}>
        192.168.1.20
      </text>

      <line x1="166" y1={y + 30} x2="300" y2={y + 30} style={tunnel} />
      <text x="233" y={y - 8} textAnchor="middle" style={note}>
        QUIC tunnel
      </text>
    </>
  );
}

const gatewayDiagram = (
  <figure className="still">
    <div style={{ overflowX: "auto" }}>
      <svg
        viewBox="0 0 760 372"
        role="img"
        aria-labelledby="gateway-diagram-title"
        style={{ display: "block", width: "100%", minWidth: 600, height: "auto", fontFamily: "var(--font-mono)" }}
      >
        <title id="gateway-diagram-title">
          A client at 10.0.0.2 reaches the LAN device 192.168.1.20 through the ezvpn server, which forwards the
          packet onto the LAN. The reply gets back to the server in one of two ways: with NAT, the server rewrote
          the source to its own LAN address 192.168.1.10, so the device replies to the server directly; with a
          route, the device replies to 10.0.0.2 through the LAN router, which has a route for 10.0.0.0/24 via
          192.168.1.10.
        </title>
        <defs>
          <marker id="gw-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" style={{ fill: "var(--ink-soft)" }} />
          </marker>
          <marker id="gw-arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" style={{ fill: "var(--accent)" }} />
          </marker>
        </defs>

        {/* A: NAT on the server */}
        <text x="16" y="20" style={heading}>
          A · NAT on the server
        </text>
        {row(44)}
        <line x1="480" y1="64" x2="600" y2="64" style={lan} markerEnd="url(#gw-arrow)" />
        <line x1="604" y1="86" x2="484" y2="86" style={reply} markerEnd="url(#gw-arrow-accent)" />
        <text x="542" y="126" textAnchor="middle" style={note}>
          source rewritten to 192.168.1.10
        </text>
        <text x="542" y="142" textAnchor="middle" style={note}>
          the reply comes straight back
        </text>

        <line x1="16" y1="166" x2="744" y2="166" style={{ stroke: "var(--line-strong)", strokeWidth: 1 }} />

        {/* B: a route on the LAN router */}
        <text x="16" y="194" style={heading}>
          B · a route on the LAN router, no NAT
        </text>
        {row(218)}
        <line x1="480" y1="248" x2="600" y2="248" style={lan} markerEnd="url(#gw-arrow)" />
        <rect x="455" y="306" width="200" height="52" rx="10" style={box} />
        <text x="555" y="327" textAnchor="middle" style={name}>
          LAN router
        </text>
        <text x="555" y="346" textAnchor="middle" style={addr}>
          10.0.0.0/24 → 192.168.1.10
        </text>
        <path d="M 674 278 V 332 H 659" style={reply} markerEnd="url(#gw-arrow-accent)" />
        <path d="M 455 332 H 390 V 282" style={reply} markerEnd="url(#gw-arrow-accent)" />
        <text x="16" y="318" style={note}>
          the device sees 10.0.0.2 and replies
        </text>
        <text x="16" y="334" style={note}>
          through its router, which sends it on
        </text>
        <text x="16" y="350" style={note}>
          to the server
        </text>
      </svg>
    </div>
    <figcaption>
      The client routes <code>192.168.1.0/24</code> into the tunnel and the server forwards it onto its LAN. A
      reply addressed to the client's VPN address has to reach the server again: by NAT (A) or by a route (B).
    </figcaption>
  </figure>
);

const text: GuideText = {
  intro: (
    <>
      Turn the host that runs the ezvpn server into a gateway, so remote clients reach every device on its
      network at the address it already has: <code>192.168.1.20</code> on the LAN is still{" "}
      <code>192.168.1.20</code> from the client. The devices behind it install nothing. None of this is needed
      when clients only reach the server host itself at its VPN address — that traffic is never forwarded.
    </>
  ),
  sections: [
    {
      id: "how-it-works",
      title: "How it works",
      body: (
        <>
          <p>
            A client routes the site's prefix into the tunnel. The server host takes the packet off its TUN
            device and forwards it onto the LAN like any router would. The device's reply is addressed to the
            client's VPN address, and the one thing to arrange is that this reply finds its way back to the
            server host.
          </p>
          {gatewayDiagram}
          <p>
            ezvpn configures none of this. Forwarding, firewall, NAT, and routing stay with the OS, set once with
            its normal tools. The server host does not have to be the site's router: any always-on host on the
            LAN works. The examples are for a Linux server host, with these values:
          </p>
          <Table
            head={["Value", "Meaning"]}
            rows={[
              [<code>eth0</code>, "The server host's interface on the site's LAN."],
              [
                <code>tun0</code>,
                <>
                  The server's tunnel interface. The kernel picks the name, so use the one the server logs at
                  startup, as in <code>Created TUN device: tun0</code>.
                </>,
              ],
              [
                <code>10.0.0.0/24</code>,
                <>
                  The server config's <code>network</code>, the IPv4 VPN prefix.
                </>,
              ],
              [
                <code>fd00::/64</code>,
                <>
                  The server config's <code>network6</code>, the IPv6 VPN prefix.
                </>,
              ],
              [
                <code>192.168.1.0/24</code>,
                <>
                  The site's LAN, which clients route with <code>--route</code>.
                </>,
              ],
            ]}
          />
          <p>
            A Windows server host can be reached itself, at its VPN address, once its firewall allows the VPN
            prefix (see <a href="/ezvpn/service#windows-firewall">Windows Firewall</a>); making it a gateway to
            the rest of its network is not documented yet.
          </p>
        </>
      ),
    },
    {
      id: "forwarding",
      title: "1. Enable IP forwarding",
      body: (
        <>
          <CodeBlock
            code={`sudo sysctl -w net.ipv4.ip_forward=1
sudo sysctl -w net.ipv6.conf.all.forwarding=1`}
          />
          <p>
            Make them persist across reboots with a file in <code>/etc/sysctl.d/</code>:
          </p>
          <CodeBlock
            title="/etc/sysctl.d/99-ezvpn-gateway.conf"
            code={`net.ipv4.ip_forward = 1
net.ipv6.conf.all.forwarding = 1`}
          />
          <Callout kind="warn" title="IPv6 forwarding and router advertisements">
            <p>
              On Linux, turning on IPv6 forwarding makes the kernel stop accepting router advertisements. On a
              host whose kernel handles them (one configured with ifupdown, for example) and that gets its own
              IPv6 default route by SLAAC, that route is lost unless the interface keeps accepting them:
            </p>
            <CodeBlock code="sudo sysctl -w net.ipv6.conf.eth0.accept_ra=2" />
            <p>
              This does not apply where a network manager handles router advertisements in userspace:
              systemd-networkd, for one, sets the kernel's <code>accept_ra</code> to <code>0</code> and processes
              them itself.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "firewall",
      title: "2. Let forwarded traffic through",
      body: (
        <>
          <p>
            Turning forwarding on does not open the firewall. A host that filters routed traffic — UFW,
            firewalld, or a default-drop <code>FORWARD</code> policy — also needs a rule that lets the VPN prefix
            through to the LAN, and the replies back. NAT rules do not do this; netfilter filters forwarded
            packets separately. Match both interfaces and both prefixes, so the rules pass only tunnel-to-LAN
            traffic:
          </p>
          <CodeBlock
            code={`sudo iptables -A FORWARD -i tun0 -o eth0 -s 10.0.0.0/24 -d 192.168.1.0/24 -j ACCEPT
sudo iptables -A FORWARD -i eth0 -o tun0 -s 192.168.1.0/24 -d 10.0.0.0/24 \\
  -m conntrack --ctstate RELATED,ESTABLISHED -j ACCEPT`}
          />
          <p>
            The same applies to IPv6, with <code>ip6tables</code>: put the <code>network6</code> prefix in place
            of <code>10.0.0.0/24</code> and the site's IPv6 LAN prefix in place of <code>192.168.1.0/24</code>, in
            both rules. A host whose firewall forwards everything already can skip this step.
          </p>
        </>
      ),
    },
    {
      id: "return-path",
      title: "3. Give the VPN prefix a return path",
      body: (
        <>
          <p>
            Either hide the client's VPN address behind the server host (NAT), or tell the site where the VPN
            prefix lives (routing). The two can be mixed per address family: NAT for IPv4 and routing for IPv6
            is a common combination.
          </p>
          <h3 id="nat">NAT</h3>
          <p>
            The usual choice for IPv4. Devices on the LAN see each connection as coming from the server host, so
            their replies go straight back to it:
          </p>
          <CodeBlock code="sudo iptables -t nat -A POSTROUTING -s 10.0.0.0/24 -o eth0 -j MASQUERADE" />
          <p>
            The same works for IPv6, with <code>ip6tables</code> and the <code>network6</code> prefix.
          </p>
          <h3 id="routing">Routing, without NAT</h3>
          <p>
            Devices on the LAN see each client's real VPN address, so the site needs a route for the VPN prefix
            that points at the server host:
          </p>
          <ul>
            <li>If the server host is already the site's default router, nothing more is needed: replies come to it anyway.</li>
            <li>
              Otherwise add a static route for the VPN prefix on the site's router, with the server host as the
              next hop — <code>10.0.0.0/24</code> via <code>192.168.1.10</code> in the diagram.
            </li>
            <li>
              For IPv6, the server host can announce the route itself in a router advertisement, so nothing on
              the router changes. With <code>radvd</code>:
            </li>
          </ul>
          <CodeBlock
            title="/etc/radvd.conf on the ezvpn server host"
            code={`interface eth0 {
    AdvSendAdvert on;
    AdvDefaultLifetime 0;    # a route only: never the LAN's default router
    route fd00::/64 { };     # the server config's network6 prefix
};`}
          />
          <p>
            <code>AdvDefaultLifetime 0</code> matters: without it the server host also advertises itself as a
            default router for the whole LAN.
          </p>
          <Callout kind="note" title="Not every device takes an advertised route">
            <p>
              The route travels as an RFC 4191 Route Information Option, which only some devices pick up;{" "}
              <code>radvd</code>'s own example config calls it "not very widely supported". A Linux device whose
              kernel handles router advertisements ignores it unless its{" "}
              <code>net.ipv6.conf.&lt;interface&gt;.accept_ra_rt_info_max_plen</code> sysctl is at least the
              prefix length (<code>64</code> here), while systemd-networkd and NetworkManager handle router
              advertisements in userspace and accept the route by default. For devices that ignore it, add the
              static route on the site's router, or fall back to NAT.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "client-routes",
      title: "4. Route the site from the client",
      body: (
        <>
          <p>
            On each client, route the site's prefixes into the tunnel with <code>--route</code> and{" "}
            <code>--route6</code> (or <code>routes</code> and <code>routes6</code> in its config):
          </p>
          <CodeBlock
            code={`sudo ezvpn client start \\
  --server-node-id SERVER_ENDPOINT_ID \\
  --auth-key-file ./client.key \\
  --route 192.168.1.0/24 \\
  --route6 <SITE_IPV6_PREFIX>`}
          />
          <p>
            A device at <code>192.168.1.20</code> on the LAN is then <code>192.168.1.20</code> from the client. In
            the apps, add the same prefixes to the profile's routes. More on routes in{" "}
            <a href="/ezvpn/cli#split-tunnel">Connect with the CLI</a>.
          </p>
          <p>
            To resolve the site's internal names from a client, set up conditional forwarding to the site's
            resolver: see <a href="/ezvpn/cli#split-dns">Split DNS</a>.
          </p>
        </>
      ),
    },
    {
      id: "permanent-rules",
      title: "Leave the rules in place",
      body: (
        <>
          <p>
            Everything above can be permanent: <code>sysctl.d</code>, a persistent iptables or nftables config,
            or your distro's firewall service. The forwarding rules, the NAT rule, and the announced route all
            key on the VPN prefix, so they are inert while the tunnel is down. There are no up and down hooks to
            script, unlike the <code>PostUp</code>/<code>PostDown</code> pattern of <code>wg-quick</code>.
          </p>
          <p>Two kinds of rule you do not need:</p>
          <ul>
            <li>
              <strong>Keeping clients apart.</strong> The server drops packets between clients itself, before
              they reach the TUN device, even if a client widens its routes to cover the whole VPN prefix. See
              "Client Isolation" in <a href={`${REPO}/blob/main/docs/Architecture.md#client-isolation`}>Architecture</a>.
            </li>
            <li>
              <strong>Letting ezvpn in.</strong> There is no inbound port to open or allow: the connection comes
              up by NAT traversal or through a relay.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "lan-overlap",
      title: "When the client's LAN is numbered the same",
      body: (
        <>
          <p>
            A client refuses a route that overlaps the network it is sitting on, because routing its own LAN into
            the tunnel would cut it off from its local hosts. So a site LAN in a commonly used range —{" "}
            <code>192.168.1.0/24</code>, say — cannot be reached from another LAN numbered the same way. Details in{" "}
            <a href="/ezvpn/cli#overlap">Routes that overlap your network</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
