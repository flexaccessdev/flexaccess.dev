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
      Install the <code>flextunnel</code> command, give a server its identity
      and authentication keys and a client its key, start both, and reach what
      is behind the server through the client's local SOCKS5 proxy. Then the
      throwaway <code>--quick</code> tunnel, the status pages, the control
      panel, and keeping a client running under systemd. Every flag and setting
      is in <a href="/flextunnel/config">Configuration and routing</a>.
    </>
  ),
  sections: [
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            One binary is both the server and the client. By default, the
            install scripts download the latest stable release and check its
            checksum.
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
            afterwards does not. Every binary is on the{" "}
            <a href={`${REPO}/releases`}>GitHub Releases</a> page.
          </p>
          <h3>Install a specific release or download only</h3>
          <p>
            To pin a release, pass its tag in place of <code>vX.Y.Z</code>:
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
            <code>-PreRelease</code> in PowerShell) installs the latest
            prerelease. <code>--download-only</code> (<code>-DownloadOnly</code>
            ), alone or with a tag, saves the binary to the current directory
            without installing it.
          </p>
          <p>
            A container image is published at{" "}
            <code>ghcr.io/flexaccessdev/flextunnel</code>, with{" "}
            <code>flextunnel</code> as its entrypoint:
          </p>
          <CodeBlock
            code={`docker run --rm -it -v "$PWD:/work" -w /work \\
  ghcr.io/flexaccessdev/flextunnel server start -c server.toml`}
          />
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
            <code>core X.Y.Z · protocol N</code>. Older releases may omit the
            number. In that case, check <code>PROTOCOL_VERSION</code> in{" "}
            <code>crates/flextunnel-core/src/proxy/signaling.rs</code> at the
            reported core release tag. A release that changes the protocol needs
            the server and every client upgraded together.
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
      title: "Make the keys",
      body: (
        <>
          <p>
            The recording runs the next four steps on two Linux hosts: the
            server on the left, the client on the right.
          </p>
          <TerminalDemo demo={flextunnel.demos[0]} />
          <p>
            A server has an <strong>identity key</strong>. Its public half, the{" "}
            <strong>endpoint ID</strong>, is what clients dial, so a server
            needs no public address and no open port.
          </p>
          <CodeBlock
            title="On the server"
            code={`flextunnel generate-iroh-key -o server.key            # prints the server's endpoint ID
flextunnel show-iroh-id --secret-file server.key     # prints it again later`}
          />
          <p>
            The server and each client also have an{" "}
            <strong>authentication key</strong>, an ML-DSA-87 key made with the
            separate{" "}
            <a href={KEYS}>
              <code>flexaccess-keys</code>
            </a>{" "}
            command. Install it on the server and on each client the same way:
          </p>
          <CodeBlock
            title="Linux and macOS"
            code="curl -sSL https://flexaccessdev.github.io/flexaccess-keys/install.sh | bash"
            wrap
          />
          <CodeBlock
            title="Windows (PowerShell)"
            code="irm https://flexaccessdev.github.io/flexaccess-keys/install.ps1 | iex"
            wrap
          />
          <p>
            On the server, make its authentication key and print its{" "}
            <strong>fingerprint</strong>. Clients pin it: on every connection
            the server has to prove this key before a client sends it its own
            ML-DSA-87 key, its proof or any traffic.
          </p>
          <CodeBlock
            title="On the server"
            code={`flexaccess-keys generate-auth-key "office server" -o server-auth.key
flexaccess-keys show-auth-key --private-key-file server-auth.key --fingerprint
#   → SHA384:…`}
          />
          <p>
            Then, on each client machine, make its key and print the public
            entry the server will need:
          </p>
          <CodeBlock
            title="On each client"
            code={`flexaccess-keys generate-auth-key "alice laptop" -o client.key
flexaccess-keys show-auth-key --private-key-file client.key
#   → mldsa87-pub:… alice laptop`}
          />
          <p>
            Keep <code>server.key</code>, <code>server-auth.key</code> and every{" "}
            <code>client.key</code> private. Give the clients the server's
            endpoint ID and key fingerprint, over a channel you trust, and put
            each client's <code>mldsa87-pub:…</code> entry in the server's{" "}
            <strong>authorized keys file</strong>, one per line. The entries are
            long, about 3.5 KB each, so copy them whole:
          </p>
          <CodeBlock
            title="authorized_keys"
            code={`mldsa87-pub:XXXXXXXX alice laptop
mldsa87-pub:YYYYYYYY build server`}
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
            A server needs its identity, its authentication key, and the clients
            it authorizes. That alone lets clients reach the machine it runs on:
            its own <code>localhost</code>, on any port. The two routed lists
            are optional and say what else clients may reach through it.
          </p>
          <CodeBlock
            title="server.toml"
            code={`secret_file = "./server.key"
auth_key_file = "./server-auth.key"
authorized_keys_file = "./authorized_keys"

# Optional: what else clients may reach through this server.
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8"]`}
          />
          <CodeBlock code="flextunnel server start -c server.toml" />
          <p>
            Restart the server after editing its authorized keys file so it
            loads the updated list.
          </p>
          <p>
            No root is needed. On startup it logs{" "}
            <code>flextunnel server Node ID: &lt;ENDPOINT_ID&gt;</code> and{" "}
            <code>flextunnel server key fingerprint: SHA384:…</code>: the two
            values to give clients. To let clients reach everything the server
            can, use <code>routed_domains = ["*"]</code> and{" "}
            <code>routed_cidrs = ["0.0.0.0/0", "::/0"]</code>; see{" "}
            <a href="/flextunnel/config#routing">Routing</a>. To keep a server
            running across reboots, and for the rest of running one, see{" "}
            <a href="/flextunnel/server">Set up a server</a>.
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
            code="ssh -o ProxyCommand='flextunnel client nc -c client.toml %h %p' user@office.localhost.flextunnel.internal"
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
            and the two sides exchange <strong>key fingerprints</strong> at the
            prompts. The check is the same as with saved keys: the server proves
            its key first, and admits the one client key whose fingerprint was
            entered.
          </p>
          <TerminalDemo demo={flextunnel.demos[1]} />
          <Steps>
            <li>
              <p>
                On the client, run <code>flextunnel client start --quick</code>.
                It prints this client's key fingerprint and waits for the
                server's details.
              </p>
            </li>
            <li>
              <p>
                On the server, run <code>flextunnel server start --quick</code>.
                It asks for the client's key fingerprint, then prints its
                endpoint ID and its own key fingerprint.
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
            server asks for the fingerprint it prints. The quick server routes
            everything and exits if the client does not connect within five
            minutes. The client's one destination is named <code>quick</code>,
            so <code>quick.localhost.flextunnel.internal:&lt;port&gt;</code> is
            the server's own loopback. Quitting the panel (<kbd>q</kbd>)
            disconnects and exits.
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
            It shows what each destination is doing (idle, connecting,
            connected, retrying) and the whole routing table, most specific rule
            first. A destination's rules show as <code>unchecked</code> until
            its first use, when the client first reads its server's lists.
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
            <code>status.txt</code> and <code>status.json</code> variants.
            Fetching it connects to that server.
          </p>
          <CodeBlock
            code="curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/servers/office/status.json"
            wrap
          />
          <p>
            Other <code>*.flextunnel.internal</code> names are reserved and
            answer with an HTTP 404. The JSON fields are listed in{" "}
            <a href={`${REPO}/blob/main/docs/status-json.md`}>
              docs/status-json.md
            </a>
            .
          </p>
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
            many servers you have. For a server, see{" "}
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
                ).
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
          <h3>More than one client</h3>
          <p>
            A second client is only needed for a second set of local ports. Give
            each config its own <code>name</code> and ports, and use a template
            unit, one config per instance:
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
          <CodeBlock
            code={`systemctl --user enable --now flextunnel-client@work flextunnel-client@home
flextunnel client control -n work`}
          />
        </>
      ),
    },
  ],
};

export default text;
