import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Still, StillRow, Table, Ui, UiPath } from "../visuals";

const RELEASES = "https://github.com/flexaccessdev/ezvpn-apple/releases/latest";
const BUILDING = "https://github.com/flexaccessdev/ezvpn-apple/blob/main/docs/building.md";

const text: GuideText = {
  intro: (
    <>
      One SwiftUI app for macOS and iOS that connects to an ezvpn server. It keeps saved profiles, one per server,
      connects one at a time, and runs a dual-stack split tunnel: the server's gateway is always routed, plus the IPv4
      and IPv6 ranges you add. On macOS it also sits in the menu bar. On iOS it can send DNS for chosen domains
      through the tunnel. The tunnel itself runs as a system extension on macOS and an app extension on iOS.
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
          <CodeBlock title="authorized_keys" code={`ed25519-pub:AAAA...  this mac`} noCopy />
          <p>
            The server reads that file when it starts, so restart it after you add a line. The secret half (
            <code>ed25519-sec:…</code>) never goes on the server.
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
            The Mac app is a signed, notarized disk image for Apple Silicon. It needs no Apple Developer account.
          </p>
          <Steps>
            <li>
              Download <code>ezvpn.dmg</code> from the <a href={RELEASES}>latest release</a>.
            </li>
            <li>
              Open it and drag <strong>ezvpn</strong> to <strong>Applications</strong>. The app must run from{" "}
              <code>/Applications</code>: macOS installs its network extension from nowhere else.
            </li>
            <li>
              Launch ezvpn. On the first launch the profile list shows an orange banner, "Allow the ezvpn network
              extension in System Settings to enable the VPN." Click <Ui>Open System Settings</Ui> and allow the
              extension. Where the switch is depends on the macOS version: under{" "}
              <UiPath parts={["General", "Login Items & Extensions"]} /> on recent releases,{" "}
              <UiPath parts={["Privacy & Security"]} /> on older ones.
            </li>
          </Steps>
          <Still
            name="ezvpn-mac-extension"
            caption="First launch on macOS: the request to use a network extension, over the in-app banner. Screenshots on this page were taken with the Mac app 0.0.22 on core 0.0.76, as its footer shows."
          />
          <p>
            The banner goes away once the extension is active. If it turns red and says "Couldn't install the network
            extension", the reason follows; the usual one is an app that is not in <code>/Applications</code>.
          </p>
          <p>
            Installing a newer release the same way replaces both the app and its network extension. The app's footer
            shows the app version and the version of the ezvpn core inside it.
          </p>
        </>
      ),
    },
    {
      id: "install-ios",
      title: "Install on iOS",
      body: (
        <>
          <p>
            There is no App Store or TestFlight build and no ready-made iOS download. A packet-tunnel app needs
            Apple's Network Extension entitlement, which is tied to App IDs registered to a paid Apple Developer team,
            so you build the app from source and sign it under your own team. The steps, from setting your team and
            bundle-ID prefix to installing on a registered device, are in{" "}
            <a href={BUILDING}>Building &amp; running</a> in the repo.
          </p>
          <p>The tunnel does not run in the iOS Simulator; use a real device.</p>
        </>
      ),
    },
    {
      id: "auth-keys",
      title: "Make an auth key",
      body: (
        <>
          <p>
            Keys live in one list shared by all profiles, so one key can serve every profile on the device. The list is
            stored in the Keychain.
          </p>
          <Steps>
            <li>
              On the profile list, click the key button, <Ui>Auth keys</Ui>. The editor's <Ui>Manage keys…</Ui> button
              opens the same screen.
            </li>
            <li>
              Click <Ui>+</Ui> and choose <Ui>Generate New Key…</Ui>. Name the key (for example "this mac"; the name
              only exists in this app's list) and click <Ui>Generate</Ui>.
            </li>
            <li>
              Open the key's <Ui>…</Ui> menu and choose <Ui>Copy Public Key</Ui>. Add that{" "}
              <code>ed25519-pub:…</code> line to the server's <code>authorized_keys</code> file and restart the server.
            </li>
          </Steps>
          <Still
            name="ezvpn-mac-keys"
            caption="Auth Keys with one key and its public key line."
          />
          <p>
            To reuse a key made elsewhere, choose <Ui>Enter Existing Key…</Ui> instead and paste its{" "}
            <code>ed25519-sec:…</code> secret: one copied from another device, or one made by{" "}
            <code>flexaccess-keys generate-auth-key</code>. Its public half is worked out from the secret, so the
            server line stays the same.
          </p>
          <p>The key menu also has:</p>
          <ul>
            <li>
              <Ui>Copy Secret Key…</Ui>, behind a confirmation, to move the key to another device you own. Anyone
              holding the secret can connect as that key. On iOS the copied secret expires from the clipboard after
              five minutes.
            </li>
            <li>
              <Ui>Rename…</Ui>.
            </li>
            <li>
              <Ui>Delete…</Ui>. It removes the secret from this device's list only. Profiles already saved with the key
              keep connecting with their own copy; re-save a profile to change the key it uses. The server keeps
              trusting the key until its line is taken off <code>authorized_keys</code>.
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
            Click <Ui>+</Ui> (<Ui>Add profile</Ui>) on the profile list. The <Ui>New Profile</Ui> sheet needs three
            things; the rest is optional.
          </p>
          <Table
            head={["Field", "What goes in it"]}
            rows={[
              [
                <Ui>Name</Ui>,
                <>
                  A unique label, for example "work". It is shown in the list, in the menu bar, and as the VPN's name in
                  the system's VPN settings.
                </>,
              ],
              [
                <Ui>Server node id</Ui>,
                <>
                  The server's endpoint ID (<code>SERVER_ENDPOINT_ID</code>).
                </>,
              ],
              [
                <Ui>Auth key</Ui>,
                <>
                  The key to connect with, picked from the list. The editor shows its <Ui>Public key</Ui> with the
                  reminder "put this on the server".
                </>,
              ],
              [
                <Ui>IPv4 routes</Ui>,
                <>
                  Optional, comma-separated CIDRs to send through the tunnel, for example <code>10.0.0.0/8</code>. The
                  server's gateway is always routed without being listed.
                </>,
              ],
              [
                <Ui>IPv6 routes</Ui>,
                <>
                  Optional, comma-separated IPv6 CIDRs, for example <code>fd00::/8</code>.
                </>,
              ],
              [
                <>
                  <Ui>Relay URLs</Ui>, <Ui>Relay token</Ui>, <Ui>QUIC address discovery</Ui>
                </>,
                <>
                  Only for a server on custom relays. Leave them alone otherwise; see{" "}
                  <a href="#custom-relays">Custom relays</a>.
                </>,
              ],
              [
                <>
                  <Ui>DNS servers</Ui>, <Ui>Match domains</Ui>
                </>,
                <>
                  iOS only. See <a href="#split-dns">Split DNS on iOS</a>.
                </>,
              ],
            ]}
          />
          <StillRow
            items={[
              { name: "ezvpn-mac-profile-editor", caption: "New Profile: name, server node id, auth key and its public key." },
              { name: "ezvpn-mac-profile-editor-routes", caption: "Further down: custom relays and the IPv4 routes." },
            ]}
          />
          <p>
            Click <Ui>Save</Ui>. The first time, the system asks whether ezvpn may add VPN configurations; allow it.
            Add as many profiles as you like.
          </p>
          <Still
            name="ezvpn-mac-vpn-prompt"
            caption="The first save asks to add VPN configurations: click Allow."
          />
          <p>
            The routes you add should cover the private ranges you want to reach, inside the server's IPv4{" "}
            <code>network</code> or IPv6 <code>network6</code>, or the site LAN behind a gateway server. Don't add a
            range that overlaps the network the device is on; see{" "}
            <a href="#network-changes">Network changes and local networks</a>.
          </p>
          <p>
            To change a profile, open it and click <Ui>Edit</Ui> (only while it is disconnected). If the key it was
            saved with has been deleted from the list, the editor says so and asks you to pick another before saving.
            To remove a profile, click <Ui>Delete Profile</Ui> on its screen, or swipe its row on iOS.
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
            Turn on the switch on a profile's row, or open the profile and click <Ui>Connect</Ui>. Only one profile
            connects at a time: turning on a second one disconnects the first, and the second shows{" "}
            <Ui>Waiting…</Ui> until it has.
          </p>
          <p>
            While connecting, the profile screen shows <Ui>Connecting…</Ui> with a <Ui>Cancel</Ui> button. Once up, it
            shows <Ui>Connected</Ui> and how long it has been connected. <Ui>Disconnect</Ui>, or the row's switch,
            takes the tunnel down.
          </p>
          <Table
            head={["Status", "Meaning"]}
            rows={[
              [<Ui>Connecting…</Ui>, "Reaching the server and setting up the tunnel."],
              [<Ui>Connected</Ui>, "The tunnel is up."],
              [
                <Ui>Reconnecting…</Ui>,
                "The session was lost and is being re-established in place, or the server changed its network settings and the tunnel is connecting afresh.",
              ],
              [<Ui>Waiting…</Ui>, "Queued behind another profile that is still disconnecting."],
              [<Ui>Disconnecting…</Ui>, "Taking the tunnel down."],
              [<Ui>Disconnected</Ui>, "Not connected. If the tunnel ended on its own, the reason is shown in red below."],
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
            On macOS, ezvpn has a menu-bar icon that changes when a tunnel is connected. Its menu has{" "}
            <Ui>Open ezvpn</Ui>, a <Ui>Profiles</Ui> section with one item per profile (<Ui>Connect work</Ui> or{" "}
            <Ui>Disconnect work</Ui>), and <Ui>Quit ezvpn</Ui>. It also repeats any warning about the network
            extension.
          </p>
          <Still
            name="ezvpn-mac-menubar-connected"
            caption="The menu bar menu while home is connected."
          />
          <p>
            Closing the main window removes ezvpn from the Dock but keeps the menu bar running, along with any connected
            tunnel. <Ui>Open ezvpn</Ui> brings both back.
          </p>
        </>
      ),
    },
    {
      id: "status",
      title: "Active routes and the connection path",
      body: (
        <>
          <p>
            While a profile is connected, its screen shows <Ui>Active routes</Ui>: what the tunnel interface actually
            got, read live from the tunnel.
          </p>
          <ul>
            <li>
              <Ui>Assigned IPv4</Ui> and <Ui>Assigned IPv6</Ui>: the addresses the server gave this device.
            </li>
            <li>
              <Ui>Tunnel routes (IPv4)</Ui> and <Ui>Tunnel routes (IPv6)</Ui>: everything sent into the tunnel, the
              server's gateway and your routes.
            </li>
            <li>
              <Ui>Bypass routes (IPv4)</Ui> and <Ui>Bypass routes (IPv6)</Ui>: addresses kept out of the tunnel so its
              own traffic is never captured (below). <Ui>none</Ui> means nothing had to be carved out.
            </li>
            <li>
              On iOS, with split DNS set: <Ui>DNS servers</Ui> and <Ui>DNS match domains</Ui> (
              <Ui>all domains</Ui> when the match list is empty).
            </li>
          </ul>
          <p>
            Click <Ui>Refresh</Ui> in the toolbar on macOS, or pull down on iOS, to read them again.
          </p>
          <StillRow
            items={[
              { name: "ezvpn-mac-detail-connected", caption: "A connected profile: status, assigned address and routes." },
              { name: "ezvpn-mac-connection-path", caption: "Connection path…: the relay and the direct path in use." },
            ]}
          />
          <p>
            <strong>Bypass routes.</strong> When the tunnel connects, the ezvpn core works out the relay addresses and
            the server's candidate network addresses. Any public address that one of your routes would capture is
            excluded from the tunnel, so the connection carrying the tunnel never tries to go through itself. Private
            and LAN server addresses stay in the tunnel. The set is fixed at connect time: addresses the server
            publishes later in the session are not added.
          </p>
          <p>
            <strong>Connection path.</strong> <Ui>Connection path…</Ui> opens a snapshot of how this session reaches
            the server. Each path is listed with a dot, green for a direct peer-to-peer path and orange for one through
            a relay, and the one in use is marked <Ui>active</Ui>. With custom relays, a <Ui>Custom relays</Ui>{" "}
            section shows each relay's health: <Ui>Working</Ui>, <Ui>Not working</Ui> with the reason, or{" "}
            <Ui>Status unavailable</Ui> when the connection has not used that relay yet. "No path yet" means the
            session is still being set up; try again in a moment. The refresh button takes a new snapshot.
          </p>
        </>
      ),
    },
    {
      id: "custom-relays",
      title: "Custom relays",
      body: (
        <>
          <p>
            Leave <Ui>Relay URLs</Ui> blank to use iroh's default relays, which is what a server uses unless it is set
            up otherwise. If the server runs on its own relays, fill in the custom-relay fields:
          </p>
          <ul>
            <li>
              <Ui>Relay URLs</Ui>: comma-separated, and every relay the server is configured with. Custom relays turn
              off address lookup, so these URLs are the only way the app finds the server, and the server may be homed
              on any of its relays. A relay missing here means connects from outside the LAN time out whenever the
              server is homed on it.
            </li>
            <li>
              <Ui>Relay token</Ui>: an optional shared token, if the relays require one. It is stored in the
              Keychain.
            </li>
            <li>
              <Ui>QUIC address discovery</Ui>: on by default. Turn it off when the relays are behind a Cloudflare Tunnel
              or another HTTP-only front, which cannot serve it and otherwise delay each connect by up to 3 seconds. It
              applies to all the relays or none.
            </li>
          </ul>
          <p>
            The token and the discovery switch only work with custom relays: with <Ui>Relay URLs</Ui> blank, Save
            refuses a token ("A relay token requires at least one relay URL.") or discovery turned off.
          </p>
        </>
      ),
    },
    {
      id: "split-dns",
      title: "Split DNS on iOS",
      body: (
        <>
          <p>
            iOS ignores installed DNS profiles while a VPN is connected, so a profile can set its own DNS under{" "}
            <Ui>Split DNS (conditional forwarding)</Ui>:
          </p>
          <ul>
            <li>
              <Ui>DNS servers</Ui>: comma-separated IP addresses, for example <code>10.0.0.53</code>. They should sit
              inside a tunnel route.
            </li>
            <li>
              <Ui>Match domains</Ui>: comma-separated domain suffixes, for example <code>corp.example</code>.
            </li>
          </ul>
          <p>
            Names under the match domains are resolved by those servers through the tunnel; everything else keeps the
            network's normal DNS. With servers but no match domains, all DNS goes through the servers. Match domains
            without a server are refused.
          </p>
          <p>The macOS app has no DNS settings and leaves the Mac's DNS configuration as it is.</p>
        </>
      ),
    },
    {
      id: "network-changes",
      title: "Network changes and local networks",
      body: (
        <>
          <p>
            <strong>Reconnect by hand after a network change.</strong> Any change to the physical network, from Wi-Fi to
            cellular, to a different Wi-Fi, or losing the network, disconnects the tunnel with "network changed,
            disconnected" instead of carrying the session across. Connect again on the new network.
          </p>
          <p>
            A session lost without a network change, for example when the server restarts, is retried by the core in
            place and shows <Ui>Reconnecting…</Ui> meanwhile.
          </p>
          <p>
            <strong>Routes that overlap the local network are refused.</strong> If a route overlaps the subnet the
            device is on, such as <code>192.168.0.0/16</code> while on a <code>192.168.1.0/24</code> Wi-Fi, the tunnel
            does not start: sending the local subnet into the tunnel would cut off the LAN, including the router that
            carries the tunnel itself. The error names the route, the local network and the interface, for example
            "refusing to start: split-tunnel route 192.168.0.0/16 overlaps current network 192.168.1.0/24 on en0".
            Narrow the route, or use a server network that does not clash with the networks you connect from.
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
            When a tunnel ends on its own, the profile screen shows why in red under the status. Some common ones:
          </p>
          <Table
            head={["Message", "What to do"]}
            rows={[
              ["network changed, disconnected", "The physical network changed. Connect again."],
              [
                "refusing to start: split-tunnel route … overlaps current network …",
                <>
                  A route covers the local network. See{" "}
                  <a href="#network-changes">Network changes and local networks</a>.
                </>,
              ],
              [
                "connect failed: …",
                <>
                  The server could not be reached or turned the connection away. Check the <Ui>Server node id</Ui>, that
                  the server is running, and that this key's public line is in its <code>authorized_keys</code>. With
                  custom relays, check that every relay is listed.
                </>,
              ],
              [
                "auth key unavailable: …",
                <>
                  macOS could not read the profile's key from the Keychain. Open the profile, pick a key and save it
                  again.
                </>,
              ],
            ]}
          />
          <p>
            <strong>"The running tunnel extension is …, but this app is …".</strong> After an update, the tunnel can
            still be running the previous version of the extension. On macOS the banner has an{" "}
            <Ui>Update extension</Ui> button (also in the menu-bar menu); click it, and restart the Mac if the warning
            stays. Reconnecting alone does not help, because the extension outlives tunnel sessions. On iOS, disconnect,
            then quit and reopen ezvpn.
          </p>
          <p>
            <strong>Network extension never becomes active on macOS.</strong> Make sure the app runs from{" "}
            <code>/Applications</code>, then use <Ui>Open System Settings</Ui> and allow the extension. The menu bar
            shows "Approve the network extension in System Settings" until you do.
          </p>
          <Callout kind="note" title="Logs on macOS">
            <p>The tunnel logs to the unified log under the subsystem ezvpn.PacketTunnel. Watch it in Terminal with:</p>
            <CodeBlock code={`log stream --predicate 'subsystem == "ezvpn.PacketTunnel"' --level debug`} />
          </Callout>
        </>
      ),
    },
  ],
};

export default text;
