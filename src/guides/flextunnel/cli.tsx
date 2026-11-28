import { CodeBlock } from "../../components/code-block";
import { TerminalDemo } from "../../components/terminal-demo";
import { flextunnel } from "../../data";
import type { GuideText } from "../types";
import { Callout, Steps, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/flextunnel";
const KEYS = "https://github.com/flexaccessdev/flexaccess-keys";

const text: GuideText = {
  intro: (
    <>
      Install the <code>flextunnel</code> command, give a server its identity and a client its key, start both, and
      reach what is behind the server through the client's local SOCKS5 proxy. Then the throwaway{" "}
      <code>--quick</code> tunnel, the status pages, the control panel, and keeping a client running under systemd.
      Every flag and setting is in <a href="/flextunnel/config">Configuration and routing</a>.
    </>
  ),
  sections: [
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            The install scripts download the latest release of <code>flextunnel</code> (one binary, both the server
            and the client) and check its SHA-256 checksum before installing it.
          </p>
          <CodeBlock title="Linux and macOS" code="curl -sSL https://flexaccessdev.github.io/flextunnel/install.sh | bash" wrap />
          <CodeBlock title="Windows (elevated PowerShell)" code="irm https://flexaccessdev.github.io/flextunnel/install.ps1 | iex" wrap />
          <ul>
            <li>
              On Linux and macOS the binary goes to <code>~/.local/bin</code>, per user, with no root. If that
              directory is not on your <code>PATH</code> yet, the script says which line to add to your shell profile.
            </li>
            <li>
              On Windows it installs system-wide to <code>C:\Program Files\flextunnel</code> and adds it to the
              machine <code>PATH</code>, which is why the installer needs an elevated (Administrator) PowerShell.
              Running <code>flextunnel</code> afterwards needs no elevation.
            </li>
          </ul>
          <p>Options:</p>
          <Table
            head={["To", "Linux / macOS", "Windows"]}
            rows={[
              [
                "Install the latest prerelease",
                <code>curl … | bash -s -- --prerelease</code>,
                <>
                  <code>-PreRelease</code>, when that prerelease has a Windows build
                </>,
              ],
              ["Pin a release", <>pass the release tag as an argument</>, <>pass the release tag</>],
              [
                "Download without installing",
                <code>--download-only</code>,
                <code>-DownloadOnly</code>,
              ],
            ]}
          />
          <p>
            Prebuilt binaries cover Linux amd64 and arm64, macOS on Apple silicon, and Windows amd64. Prereleases are
            built for Linux and macOS but skip Windows. Every binary is on the{" "}
            <a href={`${REPO}/releases`}>GitHub Releases</a> page.
          </p>
          <h3>Container image</h3>
          <p>
            A multi-arch (amd64 and arm64) image is published at <code>ghcr.io/flexaccessdev/flextunnel</code>, tagged
            with each release, and <code>latest</code> for the newest stable one. Its entrypoint is{" "}
            <code>flextunnel</code>, so the arguments are the command's own:
          </p>
          <CodeBlock
            code={`docker run --rm -it -v "$PWD:/work" -w /work \\
  ghcr.io/flexaccessdev/flextunnel server start -c server.toml`}
          />
          <h3>The apps</h3>
          <p>
            The same tunnel comes as a tray app for macOS and Windows (<a href="/flextunnel/desktop">desktop guide</a>
            ) and as apps for <a href="/flextunnel/ios">iOS</a> and <a href="/flextunnel/android">Android</a>. They
            talk to the same servers as the command.
          </p>
          <Callout title="Pasting into zsh">
            <p>
              Many snippets on this page carry <code>#</code> comment lines. zsh, the macOS default shell, treats{" "}
              <code>#</code> as a comment at an interactive prompt only after <code>setopt interactivecomments</code>;
              without it a pasted comment line reports <code>command not found</code>. Run that once per session, or
              leave the comment lines out.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "make-keys",
      title: "Make the keys",
      body: (
        <>
          <p>
            The recording runs the next four steps on two Linux hosts: the server on the left, the client on the
            right.
          </p>
          <TerminalDemo demo={flextunnel.demos[0]} />
          <p>
            A server has an <strong>identity key</strong>. Its public half, the <strong>endpoint ID</strong>, is what
            clients dial, so a server needs no public address and no open port.
          </p>
          <CodeBlock
            title="On the server"
            code={`flextunnel generate-iroh-key -o server.key            # prints the server's endpoint ID
flextunnel show-iroh-id --secret-file server.key     # prints it again later`}
          />
          <p>
            Each client has its own Ed25519 <strong>auth key</strong>, made with the standalone{" "}
            <a href={KEYS}>
              <code>flexaccess-keys</code>
            </a>{" "}
            command (not by <code>flextunnel</code> itself). Install it the same way:
          </p>
          <CodeBlock title="Linux and macOS" code="curl -sSL https://flexaccessdev.github.io/flexaccess-keys/install.sh | bash" wrap />
          <CodeBlock title="Windows (PowerShell)" code="irm https://flexaccessdev.github.io/flexaccess-keys/install.ps1 | iex" wrap />
          <p>Then, on each client machine, make its key and print the public entry the server will need:</p>
          <CodeBlock
            title="On each client"
            code={`flexaccess-keys generate-auth-key "alice laptop" -o client.key
flexaccess-keys show-auth-key --private-key-file client.key
#   → ed25519-pub:… alice laptop`}
          />
          <p>
            Without <code>-o</code>, the generate commands print the key file instead of writing it. Keep{" "}
            <code>server.key</code> and every <code>client.key</code> private: they are written with mode{" "}
            <code>0600</code> on Unix, and each carries <code># Created:</code> and <code># Public key:</code> comment
            lines. The commands above all take <code>--json</code> for machine-readable output.
          </p>
          <p>
            Give the server's endpoint ID to the clients. Collect each client's <code>ed25519-pub:…</code> entry, which
            is not a secret, into the server's <strong>authorized keys file</strong>: one per line, with an optional
            comment after it, in the style of ssh's <code>authorized_keys</code>. Lines starting with <code>#</code>{" "}
            are ignored.
          </p>
          <CodeBlock
            title="authorized_keys"
            code={`ed25519-pub:XXXXXXXX alice laptop
ed25519-pub:YYYYYYYY build server`}
          />
        </>
      ),
    },
    {
      id: "start-server",
      title: "Start a server",
      body: (
        <>
          <p>
            A server needs its identity and the clients it authorizes. That alone lets clients reach the machine it
            runs on: its own <code>localhost</code>, on any port. The two routed lists are optional and say what else
            clients may reach through it.
          </p>
          <CodeBlock
            title="server.toml"
            code={`secret_file = "./server.key"
authorized_keys_file = "./authorized_keys"

# Optional: what else clients may reach through this server.
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8"]`}
          />
          <CodeBlock code="flextunnel server start -c server.toml" />
          <p>
            No root is needed. On startup it logs <code>flextunnel server Node ID: &lt;ENDPOINT_ID&gt;</code>: that is
            the ID to give clients.
          </p>
          <p>
            To let clients reach everything the server can, use the catch-alls{" "}
            <code>routed_domains = ["*"]</code> and <code>routed_cidrs = ["0.0.0.0/0", "::/0"]</code>. How the lists
            match, and why a route must be on both the client and the server, is under{" "}
            <a href="/flextunnel/config#routing">Routing</a>.
          </p>
          <p>
            One server runs per identity per user: a second start of the same identity key is refused, while servers
            with different keys, the desktop app's included, run side by side.
          </p>
        </>
      ),
    },
    {
      id: "start-client",
      title: "Start a client",
      body: (
        <>
          <p>
            A client names each server it reaches as a <strong>destination</strong>. One client can have any number of
            them; add more <code>[[destinations]]</code> tables for more servers.
          </p>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080            # SOCKS5 on 127.0.0.1:1080, loopback only
auth_key_file = "./client.key"

[[destinations]]
name           = "office"
server_node_id = "SERVER_ENDPOINT_ID"
# Optional: send more than the server machine itself through this server.
# The server must allow these too (its own routed_domains / routed_cidrs).
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8"]`}
          />
          <p>
            <code>name</code> is one DNS label of your choosing, unique within the client: letters, digits and inner
            hyphens, up to 63 characters, but not hyphens as the third and fourth characters (as in{" "}
            <code>xn--</code>). <code>office.localhost.flextunnel.internal:&lt;port&gt;</code> then reaches that port
            on the server machine itself.
          </p>
          <CodeBlock code="flextunnel client start -c client.toml" />
          <p>
            Starting the client connects nothing. It connects to a server the first time something is sent to it, and
            closes the connection again after five minutes unused. A client with twenty destinations holds no
            connection until one is used. See{" "}
            <a href="/flextunnel/config#connection-lifecycle">Connection lifecycle</a>.
          </p>
        </>
      ),
    },
    {
      id: "use-the-tunnel",
      title: "Use the tunnel",
      body: (
        <>
          <p>
            Point any SOCKS5 client at <code>127.0.0.1:1080</code>. Use <code>socks5h://</code>, so hostnames reach
            flextunnel as names: that is what routes them, and a routed name is then resolved by the server.
          </p>
          <CodeBlock
            code={`# A destination's loopback name is the server machine: here, its port 8000.
curl -x socks5h://127.0.0.1:1080 http://office.localhost.flextunnel.internal:8000/

# A routed name: resolved and connected by that server.
curl -x socks5h://127.0.0.1:1080 https://wiki.corp.example/

# On no destination's list: connected directly from this machine.
curl -x socks5h://127.0.0.1:1080 https://example.com`}
          />
          <p>
            For ssh no proxy port is needed: <code>flextunnel client nc</code> carries the connection through the
            running client.
          </p>
          <CodeBlock code="ssh -o ProxyCommand='flextunnel client nc -c client.toml %h %p' user@office.localhost.flextunnel.internal" wrap />
          <p>
            The first request to a destination waits while the client connects to it; later ones reuse the
            connection. Recipes for git, kubectl, browsers, tools that only speak an HTTP proxy, and apps that speak
            no proxy at all are in <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
          </p>
        </>
      ),
    },
    {
      id: "quick",
      title: "A quick throwaway tunnel",
      body: (
        <>
          <p>
            For a "route everything through this box for a few minutes" session, <code>--quick</code> skips all of the
            above: no key files and no config. There is no auth key at all. Each side enters the{" "}
            <strong>other side's endpoint ID</strong>: the client's ID becomes the server's one-entry allowlist,
            enforced at the TLS handshake, and dialing the server's ID is what authenticates the server.
          </p>
          <TerminalDemo demo={flextunnel.demos[1]} />
          <Steps>
            <li>
              <p>
                On the client, run <code>flextunnel client start --quick</code>. It prints this client's endpoint ID
                and waits for the server's.
              </p>
            </li>
            <li>
              <p>
                On the server, run <code>flextunnel server start --quick</code>. It asks for the client's endpoint ID,
                allows that client only, and prints its own endpoint ID.
              </p>
            </li>
            <li>
              <p>
                Enter the server's ID at the client's prompt, then a SOCKS5 and an HTTP proxy port; leave one blank to
                keep that proxy off, or pass <code>--socks-port</code> / <code>--http-port</code> to skip the question.
                The client connects and shows the live control panel in that terminal.
              </p>
            </li>
          </Steps>
          <CodeBlock
            code={`# On the client host (needs an interactive terminal)
flextunnel client start --quick

# On the server host (needs an interactive terminal)
flextunnel server start --quick`}
          />
          <p>Either side can start first: both wait at their prompt until the other's ID is entered.</p>
          <ul>
            <li>
              The quick server is a full tunnel (<code>routed_domains = ["*"]</code>,{" "}
              <code>routed_cidrs = ["0.0.0.0/0", "::/0"]</code>), and it exits on its own if the client does not
              connect within five minutes.
            </li>
            <li>
              The quick client has one destination, named <code>quick</code>, that routes everything: every request
              through its proxies goes through the quick server, and{" "}
              <code>quick.localhost.flextunnel.internal:&lt;port&gt;</code> is the server's own loopback. Unlike a
              regular client, it connects at once and stays connected.
            </li>
            <li>
              The panel is self-contained: it opens no control socket, so nothing else can attach to the client, and
              quitting it (<kbd>q</kbd>) disconnects the tunnel and exits rather than detaching.
            </li>
            <li>
              A quick client reads no config, so it has no port forwards. <code>--quick</code> cannot be combined
              with <code>-c</code>, a key, or <code>--idle-timeout</code>, nor on the server with <code>-c</code>,{" "}
              <code>--default-config</code>, <code>--secret-file</code> or <code>--authorized-keys-file</code>.
            </li>
            <li>
              Both sides are fully ephemeral: neither takes the single-instance lock, so a quick session can run beside
              a regular one or another quick one, and both forget everything when they exit.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "status-pages",
      title: "Status pages",
      body: (
        <>
          <p>
            <code>flextunnel.internal</code> is reserved by flextunnel and answered by the <strong>client itself</strong>
            , through either proxy listener, without connecting to anything. Open <code>http://flextunnel.internal/</code>{" "}
            in a browser that uses the proxy, or fetch it from a script:
          </p>
          <CodeBlock
            code={`# plain text, through the SOCKS5 listener on port 1080
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.txt

# JSON, through the same listener
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.json

# the same through the HTTP proxy listener
curl -sS -x http://127.0.0.1:8081 http://flextunnel.internal/status.json`}
          />
          <p>
            The page is HTML, <code>/status.txt</code> is plain text and <code>/status.json</code> is JSON; on{" "}
            <code>/</code>, an <code>Accept: application/json</code> or <code>text/plain</code> header picks the format
            too. It shows what each destination is doing (idle, connecting, connected, retrying) and the whole routing
            table, most specific rule first, after the reserved names: each rule, the destination it goes to, the
            other destinations' rules it lies inside or that lie inside it, and whether that destination's server
            routes it too.
          </p>
          <p>
            A destination reads its server's lists each time it connects, so until its first use its rules show as{" "}
            <code>unchecked</code>; while a later connection reads them again, or when that read fails, the earlier
            answer is shown as last known. In the desktop app, the rules of a destination still waiting for its key
            show as <code>held</code>: the client refuses what they match rather than connect it directly.
          </p>
          <h3>The client's JSON</h3>
          <Table
            head={["Field", "Meaning"]}
            rows={[
              [<code>version</code>, "The client's version."],
              [
                <>
                  <code>socks_listen</code>, <code>http_listen</code>
                </>,
                <>
                  The proxy listeners' addresses, <code>null</code> when off.
                </>,
              ],
              [
                <code>idle_timeout_secs</code>,
                <>
                  Seconds an unused connection is kept; <code>null</code> when one is never closed for idleness.
                </>,
              ],
              [<code>routes</code>, "The routing table, most specific first. A target no rule matches connects directly."],
              [<code>destinations</code>, "One entry per destination."],
            ]}
          />
          <p>
            Each <code>routes</code> entry:
          </p>
          <Table
            head={["Field", "Meaning"]}
            rows={[
              [<code>rule</code>, "The rule as written, or a destination's loopback name."],
              [
                <code>kind</code>,
                <>
                  <code>loopback</code>, <code>exact</code>, <code>wildcard</code>, <code>catch-all</code> or{" "}
                  <code>network</code>.
                </>,
              ],
              [<code>destination</code>, "The destination the rule sends its matches to."],
              [
                <code>server</code>,
                <>
                  What that destination's server makes of it: <code>loopback</code> (always served),{" "}
                  <code>allowed</code>, <code>partly allowed</code>, <code>not allowed</code>, <code>unchecked</code>{" "}
                  (not read from the server yet) or <code>held</code>.
                </>,
              ],
              [
                <code>server_last_known</code>,
                <>
                  <code>true</code> when <code>server</code> comes from an earlier read: the latest is still running or
                  failed.
                </>,
              ],
              [
                <code>within</code>,
                <>
                  Other destinations' broader rules this one lies inside (it wins over them for what it matches), each{" "}
                  <code>{"{rule, destination}"}</code>.
                </>,
              ],
              [
                <code>narrower</code>,
                <>
                  Other destinations' narrower rules that lie inside this one (they take what they match), each{" "}
                  <code>{"{rule, destination}"}</code>.
                </>,
              ],
            ]}
          />
          <p>
            Each <code>destinations</code> entry:
          </p>
          <Table
            head={["Field", "Meaning"]}
            rows={[
              [<code>name</code>, "The destination's name."],
              [
                <code>loopback_host</code>,
                <>
                  <code>&lt;name&gt;.localhost.flextunnel.internal</code>, the server's own loopback.
                </>,
              ],
              [<code>server_node_id</code>, "The server's endpoint ID."],
              [
                <code>state</code>,
                <>
                  <code>idle</code>, <code>connecting</code>, <code>connected</code>, <code>backoff</code> or{" "}
                  <code>failed</code>.
                </>,
              ],
              [
                <code>connected_secs</code>,
                <>
                  Seconds since the current connection was authenticated; <code>null</code> unless connected.
                </>,
              ],
              [<code>open_streams</code>, "Streams open on the connection."],
              [<code>waiting</code>, "Requests held while the destination connects."],
              [
                <code>client_node_id</code>,
                <>
                  This client's endpoint ID toward that server; <code>null</code> while idle.
                </>,
              ],
              [<code>failed_attempts</code>, "Failed connection attempts so far."],
              [
                <code>next_attempt_secs</code>,
                <>
                  Seconds until the next attempt may run (<code>0</code>: due now); <code>null</code> when there is no
                  failed attempt to retry.
                </>,
              ],
              [<code>last_error</code>, "The last error, if any."],
              [
                <>
                  <code>routed_domains</code>, <code>routed_cidrs</code>
                </>,
                "What the client sends to this destination.",
              ],
              [<code>relay_urls</code>, "The custom relays it uses, if any."],
              [
                <code>server_routes</code>,
                <>
                  The server's <code>routed_domains</code> and <code>routed_cidrs</code> as read on its latest
                  connection; <code>null</code> before one.
                </>,
              ],
              [<code>server_routes_error</code>, "Why the latest read of the server's lists failed."],
              [
                <code>server_routes_pending</code>,
                <>
                  <code>true</code> while a connection is reading them again; until then <code>server_routes</code> is
                  the last known answer.
                </>,
              ],
              [<code>server_status</code>, "The path of the server's own status page."],
            ]}
          />
          <h3>A server's status page</h3>
          <p>
            Each server's own page is under <code>/servers/&lt;name&gt;/</code>, with the same{" "}
            <code>status.txt</code> and <code>status.json</code> variants. Fetching it connects to that server if it
            is not connected.
          </p>
          <CodeBlock code="curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/servers/office/status.json" wrap />
          <p>
            The client reads the server's response and serves its body under headers of its own, sandboxed (
            <code>Content-Security-Policy: sandbox</code>), so a server's page shares no browser origin with the
            client's page or another server's. A server that does not answer within 30 seconds is a{" "}
            <code>502</code>. Its JSON:
          </p>
          <Table
            head={["Field", "Meaning"]}
            rows={[
              [<code>version</code>, "The server's version."],
              [<code>server_node_id</code>, "Its endpoint ID."],
              [
                <>
                  <code>routed_domains</code>, <code>routed_cidrs</code>
                </>,
                "What it allows clients to reach.",
              ],
              [
                <code>host_aliases</code>,
                <>
                  Its <a href="/flextunnel/config#host-aliases">host aliases</a>, each{" "}
                  <code>{"{name, target}"}</code>.
                </>,
              ],
              [
                <code>duplicate_id_blocklist</code>,
                <>
                  <code>{"{file, blocked_clients, conflicted_servers}"}</code>: the blocklist's path and how many
                  duplicate client IDs and conflicting servers it lists.
                </>,
              ],
            ]}
          />
          <p>
            Other <code>*.flextunnel.internal</code> names, including a <code>*.localhost.flextunnel.internal</code>{" "}
            that no destination has, are reserved and answer with an HTTP 404. No <code>routed_domains</code> list, a
            client's or a server's, may name a reserved name.
          </p>
        </>
      ),
    },
    {
      id: "server-loopback",
      title: "A server's loopback",
      body: (
        <>
          <p>
            A destination's loopback name <strong>is</strong> the server machine:{" "}
            <code>office.localhost.flextunnel.internal:8000</code> is port 8000 on that server's own{" "}
            <code>localhost</code>.
          </p>
          <CodeBlock
            code={`# a web app listening on the office server's loopback port 8000
curl -sS -x socks5h://127.0.0.1:1080 http://office.localhost.flextunnel.internal:8000/`}
          />
          <ul>
            <li>
              It needs no server config: it bypasses the server's routed lists and host aliases, and works with both
              lists empty.
            </li>
            <li>
              The server dials it on both <code>127.0.0.1</code> and <code>::1</code>, so a service bound to only one
              of them is still reached.
            </li>
            <li>
              It works from the proxies, as a port forward's <code>remote_host</code>, and with{" "}
              <code>client nc</code>.
            </li>
            <li>
              It lives in the reserved <code>flextunnel.internal</code> namespace, so a destination's name never
              shadows a real host: the bare name <code>office</code> is routed (or not) like any other name.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "control-panel",
      title: "The control panel",
      body: (
        <>
          <CodeBlock
            code={`flextunnel client control                # the client from ~/.config/flextunnel/client.toml
flextunnel client control -c work.toml   # the client started from a specific config
flextunnel client control -n work        # or by the client's name`}
          />
          <p>
            <code>client control</code> attaches a <strong>read-only</strong> terminal panel to a{" "}
            <strong>running</strong> client, over its control socket (
            <code>~/.config/flextunnel/client-&lt;name&gt;.sock</code>; a named pipe on Windows). It runs as the same
            user as the client, with no elevated privilege on either end.
          </p>
          <ul>
            <li>
              It lists the client's <strong>destinations</strong> with their live state: idle, connecting, connected
              with its uptime and open streams, or retrying with the failed attempts so far and when the next is due.
            </li>
            <li>
              The selected destination's details show its server and client endpoint IDs, the last error, and what it
              routes.
            </li>
            <li>
              Below are the <strong>port forwards</strong> from the client's config with their live state (listening,
              active connections, or switched off with the reason its port could not bind) and the destination each
              goes through.
            </li>
          </ul>
          <Table
            head={["Key", "Does"]}
            rows={[
              [
                <>
                  <kbd>↑</kbd> <kbd>↓</kbd> (or <kbd>k</kbd> <kbd>j</kbd>)
                </>,
                "Select a destination.",
              ],
              [
                <kbd>p</kbd>,
                <>
                  Show the selected destination's connection paths (direct or relay) and its custom relays' health;{" "}
                  <kbd>r</kbd> refreshes them, <kbd>Esc</kbd> closes.
                </>,
              ],
              [
                <>
                  <kbd>[</kbd> <kbd>]</kbd>
                </>,
                "Scroll the details.",
              ],
              [
                <>
                  <kbd>PgUp</kbd> <kbd>PgDn</kbd>
                </>,
                "Scroll the forwards.",
              ],
              [
                <>
                  <kbd>q</kbd> (or <kbd>Esc</kbd>)
                </>,
                "Detach. The client keeps running.",
              ],
            ]}
          />
          <p>
            Looking never connects anything: a destination shown as idle stays idle. Nothing can be changed from the
            panel either; destinations and forwards are fixed by the config for the life of the client, so edit the
            config and restart the client to change them. Several panels can attach at once.
          </p>
        </>
      ),
    },
    {
      id: "run-as-a-service",
      title: "Run it as a service",
      body: (
        <>
          <p>
            One systemd user unit runs one client, and one client reaches every server listed as a destination in its
            config, connecting to each only when it is used. So a single unit is the usual setup, however many servers
            you have.
          </p>
          <Steps>
            <li>
              <p>
                Write the client config at <code>~/.config/flextunnel/client.toml</code>, with a{" "}
                <code>[[destinations]]</code> table per server (see the{" "}
                <a href="/flextunnel/config#client-config">client config reference</a>). Destinations share the
                top-level <code>auth_key_file</code> unless one names its own; every server must authorize the key its
                destination uses.
              </p>
            </li>
            <li>
              <p>
                Save the unit, adjusting the path to <code>flextunnel</code> if yours differs:
              </p>
              <CodeBlock
                title="~/.config/systemd/user/flextunnel-client.service"
                code={`[Unit]
Description=flextunnel client

[Service]
ExecStart=%h/.local/bin/flextunnel client start -c %h/.config/flextunnel/client.toml
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target`}
              />
            </li>
            <li>
              <p>Enable and start it, and let it start at boot and keep running after you log out:</p>
              <CodeBlock
                code={`systemctl --user daemon-reload
systemctl --user enable --now flextunnel-client
loginctl enable-linger "$USER"`}
              />
            </li>
          </Steps>
          <h3>Connections and restarts</h3>
          <p>
            The client starts without connecting to anything, so the unit needs no ordering on{" "}
            <code>network-online.target</code> (which a user manager cannot order against anyway). A destination
            connects on first use and disconnects after <code>idle_timeout_secs</code> without an open stream.
          </p>
          <p>
            An unreachable server does not stop the process: requests for that destination wait and are retried with
            backoff, and fail if it does not come back in time, while the other destinations carry on. A server that
            rejects the client's key fails that destination's requests at once, and the process still keeps running.
            So <code>Restart=on-failure</code> only ever restarts for something that needs you: an invalid config, an
            unreadable key file, or a listener port already in use. If a unit keeps restarting, read its journal. A
            server outage or a rejected key never shows as a restart; look at the{" "}
            <a href="#control-panel">control panel</a> or the <a href="#status-pages">status page</a>.
          </p>
          <h3>Changes, the panel and logs</h3>
          <p>
            A bare <code>flextunnel client control</code> finds this client, since it was started from{" "}
            <code>~/.config/flextunnel/client.toml</code>; so does <code>flextunnel client nc</code>, for example as an
            ssh <code>ProxyCommand</code>. Idle is a normal state: nothing has used that destination lately. To change
            destinations, ports, forwards or anything else, edit the config and restart the unit:
          </p>
          <CodeBlock
            code={`systemctl --user restart flextunnel-client
journalctl --user -u flextunnel-client -f     # follow its log`}
          />
          <p>
            For debug logs, run <code>systemctl --user edit flextunnel-client</code> and add:
          </p>
          <CodeBlock
            code={`[Service]
Environment=RUST_LOG=flextunnel=debug`}
          />
          <h3>More than one client</h3>
          <p>
            A second client is only needed for a second set of local ports, say a separate SOCKS port for another
            browser profile. Each client needs its own <code>name</code> in its config (it keys the lock and the
            control socket; the default is <code>default</code>) and its own proxy and forward ports. A template unit
            keeps them apart, one config per instance:
          </p>
          <CodeBlock
            title="~/.config/systemd/user/flextunnel-client@.service"
            code={`[Unit]
Description=flextunnel client (%i)

[Service]
ExecStart=%h/.local/bin/flextunnel client start -c %h/.config/flextunnel/%i.toml
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target`}
          />
          <p>
            With <code>name = "work"</code> in <code>work.toml</code> and <code>name = "home"</code> in{" "}
            <code>home.toml</code>:
          </p>
          <CodeBlock
            code={`systemctl --user enable --now flextunnel-client@work flextunnel-client@home
flextunnel client control -n work`}
          />
          <p>
            Two instances with the same <code>name</code> contend for the same lock: the second fails, and systemd
            retries it until the conflict is resolved.
          </p>
        </>
      ),
    },
  ],
};

export default text;
