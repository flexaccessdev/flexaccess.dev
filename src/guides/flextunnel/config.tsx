import type { CSSProperties, ReactNode } from "react";
import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/flextunnel";
const repo = (path: string) => `${REPO}/blob/main/${path}`;
const IROH_DOCS = "https://github.com/flexaccessdev/flexaccess-iroh/blob/main/docs";

/* ------------------------------------------------------------------ */
/* How a request picks a destination.                                  */
/* ------------------------------------------------------------------ */

const box: CSSProperties = { fill: "var(--surface-2)", stroke: "var(--line-strong)", strokeWidth: 1.5 };
const accentBox: CSSProperties = { fill: "var(--accent-tint)", stroke: "var(--accent)", strokeWidth: 1.5 };
const dashedBox: CSSProperties = { ...box, strokeDasharray: "5 4" };
const line: CSSProperties = { fill: "none", stroke: "var(--ink-soft)", strokeWidth: 1.5 };
const accentLine: CSSProperties = { ...line, stroke: "var(--accent)" };
const title: CSSProperties = { fill: "var(--ink)", fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 500 };
const sub: CSSProperties = { fill: "var(--ink-soft)", fontFamily: "var(--font-mono)", fontSize: 11.5 };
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
        <text key={text} x={cx} y={top + 16 * (index + 1)} textAnchor="middle" style={sub}>
          {text}
        </text>
      ))}
    </g>
  );
}

function arrow(d: string, accent = false) {
  return <path d={d} style={accent ? accentLine : line} markerEnd={`url(#ft-route-${accent ? "accent" : "plain"})`} />;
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
      style={{ display: "block", maxWidth: "34rem", margin: "0 auto", height: "auto" }}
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
            <path d="M0,0 L10,5 L0,10 z" style={{ fill: kind === "accent" ? "var(--accent)" : "var(--ink-soft)" }} />
          </marker>
        ))}
      </defs>

      {node({ x: 150, y: 8, w: 180, lines: ["your app", "curl · browser · ssh"] })}
      {arrow("M240 62 L240 94")}
      <text x={252} y={84} style={sub}>
        host name, not IP (socks5h)
      </text>

      {node({ x: 110, y: 98, w: 260, lines: ["local proxy", "SOCKS5 / HTTP on 127.0.0.1"] })}
      {arrow("M240 152 L240 184")}

      {node({
        x: 70,
        y: 188,
        w: 340,
        h: 62,
        style: accentBox,
        lines: ["most specific rule wins", "exact › longest *.suffix › *", "IPs: longest CIDR prefix"],
      })}

      {arrow("M150 250 C 110 262, 80 262, 80 286", true)}
      {arrow("M240 250 L240 286", true)}
      {arrow("M330 250 C 370 262, 400 262, 400 286")}

      {node({ x: cols[0], y: 290, w, style: accentBox, lines: ["office", "*.corp.example"] })}
      {node({ x: cols[1], y: 290, w, style: accentBox, lines: ["nas", "10.0.0.0/8"] })}
      {node({ x: cols[2], y: 290, w, style: dashedBox, lines: ["no rule", "matches"] })}

      {arrow("M80 344 L80 382", true)}
      {arrow("M240 344 L240 382", true)}
      <text x={86} y={368} style={note}>
        QUIC
      </text>
      <text x={246} y={368} style={note}>
        QUIC
      </text>
      {arrow("M400 344 L400 382")}

      {node({ x: cols[0], y: 386, w, lines: ["office server", "checks its own", "allowlist"], h: 62 })}
      {node({ x: cols[1], y: 386, w, lines: ["nas server", "checks its own", "allowlist"], h: 62 })}
      {node({ x: cols[2], y: 386, w, style: dashedBox, lines: ["direct", "from this", "device"], h: 62 })}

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
    <figcaption style={{ marginTop: 8, fontSize: "0.85rem", color: "var(--ink-faint)", textAlign: "center" }}>
      The client picks the destination without being connected to anything; the server only decides whether to
      accept.
    </figcaption>
  </figure>
);

/** A row of a key reference table. */
const key = (name: string, type: ReactNode, meaning: ReactNode): ReactNode[] => [<code>{name}</code>, type, meaning];

const text: GuideText = {
  intro: (
    <>
      Every command, flag and config key of the <code>flextunnel</code> CLI, how the client decides which server a
      request goes to, what a server will accept, and when connections are made and closed. New to it? Start with{" "}
      <a href="/flextunnel/cli">Get started with the CLI</a>. The design behind all of it is in the{" "}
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
                "Run a client: its optional SOCKS5 and HTTP proxy listeners, plus the destinations and port forwards in its config.",
              ],
              [<code>client control</code>, "Attach the read-only terminal control panel to a running client."],
              [
                <code>client nc</code>,
                <>
                  Relay stdin and stdout through a running client to a <code>host:port</code> behind one of its
                  destinations (for ssh's <code>ProxyCommand</code>).
                </>,
              ],
              [<code>client help</code>, "Show the client subcommands and their help."],
              [
                <code>generate-iroh-key [-o FILE] [--force] [--json]</code>,
                <>
                  Generate a server identity key, to stdout without <code>-o</code>. <code>--force</code> overwrites
                  an existing file.
                </>,
              ],
              [
                <code>show-iroh-id --secret-file FILE [--json]</code>,
                <>
                  Print the endpoint ID of a key. It also takes <code>-c</code> or <code>--default-config</code> to
                  read <code>secret_file</code> from a server config.
                </>,
              ],
            ]}
          />
          <p>
            Client auth keys are made with the standalone{" "}
            <a href="https://github.com/flexaccessdev/flexaccess-keys">
              <code>flexaccess-keys</code>
            </a>{" "}
            command (<code>generate-auth-key</code>, <code>show-auth-key</code>), not by <code>flextunnel</code>.{" "}
            <code>server start</code> and <code>client start</code> with no arguments print their help.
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
              [<code>-c, --config FILE</code>, "Load settings from a TOML file; flags override it."],
              [
                <code>--default-config</code>,
                <>
                  Load <code>~/.config/flextunnel/server.toml</code>.
                </>,
              ],
              [<code>--secret-file FILE</code>, "The server's identity key."],
              [
                <code>--authorized-keys-file FILE</code>,
                <>
                  The authorized client public keys: one <code>ed25519-pub:…</code> per line, optional trailing
                  comment.
                </>,
              ],
              [
                <code>--relay-url URL</code>,
                <>
                  A custom relay; repeat it for more. See <a href="#relays">Relays</a>.
                </>,
              ],
              [
                <code>--relay-auth-token TOKEN</code>,
                <>
                  Bearer token sent to every custom relay. Only with <code>--relay-url</code>.
                </>,
              ],
              [
                <code>--relay-quic-addr-discovery BOOL</code>,
                <>
                  Whether the custom relays serve QUIC address discovery, all or none (default <code>true</code>).
                  Only with <code>--relay-url</code>.
                </>,
              ],
              [
                <code>--quick</code>,
                <>
                  An ephemeral one-off server: prompt for the client's endpoint ID and allow only that client, with no
                  auth key; make an in-memory identity, route everything, print its endpoint ID, and exit if the
                  client does not connect within five minutes. Needs an interactive terminal, takes no lock, saves
                  nothing. Conflicts with <code>-c</code>, <code>--default-config</code>, <code>--secret-file</code>{" "}
                  and <code>--authorized-keys-file</code>. See{" "}
                  <a href="/flextunnel/cli#quick">A quick throwaway tunnel</a>.
                </>,
              ],
            ]}
          />
          <p>
            The server takes a single-instance lock keyed by the start of its own endpoint ID (
            <code>~/.config/flextunnel/server-&lt;key&gt;.lock</code>). So one server runs per identity per user:
            servers with different identity keys, the desktop app's included, run side by side with no extra
            configuration, while a second start of the same identity is refused.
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
                  <code>~/.config/flextunnel/client.toml</code> is used if it exists.
                </>,
              ],
              [
                <code>--socks-port PORT</code>,
                <>
                  Run the SOCKS5 listener on <code>127.0.0.1:PORT</code>. Off unless set.
                </>,
              ],
              [
                <code>--http-port PORT</code>,
                <>
                  Run the HTTP proxy listener (<code>CONNECT</code> and plain-HTTP forwarding) on{" "}
                  <code>127.0.0.1:PORT</code>. Off unless set.
                </>,
              ],
              [
                <>
                  <code>--auth-key SECRET</code> / <code>--auth-key-file FILE</code>
                </>,
                <>
                  The client key for every destination that names no key file of its own: the inline{" "}
                  <code>ed25519-sec:…</code> secret, or the key file from <code>flexaccess-keys generate-auth-key</code>
                  .
                </>,
              ],
              [
                <code>--relay-url URL</code>,
                "A custom relay (repeatable) for every destination that names no relays of its own. Use the servers' set.",
              ],
              [
                <code>--relay-auth-token TOKEN</code>,
                <>
                  Bearer token sent to every custom relay. Only with <code>--relay-url</code>.
                </>,
              ],
              [
                <code>--relay-quic-addr-discovery BOOL</code>,
                <>
                  Whether those relays serve QUIC address discovery (default <code>true</code>). Only with{" "}
                  <code>--relay-url</code> or the config's top-level <code>relay_urls</code>, and only for the
                  destinations that use them.
                </>,
              ],
              [
                <code>--idle-timeout SECS</code>,
                <>
                  How long a destination's connection is kept with nothing using it (default 300; <code>0</code> never
                  closes an idle connection).
                </>,
              ],
              [
                <code>--quick</code>,
                <>
                  A self-contained ephemeral session, paired with <code>server start --quick</code>. Conflicts with{" "}
                  <code>-c</code>, <code>--auth-key</code>, <code>--auth-key-file</code> and{" "}
                  <code>--idle-timeout</code>. See <a href="/flextunnel/cli#quick">A quick throwaway tunnel</a>.
                </>,
              ],
            ]}
          />
          <p>
            The servers a client reaches are the <code>[[destinations]]</code> tables of its config; there is no flag
            for them. So <code>client start</code> always runs off a config, except with <code>--quick</code>: either{" "}
            <code>-c FILE</code>, or <code>~/.config/flextunnel/client.toml</code>, which is loaded when{" "}
            <code>client start</code> is given any other flag (<code>flextunnel client start --socks-port 1080</code>
            ). The config is checked at startup: an invalid destination or an ambiguous route stops the client before
            anything is bound.
          </p>
          <p>
            With neither a SOCKS5 nor an HTTP port, the client runs in <strong>port-forward-only mode</strong>: it
            serves its port forwards, <code>client nc</code> and the control panel.
          </p>
          <h3>Running more than one client</h3>
          <p>
            A client's single-instance lock and control socket are keyed by its <strong>name</strong>: the optional{" "}
            <code>name</code> key in its config, or <code>default</code>. One client reaches every server you
            configure, so a single unnamed client is the usual setup. Give a second config a different{" "}
            <code>name</code> to run two clients side by side; they need different proxy and forward ports too. A{" "}
            <code>--quick</code> client takes neither a lock nor a socket.
          </p>
        </>
      ),
    },
    {
      id: "control-and-nc",
      title: "client control and client nc",
      body: (
        <>
          <p>
            Both find a running client the same way: with no flags, by the <code>name</code> in{" "}
            <code>~/.config/flextunnel/client.toml</code> (or <code>default</code>); with <code>-c FILE</code>, by the
            name in that config; with <code>-n NAME</code>, by name directly. They talk to it over its control socket,{" "}
            <code>~/.config/flextunnel/client-&lt;name&gt;.sock</code> (a named pipe on Windows).
          </p>
          <p>
            <code>client control</code> is the read-only panel described in{" "}
            <a href="/flextunnel/cli#control-panel">The control panel</a>.
          </p>
          <CodeBlock
            code={`flextunnel client nc HOST PORT                # the client from ~/.config/flextunnel/client.toml
flextunnel client nc -c work.toml HOST PORT   # the client started from a specific config
flextunnel client nc -n work HOST PORT        # or by the client's name`}
          />
          <p>
            <code>client nc</code> opens one tunnel to <code>HOST:PORT</code> through the running client and relays it
            to stdin and stdout: a built-in netcat for ssh's <code>ProxyCommand</code>. <code>HOST</code> is routed
            like a port forward, so a destination's loopback name reaches that machine itself:
          </p>
          <CodeBlock
            title="~/.ssh/config"
            code={`Host office nas
    HostName %h.localhost.flextunnel.internal
    ProxyCommand flextunnel client nc %h %p`}
          />
          <p>
            With that, <code>ssh office</code> reaches the office machine's own sshd through its server, and{" "}
            <code>ssh nas</code> reaches the nas's: one client, three lines of ssh config.
          </p>
          <ul>
            <li>
              If the destination is not connected, <code>nc</code> waits while the client connects to it (up to 45
              seconds); otherwise the tunnel opens at once.
            </li>
            <li>It works with no SOCKS or HTTP port configured.</li>
            <li>
              Like a port forward, the target goes to the destination's server, which checks its allowlist and resolves
              the host. A host no destination routes is refused rather than connected directly.
            </li>
            <li>
              It fails with the reason (client not running, no destination routes the host, server unreachable,
              target refused), which ssh prints.
            </li>
            <li>
              It reaches clients started with <code>client start</code>. The desktop app's client has no control
              socket; reach it through its SOCKS port instead (
              <code>ProxyCommand nc -X 5 -x 127.0.0.1:&lt;port&gt; %h %p</code>).
            </li>
          </ul>
          <p>
            More ssh recipes, including git over ssh and ssh's own forwards, are in{" "}
            <a href="/flextunnel/proxy#ssh">Use the proxy from your apps</a>.
          </p>
        </>
      ),
    },
    {
      id: "config-files",
      title: "Configuration files",
      body: (
        <>
          <p>
            <code>server start</code> and <code>client start</code> read their settings from a TOML file:
          </p>
          <CodeBlock
            code={`flextunnel server start -c server.toml
flextunnel server start --default-config     # ~/.config/flextunnel/server.toml
flextunnel client start -c client.toml
flextunnel client start --socks-port 1080    # loads ~/.config/flextunnel/client.toml`}
          />
          <ul>
            <li>
              Precedence is <strong>flag › config file › built-in default</strong>, so you can keep a file and override
              settings on the command line. A list given as a flag replaces the file's list, it is not appended to it.
            </li>
            <li>
              The client's key is replaced as a unit: if the command line gives either <code>--auth-key</code> or{" "}
              <code>--auth-key-file</code>, the file's <code>auth_key_file</code> is ignored.
            </li>
            <li>
              Unknown or misspelled keys are rejected rather than silently ignored.
            </li>
            <li>
              Paths take <code>~</code> for the home directory.
            </li>
            <li>
              Private keys are always files in a config (<code>secret_file</code>, <code>auth_key_file</code>); there
              is no inline key. <code>--auth-key</code> exists only as a flag.
            </li>
            <li>
              The client's <code>[[destinations]]</code> and <code>[[forwards]]</code>, and the server's{" "}
              <code>routed_domains</code>, <code>routed_cidrs</code> and <code>[host_aliases]</code>, are config-file
              only: they describe routing policy and have no flags.
            </li>
          </ul>
          <p>
            The annotated examples are <a href={repo("client.toml.example")}>client.toml.example</a> and{" "}
            <a href={repo("server.toml.example")}>server.toml.example</a>; the tables below cover the same keys.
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
name           = "office"
server_node_id = "SERVER_ENDPOINT_ID"
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8"]

[[destinations]]
name           = "nas"
server_node_id = "NAS_ENDPOINT_ID"

[[forwards]]
label       = "db"
local_port  = 5432
remote_host = "db.corp.example"
remote_port = 5432`}
          />
          <h3>Top-level keys</h3>
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key(
                "name",
                <>
                  string, <code>"default"</code>
                </>,
                <>
                  This client's instance name: lowercase letters, digits, <code>-</code> and <code>_</code>. It keys
                  the single-instance lock and the control socket, so <code>client control</code> and{" "}
                  <code>client nc</code> find the client from this config (or by <code>-n</code>), and two clients can
                  run side by side under different names.
                </>,
              ),
              key(
                "socks_port",
                "port, off",
                <>
                  SOCKS5 listener on <code>127.0.0.1</code> only.
                </>,
              ),
              key(
                "http_port",
                "port, off",
                <>
                  HTTP proxy listener (<code>CONNECT</code> and absolute-URI plain-HTTP forwarding) on{" "}
                  <code>127.0.0.1</code> only. With neither port set, the client serves only forwards,{" "}
                  <code>client nc</code> and the panel.
                </>,
              ),
              key(
                "auth_key_file",
                "path",
                <>
                  This client's key file, from <code>flexaccess-keys generate-auth-key</code>, for every destination
                  that names no key of its own. Put its public entry (<code>flexaccess-keys show-auth-key</code>) in
                  each server's authorized keys file.
                </>,
              ),
              key(
                "relay_urls",
                "list of URLs, the default relays",
                <>
                  Custom relays (two or more for failover) for every destination that names none of its own. See{" "}
                  <a href="#relays">Relays</a>.
                </>,
              ),
              key(
                "relay_auth_token",
                "string",
                <>
                  Bearer token sent to every custom relay. Only valid with custom <code>relay_urls</code>.
                </>,
              ),
              key(
                "relay_quic_addr_discovery",
                <>
                  bool, <code>true</code>
                </>,
                <>
                  Whether the custom relays serve QUIC address discovery, all or none. Only valid with the top-level{" "}
                  <code>relay_urls</code>, and applies to the destinations that use them.
                </>,
              ),
              key(
                "idle_timeout_secs",
                "seconds, 300",
                <>
                  How long a destination's connection is kept with nothing using it, at most 31536000 (one year).{" "}
                  <code>0</code> never closes an idle connection (it is still opened only on first use).
                </>,
              ),
              key("[[destinations]]", "tables, at least one", "The servers this client reaches, one table each."),
              key("[[forwards]]", "tables, none", <a href="#port-forwards">Port forwards</a>),
            ]}
          />
          <h3>[[destinations]]</h3>
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key(
                "name",
                "string, required",
                <>
                  One DNS label, unique within the client: letters, digits and inner hyphens, up to 63, no dots, not{" "}
                  <code>--</code> as the third and fourth characters; case-insensitive.{" "}
                  <code>&lt;name&gt;.localhost.flextunnel.internal:&lt;port&gt;</code> reaches that port on the
                  server's own loopback.
                </>,
              ),
              key(
                "server_node_id",
                "string, required",
                <>
                  The server's endpoint ID (from <code>flextunnel show-iroh-id</code>). Unique within the client.
                </>,
              ),
              key(
                "routed_domains",
                "list, empty",
                <>
                  Further names sent through this server: an exact name, a <code>*.suffix</code> wildcard (subdomains
                  only), or <code>*</code> for every hostname. Names only; an IP address goes under{" "}
                  <code>routed_cidrs</code>. Resolved on the server, where its host aliases apply.
                </>,
              ),
              key(
                "routed_cidrs",
                "list, empty",
                <>
                  Further networks or bare IPs sent through this server. <code>*</code> never covers an IP; pair it with{" "}
                  <code>"0.0.0.0/0"</code> and <code>"::/0"</code> for a full tunnel.
                </>,
              ),
              key("auth_key_file", "path, the top-level one", "A key file for this destination only."),
              key(
                "relay_urls",
                "list, the top-level ones",
                <>
                  Relays for this destination only. A destination that names its own uses only its own{" "}
                  <code>relay_auth_token</code> and <code>relay_quic_addr_discovery</code>.
                </>,
              ),
              key(
                "relay_auth_token",
                "string",
                <>
                  Token for this destination's own <code>relay_urls</code>; only valid beside them.
                </>,
              ),
              key(
                "relay_quic_addr_discovery",
                <>
                  bool, <code>true</code>
                </>,
                <>
                  Whether this destination's own <code>relay_urls</code> serve QUIC address discovery; only valid
                  beside them.
                </>,
              ),
            ]}
          />
          <h3>[[forwards]]</h3>
          <Table
            head={["Key", "Type, default", "Meaning"]}
            rows={[
              key(
                "label",
                "string, empty",
                <>
                  Display only. Status rows show <code>remote_host:remote_port</code> when it is empty.
                </>,
              ),
              key(
                "local_port",
                "port, required",
                <>
                  The port to listen on, on <code>127.0.0.1</code> and <code>::1</code> only. Nonzero and unique.
                </>,
              ),
              key(
                "remote_host",
                "string, required",
                <>
                  A destination's <code>&lt;name&gt;.localhost.flextunnel.internal</code>, or an IP or name that a
                  destination routes. A host no destination routes is a startup error.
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
            Each <code>[[forwards]]</code> table listens on <code>localhost:local_port</code> and opens a stream to{" "}
            <code>remote_host:remote_port</code> through the destination that routes <code>remote_host</code>,
            connecting that server on the first forwarded connection. They are checked at startup (nonzero ports, a
            valid host, unique local ports, a destination that routes the host) and all come up with the client. There
            is no flag for them and nothing changes them live: edit the config and restart the client. A forward whose
            local port cannot bind is switched off, with the reason shown beside it in the panel.
          </p>
          <p>
            <strong>A forward always goes through a destination, never directly.</strong> That is the one way a
            forward's <code>remote_host</code> is routed differently from a proxy request, and it makes a host no
            destination routes a startup error (<code>forward #1: no destination routes example.org</code>).
          </p>
          <h3>Forwarding to a server's loopback</h3>
          <p>
            With ssh, <code>-L 8080:localhost:80</code> reaches the remote's own port 80. The flextunnel equivalent is{" "}
            <code>remote_host = "office.localhost.flextunnel.internal"</code>, which always means that server's own
            loopback and needs no server config. Any other spelling is an ordinary routed target: a destination must
            route it, and its server must allow it.
          </p>
          <Table
            head={[<code>remote_host</code>, "Client config needed", "Server config needed"]}
            rows={[
              [
                <>
                  a destination's loopback name, e.g. <code>office.localhost.flextunnel.internal</code>
                </>,
                "none (it is the destination)",
                "none",
              ],
              [
                <>
                  <code>127.0.0.1</code> / <code>::1</code>
                </>,
                <>
                  a loopback CIDR in that destination's <code>routed_cidrs</code>
                </>,
                <>
                  the same in the server's <code>routed_cidrs</code>, e.g. <code>["127.0.0.0/8", "::1"]</code>
                </>,
              ],
              [
                <code>localhost</code>,
                <>
                  <code>"localhost"</code> (or <code>"*"</code>) in that destination's <code>routed_domains</code>: it
                  is a hostname
                </>,
                <>
                  <code>"localhost"</code> (or <code>"*"</code>) in the server's <code>routed_domains</code>
                </>,
              ],
              [
                <>
                  a server host alias, e.g. <code>printer.corp.example</code>
                </>,
                <>
                  the name in that destination's <code>routed_domains</code>
                </>,
                <>
                  the name in the server's <code>routed_domains</code>
                </>,
              ],
            ]}
          />
          <p>
            When the server refuses a target, nothing is dialed: the client logs{" "}
            <code>Forward localhost:&lt;port&gt;: … rejected target: connection not allowed</code> and the local
            connection closes.
          </p>
          <p>
            Forwards bind loopback only. To expose one on another local address, or give two remote databases the same
            local port, see <a href="/flextunnel/proxy#custom-bind-addresses">Custom bind addresses</a>.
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
            code={`secret_file          = "./server.key"
authorized_keys_file = "./authorized_keys"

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
                  The server's identity key, from <code>flextunnel generate-iroh-key</code>. There is no inline
                  variant.
                </>,
              ),
              key(
                "authorized_keys_file",
                "path",
                <>
                  The authorized client keys: one <code>ed25519-pub:…</code> per line, optional trailing comment,{" "}
                  <code>#</code> lines ignored. Without it no client key is authorized.
                </>,
              ),
              key(
                "relay_urls",
                "list of URLs, the default relays",
                <>
                  Custom relays, two or more for failover. See <a href="#relays">Relays</a>.
                </>,
              ),
              key(
                "relay_auth_token",
                "string",
                <>
                  Bearer token sent to every custom relay. Only valid with custom <code>relay_urls</code>.
                </>,
              ),
              key(
                "relay_quic_addr_discovery",
                <>
                  bool, <code>true</code>
                </>,
                <>
                  Whether the custom relays serve QUIC address discovery, all or none. Only valid with custom{" "}
                  <code>relay_urls</code>; set it the same on the clients.
                </>,
              ),
              key(
                "routed_domains",
                "list, empty",
                <>
                  Names clients may reach through this server: exact, <code>*.suffix</code> or <code>*</code>. See{" "}
                  <a href="#server-allowlist">What a server accepts</a>.
                </>,
              ),
              key("routed_cidrs", "list, empty", "Networks or bare IPs clients may reach through this server."),
              key(
                "[host_aliases]",
                "table, none",
                <>
                  Names rewritten to another host on the server's network. See <a href="#host-aliases">Host aliases</a>
                  .
                </>,
              ),
            ]}
          />
          <Callout kind="warn" title="Keys before tables">
            <p>
              <code>routed_domains</code> and <code>routed_cidrs</code> are top-level keys, so they must appear before
              the <code>[host_aliases]</code> table: in TOML, bare keys after a <code>[table]</code> header belong to
              that table.
            </p>
          </Callout>
          <h3>The duplicate-ID blocklist</h3>
          <p>
            The server records confirmed duplicate client IDs in <code>~/.config/flextunnel/blocklist.json</code>, and
            its own ID if it finds it is a duplicate server; on the next start it refuses to run if its ID is listed.
            Delete the offending entry once the conflict is resolved. The path is fixed and deliberately not
            configurable. The check is a guard against mistakes, such as two clients or servers started with the same
            identity, not a defense against an adversary.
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
            Routing has two halves, each configured where it applies, and nothing about it crosses the connection.
            That is what lets a client decide where a request goes without being connected to anything.
          </p>
          {routeDiagram}
          <h3 id="client-routing">The client picks the destination</h3>
          <CodeBlock
            title="client.toml"
            code={`[[destinations]]
name           = "office"
server_node_id = "SERVER_ENDPOINT_ID"
routed_domains = ["*.corp.example", "httpbin.org"]
routed_cidrs   = ["10.0.0.0/8", "192.168.1.5"]

[[destinations]]
name           = "lab"
server_node_id = "LAB_ENDPOINT_ID"
routed_domains = ["*.dev.corp.example"]`}
          />
          <p>For each request, the most specific match wins:</p>
          <ol>
            <li>
              A destination's <code>&lt;name&gt;.localhost.flextunnel.internal</code>: that server's loopback.
            </li>
            <li>
              The rest of <code>flextunnel.internal</code>: the client's own{" "}
              <a href="/flextunnel/cli#status-pages">status pages</a>; other reserved names answer 404.
            </li>
            <li>
              An exact <code>routed_domains</code> entry, then the longest <code>*.suffix</code>, then <code>*</code>.
              For an IP target, the <code>routed_cidrs</code> entry with the longest prefix.
            </li>
            <li>
              Nothing matches: the proxy listeners connect <strong>directly</strong> from this device (a split
              tunnel), while a port forward or <code>client nc</code> is refused.
            </li>
          </ol>
          <p>
            So with the config above, <code>api.corp.example</code> goes to the office server and{" "}
            <code>x.dev.corp.example</code> to the lab server. Destinations may nest like that, but the{" "}
            <em>same</em> rule on two destinations is ambiguous and rejected at startup, as are two destinations with
            the same name. Every nesting between two destinations is logged at startup and shown on the status page
            and in the desktop app's destination pane and form.
          </p>
          <p>
            This suits an app that must send <em>all</em> its traffic to the local proxy, such as a WebView with a
            global proxy setting, when only some hosts should be tunneled. To send <strong>all</strong> traffic through
            one server (a full tunnel), give its destination the catch-alls:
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
            A server enforces its own lists as an <strong>allowlist</strong>, rejecting any target not on them (SOCKS5
            reply <code>0x02</code>, "connection not allowed by ruleset"). So a route must be on both sides to work: on
            the client's destination, to be sent to that server at all, and on the server, to be accepted. A route the
            client lists and the server does not is answered "connection not allowed"; one the server lists and the
            client does not is never sent, and connects directly. The allowlist enforces routing policy for trusted
            clients and catches misconfiguration; it is not an isolation boundary for untrusted clients.
          </p>
          <p>
            Two things reach a server <strong>outside</strong> its lists: its own loopback, under the destination's{" "}
            <code>&lt;name&gt;.localhost.flextunnel.internal</code>, and its status page. So a server with both lists
            omitted is valid: clients reach just the machine itself through it. An empty list never means "tunnel
            everything". If you use <a href="#host-aliases">host aliases</a>, list the alias names here too: the check
            is made on the requested name, before the server rewrites it.
          </p>
          <h3 id="matching">How entries match</h3>
          <ul>
            <li>
              Domain entries are exact (<code>example.com</code>), wildcard (<code>*.example.com</code>, which matches
              subdomains only, not the bare name), or <code>*</code> (every hostname), case-insensitive.
            </li>
            <li>
              CIDR entries match IP targets and take a bare IP as a single host; a default route (
              <code>0.0.0.0/0</code>, <code>::/0</code>) matches every IP.
            </li>
            <li>
              Hostnames are matched only against <code>routed_domains</code> and IPs only against{" "}
              <code>routed_cidrs</code>. An IP is always checked against <code>routed_cidrs</code>, even when it
              arrives in hostname form, so <code>*</code> never lets a raw IP through. For the same reason an IP
              address in <code>routed_domains</code>, with or without a trailing dot, is a config error.
            </li>
            <li>
              The two lists never cross: an omitted or empty list means that whole category is not routed. So{" "}
              <code>routed_domains</code> alone tunnels those names but connects every bare-IP target directly, and{" "}
              <code>routed_cidrs</code> alone tunnels those IPs but connects every hostname directly. The same holds on
              the server, which then rejects the other category.
            </li>
            <li>
              No <code>routed_domains</code> list, a client's or a server's, may name a reserved{" "}
              <code>flextunnel.internal</code> name.
            </li>
          </ul>
          <h3 id="checking-server-lists">Keeping the two sides in step</h3>
          <p>
            Nothing keeps the two sides' lists in step, but a client can read the server's. They are on the server's
            status page (<code>http://flextunnel.internal/servers/&lt;name&gt;/status.json</code>), and the{" "}
            <a href="/flextunnel/desktop#fetch-from-server">desktop app</a>'s destination form fills its routed fields from the server
            with <strong>Fetch from server</strong>, where one server's broad rule can end up over another's. A running
            client also checks on its own: each time a destination connects, it reads that server's lists, logs each of
            its rules the server routes only in part or not at all, and shows the result per rule on its status page
            and in the desktop app's destination pane.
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
            A server can map hostnames to addresses on its own network, so clients reach internal hosts by a name of
            your choosing. Add a <code>[host_aliases]</code> table to <code>server.toml</code> (config-file only):
          </p>
          <CodeBlock
            title="server.toml"
            code={`[host_aliases]
"printer.corp.example" = "192.168.1.50"   # another host on the server's network
"*.svc.corp.example"   = "192.168.1.60"   # any subdomain of svc.corp.example
"local.corp.example"   = "127.0.0.1"      # the server's own loopback
"node6.corp.example"   = "2001:db8::50"   # IPv6, written bare`}
          />
          <ul>
            <li>
              When a requested hostname matches a key (case-insensitive), the server rewrites it to the value, an IP or
              another hostname, keeps the requested port, and resolves and connects like any other target.
            </li>
            <li>
              A key is an exact hostname or a <code>*.suffix</code> wildcard (subdomains only), the same syntax as{" "}
              <code>routed_domains</code>. An exact key wins over any wildcard, and the longest wildcard wins among
              wildcards. A bare <code>*</code> is refused.
            </li>
            <li>
              Only hostnames are aliased: an IP address passes through unchanged in either form (<code>10.0.0.1</code>{" "}
              as an address or as a name, <code>10.0.0.1.</code> included), so a key must be a hostname. Keys under{" "}
              <code>flextunnel.internal</code> are refused, and two keys that differ only by case are an error.
            </li>
            <li>
              Write an IPv6 value bare, with no brackets and no port: <code>[::1]</code> fails to parse. A link-local
              address needs a zone ID (<code>fe80::1%eth0</code>).
            </li>
          </ul>
          <p>
            An alias only takes effect for a name that reaches the server: the client must route it (a destination's{" "}
            <code>routed_domains</code>) and the server must allow it (its own <code>routed_domains</code>). Use{" "}
            <code>socks5h://</code>, or a browser setting that resolves DNS through the proxy, so the name is resolved
            by the server and not locally.
          </p>
          <p>
            For the server's own loopback no alias is needed: the destination's loopback name always maps there, which
            also sidesteps Firefox refusing to proxy a literal <code>localhost</code> or <code>127.0.0.1</code>.
            Aliases are for other hosts on the server's network, or for reaching its loopback under a name of your
            own.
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
            A client holds <strong>no connection</strong> to a server until something is sent to it, and gives the
            connection up again once it is unused.
          </p>
          <ul>
            <li>
              <strong>First use connects.</strong> A request for a destination that is not connected, through a proxy
              listener, a port forward, or <code>client nc</code>, makes the client connect to that server, and is{" "}
              <strong>held</strong> while it does, for up to 45 seconds. The request then proceeds as if the connection
              had been there all along. Only a connection that never lands fails the request: network unreachable from
              the proxies (SOCKS5 reply <code>0x03</code>; the HTTP proxy answers <code>502 Bad Gateway</code>), an
              error from a forward or <code>nc</code>.
            </li>
            <li>
              <strong>Idle disconnects.</strong> A connection with no open stream for <code>idle_timeout_secs</code>{" "}
              (default 300; <code>--idle-timeout</code>) is closed. An open stream, an ssh session or a long download,
              keeps it up for as long as it lasts. <code>0</code> never closes an idle connection.
            </li>
            <li>
              <strong>A lost connection is redialed only if wanted.</strong> If requests are waiting, the client retries
              with exponential backoff and jitter (1 second, doubling to 60) until one succeeds or they give up
              waiting. If nothing is waiting, the destination just goes idle, and the next request redials, after
              whatever is left of the backoff, so a server that is down is still tried at most once per step. There is
              no background reconnect loop.
            </li>
            <li>
              <strong>A down server is not a reason to exit.</strong> A destination whose server is unreachable, or not
              up yet, only fails the requests for it; the client keeps running and the other destinations are
              unaffected.
            </li>
            <li>
              <strong>A rejected key fails fast.</strong> If a server refuses the client's key, requests for that
              destination fail at once instead of waiting, and the client tries again only after a backoff step.
            </li>
            <li>
              <strong>Each destination has its own endpoint</strong>, created when it connects and closed when it goes
              idle. After three failed attempts in a row in one outage, the next attempt rebuilds that endpoint;
              further rebuilds are at least 30 minutes apart during that outage. See the{" "}
              <a href={repo("docs/architecture.md#connection-policy-client")}>connection policy</a>.
            </li>
            <li>
              <strong>Targets no destination routes</strong> keep connecting directly, whatever state the destinations
              are in.
            </li>
          </ul>
          <p>
            The first request after an idle period pays for a fresh endpoint and connection: a bind plus a relay
            connection. With custom relays every relay is also probed beside the endpoint, which costs nothing while the
            relay the endpoint homes on works; if that one is down, the request waits until its probe has failed (up to
            10 seconds) and the endpoint has moved to another relay. If that delay shows, raise{" "}
            <code>idle_timeout_secs</code>.
          </p>
          <p>
            The <a href="/flextunnel/cli#control-panel">control panel</a> and the{" "}
            <a href="/flextunnel/cli#status-pages">status page</a> show each destination's state: the failed attempts
            so far, the last error, and when the next attempt is due.
          </p>
        </>
      ),
    },
    {
      id: "proxy-listeners",
      title: "The proxy listeners",
      body: (
        <>
          <ul>
            <li>
              <strong>SOCKS5 <code>CONNECT</code> only.</strong> There is no UDP <code>ASSOCIATE</code> and no{" "}
              <code>BIND</code>.
            </li>
            <li>
              Both listeners are <strong>unauthenticated</strong> and off unless configured, and they bind{" "}
              <code>127.0.0.1</code> only: you set just the port. Any local user or process that can reach them can
              use the tunnel, so flextunnel assumes a trusted, single-user machine. The client key authenticates the
              client process to the server; it does not authenticate local callers of the proxies, and is no
              substitute for access control on a shared machine.
            </li>
          </ul>
          <h3>HTTP proxy front-end</h3>
          <p>
            Add <code>--http-port</code> (or <code>http_port</code>) to run an HTTP proxy beside SOCKS5, for the many
            tools that only speak an HTTP proxy or whose SOCKS5 support resolves DNS on the client (<code>wget</code>,
            Docker pulls, npm and yarn, the JVM). It handles HTTPS, and any TCP, by <code>CONNECT</code> tunneling, and
            plain HTTP by absolute-URI forwarding. Either way the hostname reaches the proxy, so routed names are still
            resolved on their server.
          </p>
          <CodeBlock
            code={`flextunnel client start -c client.toml --http-port 8081

# HTTPS is tunneled with CONNECT; plain HTTP is forwarded
https_proxy=http://127.0.0.1:8081 curl https://wiki.corp.example/
http_proxy=http://127.0.0.1:8081  curl http://office.localhost.flextunnel.internal:8000/`}
          />
          <p>
            Plain-HTTP forwarding opens one upstream connection per request: it regenerates <code>Host</code> from the
            URI, strips hop-by-hop headers and adds <code>Connection: close</code>. Which listener each tool needs, with
            recipes, is in <a href="/flextunnel/proxy#which-listener">Use the proxy from your apps</a>; apps that speak
            neither proxy can use <a href="#port-forwards">port forwards</a>. The remaining HTTP proxy work is in the{" "}
            <a href={repo("docs/http-proxy-roadmap.md")}>HTTP proxy roadmap</a>.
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
            Both ends connect directly when they can and through a relay when they cannot. By default they use the
            public iroh relays and find each other through iroh's discovery. Custom relays are set with{" "}
            <code>relay_urls</code> (or <code>--relay-url</code>, repeated) on the server and the clients alike:
          </p>
          <CodeBlock
            code={`relay_urls       = ["https://relay-a.example", "https://relay-b.example"]
relay_auth_token = "shared-relay-secret"   # optional`}
          />
          <ul>
            <li>
              List two or more for failover. A server with a single custom relay runs with reduced redundancy, with no
              home-relay failover.
            </li>
            <li>
              Custom relays turn off iroh's internet discovery (pkarr and DNS): clients reach the server through relay
              hints instead. Local-network discovery (mDNS) stays on.
            </li>
            <li>
              <code>relay_auth_token</code> is a shared bearer token sent to every custom relay's WebSocket upgrade.
              It is only valid with custom relays, and rejected with the default ones.
            </li>
            <li>
              Set <code>relay_quic_addr_discovery = false</code> (or <code>--relay-quic-addr-discovery false</code>)
              for relays behind a Cloudflare Tunnel or another HTTP-only front: left on, iroh probes them for QUIC
              address discovery and each start can wait out its 3-second probe timeout. It applies to all the custom
              relays or none, is only valid with custom relays, and should be set the same on the server and its
              clients.
            </li>
          </ul>
          <h3>Per-destination relays</h3>
          <p>
            A client's top-level relay settings apply to every destination that names no relays of its own. A
            destination with its own <code>relay_urls</code> uses only its own <code>relay_auth_token</code> and{" "}
            <code>relay_quic_addr_discovery</code>, so servers on different relays can share one client:
          </p>
          <CodeBlock
            title="client.toml"
            code={`[[destinations]]
name                      = "nas"
server_node_id            = "NAS_ENDPOINT_ID"
auth_key_file             = "~/.config/flextunnel/nas.key"
relay_urls                = ["https://relay-c.example", "https://relay-d.example"]
relay_auth_token          = "nas-relay-secret"
relay_quic_addr_discovery = false`}
          />
          <p>
            A destination's token or discovery setting without its own <code>relay_urls</code> is an error, as is a
            top-level token or discovery setting with no top-level relays, even when every destination names its own.
          </p>
          <p>
            Relays, address lookup, the per-relay startup probe, relay tokens and running your own relay are documented
            once for all flexaccess tools:{" "}
            <a href={`${IROH_DOCS}/relays-and-address-lookup.md`}>relays and address lookup</a>,{" "}
            <a href={`${IROH_DOCS}/self-hosting.md`}>self-hosting a relay</a>, and the{" "}
            <a href={`${IROH_DOCS}/relay-failover.md`}>server's home-relay failover</a>.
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
            iroh asks the kernel for 7 MB UDP socket buffers. Linux grants at most <code>net.core.rmem_max</code> /{" "}
            <code>net.core.wmem_max</code>, which default to 208 KB, about two milliseconds of a gigabit. On a fast
            path the receive buffer then overflows whenever the process is a moment late, QUIC sees loss, and the
            transfer slows down. In the <a href={repo("docs/benchmarks.md")}>benchmarks</a>, raising the limits on both
            ends took a transfer from 2.0 to 2.7 Gbit/s, and on a 53 ms round trip from 0.7 to 1.06 Gbit/s.
          </p>
          <CodeBlock
            code={`sudo sysctl -w net.core.rmem_max=7500000 net.core.wmem_max=7500000

# keep it across reboots
printf 'net.core.rmem_max=7500000\\nnet.core.wmem_max=7500000\\n' | sudo tee /etc/sysctl.d/90-udp-buffers.conf`}
          />
          <p>
            Restart flextunnel afterwards: the buffers are sized when its sockets open. This is the only step here that
            needs root, and flextunnel runs without it, only slower on paths fast enough to fill the default.
          </p>
          <p>
            Alternatively, leave the limit alone and lift it for flextunnel only: a process holding{" "}
            <code>CAP_NET_ADMIN</code> gets the full buffers whatever the limit says. flextunnel needs the capability
            for nothing else, and it is a broad one (it covers the machine's network configuration), so grant it only
            where changing the sysctl is not an option. In a systemd system unit that is{" "}
            <code>AmbientCapabilities=CAP_NET_ADMIN</code> beside <code>User=</code>; a user unit cannot grant it.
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
            Logs go to stderr at <code>info</code>, with iroh's own logging quieted to <code>warn</code>. Set{" "}
            <code>RUST_LOG</code> to change that:
          </p>
          <CodeBlock code="RUST_LOG=flextunnel=debug flextunnel client start -c client.toml" />
          <p>
            Under systemd, see <a href="/flextunnel/cli#run-as-a-service">Run it as a service</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
