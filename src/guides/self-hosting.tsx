import { CodeBlock } from "../components/code-block";
import type { GuideText } from "./types";
import { Callout, Table } from "./visuals";

const IROH_DOCS =
  "https://github.com/flexaccessdev/flexaccess-iroh/blob/main/docs";

/**
 * Running an iroh relay of your own for ezvpn and flextunnel. Sourced from
 * flexaccess-iroh's docs/self-hosting.md and iroh-relay-connection-trace.md;
 * keep them in step, and claim no more than they do. The repo keeps the
 * checks that need a flexaccess-iroh or tunnel-rs checkout; this page checks a
 * relay with curl, openssl and the tools themselves.
 */
const selfHosting: GuideText = {
  intro: (
    <p>
      Run an iroh relay of your own and point ezvpn and flextunnel at it. One
      relay serves both tools. With relays of your own, a deployment needs no
      public iroh infrastructure at all: no address lookup service, no public
      relays. One relay is enough; two or more give a server something to fail
      over to (see <a href="/relays">Relays</a>).
    </p>
  ),
  sections: [
    {
      id: "choose",
      title: "Choose a setup",
      body: (
        <>
          <Table
            head={["Setup", "What it needs", "What you get"]}
            rows={[
              [
                <a href="#local-relay">Local relay</a>,
                "Nothing: plain HTTP on one port",
                "Testing on one machine or a LAN. No relay token across a network.",
              ],
              [
                <a href="#tls">Relay with its own TLS</a>,
                "A public address, a certificate, TCP 80 and 443 and UDP 7842 open",
                "The fullest setup: it serves QUIC address discovery, which helps hole punching.",
              ],
              [
                <a href="#cloudflare-tunnel">Behind a Cloudflare Tunnel</a>,
                "Outbound connections only: no public IP, no open port, no certificate",
                "The simplest public relay. Relayed traffic runs through Cloudflare; no QUIC address discovery.",
              ],
            ]}
          />
          <p>
            Every setup runs <code>iroh-relay</code>, installed with Rust's{" "}
            <code>cargo</code>:
          </p>
          <CodeBlock code="cargo install iroh-relay --features server" />
        </>
      ),
    },
    {
      id: "local-relay",
      title: "A local relay for testing",
      body: (
        <>
          <CodeBlock code="iroh-relay --dev   # plain HTTP on http://localhost:3340" />
          <ul>
            <li>
              <code>--dev</code> serves the relay over plain HTTP on port 3340
              and starts a metrics server on 9090. If 9090 is taken (by Cockpit,
              say), turn metrics off with <code>enable_metrics = false</code> in
              a config file, or move them with{" "}
              <code>metrics_bind_addr = "127.0.0.1:9099"</code>.
            </li>
            <li>
              It serves no QUIC address discovery, so set{" "}
              <code>relay_quic_addr_discovery = false</code> on both ends, or
              each start waits out a 3-second probe.
            </li>
            <li>
              A relay token goes to a plain-HTTP relay only on the same machine
              (<code>localhost</code> or a loopback address). Across a network,
              use a plain-HTTP relay without a token, or give it TLS.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "tls",
      title: "A relay with its own TLS",
      body: (
        <>
          <p>
            A relay that terminates TLS itself serves HTTP on 80, HTTPS on 443,
            and QUIC address discovery on UDP 7842:
          </p>
          <CodeBlock
            title="relay.toml"
            code={`# Top-level settings first: below a table header such as [tls], a line is
# read as part of that table and ignored.

# Every public URL clients dial this relay at.
relay_urls = ["https://relay.example.com/"]

enable_quic_addr_discovery = true

# Require a token (see "Relay access token" below).
access.shared_token = ["<the output of: openssl rand -base64 32>"]

[tls]
cert_mode = "Manual"
manual_cert_path = "/etc/letsencrypt/live/relay.example.com/fullchain.pem"
manual_key_path = "/etc/letsencrypt/live/relay.example.com/privkey.pem"

# Or let the relay get its own certificate from Let's Encrypt:
# [tls]
# cert_mode = "LetsEncrypt"
# hostname = "relay.example.com"
# contact = "admin@example.com"   # required: the ACME account's email`}
          />
          <CodeBlock code="iroh-relay --config-path relay.toml   # -c for short" />
          <ul>
            <li>
              Keep UDP 7842 reachable from where clients run. Every endpoint
              asks its relays for its public address there; relays that don't
              answer can hold each start up by 3 seconds.
            </li>
            <li>
              QUIC address discovery is one setting for all of a deployment's
              relays. Mixing this setup with relays behind a Cloudflare Tunnel
              means either paying that wait for the tunnelled ones or turning
              discovery off for all.
            </li>
          </ul>
          <h3 id="post-quantum-tls">Post-quantum TLS</h3>
          <p>
            ezvpn and flextunnel reach an <code>https://</code> relay only over
            TLS 1.3 with a post-quantum key exchange, X25519MLKEM768 or
            ML-KEM-1024, and an AES-GCM cipher suite. They offer no classical
            key exchange to fall back to. <code>iroh-relay</code> 1.7.0 or later
            serving its own TLS offers X25519MLKEM768 by default. A proxy in
            front of the relay limited to TLS 1.2 or to classical key exchange
            fails every client's handshake, while <code>curl</code> and a
            browser still get through. Check what a client gets with OpenSSL 3.5
            or later:
          </p>
          <CodeBlock
            code={`openssl s_client -connect relay.example.com:443 -tls1_3 \\
  -groups MLKEM1024:X25519MLKEM768 \\
  -ciphersuites TLS_AES_256_GCM_SHA384:TLS_AES_128_GCM_SHA256 </dev/null 2>/dev/null \\
  | grep 'Negotiated TLS1.3 group'      # Negotiated TLS1.3 group: X25519MLKEM768`}
          />
          <p>
            A relay that fails this shows up in the tools at startup as{" "}
            <code>did not come online within …: no home relay selected</code>.
          </p>
        </>
      ),
    },
    {
      id: "cloudflare-tunnel",
      title: "A relay behind a Cloudflare Tunnel",
      body: (
        <>
          <p>
            Without a certificate or an open port, run the relay over plain HTTP
            on one TCP port and let a Cloudflare Tunnel terminate TLS at
            Cloudflare's edge. The relay's machine needs only outbound
            connections: no public IP, no port 443, no UDP. Any Cloudflare plan
            works, and so do quick and named tunnels.
          </p>
          <CodeBlock
            title="relay.toml"
            code={`# Plain HTTP on 3340. Must match the tunnel's ingress and the relay URL
# the server and clients use. Leaving out [tls] serves everything over HTTP.
http_bind_addr = "[::]:3340"

# The metrics server defaults to 9090 and often collides with other
# services; turn it off, or keep it on an address the tunnel doesn't expose.
enable_metrics = false

# Every URL clients dial this relay at.
relay_urls = ["https://relay.example.com/"]

# Require a token: through the tunnel the relay is reachable from anywhere.
access.shared_token = ["<the output of: openssl rand -base64 32>"]`}
          />
          <CodeBlock code="iroh-relay -c relay.toml" />
          <p>
            Point the tunnel's ingress at <code>http://localhost:3340</code>.
            With a tunnel managed in the Cloudflare dashboard, that is one line
            there. For a locally managed tunnel:
          </p>
          <CodeBlock
            title="~/.cloudflared/config.yml"
            code={`tunnel: <tunnel-uuid>
credentials-file: /root/.cloudflared/<tunnel-uuid>.json

ingress:
  - hostname: relay.example.com
    service: http://localhost:3340
  - service: http_status:404`}
          />
          <CodeBlock
            code={`cloudflared tunnel --post-quantum run <tunnel-name>
# or, for a tunnel managed in the dashboard:
cloudflared tunnel --post-quantum run --token <token>`}
          />
          <ul>
            <li>
              Clients' TLS ends at Cloudflare's edge, which speaks
              X25519MLKEM768, so this setup meets the tools' TLS requirement
              with any <code>iroh-relay</code> behind it.{" "}
              <code>--post-quantum</code> keeps the leg from{" "}
              <code>cloudflared</code> to Cloudflare post-quantum too; the last
              leg, to the relay, is plain HTTP on the same machine.
            </li>
            <li>
              Set <code>relay_quic_addr_discovery = false</code> on the server
              and its clients: the relay serves no QUIC address discovery.
            </li>
            <li>
              All relayed traffic runs through Cloudflare, still encrypted end
              to end between client and server. For the most direct connections,
              use a <a href="#tls">relay with its own TLS</a>.
            </li>
            <li>
              The relay can run on the server's own machine, where the server
              reaches it at <code>http://localhost:3340</code> (see{" "}
              <a href="/relays#relay-on-this-machine">
                A relay on the server's machine
              </a>
              ). List that URL in the relay's <code>relay_urls</code> too.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "relay-access-token",
      title: "Relay access token",
      body: (
        <>
          <p>
            For a relay others can reach, require a shared token so that only
            your servers and clients use it. Generate a unique one: a guessable
            or copied token is no access control at all.
          </p>
          <CodeBlock code="openssl rand -base64 32" />
          <p>
            Put it in the relay's config, at the top of the file with the other
            top-level settings. Below a table header such as <code>[tls]</code>{" "}
            it would be read as part of that table and ignored, and the relay
            would admit everyone:
          </p>
          <CodeBlock
            title="relay.toml"
            code={`access.shared_token = ["<the generated token>"]`}
          />
          <p>
            Or keep the token out of the file with an environment variable. The
            relay reads it only when the config asks for a shared token, so
            leave an empty list in the file; without the variable, the relay
            then refuses to start:
          </p>
          <CodeBlock
            title="relay.toml"
            code={`access.shared_token = []   # the token comes from IROH_RELAY_ACCESS_TOKEN`}
          />
          <CodeBlock code='IROH_RELAY_ACCESS_TOKEN="<the generated token>" iroh-relay -c relay.toml' />
          <ul>
            <li>
              The variable takes precedence over the list in the file and sets
              one token.
            </li>
            <li>
              The relay refuses to start with no token or an empty one, so a
              mistake fails loudly instead of turning access control off. A
              relay with no <code>access</code> setting at all admits everyone.
            </li>
            <li>
              To rotate, list both the old and the new token in the config, move
              the servers and clients over, then drop the old one.
            </li>
            <li>
              Set the same token on the server and every client (see{" "}
              <a href="/relays#relay-token">A private relay token</a>). It goes
              only to <code>https://</code> or <code>wss://</code> relay URLs,
              or to <code>http://</code> and <code>ws://</code> ones on the same
              machine.
            </li>
          </ul>
          <Callout title="Endpoint ID allowlists">
            <code>iroh-relay</code> can also allow or deny endpoints by ID (
            <code>access.allowlist</code>, <code>access.denylist</code>). ezvpn
            and flextunnel clients get a new endpoint ID every run, so an
            allowlist would refuse them; keep it for pinning a known set of
            servers or blocking one endpoint. Who may connect is decided by each
            tool's client keys, and who may use the relay by the token.
          </Callout>
        </>
      ),
    },
    {
      id: "relay-urls",
      title: "The relay's own URLs",
      body: (
        <>
          <p>
            A client signs the relay's challenge together with the URL it
            dialed, so that a malicious relay can't replay the signature to
            another. The relay accepts the signature only for a URL in its{" "}
            <code>relay_urls</code>. List every URL clients dial, at the top of
            the file:
          </p>
          <CodeBlock
            title="relay.toml"
            code={`relay_urls = ["https://relay.example.com/", "http://localhost:3340/"]`}
          />
          <ul>
            <li>
              URLs are compared by scheme, host, port and path:{" "}
              <code>wss://</code> equals <code>https://</code>, and case, a
              trailing slash or a default port make no difference. A second
              hostname, another port and a path prefix each need an entry.{" "}
              <code>localhost</code> and <code>127.0.0.1</code> are different
              entries.
            </li>
            <li>
              A relay with its own TLS and <code>tls.hostname</code> derives the
              list itself; set it whenever clients dial another hostname or
              port. A relay behind a Cloudflare Tunnel has no hostname of its
              own, so set it there.
            </li>
            <li>
              A client whose URL is not listed is refused, and the tools report{" "}
              <code>
                authentication denied by the relay (signature invalid)
              </code>
              . A refused token reads <code>not authorized</code> instead.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "use-it",
      title: "Point the tools at it",
      body: (
        <>
          <p>
            Set the relay's URL, and its token if it has one, on the server and
            on every client. The settings and where they go in each tool are in{" "}
            <a href="/relays#settings">Relays: the settings in each tool</a>.
          </p>
          <CodeBlock
            title="vpn_server.toml (ezvpn)"
            code={`[iroh]
relay_urls       = ["https://relay.example.com"]
relay_auth_token = "<the generated token>"`}
          />
          <CodeBlock
            title="server.toml (flextunnel)"
            code={`relay_urls       = ["https://relay.example.com"]
relay_auth_token = "<the generated token>"`}
          />
        </>
      ),
    },
    {
      id: "verify",
      title: "Check a relay",
      body: (
        <>
          <h3 id="verify-up">Is it up?</h3>
          <CodeBlock code="curl https://relay.example.com/healthz" />
          <p>
            The health page needs no token, so it shows that the relay is up and
            reachable, nothing more.
          </p>
          <h3 id="verify-upgrade">Does it accept a relay connection?</h3>
          <p>
            A relay connection starts as a WebSocket upgrade. This request makes
            the same one a client does; <code>--no-alpn</code> matches the
            client, which offers no HTTP/2:
          </p>
          <CodeBlock
            code={`curl -v --no-alpn \\
  -H "Connection: Upgrade" \\
  -H "Upgrade: websocket" \\
  -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" \\
  -H "Sec-WebSocket-Version: 13" \\
  -H "Sec-WebSocket-Protocol: iroh-relay-v3, iroh-relay-v2, iroh-relay-v1" \\
  -H "Authorization: Bearer $IROH_RELAY_TOKEN" \\
  https://relay.example.com/relay`}
          />
          <ul>
            <li>
              Expect <code>101 Switching Protocols</code>, with the protocol the
              relay picked in <code>sec-websocket-protocol</code>:{" "}
              <code>iroh-relay-v3</code> when it has relay URLs.
            </li>
            <li>
              A bare <code>curl https://relay.example.com/relay</code> returns{" "}
              <code>400 Bad Request</code>. That is the relay answering a
              request that isn't a WebSocket upgrade, not a proxy problem.
            </li>
            <li>
              A <code>101</code> does not mean the token was accepted. The relay
              answers before it checks the token, and drops a connection with
              the wrong one a moment later.
            </li>
          </ul>
          <h3 id="verify-token">Does it take the token?</h3>
          <p>
            Start a server with the relay and the token. Each tool checks every
            relay as it starts, token included: a relay that refuses the token
            never comes online, is named in a warning, and the server refuses to
            start when no relay accepts it. So a server that comes online is the
            real token check. Then connect a client and open its status (
            <code>ezvpn client status</code>, or flextunnel's{" "}
            <a href="/flextunnel/cli#status-pages">status pages</a>): it lists
            the relay, and with no direct path between the two machines, the
            connection runs through it.
          </p>
          <h3 id="relay-log">Errors in the relay's log</h3>
          <p>
            Behind <code>cloudflared</code>, the relay may log{" "}
            <code>
              failed to handle connection error=Connection did not reach
              established state within timeout
            </code>
            . While servers come online and clients connect, these are
            connections that never finished their upgrade (probes, scanners,
            half-open proxy sockets) and can be ignored. If they persist and
            clients fail to come online, check the token and the upgrade request
            above.
          </p>
        </>
      ),
    },
    {
      id: "design",
      title: "Design notes",
      body: (
        <p>
          How the tools connect to a relay, call by call, and the checks that
          need a flexaccess-iroh checkout, are in{" "}
          <a href={`${IROH_DOCS}/iroh-relay-connection-trace.md`}>
            the relay connection trace
          </a>{" "}
          and{" "}
          <a href={`${IROH_DOCS}/self-hosting.md`}>
            flexaccess-iroh's self-hosting notes
          </a>
          .
        </p>
      ),
    },
  ],
};

export default selfHosting;
