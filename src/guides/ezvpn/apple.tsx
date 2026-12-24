import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Steps, Still, Table, Ui, UiPath } from "../visuals";
import {
  KeysMock,
  MenuBarMock,
  ProfileEditorMocks,
  StatusMocks,
} from "./apple-mockups";

const RELEASES = "https://github.com/flexaccessdev/ezvpn-apple/releases/latest";
const BUILDING =
  "https://github.com/flexaccessdev/ezvpn-apple/blob/main/docs/building.md";

const text: GuideText = {
  intro: (
    <>
      One SwiftUI app for macOS and iOS that connects to an ezvpn server. It
      keeps saved profiles, one per server, connects one at a time, and runs a
      dual-stack split tunnel: the server's gateway is always routed, plus the
      IPv4 and IPv6 ranges you add, or everything in an experimental full
      tunnel. On macOS it also sits in the menu bar. On iOS it can send DNS for
      chosen domains through the tunnel.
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
              An Apple Silicon Mac running macOS 15 or later, or a device
              running iOS 17 or later.
            </li>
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
            code={`mldsa87-id:AAAA...  this mac`}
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
      id: "install-macos",
      title: "Install on macOS",
      body: (
        <>
          <p>
            The Mac app is a signed, notarized disk image for Apple Silicon.
          </p>
          <Steps>
            <li>
              Download <code>ezvpn.dmg</code> from the{" "}
              <a href={RELEASES}>latest release</a>.
            </li>
            <li>
              Open it and drag <strong>ezvpn</strong> to{" "}
              <strong>Applications</strong>. It must run from{" "}
              <code>/Applications</code>, or macOS won't install its network
              extension.
            </li>
            <li>
              Launch ezvpn. On the first launch an orange banner asks you to
              allow the network extension. Click <Ui>Open System Settings</Ui>{" "}
              and allow it, under{" "}
              <UiPath parts={["General", "Login Items & Extensions"]} />.
            </li>
          </Steps>
          <Still
            name="ezvpn-mac-extension"
            caption="First launch on macOS: macOS asks to allow the network extension. This is a screenshot of macOS itself; the app's own screens on this page are drawings of the Mac app."
          />
          <p>To update, install a newer release the same way.</p>
        </>
      ),
    },
    {
      id: "install-ios",
      title: "Install on iOS",
      body: (
        <>
          <p>
            There is no App Store build. You build the app from source and sign
            it under your own paid Apple Developer team, since a VPN app needs
            Apple's Network Extension entitlement. The steps are in{" "}
            <a href={BUILDING}>Building &amp; running</a> in the repo. The
            tunnel does not run in the iOS Simulator.
          </p>
        </>
      ),
    },
    {
      id: "auth-keys",
      title: "Make an auth key",
      body: (
        <>
          <p>
            Keys live in one list shared by all profiles, stored in the
            Keychain.
          </p>
          <Steps>
            <li>
              On the profile list, click the key button, <Ui>Auth keys</Ui>.
            </li>
            <li>
              Click <Ui>+</Ui>, choose <Ui>Generate New Key…</Ui>, name the key
              (for example "this mac") and click <Ui>Generate</Ui>.
            </li>
            <li>
              Open the key's <Ui>…</Ui> menu and choose{" "}
              <Ui>Copy Public Key ID</Ui>. Add that <code>mldsa87-id:…</code>{" "}
              line to the server's <code>authorized_clients</code> file and
              restart the server.
            </li>
          </Steps>
          <KeysMock caption="Auth Keys with one key and its public key ID, the line that goes on the server." />
          <p>
            To reuse a key from another device or from{" "}
            <code>flexaccess-keys generate-client-key</code>, choose{" "}
            <Ui>Enter Existing Key…</Ui> and paste its{" "}
            <code>mldsa87-sec:…</code> secret. A secret key ends in a checksum,
            so one with a wrong character is refused with a message that says
            so. The key menu also has <Ui>Copy Secret Key…</Ui>,{" "}
            <Ui>Rename…</Ui> and <Ui>Delete…</Ui>.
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
            Click <Ui>+</Ui> (<Ui>Add profile</Ui>) on the profile list. Fill in
            a <Ui>Name</Ui> (for example "work"), the <Ui>Server node id</Ui>,
            the <Ui>Server key fingerprint</Ui>, and the <Ui>Auth key</Ui> to
            connect with. The editor shows that key's <Ui>Public key ID</Ui>{" "}
            with a <Ui>Copy</Ui> button. Optionally add <Ui>IPv4 routes</Ui> and{" "}
            <Ui>IPv6 routes</Ui>: comma-separated CIDRs to send through the
            tunnel, such as <code>10.0.0.0/8</code> or <code>fd00::/8</code>.
            The server's gateway is always routed. The relay fields are only for{" "}
            <a href="#custom-relays">custom relays</a>, and the DNS fields are
            for <a href="#split-dns">split DNS on iOS</a>.
          </p>
          <p>
            Use <code>0.0.0.0/0</code> to route all IPv4 traffic through the
            tunnel, <code>::/0</code> all IPv6, or both for a dual-stack full
            tunnel. Your own LAN stays off it. On iOS, also add tunnel DNS
            servers so name lookups go through the tunnel. See{" "}
            <a href="/ezvpn/cli#full-tunnel">Full tunnel (experimental)</a>.
          </p>
          <ProfileEditorMocks
            captions={[
              "New Profile: name, server node id, server key fingerprint, auth key and its public key ID.",
              "Further down: custom relays and the IPv4 routes.",
            ]}
          />
          <p>
            Click <Ui>Save</Ui>. The first time, the system asks whether ezvpn
            may add VPN configurations; allow it.
          </p>
          <Still
            name="ezvpn-mac-vpn-prompt"
            caption="The first save asks to add VPN configurations: click Allow."
          />
          <p>
            A route that overlaps the network the device is on puts the tunnel
            on standby there; see{" "}
            <a href="#network-changes">Network changes and local networks</a>.
            To change a profile, disconnect it, open it and click <Ui>Edit</Ui>.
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
            Turn on the switch on a profile's row, or open the profile and click{" "}
            <Ui>Connect</Ui>. Only one profile connects at a time: turning on a
            second one disconnects the first (to reach further sites meanwhile,{" "}
            <a href="/flextunnel/with-a-vpn">flextunnel runs next to it</a>).{" "}
            <Ui>Disconnect</Ui>, or the row's switch, takes the tunnel down. If
            the tunnel ends on its own, the reason is shown in red under the
            status. Each status is explained in{" "}
            <a href="#connection-states">Connection states</a>.
          </p>
          <p>
            A profile with no server key fingerprint can't connect: its row and
            its page show{" "}
            <Ui>No server key fingerprint — edit the profile to enter it</Ui>,
            its switch stays off, and trying it leaves the connected profile up.
            Edit it and enter the fingerprint the server logs at startup.
          </p>
          <h3 id="connect-on-demand">Connect on demand</h3>
          <p>
            Turn on <Ui>Connect on demand</Ui> in a profile's settings to keep
            its tunnel on: once you turn it on, the system brings it back by
            itself after a restart, after the system stops it, and on every
            network, until you turn it off in the app. While it is waiting for a
            network, the profile shows <Ui>On demand</Ui> and its switch stays
            on. Turning another profile on turns this one off. If the tunnel
            keeps failing, for example because the server refuses the key, the
            system keeps retrying until you turn it off. On iOS it comes back
            after the first unlock following a restart.
          </p>
          <h3 id="connection-states">Connection states</h3>
          <Table
            head={["Status", "Meaning"]}
            rows={[
              [
                <Ui>Connecting…</Ui>,
                "Reaching the server and setting up the tunnel. While the server can't be reached, it keeps trying.",
              ],
              [<Ui>Connected</Ui>, "The tunnel is up."],
              [
                <Ui>Standby</Ui>,
                <>
                  On, but a route overlaps the network the device is on, so the
                  tunnel routes nothing and the local network works normally. It
                  routes again on its own when you leave that network; see{" "}
                  <a href="#network-changes">
                    Network changes and local networks
                  </a>
                  .
                </>,
              ],
              [
                <Ui>Reconnecting…</Ui>,
                "The session was lost and is being set up again in place, or the server changed its network settings and the tunnel is connecting afresh.",
              ],
              [
                <Ui>Waiting…</Ui>,
                "Queued behind another profile that is still disconnecting.",
              ],
              [
                <Ui>On demand</Ui>,
                <>
                  On, with <a href="#connect-on-demand">Connect on demand</a>,
                  and waiting for a network: the system brings the tunnel up
                  when there is one.
                </>,
              ],
              [<Ui>Disconnecting…</Ui>, "Taking the tunnel down."],
              [
                <Ui>Disconnected</Ui>,
                "Not connected. If the tunnel ended on its own, the reason is shown in red below. It doesn't reconnect by itself from here.",
              ],
            ]}
          />
        </>
      ),
    },
    {
      id: "macos-menu-bar",
      title: "The macOS menu bar",
      body: (
        <>
          <p>
            On macOS, the menu-bar icon connects and disconnects each profile.
            Closing the main window keeps the menu bar and any connected tunnel
            running; <Ui>Open ezvpn</Ui> brings the window back.
          </p>
          <MenuBarMock caption="The menu bar menu while home is connected." />
        </>
      ),
    },
    {
      id: "status",
      title: "Active routes and the connection path",
      body: (
        <>
          <p>
            While a profile is connected, its screen shows{" "}
            <Ui>Active routes</Ui>: the addresses the server assigned, the
            routes sent into the tunnel, and the bypass routes, the relay and
            server addresses kept out of the tunnel so its own traffic is never
            captured. <Ui>Connection path…</Ui> shows whether the server is
            reached directly or through a relay, and the health of any custom
            relays. On iOS it says that the connection is idle while nothing
            uses the tunnel.
          </p>
          <StatusMocks
            captions={[
              "A connected profile: status, assigned address and routes.",
              "Connection path…: the relay and the direct path in use.",
            ]}
          />
        </>
      ),
    },
    {
      id: "custom-relays",
      title: "Custom relays",
      body: (
        <>
          <p>
            Leave <Ui>Relay URLs</Ui> blank to use the default relays. If the
            server runs on its own relays:
          </p>
          <ul>
            <li>
              <Ui>Relay URLs</Ui>: comma-separated, every relay the server is
              configured with. A missing one makes connects from outside the LAN
              time out whenever the server is homed on it.
            </li>
            <li>
              <Ui>Relay token</Ui>: optional, if the relays require one. A token
              never crosses a network unencrypted, so with one set every relay
              URL must be <code>https://</code> or <code>wss://</code>, or{" "}
              <code>http://</code> or <code>ws://</code> on this device (a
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
          </ul>
        </>
      ),
    },
    {
      id: "split-dns",
      title: "Split DNS on iOS",
      body: (
        <>
          <p>
            Under <Ui>Split DNS (conditional forwarding)</Ui>, set{" "}
            <Ui>DNS servers</Ui> (comma-separated IP addresses inside a tunnel
            route, for example <code>10.0.0.53</code>) and{" "}
            <Ui>Match domains</Ui> (for example <code>corp.example</code>).
            Names under the match domains resolve through those servers over the
            tunnel; everything else keeps the network's normal DNS. With servers
            but no match domains, all DNS goes through the servers.
          </p>
          <p>
            The macOS app has no DNS settings and leaves the Mac's DNS
            configuration as it is.
          </p>
        </>
      ),
    },
    {
      id: "network-changes",
      title: "Network changes and local networks",
      body: (
        <>
          <p>
            <strong>The tunnel stays on when the network changes.</strong> You
            can switch between Wi-Fi and cellular, join another Wi-Fi, or lose
            the network for a while. If the session is lost meanwhile, or the
            server restarts, the app shows <Ui>Reconnecting…</Ui> and retries
            until it is back. Turning the tunnel on while the server is down or
            not up yet works the same way: it shows <Ui>Connecting…</Ui> and
            keeps trying until the server answers, and turning it off stops
            that.
          </p>
          <p>
            <strong>
              Routes that overlap the local network put the tunnel on standby.
            </strong>{" "}
            A route such as <code>192.168.0.0/16</code> while on a{" "}
            <code>192.168.1.0/24</code> Wi-Fi would cut off the LAN. So on such
            a network, whether you turn the tunnel on there or arrive while
            connected, the profile shows <Ui>Standby</Ui> with the overlapping
            route and network as the reason. The tunnel stays on but routes
            nothing, so the local network works normally. When you leave that
            network, it routes again on its own. A full tunnel (
            <code>0.0.0.0/0</code>, <code>::/0</code>) is exempt, unless
            another, more specific route overlaps: then standby withdraws the
            full tunnel too. To use the tunnel on that network too, narrow the
            route, or use a server network that does not clash with the networks
            you connect from.
          </p>
          <p>
            <strong>
              On iOS, an unused tunnel closes its connection to save power.
            </strong>{" "}
            This happens after two minutes without traffic, and within seconds
            when the device goes to sleep or the tunnel is on standby. The
            profile still shows <Ui>Connected</Ui>, and the connection opens
            again on its own as soon as something uses the tunnel, which can
            take a moment. Until then the device can't be reached from the
            server's side.
          </p>
        </>
      ),
    },
    {
      id: "troubleshooting",
      title: "Troubleshooting",
      body: (
        <>
          <Table
            head={["Message", "What to do"]}
            rows={[
              [
                <>
                  Stays on <Ui>Connecting…</Ui>
                </>,
                <>
                  The server can't be reached, and the app keeps trying. Check
                  that the server is running and reachable, and the profile's{" "}
                  <Ui>Server node id</Ui>.
                </>,
              ],
              [
                "connect failed: …",
                <>
                  The server refused this connection, which the app does not
                  retry. Check that this key's public key ID is in its{" "}
                  <code>authorized_clients</code>.
                </>,
              ],
              [
                "connect failed: Authentication failed: server key not proven: …",
                <>
                  The server did not prove the key the profile's{" "}
                  <Ui>Server key fingerprint</Ui> names. Edit the profile and
                  check it against the fingerprint the server logs at startup.
                </>,
              ],
              [
                "No server key fingerprint — edit the profile to enter it",
                <>
                  The profile has no <Ui>Server key fingerprint</Ui>, so it
                  can't connect. Edit it and enter the fingerprint the server
                  logs at startup. On macOS the menu-bar item reads{" "}
                  <Ui>&lt;name&gt; — No server key fingerprint</Ui> and is
                  disabled.
                </>,
              ],
              [
                "The secret key's checksum does not match: check it for a mistyped character.",
                <>
                  The secret pasted under <Ui>Enter Existing Key…</Ui> has a
                  wrong character. Copy it again, whole.
                </>,
              ],
              [
                "Auth keys not read",
                <>
                  The key list could not be read from the Keychain, or a stored
                  key could not be checked; the message says which. Until it is
                  read, keys can't be added, renamed or deleted, and nothing
                  stored is overwritten: quit and reopen ezvpn. Saved profiles
                  keep their own copy of their key and still connect. For a list
                  that can't be decoded the screen offers{" "}
                  <Ui>Reset Key List…</Ui>, which removes it so that you can add
                  your keys again.
                </>,
              ],
              [
                "The running tunnel extension is …, but this app is …",
                <>
                  On macOS, click <Ui>Update extension</Ui> on the banner, and
                  restart the Mac if it stays. On iOS, disconnect, then quit and
                  reopen ezvpn.
                </>,
              ],
            ]}
          />
          <p>On macOS, watch the tunnel's log in Terminal with:</p>
          <CodeBlock
            code={`log stream --predicate 'subsystem == "ezvpn.PacketTunnel"' --level debug`}
          />
        </>
      ),
    },
  ],
};

export default text;
