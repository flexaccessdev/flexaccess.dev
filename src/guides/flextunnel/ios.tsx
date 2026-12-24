import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Table, Ui, UiPath } from "../visuals";
import {
  DestinationEditorMock,
  FailureMock,
  PageMock,
  PortForwardingMock,
  RelaysMock,
  SetupMock,
  StatusPageMocks,
  TunnelSheetMock,
} from "./ios-mockups";

const LOOPBACK = "<name>.localhost.flextunnel.internal";
const SERVER_PAGE = "http://flextunnel.internal/servers/<name>/";
const REPO = "https://github.com/flexaccessdev/flextunnel-ios";
const RELEASES = `${REPO}/releases`;

const VERIFY = String.raw`DOWNLOAD_DIR="/absolute/path/to/downloads"

(
  cd "$DOWNLOAD_DIR" || exit 1
  awk '$2 == "flextunnel-unsigned.ipa" { print }' SHA256SUMS.txt \
    | shasum -a 256 -c -
)`;

const IDS = String.raw`APP_BUNDLE_ID="com.yourname.flextunnel"
WIDGET_BUNDLE_ID="$APP_BUNDLE_ID.widgets"`;

const PROFILES = String.raw`APP_PROFILE="/absolute/path/to/app.mobileprovision"
WIDGET_PROFILE="/absolute/path/to/widget.mobileprovision"
SIGNING_IDENTITY="0123456789ABCDEF0123456789ABCDEF01234567"`;

const UNPACK = String.raw`SIGN_ROOT="$(mktemp -d /tmp/flextunnel-sign.XXXXXX)"
UNSIGNED_IPA="$DOWNLOAD_DIR/flextunnel-unsigned.ipa"
SIGNED_IPA="$DOWNLOAD_DIR/flextunnel-signed.ipa"
APP_PATH="$SIGN_ROOT/Payload/Flextunnel.app"
WIDGET_PATH="$APP_PATH/PlugIns/FlextunnelWidgets.appex"
APP_PROFILE_PLIST="$SIGN_ROOT/app-profile.plist"
WIDGET_PROFILE_PLIST="$SIGN_ROOT/widget-profile.plist"
APP_ENTITLEMENTS="$SIGN_ROOT/app-entitlements.plist"
WIDGET_ENTITLEMENTS="$SIGN_ROOT/widget-entitlements.plist"

unzip -q "$UNSIGNED_IPA" -d "$SIGN_ROOT"
test -d "$APP_PATH"
test -d "$WIDGET_PATH"

if codesign --display "$APP_PATH" >/dev/null 2>&1 \
  || codesign --display "$WIDGET_PATH" >/dev/null 2>&1; then
  echo "error: downloaded IPA is unexpectedly signed" >&2
  exit 1
fi

security cms -D -i "$APP_PROFILE" > "$APP_PROFILE_PLIST"
security cms -D -i "$WIDGET_PROFILE" > "$WIDGET_PROFILE_PLIST"`;

const CHECK_PROFILES = String.raw`APP_TEAM_ID="$(plutil -extract TeamIdentifier.0 raw -o - \
  "$APP_PROFILE_PLIST")"
WIDGET_TEAM_ID="$(plutil -extract TeamIdentifier.0 raw -o - \
  "$WIDGET_PROFILE_PLIST")"
APP_ID_PREFIX="$(plutil -extract ApplicationIdentifierPrefix.0 raw -o - \
  "$APP_PROFILE_PLIST")"
WIDGET_ID_PREFIX="$(plutil -extract ApplicationIdentifierPrefix.0 raw -o - \
  "$WIDGET_PROFILE_PLIST")"
PROFILE_APP_ID="$(plutil -extract Entitlements.application-identifier raw \
  -o - "$APP_PROFILE_PLIST")"
PROFILE_WIDGET_ID="$(plutil -extract Entitlements.application-identifier raw \
  -o - "$WIDGET_PROFILE_PLIST")"

[[ "$APP_TEAM_ID" == "$WIDGET_TEAM_ID" ]]
[[ "$PROFILE_APP_ID" == "$APP_ID_PREFIX.$APP_BUNDLE_ID" ]]
[[ "$PROFILE_WIDGET_ID" == \
  "$WIDGET_ID_PREFIX.$WIDGET_BUNDLE_ID" ]]

plutil -extract ExpirationDate raw -o - "$APP_PROFILE_PLIST"
plutil -extract ExpirationDate raw -o - "$WIDGET_PROFILE_PLIST"
plutil -extract ProvisionedDevices xml1 -o - "$APP_PROFILE_PLIST"
plutil -extract ProvisionedDevices xml1 -o - "$WIDGET_PROFILE_PLIST"

plutil -extract Entitlements xml1 \
  -o "$APP_ENTITLEMENTS" "$APP_PROFILE_PLIST"
plutil -extract Entitlements xml1 \
  -o "$WIDGET_ENTITLEMENTS" "$WIDGET_PROFILE_PLIST"`;

const BUNDLE_IDS = String.raw`plutil -replace CFBundleIdentifier -string "$APP_BUNDLE_ID" \
  "$APP_PATH/Info.plist"
plutil -replace CFBundleIdentifier -string "$WIDGET_BUNDLE_ID" \
  "$WIDGET_PATH/Info.plist"

[[ "$(plutil -extract UIBackgroundModes.0 raw -o - \
  "$APP_PATH/Info.plist")" == "location" ]]
test -n "$(plutil -extract NSLocationWhenInUseUsageDescription raw -o - \
  "$APP_PATH/Info.plist")"`;

const SIGN = String.raw`ditto --norsrc --noextattr --noqtn --noacl \
  "$WIDGET_PROFILE" "$WIDGET_PATH/embedded.mobileprovision"
ditto --norsrc --noextattr --noqtn --noacl \
  "$APP_PROFILE" "$APP_PATH/embedded.mobileprovision"

codesign --force \
  --sign "$SIGNING_IDENTITY" \
  --entitlements "$WIDGET_ENTITLEMENTS" \
  --generate-entitlement-der \
  --timestamp=none \
  "$WIDGET_PATH"

codesign --force \
  --sign "$SIGNING_IDENTITY" \
  --entitlements "$APP_ENTITLEMENTS" \
  --generate-entitlement-der \
  --timestamp=none \
  "$APP_PATH"`;

const VERIFY_SIGNED = String.raw`codesign --verify --strict --verbose=4 "$WIDGET_PATH"
codesign --verify --deep --strict --verbose=4 "$APP_PATH"

codesign --display --verbose=4 --entitlements :- "$WIDGET_PATH"
codesign --display --verbose=4 --entitlements :- "$APP_PATH"

[[ "$(plutil -extract CFBundleIdentifier raw -o - \
  "$WIDGET_PATH/Info.plist")" == "$WIDGET_BUNDLE_ID" ]]
[[ "$(plutil -extract CFBundleIdentifier raw -o - \
  "$APP_PATH/Info.plist")" == "$APP_BUNDLE_ID" ]]
[[ "$(plutil -extract UIBackgroundModes.0 raw -o - \
  "$APP_PATH/Info.plist")" == "location" ]]

ditto -c -k --keepParent \
  --norsrc --noextattr --noqtn --noacl \
  "$SIGN_ROOT/Payload" "$SIGNED_IPA"

unzip -tq "$SIGNED_IPA"
shasum -a 256 "$SIGNED_IPA"`;

const INSTALL = String.raw`xcrun devicectl list devices

DEVICE_ID="00000000-0000-0000-0000-000000000000"
xcrun devicectl device install app \
  --device "$DEVICE_ID" \
  "$APP_PATH"`;

const text: GuideText = {
  intro: (
    <>
      flextunnel's iOS app reaches private resources — hosts on a server's
      network by hostname, including names that only resolve there, the server's
      own <code>localhost</code>, or hosts by IP — without a VPN. It has two
      ways to use the tunnel: <strong>Browse the web</strong>, an in-app browser
      that sends each site through the server that routes it, and{" "}
      <strong>Forward ports</strong>, local ports that other apps on the device,
      such as SSH and RDP clients, connect to.
    </>
  ),
  sections: [
    {
      id: "what-you-need",
      title: "What you need",
      body: (
        <>
          <Callout kind="warn" title="Alpha">
            <p>
              Every iOS release is a GitHub prerelease. The tunnel runs inside
              the app, so iOS suspending the app in the background interrupts
              its connections (see <a href="#background">In the background</a>).
            </p>
          </Callout>
          <ul>
            <li>
              A running flextunnel server, its <strong>endpoint ID</strong>, and
              the <strong>fingerprint</strong> of its authentication key (
              <code>SHA384:…</code>), which its operator gives you. The server
              can be a <a href="/flextunnel/server">server on Linux</a> or the{" "}
              <a href="/flextunnel/desktop#server">desktop app's</a> server
              role.
            </li>
            <li>
              The public key ID of this app's auth key in that server's
              authorized clients. You make the key in the app, which shows the
              line to put there (see <a href="#keys">Auth keys</a>).
            </li>
            <li>An iPhone or iPad on iOS 26 or later.</li>
            <li>
              To install it: a Mac with Xcode, and an Apple developer team that
              can sign apps for your device (see <a href="#install">Install</a>
              ).
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            Each release on the <a href={RELEASES}>releases page</a> carries{" "}
            <code>flextunnel-unsigned.ipa</code> and <code>SHA256SUMS.txt</code>
            . You sign the IPA for your own Apple developer team before
            installing it. It contains two bundles, the app{" "}
            <code>Flextunnel.app</code> and its widget extension{" "}
            <code>FlextunnelWidgets.appex</code>, and each needs its own App ID
            and profile.
          </p>
          <Callout title="Or build it yourself">
            <p>
              Building from source lets Xcode manage the signing and is less
              error-prone; see the{" "}
              <a href={`${REPO}#build--run`}>repository's README</a>.
            </p>
          </Callout>

          <h3 id="install-requirements">Before you start</h3>
          <ul>
            <li>macOS with Xcode installed.</li>
            <li>
              A valid Apple Development certificate, with its private key, in
              the Keychain.
            </li>
            <li>
              Separate iOS development profiles for the app's and the widget's
              bundle IDs. Both must include the signing certificate and your
              device.
            </li>
            <li>
              Developer Mode turned on on the device, to install with{" "}
              <code>devicectl</code>.
            </li>
          </ul>
          <p>
            Run every block below in the same Terminal session, so the variables
            carry over.
          </p>

          <h3 id="install-steps">Sign and install the IPA</h3>
          <Steps>
            <li>
              <p>
                <strong>Download and verify.</strong> Download{" "}
                <code>flextunnel-unsigned.ipa</code> and{" "}
                <code>SHA256SUMS.txt</code> from the same release, set the
                download folder, and check the IPA:
              </p>
              <CodeBlock title="Terminal" code={VERIFY} />
              <p>
                Go on only if it prints <code>flextunnel-unsigned.ipa: OK</code>
                .
              </p>
            </li>
            <li>
              <p>
                <strong>Choose bundle IDs.</strong> Register two explicit App
                IDs of your own, the widget's nested under the app's:
              </p>
              <CodeBlock title="Terminal" code={IDS} />
            </li>
            <li>
              <p>
                <strong>Pick the profiles and the identity.</strong> Create a
                development profile for each App ID. List your signing
                identities and copy the 40-character hash of the Apple
                Development one:
              </p>
              <CodeBlock
                title="Terminal"
                code="security find-identity -v -p codesigning"
              />
              <CodeBlock title="Terminal" code={PROFILES} />
              <p>
                Both profiles must list the device's hardware UDID, shown by{" "}
                <code>
                  xcrun devicectl device info details --device DEVICE_ID
                </code>
                .
              </p>
            </li>
            <li>
              <p>
                <strong>Unpack the IPA and decode both profiles.</strong>
              </p>
              <CodeBlock title="Terminal" code={UNPACK} />
            </li>
            <li>
              <p>
                <strong>Check the profiles</strong> belong to the same team and
                match the bundle IDs exactly:
              </p>
              <CodeBlock title="Terminal" code={CHECK_PROFILES} />
            </li>
            <li>
              <p>
                <strong>Apply the bundle IDs</strong>, and check that the
                background location setting is still in place:
              </p>
              <CodeBlock title="Terminal" code={BUNDLE_IDS} />
            </li>
            <li>
              <p>
                <strong>Embed the profiles and sign, the widget first.</strong>{" "}
                Each bundle gets its own profile and that profile's
                entitlements:
              </p>
              <CodeBlock title="Terminal" code={SIGN} />
              <p>
                Don't use <code>codesign --deep</code> to sign: it can't pick
                the right profile for each bundle.
              </p>
            </li>
            <li>
              <p>
                <strong>Verify and repackage.</strong>
              </p>
              <CodeBlock title="Terminal" code={VERIFY_SIGNED} />
            </li>
            <li>
              <p>
                <strong>Install on the device.</strong>
              </p>
              <CodeBlock title="Terminal" code={INSTALL} />
            </li>
          </Steps>
          <p>
            If the install fails, check that both profiles match their bundle
            IDs, contain the signing certificate and the device's UDID, belong
            to the same team, and haven't expired.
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
            One auth key identifies this device to every destination. It is set
            under <Ui>This device</Ui> on the setup screen.
          </p>
          <Steps>
            <li>
              Next to <Ui>Auth key</Ui>, tap <Ui>Manage…</Ui>. The{" "}
              <Ui>Auth Keys</Ui> screen opens.
            </li>
            <li>
              Tap <Ui>+</Ui>, then <Ui>Generate New Key…</Ui> and give it a name
              (for example <code>this phone</code>); or{" "}
              <Ui>Enter Existing Key…</Ui> to paste an{" "}
              <code>mldsa87-sec:…</code> secret key made elsewhere. A secret key
              ends in a checksum, so one with a wrong character is refused with
              a message that says so.
            </li>
            <li>
              The checked key is the one the app uses; tap another key to
              switch. Your first key is checked for you.
            </li>
            <li>
              Back on the setup screen, the key's public key ID (
              <code>mldsa87-id:…</code>) is shown under <Ui>Auth key</Ui>. Copy
              it with the copy button, or with <Ui>Copy Public Key ID</Ui> in
              the key's <Ui>⋯</Ui> menu, and add it to each server's authorized
              clients.
            </li>
          </Steps>
          <p>
            Each key's <Ui>⋯</Ui> menu can export, rename or delete it. Deleting
            a key doesn't revoke it: take it off the server's authorized clients
            too.
          </p>
        </>
      ),
    },
    {
      id: "destinations",
      title: "Add destinations",
      body: (
        <>
          <p>
            A destination is one server, under a name you pick. One session
            reaches any number of them. On the setup screen, tap{" "}
            <Ui>Add Destination</Ui>:
          </p>
          <Table
            head={["Field", "What goes in it"]}
            rows={[
              [
                <>
                  <Ui>Name</Ui> (under <Ui>Server</Ui>)
                </>,
                <>
                  One word of letters, digits and hyphens, for example{" "}
                  <code>nas</code>. <code>{LOOPBACK}</code> with a port is that
                  port on the server itself.
                </>,
              ],
              [
                <Ui>Server node id</Ui>,
                <>
                  The server's endpoint ID (<code>SERVER_ENDPOINT_ID</code>).
                </>,
              ],
              [
                <Ui>Server key fingerprint</Ui>,
                <>
                  The fingerprint of the server's authentication key (
                  <code>SHA384:…</code>), which the server logs at startup. The
                  app connects only to a server that proves the key behind it.
                </>,
              ],
              [
                <>
                  <Ui>Domains</Ui> (under <Ui>Also send through it</Ui>)
                </>,
                <>
                  Optional, one rule per line: an exact name,{" "}
                  <code>*.suffix</code> for its subdomains (for example{" "}
                  <code>*.corp.example</code>), or <code>*</code> for every
                  name.
                </>,
              ],
              [
                <Ui>IP ranges</Ui>,
                <>
                  Optional, one per line, such as <code>10.0.0.0/8</code>. IP
                  ranges match IP-address targets only, never names.
                </>,
              ],
            ]}
          />
          <p>
            Tap <Ui>Save</Ui>. Anything on no destination's list connects
            directly from the device. When rules overlap, the most specific one
            wins.
          </p>
          <SetupMock caption="The setup screen: each destination with its server node id and a summary of what it routes." />
          <h3 id="fetch-from-server">Fetch from Server</h3>
          <p>
            To start from the server's own lists, tap <Ui>Fetch from Server</Ui>{" "}
            in the editor. It needs the node id, the server key fingerprint and
            a key the server already authorizes, and <strong>replaces</strong>{" "}
            both rule fields; review them, then save. The server still enforces
            its own lists, so a route only chooses the server.
          </p>
          <DestinationEditorMock caption="Fetch from Server filled the IP ranges with the server's own list, using the node id and the server key fingerprint; the destination still needs a name before Save." />
          <h3 id="relays">Relays</h3>
          <p>
            Under <Ui>This device</Ui>, <Ui>Relay URLs</Ui> (comma-separated)
            and <Ui>Relay auth token</Ui> (custom relays only) are optional and
            apply to every destination; leave them blank for the default relays.
            A token is sent only over TLS, so with one set every relay URL must
            be <code>https://</code> or <code>wss://</code>. Turn off{" "}
            <Ui>Relays serve QUIC address discovery</Ui> for relays behind a
            Cloudflare Tunnel or another HTTP-only front, where it can add a few
            seconds to each connection.
          </p>
          <RelaysMock caption="This device: the auth key and its public key ID, a custom relay URL with Relays serve QUIC address discovery turned off, and Keep connections off other VPNs on." />
          <h3 id="direct-paths">Other VPNs on this device</h3>
          <p>
            Connections are kept off direct paths through another VPN this
            device is on (Tailscale, WireGuard and the like), so that the tunnel
            does not run inside it; they take another direct path, or the relay.
            Under <Ui>This device</Ui>, turn off{" "}
            <Ui>Keep connections off other VPNs</Ui> when a server is reachable
            only through the VPN, and turn it off on that server too, since each
            end keeps only itself off. A VPN that carries all of the device's
            traffic, such as one using an exit node, is not kept off. List under{" "}
            <Ui>Excluded networks</Ui> the network of a VPN that is not
            recognized, such as ZeroTier. Both settings apply to every
            destination, and the status screens show how they are set. See{" "}
            <a href="/flextunnel/config#other-vpns">Other VPNs</a>, and{" "}
            <a href="/flextunnel/with-a-vpn">
              Use flextunnel next to a split-tunnel VPN
            </a>{" "}
            for the app beside the VPN that holds the iPhone's one VPN slot.
          </p>
        </>
      ),
    },
    {
      id: "browse",
      title: "Browse private sites",
      body: (
        <>
          <Steps>
            <li>
              Under <Ui>Use it to</Ui>, pick <Ui>Browse the web</Ui>.
            </li>
            <li>
              Tap <Ui>Start Browsing</Ui>. The browser opens. A destination's
              server is connected when something is first sent to it.
            </li>
            <li>
              Type an address in <Ui>Search or enter address</Ui>: a routed host
              by its usual name, such as <code>wiki.corp.example</code>, or{" "}
              <code>http://nas.localhost.flextunnel.internal:8080</code> for
              port 8080 on the server itself.
            </li>
          </Steps>
          <PageMock caption="A page on a private host, loaded through its destination in the in-app browser." />
          <p>
            The site information button in the address bar shows where the page
            goes, such as <code>Through nas</code> or{" "}
            <code>Direct (no destination routes it)</code>.
          </p>

          <h3 id="tunnel-status">Tunnel status</h3>
          <p>
            The tunnel status button, to the right of the address bar, opens the{" "}
            <Ui>Tunnel</Ui> sheet: each destination's state and routes, and{" "}
            <Ui>Disconnect</Ui>, which returns to the setup screen.{" "}
            <Ui>Restart Session</Ui> appears there when the session has stopped
            or a destination can't be reached. Once a destination has connected,
            its loopback name is marked <code>server: not allowed</code> if its
            server turned its loopback off; the forwarding screen's destination
            list marks it too.
          </p>
          <TunnelSheetMock caption="The Tunnel sheet: each destination with what it reaches, its connection path and its server's status page." />

          <h3 id="status-pages">Status pages</h3>
          <ul>
            <li>
              <code>http://flextunnel.internal/</code> — the client's own page:
              its destinations and their state. Reading it connects nothing.
            </li>
            <li>
              <code>{SERVER_PAGE}</code> — that destination server's page: its
              routed set and host aliases. Opening it connects the destination.
            </li>
          </ul>
          <StatusPageMocks
            captions={[
              "The client status page at flextunnel.internal: this client's listeners and its routing table.",
              "A destination server's status page, opened from the Tunnel sheet.",
            ]}
          />

          <h3 id="when-a-page-fails">When a page fails</h3>
          <p>
            The error page says how the host was routed. A page that failed
            because its destination wasn't reachable reloads by itself once that
            destination connects.
          </p>
          <FailureMock caption="A routed site whose server isn't connected: Try Again, or open Tunnel Status to see why." />
          <Callout>
            <p>
              Only this browser uses the in-app proxy. Safari and other apps
              reach a server only through{" "}
              <a href="#port-forwarding">port forwards</a>, which is why{" "}
              <Ui>Open in Safari</Ui> bypasses the tunnel.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "routing",
      title: "How the browser routes",
      body: (
        <>
          <p>
            The browser sends its requests through a SOCKS5 proxy inside the
            app, which picks the destination for each one, or connects it
            directly. With hostname routes only, WebKit sends just the routed
            hosts to the proxy and every other host bypasses it. With an IP
            range or <code>*</code> among the routes, every page goes through
            the proxy, which still sends hosts on no route out directly.
          </p>
          <p>
            Loopback IPs always bypass WebKit's proxy, so reach a server's
            loopback by its destination's <code>{LOOPBACK}</code>, not by{" "}
            <code>127.0.0.1</code>. The routes are fixed for a session:
            disconnect to change them.
          </p>
          <h3 id="server-side-dns">Names only the server resolves</h3>
          <p>
            A hostname that only resolves on the server's network has to be on a
            destination's routes in the app and in that server's own routed set
            (<code>routed_domains</code> on a CLI server). Adding it in the app
            does not add it on the server.
          </p>
        </>
      ),
    },
    {
      id: "port-forwarding",
      title: "Forward ports for other apps",
      body: (
        <>
          <p>
            In this mode the app runs the tunnel without a browser. Any other
            app on the device — an SSH client, an RDP viewer, a database app —
            can reach the <code>localhost</code> ports this app provides while
            it is running.
          </p>
          <Steps>
            <li>
              Under <Ui>Use it to</Ui>, pick <Ui>Forward ports</Ui>. Decide on{" "}
              <a href="#background">Keep alive in background</a> now: it can't
              be changed during a session.
            </li>
            <li>
              Tap <Ui>Start Port Forwarding</Ui>. The <Ui>Port Forwarding</Ui>{" "}
              screen opens; starting connects nothing.
            </li>
            <li>
              Tap <Ui>+</Ui>. Under <Ui>Local</Ui>, enter a <Ui>Local port</Ui>{" "}
              (for example <code>2222</code>); under <Ui>Remote target</Ui>, the{" "}
              <Ui>Host or IP</Ui> and its <Ui>Port</Ui> (for example{" "}
              <code>nas.localhost.flextunnel.internal</code> and <code>22</code>
              ). Tap <Ui>Save</Ui>. Each local port belongs to one forward, even
              one switched off; if it is taken, the sheet offers the next free
              one.
            </li>
            <li>
              A new forward starts switched on. Point the other app at{" "}
              <code>localhost:2222</code>.
            </li>
          </Steps>
          <p>
            The remote host picks the destination by the same routes as the
            browser, and is resolved and dialed on the server. Each row says
            which destination carries it — <code>via nas</code> — or{" "}
            <code>no route</code>; a forward with no route can't be switched on.
          </p>
          <PortForwardingMock caption="Port Forwarding: one forward listening via its destination and in use, and one marked no route because no destination routes its host." />
          <p>
            Forwards are saved across launches, but every fresh session starts
            with them all off: switch on the ones you need. Nothing is exposed
            on the LAN.
          </p>
          <h3 id="what-forwards-suit">What forwards suit</h3>
          <p>
            A forward is a raw TCP pipe: good for SSH, RDP, VNC and databases,
            poor for public websites behind a CDN, which may reject a{" "}
            <code>localhost</code> <code>Host</code> header. Use the in-app
            browser for websites.
          </p>
        </>
      ),
    },
    {
      id: "background",
      title: "In the background",
      body: (
        <>
          <p>
            The tunnel runs inside the app, so when iOS suspends the app, its
            tunnel and local ports stop serving other apps. Without the
            keep-alive, iOS gives the app about 30 seconds after you leave it;
            when you return, the session relaunches by itself and other apps
            must reconnect.
          </p>
          <h3 id="keep-alive">Keep alive in background</h3>
          <p>
            In <Ui>Forward ports</Ui> mode the setup screen has{" "}
            <Ui>Keep alive in background</Ui>, off by default. Turned on, it
            runs a coarse location session — nothing is stored or sent — that
            keeps iOS from suspending the app, so forwards stay reachable while
            you use other apps. Browser sessions never use it.
          </p>
          <ul>
            <li>
              Turning it on asks for When In Use location access. Expect the
              location indicator and some extra battery use.
            </li>
            <li>
              <Ui>Time limit</Ui> (5 minutes by default) counts{" "}
              <em>inactivity</em>: an open forward connection, moving, or the
              app being in front keeps it going. At the limit iOS suspends the
              app.
            </li>
          </ul>
          <p>
            Forwarding sessions also show a Live Activity on the Lock Screen
            with the tunnel's state; it gives the app no background time.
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
                A destination shows <code>Refused</code>
              </>,
              <>
                Add the key's public key ID to the server's authorized clients,
                and check the destination's <Ui>Server key fingerprint</Ui>{" "}
                against the one the server logs.
              </>,
            ],
            [
              <>
                A destination reads{" "}
                <code>No server key fingerprint — tap to enter it</code> and the
                start button is disabled
              </>,
              <>Tap the destination and enter its server's key fingerprint.</>,
            ],
            [
              <>
                <Ui>Keys not read</Ui> next to <Ui>Auth key</Ui>
              </>,
              <>
                The key list could not be read from the Keychain, or a stored
                key could not be checked; the <Ui>Auth Keys</Ui> screen says
                which. Until it is read, keys can't be added, renamed or
                deleted, and nothing stored is overwritten: quit and reopen the
                app. For a list that can't be decoded the screen offers{" "}
                <Ui>Reset Key List…</Ui>, which removes it so that you can add
                your keys again.
              </>,
            ],
            [
              <>
                The sheet reads <code>Unreachable</code>
              </>,
              <>
                Check the destination's server is running and its node id is
                current, or tap <Ui>Restart Session</Ui>.
              </>,
            ],
            [
              <>
                A destination never connects, though its server runs and its
                node id is current
              </>,
              <>
                The app and the server may speak different protocols. Compare
                the version line at the bottom of the app's screens, such as{" "}
                <code>core X.Y.Z · protocol N</code>, with the server's{" "}
                <code>flextunnel --version</code>, and upgrade the end whose
                protocol is older.
              </>,
            ],
            [
              <>
                A forward shows a red <code>port N is in use</code>
              </>,
              <>Another app holds that local port. Pick another port.</>,
            ],
            [
              <>The other app connects, then drops at once</>,
              <>
                The server rejected the target (it isn't in its routed set) or
                can't reach it. Its status page lists what it routes:{" "}
                <UiPath parts={["Tunnel status", "Server Status Page"]} /> in a
                browser session.
              </>,
            ],
            [
              <>Forwards are dead after returning to the app</>,
              <>
                Wait for the session to relaunch, then reconnect the other app,
                or turn on <a href="#keep-alive">Keep alive in background</a>.
              </>,
            ],
            [
              <>A private site loads in the in-app browser but not in Safari</>,
              <>
                Safari never uses the in-app proxy. Use the in-app browser, or a
                port forward.
              </>,
            ],
          ]}
        />
      ),
    },
  ],
};

export default text;
