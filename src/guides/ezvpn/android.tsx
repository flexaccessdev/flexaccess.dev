import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Steps, Still, StillRow, Ui, UiPath } from "../visuals";

const RELEASES = "https://github.com/flexaccessdev/ezvpn-android/releases/latest";
const REPO = "https://github.com/flexaccessdev/ezvpn-android";

const text: GuideText = {
  intro: (
    <>
      A native Android app that connects to an ezvpn server: saved profiles, a dual-stack split tunnel, optional
      split DNS, and always-on VPN support. It needs Android 14 or later on a 64-bit device (arm64-v8a or x86_64).
    </>
  ),
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      body: (
        <>
          <ul>
            <li>
              A running ezvpn server (see <a href="/ezvpn/server">Set up a server</a>) and its endpoint ID, which the
              server prints when it starts. The app calls it the <Ui>Server node id</Ui>.
            </li>
            <li>
              Access to the server's <code>authorized_keys</code> file. The app makes its own key; its public line goes
              in that file, and the server reads the file when it starts:
            </li>
          </ul>
          <CodeBlock title="authorized_keys" code={`ed25519-pub:AAAA...  my phone`} noCopy />
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            The <a href={RELEASES}>latest release</a> has <code>ezvpn-android-&lt;version&gt;-unsigned.apk</code>. It
            is unsigned, and Android does not install an unsigned APK. Either:
          </p>
          <ul>
            <li>
              sign it with your own key using the Android SDK's <code>apksigner</code>, then install the signed APK; or
            </li>
            <li>
              build a signed APK from <a href={REPO}>the source</a> with <code>scripts/build-release-apk.sh</code>,
              which creates a release key on first use (see the repo's README).
            </li>
          </ul>
          <CodeBlock
            code={`apksigner sign --ks my-release.jks --out ezvpn.apk ezvpn-android-VERSION-unsigned.apk
adb install ezvpn.apk`}
          />
          <p>
            Keep the key: Android only accepts an update signed with the same key as the installed app.
          </p>
        </>
      ),
    },
    {
      id: "set-up",
      title: "Set up and connect",
      body: (
        <>
        <Steps>
          <li>
            Tap the key icon (<Ui>Auth keys</Ui>), then <Ui>+</Ui> › <Ui>Generate new key…</Ui>, and name it. Or{" "}
            <Ui>Enter existing key…</Ui> to paste an <code>ed25519-sec:…</code> secret from another device.
          </li>
          <li>
            From the key's menu, <Ui>Copy public key</Ui>, add the <code>ed25519-pub:…</code> line to the server's{" "}
            <code>authorized_keys</code>, and restart the server.
          </li>
          <li>
            Back on the list, tap <Ui>+</Ui> (<Ui>Add profile</Ui>). Fill in <Ui>Name</Ui>, <Ui>Server node id</Ui>{" "}
            and <Ui>Auth key</Ui>, and optionally <Ui>IPv4 routes</Ui> and <Ui>IPv6 routes</Ui> (comma-separated
            CIDRs, for example <code>10.0.0.0/8</code>; the server's gateway is always routed). Tap <Ui>Save</Ui>.
          </li>
          <li>
            Turn on the profile's switch, or open it and tap <Ui>Connect</Ui>. The first time, Android asks you to
            allow ezvpn to set up a VPN connection; allow it.
          </li>
        </Steps>
        <StillRow
          items={[
            {
              name: "ezvpn-android-list",
              caption: "Profiles, one connected. Taken with the app 0.0.3 on core 0.0.77, as its footer shows.",
            },
            { name: "ezvpn-android-profile-editor", caption: "A new profile: name, server node id and auth key." },
            { name: "ezvpn-android-detail", caption: "A connected profile with its addresses and routes." },
          ]}
        />
        </>
      ),
    },
    {
      id: "notes",
      title: "Notes",
      body: (
        <>
          <ul>
            <li>
              <strong>Keys</strong> are shared by all profiles. Deleting one does not affect profiles already saved
              with it; the server keeps trusting it until its line is removed from <code>authorized_keys</code>.
            </li>
            <li>
              <strong>Custom relays.</strong> Leave <Ui>Relay URLs</Ui> blank for iroh's default relays. Otherwise list
              every relay the server is configured with. <Ui>Relay token</Ui> is optional. Turn{" "}
              <Ui>QUIC address discovery</Ui> off for relays behind a Cloudflare Tunnel or another HTTP-only front; it
              applies to all the relays or none.
            </li>
            <li>
              <strong>The detail screen</strong> shows <Ui>Active routes</Ui> while connected (assigned addresses,
              MTU, tunnel and bypass routes, DNS) and <Ui>Connection path…</Ui>, a snapshot of the direct or relay
              paths to the server.
            </li>
            <li>
              <strong>Reconnects.</strong> A lost session, such as a server restart, is reconnected in place and shows{" "}
              <Ui>Reconnecting…</Ui>. A change of the phone's network disconnects the tunnel; connect again on the new
              network.
            </li>
            <li>
              <strong>Local networks.</strong> A profile whose route overlaps the Wi-Fi or Ethernet subnet the phone is
              on is refused, since it would cut the tunnel off from its own network.
            </li>
            <li>
              <strong>Always-on VPN.</strong> Turn it on in <UiPath parts={["Settings", "Network", "VPN", "ezvpn"]} />.
              When the system starts the VPN, it connects the last-used profile.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "split-dns",
      title: "Split DNS",
      body: (
        <>
          <p>
            Under <Ui>Split DNS (conditional forwarding)</Ui>, set <Ui>DNS servers</Ui> (IP addresses inside a tunnel
            route) and <Ui>Match domains</Ui> (for example <code>corp.example</code>). Names under the match domains
            resolve through those servers over the tunnel; everything else keeps the network's normal DNS. With
            servers but no match domains, the servers answer every name.
          </p>
          <Still
            name="ezvpn-android-profile-editor-routes"
            caption="Further down the profile: an IPv4 route, and split DNS for home.example through 192.168.50.1."
          />
          <p>
            Android has no per-domain DNS for VPNs, so the app points the VPN's DNS at a forwarder inside the tunnel (
            <code>198.18.0.53</code> / <code>fd7e:7a00:d45::53</code>, listed as <Ui>DNS forwarder (in-tunnel)</Ui>{" "}
            on the detail screen), and the ezvpn core sends each query to the right resolver.
          </p>
          <p>
            If the server comes back with different network settings, the app connects afresh on a new interface. For
            those few seconds the routes stay up but DNS, match domains included, goes to the network's own
            resolvers, as with the VPN off.
          </p>
        </>
      ),
    },
    {
      id: "logs",
      title: "Logs",
      body: (
        <>
          <p>The app and the ezvpn core log under the <code>ezvpn</code> tag:</p>
          <CodeBlock code={`adb logcat -s ezvpn`} />
        </>
      ),
    },
  ],
};

export default text;
