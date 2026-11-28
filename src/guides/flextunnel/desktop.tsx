import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Still, Table, Ui, UiPath } from "../visuals";

const LOOPBACK = "<name>.localhost.flextunnel.internal";
const SERVER_PAGE = "http://flextunnel.internal/servers/<name>/";
const RELEASES = "https://github.com/flexaccessdev/flextunnel/releases/latest";

const text: GuideText = {
  intro: (
    <>
      flextunnel's tray app for macOS and Windows. It has two roles of equal weight, and you can use either one or
      both: a <strong>client</strong> of any number of flextunnel servers elsewhere, with a local SOCKS5 or HTTP proxy
      and port forwards, and this computer's own <strong>server</strong>, run inside the app. Nothing needs a
      terminal. The app lives in the menu bar or system tray and keeps running with its window closed.
    </>
  ),
  sections: [
    {
      id: "what-you-need",
      title: "What you need",
      body: (
        <>
          <p>To use the app as a client:</p>
          <ul>
            <li>
              A running flextunnel server, and its <strong>endpoint ID</strong>. The server can be a{" "}
              <a href="/flextunnel/cli">CLI server</a> or another computer running this app in its server role (see{" "}
              <a href="#server">The server</a>).
            </li>
            <li>
              The public half of this app's auth key on that server's authorized keys. On a CLI server, that is a line
              in its authorized-keys file; on a desktop server, an entry under <Ui>Authorized clients</Ui>. You make
              the key in the app (see <a href="#keys">Auth keys</a>).
            </li>
          </ul>
          <p>
            To use the app as a server, you need nothing else: the app generates the server's identity, and you
            authorize each client's public key.
          </p>
          <p>The app runs on Apple-silicon Macs (arm64) and 64-bit Windows (amd64).</p>
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            Each stable flextunnel release has two installers on the{" "}
            <a href={RELEASES}>releases page</a>: <code>flextunnel-desktop-macos-arm64.dmg</code> and{" "}
            <code>flextunnel-desktop-windows-amd64.msi</code>. They are <strong>unsigned</strong>, so macOS
            Gatekeeper and Windows SmartScreen warn about them. The simplest way around both is to download with a
            command-line tool instead of a browser: browsers mark downloaded files, and <code>curl</code> does not.
          </p>

          <h3 id="install-macos">macOS</h3>
          <Steps>
            <li>
              <p>Download the disk image from the terminal:</p>
              <CodeBlock
                title="Terminal"
                code={`curl -fL -o flextunnel-desktop.dmg \\\n  ${RELEASES}/download/flextunnel-desktop-macos-arm64.dmg`}
              />
            </li>
            <li>
              Double-click the <code>.dmg</code> to open it, drag <code>flextunnel.app</code> onto the{" "}
              <Ui>Applications</Ui> shortcut in its window (choose <Ui>Replace</Ui> if an older copy is there), then
              eject the disk image.
            </li>
            <li>Open flextunnel from Applications.</li>
          </Steps>
          <p>
            If you downloaded the <code>.dmg</code> with a browser, macOS says <em>"flextunnel" is damaged and can't
            be opened</em>: the quarantine flag on the download carries over to the app you copy out of it. Remove it
            after installing:
          </p>
          <CodeBlock title="Terminal" code="xattr -cr /Applications/flextunnel.app" />
          <p>
            Or right-click the app and choose <Ui>Open</Ui> the first time.
          </p>
          <Callout title="Pasting into zsh">
            <p>
              zsh, the default macOS shell, treats a pasted <code>#</code> line as a command unless{" "}
              <code>setopt interactivecomments</code> is set. Leave out comment lines when you paste, or run that once
              per session.
            </p>
          </Callout>

          <h3 id="install-windows">Windows</h3>
          <Steps>
            <li>
              <p>
                Download the installer with <code>curl.exe</code> (part of Windows 10 and later) or PowerShell:
              </p>
              <CodeBlock
                title="PowerShell"
                code={`curl.exe -fL -o flextunnel-desktop.msi \`\n  ${RELEASES}/download/flextunnel-desktop-windows-amd64.msi`}
              />
            </li>
            <li>Run the downloaded <code>.msi</code>.</li>
          </Steps>
          <p>
            If you downloaded it with a browser, SmartScreen shows <em>"Windows protected your PC"</em>. Either strip
            the browser's mark first, with <code>Unblock-File .\flextunnel-desktop-windows-amd64.msi</code> or
            right-click → <UiPath parts={["Properties", "Unblock"]} />, or click{" "}
            <UiPath parts={["More info", "Run anyway"]} /> in the warning.
          </p>

          <h3 id="start-at-login">Start at login</h3>
          <p>
            On its first launch the app registers itself to start when you log in, and starts in the tray without
            opening its window when launched that way. The tray menu's <Ui>Open at Login</Ui> (macOS) or{" "}
            <Ui>Start with Windows</Ui> (Windows) checkbox turns it off and on. It is the same login item that the
            system's own Login Items or Startup apps settings list and can switch off.
          </p>
          <p>
            To build the app yourself, see the{" "}
            <a href="https://github.com/flexaccessdev/flextunnel/tree/main/crates/flextunnel-desktop">
              flextunnel-desktop crate
            </a>
            . A locally built app is not quarantined, so it needs none of the steps above.
          </p>
        </>
      ),
    },
    {
      id: "first-launch",
      title: "The window",
      body: (
        <>
          <p>
            With nothing set up, the window opens with nothing selected and points at the sidebar. You don't pick a
            role: set up either one from the sidebar whenever you want it, with <Ui>+</Ui> next to{" "}
            <Ui>Destinations</Ui> to reach a server elsewhere, or <Ui>Set up server…</Ui> to let your other devices
            reach this computer.
          </p>
          <p>The sidebar holds, from top to bottom:</p>
          <ul>
            <li>
              <Ui>Proxy & forwards</Ui> — the client: its on/off switch, its proxies and its port forwards, with a
              status line such as <code>running · 1 connected</code>.
            </li>
            <li>
              <Ui>Destinations</Ui> — one row per server the client reaches, each with its state.
            </li>
            <li>
              <Ui>This computer</Ui> under <Ui>Server</Ui> — the server role, or <Ui>Set up server…</Ui> while there
              is none.
            </li>
            <li>
              <Ui>Keys</Ui>, <Ui>Logs</Ui>, and <Ui>Export</Ui> / <Ui>Import</Ui> for moving destinations and
              forwards to another computer.
            </li>
          </ul>
          <Still
            name="desktop-client"
            caption="The client running with two connected destinations, the SOCKS5 proxy and a port forward. Screenshots on this page were taken on macOS with flextunnel 0.0.115, as the sidebar shows."
          />
        </>
      ),
    },
    {
      id: "keys",
      title: "Auth keys",
      body: (
        <>
          <p>
            An auth key is how a server knows this computer. The <Ui>Keys</Ui> pane holds this computer's client
            keypairs, and any number of destinations can use the same key. Each server a key connects to must
            authorize its public half.
          </p>
          <Still
            name="desktop-keys"
            caption="The Keys pane: one key, its public half, and the destinations that use it."
          />
          <Steps>
            <li>
              Select <Ui>Keys</Ui> in the sidebar and click <Ui>+ Add key</Ui>.
            </li>
            <li>
              Give it a <Ui>Name</Ui> (for example <code>work laptop</code>), then click <Ui>Generate</Ui> for a new
              secret key, or paste an existing <code>ed25519-sec:…</code> key into <Ui>Secret key</Ui>. The{" "}
              <Ui>Public key</Ui> it gives appears below.
            </li>
            <li>
              Click <Ui>Save</Ui>.
            </li>
            <li>
              Copy the key's <Ui>Public key</Ui> (<code>ed25519-pub:…</code>) to each server that should accept it:
              into a CLI server's authorized-keys file, or under <Ui>Authorized clients</Ui> on a desktop server.
            </li>
          </Steps>
          <p>
            You can also make a key while adding a destination: <Ui>New key…</Ui> next to its <Ui>Auth key</Ui>{" "}
            picker asks for a name, and <Ui>Create</Ui> generates the keypair, adds it to the list and picks it.
          </p>
          <p>
            Each key's card shows its public key and which destinations use it. <Ui>Edit</Ui> renames it or replaces
            its secret, <Ui>Export…</Ui> copies the secret key to the clipboard (click twice: the first click turns
            into <Ui>Click again to copy secret</Ui>), and <Ui>Delete…</Ui> removes it, also after a second click. The
            secret halves are sealed on this computer and never shown; see{" "}
            <a href="#where-settings-live">Where settings live</a>.
          </p>
        </>
      ),
    },
    {
      id: "destinations",
      title: "Add a destination",
      body: (
        <>
          <p>
            A destination is one server the client reaches, under a name you pick. Click <Ui>+</Ui> next to{" "}
            <Ui>Destinations</Ui> and fill in the form:
          </p>
          <Table
            head={["Field", "What goes in it"]}
            rows={[
              [
                <Ui>Name</Ui>,
                <>
                  Your name for this server: one DNS label (letters, digits and hyphens), unique among the
                  destinations, for example <code>nas</code>. <code>{LOOPBACK}:&lt;port&gt;</code>, through the proxy
                  or as a port forward's remote host, reaches that port on the server machine itself.
                </>,
              ],
              [
                <Ui>Server node id</Ui>,
                <>
                  The server's endpoint ID (<code>SERVER_ENDPOINT_ID</code>).
                </>,
              ],
              [
                <Ui>Routed domains</Ui>,
                <>
                  Optional, comma-separated: further names to send through this server, such as{" "}
                  <code>*.corp.example</code>.
                </>,
              ],
              [
                <Ui>Routed CIDRs</Ui>,
                <>
                  Optional, comma-separated: IP ranges to send through this server, such as <code>10.0.0.0/8</code>.
                </>,
              ],
              [
                <Ui>Auth key</Ui>,
                <>
                  The key to authenticate with, picked from the <Ui>Keys</Ui> list, or a new one from{" "}
                  <Ui>New key…</Ui>. Its <Ui>Public key</Ui> is shown with a copy button.
                </>,
              ],
              [
                <Ui>Relay URLs</Ui>,
                <>
                  Optional, comma-separated custom relays, two or more for failover. Empty means the default relays.
                </>,
              ],
              [<Ui>Relay auth token</Ui>, <>Optional, for custom relays only.</>],
              [
                <Ui>QUIC discovery</Ui>,
                <>
                  Shown once relay URLs are entered: whether those relays serve QUIC address discovery. It is ticked
                  unless you untick it. Untick it for relays behind a Cloudflare Tunnel or another HTTP-only front,
                  where it otherwise delays each start by up to 3 seconds.
                </>,
              ],
            ]}
          />
          <p>
            Click <Ui>Save</Ui>. The server must authorize the key's public half: on a desktop server under{" "}
            <Ui>Authorized clients</Ui>, on a CLI server in its authorized-keys file.
          </p>
          <Still
            name="desktop-destination-editor"
            caption="Adding the destination nas: its server node id, the domains and CIDRs to send through it, and the auth key."
          />

          <h3 id="fetch-from-server">Fetch from server</h3>
          <p>
            Routes are the client's own configuration: nothing about them is learned from a server, and the server
            still enforces its own tunnel set on what arrives, so a route only helps if the server allows it too. To
            start from what the server allows, click <Ui>Fetch from server</Ui> under the two route fields. It
            connects to the server once to ask, so it needs the <Ui>Server node id</Ui> and an auth key the server
            already authorizes. Its answer <strong>replaces</strong> what both fields held. Review it, then save. It
            is a copy as of that moment: a later change on the server is not followed.
          </p>

          <h3 id="overlaps">When destinations overlap</h3>
          <p>
            Where two destinations' routes overlap, the more specific rule wins: an exact name over a{" "}
            <code>*.suffix</code>, a longer suffix over a shorter one, a narrower IP range over a wider one. The same
            rule on two destinations is refused. The form and the destination's pane list each overlap and which
            destination takes it.
          </p>
          <p>
            A proxy request that no destination routes connects directly from this computer. A port forward never
            does; see <a href="#port-forwards">Port forwards</a>.
          </p>

          <h3 id="destination-pane">The destination's pane</h3>
          <p>Select a destination in the sidebar to see:</p>
          <ul>
            <li>
              Its state: <code>idle</code>, <code>connecting…</code>, <code>connected</code> (with how long),{" "}
              <code>retrying…</code>, <code>refused</code>, <code>last attempt failed</code>, or{" "}
              <code>client off</code> while the client isn't running.
            </li>
            <li>
              <Ui>DESTINATION</Ui>: its name, server node id, auth key, relays, and, while connected,{" "}
              <Ui>Open streams</Ui>. <Ui>Edit</Ui> opens the form again; <Ui>Connection path</Ui> (while connected)
              shows whether the server is reached directly or through a relay, and the health of any custom relays.
            </li>
            <li>
              <Ui>ROUTING</Ui>: its loopback name, the domains and CIDRs it sends, and its server's status page,{" "}
              <code>{SERVER_PAGE}</code>, through the proxy. Once the destination has connected, each rule the
              server routes only in part, or not at all, is marked <code>server: partial</code> or{" "}
              <code>server: none</code>, as the server said on that connection.
            </li>
            <li>
              <Ui>Delete destination…</Ui> at the bottom, which takes a second click.
            </li>
          </ul>
          <Still
            name="desktop-destination"
            caption="A connected destination: its settings, the server's own loopback name, its routes, and its server's status page."
          />
        </>
      ),
    },
    {
      id: "proxies",
      title: "Use the proxy",
      body: (
        <>
          <p>
            The client has two optional local proxies, set under <Ui>PROXIES</Ui> on the <Ui>Proxy & forwards</Ui>{" "}
            pane: a <Ui>SOCKS5 proxy</Ui>, on at <code>127.0.0.1:1080</code> by default, and an{" "}
            <Ui>HTTP proxy</Ui>, off by default. <Ui>Edit</Ui> turns either one on or off and sets its port; the two
            ports must differ. Each row has a copy button for its address.
          </p>
          <p>
            Point any proxy-aware app at <code>127.0.0.1:&lt;port&gt;</code>. A request for a destination's{" "}
            <code>{LOOPBACK}</code> or one of its routes goes through that destination; anything else connects
            directly from this computer. Use the SOCKS5 proxy with remote name resolution (<code>socks5h://</code>),
            so the names reach the proxy instead of failing in this computer's DNS.
          </p>
          <CodeBlock
            title="Terminal"
            code={`# a web app on port 8000 of the server named nas
curl --proxy socks5h://127.0.0.1:1080 http://nas.localhost.flextunnel.internal:8000/

# a host on one of office's routes
curl --proxy socks5h://127.0.0.1:1080 http://wiki.corp.example/`}
          />
          <p>
            Setting up browsers, git, ssh and other tools is in{" "}
            <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
          </p>
          <h3 id="status-pages">Status pages</h3>
          <p>Two pages answer through either proxy, and both are listed in the window:</p>
          <ul>
            <li>
              <code>http://flextunnel.internal/</code> — the client's own status, answered locally without connecting
              anything.
            </li>
            <li>
              <code>{SERVER_PAGE}</code> — that destination server's page, with its tunnel set and host aliases.
              Opening it connects the destination.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "port-forwards",
      title: "Port forwards",
      body: (
        <>
          <p>
            A port forward binds a local port to a <code>host:port</code> reached through a destination, so tools
            that can't use a proxy reach a private service as if it were local. Forwards listen on localhost only (
            <code>127.0.0.1</code> and <code>::1</code>).
          </p>
          <Steps>
            <li>
              On the <Ui>Proxy & forwards</Ui> pane, click <Ui>+ Add</Ui> next to <Ui>PORT FORWARDS</Ui>.
            </li>
            <li>
              Fill in an optional <Ui>Label</Ui>, the <Ui>Local port</Ui>, the <Ui>Remote host</Ui> and the{" "}
              <Ui>Remote port</Ui>. For SSH on the server named <code>nas</code>: local <code>2222</code>, remote
              host <code>nas.localhost.flextunnel.internal</code>, remote port <code>22</code>.
            </li>
            <li>
              Leave <Ui>Enabled</Ui> ticked and click <Ui>Save</Ui>. Then connect to <code>localhost:2222</code>.
            </li>
          </Steps>
          <p>
            A forward always goes through a destination and never connects directly, so its remote host must be a
            destination's <code>{LOOPBACK}</code> or on one of its routes, and that server rejects targets outside
            its tunnel set. Each forward's row shows which destination carries it (<code>via nas</code>), or a{" "}
            <code>no route</code> badge, or <code>refused: nas held</code> while that destination waits for its key
            (see <a href="#applied-on-save">Changes apply on save</a>). The row's state reads{" "}
            <code>listening</code>, with the number of open connections when there are any, or <code>failed</code>{" "}
            with the reason. Each row has <Ui>Edit</Ui>, <Ui>Delete</Ui> and an on/off switch; a forward whose local
            port can't be bound switches itself back off and keeps the reason on its row.
          </p>
          <p>While the client is not running, forwards are inactive until it is.</p>
          <Still
            name="desktop-forward-editor"
            caption="Adding a port forward: local port 5432 to db.home.example:5432, reached through whichever destination routes it."
          />
        </>
      ),
    },
    {
      id: "connecting",
      title: "Connecting and turning it off",
      body: (
        <>
          <h3 id="on-demand">Connects on demand</h3>
          <p>
            A running client only listens. A destination is connected when something is first sent to it, and the
            request waits while it connects. Once nothing has used it for five minutes it disconnects again and shows{" "}
            <code>idle</code>. A dropped connection is also re-established when something next needs it, not before.
          </p>
          <h3 id="enabled">Enabled</h3>
          <p>
            The <Ui>Enabled</Ui> switch on the client's pane, also <Ui>Enable Client</Ui> / <Ui>Disable Client</Ui>{" "}
            in the tray, is the client's only on/off control. An enabled client starts with the app, at login or by
            hand, and as soon as it becomes startable: when its first destination is added. Disabling it stops it
            and keeps it stopped across launches. After a failure, such as a local port already taken, change what
            failed, or switch it off and on to retry.
          </p>
          <h3 id="applied-on-save">Changes apply on save</h3>
          <p>
            Every saved change takes effect at once, in the running client, and nothing restarts. Only what the
            change touches is reconnected:
          </p>
          <ul>
            <li>
              A destination that was edited, or whose key was, closes its connection and connects afresh when next
              used. A deleted one is closed. Every other destination keeps its connection and the traffic on it.
            </li>
            <li>Changed proxy ports are rebound without touching any destination. Port forwards apply the same way.</li>
            <li>
              A change the client can't apply, such as a new port another program holds, is shown as{" "}
              <code>not applied</code>, and the client keeps running as it was in that respect. The one exception:
              when moved proxies can neither take their new ports nor get their old ones back (two swapped ports, one
              taken meanwhile), the client stops and shows it failed. Free the port, then switch the client off and
              on.
            </li>
            <li>
              A destination that can't be used yet, such as one imported without its key, shows what it lacks and is
              held. A running client takes every other change, deletions included, and refuses what the held
              destination routes instead of connecting it directly. A stopped or failed client waits for every
              destination to be usable.
            </li>
            <li>With no usable destination left, the client stops.</li>
          </ul>
          <h3 id="refused-key">A refused key</h3>
          <p>
            A server that does not authorize a destination's key fails that destination alone: it shows{" "}
            <code>refused</code> with the server's reason, the other destinations keep working, and it is tried again
            when next needed. Add the key's public half on that server.
          </p>
        </>
      ),
    },
    {
      id: "import-export",
      title: "Move destinations to another computer",
      body: (
        <>
          <p>
            <Ui>Export</Ui> at the bottom of the sidebar saves the destinations and port forwards to a JSON file;{" "}
            <Ui>Import</Ui> reads one back on another computer. The proxy ports stay behind.
          </p>
          <ul>
            <li>
              Secrets are re-entered after an import: neither an auth key nor a custom-relay auth token is written to
              the file.
            </li>
            <li>
              An imported destination whose server is already here replaces that destination and keeps its key. It
              also keeps its relay token, unless the import changes its relays: then the token is cleared, and the
              import says so.
            </li>
            <li>An imported forward replaces the one on the same local port.</li>
            <li>
              An import is all or nothing. A file that names a destination or a server twice, or whose names or
              routes clash with the ones here, is refused whole.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "server",
      title: "The server",
      body: (
        <>
          <p>
            The app can host one server, so your other devices — a laptop, a phone — reach this computer, and the
            network it is on, from anywhere. Nothing needs opening on your router: devices connect directly when they
            can, and through a relay when they can't.
          </p>
          <Still
            name="desktop-server-intro"
            caption="Set up server… opens this page first: what a server needs, in three steps."
          />
          <h3 id="server-setup">Set it up</h3>
          <Steps>
            <li>
              Click <Ui>Set up server…</Ui> in the sidebar or the tray. A welcome explains the three steps ahead: an
              identity, authorized clients, and what they reach. Click <Ui>Set up server</Ui>.
            </li>
            <li>
              Choose the <Ui>Identity</Ui>: <Ui>New identity</Ui> generates one (<Ui>Regenerate</Ui> rolls another),
              or <Ui>Import existing key</Ui> takes the identity key exported from another computer, or the secret
              line of a <code>flextunnel generate-iroh-key</code> file, so a server you move here keeps its endpoint
              ID. Either way the form shows the endpoint ID it gives. If you move a server here, stop the old one.
            </li>
            <li>
              Click <Ui>Create server</Ui>. The app goes straight on to authorizing the first client.
            </li>
            <li>
              <p>
                Under <Ui>AUTHORIZED CLIENTS</Ui>, click <Ui>+ Authorize client</Ui>. Paste the client's public key (
                <code>ed25519-pub:…</code>), or a whole authorized-key entry as{" "}
                <code>flexaccess-keys show-auth-key</code> prints it, whose comment then names the client; or pick{" "}
                <Ui>or use one of my keys…</Ui> to authorize one of this app's own keys. Give it a <Ui>Name</Ui> (for
                example <code>alice laptop</code>) and click <Ui>Authorize</Ui>.
              </p>
              <p>
                Only the public half is needed, never the secret. The flextunnel apps show it under their keys
                screens; for CLI clients, see <a href="/#keys">flexaccess-keys</a>.
              </p>
            </li>
            <li>
              Copy the <Ui>ENDPOINT ID</Ui> at the top of the server pane with its <Ui>Copy</Ui> button, or{" "}
              <Ui>Copy Endpoint ID</Ui> in the tray, and enter it on each client as the server node id.
            </li>
          </Steps>
          <p>The server starts with its first authorized client.</p>
          <Still
            name="desktop-server"
            caption="This computer's server, running with one authorized client: its endpoint ID, the authorized clients, and the tunnel set."
          />

          <h3 id="server-reach">What clients reach</h3>
          <p>
            Its clients can always reach, under the name each client gives this server: this computer's own{" "}
            <code>localhost</code>, on any port, at <code>{LOOPBACK}</code>, and this server's status page at{" "}
            <code>{SERVER_PAGE}</code>, through a proxy the client has enabled.
          </p>
          <p>
            <Ui>TUNNEL SET & RELAYS</Ui> → <Ui>Edit</Ui> sets what else they may reach through this server, enforced
            here, and custom relays. All of it is optional and can be changed any time:
          </p>
          <ul>
            <li>
              <Ui>Routed domains</Ui> — comma-separated, for example <code>*.internal</code>; <code>*</code> for
              every name.
            </li>
            <li>
              <Ui>Routed CIDRs</Ui> — comma-separated, for example <code>10.0.0.0/8</code>;{" "}
              <code>0.0.0.0/0, ::/0</code> for every address.
            </li>
            <li>
              <Ui>Relay URLs</Ui> and <Ui>Relay auth token</Ui>, with the same <Ui>QUIC discovery</Ui> tick as a
              destination's once relay URLs are entered.
            </li>
          </ul>
          <p>
            Clients route by their own lists, so a client must also list a route to send it to this server.
          </p>

          <h3 id="server-enabled">Turning it off, changes, and deleting it</h3>
          <ul>
            <li>
              <Ui>Enabled</Ui> on the server pane, also <Ui>Enable Server</Ui> / <Ui>Disable Server</Ui> in the tray,
              is the server's only on/off control. An enabled server starts with the app, and as soon as it becomes
              startable: its first client authorized, or a lost identity re-imported. Disabling it keeps it stopped
              across launches. After a failure, switching it off and on retries.
            </li>
            <li>
              Every saved change takes effect at once. A change — a client authorized or removed, the tunnel set
              edited, a new identity — restarts a running server, which closes its clients' connections. They
              reconnect when next used, except after a new identity, when each client must first switch its
              destination to the new endpoint ID.
            </li>
            <li>
              While the server runs, each authorized client shows whether it is <code>connected</code>.{" "}
              <Ui>Remove…</Ui> takes a client off (after a second click). Removing the last client stops the server,
              so a revoked client can't keep connecting.
            </li>
            <li>
              <Ui>Delete server…</Ui> removes the server and its identity for good.
            </li>
          </ul>

          <h3 id="server-identity">The identity</h3>
          <p>
            The endpoint ID is public. The identity key behind it is generated at setup, sealed on this computer and
            never shown. Under the endpoint ID:
          </p>
          <ul>
            <li>
              <Ui>Replace identity…</Ui> generates or imports another, warning first that clients must then switch to
              the new endpoint ID. Importing the same key keeps the endpoint ID.
            </li>
            <li>
              <Ui>Export key…</Ui> copies the identity key to the clipboard (click twice), to move the server to
              another computer.
            </li>
            <li>
              If the keychain loses the key, the pane says <em>The identity key is missing from the keychain</em> and
              offers <Ui>Import key…</Ui>, to restore it and keep the endpoint ID, or{" "}
              <Ui>Generate new identity…</Ui> when it is gone for good. Clients then switch to the new endpoint ID.
            </li>
          </ul>
          <p>
            The app's server and a CLI <code>flextunnel server</code> share a lock keyed by the server's identity, so
            both can't run with the same identity key at the same time. One with a different key can.
          </p>
        </>
      ),
    },
    {
      id: "tray",
      title: "The tray menu",
      body: (
        <>
          <p>The menu bar or tray icon's menu has:</p>
          <ul>
            <li>
              <Ui>Open flextunnel…</Ui>, which opens the window. Closing the window loses nothing: the app keeps
              running in the tray.
            </li>
            <li>
              Once the client has destinations, its status line — such as{" "}
              <code>Client running · 1 of 2 connected</code> — and <Ui>Disable Client</Ui> or{" "}
              <Ui>Enable Client</Ui>.
            </li>
            <li>
              The server's status line — such as <code>Server running · 2 clients connected</code> — with{" "}
              <Ui>Disable Server</Ui> or <Ui>Enable Server</Ui> and <Ui>Copy Endpoint ID</Ui>; or{" "}
              <Ui>Set Up Server…</Ui> while there is none.
            </li>
            <li>
              <Ui>Open at Login</Ui> (macOS) or <Ui>Start with Windows</Ui> (Windows), and <Ui>Quit flextunnel</Ui>.
            </li>
          </ul>
          <p>The icon shows how things stand:</p>
          <Table
            head={["Set up", "Icon"]}
            rows={[
              [
                "An enabled server",
                <>
                  The server's state: dimmed while it is down, a dot while it is starting or stopping, a checkmark
                  while it runs. The client doesn't change it.
                </>,
              ],
              [
                "No server, or a disabled one",
                <>
                  The client's state: full strength (dark on macOS) while the client runs, dimmed otherwise. A
                  disabled server adds an empty circle while the client is down.
                </>,
              ],
            ]}
          />
          <p>A running client counts as up whether or not a destination is connected at the moment.</p>
          <Still
            name="desktop-tray"
            caption="The menu bar menu with the client and the server both running."
          />
        </>
      ),
    },
    {
      id: "logs",
      title: "Logs",
      body: (
        <>
          <p>
            The <Ui>Logs</Ui> pane shows the app's live log. Every line is attributed to the client or the server,
            and the picker filters to <Ui>All</Ui>, <Ui>Client</Ui> or <Ui>Server</Ui>. <Ui>Copy all</Ui> copies what
            is shown, and <Ui>Open folder</Ui> opens the log files: <code>~/Library/Logs/flextunnel</code> on macOS,{" "}
            <code>%LOCALAPPDATA%\flextunnel\logs</code> on Windows.
          </p>
        </>
      ),
    },
    {
      id: "where-settings-live",
      title: "Where settings live",
      body: (
        <>
          <p>
            Settings are in <code>profiles.json</code>, in <code>~/Library/Application Support/flextunnel</code> on
            macOS and <code>%LOCALAPPDATA%\flextunnel</code> on Windows. Names, endpoint IDs, routes, ports, forwards,
            relay URLs and public keys are plaintext. The auth-key secrets, the server identity key and relay auth
            tokens are sealed in that file with AES-256-GCM, and only the random master key is kept in the system
            keychain — the macOS Keychain or the Windows Credential Manager — under{" "}
            <code>Flextunnel Safe Storage</code>.
          </p>
          <p>
            If the settings can't be loaded or unsealed, or their sealed format differs from the one this build
            uses, the app blocks saves and offers <Ui>Quit</Ui> or <Ui>Start fresh</Ui>:
          </p>
          <ul>
            <li>
              <Ui>Quit</Ui> leaves the file on disk untouched, for recovery.
            </li>
            <li>
              <Ui>Start fresh</Ui> saves the reset state. After a sealed-format change it clears the secrets, which
              you then re-enter; to keep them, quit and run the build that wrote the file, for example to export the
              keys first.
            </li>
            <li>
              If the secrets don't unseal because the <code>Flextunnel Safe Storage</code> keychain entry was deleted
              or replaced, quit and restore that entry, for example from a backup.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      body: (
        <Table
          head={["What you see", "What to do"]}
          rows={[
            [
              <>
                A destination shows <code>refused</code>
              </>,
              <>
                The server doesn't authorize its key. Copy the key's public half from the destination's pane and add
                it on the server. It is tried again when next used.
              </>,
            ],
            [
              <>
                <code>retrying…</code> or <code>last attempt failed</code>
              </>,
              <>
                The server couldn't be reached. Check that it is running and that the <Ui>Server node id</Ui> is its
                current endpoint ID. Each new request tries again.
              </>,
            ],
            [
              <>
                A routed name fails with a DNS error in a browser or tool
              </>,
              <>
                The app resolved the name locally. Use the SOCKS5 proxy with remote name resolution (
                <code>socks5h://</code>); see <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
              </>,
            ],
            [
              <>
                A rule marked <code>server: none</code> or <code>server: partial</code>
              </>,
              <>
                The server doesn't route all of it. Add it to the server's tunnel set, or use{" "}
                <Ui>Fetch from server</Ui> to copy the server's lists.
              </>,
            ],
            [
              <>
                A forward shows <code>no route</code>
              </>,
              <>
                No destination routes its remote host. Use a destination's <code>{LOOPBACK}</code>, or add the host
                to a destination's routes.
              </>,
            ],
            [
              <>
                <code>not applied</code> after a save, or the client failed
              </>,
              <>
                Usually a local port another program holds. Pick a free port, or free it, then switch the client off
                and on.
              </>,
            ],
            [
              <>
                <em>"flextunnel" is damaged and can't be opened</em> on macOS
              </>,
              <>
                Run <code>xattr -cr /Applications/flextunnel.app</code>; see <a href="#install-macos">Install</a>.
              </>,
            ],
          ]}
        />
      ),
    },
  ],
};

export default text;
