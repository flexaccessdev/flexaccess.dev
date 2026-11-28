import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, StillRow, Ui, UiPath } from "../visuals";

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
      flextunnel's Android app reaches your servers' private ports and networks from the phone, without a VPN.
      Other apps use it through a <strong>SOCKS5 proxy</strong> on a fixed loopback port (
      <code>127.0.0.1:1080</code> by default) and through <strong>port forwards</strong>: local ports that each lead
      to one host and port. Both run in one session, a foreground service with an ongoing notification, so they keep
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
              The app still needs more testing: so far it has run on the emulator, and mDNS discovery and LAN paths
              have not been checked on a real phone. An update can change the stored settings, keys and formats
              without migrating them, so after one you may have to set the app up again.
            </p>
          </Callout>
          <ul>
            <li>
              A running flextunnel server and its <strong>endpoint ID</strong> (node id): a{" "}
              <a href="/flextunnel/cli">CLI server</a>, or the <a href="/flextunnel/desktop#server">desktop app's</a>{" "}
              server role.
            </li>
            <li>
              The public half of this app's auth key on that server's authorized keys (see{" "}
              <a href="#setup">Set it up</a>).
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
            <code>flextunnel-android-&lt;version&gt;-unsigned.apk</code>. It is <strong>unsigned</strong>, and
            Android does not install an unsigned APK, so sign it with a key of your own first, for example with the
            Android SDK's <code>apksigner</code>:
          </p>
          <CodeBlock title="Terminal" code={SIGN} />
          <p>
            Keep the keystore and its password: Android only accepts an update signed with the same key. A
            release-signed app can't be installed over a debug build of the app, or the other way round; uninstall
            the other one first.
          </p>
          <p>
            Or build a signed APK from source with <code>scripts/build-release-apk.sh</code>; see the{" "}
            <a href={REPO}>repository's README</a>.
          </p>
          <p>
            Before a session starts, the app asks to post notifications (for the session's ongoing notification)
            and, on Android 17, for local network access. Both are optional and the session runs either way; without
            local network access there is no mDNS discovery, no direct path to a server on the same LAN and no SOCKS5
            connection to LAN hosts, and everything goes through relays.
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
              <strong>Auth key.</strong> Open <Ui>Settings</Ui> (the gear), and next to <Ui>Auth key</Ui> tap{" "}
              <Ui>Manage</Ui>. Tap <Ui>+</Ui>, then <Ui>Generate new key…</Ui>, or <Ui>Enter existing key…</Ui> to
              paste an <code>ed25519-sec:…</code> key from another device or from{" "}
              <code>flexaccess-keys generate-auth-key</code>. Go back and choose the key under <Ui>Auth key</Ui>,
              then save.
            </p>
            <p>
              Copy its public key (<code>ed25519-pub:…</code>) with <Ui>Copy public key</Ui> in the key's menu, and
              put it in each server's authorized keys. Every destination's server must list it.
            </p>
          </li>
          <li>
            <strong>Destinations.</strong> Tap <Ui>+</Ui> next to <Ui>Destinations</Ui>. Enter a <Ui>Name</Ui> (one
            DNS label, for example <code>nas</code>) and the <Ui>Server node id</Ui> the server prints (
            <code>SERVER_ENDPOINT_ID</code>). <code>nas.localhost.flextunnel.internal:&lt;port&gt;</code> then reaches
            that port on the server itself. Under <Ui>Routes (optional)</Ui>, domains (<code>name</code>,{" "}
            <code>*.suffix</code> or <code>*</code>, such as <code>*.corp.example</code>) and IP ranges (such as{" "}
            <code>10.0.0.0/8</code>) send more hosts through this server; the server must route them too.{" "}
            <Ui>Fetch from server</Ui> fills the routes with the server's own lists, using the auth key and relays
            from Settings. Save.
          </li>
          <li>
            <strong>Port forwards</strong> (optional). Tap <Ui>+</Ui> next to <Ui>Port forwards</Ui>. For example
            local port <code>2222</code> → remote host <code>nas.localhost.flextunnel.internal</code>, remote port{" "}
            <code>22</code>; then any SSH app connects to <code>127.0.0.1</code> port <code>2222</code>. A forward
            never connects directly: its host must be a server's loopback name or on a destination's routes.
          </li>
          <li>
            <strong>Start.</strong> Tap <Ui>Start</Ui>. Nothing connects until something is sent to a destination;
            each destination shows <code>Idle — connects on first use</code>, <code>Connecting…</code>,{" "}
            <code>Connected</code>, <code>Retrying</code> or <code>Refused</code>. <Ui>Stop</Ui> ends the session.
          </li>
        </Steps>
        <StillRow
          items={[
            {
              name: "flextunnel-android-home",
              caption:
                "The home screen with a destination and a port forward, before Start. Taken with the app 0.0.3 on core 0.0.115, as its footer shows.",
            },
            { name: "flextunnel-android-destination", caption: "Adding a destination with its routes." },
            { name: "flextunnel-android-settings", caption: "Settings: the auth key, the SOCKS5 port and relays." },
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
            While the session is on, the SOCKS5 proxy listens at <code>127.0.0.1:&lt;port&gt;</code> (
            <code>1080</code> unless changed in <Ui>Settings</Ui>), with no password and on loopback only, so only
            apps on the phone can use it. The <Ui>?</Ui> on the home screen has a short version of this section.
          </p>
          <p>
            <strong>The one rule: resolve names through the proxy.</strong> Set the client to SOCKS5 and have it send
            hostnames to the proxy — "remote DNS", "proxy DNS" or <code>socks5h</code>. Names like{" "}
            <code>{LOOPBACK}</code> and your destinations' routed domains only exist on the far side; looked up on the
            phone they fail with "address not found". Sending everything through the proxy is fine: a host no
            destination routes connects directly from the phone.
          </p>

          <h3 id="firefox-foxyproxy">Firefox and FoxyProxy</h3>
          <p>Firefox for Android has no proxy setting of its own, but it runs the FoxyProxy Standard add-on.</p>
          <Steps>
            <li>
              In Firefox, open{" "}
              <a href="https://addons.mozilla.org/android/addon/foxyproxy-standard/">FoxyProxy Standard</a> on
              addons.mozilla.org, then <UiPath parts={["Add to Firefox", "Add"]} />.
            </li>
            <li>
              <p>
                <UiPath parts={["Menu (⋮)", "Extensions", "FoxyProxy", "⚙ (Settings)", "Proxies", "Add"]} />:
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
                  <Ui>Port</Ui>: the app's SOCKS5 port, <code>1080</code> by default
                </li>
                <li>
                  <Ui>Proxy DNS</Ui>: on (the default) — the remote DNS above
                </li>
                <li>
                  <Ui>Username</Ui> / <Ui>Password</Ui>: empty
                </li>
              </ul>
              <p>
                Then <Ui>Save</Ui>. The form is wider than the screen: scroll it sideways to reach Hostname and
                Port, and check them after saving.
              </p>
            </li>
            <li>
              <UiPath parts={["Menu (⋮)", "Extensions", "FoxyProxy"]} /> (the row, not the ⚙) opens the popup. Pick{" "}
              <Ui>flextunnel</Ui> to send all traffic through the proxy, or <Ui>Disable</Ui> to turn it off.
            </li>
            <li>
              Open <code>http://{LOOPBACK}:&lt;port&gt;/</code> for a service on a server's own loopback, or a routed
              host by its usual name.
            </li>
          </Steps>
          <ul>
            <li>
              Firefox needs no Android permission to reach the proxy. The local network permission it asks about on
              Android 17 is not needed for <code>127.0.0.1</code>.
            </li>
            <li>
              Right after Firefox starts, the first page can load before FoxyProxy has set the proxy, and a routed
              name shows "Address Not Found". Reload it.
            </li>
            <li>
              To send only some sites through the proxy, add patterns to the proxy entry (
              <Ui>Proxy by Patterns</Ui>), for example the wildcard <code>*.flextunnel.internal</code> and one per
              routed domain, and choose <Ui>Proxy by Patterns</Ui> in the popup. This was not tried on Android;
              sending everything works, since unrouted hosts go direct anyway.
            </li>
            <li>
              Firefox's DNS over HTTPS can resolve names itself even with Proxy DNS on. If routed names fail while
              public sites work, turn it off or add the internal suffixes as exceptions (Firefox Settings → DNS over
              HTTPS).
            </li>
          </ul>

          <h3 id="chrome">Chrome</h3>
          <p>
            Chrome for Android has no proxy setting and no extensions, and Android's own Wi-Fi proxy setting takes an
            HTTP proxy or a PAC URL, not SOCKS5. Use Firefox for internal sites, or a port forward for a single host.
          </p>

          <h3 id="other-apps">Other apps</h3>
          <ul>
            <li>
              <strong>Apps with a SOCKS5 setting</strong> (SSH clients, some download managers, Termux tools):{" "}
              <code>127.0.0.1</code>, the port, no authentication, remote DNS on if offered. In Termux:{" "}
              <code>curl -x socks5h://127.0.0.1:1080 http://nas.localhost.flextunnel.internal:8080/</code> (
              <code>socks5h</code>, not <code>socks5</code>).
            </li>
            <li>
              <strong>Apps without a proxy setting</strong> use a port forward, as in <a href="#setup">Set it up</a>.
              A forward leads to one host and port; the name in it is resolved on the far side.
            </li>
          </ul>
          <p>
            How the proxy routes, and recipes for desktop tools, are in{" "}
            <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
          </p>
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
              <Ui>SOCKS5 proxy</Ui>: on or off, and the <Ui>Port on 127.0.0.1</Ui>. The port is fixed so a browser set
              up once keeps working; it has to be free when the session starts. With the proxy off, only the
              forwards serve.
            </li>
            <li>
              <Ui>Relays</Ui>: custom relay URLs, one per line (empty for the defaults; two or more for failover), a
              relay auth token for custom relays, and <Ui>QUIC address discovery</Ui>: whether the custom relays
              serve it. Turn it off for relays behind a Cloudflare Tunnel or another HTTP-only front, which otherwise
              delay each start.
            </li>
            <li>
              <Ui>Background</Ui>: stock Android keeps the foreground service alive, but some phone makers stop
              background apps anyway. <Ui>Battery optimization settings</Ui> lets you turn battery optimization off
              for Flextunnel, which prevents that.
            </li>
          </ul>
          <p>
            Saving settings, or a destination, restarts a running session. Switching a forward on or off applies to
            the running session.
          </p>
        </>
      ),
    },
    {
      id: "good-to-know",
      title: "Good to know",
      body: (
        <ul>
          <li>
            The proxy and the forwards serve only while the session is on (the ongoing notification). Any app on the
            phone can use them while it is, since they have no password. Stop the session when you don't need it.
          </li>
          <li>
            If another app holds the SOCKS5 port, the session won't start: pick another port in <Ui>Settings</Ui> and
            update the browser.
          </li>
          <li>
            A destination showing <code>Refused</code> means its server doesn't authorize the auth key: add the key's
            public half there.
          </li>
          <li>
            Deleting the key chosen in Settings leaves a running session as it is; the next start needs another key.
            The server keeps trusting a deleted key's public half until it is taken off its authorized keys.
          </li>
        </ul>
      ),
    },
  ],
};

export default text;
