import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Still, StillRow, Table, Ui, UiPath } from "../visuals";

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
      flextunnel's iOS app reaches private resources — hosts on a server's network by hostname, including names
      that only resolve there, the server's own <code>localhost</code>, or hosts by IP — without a VPN. It has two
      ways to use the tunnel: <strong>Browse the web</strong>, an in-app browser that sends each site through the
      server that routes it, and <strong>Forward ports</strong>, local ports that other apps on the device, such as
      SSH and RDP clients, connect to.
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
              Every iOS release is a GitHub prerelease. The tunnel runs inside the app, without a Network Extension,
              so iOS suspending the app in the background interrupts its connections. <Ui>Forward ports</Ui> offers
              an opt-in location keep-alive (see <a href="#background">In the background</a>); the browser follows
              normal iOS suspension. Expect rough edges around backgrounding, reconnects and WebKit routing.
            </p>
          </Callout>
          <ul>
            <li>
              A running flextunnel server and its <strong>endpoint ID</strong>: a{" "}
              <a href="/flextunnel/cli">CLI server</a>, or the <a href="/flextunnel/desktop#server">desktop app's</a>{" "}
              server role.
            </li>
            <li>
              The public half of this app's auth key on that server's authorized keys: a line in a CLI server's
              authorized-keys file, or an entry under <Ui>Authorized clients</Ui> on a desktop server. You make the
              key in the app (see <a href="#keys">Auth keys</a>).
            </li>
            <li>An iPhone or iPad on iOS 26 or later.</li>
            <li>
              To install it: a Mac with Xcode, and an Apple developer team that can sign apps for your device (see{" "}
              <a href="#install">Install</a>).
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
            Each release on the <a href={RELEASES}>releases page</a> carries <code>flextunnel-unsigned.ipa</code>{" "}
            and <code>SHA256SUMS.txt</code>. The IPA has no code signatures or provisioning profiles, so it can't be
            installed as downloaded: you sign it for your own Apple developer team first. It contains two code
            bundles, the app <code>Flextunnel.app</code> and its WidgetKit extension{" "}
            <code>FlextunnelWidgets.appex</code> (the Live Activity), and each needs its own App ID and profile.
          </p>
          <Callout title="Or build it yourself">
            <p>
              Building from source lets Xcode manage the signing and is less error-prone. Set your{" "}
              <code>DEVELOPMENT_TEAM</code>, replace both <code>PRODUCT_BUNDLE_IDENTIFIER</code> values in{" "}
              <code>project.yml</code> with App IDs your team owns, regenerate the project, then run{" "}
              <code>scripts/create-archive-ios.sh --allow-provisioning-updates</code>. The{" "}
              <a href={`${REPO}#build--run`}>repository's README</a> has the build steps.
            </p>
          </Callout>

          <h3 id="install-requirements">Before you start</h3>
          <ul>
            <li>macOS with Xcode installed.</li>
            <li>A valid Apple Development certificate, with its private key, in the Keychain.</li>
            <li>
              Separate iOS development profiles for the app's and the widget's bundle IDs. Both must include the
              signing certificate and your device.
            </li>
            <li>
              Developer Mode turned on on the device, to install with <code>devicectl</code>.
            </li>
          </ul>
          <p>
            These steps use development signing for a registered device. Ad Hoc signing follows the same rules with
            an Apple Distribution identity and Ad Hoc profiles. Keep certificates, private keys, Apple credentials and
            signing secrets on your own Mac: never commit them or upload them to a signing service you don't trust.
            Run every block below in the same Terminal session, so the variables carry over.
          </p>

          <h3 id="install-steps">Sign and install the IPA</h3>
          <Steps>
            <li>
              <p>
                <strong>Download and verify.</strong> Download <code>flextunnel-unsigned.ipa</code> and{" "}
                <code>SHA256SUMS.txt</code> from the same release, set the download folder, and check the IPA:
              </p>
              <CodeBlock title="Terminal" code={VERIFY} />
              <p>
                Go on only if it prints <code>flextunnel-unsigned.ipa: OK</code>.
              </p>
            </li>
            <li>
              <p>
                <strong>Choose bundle IDs.</strong> The released app uses <code>dev.flexaccess.flextunnel</code> and{" "}
                <code>dev.flexaccess.flextunnel.widgets</code>. Keep them only if your team owns matching App IDs.
                Otherwise register two explicit App IDs of your own, the widget's nested under the app's:
              </p>
              <CodeBlock title="Terminal" code={IDS} />
            </li>
            <li>
              <p>
                <strong>Pick the profiles and the identity.</strong> Create a development profile for each App ID.
                Xcode keeps the profiles it manages in{" "}
                <code>~/Library/Developer/Xcode/UserData/Provisioning Profiles/</code>. List your signing
                identities and copy the 40-character hash of the Apple Development one:
              </p>
              <CodeBlock title="Terminal" code="security find-identity -v -p codesigning" />
              <CodeBlock title="Terminal" code={PROFILES} />
              <p>
                The same team must own both profiles, both must include the identity, and both{" "}
                <code>ProvisionedDevices</code> lists must include the device's hardware UDID.{" "}
                <code>xcrun devicectl device info details --device DEVICE_ID</code> shows the hardware{" "}
                <code>udid</code>, which differs from the CoreDevice identifier that <code>devicectl --device</code>{" "}
                takes.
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
                <strong>Check the profiles</strong> belong to the same team and match the bundle IDs exactly. The App
                ID prefix is usually the Team ID, but older accounts can use another prefix:
              </p>
              <CodeBlock title="Terminal" code={CHECK_PROFILES} />
            </li>
            <li>
              <p>
                <strong>Apply the bundle IDs</strong>, and check that the background location setting is still in
                place:
              </p>
              <CodeBlock title="Terminal" code={BUNDLE_IDS} />
              <p>
                The keep-alive's background location is set in <code>Info.plist</code> (
                <code>UIBackgroundModes</code> = <code>location</code>, with{" "}
                <code>NSLocationWhenInUseUsageDescription</code>), not in an entitlement or a profile, and signing
                does not remove it. Don't add a location key of your own to an entitlements file: entitlements must
                come from the profile for that bundle.
              </p>
            </li>
            <li>
              <p>
                <strong>Embed the profiles and sign, the widget first.</strong> Each bundle gets its own profile and
                that profile's entitlements:
              </p>
              <CodeBlock title="Terminal" code={SIGN} />
              <p>
                Never sign these with <code>codesign --deep</code>: it can't pick the right profile and entitlements
                for each nested bundle.
              </p>
            </li>
            <li>
              <p>
                <strong>Verify and repackage.</strong>
              </p>
              <CodeBlock title="Terminal" code={VERIFY_SIGNED} />
              <p>
                For each bundle, the Team ID, application identifier, bundle ID, profile and certificate shown must
                agree. <code>flextunnel-signed.ipa</code> stays valid only while the certificate and both profiles
                do.
              </p>
            </li>
            <li>
              <p>
                <strong>Install on the device.</strong>
              </p>
              <CodeBlock title="Terminal" code={INSTALL} />
              <p>
                <code>devicectl</code> installs the extracted <code>.app</code>, not the IPA; other installers that
                take IPA files can use <code>flextunnel-signed.ipa</code>.
              </p>
            </li>
          </Steps>
          <p>
            If the install fails, check that both profiles match their bundle IDs, contain the signing certificate
            and the device's UDID, belong to the same team, and haven't expired.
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
            One auth key identifies this device to every destination. It is set under <Ui>This device</Ui> on the
            setup screen, with the relays.
          </p>
          <Steps>
            <li>
              Next to <Ui>Auth key</Ui>, tap <Ui>Manage…</Ui>. The <Ui>Auth Keys</Ui> screen opens.
            </li>
            <li>
              Tap <Ui>+</Ui>, then <Ui>Generate New Key…</Ui> and give it a name (for example{" "}
              <code>this phone</code>); or <Ui>Enter Existing Key…</Ui> to paste an <code>ed25519-sec:…</code> secret
              key made elsewhere — exported from the desktop app, or by{" "}
              <code>flexaccess-keys generate-auth-key</code> — to reuse its identity. Names only exist in this app's
              key list.
            </li>
            <li>
              The checked key is the one the app uses; tap another key to switch. Your first key is checked for you.
            </li>
            <li>
              Back on the setup screen, the key's public key (<code>ed25519-pub:…</code>) is shown under{" "}
              <Ui>Auth key</Ui>. Copy it with the copy button and put it on each server's authorized keys.
            </li>
          </Steps>
          <p>
            Each key's <Ui>⋯</Ui> menu has <Ui>Copy Public Key</Ui>, <Ui>Export Secret Key…</Ui>, <Ui>Rename…</Ui>{" "}
            and <Ui>Delete…</Ui>. Exporting copies the secret key, so you can paste it into another device's key
            import; the copy expires from the clipboard after five minutes. Anyone holding the secret key can connect
            as that key. Deleting a key removes the secret from this device, but the server keeps trusting its public
            key until it is taken off the authorized keys. Secrets stay in the iOS Keychain.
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
            A destination is one server, under a name you pick. One session reaches any number of them. On the setup
            screen, tap <Ui>Add Destination</Ui>:
          </p>
          <Table
            head={["Field", "What goes in it"]}
            rows={[
              [
                <>
                  <Ui>Name</Ui> (under <Ui>Server</Ui>)
                </>,
                <>
                  Your name for this server: one word of letters, digits and hyphens, unique among the destinations,
                  for example <code>nas</code>. <code>{LOOPBACK}</code> with a port is that port on the server itself,
                  the server's own <code>localhost</code>.
                </>,
              ],
              [
                <Ui>Server node id</Ui>,
                <>
                  The server's endpoint ID (<code>SERVER_ENDPOINT_ID</code>).
                </>,
              ],
              [
                <>
                  <Ui>Domains</Ui> (under <Ui>Also send through it</Ui>)
                </>,
                <>
                  Optional, one rule per line: an exact name, <code>*.suffix</code> for its subdomains (for example{" "}
                  <code>*.corp.example</code>), or <code>*</code> for every name.
                </>,
              ],
              [
                <Ui>IP ranges</Ui>,
                <>
                  Optional, one per line, such as <code>10.0.0.0/8</code>. An IP range covers IP-address targets
                  only, never names.
                </>,
              ],
            ]}
          />
          <p>
            Tap <Ui>Save</Ui>. Saving is held off, with the reason shown above the keyboard, while something is
            wrong — for example a name another destination already has. Anything on no destination's list connects
            directly from the device.
          </p>
          <Still
            name="ios-setup-destinations"
            caption="The setup screen: each destination with its server node id and a summary of what it routes."
          />
          <h3 id="fetch-from-server">Fetch from Server</h3>
          <p>
            The routes are this app's own configuration: nothing about routing is learned from a server, and the
            server still enforces its own routed set, so a route only chooses the server and the server must route
            the host too. To start from the server's own lists, tap <Ui>Fetch from Server</Ui> in the editor. It asks
            the server named by the node id once, with this device's key and relays, so it needs the node id and a
            key the server already authorizes (pick one on the setup screen first). It works before the destination
            is saved and with no session running. Its answer <strong>replaces</strong> both rule fields, with a note
            such as <code>Filled in the server's 1 domain(s) and 1 IP range(s).</code> Review it, then save. A later
            change on the server is not followed.
          </p>
          <Still
            name="ios-destination-editor-fetched"
            caption="Fetch from Server filled the IP ranges with the server's own list; the destination still needs a name before Save."
          />
          <h3 id="precedence">Which destination takes a host</h3>
          <p>
            The same rule can't be on two destinations; nested rules are fine, and the most specific one wins: an
            exact domain, then the longest <code>*.suffix</code>, then <code>*</code>; for IP targets, the longest
            network prefix. A destination's <code>{LOOPBACK}</code> always goes to that server, whatever it routes.
            Domain rules match hostnames and IP ranges match IP literals, including numeric IPs typed as a hostname; a
            hostname is never reclassified by the IP it resolves to. To send every target through one destination,
            give it <code>*</code> for domains and both <code>0.0.0.0/0</code> and <code>::/0</code> for IP ranges.
          </p>
          <p>
            Tap a destination to edit it. <Ui>Delete Destination</Ui> at the bottom of the editor, or a swipe on its
            row, removes it; port forwards to hosts only it routes stop working until another destination routes
            them.
          </p>
          <h3 id="relays">Relays</h3>
          <p>
            Under <Ui>This device</Ui>, <Ui>Relay URLs</Ui> (comma-separated) and <Ui>Relay auth token</Ui> (custom
            relays only) are optional and apply to every destination; leave them blank for the default relays. The
            token is stored once a connection has been made with it, so a mistyped one doesn't replace a good one.
            With relay URLs entered, <Ui>Relays serve QUIC address discovery</Ui> is on unless you turn it off. Turn
            it off for relays behind a Cloudflare Tunnel or another HTTP-only front, where it can otherwise add a few
            seconds to each destination's connection: the first page or forwarded connection through it, and again
            after it was closed for idleness.
          </p>
          <Still
            name="ios-setup-relay-quic-addr-discovery-off"
            caption="This device with a custom relay URL and Relays serve QUIC address discovery turned off."
          />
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
              Tap <Ui>Start Browsing</Ui>. The browser opens. Starting connects nothing: a destination's server is
              connected when something is first sent to it, and disconnected again after five minutes unused.
            </li>
            <li>
              Type an address in <Ui>Search or enter address</Ui>: a routed host by its usual name, such as{" "}
              <code>wiki.corp.example</code>, or <code>http://nas.localhost.flextunnel.internal:8080</code> for port
              8080 on the server itself.
            </li>
          </Steps>
          <p>
            A name a destination routes by exact match loads as an address even as a single word, and the address
            bar never sends a private address to a search engine. Other text searches DuckDuckGo. The start page has
            a <Ui>Server Status</Ui> shortcut, which opens the client's status page, and shortcuts to Google,
            DuckDuckGo and Bing.
          </p>
          <Still
            name="ios-page"
            caption="A page on a private host, loaded through its destination in the in-app browser."
          />
          <p>
            The site information button in the address bar shows where the page goes:{" "}
            <code>Through nas</code>, <code>Direct (no destination routes it)</code>, or{" "}
            <code>Answered by flextunnel in this app</code>.
          </p>

          <h3 id="tunnel-status">Tunnel status</h3>
          <p>
            The tunnel status button in the toolbar opens the <Ui>Tunnel</Ui> sheet. Its title sums the session up:{" "}
            <code>Ready</code> (running, nothing connected yet), <code>Connected</code>, <code>Connecting</code>,{" "}
            <code>Unreachable</code> (a destination can't be reached), <code>Restarting</code> or{" "}
            <code>Stopped</code>. Below it:
          </p>
          <ul>
            <li>
              <Ui>This page</Ui> — the current host and where its requests go.
            </li>
            <li>
              One section per destination, with its state (<code>Idle</code>, <code>Connecting…</code>,{" "}
              <code>Connected</code>, <code>Retrying…</code>, <code>Refused</code>, or{" "}
              <code>Last attempt failed</code>), its loopback name and routes, <Ui>Connection Path</Ui> while it is
              connected, and <Ui>Server Status Page</Ui>.
            </li>
            <li>
              <Ui>Client Status Page</Ui>, <Ui>Restart Session</Ui> when a destination stays unreachable or the
              session ended, and <Ui>Disconnect</Ui>, which ends the session and returns to the setup screen.
            </li>
            <li>
              <Ui>Details</Ui>: the relays, peer discovery, the <Ui>SOCKS listener</Ui> (the browser's local proxy,
              reported apart from any server's connection), and the core's status.
            </li>
          </ul>
          <Still
            name="ios-tunnel-status-destinations"
            caption="The Tunnel sheet: each destination with what it reaches, its connection path and its server's status page."
          />
          <p>
            <Ui>Connection Path</Ui> is a snapshot of how the session reaches that server: direct (peer-to-peer) or
            through a relay, with the active path marked, the health of any custom relays (a check of each relay's{" "}
            <code>/healthz</code>, which confirms the relay is up but not that its token is accepted), and the UDP
            datagrams sent and received on that connection.
          </p>

          <h3 id="status-pages">Status pages</h3>
          <ul>
            <li>
              <code>http://flextunnel.internal/</code> — the client's own page: its destinations and their state.
              Reading it connects nothing.
            </li>
            <li>
              <code>{SERVER_PAGE}</code> — that destination server's page: its routed set and host aliases. Opening
              it connects the destination.
            </li>
          </ul>
          <p>
            Other <code>*.flextunnel.internal</code> names are reserved and answer 404.
          </p>
          <StillRow
            items={[
              {
                name: "ios-client-status-page",
                caption: "The client status page at flextunnel.internal: this client's listeners and its routing table.",
              },
              {
                name: "ios-server-status-page",
                caption: "A destination server's status page, opened from the Tunnel sheet.",
              },
            ]}
          />
          <p className="still-note">Both pages were taken with flextunnel 0.0.115, as they show.</p>

          <h3 id="when-a-page-fails">When a page fails</h3>
          <p>
            The error page says how the host was routed: <em>This site is reached through nas, which isn't connected
            right now</em>; <em>Reached through nas — its server couldn't load it</em>; or{" "}
            <em>Connected directly — no destination routes this host</em>. It offers <Ui>Try Again</Ui>,{" "}
            <Ui>Tunnel Status</Ui> and <Ui>Go Back</Ui>. A page that failed because its destination wasn't reachable
            reloads by itself once that destination connects.
          </p>
          <Still
            name="ios-failure-outage"
            caption="A routed site whose server isn't connected: Try Again, or open Tunnel Status to see why."
          />

          <h3 id="browser-features">The rest of the browser</h3>
          <ul>
            <li>
              The <Ui>⋯</Ui> menu has <Ui>Add Bookmark</Ui>, <Ui>Copy URL</Ui>, <Ui>Find in Page</Ui>,{" "}
              <Ui>Hide Toolbars</Ui> (tap the strip with the page's host to bring them back), <Ui>Downloads</Ui>,{" "}
              <Ui>Open in Safari (bypasses tunnel)</Ui>, <Ui>Close Tab</Ui> and <Ui>Disconnect Tunnel</Ui>.
            </li>
            <li>
              Tabs, and a <Ui>Library</Ui> of <Ui>Bookmarks</Ui>, <Ui>History</Ui> and <Ui>Downloads</Ui>.{" "}
              <Ui>Clear History…</Ui> clears the last hour, today or all of it, and keeps cookies and site data.
              Downloads are kept for the session only.
            </li>
            <li>
              Cookies, logins and the cache persist across launches, like a regular browser.
            </li>
            <li>
              A certificate the browser can't verify shows <em>Your connection is not private</em>.{" "}
              <Ui>Continue Anyway</Ui> allows that certificate for the current browser session.
            </li>
          </ul>
          <Callout>
            <p>
              Only this browser uses the in-app proxy. Safari and other apps never do: they reach a server only
              through <a href="#port-forwarding">port forwards</a>, which is why <Ui>Open in Safari</Ui> bypasses the
              tunnel.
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
            The browser sends its requests through a SOCKS5 proxy inside the app, which picks the destination for
            each one, or connects it directly. Two layers decide what reaches that proxy:
          </p>
          <ul>
            <li>
              <strong>Hostname routes only, without <code>*</code>.</strong> WebKit sends only hostnames under the
              routed suffixes, and <code>flextunnel.internal</code>, to the proxy; every other host bypasses it, so
              those requests don't depend on the proxy at all. WebKit's suffix match can take more hosts than the
              rule — an exact <code>example.com</code> rule also sends <code>www.example.com</code> to the proxy —
              and the proxy then applies the exact rule and connects an unrouted host directly.
            </li>
            <li>
              <strong>
                An IP range or <code>*</code> among the routes.
              </strong>{" "}
              Hostname scoping is off and every page goes through the proxy, which still sends hosts on no route out
              directly. Domain and IP rules stay independent: IP ranges cover IP-address URLs (like{" "}
              <code>http://10.0.0.5</code>) and port forwards, never hostnames.
            </li>
          </ul>
          <p>
            Loopback IPs and the device's own addresses always bypass WebKit's proxy, so reach a server's loopback by
            its destination's <code>{LOOPBACK}</code>, not by <code>127.0.0.1</code>.
          </p>
          <p>
            A request that goes to the proxy never falls back to a direct connection. One for a destination that is
            connecting waits up to 45 seconds, then fails. After a failed attempt the destination rests until it is
            next used, which tries again. The routes are fixed for a session: the setup screen, where they are
            edited, is covered while a session runs, so disconnect to change them.
          </p>
          <p>
            The proxy carries TCP only, so HTTP/3 (QUIC) can't use it. A site on no route that reports HTTP/3, such
            as <code>https://cloudflare-quic.com</code>, went around it. Existing tunneled connections don't survive
            a dropped server connection.
          </p>
          <h3 id="server-side-dns">Names only the server resolves</h3>
          <p>
            A hostname that only resolves on the server's network has to be in two places: on a destination's routes
            in the app, which only chooses the server, and in that server's own routed set (
            <code>routed_domains</code> on a CLI server), which is what lets the server dial it. Adding it in the app
            does not add it on the server. The server refuses a name it doesn't allow before any lookup.
          </p>
          <h3 id="verify-the-split">Checking the split</h3>
          <p>
            With hostname-only routes, the direct evidence is what loads when the in-app proxy alone is gone: with
            the browser still open and the device online, the <Ui>Tunnel</Ui> sheet then reads <code>Stopped</code>{" "}
            with <Ui>SOCKS listener</Ui>: <code>Not listening</code>. A page on a host outside every routed suffix
            should still load, and <code>http://flextunnel.internal</code>, which only the proxy answers, should
            fail. If both fail, WebKit scoping isn't active: look for a <code>*</code> or IP-range route in the
            sheet. Pooled connections and cached pages can blur this check. An unreachable server is not this test,
            and neither is losing the Internet.
          </p>
          <p>
            If you build the app yourself, setting <code>RUST_LOG=warn,flextunnel_core=debug</code> in the Run scheme
            logs <code>Tunneling via &lt;destination&gt;: …</code> or{" "}
            <code>Direct (no destination routes it): …</code> for each request that reaches the proxy; hosts that
            bypass it log neither.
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
            In this mode the app runs the tunnel without a browser, and without the SOCKS5 proxy, which exists only in
            browser sessions. iOS loopback is shared across apps, so anything on the device — an SSH client, an RDP
            viewer, a database app, another browser — can reach the <code>localhost</code> ports this app provides
            while it is running.
          </p>
          <Steps>
            <li>
              Under <Ui>Use it to</Ui>, pick <Ui>Forward ports</Ui>. Decide on{" "}
              <a href="#background">Keep alive in background</a> now: it can't be changed during a session.
            </li>
            <li>
              Tap <Ui>Start Port Forwarding</Ui>. The <Ui>Port Forwarding</Ui> screen opens; starting connects
              nothing.
            </li>
            <li>
              Tap <Ui>+</Ui>. Under <Ui>Local</Ui>, enter a <Ui>Local port</Ui> (for example <code>2222</code>);
              under <Ui>Remote target</Ui>, the <Ui>Host or IP</Ui> and its <Ui>Port</Ui> (for example{" "}
              <code>nas.localhost.flextunnel.internal</code> and <code>22</code>); under <Ui>Options</Ui>, an
              optional <Ui>Label</Ui> and <Ui>Enabled</Ui>. Tap <Ui>Save</Ui>.
            </li>
            <li>
              Switch the forward on, then point the other app at <code>localhost:2222</code>.
            </li>
          </Steps>
          <p>
            The remote host picks the destination by the same routes as the browser: a destination's{" "}
            <code>{LOOPBACK}</code> is that server's own loopback, whatever it routes, and any other host goes through
            the destination whose domains or IP ranges cover it. The host is sent unresolved, so DNS and the dial
            happen on the server: names only its network resolves, its host aliases and internal IPs all work. The
            server checks its own routed set on every connection and rejects targets off its list.
          </p>
          <p>
            Unlike the browser, a forward never connects from the device. Each row says which destination carries it
            — <code>via nas</code> — or <code>no route</code>, from this app's own routes, so it is known before any
            server is connected. A forward whose host no destination routes can't be switched on.
          </p>
          <Still
            name="ios-forward-serving"
            caption="Port Forwarding: one forward listening via its destination and in use, and one marked no route because no destination routes its host."
          />
          <h3 id="forward-details">How forwards behave</h3>
          <ul>
            <li>
              Each forward listens on both <code>127.0.0.1</code> and <code>::1</code>, since apps connecting to{" "}
              <code>localhost</code> may try IPv6 first, and is usable while either is bound. Nothing is exposed on
              the LAN.
            </li>
            <li>
              The on/off switch is per session: every fresh start begins with every forward off. On, the listeners
              bind and rebind by themselves when iOS takes them away; off, they close at once, dropping open
              connections.
            </li>
            <li>
              If a forward fails as it starts — its local port is in use, or no destination routes its host — it
              switches back off and keeps the reason on its row until the next try. A failure after it was listening,
              such as around a suspension, leaves it on, and it resumes with the session.
            </li>
            <li>
              The line under an enabled forward is live: <code>listening</code>,{" "}
              <code>listening · 2 active</code>, or a red reason such as <code>port 8080 is in use</code>.
            </li>
            <li>
              The editor refuses a local port out of range or already used by another forward; ports below 1024
              usually can't be bound by apps. Tap a row to edit it; swipe to delete.
            </li>
            <li>Each forward relays up to 128 connections at once; more wait until one closes.</li>
            <li>
              Forwards are saved across launches, in one list for every destination; whether each is switched on is
              not.
            </li>
          </ul>
          <p>
            The screen also shows the session (with <Ui>Restart Session</Ui> and <Ui>Stop Forwarding</Ui>), each
            destination with its state, what it reaches and its <Ui>Connection path</Ui>, and the background status.
          </p>
          <h3 id="what-forwards-suit">What forwards suit</h3>
          <p>
            A forward is a raw TCP pipe: it carries any TCP protocol but rewrites nothing, and it carries no UDP.
          </p>
          <ul>
            <li>
              <strong>Good for</strong> SSH, RDP and VNC, databases (Postgres, MySQL, Redis…), and internal HTTP
              services addressed by IP or that accept any <code>Host</code>.
            </li>
            <li>
              <strong>Poor for</strong> public HTTP(S) sites behind CDNs or name-based virtual hosting. A browser
              pointed at <code>http://127.0.0.1:9090</code> sends <code>Host: 127.0.0.1:9090</code>, which the far end
              may reject (Cloudflare's <em>error 1003: Direct IP access not allowed</em>, for example). Use the in-app
              browser for websites: it keeps hostnames end to end.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "background",
      title: "In the background",
      body: (
        <>
          <p>
            The tunnel runs inside the app, so when iOS suspends the app, its tunnel and local ports stop serving
            other apps.
          </p>
          <h3 id="keep-alive">Keep alive in background</h3>
          <p>
            In <Ui>Forward ports</Ui> mode the setup screen has a <Ui>Background</Ui> section with{" "}
            <Ui>Keep alive in background</Ui>, off by default. Turned on, it runs a coarse location session — nothing
            is stored or sent — that keeps iOS from suspending the app, so forwards stay reachable while you use
            other apps. Browser sessions never use it: keeping the app alive would not keep WebKit's own processes
            running.
          </p>
          <ul>
            <li>
              Turning it on asks for When In Use location access. If you deny it, the app says so with{" "}
              <Ui>Allow location in Settings</Ui>.
            </li>
            <li>
              It starts and stops with port forwarding. Expect iOS's location indicator and some extra battery use.
              Stop the session to change the setting.
            </li>
            <li>
              <Ui>Time limit</Ui> is 5, 15, 30 or 60 minutes (5 by default) of <em>inactivity</em>, not of session
              length. Moving at least 500 m, an open forward connection, even an idle one, and the app being in front
              all count as activity. The limit is checked about once a minute, so it can be noticed a little after
              the deadline.
            </li>
            <li>
              At the limit it lets go: the app closes its listeners and iOS suspends it. Port forwarding comes back
              by itself when you return.
            </li>
          </ul>
          <p>
            The forwarding screen's <Ui>Background keep-alive</Ui> row reads <code>off</code>,{" "}
            <code>needs location access</code>, <code>starts with forwarding</code>, <code>active</code> or{" "}
            <code>timed out</code>.
          </p>
          <h3 id="without-keep-alive">Without it</h3>
          <p>
            In the browser, and in forwarding without the keep-alive or without location access, iOS gives the app a
            short grace period after you leave it, about 30 seconds and not guaranteed. When it ends the app closes
            its local listeners, so an app trying to connect is refused at once instead of hanging. When you return,
            the session is relaunched by itself: every enabled forward is bound again, each server reconnects when
            next used, and other apps must reconnect. Existing TCP connections are lost, and pages may need a reload.
            A terminated app can't recover until you open it again.
          </p>
          <h3 id="live-activity">Live Activity</h3>
          <p>
            Forwarding sessions show a Live Activity on the Lock Screen and in the Dynamic Island with the tunnel's
            state. It only displays; it gives the app no background time. While the keep-alive runs it refreshes
            about once a minute and estimates the time left (<code>est. 12m till disconnect</code>), which open
            connections or movement can extend; once that is out of date it shows <code>Open app to refresh</code>.
            It goes away when forwarding stops, when the grace period ends without the keep-alive, or when the
            inactivity limit is reached.
          </p>
          <h3 id="battery">Battery</h3>
          <p>
            In the background the app checks its status every 60 seconds instead of every second, and a connected
            destination's heartbeat goes from every 10 seconds to every 60. Back in front, the 10-second rhythm
            returns at once. The heartbeat is sent only while a destination's connection is up, and a connection
            closes after five minutes unused. <Ui>Connection path</Ui> counts the UDP datagrams sent on a connection; comparing the count
            across a stretch in the background gives an idea of its radio use.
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
                A destination shows <code>Refused</code>, or Fetch from Server says the server refused this device's
                key
              </>,
              <>Put the key's public half on the server's authorized keys. It is tried again when next used.</>,
            ],
            [
              <>
                The sheet reads <code>Unreachable</code>
              </>,
              <>
                Check the destination's server is running and its node id is current. Sites through it wait, then
                fail; it is tried again whenever it is used. <Ui>Restart Session</Ui> replaces the session if that
                isn't enough.
              </>,
            ],
            [
              <>
                A forward shows a red <code>port N is in use</code>
              </>,
              <>
                Another app holds that local port. Pick another port.
              </>,
            ],
            [
              <>
                A forward switches back off with <code>no destination routes &lt;host&gt;</code>
              </>,
              <>
                Add the host to a destination's routes on the setup screen, or use a destination's{" "}
                <code>{LOOPBACK}</code> for the server itself.
              </>,
            ],
            [
              <>The other app connects, then drops at once</>,
              <>
                The server rejected the target (it isn't in its routed set) or can't reach it. Its status page lists
                what it routes: <UiPath parts={["Tunnel status", "Server Status Page"]} /> in a browser session.
              </>,
            ],
            [
              <>A forwarded connection stalls, then drops</>,
              <>
                Its destination can't be reached: see its state under <Ui>Destinations</Ui>. A connection waits up
                to 45 seconds for the server, and each new connection tries again.
              </>,
            ],
            [
              <>A website through a forward shows a CDN error, such as 1003</>,
              <>
                The <code>Host</code> header doesn't match, by design; see{" "}
                <a href="#what-forwards-suit">What forwards suit</a>. Use the in-app browser.
              </>,
            ],
            [
              <>Forwards are dead after returning to the app</>,
              <>
                Wait for the session to relaunch, then reconnect the other app. To keep forwards up in the
                background, turn on <Ui>Keep alive in background</Ui> before starting.
              </>,
            ],
            [
              <>A private site loads in the in-app browser but not in Safari</>,
              <>Safari never uses the in-app proxy. Use the in-app browser, or a port forward.</>,
            ],
          ]}
        />
      ),
    },
  ],
};

export default text;
