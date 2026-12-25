import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Ui, UiPath } from "../visuals";
import { AndroidMocks } from "./android-mockups";

const LOOPBACK = "<name>.localhost.flextunnel.internal";
const REPO = "https://github.com/flexaccessdev/flextunnel-android";

const SIGN = String.raw`# once: a signing key of your own (keep it and its password)
keytool -genkeypair -v -keystore flextunnel-release.jks -alias flextunnel \
  -keyalg RSA -keysize 4096 -validity 10000

# sign the downloaded APK (apksigner is in the Android SDK's build-tools)
apksigner sign --ks flextunnel-release.jks --ks-key-alias flextunnel \
  --out flextunnel-android.apk flextunnel-android-VERSION-unsigned.apk

# install it on the phone, with USB debugging on
adb install flextunnel-android.apk`;

const text: GuideText = {
  intro: (
    <>
      flextunnel's Android app reaches your servers' private ports and networks
      from the phone, without a VPN. Other apps use it through a{" "}
      <strong>SOCKS5 proxy</strong> on a fixed loopback port (
      <code>127.0.0.1:1080</code> by default) and through{" "}
      <strong>port forwards</strong>: local ports that each lead to one host and
      port. Both run in one session, with an ongoing notification, and keep
      serving while the app is in the background.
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
              Every Android release is a GitHub prerelease. The app still needs
              more testing: so far it has run on the emulator.
            </p>
          </Callout>
          <ul>
            <li>
              A running flextunnel server, its <strong>endpoint ID</strong>{" "}
              (node id) and its <strong>key fingerprint</strong> (
              <code>SHA384:…</code>), both of which it shows at startup: a{" "}
              <a href="/flextunnel/server">server on Linux</a>, or the{" "}
              <a href="/flextunnel/desktop#server">desktop app's</a> server
              role.
            </li>
            <li>
              The public key ID of this app's auth key in that server's
              authorized clients (see <a href="#setup">Set it up</a>).
            </li>
            <li>A phone on Android 14 or later, arm64-v8a or x86_64.</li>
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
            Releases on the <a href={`${REPO}/releases`}>releases page</a> carry{" "}
            <code>flextunnel-android-&lt;version&gt;-unsigned.apk</code>. It is{" "}
            <strong>unsigned</strong>, and Android does not install an unsigned
            APK, so sign it with a key of your own first, for example with the
            Android SDK's <code>apksigner</code>:
          </p>
          <CodeBlock title="Terminal" code={SIGN} />
          <p>
            Keep the keystore and its password: Android only accepts an update
            signed with the same key. To build a signed APK from source instead,
            see the <a href={REPO}>repository's README</a>.
          </p>
          <p>
            The app asks to post notifications and, on Android 17 and later, for
            local network access. Both permissions are optional. Local network
            access enables discovery and direct connections to servers on the
            LAN, and lets the proxy connect directly to hosts on the phone's own
            network. The app can still reach servers through relays without it.
          </p>
        </>
      ),
    },
    {
      id: "setup",
      title: "Set it up",
      body: (
        <>
          <Steps>
            <li>
              <p>
                <strong>Auth key.</strong> Open <Ui>Settings</Ui> (the gear),
                and next to <Ui>Auth key</Ui> tap <Ui>Manage</Ui>. Tap{" "}
                <Ui>+</Ui>, then <Ui>Generate new key…</Ui>, or{" "}
                <Ui>Enter existing key…</Ui> to paste an{" "}
                <code>mldsa87-sec:…</code> key; one with a wrong character fails
                its checksum and is refused. Go back and choose the key under{" "}
                <Ui>Auth key</Ui>, then save.
              </p>
              <p>
                The <Ui>Auth keys</Ui> list shows each key's public key ID (
                <code>mldsa87-id:…</code>). Copy it with{" "}
                <Ui>Copy public key ID</Ui> in the key's menu, and add it to
                each server's authorized clients.
              </p>
            </li>
            <li>
              <strong>Destinations.</strong> Tap <Ui>+</Ui> next to{" "}
              <Ui>Destinations</Ui>. Enter a <Ui>Name</Ui> (one DNS label, for
              example <code>nas</code>) and the <Ui>Server node id</Ui> the
              server prints (<code>SERVER_ENDPOINT_ID</code>), and the{" "}
              <Ui>Server key fingerprint</Ui> (<code>SHA384:…</code>) it shows
              at startup: the app connects only to a server that proves the key
              behind it.{" "}
              <code>nas.localhost.flextunnel.internal:&lt;port&gt;</code> then
              reaches that port on the server itself. Under{" "}
              <Ui>Routes (optional)</Ui>, domains (<code>name</code>,{" "}
              <code>*.suffix</code> or <code>*</code>, such as{" "}
              <code>*.corp.example</code>) and IP ranges (such as{" "}
              <code>10.0.0.0/8</code>) send more hosts through this server; the
              server must route them too. <Ui>Fetch from server</Ui>, once the
              node id and the fingerprint are in, fills the routes with the
              server's own lists. If the server refuses this device's key, it
              says so: add the key's public key ID to the server's{" "}
              <code>authorized_clients</code> first. Any other refusal is shown
              as the server reports it. Save.
            </li>
            <li>
              <strong>Port forwards</strong> (optional). Tap <Ui>+</Ui> next to{" "}
              <Ui>Port forwards</Ui>. For example local port <code>2222</code> →
              remote host <code>nas.localhost.flextunnel.internal</code>, remote
              port <code>22</code>; then any SSH app connects to{" "}
              <code>127.0.0.1</code> port <code>2222</code>. Its host must be a
              server's loopback name or on a destination's routes. Each local
              port belongs to one forward, even one switched off; if it is
              taken, the form offers the next free one.
            </li>
            <li>
              <strong>Start.</strong> Tap <Ui>Start</Ui>. A destination connects
              when something is first sent to it. Once it has, its row says{" "}
              <code>{LOOPBACK}: server: not allowed</code> if its server turned
              its loopback off. <Ui>Stop</Ui> ends the session.
            </li>
          </Steps>
          <AndroidMocks
            captions={[
              "The home screen with a destination and a port forward, before Start.",
              "Adding a destination: its server node id and key fingerprint, and its routes.",
              "Settings: the auth key, the SOCKS5 port, relays and other VPNs.",
            ]}
          />
        </>
      ),
    },
    {
      id: "socks5-proxy",
      title: "Use the SOCKS5 proxy",
      body: (
        <>
          <p>
            While the session is on, the SOCKS5 proxy listens at{" "}
            <code>127.0.0.1:&lt;port&gt;</code> (<code>1080</code> unless
            changed in <Ui>Settings</Ui>), with no password. It is on unless you
            turned <Ui>SOCKS5 proxy</Ui> off there, which leaves a session with
            its port forwards only: turn it back on before setting up a browser.
          </p>
          <p>
            <strong>The one rule: resolve names through the proxy.</strong> Set
            the client to SOCKS5 and have it send hostnames to the proxy —
            "remote DNS", "proxy DNS" or <code>socks5h</code>. Names like{" "}
            <code>{LOOPBACK}</code> only exist on the far side; looked up on the
            phone they fail with "address not found". Sending everything through
            the proxy is fine: a host no destination routes connects directly.
          </p>

          <h3 id="firefox-foxyproxy">Firefox and FoxyProxy</h3>
          <p>
            Firefox for Android has no proxy setting of its own, but it runs the
            FoxyProxy Standard add-on.
          </p>
          <Steps>
            <li>
              In Firefox, open{" "}
              <a href="https://addons.mozilla.org/android/addon/foxyproxy-standard/">
                FoxyProxy Standard
              </a>{" "}
              on addons.mozilla.org, then{" "}
              <UiPath parts={["Add to Firefox", "Add"]} />.
            </li>
            <li>
              <p>
                <UiPath
                  parts={[
                    "Menu (⋮)",
                    "Extensions",
                    "FoxyProxy",
                    "⚙ (Settings)",
                    "Proxies",
                    "Add",
                  ]}
                />
                :
              </p>
              <ul>
                <li>
                  <Ui>Title</Ui>: <code>flextunnel</code> (anything)
                </li>
                <li>
                  <Ui>Type</Ui>: <code>SOCKS5</code>
                </li>
                <li>
                  <Ui>Hostname</Ui>: <code>127.0.0.1</code>
                </li>
                <li>
                  <Ui>Port</Ui>: the app's SOCKS5 port, <code>1080</code> by
                  default
                </li>
                <li>
                  <Ui>Proxy DNS</Ui>: on (the default) — the remote DNS above
                </li>
                <li>
                  <Ui>Username</Ui> / <Ui>Password</Ui>: empty
                </li>
              </ul>
              <p>
                Then <Ui>Save</Ui>. The form is wider than the screen: scroll it
                sideways to reach Hostname and Port.
              </p>
            </li>
            <li>
              <UiPath parts={["Menu (⋮)", "Extensions", "FoxyProxy"]} /> (the
              row, not the ⚙) opens the popup. Pick <Ui>flextunnel</Ui> to send
              all traffic through the proxy, or <Ui>Disable</Ui> to turn it off.
            </li>
            <li>
              Open <code>http://{LOOPBACK}:&lt;port&gt;/</code> for a service on
              a server's own loopback, or a routed host by its usual name.
            </li>
          </Steps>
          <p>
            If a routed name shows "Address Not Found" right after Firefox
            starts, reload. If routed names keep failing while public sites
            work, turn off Firefox's DNS over HTTPS.
          </p>

          <h3 id="chrome">Chrome</h3>
          <p>
            Chrome for Android has no proxy setting and no extensions, and
            Android's own Wi-Fi proxy setting takes an HTTP proxy or a PAC URL,
            not SOCKS5. Use Firefox for internal sites, or a port forward for a
            single host.
          </p>

          <h3 id="other-apps">Other apps</h3>
          <ul>
            <li>
              <strong>Apps with a SOCKS5 setting</strong> (SSH clients, some
              download managers, Termux tools): <code>127.0.0.1</code>, the
              port, no authentication, remote DNS on if offered. In Termux:{" "}
              <code>
                curl -x socks5h://127.0.0.1:1080
                http://nas.localhost.flextunnel.internal:8080/
              </code>
              .
            </li>
            <li>
              <strong>Apps without a proxy setting</strong> use a port forward,
              as in <a href="#setup">Set it up</a>.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "settings",
      title: "Settings",
      body: (
        <>
          <ul>
            <li>
              <Ui>SOCKS5 proxy</Ui>: on or off, and the{" "}
              <Ui>Port on 127.0.0.1</Ui>.
            </li>
            <li>
              <Ui>Relays</Ui>: custom relay URLs, one per line (empty for the
              defaults), and a relay auth token. The app takes{" "}
              <code>https://</code> and <code>http://</code> relay URLs, and no{" "}
              <code>wss://</code> or <code>ws://</code> one. A token is sent
              only over TLS, so with one set every relay URL must be{" "}
              <code>https://</code>. Turn <Ui>QUIC address discovery</Ui> off
              for relays behind a Cloudflare Tunnel or another HTTP-only front.
            </li>
            <li>
              <Ui>Other VPNs</Ui>: connections are kept off direct paths through
              another VPN this phone is on (Tailscale, WireGuard and the like),
              so that the tunnel does not run inside it; they take another
              direct path, or the relay. Turn off{" "}
              <Ui>Keep connections off other VPNs</Ui> when a server is
              reachable only through the VPN, and set it the same on the server.
              The switch never keeps off a VPN that carries all of this phone's
              traffic. List under <Ui>Excluded networks</Ui> the network of a
              VPN that is not recognized, such as ZeroTier; a listed network is
              kept off even when a VPN carries all of the phone's traffic. Both
              apply to every destination. See{" "}
              <a href="/flextunnel/config#other-vpns">Other VPNs</a>, and{" "}
              <a href="/flextunnel/with-a-vpn">
                Use flextunnel next to a split-tunnel VPN
              </a>{" "}
              for the app beside the VPN that holds the phone's one VPN slot.
            </li>
            <li>
              <Ui>Background</Ui>: if your phone stops the app in the
              background, turn battery optimization off for Flextunnel with{" "}
              <Ui>Battery optimization settings</Ui>.
            </li>
          </ul>
          <p>Saving settings, or a destination, restarts a running session.</p>
        </>
      ),
    },
    {
      id: "good-to-know",
      title: "Good to know",
      body: (
        <ul>
          <li>
            Any app on the phone can use the proxy and the forwards while the
            session is on, since they have no password. Stop the session when
            you don't need it.
          </li>
          <li>
            If another app holds the SOCKS5 port, the session won't start while
            the proxy is on: pick another port in <Ui>Settings</Ui> and update
            the browser, or turn the proxy off there if you only use forwards.
          </li>
          <li>
            A destination showing <code>Refused</code> means its server doesn't
            authorize the auth key, or doesn't prove the key its{" "}
            <Ui>Server key fingerprint</Ui> names: add the key's public key ID
            there, and check the fingerprint against the one the server shows.
          </li>
          <li>
            A destination that never connects, though its server runs and its
            node id is current, may speak another protocol. Compare the version
            line at the bottom of the home screen, such as{" "}
            <code>core X.Y.Z · protocol N</code>, with the server's{" "}
            <code>flextunnel --version</code>, and upgrade the end whose
            protocol is older.
          </li>
        </ul>
      ),
    },
  ],
};

export default text;
