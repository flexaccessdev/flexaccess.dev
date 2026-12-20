import { GITHUB_ORG_URL } from "../data";
import type { GuideText } from "./types";
import { Table } from "./visuals";

/**
 * What ezvpn and flextunnel share, one feature per section: what it does, what
 * each layer does with it, and where it is set. Sourced from flexaccess-iroh
 * (its README and docs/), the flexaccessdev forks of iroh and noq, and each
 * product's own settings; keep them in step. The home page's "Common features"
 * cards (`commonFeatures` in src/data.ts) link to these section ids.
 */
const features: GuideText = {
  intro: (
    <p>
      ezvpn, the network layer, and flextunnel, the app layer, connect the same
      way: both are built on one shared transport crate, flexaccess-iroh, and on
      flexaccessdev's forks of iroh and its QUIC stack, noq. So what comes from
      that foundation works the same in both: the same relays, the same keys,
      the same encryption, the same settings. Here is each feature once, with
      what each layer adds and where it is set.
    </p>
  ),
  sections: [
    {
      id: "no-open-port",
      title: "No open port on the server",
      body: (
        <>
          <p>
            A server dials out to a relay and stays reachable through it, so it
            runs behind NAT or CGNAT with no public IP, no inbound port and no
            port forwarding. Clients dial it by its endpoint ID, a stable name
            made from its identity key, not by an address, so the server can
            move between networks without its clients noticing.
          </p>
          <ul>
            <li>
              ezvpn: a server gives a whole subnet to its clients this way.
            </li>
            <li>
              flextunnel: a server reaches the TCP services its clients ask for
              this way, without root.
            </li>
          </ul>
          <p>
            Step by step in <a href="/connection">How a connection is made</a>.
          </p>
        </>
      ),
    },
    {
      id: "nat-traversal",
      title: "Direct paths through NAT",
      body: (
        <>
          <p>
            Through the relay, the two ends punch holes in their NATs and move
            to a direct path when one opens. A connection can start relayed and
            go direct later, and it moves to a better path when the network
            changes. Both tools show which path a connection is on:{" "}
            <code>ezvpn client status</code> and the ezvpn apps' connection
            path; flextunnel's status pages, its live panel and the apps'
            connection path.
          </p>
        </>
      ),
    },
    {
      id: "relays",
      title: "The public relays, or your own",
      body: (
        <>
          <p>
            With nothing configured, both tools use the public iroh relays and
            find the server by endpoint ID. Give them relays of your own and
            they use only those, with nothing published to or looked up from a
            public service. One relay is enough; with two or more, a server that
            loses its relay moves to another in place, keeping its endpoint ID.
            Each tool checks every relay as it starts and names the ones that
            don't connect.
          </p>
          <p>
            All of it in <a href="/relays">Relays</a>.
          </p>
        </>
      ),
    },
    {
      id: "self-hosted-relays",
      title: "Self-hosted relays, even with no open port",
      body: (
        <>
          <p>
            <code>iroh-relay</code> runs on a machine of your own, with its own
            TLS or behind a Cloudflare Tunnel. Behind a tunnel it needs no
            public IP and no open port either, so the relay can run on the
            server's own machine: the server reaches it at{" "}
            <code>localhost</code>, and clients at the tunnel's HTTPS address.
            One relay serves both tools.
          </p>
          <p>
            Set up in <a href="/relays/self-hosting">Self-host a relay</a>.
          </p>
        </>
      ),
    },
    {
      id: "relay-token",
      title: "A private relay token",
      body: (
        <p>
          A relay of your own can require a shared token, so that only your
          servers and clients use it. Every tool sends it on each relay
          connection, and only over TLS or to a relay on the same machine; a
          token with any other relay URL is refused at startup. Each tool's
          startup check proves the token works. See{" "}
          <a href="/relays#relay-token">A private relay token</a>.
        </p>
      ),
    },
    {
      id: "relay-health",
      title: "Relay health at a glance",
      body: (
        <p>
          With relays of your own, the status views of both tools, the CLIs and
          the apps alike, list each relay and whether it is up, next to the path
          a connection is on. See{" "}
          <a href="/relays#relay-health">Relay health in the status views</a>.
        </p>
      ),
    },
    {
      id: "direct-path-exclusion",
      title: "Keep the tunnel off another VPN",
      body: (
        <>
          <p>
            When a client and a server are both on another VPN, such as
            Tailscale or a WireGuard network, the direct path through it often
            looks the fastest, and the tunnel would run inside the other VPN.
            Both tools can keep a connection off chosen networks' direct paths
            and take another path, or the relay.
          </p>
          <Table
            head={[
              <span className="sr-only">What is compared</span>,
              "ezvpn",
              "flextunnel",
            ]}
            rows={[
              [
                "Networks to keep off",
                <>
                  <code>[iroh] exclude_direct_paths</code> or{" "}
                  <code>--exclude-direct-path</code> on a client
                </>,
                <>
                  <code>exclude_direct_paths</code> or{" "}
                  <code>--exclude-direct-path</code>, on the server and the
                  client
                </>,
              ],
              [
                "Other VPNs found on their own",
                "No: list their networks",
                <>
                  Yes, on by default (WireGuard, Tailscale, OpenVPN in tun mode,
                  IPsec); <code>exclude_vpn_paths = false</code> allows them
                </>,
              ],
            ]}
          />
          <p>
            Details in <a href="/ezvpn/cli#exclude-direct-path">ezvpn</a> and{" "}
            <a href="/flextunnel/config#other-vpns">flextunnel</a>. The two side
            by side on a device that runs one VPN at a time are in{" "}
            <a href="/flextunnel/with-a-vpn">
              Use flextunnel next to a split-tunnel VPN
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "post-quantum",
      title: "Post-quantum encryption, end to end",
      body: (
        <p>
          Every connection is QUIC with TLS 1.3 between the client and the
          server themselves, relayed or direct. The key exchange is ML-KEM-1024,
          a post-quantum algorithm, and a server accepts no other; traffic is
          AES-256-GCM. A relay forwards ciphertext. What the post-quantum
          cryptography covers, and what stays classical, is on{" "}
          <a href="/post-quantum">Post-quantum scope</a>.
        </p>
      ),
    },
    {
      id: "mutual-auth",
      title: "Both ends prove their keys",
      body: (
        <p>
          Before any traffic, the server proves its ML-DSA-87 key and the client
          checks it against the fingerprint it pinned; only then does the client
          prove its own key, which the server checks against the clients it has
          authorized. Each proof is bound to its connection. Both tools use one
          key format, so the same <code>flexaccess-keys</code> commands make
          keys for either. See <a href="/keys">Keys</a>.
        </p>
      ),
    },
    {
      id: "local-network",
      title: "Servers on the local network",
      body: (
        <p>
          flextunnel also finds servers on the local network over mDNS, so a
          client on the same LAN as its server learns its local address there,
          with the public relays and with your own. ezvpn doesn't use mDNS, and
          neither does the flextunnel iOS app. See{" "}
          <a href="/relays#local-network">
            Finding a server on the local network
          </a>
          .
        </p>
      ),
    },
    {
      id: "transport-tuning",
      title: "A transport tuned for tunnels",
      body: (
        <>
          <p>
            Both tools run on flexaccessdev's forks of{" "}
            <a href={`${GITHUB_ORG_URL}/iroh`}>iroh</a> and its QUIC stack,{" "}
            <a href={`${GITHUB_ORG_URL}/noq`}>noq</a>, which carry changes made
            for tunnel traffic ahead of upstream:
          </p>
          <ul>
            <li>
              Sending in batches, with the connection held for less time per
              send, for more throughput on Linux, macOS and Windows alike.
            </li>
            <li>
              Back-pressure on direct paths: when the network socket is full, a
              packet waits for room instead of being counted as sent and lost. A
              slow relay never holds up a direct path.
            </li>
            <li>
              Congestion control that keeps stale timings out of its estimates,
              so a busy link isn't mistaken for a slow one.
            </li>
            <li>
              ezvpn: packets are encrypted and sent on a task of their own, so a
              busy tunnel keeps both moving.
            </li>
            <li>
              flextunnel: each stream's receive window grows with how fast the
              app reads it, so a long download over a distant path isn't held to
              a fixed window.
            </li>
          </ul>
        </>
      ),
    },
  ],
};

export default features;
