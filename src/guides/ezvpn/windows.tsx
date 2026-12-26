import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Steps, Table, Ui } from "../visuals";
import {
  ConnectionPathMock,
  DetailMock,
  KeysMock,
  ProfileAdvancedMock,
  ProfileEditorMock,
  TrayMock,
  WelcomeMock,
} from "./windows-mockups";

const RELEASES =
  "https://github.com/flexaccessdev/ezvpn-windows/releases/latest";

const text: GuideText = {
  intro: (
    <>
      A native Windows app for x64 that connects to an ezvpn server. It keeps
      saved profiles, connects one at a time, and runs a dual-stack split
      tunnel: the server's gateway is always routed, plus the IPv4 and IPv6
      ranges you add, or everything in an experimental full tunnel. The app
      itself runs without administrator rights: a Windows service installed with
      it runs the tunnel. It keeps going in the system tray when you close its
      window.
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
              <strong>A running ezvpn server.</strong> See{" "}
              <a href="/ezvpn/server">Set up a server</a>. To reach a whole LAN
              behind it, not just the server, see{" "}
              <a href="/ezvpn/site-gateway">Reach the whole site LAN</a>.
            </li>
            <li>
              <strong>The server's endpoint ID.</strong> The server prints it
              when it starts; for a server running as a service, print it from
              its identity key with{" "}
              <code>ezvpn show-server-id --secret-file ./vpn-server.key</code>{" "}
              (see{" "}
              <a href="/ezvpn/server#server-key">Give the server its keys</a>
              ). The app calls it the <Ui>Server node id</Ui>.
            </li>
            <li>
              <strong>The server's key fingerprint.</strong> The server logs the
              fingerprint of its authentication key (<code>SHA384:…</code>) when
              it starts, and{" "}
              <code>
                flexaccess-keys show-server-key --private-key-file
                ./vpn-server-auth.key
              </code>{" "}
              prints it from the key file. The app calls it the{" "}
              <Ui>Server key fingerprint</Ui> and connects only to a server that
              proves the key behind it.
            </li>
            <li>
              <strong>
                Access to the server's <code>authorized_clients</code> file.
              </strong>{" "}
              The app makes its own key and shows its public key ID, a{" "}
              <code>mldsa87-id:…</code> line. That line goes in the file, with
              an optional name after it:
            </li>
          </ul>
          <CodeBlock
            title="authorized_clients"
            code={`mldsa87-id:AAAA...  this pc`}
            noCopy
          />
          <p>
            The server reads that file when it starts, so restart it after you
            add a line.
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
              Download <code>ezvpn.msi</code> from the{" "}
              <a href={RELEASES}>latest release</a>.
            </li>
            <li>
              Run it. The installer is not code-signed, so SmartScreen may stop
              it with "Windows protected your PC": click <Ui>More info</Ui>,
              then <Ui>Run anyway</Ui>.
            </li>
            <li>
              Go through the wizard and approve the administrator prompt: the
              installer adds the app, its Start menu entry, and the{" "}
              <code>EzvpnService</code> Windows service that runs the tunnel.
              After that the app runs without administrator rights.
            </li>
          </Steps>
          <p>
            It installs to <code>%ProgramFiles%\ezvpn</code>. To update, install
            a newer release the same way.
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
            Start <strong>ezvpn</strong> from the Start menu. There is no
            administrator prompt: the app asks the service to create the tunnel
            adapter and routes. The window shows <Ui>Welcome to ezvpn</Ui> with
            the two steps below: <Ui>Create an auth key</Ui> and{" "}
            <Ui>Add profile</Ui>.
          </p>
          <WelcomeMock caption="First launch. The pictures on this page are drawings of the app; its left pane shows the app's, the core's and the protocol's versions." />
        </>
      ),
    },
    {
      id: "auth-keys",
      title: "Create an auth key",
      body: (
        <>
          <p>
            Keys live in one list shared by all profiles, stored in Windows
            Credential Manager.
          </p>
          <Steps>
            <li>
              Click <Ui>Create an auth key</Ui>, or <Ui>Auth keys</Ui> at the
              bottom of the left pane.
            </li>
            <li>
              Under <Ui>Add a key</Ui>, type a <Ui>Name</Ui> (for example "this
              pc"), keep <Ui>Generate a new key</Ui> selected, and click{" "}
              <Ui>Generate key</Ui>.
            </li>
            <li>
              Click <Ui>Copy public key ID</Ui> on the new key. Add that{" "}
              <code>mldsa87-id:…</code> line to the server's{" "}
              <code>authorized_clients</code> file and restart the server.
            </li>
          </Steps>
          <KeysMock caption="Auth keys with one key, its public key ID below its name, and the form to add another." />
          <p>
            To reuse a key from another device or from{" "}
            <code>flexaccess-keys generate-client-key</code>, select{" "}
            <Ui>Enter an existing key</Ui> instead, paste its{" "}
            <code>mldsa87-sec:…</code> secret into <Ui>Secret key</Ui>, and
            click <Ui>Add key</Ui>. A secret key ends in a checksum, so one with
            a wrong character is refused with a message that says so.
          </p>
        </>
      ),
    },
    {
      id: "add-profile",
      title: "Add a profile",
      body: (
        <>
          <p>
            Click <Ui>Add profile</Ui> (<kbd>Ctrl</kbd>+<kbd>N</kbd>). Fill in a{" "}
            <Ui>Name</Ui> (for example "work"), the <Ui>Server node id</Ui>, the{" "}
            <Ui>Server key fingerprint</Ui>, and the <Ui>Auth key</Ui>. The
            editor shows that key's public key ID with a copy button. Optionally
            add <Ui>IPv4 routes</Ui> and <Ui>IPv6 routes</Ui>: comma-separated
            CIDRs to send through the tunnel, such as{" "}
            <code>10.0.0.0/8, 192.168.0.0/16</code> or <code>fd00::/8</code>.
            The server's gateway is always routed.
          </p>
          <p>
            Use <code>0.0.0.0/0</code> to route all IPv4 traffic through the
            tunnel, <code>::/0</code> all IPv6, or both for a dual-stack full
            tunnel. See{" "}
            <a href="/ezvpn/cli#full-tunnel">Full tunnel (experimental)</a>.
          </p>
          <ProfileEditorMock caption="A new profile: name, the server's node id and key fingerprint, the auth key with its public key ID, and the routes to send through the tunnel." />
          <p>
            Click <Ui>Save</Ui>. Custom relays and reconnect settings are under{" "}
            <Ui>Advanced</Ui>; see <a href="#advanced">Advanced settings</a>. A
            route that overlaps the network the PC is on puts the tunnel on
            standby there; see <a href="#standby">Standby</a>. To change a
            profile, disconnect it, select it and click <Ui>Edit</Ui> (
            <kbd>F2</kbd>).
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
            Select the profile in the left pane and click <Ui>Connect</Ui>. The
            status card shows the state and, once connected, the assigned
            address. Click <Ui>Disconnect</Ui> to take the tunnel down. Any
            signed-in user can connect, administrator or not. Only one tunnel
            runs at a time: on another profile the button reads{" "}
            <Ui>Switch here</Ui> (to reach further sites meanwhile,{" "}
            <a href="/flextunnel/with-a-vpn">flextunnel runs next to it</a>).
            Each status is explained in{" "}
            <a href="#connection-states">Connection states</a>.
          </p>
          <DetailMock caption="Connected: the status card, the Connection card, and the profile's settings below, with the pinned server key fingerprint." />
          <p>
            <Ui>Connection path…</Ui> shows whether the server is reached
            directly or through a relay, and the health of any custom relays.
          </p>
          <ConnectionPathMock caption="Connection path…: the relay and the direct path, with the one in use marked active." />
          <h3 id="connection-states">Connection states</h3>
          <Table
            head={["Status", "Meaning"]}
            rows={[
              [<Ui>Connecting…</Ui>, "Reaching the server."],
              [<Ui>Connected</Ui>, "The tunnel is up."],
              [
                <Ui>Standby</Ui>,
                <>
                  Connected, but a route overlaps the network the PC is on, so
                  the tunnel withdraws the profile's routes and the local
                  network works normally. It routes again on its own when you
                  leave that network; see <a href="#standby">Standby</a>.
                </>,
              ],
              [
                <Ui>Reconnecting…</Ui>,
                "An attempt failed and it is being retried; the card says how many attempts have failed and when the next one is due.",
              ],
              [
                <Ui>Couldn't connect</Ui>,
                "The tunnel could not be started at all. The reason is shown below; fix it and connect again.",
              ],
              [
                <Ui>Stopped</Ui>,
                "Retrying stopped, with the reason below: retries used up, a permanent error such as a refused key, or a dropped connection with automatic reconnect off.",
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
        <p>
          A server that is down, or a connection that drops, is retried with
          backoff, and the status reads <Ui>Reconnecting…</Ui>. Failures that
          would repeat, such as a refused key, are not retried: the profile
          shows <Ui>Stopped</Ui> with the reason. Moving to another network does
          not end the session by itself; if the connection is lost in the move,
          it is retried the same way.
        </p>
      ),
    },
    {
      id: "standby",
      title: "Standby on an overlapping network",
      body: (
        <p>
          A route such as <code>192.168.0.0/16</code> while the PC is on a{" "}
          <code>192.168.1.0/24</code> network would cut off the LAN. So on such
          a network, whether you connect there or arrive while connected, the
          profile shows <Ui>Standby</Ui> with a yellow dot, the tray icon turns
          amber with pause bars, and the status card names the overlapping route
          and network. The tunnel stays connected but withdraws the profile's
          routes, so the local network works normally; only the host route to
          the server's own VPN address stays in the tunnel. Within a few seconds
          of leaving that network, it routes again on its own, without
          reconnecting. A full tunnel (<code>0.0.0.0/0</code>, <code>::/0</code>
          ) is exempt, unless another, more specific route overlaps: then
          standby withdraws the full tunnel too. To use the tunnel on that
          network too, narrow the route, or use a server network that does not
          clash with the networks you connect from.
        </p>
      ),
    },
    {
      id: "tray",
      title: "The system tray",
      body: (
        <>
          <p>
            Closing the window hides it to the system tray; the app and any
            tunnel keep running. Right-click the icon to connect a profile,{" "}
            <Ui>Disconnect</Ui>, <Ui>Show ezvpn</Ui>, or <Ui>Quit ezvpn</Ui>.
            The tunnel lasts as long as the app that started it: quitting the
            app or signing out of Windows disconnects, until you next sign in
            (see <a href="#back-on-at-sign-in">Back on at sign-in</a>). Opening
            ezvpn again while it runs in the tray shows that window.
          </p>
          <TrayMock caption="The tray menu while connected." />
        </>
      ),
    },
    {
      id: "back-on-at-sign-in",
      title: "Back on at sign-in",
      body: (
        <p>
          The profile you connected last comes back on by itself: ezvpn starts
          in the system tray when you sign in to Windows and connects it, and
          opening the app does the same. <Ui>Disconnect</Ui> turns it off for
          good, so it stays off at the next sign-in too; quitting the app or
          signing out turns it off only until then. If the PC isn't online yet
          when you sign in, the app keeps trying for five minutes, then shows
          the reason on the profile. The tunnel comes up after you sign in, not
          before.
        </p>
      ),
    },
    {
      id: "advanced",
      title: "Advanced settings",
      body: (
        <>
          <ProfileAdvancedMock caption="The profile editor scrolled to Advanced." />
          <ul>
            <li>
              <Ui>Custom relay URLs</Ui>: leave blank for the default relays. If
              the server runs on its own relays, list every relay it is
              configured with.
            </li>
            <li>
              <Ui>Relay token</Ui>: optional, if the relays require one. A token
              never crosses a network unencrypted, so with one set every relay
              URL must be <code>https://</code> or <code>wss://</code>, or{" "}
              <code>http://</code> or <code>ws://</code> on this machine (a
              loopback address or <code>localhost</code>); the editor refuses to
              save otherwise. For a relay on the server's own machine, give its{" "}
              <code>https://</code> address (see{" "}
              <a href="/ezvpn/server#relay-on-this-machine">
                A relay on the server's machine
              </a>
              ).
            </li>
            <li>
              <Ui>QUIC address discovery</Ui>: turn it off for relays behind a
              Cloudflare Tunnel or another HTTP-only front.
            </li>
            <li>
              <Ui>Reconnect automatically when the connection drops</Ui> and{" "}
              <Ui>Give up after this many attempts</Ui>: the retry behavior, on
              with no limit by default.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      body: (
        <>
          <ul>
            <li>
              <strong>"server key not proven: …".</strong> The server did not
              prove the key the profile's <Ui>Server key fingerprint</Ui> names.
              Edit the profile and check it against the fingerprint the server
              logs at startup.
            </li>
            <li>
              <strong>"No server key fingerprint".</strong> The profile has
              none, so it can't connect. Edit it and enter the fingerprint.
            </li>
            <li>
              <strong>The key is refused.</strong> Check that the key's public
              key ID is in the server's <code>authorized_clients</code> and that
              the server was restarted after it was added.
            </li>
            <li>
              <strong>
                "The secret key's checksum does not match: check it for a
                mistyped character."
              </strong>{" "}
              The secret pasted into <Ui>Add a key</Ui> has a wrong character.
              Copy it again, whole.
            </li>
            <li>
              <strong>"Auth keys not read", or "Auth key not listed".</strong>{" "}
              The profile editor shows these when the key list could not be read
              from Credential Manager, or a stored key could not be checked; the
              message says which. Until the list is read, keys can't be changed
              and nothing stored is overwritten: restart the app. A profile
              keeps its own copy of its key and still connects.
            </li>
            <li>
              <strong>Off-LAN connects time out with custom relays.</strong>{" "}
              List every relay the server uses in <Ui>Custom relay URLs</Ui>.
            </li>
            <li>
              <strong>"The ezvpn service isn't running."</strong> The app
              connects through the <code>EzvpnService</code> Windows service,
              which the installer adds and Windows starts with the PC. Click{" "}
              <Ui>Set up service</Ui> on that message and approve the
              administrator prompt, or reinstall from the MSI. When the service
              and the app are different versions, the message names the two
              versions instead and the same button fixes it.
            </li>
            <li>
              <strong>
                "Another ezvpn session on this PC has the tunnel. Disconnect it
                there first."
              </strong>{" "}
              One tunnel runs per PC, and another signed-in user's copy of the
              app has it.
            </li>
            <li>
              <strong>"ezvpn cannot start".</strong> Reinstall from the MSI. The
              reason is also written to{" "}
              <code>%LOCALAPPDATA%\ezvpn\startup-error.log</code>.
            </li>
          </ul>
          <p>
            The service keeps the log, which every user of the PC can read, in{" "}
            <code>%ProgramData%\ezvpn-service\ezvpn.log</code>:
          </p>
          <CodeBlock
            title="PowerShell"
            code={`notepad $env:ProgramData\\ezvpn-service\\ezvpn.log`}
          />
        </>
      ),
    },
  ],
};

export default text;
