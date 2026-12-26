import type { CSSProperties, ReactNode } from "react";
import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { ConnectionSecurity } from "../security";
import { Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/flextunnel";
const repo = (path: string) => `${REPO}/blob/main/${path}`;

/* ------------------------------------------------------------------ */
/* How a request picks a destination.                                  */
/* ------------------------------------------------------------------ */

const box: CSSProperties = {
  fill: "var(--surface-2)",
  stroke: "var(--line-strong)",
  strokeWidth: 1.5,
};
const accentBox: CSSProperties = {
  fill: "var(--accent-tint)",
  stroke: "var(--accent)",
  strokeWidth: 1.5,
};
const dashedBox: CSSProperties = { ...box, strokeDasharray: "5 4" };
const line: CSSProperties = {
  fill: "none",
  stroke: "var(--ink-soft)",
  strokeWidth: 1.5,
};
const accentLine: CSSProperties = { ...line, stroke: "var(--accent)" };
const title: CSSProperties = {
  fill: "var(--ink)",
  fontFamily: "var(--font-mono)",
  fontSize: 14,
  fontWeight: 500,
};
const sub: CSSProperties = {
  fill: "var(--ink-soft)",
  fontFamily: "var(--font-mono)",
  fontSize: 11.5,
};
const note: CSSProperties = { ...sub, fill: "var(--accent-ink)" };

function node({
  x,
  y,
  w,
  h = 54,
  style = box,
  lines,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  style?: CSSProperties;
  lines: [string, ...string[]];
}) {
  const [head, ...rest] = lines;
  const cx = x + w / 2;
  const top = y + h / 2 - (rest.length * 15) / 2 + 5;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={9} style={style} />
      <text x={cx} y={top} textAnchor="middle" style={title}>
        {head}
      </text>
      {rest.map((text, index) => (
        <text
          key={text}
          x={cx}
          y={top + 16 * (index + 1)}
          textAnchor="middle"
          style={sub}
        >
          {text}
        </text>
      ))}
    </g>
  );
}

function arrow(d: string, accent = false) {
  return (
    <path
      d={d}
      style={accent ? accentLine : line}
      markerEnd={`url(#ft-route-${accent ? "accent" : "plain"})`}
    />
  );
}

const cols = [10, 170, 330];
const w = 140;

const routeDiagram = (
  <figure style={{ margin: "18px 0 24px" }}>
    <svg
      viewBox="0 0 480 600"
      width="100%"
      role="img"
      aria-label="How a request picks a destination: an app sends a host name to the client's local proxy; the most specific rule across all destinations picks one — here *.corp.example goes to the office destination and 10.0.0.0/8 to nas — and that destination's server checks the target against its own allowlist before connecting to it. A target no rule matches is connected directly from this device."
      style={{
        display: "block",
        maxWidth: "34rem",
        margin: "0 auto",
        height: "auto",
      }}
    >
      <defs>
        {(["plain", "accent"] as const).map((kind) => (
          <marker
            key={kind}
            id={`ft-route-${kind}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path
              d="M0,0 L10,5 L0,10 z"
              style={{
                fill: kind === "accent" ? "var(--accent)" : "var(--ink-soft)",
              }}
            />
          </marker>
        ))}
      </defs>

      {node({
        x: 150,
        y: 8,
        w: 180,
        lines: ["your app", "curl · browser · ssh"],
      })}
      {arrow("M240 62 L240 94")}
      <text x={252} y={84} style={sub}>
        host name, not IP (socks5h)
      </text>

      {node({
        x: 110,
        y: 98,
        w: 260,
        lines: ["local proxy", "SOCKS5 / HTTP on 127.0.0.1"],
      })}
      {arrow("M240 152 L240 184")}

      {node({
        x: 70,
        y: 188,
        w: 340,
        h: 62,
        style: accentBox,
        lines: [
          "most specific rule wins",
          "exact › longest *.suffix › *",
          "IPs: longest CIDR prefix",
        ],
      })}

      {arrow("M150 250 C 110 262, 80 262, 80 286", true)}
      {arrow("M240 250 L240 286", true)}
      {arrow("M330 250 C 370 262, 400 262, 400 286")}

      {node({
        x: cols[0],
        y: 290,
        w,
        style: accentBox,
        lines: ["office", "*.corp.example"],
      })}
      {node({
        x: cols[1],
        y: 290,
        w,
        style: accentBox,
        lines: ["nas", "10.0.0.0/8"],
      })}
      {node({
        x: cols[2],
        y: 290,
        w,
        style: dashedBox,
        lines: ["no rule", "matches"],
      })}

      {arrow("M80 344 L80 382", true)}
      {arrow("M240 344 L240 382", true)}
      <text x={86} y={368} style={note}>
        QUIC
      </text>
      <text x={246} y={368} style={note}>
        QUIC
      </text>
      {arrow("M400 344 L400 382")}

      {node({
        x: cols[0],
        y: 386,
        w,
        lines: ["office server", "checks its own", "allowlist"],
        h: 62,
      })}
      {node({
        x: cols[1],
        y: 386,
        w,
        lines: ["nas server", "checks its own", "allowlist"],
        h: 62,
      })}
      {node({
        x: cols[2],
        y: 386,
        w,
        style: dashedBox,
        lines: ["direct", "from this", "device"],
        h: 62,
      })}

      {arrow("M80 448 L80 476")}
      {arrow("M240 448 L240 476")}
      {arrow("M400 448 L400 476")}
      <text x={86} y={468} style={sub}>
        allowed
      </text>
      <text x={246} y={468} style={sub}>
        allowed
      </text>

      {node({ x: cols[0], y: 480, w, lines: ["target", "wiki.corp.example"] })}
      {node({ x: cols[1], y: 480, w, lines: ["target", "10.0.0.7"] })}
      {node({ x: cols[2], y: 480, w, lines: ["target", "example.com"] })}

      <text x={240} y={566} textAnchor="middle" style={sub}>
        not on a server's list → refused, nothing dialed
      </text>
      <text x={240} y={584} textAnchor="middle" style={sub}>
        port forwards and client nc never go direct
      </text>
    </svg>
    <figcaption
      style={{
        marginTop: 8,
        fontSize: "0.85rem",
        color: "var(--ink-faint)",
        textAlign: "center",
      }}
    >
      The client picks the destination without being connected to anything; the
      server only decides whether to accept.
    </figcaption>
  </figure>
);

/** A row of a key reference table. */
const key = (
  name: string,
  type: ReactNode,
  meaning: ReactNode,
): ReactNode[] => [<code>{name}</code>, type, meaning];

const text: GuideText = {
  intro: (
    <>
      The commands, flags and config keys of the <code>flextunnel</code> CLI,
      how a request picks its server, and when connections open and close. New
      to it? Start with <a href="/flextunnel/cli">Get started with the CLI</a>{" "}
      for a client, or <a href="/flextunnel/server">Set up a server on Linux</a>
      . The design is in the{" "}
      <a href={repo("docs/architecture.md")}>architecture notes</a>.
    </>
  ),
  sections: [
    {
      id: "commands",
      title: "Commands",
      body: (
        <>
          <Table
            head={["Command", "Does"]}
            rows={[
              [<code>server start</code>, "Run a server."],
              [
                <code>client start</code>,
                "Run a client: its proxy listeners, destinations and port forwards.",
              ],
              [
                <code>client control</code>,
                "Attach the read-only terminal control panel to a running client.",
              ],
              [
                <code>client status</code>,
                <>
                  Print a running client's status once, as text or with{" "}
                  <code>--json</code>, including each connected destination's
                  connection path.
                </>,
              ],
              [
                <code>client nc</code>,
                <>
                  Relay stdin and stdout through a running client to a{" "}
                  <code>host:port</code> (for ssh's <code>ProxyCommand</code>).
                </>,
              ],
              [
                <code>client help</code>,
                "Show the client subcommands and their help.",
              ],
              [
                <code>generate-iroh-key [-o FILE] [--force] [--json]</code>,
                <>
                  Generate a server identity key, to stdout without{" "}
                  <code>-o</code>. <code>--force</code> overwrites an existing
                  file.
                </>,
              ],
              [
                <code>show-iroh-id --secret-file FILE [--json]</code>,
                <>
                  Print the endpoint ID of a key. <code>-c</code> or{" "}
                  <code>--default-config</code> reads <code>secret_file</code>{" "}
                  from a server config instead.
                </>,
              ],
            ]}
          />
          <p>
            On the command line, authentication keys, the server's and the
            clients', come from the separate{" "}
            <a href="https://github.com/flexaccessdev/flexaccess-keys">
              <code>flexaccess-keys</code>
            </a>{" "}
            command, which has a pair of commands for each role.{" "}
            <code>generate-client-key</code> makes a client's key and{" "}
            <code>show-client-key</code> prints its public key ID;{" "}
            <code>generate-server-key</code> makes the server's and{" "}
            <code>show-server-key</code> prints the fingerprint clients pin. The
            desktop, iOS and Android apps make their own.
          </p>
        </>
      ),
    },
    {
      id: "server-start",
      title: "server start",
      body: (
        <>
          <Table
            head={["Flag", "Meaning"]}
            rows={[
              [
                <code>-c, --config FILE</code>,
                "Load settings from a TOML file; flags override it.",
              ],
              [
                <code>--default-config</code>,
                <>
                  Load <code>~/.config/flextunnel/server.toml</code>.
                </>,
              ],
              [<code>--secret-file FILE</code>, "The server's identity key."],
              [
                <code>--auth-key-file FILE</code>,
                <>
                  The server's authentication key, whose fingerprint clients
                  pin.
                </>,
              ],
              [
                <code>--authorized-clients-file FILE</code>,
                <>
                  The authorized clients, one <code>mldsa87-id:…</code> public
                  key ID per line.
                </>,
              ],
              [
                <code>--expiring-clients-db FILE</code>,
                <>
                  Beta. In place of <code>--authorized-clients-file</code>: the
                  database of{" "}
                  <a href="/flextunnel/server#expiring-clients">
                    clients that each have an end date
                  </a>
                  .
                </>,
              ],
              [
                <>
                  <code>--relay-url URL</code> (repeatable),{" "}
                  <code>--relay-auth-token TOKEN</code>,{" "}
                  <code>--relay-quic-addr-discovery BOOL</code>
                </>,
                <>
                  Custom relays, as the <code>relay_*</code> keys. See{" "}
                  <a href="#relays">Relays</a>.
                </>,
              ],
              [
                <>
                  <code>--exclude-vpn-paths BOOL</code>,{" "}
                  <code>--exclude-direct-path CIDR</code> (repeatable)
                </>,
                <>
                  The direct paths connections are kept off, as the{" "}
                  <code>exclude_*</code> keys. See{" "}
                  <a href="#other-vpns">Other VPNs</a>.
                </>,
              ],
              [
                <code>--quick</code>,
                <>
                  An ephemeral one-off server for a single client. See{" "}
                  <a href="/flextunnel/cli#quick">A quick throwaway tunnel</a>.
                </>,
              ],
            ]}
          />
          <p>
            One server runs per identity key for each user: servers with
            different keys run side by side, while a second start of the same
            key by the same user is refused. The check is a lock in that user's
            home directory, so it does not stop another user, host or container
            from starting a copy. Never run one identity in two deployments: see{" "}
            <a href="/flextunnel/server#reconnects">
              Restarts and duplicate IDs
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "client-start",
      title: "client start",
      body: (
        <>
          <Table
            head={["Flag", "Meaning"]}
            rows={[
              [
                <code>-c, --config FILE</code>,
                <>
                  Load settings from a TOML file; flags override it. Without it,{" "}
                  <code>~/.config/flextunnel/client.toml</code> is used if it
                  exists.
                </>,
              ],
              [
                <code>--socks-port PORT</code>,
                <>
                  Run the SOCKS5 listener on <code>127.0.0.1:PORT</code>. Off
                  unless set.
                </>,
              ],
              [
                <code>--http-port PORT</code>,
                <>
                  Run the HTTP proxy listener on <code>127.0.0.1:PORT</code>.
                  Off unless set.
                </>,
              ],
              [
                <>
                  <code>--auth-key SECRET</code> /{" "}
                  <code>--auth-key-file FILE</code>
                </>,
                "The client key, inline or as a file, for every destination that names no key file of its own.",
              ],
              [
                <>
                  <code>--relay-url URL</code> (repeatable),{" "}
                  <code>--relay-auth-token TOKEN</code>,{" "}
                  <code>--relay-quic-addr-discovery BOOL</code>
                </>,
                <>
                  Custom relays for every destination that names none of its
                  own. See <a href="#relays">Relays</a>.
                </>,
              ],
              [
                <>
                  <code>--exclude-vpn-paths BOOL</code>,{" "}
                  <code>--exclude-direct-path CIDR</code> (repeatable)
                </>,
                <>
                  The direct paths connections are kept off, as the{" "}
                  <code>exclude_*</code> keys. See{" "}
                  <a href="#other-vpns">Other VPNs</a>.
                </>,
              ],
              [
                <code>--idle-timeout SECS</code>,
                <>
                  How long an unused connection is kept (default 300;{" "}
                  <code>0</code> never closes it).
                </>,
              ],
              [
                <code>--quick</code>,
                <>
                  An ephemeral session, paired with{" "}
                  <code>server start --quick</code>. See{" "}
                  <a href="/flextunnel/cli#quick">A quick throwaway tunnel</a>.
                </>,
              ],
            ]}
          />
          <p>
            Destinations exist only in the config, so <code>client start</code>{" "}
            always runs off one (except with <code>--quick</code>). With neither
            a SOCKS5 nor an HTTP port, the client serves only its port forwards,{" "}
            <code>client nc</code> and the control panel.
          </p>
          <h3 id="multiple-clients">Running more than one client</h3>
          <p>
            A user runs one client, which reaches every server in its config:
            add each server as a <code>[[destinations]]</code> entry, with its
            own <code>name</code>, rather than starting a second client. For a
            temporary extra tunnel alongside it, use{" "}
            <code>client start --quick</code>. See{" "}
            <a href="/flextunnel/cli#one-client-per-user">
              One client per user
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "control-and-nc",
      title: "client control, client status and client nc",
      body: (
        <>
          <p>
            All three reach this user's running client: one runs per user, so
            there is nothing to select. <code>client control</code> is the{" "}
            <a href="/flextunnel/cli#control-panel">control panel</a>, and{" "}
            <code>client status</code> prints the same once, also as JSON (see
            there).
          </p>
          <CodeBlock code="flextunnel client nc HOST PORT" />
          <p>
            <code>client nc</code> opens one tunnel to <code>HOST:PORT</code>{" "}
            and relays it to stdin and stdout. The host is routed like a{" "}
            <a href="#port-forwards">port forward</a>, and it works with no
            proxy port configured. For the ssh setup, see{" "}
            <a href="/flextunnel/proxy#ssh">ssh through the tunnel</a>.
          </p>
        </>
      ),
    },
    {
      id: "config-files",
      title: "Configuration files",
      body: (
        <>
          <CodeBlock
            code={`flextunnel server start -c server.toml
flextunnel server start --default-config     # ~/.config/flextunnel/server.toml
flextunnel client start -c client.toml
flextunnel client start --socks-port 1080    # loads ~/.config/flextunnel/client.toml`}
          />
          <p>
            Each needs at least one flag: with none, <code>client start</code>{" "}
            and <code>server start</code> print their help and start nothing.
          </p>
          <p>
            A flag overrides the file, and a list given as a flag replaces the
            file's list. Unknown keys are rejected, and paths take{" "}
            <code>~</code>. Destinations, forwards, routed lists and host
            aliases are config-file only. Annotated examples:{" "}
            <a href={repo("client.toml.example")}>client.toml.example</a> and{" "}
            <a href={repo("server.toml.example")}>server.toml.example</a>.
          </p>
        </>
      ),
    },
    {
      id: "client-config",
      title: "client.toml",
      body: (
        <>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080
auth_key_file = "~/.config/flextunnel/client.key"

[[destinations]]
name               = "office"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["*.corp.example"]
routed_cidrs       = ["10.0.0.0/8"]

[[destinations]]
name               = "nas"
server_node_id     = "NAS_ENDPOINT_ID"
server_fingerprint = "NAS_KEY_FINGERPRINT"

[[forwards]]
label       = "db"
local_port  = 5432
remote_host = "db.corp.example"
remote_port = 5432`}
          />
          <h3 id="client-top-level">Top-level keys</h3>
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key(
                "socks_port",
                "port, off",
                <>
                  SOCKS5 listener on <code>127.0.0.1</code>.
                </>,
              ),
              key(
                "http_port",
                "port, off",
                <>
                  HTTP proxy listener on <code>127.0.0.1</code>.
                </>,
              ),
              key(
                "auth_key_file",
                "path",
                <>
                  This client's key file, from{" "}
                  <code>flexaccess-keys generate-client-key</code>. Its public
                  key ID (<code>flexaccess-keys show-client-key</code>) goes in
                  each server's authorized-clients file.
                </>,
              ),
              key(
                "relay_urls",
                "list of URLs, the default relays",
                <>
                  Custom relays. See <a href="#relays">Relays</a>.
                </>,
              ),
              key(
                "relay_auth_token",
                "string",
                <>
                  Bearer token sent to every custom relay. Only with{" "}
                  <code>https://</code> or <code>wss://</code> relay URLs, or{" "}
                  <code>http://</code> or <code>ws://</code> ones on this
                  machine; see <a href="#relays">Relays</a>.
                </>,
              ),
              key(
                "relay_quic_addr_discovery",
                <>
                  bool, <code>true</code>
                </>,
                "Whether the custom relays serve QUIC address discovery.",
              ),
              key(
                "exclude_vpn_paths",
                <>
                  bool, <code>true</code>
                </>,
                <>
                  Keep connections off direct paths through another VPN this
                  machine is on. See <a href="#other-vpns">Other VPNs</a>.
                </>,
              ),
              key(
                "exclude_direct_paths",
                "list of networks, empty",
                "Networks or single IPs whose direct paths are kept off as well.",
              ),
              key(
                "idle_timeout_secs",
                "seconds, 300",
                <>
                  How long an unused connection is kept. <code>0</code> never
                  closes it. At most one year (<code>31536000</code>); the
                  client refuses a longer value at start.
                </>,
              ),
              key(
                "[[destinations]]",
                "tables, at least one",
                "The servers this client reaches, one table each.",
              ),
              key(
                "[[forwards]]",
                "tables, none",
                <a href="#port-forwards">Port forwards</a>,
              ),
            ]}
          />
          <h3 id="destinations">[[destinations]]</h3>
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key(
                "name",
                "string, required",
                <>
                  A unique DNS label (no dots).{" "}
                  <code>&lt;name&gt;.localhost.flextunnel.internal</code>{" "}
                  reaches the server's own loopback.
                </>,
              ),
              key(
                "server_node_id",
                "string, required",
                <>
                  The server's endpoint ID (from{" "}
                  <code>flextunnel show-iroh-id</code>): where to dial.
                </>,
              ),
              key(
                "server_fingerprint",
                "string, required",
                <>
                  The fingerprint of the server's authentication key (
                  <code>SHA384:…</code>), which the server logs at startup. The
                  server must prove that key before the client sends it its own
                  key, its proof or any traffic. Get it from the server's
                  operator, not from the connection.
                </>,
              ),
              key(
                "routed_domains",
                "list, empty",
                <>
                  Names sent through this server: exact, <code>*.suffix</code>{" "}
                  or <code>*</code>. See <a href="#routing">Routing</a>.
                </>,
              ),
              key(
                "routed_cidrs",
                "list, empty",
                "Networks or bare IPs sent through this server.",
              ),
              key(
                "auth_key_file",
                "path, the top-level one",
                "A key file for this destination only.",
              ),
              key(
                "relay_urls",
                "list, the top-level ones",
                <>
                  Relays for this destination only, with its own{" "}
                  <code>relay_auth_token</code> and{" "}
                  <code>relay_quic_addr_discovery</code>, which a destination
                  can set only with its own <code>relay_urls</code>: either one
                  without them stops the client at start. See{" "}
                  <a href="#relays">Per-destination relays</a>.
                </>,
              ),
            ]}
          />
          <h3 id="forwards">[[forwards]]</h3>
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key("label", "string, empty", "Display only."),
              key(
                "local_port",
                "port, required",
                <>
                  The port to listen on, on <code>127.0.0.1</code> and{" "}
                  <code>::1</code>. A port that another forward or the client's
                  own SOCKS5 or HTTP proxy uses is a startup error.
                </>,
              ),
              key(
                "remote_host",
                "string, required",
                <>
                  A destination's{" "}
                  <code>&lt;name&gt;.localhost.flextunnel.internal</code>, or a
                  host a destination routes.
                </>,
              ),
              key("remote_port", "port, required", "The port to connect to."),
            ]}
          />
        </>
      ),
    },
    {
      id: "port-forwards",
      title: "Port forwards",
      body: (
        <>
          <p>
            Each <code>[[forwards]]</code> table listens on{" "}
            <code>localhost:local_port</code> and connects to{" "}
            <code>remote_host:remote_port</code> through the destination that
            routes <code>remote_host</code>. A forward never connects directly,
            so a host no destination routes is a startup error. To change
            forwards, edit the config and restart the client.
          </p>
          <p>
            To reach a port on the server machine itself (like ssh's{" "}
            <code>-L 8080:localhost:80</code>), use{" "}
            <code>remote_host = "office.localhost.flextunnel.internal"</code>:
            it needs no config on either side. Spelling it{" "}
            <code>127.0.0.1</code> or <code>localhost</code> makes it an
            ordinary target that both the destination and the server must route.
          </p>
          <p>
            There is no forward in the other direction, a port on the server
            that leads back to the client (ssh's <code>-R</code>). For what to
            do instead, see{" "}
            <a href="/flextunnel/proxy#reverse-tunnels">
              A reverse tunnel, like ssh -R
            </a>
            .
          </p>
          <p>
            Forwards bind loopback only. For another local address, see{" "}
            <a href="/flextunnel/proxy#custom-bind-addresses">
              Custom bind addresses
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "server-config",
      title: "server.toml",
      body: (
        <>
          <CodeBlock
            title="server.toml"
            code={`secret_file             = "./server.key"
auth_key_file           = "./server-auth.key"
authorized_clients_file = "./authorized_clients"

# Top-level keys must come before the [host_aliases] table.
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8"]

[host_aliases]
"printer.corp.example" = "192.168.1.50"`}
          />
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key(
                "secret_file",
                "path, required",
                <>
                  The server's identity key, from{" "}
                  <code>flextunnel generate-iroh-key</code>.
                </>,
              ),
              key(
                "auth_key_file",
                "path, required",
                <>
                  The server's authentication key, from{" "}
                  <code>flexaccess-keys generate-server-key</code>. Clients pin
                  its fingerprint.
                </>,
              ),
              key(
                "authorized_clients_file",
                "path, none",
                <>
                  The authorized clients, one <code>mldsa87-id:…</code> public
                  key ID per line, read at startup: restart the server after
                  changing it. A file named here must exist. With no client in
                  it the server starts and refuses every client, as it does with
                  neither this nor <code>expiring_clients_db</code> set.
                </>,
              ),
              key(
                "expiring_clients_db",
                "path, none",
                <>
                  Beta. In place of <code>authorized_clients_file</code>, and
                  never set with it: the database of{" "}
                  <a href="/flextunnel/server#expiring-clients">
                    clients that each have an end date
                  </a>
                  , at most 30 days ahead, managed with{" "}
                  <code>flextunnel server clients</code> while the server runs.
                  The server creates the file, and nothing else opens it.
                </>,
              ),
              key(
                "relay_urls",
                "list of URLs, the default relays",
                <>
                  Custom relays. See <a href="#relays">Relays</a>.
                </>,
              ),
              key(
                "relay_auth_token",
                "string",
                <>
                  Bearer token sent to every custom relay. Only with{" "}
                  <code>https://</code> or <code>wss://</code> relay URLs, or{" "}
                  <code>http://</code> or <code>ws://</code> ones on this
                  machine; see <a href="#relays">Relays</a>.
                </>,
              ),
              key(
                "relay_quic_addr_discovery",
                <>
                  bool, <code>true</code>
                </>,
                "Whether the custom relays serve QUIC address discovery.",
              ),
              key(
                "exclude_vpn_paths",
                <>
                  bool, <code>true</code>
                </>,
                <>
                  Keep connections off direct paths through another VPN this
                  machine is on. See <a href="#other-vpns">Other VPNs</a>.
                </>,
              ),
              key(
                "exclude_direct_paths",
                "list of networks, empty",
                "Networks or single IPs whose direct paths are kept off as well.",
              ),
              key(
                "allow_implicit_loopback",
                <>
                  bool, <code>true</code>
                </>,
                <>
                  Let clients reach this machine's own <code>localhost</code>,
                  on any port, at{" "}
                  <code>&lt;name&gt;.localhost.flextunnel.internal</code>.{" "}
                  <code>false</code> refuses those requests; loopback that{" "}
                  <code>routed_cidrs</code> or a host alias names stays
                  reachable.
                </>,
              ),
              key(
                "routed_domains",
                "list, empty",
                <>
                  Names clients may reach through this server. See{" "}
                  <a href="#server-allowlist">What a server accepts</a>.
                </>,
              ),
              key(
                "routed_cidrs",
                "list, empty",
                "Networks or bare IPs clients may reach through this server.",
              ),
              key(
                "[host_aliases]",
                "table, none",
                <>
                  See <a href="#host-aliases">Host aliases</a>.
                </>,
              ),
            ]}
          />
          <p>
            A server that finds a duplicate client or server ID records it in{" "}
            <code>~/.config/flextunnel/blocklist.json</code> and will not start
            while its own ID is listed. Delete the entry once the conflict is
            fixed.
          </p>
        </>
      ),
    },
    {
      id: "routing",
      title: "Routing",
      body: (
        <>
          <p>
            The client decides which server a request goes to; the server
            decides whether to accept it. Each side has its own lists.
          </p>
          {routeDiagram}
          <h3 id="client-routing">The client picks the destination</h3>
          <CodeBlock
            title="client.toml"
            code={`[[destinations]]
name               = "office"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["*.corp.example", "httpbin.org"]
routed_cidrs       = ["10.0.0.0/8", "192.168.1.5"]

[[destinations]]
name               = "lab"
server_node_id     = "LAB_ENDPOINT_ID"
server_fingerprint = "LAB_KEY_FINGERPRINT"
routed_domains     = ["*.dev.corp.example"]`}
          />
          <p>For each request, the most specific match wins:</p>
          <ol>
            <li>
              A destination's{" "}
              <code>&lt;name&gt;.localhost.flextunnel.internal</code>: that
              server's loopback.
            </li>
            <li>
              <code>flextunnel.internal</code> itself: the client's own{" "}
              <a href="/flextunnel/cli#status-pages">status pages</a>. Any other
              name under it is reserved: the client answers it with a 404 and
              never tunnels it.
            </li>
            <li>
              An exact <code>routed_domains</code> entry, then the longest{" "}
              <code>*.suffix</code>, then <code>*</code>. For an IP, the longest
              matching <code>routed_cidrs</code> prefix.
            </li>
            <li>
              Nothing matches: the proxy listeners connect{" "}
              <strong>directly</strong> from this device, while a port forward
              or <code>client nc</code> is refused.
            </li>
          </ol>
          <p>
            So <code>api.corp.example</code> goes to office and{" "}
            <code>x.dev.corp.example</code> to lab. Nesting is fine, but the
            same rule on two destinations is rejected at startup. For a full
            tunnel through one server:
          </p>
          <CodeBlock
            code={`routed_domains = ["*"]
routed_cidrs   = ["0.0.0.0/0", "::/0"]`}
          />
          <h3 id="server-allowlist">What a server accepts</h3>
          <CodeBlock
            title="server.toml"
            code={`routed_domains = ["*.corp.example", "httpbin.org"]
routed_cidrs   = ["10.0.0.0/8", "192.168.1.5"]`}
          />
          <p>
            A server rejects any target not on its lists ("connection not
            allowed"), so a route must be on both the client's destination and
            the server. Its status page is always reachable, and so is its own
            loopback unless <code>allow_implicit_loopback = false</code> (while
            on, the server routes <code>*.localhost.flextunnel.internal</code>{" "}
            with a host alias to <code>localhost</code>, and its status page
            lists both), so a server with no lists is valid: clients reach just
            that machine. With the loopback off as well, nothing is routed: the
            server still starts, and logs a warning. List{" "}
            <a href="#host-aliases">host alias</a> names here too.
          </p>
          <h3 id="matching">How entries match</h3>
          <ul>
            <li>
              Domain entries are exact (<code>example.com</code>), wildcard (
              <code>*.example.com</code>, subdomains only), or <code>*</code>,
              case-insensitive. CIDR entries take a bare IP as a single host.
            </li>
            <li>
              Hostnames match only <code>routed_domains</code> and IPs only{" "}
              <code>routed_cidrs</code>, so <code>*</code> never covers an IP,
              and an IP in <code>routed_domains</code> is a config error.
            </li>
          </ul>
          <h3 id="checking-server-lists">Keeping the two sides in step</h3>
          <p>
            Each time a destination connects, the client reads that server's
            lists and flags any of its rules the server does not route on its
            status page, and in the log the first time and whenever the server's
            lists change. The{" "}
            <a href="/flextunnel/desktop#fetch-from-server">desktop app</a> can
            fill a destination's lists from the server with{" "}
            <strong>Fetch from server</strong>.
          </p>
        </>
      ),
    },
    {
      id: "host-aliases",
      title: "Host aliases",
      body: (
        <>
          <p>
            A server can map hostnames to addresses on its own network, so
            clients reach internal hosts by a name of your choosing:
          </p>
          <CodeBlock
            title="server.toml"
            code={`[host_aliases]
"printer.corp.example" = "192.168.1.50"   # another host on the server's network
"*.svc.corp.example"   = "192.168.1.60"   # any subdomain of svc.corp.example
"local.corp.example"   = "127.0.0.1"      # the server's own loopback
"node6.corp.example"   = "2001:db8::50"   # IPv6, written bare`}
          />
          <p>
            The server rewrites a matching name to the value and keeps the port.
            Keys are exact names or <code>*.suffix</code> wildcards (an exact
            key wins); write IPv6 values without brackets, as the server refuses
            to start on a bracketed one. The name must be routed by the client's
            destination and allowed by the server, and sent unresolved (
            <code>socks5h://</code>
            ).
          </p>
        </>
      ),
    },
    {
      id: "connection-lifecycle",
      title: "Connection lifecycle",
      body: (
        <>
          <p>
            A client holds <strong>no connection</strong> to a server until
            something is sent to it.
          </p>
          <ul>
            <li>
              <strong>First use connects.</strong> A request for a destination
              that is not connected is held while the client connects, for up to
              45 seconds.
            </li>
            <li>
              <strong>Idle disconnects.</strong> A connection with no open
              stream for <code>idle_timeout_secs</code> (default 300) is closed.{" "}
              <code>0</code> keeps it.
            </li>
            <li>
              <strong>Reconnects are on demand.</strong> A lost connection is
              retried with backoff only while requests are waiting; otherwise
              the next request redials.
            </li>
            <li>
              <strong>A down server is not a reason to exit.</strong> Only
              requests for that destination fail; the rest keep working.
            </li>
          </ul>
          <p>
            If the first request after an idle period is noticeably slow, raise{" "}
            <code>idle_timeout_secs</code>. The{" "}
            <a href="/flextunnel/cli#control-panel">control panel</a> and{" "}
            <a href="/flextunnel/cli#status-pages">status page</a> show each
            destination's state and last error. Details are in the{" "}
            <a href={repo("docs/architecture.md#connection-policy-client")}>
              connection policy
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "security",
      title: "What protects the connection",
      body: (
        <ConnectionSecurity
          authorizedClients={
            <>
              its <code>authorized_clients_file</code>, or its{" "}
              <code>expiring_clients_db</code> on a server whose clients each
              have an end date
            </>
          }
          quick={
            <>
              A <code>--quick</code> session runs the same exchange with keys
              made for the session and never stored.
            </>
          }
        />
      ),
    },
    {
      id: "proxy-listeners",
      title: "The proxy listeners",
      body: (
        <>
          <p>
            The SOCKS5 listener supports <code>CONNECT</code> only (no UDP). The
            HTTP proxy handles HTTPS and any TCP by <code>CONNECT</code>, and
            plain HTTP by forwarding. Both bind <code>127.0.0.1</code> and are
            unauthenticated, so any local user can use them: run the client on a
            machine you trust.
          </p>
          <CodeBlock
            code={`flextunnel client start -c client.toml --http-port 8081

https_proxy=http://127.0.0.1:8081 curl https://wiki.corp.example/`}
          />
          <p>
            Which listener each tool needs is in{" "}
            <a href="/flextunnel/proxy#which-listener">
              Use the proxy from your apps
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "relays",
      title: "Relays",
      body: (
        <>
          <p>
            Both ends connect directly when they can and through a relay when
            they cannot, using the public iroh relays by default. One custom
            relay is enough. Configure the same relays on the server and all its
            clients, at the same URLs unless the relay is on the server's own
            machine (see below).
          </p>
          <CodeBlock
            code={`relay_urls       = ["https://relay-a.example"]
relay_auth_token = "shared-relay-secret"   # optional`}
          />
          <ul>
            <li>
              Failover requires at least two distinct relays. Custom relays turn
              off internet discovery; clients find the server through the relays
              instead.
            </li>
            <li>
              <code>relay_auth_token</code>: a{" "}
              <a href="/relays#relay-token">shared relay token</a>. With one
              set, every relay URL it goes to must be <code>https://</code> or{" "}
              <code>wss://</code>, or <code>http://</code> or <code>ws://</code>{" "}
              on this machine, or the client or server refuses to start. A
              server can reach a relay on its own machine at{" "}
              <code>localhost</code> while its clients use the relay's{" "}
              <code>https://</code> address (see{" "}
              <a href="/flextunnel/server#relay-on-this-machine">
                A relay on the server's machine
              </a>
              ).
            </li>
            <li>
              <code>relay_quic_addr_discovery = false</code> on the server and
              its clients for relays behind a Cloudflare Tunnel or another
              HTTP-only front (see{" "}
              <a href="/relays#quic-address-discovery">
                QUIC address discovery
              </a>
              ).
            </li>
            <li>
              An HTTPS relay needs{" "}
              <a href="/relays#relay-tls">post-quantum TLS</a>.
            </li>
          </ul>
          <h3 id="per-destination-relays">Per-destination relays</h3>
          <p>
            A destination with its own <code>relay_urls</code> uses only its own
            token and discovery setting, so servers on different relays can
            share one client:
          </p>
          <CodeBlock
            title="client.toml"
            code={`[[destinations]]
name                      = "nas"
server_node_id            = "NAS_ENDPOINT_ID"
server_fingerprint        = "NAS_KEY_FINGERPRINT"
auth_key_file             = "~/.config/flextunnel/nas.key"
relay_urls                = ["https://relay-c.example"]
relay_auth_token          = "nas-relay-secret"
relay_quic_addr_discovery = false`}
          />
          <p>
            How relays work, for both tools, is in <a href="/relays">Relays</a>;
            to run one, see <a href="/relays/self-hosting">Self-host a relay</a>
            .
          </p>
        </>
      ),
    },
    {
      id: "other-vpns",
      title: "Other VPNs",
      body: (
        <>
          <p>
            When a client and a server are both on another VPN, such as a
            WireGuard network or Tailscale, the path between them through that
            VPN works and often looks the fastest. flextunnel does not use it:
            the tunnel would run inside the other VPN, with its overhead. It
            takes another direct path instead, or the relay when there is none.
          </p>
          <ul>
            <li>
              This is on by default, on both ends, and needs no setup. A VPN is
              recognized by its tunnel interface (WireGuard, Tailscale, OpenVPN
              in tun mode, IPsec).
            </li>
            <li>
              A VPN that carries all of the machine's traffic (a full tunnel) is
              left alone: every path leaves through it, the relay's too.
            </li>
            <li>
              Set <code>exclude_vpn_paths = false</code> when the other end can
              only be reached through the VPN and you want the direct path
              through it. Without that the connection still works, through the
              relay.
            </li>
            <li>
              A VPN with an Ethernet-like interface, such as ZeroTier or OpenVPN
              in tap mode, is not recognized. Name its network in{" "}
              <code>exclude_direct_paths</code>.
            </li>
            <li>
              Neither is a VPN whose tunnel interface has no IP address of its
              own, as some IPsec setups on Linux use. Name the network on the
              far side of the VPN in <code>exclude_direct_paths</code>.
            </li>
          </ul>
          <CodeBlock
            code={`# exclude_vpn_paths    = false               # allow paths through other VPNs
exclude_direct_paths = ["10.147.0.0/16"]   # a ZeroTier network`}
          />
          <p>
            Each end applies its own settings and keeps only itself off a path,
            so set them the same on both ends: the defaults to keep a connection
            off a VPN, <code>exclude_vpn_paths = false</code> on both to allow
            it, and a network in <code>exclude_direct_paths</code> named on
            both. Where the two ends differ, the path may still carry one
            direction of the connection. In a client's config the settings go
            for every destination. The log says which paths are kept off: a
            server's at start, a client's each time a destination connects.
          </p>
          <p>
            Running flextunnel beside a VPN that holds a device's one VPN slot,
            with the routes divided between them, is in{" "}
            <a href="/flextunnel/with-a-vpn">
              Use flextunnel next to a split-tunnel VPN
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "udp-buffers",
      title: "Faster on Linux: raise the UDP buffer limit",
      body: (
        <>
          <p>
            Linux's default UDP buffer limit is too small for fast transfers.
            Raise it on both ends, then restart flextunnel:
          </p>
          <CodeBlock
            code={`sudo sysctl -w net.core.rmem_max=7500000 net.core.wmem_max=7500000

# keep it across reboots
printf 'net.core.rmem_max=7500000\\nnet.core.wmem_max=7500000\\n' | sudo tee /etc/sysctl.d/90-udp-buffers.conf`}
          />
          <p>
            Where you cannot change the sysctl, granting flextunnel{" "}
            <code>CAP_NET_ADMIN</code> (in a systemd system unit,{" "}
            <code>AmbientCapabilities=CAP_NET_ADMIN</code>) has the same effect.
          </p>
        </>
      ),
    },
    {
      id: "logging",
      title: "Logging",
      body: (
        <>
          <p>
            Logs go to stderr at <code>info</code>. Set <code>RUST_LOG</code> to
            change that:
          </p>
          <CodeBlock code="RUST_LOG=info,iroh=warn,tracing=warn,flextunnel=debug flextunnel client start -c client.toml" />
          <p>
            <code>RUST_LOG</code> replaces the default filter,{" "}
            <code>info,iroh=warn,tracing=warn</code>, so the example repeats it
            and adds flextunnel's own crates at <code>debug</code>. With{" "}
            <code>flextunnel=debug</code> alone, the other crates, the relay
            warnings among them, log nothing.
          </p>
          <p>
            Under systemd, see{" "}
            <a href="/flextunnel/cli#run-as-a-service">Run it as a service</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
