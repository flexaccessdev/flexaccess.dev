import { CodeBlock } from "../components/code-block";
import { RelayTlsNote } from "./security";
import type { GuideText } from "./types";
import { Callout, Table, Ui } from "./visuals";

const IROH_DOCS =
  "https://github.com/flexaccessdev/flexaccess-iroh/blob/main/docs";

/**
 * Relays for both tools: the public ones or your own, and the settings that
 * go with them. Sourced from flexaccess-iroh's
 * docs/relays-and-address-lookup.md and relay-failover.md, and from each
 * product's own settings; keep them in step, and claim no more than they do.
 * Relay-only operation is a testing aid (ezvpn's `server start --relay-only`
 * is in its server guide) and stays off this page.
 */
const relays: GuideText = {
  intro: (
    <p>
      Every ezvpn and flextunnel connection starts through a relay, and stays on
      one when the two ends find no direct path. Both tools use the public iroh
      relays unless you give them your own. The relay layer is shared, so the
      same relays serve both tools, and they behave the same in each.
    </p>
  ),
  sections: [
    {
      id: "what-a-relay-does",
      title: "What a relay does",
      body: (
        <>
          <p>
            A server keeps an outbound connection open to one relay, its{" "}
            <em>home relay</em>. A client reaches the server through that relay
            first, and through it the two ends coordinate hole punching. When a
            direct path opens, traffic moves to it; when none does, which is
            usual behind symmetric NAT or on networks that block UDP, the relay
            keeps forwarding.
          </p>
          <ul>
            <li>
              A relay forwards ciphertext. The connection is encrypted end to
              end between the client and the server, so a relay sees connection
              metadata, never plaintext (see{" "}
              <a href="/post-quantum#relays">what a relay can see</a>).
            </li>
            <li>
              Relays don't talk to each other. A client reaches a server only
              through a relay the server is connected to, which is why both ends
              need the same relays.
            </li>
            <li>
              A relay always carries the traffic of peers that find no direct
              path. Size a relay of your own for that traffic, not only for
              setting up connections.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "default-relays",
      title: "The public relays",
      body: (
        <>
          <p>
            With no relay settings, both ends use the public iroh relays run by
            n0, and nothing needs configuring. The server publishes which relay
            it is on through iroh's{" "}
            <a href="https://docs.iroh.computer/concepts/address-lookup">
              address lookup
            </a>
            , and a client finds it there by endpoint ID. If the server's relay
            goes away, the server moves to another public relay and publishes
            again, and clients find it there.
          </p>
          <p>
            Only an endpoint with a lasting identity, a server, publishes. A
            client that only dials out looks servers up and never announces
            itself. The public relays limit the rate of what they carry, so they
            suit setting up connections and light traffic better than a tunnel
            that stays relayed.
          </p>
        </>
      ),
    },
    {
      id: "custom-relays",
      title: "Relays of your own",
      body: (
        <>
          <p>
            Give a server one or more relay URLs and it uses only those relays.
            Address lookup turns off with them: nothing is published to, or
            looked up from, a public service, so a deployment on relays of its
            own contacts no public iroh infrastructure at all. A client then
            finds the server by trying every relay it is configured with.
          </p>
          <ul>
            <li>
              <strong>One relay is enough.</strong> The server logs a warning
              about reduced redundancy, and there is nothing to fail over to.
            </li>
            <li>
              <strong>
                Give every client the same full list as the server.
              </strong>{" "}
              A client that lists only some of the server's relays reaches it
              only while the server's home relay is one of them. The one case
              where the URLs differ is a{" "}
              <a href="#relay-on-this-machine">
                relay on the server's own machine
              </a>
              .
            </li>
            <li>
              To run a relay, see{" "}
              <a href="/relays/self-hosting">Self-host a relay</a>.
            </li>
          </ul>
          <h3 id="failover">Failover between relays</h3>
          <p>
            With two or more relays, a server that loses its home relay moves to
            another one in place, keeping its endpoint ID: within about 30
            seconds when the relay goes offline, and after a minute when the
            relay is up but no longer connects. Connections with a direct path
            carry on; one that ran only through the lost relay times out, and
            its client dials again. Once the lost relay connects again, the
            server puts it back in its list.
          </p>
        </>
      ),
    },
    {
      id: "startup",
      title: "What happens at startup",
      body: (
        <>
          <p>
            A server or client with relays of its own checks each one on its own
            as it starts, in parallel with coming online:
          </p>
          <ul>
            <li>
              A relay that fails its check is named in a warning and set aside,
              unless it is the last one. A server tries it again later and puts
              it back once it connects; a client leaves it out until it
              restarts.
            </li>
            <li>
              The process refuses to start when no relay passes, or when it is
              still not online about 10 seconds after starting or after a relay
              was last set aside. A timeout does not by itself mean that every
              relay failed: read the warnings above it.
            </li>
            <li>
              A dead backup relay is loud at startup but not fatal, so watch the
              log: a list that is only half up has no failover left.
            </li>
          </ul>
          <p>
            Because the relay token rides each relay connection, this check also
            proves the token: a relay that refuses it never comes online.
          </p>
        </>
      ),
    },
    {
      id: "relay-token",
      title: "A private relay token",
      body: (
        <>
          <p>
            A relay of your own can require a shared token, so that only your
            servers and clients use it. Set the same token on the relay (see{" "}
            <a href="/relays/self-hosting#relay-access-token">
              Relay access token
            </a>
            ), on the server, and on every client. Each relay connection sends
            it as an <code>Authorization: Bearer</code> header.
          </p>
          <ul>
            <li>
              A token goes only with relays of your own. Set without relay URLs,
              it is a configuration error, so the public relays never receive
              one.
            </li>
            <li>
              It never crosses a network unencrypted. With a token set, every
              relay URL must be <code>https://</code> or <code>wss://</code>, or{" "}
              <code>http://</code> or <code>ws://</code> on this machine (a
              loopback address or <code>localhost</code>); anything else is
              refused at startup. A plain <code>http://</code> relay on another
              machine works only without a token.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "relay-on-this-machine",
      title: "A relay on the server's machine",
      body: (
        <>
          <p>
            Some networks leave a relay as the only path: a carrier-grade NAT
            that defeats hole punching, say, with no machine on a public address
            to host a relay. There the relay can run on the server's own
            machine, published through a{" "}
            <a href="/relays/self-hosting#cloudflare-tunnel">
              Cloudflare Tunnel
            </a>
            . Neither the relay nor the server needs an inbound port:{" "}
            <code>cloudflared</code> dials out to Cloudflare, and the server
            dials the relay at <code>localhost</code>, so its leg never leaves
            the machine. Clients dial the tunnel's <code>https://</code>{" "}
            address, and both sides send the same token.
          </p>
          <ul>
            <li>
              The two URLs name one relay, so the clients still find the server
              through it. The port is the relay's <code>http_bind_addr</code>,
              which the tunnel forwards to.
            </li>
            <li>
              Require the token on the relay: through the tunnel it is reachable
              from anywhere. If the relay sets <code>relay_urls</code>, list
              both URLs there.
            </li>
            <li>
              Turn <a href="#quic-address-discovery">QUIC address discovery</a>{" "}
              off on both ends: a relay behind a Cloudflare Tunnel doesn't serve
              it.
            </li>
            <li>
              Relayed traffic then runs through Cloudflare, still end-to-end
              encrypted between client and server. A direct path still takes
              over whenever the NATs allow one.
            </li>
          </ul>
          <p>
            Each tool's server guide has the config for both ends:{" "}
            <a href="/ezvpn/server#relay-on-this-machine">ezvpn</a> and{" "}
            <a href="/flextunnel/server#relay-on-this-machine">flextunnel</a>.
          </p>
        </>
      ),
    },
    {
      id: "quic-address-discovery",
      title: "QUIC address discovery",
      body: (
        <>
          <p>
            A relay can also tell an endpoint its public address over UDP port
            7842, one of the signals hole punching uses. Each endpoint asks its
            relays for it as it starts, and a relay with nothing on that port
            holds the start up by up to 3 seconds while the question times out.
          </p>
          <ul>
            <li>
              It is on by default, and the public relays serve it. With relays
              of your own, it is one setting for all of them.
            </li>
            <li>
              Turn it off for relays behind a Cloudflare Tunnel or another
              HTTP-only front, which never serve it. A relay serves it only when
              it terminates TLS itself, has it enabled, and has UDP 7842
              reachable.
            </li>
            <li>
              Leaving it off costs a signal for hole punching, not the
              connection: direct paths are still found.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "relay-tls",
      title: "HTTPS relays need post-quantum TLS",
      body: (
        <p>
          <RelayTlsNote />
        </p>
      ),
    },
    {
      id: "relay-health",
      title: "Relay health in the status views",
      body: (
        <>
          <p>
            With relays of your own, each tool's status views list them and
            whether each is up: <code>ezvpn client status</code> and the ezvpn
            apps' connection path, and flextunnel's status pages, its live
            panel, and the apps' connection path. The CLIs and most apps check a
            relay's <code>/healthz</code> page when you open the view; the ezvpn
            Apple app reports what its running connection has seen of each
            relay.
          </p>
          <Callout title="Up is not the same as admitted">
            A relay's <code>/healthz</code> page needs no token, so a relay
            shown as up may still refuse yours. The startup check is what proves
            the token.
          </Callout>
        </>
      ),
    },
    {
      id: "local-network",
      title: "Finding a server on the local network",
      body: (
        <>
          <p>
            flextunnel also finds servers on the local network over mDNS, with
            the public relays and with your own. A server announces itself; a
            client looks servers up but never announces itself, so it doesn't
            tell every network it joins which relay it uses. The flextunnel iOS
            app doesn't use mDNS. ezvpn doesn't use mDNS: its clients find the
            server through its relays.
          </p>
          <p>
            An mDNS announcement is unauthenticated and reaches everyone on the
            local network, and it carries the server's endpoint ID, its
            addresses and its home relay. What a client finds over it is an
            address and nothing more: the connection it then makes is the same
            authenticated, encrypted connection as any other (see{" "}
            <a href="/post-quantum#mdns">mDNS on the local network</a>).
          </p>
        </>
      ),
    },
    {
      id: "settings",
      title: "The settings in each tool",
      body: (
        <>
          <p>
            Both tools take the same settings. Set them on the server and on
            every client.
          </p>
          <Table
            head={["Setting", "ezvpn", "flextunnel"]}
            rows={[
              [
                "Relay URLs",
                <>
                  <code>[iroh] relay_urls</code>; on a client also{" "}
                  <code>--relay-url</code>; the apps' <Ui>Relay URLs</Ui> (
                  <Ui>Custom relay URLs</Ui> on Windows)
                </>,
                <>
                  <code>relay_urls</code> (also per destination),{" "}
                  <code>--relay-url</code>; the apps' <Ui>Relay URLs</Ui> (
                  <Ui>Relays</Ui> on Android)
                </>,
              ],
              [
                "Relay token",
                <>
                  <code>[iroh] relay_auth_token</code>; on a client also{" "}
                  <code>--relay-token</code>; the apps' <Ui>Relay token</Ui>
                </>,
                <>
                  <code>relay_auth_token</code>, <code>--relay-auth-token</code>
                  ; the apps' <Ui>Relay auth token</Ui>
                </>,
              ],
              [
                "QUIC address discovery",
                <>
                  <code>[iroh] relay_quic_addr_discovery</code>; on a client
                  also <code>--relay-quic-addr-discovery</code>; the apps'{" "}
                  <Ui>QUIC address discovery</Ui>
                </>,
                <>
                  <code>relay_quic_addr_discovery</code>,{" "}
                  <code>--relay-quic-addr-discovery</code>; the apps'{" "}
                  <Ui>QUIC discovery</Ui> (desktop),{" "}
                  <Ui>Relays serve QUIC address discovery</Ui> (iOS),{" "}
                  <Ui>QUIC address discovery</Ui> (Android)
                </>,
              ],
            ]}
          />
          <p>
            Each tool's guides show them in place:{" "}
            <a href="/ezvpn/server#relays">ezvpn server</a>,{" "}
            <a href="/ezvpn/cli">ezvpn CLI</a>,{" "}
            <a href="/flextunnel/server#relays">flextunnel server</a>,{" "}
            <a href="/flextunnel/config#relays">flextunnel configuration</a>.
          </p>
          <CodeBlock
            title="Relays of your own, in either tool's config"
            code={`relay_urls                = ["https://relay-a.example.com", "https://relay-b.example.com"]
relay_auth_token          = "shared-relay-secret"   # optional
# relay_quic_addr_discovery = false                 # relays behind an HTTP-only front`}
          />
          <p>
            In ezvpn these go under <code>[iroh]</code>; in flextunnel at the
            top of the file, or in a client's <code>[[destinations]]</code>{" "}
            entry for one server.
          </p>
        </>
      ),
    },
    {
      id: "design",
      title: "Design notes",
      body: (
        <p>
          How the relay layer is built, for those working on it, is in
          flexaccess-iroh's design notes:{" "}
          <a href={`${IROH_DOCS}/relays-and-address-lookup.md`}>
            relays and address lookup
          </a>
          , <a href={`${IROH_DOCS}/relay-failover.md`}>home-relay failover</a>{" "}
          and{" "}
          <a href={`${IROH_DOCS}/nat-traversal-and-transport.md`}>
            NAT traversal by NAT type
          </a>
          .
        </p>
      ),
    },
  ],
};

export default relays;
