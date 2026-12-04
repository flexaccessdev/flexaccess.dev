import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Steps, Still, StillRow, Ui, UiPath } from "../visuals";

const RELEASES =
  "https://github.com/flexaccessdev/ezvpn-android/releases/latest";
const REPO = "https://github.com/flexaccessdev/ezvpn-android";

const text: GuideText = {
  intro: (
    <>
      A native Android app that connects to an ezvpn server: saved profiles, a
      dual-stack split tunnel, optional split DNS, and always-on VPN support. It
      needs Android 14 or later on a 64-bit device (arm64-v8a or x86_64).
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
              A running ezvpn server (see{" "}
              <a href="/ezvpn/server">Set up a server</a>) and its endpoint ID,
              which the server prints when it starts. The app calls it the{" "}
              <Ui>Server node id</Ui>.
            </li>
            <li>
              The fingerprint of the server's authentication key (
              <code>SHA384:…</code>), which the server logs when it starts. The
              app calls it the <Ui>Server key fingerprint</Ui> and connects only
              to a server that proves the key behind it.
            </li>
            <li>
              Access to the server's <code>authorized_keys</code> file. The app
              makes its own key; its public line goes in that file, and the
              server reads the file when it starts:
            </li>
          </ul>
          <CodeBlock
            title="authorized_keys"
            code={`mldsa87-pub:AAAA...  my phone`}
            noCopy
          />
        </>
      ),
    },
    {
      id: "install",
      title: "Install",
      body: (
        <>
          <p>
            The <a href={RELEASES}>latest release</a> has{" "}
            <code>ezvpn-android-&lt;version&gt;-unsigned.apk</code>. Android
            does not install an unsigned APK, so sign it with your own key using
            the Android SDK's <code>apksigner</code>, then install it. To build
            a signed APK from <a href={REPO}>the source</a> instead, see the
            repo's README.
          </p>
          <CodeBlock
            code={`apksigner sign --ks my-release.jks --out ezvpn.apk ezvpn-android-VERSION-unsigned.apk
adb install ezvpn.apk`}
          />
          <p>
            Keep the key: Android only accepts an update signed with the same
            key as the installed app.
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
              Tap the key icon (<Ui>Auth keys</Ui>), then <Ui>+</Ui> ›{" "}
              <Ui>Generate new key…</Ui>, and name it. Or{" "}
              <Ui>Enter existing key…</Ui> to paste an{" "}
              <code>mldsa87-sec:…</code> secret from another device.
            </li>
            <li>
              The list shows each key by its fingerprint, the name the server's
              log uses for it. From the key's menu, <Ui>Copy public key</Ui> (or{" "}
              <Ui>Share public key…</Ui> to send it to another app), add the{" "}
              <code>mldsa87-pub:…</code> line to the server's{" "}
              <code>authorized_keys</code>, and restart the server.
            </li>
            <li>
              Back on the list, tap <Ui>+</Ui> (<Ui>Add profile</Ui>). Fill in{" "}
              <Ui>Name</Ui>, <Ui>Server node id</Ui>,{" "}
              <Ui>Server key fingerprint</Ui> and <Ui>Auth key</Ui> (the editor
              shows the picked key's fingerprint, with copy and share buttons
              for its public key), and optionally <Ui>IPv4 routes</Ui> and{" "}
              <Ui>IPv6 routes</Ui> (comma-separated CIDRs, for example{" "}
              <code>10.0.0.0/8</code>; the server's gateway is always routed).
              Tap <Ui>Save</Ui>.
            </li>
            <li>
              Turn on the profile's switch, or open it and tap <Ui>Connect</Ui>.
              The first time, Android asks you to allow ezvpn to set up a VPN
              connection; allow it.
            </li>
          </Steps>
          <StillRow
            items={[
              {
                name: "ezvpn-android-list",
                caption:
                  "Profiles, one connected. Taken with the app 0.0.3 on core 0.0.77, as its footer shows.",
              },
              {
                name: "ezvpn-android-profile-editor",
                caption:
                  "A new profile: name, server node id, server key fingerprint and auth key.",
              },
              {
                name: "ezvpn-android-detail",
                caption: "A connected profile with its addresses and routes.",
              },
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
              <strong>Custom relays.</strong> Leave <Ui>Relay URLs</Ui> blank
              for the default relays. Otherwise list every relay the server is
              configured with, and turn <Ui>QUIC address discovery</Ui> off for
              relays behind a Cloudflare Tunnel or another HTTP-only front.
            </li>
            <li>
              <strong>"server key not proven: …".</strong> The server did not
              prove the key the profile's <Ui>Server key fingerprint</Ui> names.
              Edit the profile and check it against the fingerprint the server
              logs at startup.
            </li>
            <li>
              <strong>"No server key fingerprint".</strong> The profile was
              saved without one, so it can't connect. Edit it and enter the
              fingerprint.
            </li>
            <li>
              <strong>Network changes.</strong> A change of the phone's network
              disconnects the tunnel; connect again on the new network.
            </li>
            <li>
              <strong>Local networks.</strong> A route that overlaps the Wi-Fi
              or Ethernet subnet the phone is on is refused.
            </li>
            <li>
              <strong>Always-on VPN.</strong> Turn it on in{" "}
              <UiPath parts={["Settings", "Network", "VPN", "ezvpn"]} />. When
              the system starts the VPN, it connects the last-used profile.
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
            Under <Ui>Split DNS (conditional forwarding)</Ui>, set{" "}
            <Ui>DNS servers</Ui> (IP addresses inside a tunnel route) and{" "}
            <Ui>Match domains</Ui> (for example <code>corp.example</code>).
            Names under the match domains resolve through those servers over the
            tunnel; everything else keeps the network's normal DNS. With servers
            but no match domains, the servers answer every name.
          </p>
          <Still
            name="ezvpn-android-profile-editor-routes"
            caption="Further down the profile: an IPv4 route, and split DNS for home.example through 192.168.50.1."
          />
          <p>
            The app does this through a DNS forwarder inside the tunnel, listed
            as <Ui>DNS forwarder (in-tunnel)</Ui> on the detail screen.
          </p>
        </>
      ),
    },
    {
      id: "logs",
      title: "Logs",
      body: (
        <>
          <p>
            The app and the ezvpn core log under the <code>ezvpn</code> tag:
          </p>
          <CodeBlock code={`adb logcat -s ezvpn`} />
        </>
      ),
    },
  ],
};

export default text;
