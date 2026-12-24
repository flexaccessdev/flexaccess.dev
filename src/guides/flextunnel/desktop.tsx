import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Steps, Table, Ui, UiPath } from "../visuals";
import {
  ClientMock,
  DestinationEditorMock,
  DestinationMock,
  ForwardEditorMock,
  KeysMock,
  ServerIntroMock,
  ServerMock,
  TrayMock,
} from "./desktop-mockups";

const LOOPBACK = "<name>.localhost.flextunnel.internal";
const SERVER_PAGE = "http://flextunnel.internal/servers/<name>/";
const RELEASES = "https://github.com/flexaccessdev/flextunnel/releases/latest";

const text: GuideText = {
  intro: (
    <>
      flextunnel's tray app for macOS and Windows. It has two roles, and you can
      use either one or both: a <strong>client</strong> of any number of
      flextunnel servers elsewhere, with a local SOCKS5 or HTTP proxy and port
      forwards, and this computer's own <strong>server</strong>, run inside the
      app. Nothing needs a terminal. The app lives in the menu bar or system
      tray and keeps running with its window closed.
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
              A running flextunnel server, its <strong>endpoint ID</strong>, and
              the <strong>fingerprint</strong> of its authentication key (
              <code>SHA384:…</code>), which its operator gives you. The server
              can be a <a href="/flextunnel/server">server on Linux</a> or
              another computer running this app in its server role (see{" "}
              <a href="#server">The server</a>).
            </li>
            <li>
              The <Ui>Public key ID</Ui> of this app's auth key in that server's
              authorized clients (see <a href="#keys">Auth keys</a>).
            </li>
          </ul>
          <p>To use the app as a server, you need nothing else.</p>
          <p>
            The app runs on Apple-silicon Macs (arm64) and 64-bit Windows
            (amd64).
          </p>
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            The installers are on the <a href={RELEASES}>releases page</a>. They
            are <strong>unsigned</strong>, so macOS Gatekeeper and Windows
            SmartScreen warn about them. The simplest way around both is to
            download with <code>curl</code> instead of a browser, since browsers
            mark downloaded files and <code>curl</code> does not.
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
              Open the <code>.dmg</code>, drag <code>flextunnel.app</code> onto{" "}
              <Ui>Applications</Ui>, then eject the disk image.
            </li>
            <li>Open flextunnel from Applications.</li>
          </Steps>
          <p>
            If you downloaded it with a browser and macOS says{" "}
            <em>"flextunnel" is damaged and can't be opened</em>, run:
          </p>
          <CodeBlock
            title="Terminal"
            code="xattr -cr /Applications/flextunnel.app"
          />
          <p>
            macOS asks whether flextunnel may find and connect to devices on
            your local network. Allowing it enables discovery of servers on the
            same network and direct connections to them. Without it, flextunnel
            still reaches servers through relays and over direct paths across
            the internet; the Client and Server panes then say the access is
            off, with an <Ui>Open Settings</Ui> button that takes you to{" "}
            <UiPath
              parts={["System Settings", "Privacy & Security", "Local Network"]}
            />
            , where you can turn it on at any time.
          </p>

          <h3 id="install-windows">Windows</h3>
          <Steps>
            <li>
              <p>Download the installer in PowerShell:</p>
              <CodeBlock
                title="PowerShell"
                code={`curl.exe -fL -o flextunnel-desktop.msi \`\n  ${RELEASES}/download/flextunnel-desktop-windows-amd64.msi`}
              />
            </li>
            <li>
              Run the downloaded <code>.msi</code>.
            </li>
          </Steps>
          <p>
            If you downloaded it with a browser and SmartScreen shows{" "}
            <em>"Windows protected your PC"</em>, click{" "}
            <UiPath parts={["More info", "Run anyway"]} />.
          </p>
          <p>
            The app starts at login. The tray menu's <Ui>Open at Login</Ui>{" "}
            (macOS) or <Ui>Start with Windows</Ui> (Windows) turns that off.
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
            You don't pick a role: in the sidebar, click <Ui>+</Ui> next to{" "}
            <Ui>Destinations</Ui> to reach a server elsewhere, or{" "}
            <Ui>Set up server…</Ui> to let your other devices reach this
            computer. <Ui>Proxy & forwards</Ui> holds the client's switch,
            proxies and port forwards.
          </p>
          <ClientMock caption="The client running with two connected destinations, the SOCKS5 proxy and a port forward. The pictures on this page are drawings of the macOS app; on Windows it looks the same in its own window." />
          <p>
            Tab moves between a form's fields, and in most forms Enter saves.
            What an action did, or why it didn't work, is said in a bar at the
            bottom of the window. A button that deletes something or copies a
            secret key asks for a second click, and so does leaving a
            destination's form or the server's settings with changes that aren't
            saved.
          </p>
        </>
      ),
    },
    {
      id: "keys",
      title: "Auth keys",
      body: (
        <>
          <p>
            An auth key is how a server knows this computer. The app makes its
            own, so it needs no other tool, and any number of destinations can
            use the same key.
          </p>
          <KeysMock caption="The Keys pane: one key, its public key ID, and the destinations that use it." />
          <Steps>
            <li>
              Select <Ui>Keys</Ui> in the sidebar and click <Ui>+ Add key</Ui>.
            </li>
            <li>
              Give it a <Ui>Name</Ui> (for example <code>work laptop</code>),
              click <Ui>Generate</Ui> (or paste an existing{" "}
              <code>mldsa87-sec:…</code> key into <Ui>Secret key</Ui>), and
              click <Ui>Save</Ui>.
            </li>
            <li>
              Copy the key's <Ui>Public key ID</Ui> (<code>mldsa87-id:…</code>,
              the SHA-384 of its public half with a checksum, and not a secret)
              to each server that should accept it: into a Linux server's
              authorized-clients file, or under <Ui>Authorized clients</Ui> on a
              desktop server.
            </li>
          </Steps>
          <p>
            You can also add a key while adding a destination, with{" "}
            <Ui>Add key…</Ui> next to its <Ui>Auth key</Ui> picker: the same
            form, to paste an existing key or generate one, and the key it saves
            is picked for the destination.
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
            A destination is one server the client reaches, under a name you
            pick. Click <Ui>+</Ui> next to <Ui>Destinations</Ui> and fill in the
            form:
          </p>
          <Table
            head={["Field", "What goes in it"]}
            rows={[
              [
                <Ui>Name</Ui>,
                <>
                  One DNS label, for example <code>nas</code>.{" "}
                  <code>{LOOPBACK}:&lt;port&gt;</code> then reaches that port on
                  the server machine itself.
                </>,
              ],
              [
                <Ui>Server node id</Ui>,
                <>
                  The server's endpoint ID (<code>SERVER_ENDPOINT_ID</code>):
                  where to dial.
                </>,
              ],
              [
                <Ui>Server key</Ui>,
                <>
                  The fingerprint of the server's authentication key (
                  <code>SHA384:…</code>), as its operator gave it. The server
                  must prove that key before this app sends it its own key, its
                  proof or any traffic. Required.
                </>,
              ],
              [
                <Ui>Auth key</Ui>,
                <>
                  The key to authenticate with, picked from the <Ui>Keys</Ui>{" "}
                  list.
                </>,
              ],
              [
                <>
                  <Ui>Routed domains</Ui>, <Ui>Routed CIDRs</Ui>
                </>,
                <>
                  Optional, comma-separated: further names or IP ranges to send
                  through this server, such as <code>*.corp.example</code> or{" "}
                  <code>10.0.0.0/8</code>.
                </>,
              ],
              [
                <>
                  <Ui>Relay URLs</Ui>, <Ui>Relay auth token</Ui>,{" "}
                  <Ui>QUIC discovery</Ui>
                </>,
                <>
                  Only for custom relays; leave empty for the default relays. A
                  token never crosses a network unencrypted, so with one set
                  every relay URL must be <code>https://</code> or{" "}
                  <code>wss://</code>, or <code>http://</code> on this computer
                  (a loopback address or <code>localhost</code>), as for a{" "}
                  <a href="/flextunnel/server#relay-on-this-machine">
                    relay on the server's machine
                  </a>
                  . Untick <Ui>QUIC discovery</Ui> for relays behind a
                  Cloudflare Tunnel or another HTTP-only front.
                </>,
              ],
            ]}
          />
          <p>
            Click <Ui>Save</Ui>. The server must authorize the key, by its{" "}
            <Ui>Public key ID</Ui>.
          </p>
          <DestinationEditorMock caption="Adding the destination nas: its server node id and server key fingerprint, the auth key, and the domains and CIDRs to send through it." />

          <p>
            Select a destination in the sidebar to see its state, its routes,
            and its server's status page, <code>{SERVER_PAGE}</code>. A rule the
            server doesn't fully route is marked{" "}
            <code>server: partly allowed</code> or{" "}
            <code>server: not allowed</code>.
          </p>
          <DestinationMock caption="A connected destination: its settings with the pinned server key, the server's own loopback name, its routes, and its server's status page." />

          <h3 id="fetch-from-server">Fetch from server</h3>
          <p>
            A route only helps if the server allows it too. To start from what
            the server allows, click <Ui>Fetch from server</Ui> under the two
            route fields. It needs the <Ui>Server node id</Ui>, the{" "}
            <Ui>Server key</Ui>, and an auth key the server already authorizes,
            and its answer <strong>replaces</strong> what both fields held.
            Review it, then save.
          </p>

          <h3 id="overlaps">When destinations overlap</h3>
          <p>
            Where two destinations' routes overlap, the more specific rule wins.
            A proxy request that no destination routes connects directly from
            this computer; a port forward never does.
          </p>
        </>
      ),
    },
    {
      id: "proxies",
      title: "Use the proxy",
      body: (
        <>
          <p>
            Under <Ui>PROXIES</Ui> on the <Ui>Proxy & forwards</Ui> pane, the{" "}
            <Ui>SOCKS5 proxy</Ui> is on at <code>127.0.0.1:1080</code> by
            default; an <Ui>HTTP proxy</Ui> can be turned on with <Ui>Edit</Ui>.
          </p>
          <p>
            Point any proxy-aware app at <code>127.0.0.1:&lt;port&gt;</code>.
            Use the SOCKS5 proxy with remote name resolution (
            <code>socks5h://</code>), so the names reach the proxy instead of
            failing in this computer's DNS.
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
            Through the proxy, <code>http://flextunnel.internal/</code> shows
            the client's own status.
          </p>
          <h3 id="direct-paths">Other VPNs on this computer</h3>
          <p>
            Connections are kept off direct paths through another VPN this
            computer is on (WireGuard, Tailscale and the like), so that the
            tunnel does not run inside it; they take another direct path, or the
            relay. <Ui>DIRECT PATHS</Ui> → <Ui>Edit</Ui> on the same pane
            changes that for every destination: untick <Ui>VPN paths</Ui> when a
            server is reachable only through the VPN, and name under{" "}
            <Ui>Excluded</Ui> the network of a VPN that is not recognized, such
            as ZeroTier. See{" "}
            <a href="/flextunnel/config#other-vpns">Other VPNs</a>, and{" "}
            <a href="/flextunnel/with-a-vpn">
              Use flextunnel next to a split-tunnel VPN
            </a>{" "}
            for the app beside a VPN.
          </p>
        </>
      ),
    },
    {
      id: "port-forwards",
      title: "Port forwards",
      body: (
        <>
          <p>
            A port forward binds a local port to a <code>host:port</code>{" "}
            reached through a destination, for tools that can't use a proxy.
            Forwards listen on localhost only.
          </p>
          <Steps>
            <li>
              On the <Ui>Proxy & forwards</Ui> pane, click <Ui>+ Add</Ui> next
              to <Ui>PORT FORWARDS</Ui>.
            </li>
            <li>
              Fill in the <Ui>Local port</Ui>, the <Ui>Remote host</Ui> and the{" "}
              <Ui>Remote port</Ui>. For SSH on the server named <code>nas</code>
              : local <code>2222</code>, remote host{" "}
              <code>nas.localhost.flextunnel.internal</code>, remote port{" "}
              <code>22</code>. To fill in a destination's own loopback name,
              pick the destination under the field, from{" "}
              <Ui>or a destination's own loopback…</Ui>.
            </li>
            <li>
              Leave <Ui>Enabled</Ui> ticked and click <Ui>Save</Ui>. Then
              connect to <code>localhost:2222</code>.
            </li>
          </Steps>
          <p>
            The remote host must be a destination's <code>{LOOPBACK}</code> or
            on one of its routes. Each forward's row shows which destination
            carries it (<code>via nas</code>), or <code>no route</code>.
          </p>
          <p>
            A local port belongs to one forward or proxy, whichever destination
            it goes through and even while it is switched off. If the port you
            type is taken, the form names what has it and offers the next free
            one, such as <Ui>Use 5433</Ui>.
          </p>
          <ForwardEditorMock caption="Adding a port forward: local port 5432 to db.home.example:5432, reached through whichever destination routes it." />
        </>
      ),
    },
    {
      id: "connecting",
      title: "Connecting and turning it off",
      body: (
        <>
          <p>
            A destination connects when something is first sent to it, and
            disconnects again after five minutes unused. The <Ui>Enabled</Ui>{" "}
            switch on the client's pane, also <Ui>Enable Client</Ui> /{" "}
            <Ui>Disable Client</Ui> in the tray, turns the client on and off.
          </p>
          <p>
            A destination that can't be used yet, such as one without its server
            key fingerprint or auth key, doesn't hold up the others: the client
            runs with them and refuses what that one routes, rather than
            connecting it directly, until it is fixed.
          </p>
          <p>
            Saved changes take effect at once, without a restart. A change the
            client can't apply, such as a port another program holds, is
            reported on the client's pane as <code>Not applied: …</code>, and
            the client runs on as it was.
          </p>
        </>
      ),
    },
    {
      id: "import-export",
      title: "Move destinations to another computer",
      body: (
        <p>
          <Ui>Export…</Ui> at the bottom of the sidebar saves the destinations
          and port forwards to a JSON file; <Ui>Import…</Ui> reads one back on
          another computer. Auth keys and relay tokens are not in the file, so
          you re-enter them after an import. Imported port forwards arrive
          switched off: switch on the ones you want. One whose local port is
          already used here for another destination is skipped, and the app says
          which.
        </p>
      ),
    },
    {
      id: "server",
      title: "The server",
      body: (
        <>
          <p>
            The app can host one server, so your other devices reach this
            computer, and the network it is on, from anywhere. Nothing needs
            opening on your router.
          </p>
          <ServerIntroMock caption="Set up server… opens this page first: what a server needs, in three steps." />
          <h3 id="server-setup">Set it up</h3>
          <Steps>
            <li>
              Click <Ui>Set up server…</Ui> in the sidebar, or{" "}
              <Ui>Set Up Server…</Ui> in the tray, then <Ui>Set up server</Ui>.
            </li>
            <li>
              Under <Ui>Identity</Ui>, choose <Ui>New identity</Ui>, or{" "}
              <Ui>Import existing key</Ui> to move a server here with its
              endpoint ID (then stop the old one). Click <Ui>Create server</Ui>.
              A new server also gets an authentication key, shown by its
              fingerprint under <Ui>KEY FINGERPRINT</Ui>; a server moved here
              imports its old one there with <Ui>Replace key…</Ui>, so its
              clients keep the fingerprint too.
            </li>
            <li>
              Under <Ui>AUTHORIZED CLIENTS</Ui>, click{" "}
              <Ui>+ Authorize client</Ui>. Paste the client's{" "}
              <Ui>Public key ID</Ui> (<code>mldsa87-id:…</code>), give it a{" "}
              <Ui>Name</Ui> (for example <code>alice laptop</code>) and click{" "}
              <Ui>Authorize</Ui>. The apps show a key's public key ID in their
              key lists. A line of an authorized-clients file can be pasted as
              it is: the text after the public key ID becomes the name, unless
              you typed one. A mistyped public key ID fails its checksum and
              can't be authorized. A command-line client makes its key and
              prints the public key ID with <code>flexaccess-keys</code>; see{" "}
              <a href="/flextunnel/cli#make-keys">Make your key</a>.
            </li>
            <li>
              Copy the <Ui>ENDPOINT ID</Ui> and the <Ui>KEY FINGERPRINT</Ui> at
              the top of the server pane, or <Ui>Copy Endpoint ID</Ui> and{" "}
              <Ui>Copy Key Fingerprint</Ui> in the tray, and enter them on each
              client as the server node id and the server key.
            </li>
          </Steps>
          <p>
            The server starts as soon as it is set up. Until a client is
            authorized it refuses every connection.
          </p>
          <ServerMock caption="This computer's server, running with one authorized client: its endpoint ID and key fingerprint, the authorized clients, and the tunnel set." />

          <h3 id="server-reach">What clients reach</h3>
          <p>
            Clients reach this computer's own <code>localhost</code>, on any
            port, at <code>{LOOPBACK}</code>, unless <Ui>Loopback</Ui> is
            unticked under <Ui>TUNNEL SET & RELAYS</Ui> → <Ui>Edit</Ui>. The
            same form sets what else they may reach (with the loopback off and
            both lists empty, the server pane warns that nothing is routed):
          </p>
          <ul>
            <li>
              <Ui>Routed domains</Ui> — comma-separated, for example{" "}
              <code>*.internal</code>; <code>*</code> for every name.
            </li>
            <li>
              <Ui>Routed CIDRs</Ui> — comma-separated, for example{" "}
              <code>10.0.0.0/8</code>; <code>0.0.0.0/0, ::/0</code> for every
              address.
            </li>
          </ul>
          <p>
            A client must also list a route itself to send it to this server.
            The same form sets custom relays, and the direct paths the server's
            connections are kept off (<Ui>VPN paths</Ui> and <Ui>Excluded</Ui>,
            as for the <a href="#direct-paths">client</a>).
          </p>

          <h3 id="server-enabled">Turning it off</h3>
          <p>
            <Ui>Enabled</Ui> on the server pane, also <Ui>Enable Server</Ui> /{" "}
            <Ui>Disable Server</Ui> in the tray, turns the server on and off.
            Saved changes restart a running server, and its clients reconnect
            when next used. <Ui>Remove…</Ui> takes a client off;{" "}
            <Ui>Delete server…</Ui> removes the server and its identity for
            good. <Ui>Export key…</Ui> under the endpoint ID copies the identity
            key, and the one under the key fingerprint the authentication key,
            to move the server to another computer. <Ui>Replace key…</Ui> makes
            or imports another authentication key; its clients then need the new
            fingerprint, and refuse this server until they have it.
          </p>
        </>
      ),
    },
    {
      id: "tray",
      title: "The tray menu",
      body: (
        <>
          <p>
            The menu bar or tray icon's menu opens the window, shows the
            client's and the server's status with their enable and disable
            items, and has <Ui>Copy Endpoint ID</Ui>,{" "}
            <Ui>Copy Key Fingerprint</Ui> and <Ui>Quit flextunnel</Ui>.
          </p>
          <TrayMock caption="The menu bar menu with the client and the server both running." />
        </>
      ),
    },
    {
      id: "logs",
      title: "Logs",
      body: (
        <p>
          The <Ui>Logs</Ui> pane shows the app's live log, filtered to{" "}
          <Ui>All</Ui>, <Ui>Client</Ui> or <Ui>Server</Ui>. <Ui>Open folder</Ui>{" "}
          opens the log files: <code>~/Library/Logs/flextunnel</code> on macOS,{" "}
          <code>%LOCALAPPDATA%\flextunnel\logs</code> on Windows.
        </p>
      ),
    },
    {
      id: "where-settings-live",
      title: "Where settings live",
      body: (
        <p>
          Settings are in <code>~/Library/Application Support/flextunnel</code>{" "}
          on macOS and <code>%LOCALAPPDATA%\flextunnel</code> on Windows, in a
          file for each role: <code>client.json</code> holds the keys, the
          destinations and the forwards, and <code>server.json</code> the
          server. A file that can't be read affects its own role only. Each
          role's secrets are sealed in its file with a master key kept in the
          system keychain under <code>Flextunnel Safe Storage</code>. If a file
          or the server's keys can't be loaded, see{" "}
          <a href="#recovery">Recovery</a>.
        </p>
      ),
    },
    {
      id: "recovery",
      title: "Recovery",
      body: (
        <>
          <h3 id="recover-identity">The server's identity</h3>
          <p>
            The identity key behind the server's endpoint ID is sealed in the
            settings. Under the endpoint ID in the server pane:
          </p>
          <ul>
            <li>
              <Ui>Replace identity…</Ui> generates or imports another, warning
              first that clients must then switch to the new endpoint ID.
            </li>
            <li>
              <Ui>Export key…</Ui> copies the current one, to move the server to
              another computer.
            </li>
            <li>
              If the server's settings load but the identity key is missing, the
              same place offers <Ui>Import key…</Ui> to restore it and keep the
              endpoint ID, or <Ui>Generate new identity…</Ui> when it is gone
              for good; clients then switch to the new endpoint ID.
            </li>
          </ul>
          <p>
            If the <code>Flextunnel Safe Storage</code> keychain entry itself
            was lost, the server's settings don't unseal and the role is locked
            instead, without these buttons: see{" "}
            <a href="#recover-settings">A settings file that can't be read</a>.
          </p>
          <h3 id="recover-auth-key">The server's authentication key</h3>
          <p>
            The key the server proves to its clients, who pin its fingerprint,
            is sealed the same way and handled the same way, under the key
            fingerprint in the server pane: <Ui>Replace key…</Ui> generates or
            imports another (clients must then enter the new fingerprint),{" "}
            <Ui>Export key…</Ui> copies it to move the server with its identity,
            and a server whose settings load without one offers{" "}
            <Ui>Import key…</Ui> or <Ui>Generate new key…</Ui>. A locked server
            role offers neither; see{" "}
            <a href="#recover-settings">A settings file that can't be read</a>.
          </p>
          <h3 id="recover-settings">A settings file that can't be read</h3>
          <p>
            If <code>client.json</code> or <code>server.json</code> can't be
            loaded or unsealed, that role is locked: nothing of it is saved or
            can be changed, and the app offers <Ui>Quit</Ui>, <Ui>Not now</Ui>{" "}
            or <Ui>Start fresh</Ui> for it.
          </p>
          <ul>
            <li>
              <Ui>Quit</Ui> leaves the file as it is, for recovery.
            </li>
            <li>
              <Ui>Not now</Ui> puts the warning away until the next launch with
              the role still locked, so the other role can be used meanwhile.
              The locked role's panes offer <Ui>Review…</Ui> to bring the
              warning back.
            </li>
            <li>
              <Ui>Start fresh</Ui> saves that role's settings reset, and the
              warning stays up, with the error, until that save works.
            </li>
          </ul>
          <p>
            The other role's file is never written, and that role keeps running;
            if both are affected, each is asked about in turn. A file holding
            the other role's settings, as when the two are swapped in a restore,
            is refused like one that doesn't parse. If a file doesn't unseal
            because the <code>Flextunnel Safe Storage</code> keychain entry was
            deleted or replaced, quit and restore that entry.
          </p>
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
                Read the destination's last error. Either the server doesn't
                authorize its key — add the key's public key ID on the server —
                or the server didn't prove the key its <Ui>Server key</Ui>{" "}
                names: check that fingerprint against the one the server shows.
              </>,
            ],
            [
              <>
                <code>retrying…</code> or <code>last attempt failed</code>
              </>,
              <>
                Check that the server is running and that the{" "}
                <Ui>Server node id</Ui> is its current endpoint ID.
              </>,
            ],
            [
              <>
                A destination never connects, though its server runs and the
                node id is current
              </>,
              <>
                The two ends may speak different protocols. Compare the version
                at the bottom of the sidebar, such as{" "}
                <code>vX.Y.Z (protocol N)</code>, with the server's{" "}
                <code>flextunnel --version</code>, and upgrade the end whose
                protocol is older; see{" "}
                <a href="/flextunnel/cli#install">Install</a>.
              </>,
            ],
            [
              <>A routed name fails with a DNS error</>,
              <>
                Use the SOCKS5 proxy with remote name resolution (
                <code>socks5h://</code>); see{" "}
                <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
              </>,
            ],
            [
              <>
                A rule marked <code>server: not allowed</code> or{" "}
                <code>server: partly allowed</code>
              </>,
              <>
                Add it to the server's tunnel set, or use{" "}
                <a href="#fetch-from-server">Fetch from server</a>.
              </>,
            ],
            [
              <>
                A forward shows <code>no route</code>
              </>,
              <>
                Use a destination's <code>{LOOPBACK}</code>, or add the host to
                a destination's routes.
              </>,
            ],
            [
              <>
                <code>Not applied: …</code> on the client's pane after a save,
                or the client shows <code>failed</code>
              </>,
              <>
                Usually a local port another program holds; the message names
                it. Pick a free port under <Ui>PROXIES</Ui> › <Ui>Edit</Ui> and
                save: the client takes it at once. To try the same port again
                once it is free, switch the client off and on.
              </>,
            ],
            [
              <>
                A destination shows <code>not applied</code>
              </>,
              <>
                Its pane says why: usually it has no server key or no auth key
                yet, as after an import, or its key's secret is missing. Edit
                the destination, or enter the key again under <Ui>Keys</Ui>.
              </>,
            ],
            [
              <>
                <Ui>Saved client settings can't be read</Ui> or{" "}
                <Ui>Saved server settings can't be read</Ui>
              </>,
              <>
                That role's settings could not be loaded: its file (
                <code>client.json</code> or <code>server.json</code>) does not
                read, or the app was not allowed to read its{" "}
                <code>Flextunnel Safe Storage</code> keychain entry; the message
                says which. An unreadable file leaves the other role alone: it
                keeps running and its settings are kept. <Ui>Quit</Ui> leaves
                the file as it is, to fix it or to open it with the release that
                saved it. <Ui>Not now</Ui> leaves it too and closes the message
                until the app is next opened, so you can use the other role; the
                affected role stays off and can't be changed, and its panes show{" "}
                <Ui>Review…</Ui> to bring the message back. <Ui>Start fresh</Ui>{" "}
                empties that role for good: every destination, key and forward
                for the client, the server and its identity for the server.
              </>,
            ],
            [
              <>
                <Ui>Saved client secrets can't be read</Ui> or{" "}
                <Ui>Saved server secrets can't be read</Ui>
              </>,
              <>
                That role's settings loaded without their secrets: they were
                saved in a format this release stores differently, or the{" "}
                <code>Flextunnel Safe Storage</code> keychain entry was deleted
                or replaced. <Ui>Quit</Ui> keeps them on disk, for the release
                that saved them or until the keychain entry is restored, and so
                does <Ui>Not now</Ui>, with that role off until you decide.{" "}
                <Ui>Start fresh</Ui> deletes them, and you enter that role's
                secrets again. The other role's secrets are kept in every case.
              </>,
            ],
            [
              <>
                <em>"flextunnel" is damaged and can't be opened</em> on macOS
              </>,
              <>
                Run <code>xattr -cr /Applications/flextunnel.app</code>; see{" "}
                <a href="#install-macos">Install</a>.
              </>,
            ],
          ]}
        />
      ),
    },
  ],
};

export default text;
