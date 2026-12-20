import {
  AppWindow,
  Network,
  Server,
  ShieldCheck,
  Waypoints,
} from "lucide-react";
import { CodeBlock } from "../../components/code-block";
import { FlowDiagram } from "../../components/diagrams";
import type { GuideText } from "../types";
import { Callout, Steps, Table, Ui } from "../visuals";

/**
 * flextunnel next to a split-tunnel VPN, ezvpn or another, where only one VPN
 * runs at a time. What it says about paths comes from flextunnel's
 * docs/architecture.md ("Direct paths kept off"), the iroh fork's
 * socket/path_exclusion.rs, and ezvpn's docs/Architecture.md ("Underlay Bypass
 * Routes") and docs/Android-App.md; keep them in step. The settings themselves
 * are documented in each client's own guide, which this page links to.
 */
const text: GuideText = {
  intro: (
    <>
      A phone usually runs one VPN at a time, and each ezvpn app connects one
      profile at a time, so a VPN gives a device one server's networks.
      flextunnel isn't a VPN: it has no VPN profile, no network interface and no
      routes of its own. It is an ordinary app that listens on the device's own
      loopback, so it runs while a VPN holds the slot, and one session reaches
      any number of servers. This guide sets the two side by side: the VPN,
      ezvpn or another, as a split tunnel to one site, and flextunnel to the
      others. It covers who carries what, how to divide the routes, the path
      flextunnel's own connection takes around the VPN, and why a full tunnel is
      a different case. It assumes a flextunnel server at each further site (
      <a href="/flextunnel/server">on Linux</a>, or{" "}
      <a href="/flextunnel/desktop#server">the desktop app</a> on macOS and
      Windows) and a client on the device: the <a href="/flextunnel/cli">CLI</a>
      , the <a href="/flextunnel/desktop">macOS and Windows app</a>, the{" "}
      <a href="/flextunnel/ios">iOS app</a> or the{" "}
      <a href="/flextunnel/android">Android app</a>.
    </>
  ),
  sections: [
    {
      id: "one-vpn",
      title: "Where only one VPN runs",
      body: (
        <>
          <Table
            head={["Where", "What holds the one slot"]}
            rows={[
              [
                "iPhone and iPad",
                "iOS runs one VPN at a time: turning on another turns the first off. Managed devices can also give chosen apps a per-app VPN.",
              ],
              [
                "Android",
                "One VPN app is active at a time in each user or work profile, and an always-on VPN keeps the slot. A VPN app can cover only chosen apps.",
              ],
              [
                "The ezvpn apps",
                <>
                  The <a href="/ezvpn/apple#connect">macOS and iOS app</a>, the{" "}
                  <a href="/ezvpn/windows#connect">Windows app</a> and the{" "}
                  <a href="/ezvpn/android">Android app</a> connect one profile
                  at a time, so one server's networks. A server that is a{" "}
                  <a href="/ezvpn/site-gateway">gateway</a> can route several.
                </>,
              ],
              [
                "A VPN you don't manage",
                "A work VPN that has to stay on, or a VPN client that won't share the computer with a second one.",
              ],
            ]}
          />
          <p>
            The examples on this page take the common case: a VPN for the whole
            device, as a split tunnel that covers every app and lets traffic off
            its routes out over the device's own network. Its site is one LAN
            here, reached through the routing table, for every app. flextunnel
            adds the other sites on top, app by app, without asking the system
            for anything a VPN needs:
          </p>
          <FlowDiagram
            label="The VPN in the device's one VPN slot: any app sends to an address on the VPN's routes, the routing table hands it to the VPN, which carries it to the site LAN."
            items={[
              {
                kind: "node",
                icon: AppWindow,
                title: "any app",
                sub: "any protocol",
              },
              { kind: "link", label: "routing table" },
              {
                kind: "node",
                icon: ShieldCheck,
                title: "the VPN",
                sub: "the one slot",
              },
              { kind: "link", label: "split tunnel", style: "tunnel" },
              {
                kind: "node",
                icon: Network,
                title: "home LAN",
                sub: "192.168.1.0/24",
              },
            ]}
          />
          <FlowDiagram
            label="flextunnel beside it: the apps you point at its proxy or a forwarded port on 127.0.0.1 are carried over QUIC to the flextunnel server of the office or of the lab, which connects to the service."
            items={[
              {
                kind: "node",
                icon: AppWindow,
                title: "apps you point at it",
                sub: "TCP",
              },
              { kind: "link", label: "127.0.0.1" },
              {
                kind: "node",
                icon: Waypoints,
                title: "flextunnel",
                sub: "no VPN slot",
                accent: true,
              },
              { kind: "link", label: "QUIC", style: "tunnel" },
              {
                kind: "node",
                icon: Server,
                title: "flextunnel servers",
                sub: "office · lab",
              },
            ]}
            footnote="Both run at once. The examples on this page use this setup: a VPN to home, and flextunnel destinations named office and lab."
          />
          <p>
            The ezvpn CLI is not limited this way: it runs{" "}
            <a href="/ezvpn/cli#instances">several clients on one host</a>, one
            per server. Everything below applies there too when the two are used
            together.
          </p>
          <p>
            A VPN that covers only some apps, a per-app VPN or one in a work
            profile, changes the results below. A request that flextunnel's
            proxy connects directly leaves from the flextunnel app, so it goes
            through such a VPN only if the VPN covers flextunnel too: a work VPN
            that covers the browser alone does not carry the browser's requests
            through the proxy. And an Android VPN set to block connections
            without VPN can block the traffic that goes around it, flextunnel's
            own connections among it.
          </p>
        </>
      ),
    },
    {
      id: "who-carries-what",
      title: "Who carries what",
      body: (
        <>
          <p>
            The VPN works through the routing table: every app it covers, any
            protocol, for the prefixes it routes. flextunnel works per app: only
            what you point at its proxy, a forwarded port or, on iOS, its in-app
            browser, and only TCP. With the VPN routing{" "}
            <code>192.168.1.0/24</code> to home, and flextunnel routing{" "}
            <code>*.corp.example</code> and <code>10.20.0.0/16</code> to office:
          </p>
          <Table
            head={["A request from", "To", "Carried by"]}
            rows={[
              [
                "Any app",
                <>
                  <code>192.168.1.20</code>, over TCP, UDP or ping
                </>,
                "The VPN: the address is on its routes.",
              ],
              [
                "An app on flextunnel's proxy",
                <>
                  <code>wiki.corp.example</code> or <code>10.20.3.4</code>
                </>,
                "flextunnel, to office: the office server resolves the name and connects.",
              ],
              [
                "An app on a forwarded port",
                <>
                  <code>127.0.0.1:2222</code>, forwarded to lab's port 22
                </>,
                "flextunnel, to lab. Loopback never enters a VPN.",
              ],
              [
                "An app on flextunnel's proxy",
                <>
                  <code>192.168.1.20</code>
                </>,
                "The VPN. No destination routes it, so the proxy connects directly from the device, and the routing table sends that to the VPN.",
              ],
              [
                "An app on flextunnel's proxy",
                <>
                  <code>example.com</code>
                </>,
                "Neither: the proxy connects directly, over the device's own network.",
              ],
              [
                "An app that is not on the proxy",
                <>
                  <code>wiki.corp.example</code>
                </>,
                "Nothing. The VPN has no route to office, and the name does not resolve on the device.",
              ],
            ]}
          />
          <p>
            So a browser that sends everything to flextunnel's proxy still
            reaches the VPN's site: a request on no destination's route leaves
            the proxy as an ordinary connection from the device and follows the
            routing table like any other. A port forward is the exception: its
            target has to be on a destination's route, and it is refused
            otherwise.
          </p>
        </>
      ),
    },
    {
      id: "routes",
      title: "Divide the routes",
      body: (
        <>
          <p>
            Nothing in the VPN's configuration changes for flextunnel, and there
            is nothing to exclude: flextunnel adds no routes to the device. What
            you decide is which site each one reaches.
          </p>
          <ul>
            <li>
              <strong>The VPN's routes</strong> hold the private prefixes of the
              site in the VPN slot, and nothing wider. In ezvpn these are a
              profile's routes, or <code>--route</code> on the{" "}
              <a href="/ezvpn/cli#split-tunnel">CLI</a>.
            </li>
            <li>
              <strong>Each flextunnel destination</strong> holds the names and
              ranges of one further site, as <code>routed_domains</code> and{" "}
              <code>routed_cidrs</code> (see{" "}
              <a href="/flextunnel/config#client-routing">
                The client picks the destination
              </a>
              ). The server at that site must route them too.
            </li>
            <li>
              <strong>A range on both</strong> is not an error, but it splits by
              app: apps on the proxy reach it through flextunnel, every other
              app through the VPN. When both lead to the same site that is
              harmless. When they are two sites, the same address is two
              different machines depending on the app, so use names for one of
              them, as below.
            </li>
          </ul>
          <h3 id="same-numbers">Two sites numbered alike</h3>
          <p>
            Home and the lab are both on <code>192.168.1.0/24</code>. A VPN can
            route that range to one of them only, and ezvpn{" "}
            <a href="/ezvpn/cli#overlap">stands by</a> while a route overlaps
            the network the device is on. flextunnel connects from its server,
            so the lab needs no range on the device at all: reach its hosts by
            names that the lab's server resolves, or that it maps itself with{" "}
            <a href="/flextunnel/config#host-aliases">host aliases</a>.
          </p>
          <CodeBlock
            title="server.toml (lab)"
            code={`routed_domains = ["*.lab.example"]

[host_aliases]
"nas.lab.example"     = "192.168.1.50"
"printer.lab.example" = "192.168.1.60"`}
          />
          <CodeBlock
            title="client.toml"
            code={`[[destinations]]
name               = "lab"
server_node_id     = "LAB_ENDPOINT_ID"
server_fingerprint = "LAB_KEY_FINGERPRINT"
routed_domains     = ["*.lab.example"]`}
          />
          <p>
            <code>nas.lab.example</code> through the proxy is then the lab's{" "}
            <code>192.168.1.50</code>, while <code>192.168.1.50</code> itself
            stays the VPN's, at home. The lab server's own services need no
            alias: <code>lab.localhost.flextunnel.internal</code> is that
            machine's loopback, as long as the server leaves{" "}
            <a href="/flextunnel/config#server-config">
              <code>allow_implicit_loopback</code>
            </a>{" "}
            at its default, on; in the macOS and Windows app's server, that is{" "}
            <a href="/flextunnel/desktop#server-reach">
              <Ui>Loopback</Ui>
            </a>
            .
          </p>
          <h3 id="names">Names and DNS</h3>
          <p>
            flextunnel resolves a routed name on the server, so it needs no DNS
            setting on the device and does not touch the VPN's. Send it the
            name, not an address: <code>socks5h://</code> with SOCKS5, as in{" "}
            <a href="/flextunnel/proxy#resolve-on-the-server">
              Let the server resolve names
            </a>
            . The VPN's own DNS, such as ezvpn's{" "}
            <a href="/ezvpn/cli#split-dns">split DNS</a>, keeps answering for
            the VPN's site, for every app. A name on no destination's route is
            resolved by the device, VPN DNS included, before the proxy connects
            it directly. Keep a domain on one of them: if{" "}
            <code>corp.example</code> is a match domain of the VPN and a routed
            domain of flextunnel, apps on the proxy and apps off it get
            different answers.
          </p>
        </>
      ),
    },
    {
      id: "set-up",
      title: "Set it up",
      body: (
        <>
          <Steps>
            <li>
              <p>
                <strong>Keep the VPN a split tunnel.</strong> Route the private
                prefixes of its site, such as <code>192.168.1.0/24</code>, and
                not <code>0.0.0.0/0</code> or <code>::/0</code>.{" "}
                <a href="#full-tunnel">A full tunnel</a> is a different case.
              </p>
            </li>
            <li>
              <p>
                <strong>Run a flextunnel server at each further site</strong>,
                and authorize the device's key on each:{" "}
                <a href="/flextunnel/server">a server on Linux</a>, or{" "}
                <a href="/flextunnel/desktop#server">the desktop app</a>. A
                flextunnel server needs no open port and no root, so it runs on
                any machine at the site that stays on.
              </p>
            </li>
            <li>
              <p>
                <strong>Add one destination per server</strong> on the device,
                with that site's routes. On the command line:
              </p>
              <CodeBlock
                title="client.toml"
                code={`socks_port    = 1080
http_port     = 8080
auth_key_file = "~/.config/flextunnel/client.key"

[[destinations]]
name               = "office"
server_node_id     = "OFFICE_ENDPOINT_ID"
server_fingerprint = "OFFICE_KEY_FINGERPRINT"
routed_domains     = ["*.corp.example"]
routed_cidrs       = ["10.20.0.0/16"]

[[destinations]]
name               = "lab"
server_node_id     = "LAB_ENDPOINT_ID"
server_fingerprint = "LAB_KEY_FINGERPRINT"
routed_domains     = ["*.lab.example"]

[[forwards]]
local_port  = 2222
remote_host = "lab.localhost.flextunnel.internal"
remote_port = 22`}
              />
              <p>
                In the apps these are a destination's fields: in the{" "}
                <a href="/flextunnel/desktop#destinations">
                  macOS and Windows app
                </a>
                , the <a href="/flextunnel/ios#destinations">iOS app</a> and the{" "}
                <a href="/flextunnel/android#setup">Android app</a>.
              </p>
            </li>
            <li>
              <p>
                <strong>Point apps at flextunnel</strong>, and leave the rest to
                the VPN:
              </p>
              <Table
                head={["On", "flextunnel's sites", "The VPN's site"]}
                rows={[
                  [
                    "iPhone and iPad",
                    <>
                      One mode per session: <Ui>Browse the web</Ui>, the app's{" "}
                      <a href="/flextunnel/ios#browse">in-app browser</a>, or{" "}
                      <Ui>Forward ports</Ui>,{" "}
                      <a href="/flextunnel/ios#port-forwarding">
                        port forwards
                      </a>{" "}
                      for SSH and RDP apps, with{" "}
                      <a href="/flextunnel/ios#keep-alive">
                        Keep alive in background
                      </a>{" "}
                      while you use them
                    </>,
                    "Safari and every other app",
                  ],
                  [
                    "Android",
                    <>
                      The SOCKS5 proxy on <code>127.0.0.1</code>, from{" "}
                      <a href="/flextunnel/android#firefox-foxyproxy">
                        Firefox with FoxyProxy
                      </a>{" "}
                      and other apps, and port forwards
                    </>,
                    "Every app, the proxied ones included",
                  ],
                  [
                    "macOS and Windows",
                    <>
                      The app's{" "}
                      <a href="/flextunnel/desktop#proxies">proxies</a> and{" "}
                      <a href="/flextunnel/desktop#port-forwards">
                        port forwards
                      </a>
                    </>,
                    "Every app, the proxied ones included",
                  ],
                  [
                    "Command line",
                    <>
                      <code>socks5h://127.0.0.1:1080</code>, the HTTP proxy on{" "}
                      <code>127.0.0.1:8080</code> and the forward on{" "}
                      <code>127.0.0.1:2222</code>: see{" "}
                      <a href="/flextunnel/proxy">
                        Use the proxy from your apps
                      </a>
                    </>,
                    "Every app, the proxied ones included",
                  ],
                ]}
              />
            </li>
            <li>
              <p>
                <strong>Start both, in either order.</strong> Neither waits for
                the other, and flextunnel's session keeps running while the VPN
                connects, disconnects or switches profile. Then{" "}
                <a href="#check">check the paths</a>.
              </p>
            </li>
          </Steps>
        </>
      ),
    },
    {
      id: "own-connection",
      title: "Where flextunnel's own connection goes",
      body: (
        <>
          <p>
            flextunnel's connection to a server is traffic of the device like
            any other: a connection to a relay, and direct paths over UDP to the
            server when hole punching finds one (see{" "}
            <a href="/connection">How a connection is made</a>). Next to a split
            tunnel both stay outside the VPN, each for its own reason.
          </p>
          <h3 id="relay-connection">The relay connection</h3>
          <p>
            The relay connection goes wherever the device routes the relay's
            address, and flextunnel never keeps it off a path. A public relay,
            one of the defaults or <a href="/relays/self-hosting">your own</a>,
            is on none of a split tunnel's private prefixes, so it is reached
            outside the VPN. Two things change that:
          </p>
          <ul>
            <li>
              <strong>A VPN route that covers the relay's address.</strong> A
              VPN that routes public ranges, or a relay of your own that the
              device reaches at a private address on the VPN's site, puts the
              relay connection inside the VPN, and it stops when the VPN does.
              Use a relay the device reaches without the VPN.
            </li>
            <li>
              <strong>ezvpn's bypass routes.</strong> When an ezvpn route covers
              a public address of a relay that ezvpn itself uses, ezvpn routes
              that one address around its tunnel, for every app on the device
              (see{" "}
              <a href="/ezvpn/cli#bypass-routes">
                Bypass routes for the tunnel's own traffic
              </a>
              ). With the same relays in both tools, flextunnel's relay
              connection then stays outside as well, as long as the relay still
              has the address ezvpn resolved when it connected. A split tunnel
              of private prefixes has no bypass routes at all, and a private
              address is never bypassed.
            </li>
          </ul>
          <h3 id="direct-paths">Direct paths</h3>
          <p>
            flextunnel keeps its connections off direct paths through another
            VPN, on by default on both ends. This matters when a flextunnel
            server is at the VPN's own site, with an address inside the VPN's
            routes: flextunnel does not take the path through the VPN, where it
            would be a tunnel inside a tunnel. It takes another direct path, or
            the relay. So a flextunnel connection does not depend on the VPN
            being up.
          </p>
          <Table
            head={["Client", "Where the setting is"]}
            rows={[
              [
                "Command line",
                <>
                  <code>exclude_vpn_paths</code> and{" "}
                  <code>exclude_direct_paths</code>:{" "}
                  <a href="/flextunnel/config#other-vpns">Other VPNs</a>
                </>,
              ],
              [
                "macOS and Windows app",
                <>
                  <Ui>DIRECT PATHS</Ui> on the <Ui>Proxy & forwards</Ui> pane:{" "}
                  <a href="/flextunnel/desktop#direct-paths">
                    Other VPNs on this computer
                  </a>
                </>,
              ],
              [
                "iOS app",
                <>
                  <Ui>Keep connections off other VPNs</Ui> under{" "}
                  <Ui>This device</Ui>:{" "}
                  <a href="/flextunnel/ios#direct-paths">
                    Other VPNs on this device
                  </a>
                </>,
              ],
              [
                "Android app",
                <>
                  <Ui>Other VPNs</Ui> in{" "}
                  <a href="/flextunnel/android#settings">Settings</a>
                </>,
              ],
            ]}
          />
          <ul>
            <li>
              <strong>Leave it on</strong> next to a split tunnel. ezvpn,
              WireGuard, Tailscale, OpenVPN in tun mode and IPsec are recognized
              by their tunnel interfaces.
            </li>
            <li>
              <strong>Name the network</strong> of a VPN that is not recognized
              (ZeroTier, OpenVPN in tap mode, an IPsec tunnel whose interface
              has no address) in <code>exclude_direct_paths</code>, or the apps'
              excluded networks.
            </li>
            <li>
              <strong>Turn it off, on both ends,</strong> only when a server can
              be reached through the VPN alone and you want the direct path
              inside it. Left on, that connection still works, through the
              relay.
            </li>
          </ul>
          <h3 id="server-side">On the server's side</h3>
          <p>
            A flextunnel server applies the same default, so on a machine that
            is also on a VPN, or that runs the ezvpn server, it does not offer
            its VPN address as a direct path. Each end keeps only itself off, so
            set both ends alike. An ezvpn server and a flextunnel server run on
            one machine, and <a href="/relays">one relay</a> serves both.
          </p>
        </>
      ),
    },
    {
      id: "full-tunnel",
      title: "Why a split tunnel, not a full tunnel",
      body: (
        <>
          <p>
            With a split tunnel, the paths above are the same on every device.
            With a full tunnel they depend on the VPN, the system and the relays
            in use, which is why this guide stops at a split tunnel.
          </p>
          <ul>
            <li>
              <strong>Most of it leaves through the VPN.</strong> A full-tunnel
              VPN carries the device's default route for each address family it
              tunnels, so flextunnel's relay connection and its direct paths in
              that family run inside it: a tunnel inside a tunnel, with the
              VPN's overhead and packet size, interrupted whenever the VPN
              drops. flextunnel does not keep itself off such a VPN, since there
              is no other way out. A VPN that tunnels IPv4 alone leaves IPv6
              paths outside it.
            </li>
            <li>
              <strong>The server sees the VPN's exit, not the device.</strong>{" "}
              Whether a direct path forms then depends on the VPN's exit network
              instead of the device's own.
            </li>
            <li>
              <strong>ezvpn's full tunnel adds its bypass routes.</strong> To
              keep its own connection out of itself, ezvpn routes the addresses
              of its relays and the public addresses of its server around the
              tunnel, for every app on the device. It takes the relays'
              addresses when it connects, and the Apple app takes its server's
              then too. A flextunnel that uses the same relays, at the same
              addresses, then reaches the relay outside the tunnel while its
              direct paths go through it; with other relays, the relay
              connection goes through the tunnel too. A direct path to a
              flextunnel server on the ezvpn server's machine, at that same
              public address, goes around the tunnel as well. The ezvpn Android
              app takes only itself off the VPN instead, so there every other
              app's traffic to those addresses stays in the tunnel.
            </li>
          </ul>
          <p>
            flextunnel still connects under a full tunnel, as any app that uses
            the internet does. But which path a connection is on, and whether it
            survives the VPN reconnecting, changes from one setup to the next.
            For the two side by side with the same paths everywhere, route the
            private prefixes you need. ezvpn's own full tunnel is in{" "}
            <a href="/ezvpn/cli#full-tunnel">Full tunnel (experimental)</a>.
          </p>
        </>
      ),
    },
    {
      id: "check",
      title: "Check the paths",
      body: (
        <>
          <p>With the VPN connected and a destination in use:</p>
          <ul>
            <li>
              <strong>flextunnel's path.</strong>{" "}
              <code>flextunnel client status</code>, or <kbd>p</kbd> in the{" "}
              <a href="/flextunnel/cli#control-panel">control panel</a>, lists a
              destination's connection paths, direct or relay, and which is in
              use. The apps show the same under a destination's connection path.
              To tell whether a direct path is inside the VPN, check its address
              against the routes in effect: it is outside when it is on none of
              the VPN's routes, in an address family the VPN does not carry, or
              on a host route around the tunnel, such as ezvpn's bypass routes.
            </li>
            <li>
              <strong>What flextunnel keeps off.</strong> The client's log says
              it each time a destination connects, and a server's at start:
            </li>
          </ul>
          <CodeBlock
            code="direct paths through other VPNs are kept off"
            wrap
            noCopy
          />
          <ul>
            <li>
              <strong>ezvpn's bypass routes.</strong>{" "}
              <code>ezvpn client status</code> and the apps' status views list
              them. Next to a split tunnel of private prefixes the list is
              empty.
            </li>
          </ul>
          <Table
            head={["What you see", "What it means"]}
            rows={[
              [
                "A destination stays on the relay though its server is at the VPN's site",
                <>
                  Expected: the direct path through the VPN is kept off, and no
                  other direct path formed. Nothing is wrong. To use the path
                  inside the VPN, turn the setting off{" "}
                  <a href="#direct-paths">on both ends</a>.
                </>,
              ],
              [
                "flextunnel's destinations drop when the VPN connects or disconnects",
                <>
                  A VPN route covers the relay's address, or the VPN is a full
                  tunnel. See <a href="#relay-connection">the relay</a> and{" "}
                  <a href="#full-tunnel">full tunnels</a>.
                </>,
              ],
              [
                "An address reaches one machine in a proxied app and another elsewhere",
                <>
                  The range is on a flextunnel destination and on the VPN, for
                  two sites. <a href="#same-numbers">Use names</a> for one.
                </>,
              ],
              [
                "An app can't reach a flextunnel site",
                "It is not on the proxy or a forwarded port. The VPN does not route that site, so only apps pointed at flextunnel reach it.",
              ],
              [
                "UDP or ping to a flextunnel site fails",
                <>
                  flextunnel carries TCP. For any protocol, put that site in the
                  VPN's slot: that is what{" "}
                  <a href="/ezvpn">the network layer</a> is for.
                </>,
              ],
            ]}
          />
          <Callout kind="note" title="The proxy has no password">
            <p>
              Any app on the device can use flextunnel's proxy and forwards
              while the session is on, with or without the VPN. Keep each
              destination's routes to what you need there.
            </p>
          </Callout>
        </>
      ),
    },
  ],
};

export default text;
