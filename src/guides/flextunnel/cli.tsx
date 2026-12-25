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
      Use flextunnel from the command line on Linux, macOS or Windows: install
      the <code>flextunnel</code> command, make your key, name a server as a
      destination, and reach what is behind it through the client's local SOCKS5
      proxy. Then the throwaway <code>--quick</code> tunnel, the status pages,
      the control panel, and keeping a client running under systemd. To run the
      server, see <a href="/flextunnel/server">Set up a server on Linux</a>, or
      on macOS and Windows{" "}
      <a href="/flextunnel/desktop#server">the desktop app's server</a>. Every
      flag and setting is in{" "}
      <a href="/flextunnel/config">Configuration and routing</a>.
    </>
  ),
  sections: [
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            By default, the install scripts download the latest stable release
            and check its checksum.
          </p>
          <CodeBlock
            title="Linux and macOS"
            code="curl -sSL https://flexaccessdev.github.io/flextunnel/install.sh | bash"
            wrap
          />
          <CodeBlock
            title="Windows (elevated PowerShell)"
            code="irm https://flexaccessdev.github.io/flextunnel/install.ps1 | iex"
            wrap
          />
          <p>
            On Linux and macOS it goes to <code>~/.local/bin</code>, with no
            root; the script says what to add to your <code>PATH</code> if
            needed. On Windows it installs to{" "}
            <code>C:\Program Files\flextunnel</code>, which is why the installer
            needs an Administrator PowerShell; running <code>flextunnel</code>{" "}
            afterwards does not. Prebuilt binaries cover Linux on amd64 and
            arm64 with glibc 2.28 or newer (RHEL 8, Debian 10, Ubuntu 20.04, and
            later), Apple Silicon Macs, and 64-bit Windows; each is on the{" "}
            <a href={`${REPO}/releases`}>GitHub Releases</a> page, gzipped for
            Linux and macOS (<code>.gz</code>) and zipped for Windows (
            <code>.zip</code>).
          </p>
          <p>
            On macOS, <code>flextunnel</code> run in a terminal has that
            terminal app's Local Network access, set under System Settings ›
            Privacy &amp; Security › Local Network. Without it, peers on the
            local network are neither discovered nor reached directly, and
            flextunnel logs one warning saying so; servers are still reached
            through relays and over direct paths across the internet.
          </p>
          <h3 id="install-release">
            Install a specific release or download only
          </h3>
          <p>
            To pin a release, pass its tag in place of <code>vX.Y.Z</code>; the
            installers take v0.0.133 or later, the releases that ship their
            binaries compressed:
          </p>
          <CodeBlock
            title="Linux and macOS"
            code="curl -sSL https://flexaccessdev.github.io/flextunnel/install.sh | bash -s -- vX.Y.Z"
            wrap
          />
          <CodeBlock
            title="Windows PowerShell"
            code={`$install = [scriptblock]::Create((irm https://flexaccessdev.github.io/flextunnel/install.ps1))
& $install vX.Y.Z`}
          />
          <p>
            In place of the tag, <code>--prerelease</code> (
            <code>-PreRelease</code> in PowerShell) installs the newest release,
            prereleases included. <code>--download-only</code> (
            <code>-DownloadOnly</code>), alone or with a tag, saves the binary
            to the current directory without installing it.
          </p>
          <p>
            A container image is published too: for a server, see{" "}
            <a href="/flextunnel/server#container">In a container</a>, and for a
            client inside a container that cannot run a VPN, see{" "}
            <a href="/flextunnel/from-containers">
              Reach private services from a container
            </a>
            .
          </p>
          <p>
            The same tunnel also comes as a{" "}
            <a href="/flextunnel/desktop">desktop app</a> and as apps for{" "}
            <a href="/flextunnel/ios">iOS</a> and{" "}
            <a href="/flextunnel/android">Android</a>.
          </p>
          <p>
            A client and a server connect when they speak the same protocol
            version, even when their release numbers differ. To see which
            protocol each end speaks, run <code>flextunnel --version</code> on
            the server and on any CLI client. It prints the release and the
            protocol, as in <code>flextunnel X.Y.Z (protocol N)</code>. The
            desktop app shows the same in its footer, and the iOS and Android
            apps show the number after the core version, as in{" "}
            <code>core X.Y.Z · protocol N</code>. A release that changes the
            protocol needs the server and every client upgraded together.
          </p>
          <Callout title="Pasting into zsh">
            <p>
              Run <code>setopt interactivecomments</code> first, or zsh reports{" "}
              <code>command not found</code> for the <code>#</code> comment
              lines in these snippets.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "make-keys",
      title: "Make your key",
      body: (
        <>
          <p>
            A client reaches a running flextunnel server: a{" "}
            <a href="/flextunnel/server">server on Linux</a>, or{" "}
            <a href="/flextunnel/desktop#server">the desktop app's server</a> on
            macOS or Windows. Its operator gives you two values, over a channel
            you trust: the server's <strong>endpoint ID</strong>, which is what
            the client dials, and the <strong>fingerprint</strong> of its
            authentication key (<code>SHA384:…</code>), which the client pins.
          </p>
          <p>
            The client also needs an <strong>authentication key</strong> of its
            own, an ML-DSA-87 key made with the separate{" "}
            <a href={KEYS}>
              <code>flexaccess-keys</code>
            </a>{" "}
            command. Only the command line needs it: the desktop, iOS and
            Android apps make their own keys.
          </p>
          <CodeBlock
            title="Linux and macOS"
            code="curl -sSL https://flexaccessdev.github.io/flexaccess-keys/install.sh | bash"
            wrap
          />
          <CodeBlock
            title="Windows (PowerShell, not elevated)"
            code="irm https://flexaccessdev.github.io/flexaccess-keys/install.ps1 | iex"
            wrap
          />
          <p>
            On Windows it installs for your user only and refuses an elevated
            PowerShell; open a new PowerShell afterwards so that{" "}
            <code>flexaccess-keys</code> is on your <code>PATH</code>. Then make
            the key and print its public key ID:
          </p>
          <CodeBlock
            code={`flexaccess-keys generate-client-key -o client.key
flexaccess-keys show-client-key --private-key-file client.key
#   → mldsa87-id:…`}
          />
          <p>
            Keep <code>client.key</code> private, and send the server's operator
            only the <code>mldsa87-id:…</code> public key ID, which is the
            SHA-384 of the key's public half with a checksum, so a mistyped one
            is refused instead of standing for another key: a Linux server lists
            it in its authorized-clients file, or adds it with{" "}
            <a href="/flextunnel/server#expiring-clients">an end date</a>, and
            the desktop app lists it under <strong>Authorized clients</strong>.
            The operator names the client on their side. The public key ID is
            also a line of <code>client.key</code>, and the client logs it when
            it starts.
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
            A client names each server it reaches as a{" "}
            <strong>destination</strong>. Add more <code>[[destinations]]</code>{" "}
            tables for more servers.
          </p>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080            # SOCKS5 on 127.0.0.1:1080, loopback only
auth_key_file = "./client.key"

[[destinations]]
name               = "office"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
# Optional: send more than the server machine itself through this server.
# The server must allow these too (its own routed_domains / routed_cidrs).
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8"]`}
          />
          <p>
            <code>name</code> is one DNS label of your choosing (letters, digits
            and hyphens).{" "}
            <code>office.localhost.flextunnel.internal:&lt;port&gt;</code> then
            reaches that port on the server machine itself.
          </p>
          <CodeBlock code="flextunnel client start -c client.toml" />
          <p>
            Starting the client connects nothing: it connects to a server on
            first use and disconnects after five minutes unused (
            <a href="/flextunnel/config#connection-lifecycle">
              Connection lifecycle
            </a>
            ).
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
            Point any SOCKS5 client at <code>127.0.0.1:1080</code>. Use{" "}
            <code>socks5h://</code>, so hostnames reach flextunnel as names:
            that is what routes them, and a routed name is then resolved by the
            server.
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
            For ssh no proxy port is needed: <code>flextunnel client nc</code>{" "}
            carries the connection through the running client.
          </p>
          <CodeBlock
            code="ssh -o ProxyCommand='flextunnel client nc %h %p' user@office.localhost.flextunnel.internal"
            wrap
          />
          <p>
            Recipes for git, kubectl, browsers and other apps are in{" "}
            <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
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
            For a "route everything through this box for a few minutes" session,{" "}
            <code>--quick</code> skips all of the above: no key files and no
            config. Each side makes keys for the session and never stores them,
            and you carry what each side prints to the other side's prompts. The
            check is the same as with saved keys: the server proves its key
            first, against the fingerprint entered on the client, and admits the
            one client key that was entered on it.
          </p>
          <TerminalDemo demo={flextunnel.demos[1]} />
          <Steps>
            <li>
              <p>
                On the client, run <code>flextunnel client start --quick</code>.
                It prints the public key ID of this client's key, the{" "}
                <code>mldsa87-id:…</code> line a server would list, and waits
                for the server's details.
              </p>
            </li>
            <li>
              <p>
                On the server, run <code>flextunnel server start --quick</code>.
                It asks for that client key, then prints its endpoint ID and its
                own key fingerprint (<code>SHA384:…</code>).
              </p>
            </li>
            <li>
              <p>
                Enter the server's endpoint ID and key fingerprint at the
                client's prompts, then a SOCKS5 and an HTTP proxy port; leave
                one blank to keep that proxy off. The client connects and shows
                the live control panel in that terminal.
              </p>
            </li>
          </Steps>
          <p>
            Both sides need an interactive terminal. Start the client first: the
            server asks for the key it prints. Each prompt takes only its own
            kind of value, so a server fingerprint is refused where the client
            key belongs. The quick server routes everything and exits if the
            client does not connect within five minutes. The client's one
            destination is named <code>quick</code>, so{" "}
            <code>quick.localhost.flextunnel.internal:&lt;port&gt;</code> is the
            server's own loopback. Quitting the panel (<kbd>q</kbd>) disconnects
            and exits.
          </p>
          <p>
            Quick sessions have no instance limit: any number can run at once,
            alongside a running <code>client start</code> and alongside each
            other, each with its own proxy ports. Each is driven only from its
            own panel; <code>client control</code>, <code>client status</code>{" "}
            and <code>client nc</code> reach the saved-config client, never a
            quick session.
          </p>
        </>
      ),
    },
    {
      id: "status-pages",
      title: "Status pages",
      body: (
        <>
          <p>
            <code>flextunnel.internal</code> is answered by the{" "}
            <strong>client itself</strong>, through either proxy listener,
            without connecting to anything. Open{" "}
            <code>http://flextunnel.internal/</code> in a browser that uses the
            proxy, or fetch it from a script:
          </p>
          <CodeBlock
            code={`# plain text
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.txt

# JSON
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.json`}
          />
          <p>
            It shows what each destination is doing (<code>idle</code>,{" "}
            <code>connecting</code>, <code>connected</code>,{" "}
            <code>backoff</code> while it waits to retry, or <code>failed</code>{" "}
            when the server refused this client) and the whole routing table,
            most specific rule first. A destination's rules show as{" "}
            <code>unchecked</code> until its first use, when the client first
            reads its server's lists.
          </p>
          <p>
            Every status page starts with the release and the protocol it
            speaks, as <code>flextunnel --version</code> prints them:{" "}
            <code>flextunnel X.Y.Z (protocol N)</code> on the page,{" "}
            <code>version</code> and <code>protocol</code> lines in{" "}
            <code>status.txt</code>, and <code>version</code> and{" "}
            <code>protocol</code> fields in <code>status.json</code>.
          </p>
          <p>
            Each server's own page, with its routed lists and host aliases, is
            under <code>/servers/&lt;name&gt;/</code>, with the same{" "}
            <code>status.txt</code> and <code>status.json</code> variants. Its{" "}
            <code>routed_domains</code> start with{" "}
            <code>*.localhost.flextunnel.internal</code> while the server lets
            clients reach its own loopback (<code>allow_implicit_loopback</code>
            ). Fetching it connects to that server.
          </p>
          <CodeBlock
            code="curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/servers/office/status.json"
            wrap
          />
          <p>
            Other <code>*.flextunnel.internal</code> names are reserved and
            answer with an HTTP 404.
          </p>
          <h3 id="status-json">The JSON fields</h3>
          <p>
            For scripts. The client's <code>status.json</code>, through either
            listener:
          </p>
          <CodeBlock
            code={`curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.json
curl -sS -x http://127.0.0.1:8081 http://flextunnel.internal/status.json`}
          />
          <p>
            At the top level: <code>version</code> (the release),{" "}
            <code>protocol</code> (the protocol version, which a server must
            match to connect), <code>socks_listen</code>,{" "}
            <code>http_listen</code>, <code>idle_timeout_secs</code>, the
            routing table under <code>routes</code>, and one entry per
            destination under <code>destinations</code>. Each{" "}
            <code>routes</code> entry:
          </p>
          <Table
            head={["Field", "Meaning"]}
            rows={[
              [<code>rule</code>, "The rule as configured."],
              [
                <code>kind</code>,
                <>
                  <code>loopback</code>, <code>exact</code>,{" "}
                  <code>wildcard</code>, <code>catch-all</code> or{" "}
                  <code>network</code>.
                </>,
              ],
              [<code>destination</code>, "The destination the rule sends to."],
              [
                <code>server</code>,
                <>
                  Whether that destination's server routes it too:{" "}
                  <code>allowed</code>, <code>partly allowed</code>,{" "}
                  <code>not allowed</code> (a loopback name, when the server
                  turned <code>allow_implicit_loopback</code> off),{" "}
                  <code>unchecked</code> (destination not used yet) or{" "}
                  <code>held</code> (an app such as the desktop app holds the
                  destination until it can set it up; the client refuses what it
                  matches instead of connecting it directly).
                </>,
              ],
              [
                <code>server_last_known</code>,
                <>
                  <code>server</code> comes from an earlier read: the latest is
                  still running or failed.
                </>,
              ],
              [
                <code>within</code>,
                <>
                  Other destinations' broader rules this one lies inside, as a
                  list of <code>{"{rule, destination}"}</code>.
                </>,
              ],
              [
                <code>narrower</code>,
                <>
                  Other destinations' narrower rules that lie inside this one,
                  as a list of <code>{"{rule, destination}"}</code>.
                </>,
              ],
            ]}
          />
          <p>
            Each <code>destinations</code> entry: <code>name</code>,{" "}
            <code>loopback_host</code>, <code>server_node_id</code>,{" "}
            <code>state</code> (<code>idle</code>, <code>connecting</code>,{" "}
            <code>connected</code>, <code>backoff</code> or <code>failed</code>
            ), <code>connected_secs</code>, <code>open_streams</code>,{" "}
            <code>waiting</code>, <code>client_node_id</code>,{" "}
            <code>failed_attempts</code>, <code>next_attempt_secs</code>,{" "}
            <code>last_error</code>, <code>routed_domains</code>,{" "}
            <code>routed_cidrs</code>, <code>relay_urls</code>,{" "}
            <code>server_routes</code> (the server's <code>routed_domains</code>{" "}
            and <code>routed_cidrs</code> as read on its latest connection,{" "}
            <code>null</code> before one), <code>server_routes_error</code>,{" "}
            <code>server_routes_pending</code> (a connection is reading them
            again), and <code>server_status</code>.
          </p>
          <p>
            A server's <code>/servers/&lt;name&gt;/status.json</code> has{" "}
            <code>version</code>, <code>protocol</code>,{" "}
            <code>server_node_id</code>, <code>routed_domains</code>,{" "}
            <code>routed_cidrs</code>, <code>host_aliases</code>, and the
            duplicate-ID blocklist's counts under{" "}
            <code>duplicate_id_blocklist</code>.
          </p>
        </>
      ),
    },
    {
      id: "control-panel",
      title: "The control panel",
      body: (
        <>
          <CodeBlock code="flextunnel client control" />
          <p>
            <code>client control</code> attaches a <strong>read-only</strong>{" "}
            terminal panel to a <strong>running</strong> client. It lists the
            destinations with their live state, the selected one's details, and
            the port forwards from the config.
          </p>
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
                  Show the selected destination's connection paths (direct or
                  relay); <kbd>Esc</kbd> closes.
                </>,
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
            Looking never connects anything. To change destinations or forwards,
            edit the config and restart the client.
          </p>
          <p>
            For scripts, <code>client status</code> prints the same once and
            exits. It adds each connected destination's connection paths (direct
            or relay, and which is in use) and the health of its custom relays.
          </p>
          <CodeBlock
            code={`flextunnel client status                 # as text
flextunnel client status --json          # as JSON
flextunnel client status --json | jq '.connections.office.paths[] | select(.selected)'`}
          />
          <p>
            With <code>--json</code> it prints <code>"state": "running"</code>{" "}
            with the client's listeners, <code>destinations</code> and{" "}
            <code>forwards</code>, and a <code>connections</code> object keyed
            by destination name with each connected one's <code>paths</code> (
            <code>kind</code> <code>direct</code> or <code>relay</code>,{" "}
            <code>display</code>, <code>selected</code>) and{" "}
            <code>custom_relays</code>. A client that is not running prints{" "}
            <code>"state": "not_running"</code>; either way it exits 0.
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
            One client reaches every server listed as a destination in its
            config, so a single systemd user unit is the usual setup, however
            many servers you have. For a server on Linux, see{" "}
            <a href="/flextunnel/server#service">Run it as a service</a> in the
            server guide.
          </p>
          <Steps>
            <li>
              <p>
                Write the client config at{" "}
                <code>~/.config/flextunnel/client.toml</code>, with a{" "}
                <code>[[destinations]]</code> table per server (see the{" "}
                <a href="/flextunnel/config#client-config">
                  client config reference
                </a>
                ). Give the key as a <code>~/</code> or absolute path, such as{" "}
                <code>auth_key_file = "~/.config/flextunnel/client.key"</code>:
                a relative path is read from the directory the client starts in,
                not the config file's.
              </p>
            </li>
            <li>
              <p>
                Save the unit, adjusting the path to <code>flextunnel</code> if
                yours differs:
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
              <p>
                Enable and start it, and let it start at boot and keep running
                after you log out:
              </p>
              <CodeBlock
                code={`systemctl --user daemon-reload
systemctl --user enable --now flextunnel-client
loginctl enable-linger "$USER"`}
              />
            </li>
          </Steps>
          <p>
            An unreachable server or a rejected key does not stop the client, so
            a restart loop means a config, key file or port problem: read the
            journal. A destination that never connects although its server runs
            may be on another protocol: compare{" "}
            <code>flextunnel --version</code> on both ends (see{" "}
            <a href="#install">Install</a>). For a server's state, use the{" "}
            <a href="#control-panel">control panel</a> or the{" "}
            <a href="#status-pages">status page</a>. After editing the config,
            restart the unit:
          </p>
          <CodeBlock
            code={`systemctl --user restart flextunnel-client
journalctl --user -u flextunnel-client -f     # follow its log`}
          />
          <h3 id="one-client-per-user">One client per user</h3>
          <p>
            A user runs one client. It reaches every destination in its config
            and connects each only while something uses it, so add servers as
            destinations rather than starting a second client;{" "}
            <code>client start</code> refuses to run while that user's client is
            running. For a temporary extra tunnel,{" "}
            <a href="#quick">
              <code>client start --quick</code>
            </a>{" "}
            has no instance limit and runs alongside it.
          </p>
        </>
      ),
    },
  ],
};

export default text;
