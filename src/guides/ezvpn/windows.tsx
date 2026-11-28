import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Still, Table, Ui } from "../visuals";

const RELEASES = "https://github.com/flexaccessdev/ezvpn-windows/releases/latest";

const text: GuideText = {
  intro: (
    <>
      A native Windows app for x64 that connects to an ezvpn server. It keeps saved profiles, connects one at a time,
      and runs a dual-stack split tunnel: the server's gateway is always routed, plus the IPv4 and IPv6 ranges you
      add. It runs the ezvpn core in-process with the wintun driver, so it runs as administrator, and it keeps going
      in the system tray when you close its window.
    </>
  ),
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      body: (
        <>
          <p>You need:</p>
          <ul>
            <li>
              <strong>A running ezvpn server.</strong> See <a href="/ezvpn/server">Set up a server</a>. To reach a
              whole LAN behind it, not just the server, see <a href="/ezvpn/site-gateway">Reach the whole site LAN</a>.
            </li>
            <li>
              <strong>The server's endpoint ID.</strong> The server prints it when it starts, and{" "}
              <code>ezvpn show-server-id --secret-file ./vpn-server.key</code> prints it from the server key. The app
              calls it the <Ui>Server node id</Ui>.
            </li>
            <li>
              <strong>Access to the server's <code>authorized_keys</code> file.</strong> The app makes its own key, and
              the server accepts it only once the key's public line is in that file.
            </li>
          </ul>
          <p>
            Every ezvpn app generates its keys in the app. The public half goes on the server as one line, with an
            optional name after it:
          </p>
          <CodeBlock title="authorized_keys" code={`ed25519-pub:AAAA...  this pc`} noCopy />
          <p>
            The server reads that file when it starts, so restart it after you add a line. The secret half (
            <code>ed25519-sec:…</code>) never goes on the server.
          </p>
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <Steps>
            <li>
              Download <code>ezvpn.msi</code> from the <a href={RELEASES}>latest release</a>. It is for x64 Windows.
            </li>
            <li>
              Run it. The installer is not code-signed, so SmartScreen may stop it with "Windows protected your PC":
              click <Ui>More info</Ui>, then <Ui>Run anyway</Ui>.
            </li>
            <li>
              Go through the wizard. It installs to <code>C:\Program Files\ezvpn</code> unless you pick another folder,
              and adds <strong>ezvpn</strong> to the Start menu.
            </li>
          </Steps>
          <p>
            The MSI bundles everything the app needs, including <code>wintun.dll</code>, the WireGuard project's
            network driver that ezvpn uses for its tunnel adapter. Installing a newer release the same way upgrades
            the app in place.
          </p>
        </>
      ),
    },
    {
      id: "first-launch",
      title: "First launch",
      body: (
        <>
          <p>
            Start <strong>ezvpn</strong> from the Start menu and accept the UAC prompt. The app always asks for
            administrator rights at launch, because it creates the tunnel adapter and installs routes itself.
          </p>
          <p>
            With nothing set up yet, the window shows <Ui>Welcome to ezvpn</Ui> and the two steps to take, with a
            button for each: <Ui>Create an auth key</Ui> and <Ui>Add profile</Ui>. The sections below follow them.
          </p>
          <Still
            name="ezvpn-win-welcome"
            caption="First launch. Screenshots on this page were taken with the app 0.0.21 on core 0.0.76, as its left pane shows."
          />
        </>
      ),
    },
    {
      id: "auth-keys",
      title: "Create an auth key",
      body: (
        <>
          <p>
            Keys live in one list shared by all profiles, so several profiles can connect with the same key. The keys
            are stored in Windows Credential Manager.
          </p>
          <Steps>
            <li>
              Click <Ui>Create an auth key</Ui>, or <Ui>Auth keys</Ui> at the bottom of the left pane. The profile
              editor's <Ui>Manage keys…</Ui> button opens the same dialog.
            </li>
            <li>
              Under <Ui>Add a key</Ui>, type a <Ui>Name</Ui> (for example "this pc"; the name only exists in this app's
              list), leave <Ui>Secret key (leave blank to generate a new one)</Ui> empty, and click <Ui>Add key</Ui>.
            </li>
            <li>
              Click the key's copy button (<Ui>Copy public key</Ui>). Add that <code>ed25519-pub:…</code> line to the
              server's <code>authorized_keys</code> file and restart the server.
            </li>
          </Steps>
          <Still
            name="ezvpn-win-keys"
            caption="Auth keys with one key, its public half below its name, and the form to add another."
          />
          <p>
            To reuse a key made elsewhere, paste its <code>ed25519-sec:…</code> secret into the secret field instead:
            one copied from another device, or one made by <code>flexaccess-keys generate-auth-key</code>. Its public
            half is worked out from the secret, so the server line stays the same.
          </p>
          <p>Each key in the list also has:</p>
          <ul>
            <li>Its name, editable in place; the new name is saved on Enter or when you leave the box.</li>
            <li>
              <Ui>Copy secret key</Ui>, behind a confirmation, to move the key to another device you own. Anyone
              holding the secret can connect as that key; it leaves the machine only this way.
            </li>
            <li>
              <Ui>Delete key</Ui>. It removes the secret from this device's list only. Profiles using it keep connecting
              with their own copy; edit one to point it at another key. The server keeps trusting the key until its
              line is taken off <code>authorized_keys</code>.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "add-profile",
      title: "Add a profile",
      body: (
        <>
          <p>
            Click <Ui>Add profile</Ui> (<kbd>Ctrl</kbd>+<kbd>N</kbd>). A new profile needs three fields; the rest is
            optional.
          </p>
          <Table
            head={["Field", "What goes in it"]}
            rows={[
              [<Ui>Name</Ui>, 'A unique label, for example "work".'],
              [
                <Ui>Server node id</Ui>,
                <>
                  The server's endpoint ID (<code>SERVER_ENDPOINT_ID</code>), printed by the server when it starts.
                </>,
              ],
              [
                <Ui>Auth key</Ui>,
                <>
                  The key to connect with. It is picked for you when there is only one. Below it the editor shows the
                  key's public half, which must be in the server's <code>authorized_keys</code>.
                </>,
              ],
              [
                <Ui>IPv4 routes</Ui>,
                <>
                  Optional, comma-separated CIDRs to send through the tunnel, for example{" "}
                  <code>10.0.0.0/8, 192.168.0.0/16</code>. The server's gateway is always reachable without being
                  listed.
                </>,
              ],
              [
                <Ui>IPv6 routes</Ui>,
                <>
                  Optional, comma-separated IPv6 CIDRs, for example <code>fd00::/8</code>.
                </>,
              ],
            ]}
          />
          <Still
            name="ezvpn-win-profile-editor"
            caption="A new profile: name, the server's node id, the auth key with its public key, and the routes to send through the tunnel."
          />
          <p>
            Click <Ui>Save</Ui>. If something is missing or malformed, the dialog says what under{" "}
            <Ui>Can't save yet</Ui>. The rarely changed settings are folded under <Ui>Advanced</Ui>; see{" "}
            <a href="#advanced">Advanced settings</a>.
          </p>
          <p>
            The routes you add should cover the private ranges you want to reach, inside the server's IPv4{" "}
            <code>network</code> or IPv6 <code>network6</code>, or the site LAN behind a gateway server. A route that
            overlaps the network the PC is on is refused; see <a href="#troubleshooting">Troubleshooting</a>.
          </p>
          <p>
            To change a profile, select it and click <Ui>Edit</Ui> (<kbd>F2</kbd>). Editing needs the profile
            disconnected; while it is up, the window says <Ui>Disconnect to edit</Ui>. If the key it was saved with has
            been deleted, the editor shows <Ui>Auth key missing</Ui> and asks you to pick another before saving. The
            delete button (<kbd>Del</kbd>) removes the profile and its stored copy of the key; the key itself stays in
            the list. Deleting a connected profile disconnects it first (<Ui>Disconnect and delete</Ui>).
          </p>
        </>
      ),
    },
    {
      id: "connect",
      title: "Connect and disconnect",
      body: (
        <>
          <p>
            Select the profile in the left pane and click <Ui>Connect</Ui>. The status card at the top shows the state
            and, once connected, how long the tunnel has been up and the assigned address. Click <Ui>Disconnect</Ui> to
            take the tunnel and its routes down, or <Ui>Cancel</Ui> while it is still connecting.
          </p>
          <p>
            Only one tunnel runs at a time. On another profile, the button reads <Ui>Switch here</Ui> and the card says
            which tunnel connecting will disconnect.
          </p>
          <Still
            name="ezvpn-win-detail"
            caption="Connected: the status card, the Connection card, and the profile's settings below."
          />
          <Still
            name="ezvpn-win-connection-path"
            caption="Connection path…: the relay and the direct path, with the one in use marked active."
          />
          <Table
            head={["Status", "Meaning"]}
            rows={[
              [<Ui>Connecting…</Ui>, '"Reaching the server…"'],
              [<Ui>Connected</Ui>, "The tunnel is up."],
              [
                <Ui>Reconnecting…</Ui>,
                "An attempt has failed and the core is retrying; the card says how many attempts have failed and when the next one is due.",
              ],
              [
                <Ui>Couldn't connect</Ui>,
                "The tunnel could not be started at all. The reason is shown below; fix it and connect again.",
              ],
              [
                <Ui>Stopped</Ui>,
                "The core stopped trying, with the reason below: retries used up, a permanent error such as a refused key, or a dropped connection with automatic reconnect off.",
              ],
              [<Ui>Disconnected</Ui>, "Not connected."],
            ]}
          />
        </>
      ),
    },
    {
      id: "reconnects",
      title: "Reconnects",
      body: (
        <>
          <p>
            A server that is down, or a connection that drops, is retried by the core with backoff: one second at
            first, doubling up to a minute between attempts, for as long as it takes. While that runs, the status reads{" "}
            <Ui>Reconnecting…</Ui> with, for example, "3 failed attempts, next in 8s", and a{" "}
            <Ui>Last attempt failed</Ui> bar shows the latest error.
          </p>
          <p>
            Some failures are not retried, because the same key and settings would fail the same way each time: a key
            the server does not accept, a bad setting, or a route that overlaps the local network. The profile then
            shows <Ui>Stopped</Ui> with the reason. A full server is retried, since room comes back as other clients
            leave.
          </p>
          <p>
            You can change the retry behavior per profile under <a href="#advanced">Advanced</a>. The profile card
            shows the current policy under <Ui>Reconnect</Ui>, for example "Automatic, no attempt limit".
          </p>
        </>
      ),
    },
    {
      id: "connection-details",
      title: "Connection details",
      body: (
        <>
          <p>
            While connected, the <Ui>Connection</Ui> card shows what the tunnel got: <Ui>Assigned IP</Ui> (IPv4 and
            IPv6), <Ui>Gateway</Ui>, <Ui>Mode</Ui> (<code>ipv4</code>, <code>ipv6</code> or <code>dual-stack</code>),{" "}
            <Ui>Routes</Ui>, and <Ui>Bypass</Ui>, the server and relay addresses kept out of the tunnel so the
            connection carrying it is never routed through itself.
          </p>
          <p>
            <strong>Connection path.</strong> <Ui>Connection path…</Ui> opens a snapshot of how this session reaches
            the server. Each path is listed with a dot, green for a direct peer-to-peer path and orange for one
            through an iroh relay, and the one in use is marked <Ui>active</Ui>. With custom relays, a <Ui>Custom relays</Ui> list
            shows each relay's health, checked just now: <Ui>Working</Ui>, <Ui>Not working</Ui> with the reason, or{" "}
            <Ui>Status unavailable</Ui>. It confirms the relay is up, not that the relay token is accepted. "No path
            yet" means the session is still being set up. <Ui>Refresh</Ui> takes a new snapshot.
          </p>
          <p>
            The <Ui>Profile</Ui> card is always shown, connected or not: the <Ui>Server node id</Ui> (with a copy
            button), the <Ui>Auth key</Ui>, the <Ui>Relays</Ui> (<Ui>Default iroh relays</Ui> unless you set custom
            ones), the configured <Ui>Routes</Ui>, and the <Ui>Reconnect</Ui> policy.
          </p>
        </>
      ),
    },
    {
      id: "tray",
      title: "The system tray",
      body: (
        <>
          <p>
            Closing the window hides it to the system tray; the app and any tunnel keep running. Only{" "}
            <Ui>Quit ezvpn</Ui> in the tray menu exits. The tray icon is gray until a tunnel is connected, then teal,
            and its tooltip names the current tunnel and its state, for example "ezvpn — work: Connected · 10.0.0.2".
          </p>
          <p>Right-click the icon for its menu:</p>
          <ul>
            <li>The app version, at the top.</li>
            <li>
              <Ui>Show ezvpn</Ui>, which brings the window back.
            </li>
            <li>
              One item per profile. Pick one to connect it, switching away from whatever is up; the current tunnel is
              checked and shows its state.
            </li>
            <li>
              <Ui>Disconnect</Ui>, for the current tunnel.
            </li>
            <li>
              <Ui>Quit ezvpn</Ui>.
            </li>
          </ul>
          <Still
            name="ezvpn-win-tray"
            caption="The tray menu while connected."
          />
        </>
      ),
    },
    {
      id: "advanced",
      title: "Advanced settings",
      body: (
        <>
          <p>
            The profile editor's <Ui>Advanced</Ui> section opens by itself when a profile already uses any of these.
          </p>
          <Still
            name="ezvpn-win-profile-editor-advanced"
            caption="The profile editor scrolled to Advanced."
          />
          <ul>
            <li>
              <Ui>Custom relay URLs</Ui>: comma-separated. Leave blank to use the default iroh relays. If the server
              runs on its own relays, list every relay it is configured with: custom relays turn off address lookup, so
              these URLs are the only way the app finds the server, and the server may be homed on any of them.
            </li>
            <li>
              <Ui>Relay token</Ui>: an optional shared token, if the relays require one. It is stored in Credential
              Manager.
            </li>
            <li>
              <Ui>QUIC address discovery</Ui>: on by default. Turn it off when the relays are behind a Cloudflare Tunnel
              or another HTTP-only front, which cannot serve it and otherwise delay each connect by up to 3 seconds. It
              applies to all the relays or none.
            </li>
            <li>
              <Ui>Reconnect automatically when the connection drops</Ui>: on by default. Off, the core gives up on the
              first failed attempt or the first drop, and the profile shows <Ui>Stopped</Ui>.
            </li>
            <li>
              <Ui>Give up after this many attempts</Ui>: blank for <Ui>No limit</Ui>. The count is per outage: a
              connection that comes up resets it.
            </li>
          </ul>
          <p>
            The token and turning discovery off only work with custom relays; with no relay URL, Save refuses them.
          </p>
        </>
      ),
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      body: (
        <>
          <p>
            <strong>A route overlaps the local network.</strong> If a route covers the subnet the PC is on, such as{" "}
            <code>192.168.0.0/16</code> while on a <code>192.168.1.0/24</code> network, the tunnel does not start:
            sending the local subnet into the tunnel would cut off the LAN, including the router that carries the
            tunnel itself. The reason reads "refusing to start: split-tunnel route … overlaps current network … on …".
            If the conflict appears during a session, for example when the PC joins such a network, the tunnel stops
            the same way. Narrow the route, or use a server network that does not clash with the networks you connect
            from.
          </p>
          <p>
            <strong>The key is refused.</strong> The profile stops with an authentication error. Check that the public
            line of the key the profile uses (see its <Ui>Auth key</Ui>) is in the server's{" "}
            <code>authorized_keys</code> and that the server was restarted after it was added.
          </p>
          <p>
            <strong>Off-LAN connects time out with custom relays.</strong> List every relay the server is configured
            with in <Ui>Custom relay URLs</Ui>.
          </p>
          <p>
            <strong>"ezvpn cannot start".</strong> The app checks at launch that its <code>ezvpn.dll</code> and{" "}
            <code>wintun.dll</code> are beside it, and names what is missing. Reinstall from the MSI. Startup failures
            are also written to <code>%ProgramData%\ezvpn\startup-error.log</code>.
          </p>
          <Callout kind="note" title="The log file">
            <p>
              The app logs to <code>%ProgramData%\ezvpn\ezvpn.log</code>, and keeps the previous run's log as{" "}
              <code>ezvpn.log.1</code>. It holds the core's log and the app's own timings for each connect and
              disconnect, every line stamped to the millisecond, so the gaps show where a slow connect spends its time.
              A connect names the profile, its relay count and its routes; secrets never appear in it. The core's part
              follows <code>RUST_LOG</code> (default <code>info,iroh=warn,tracing=warn</code>). Open it with:
            </p>
            <CodeBlock title="PowerShell" code={`notepad $env:ProgramData\\ezvpn\\ezvpn.log`} />
          </Callout>
        </>
      ),
    },
  ],
};

export default text;
