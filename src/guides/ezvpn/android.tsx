import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Ui, UiPath } from "../visuals";
import { SetupMocks, SplitDnsMock } from "./android-mockups";

const REPO = "https://github.com/flexaccessdev/ezvpn-android";
const RELEASES = `${REPO}/releases`;

const text: GuideText = {
  intro: (
    <>
      A native Android app that connects to an ezvpn server: saved profiles, a
      dual-stack split tunnel, an experimental full tunnel, optional split DNS,
      and always-on VPN support. It needs Android 14 or later on a 64-bit device
      (arm64-v8a or x86_64).
    </>
  ),
  sections: [
    {
      id: "before-you-start",
      title: "Before you start",
      body: (
        <>
          <Callout kind="warn" title="Alpha">
            <p>
              Every Android release is a GitHub prerelease. The app still needs
              more testing: so far it has run on the emulator, and LAN paths
              have not been checked on a real phone.
            </p>
          </Callout>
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
              Access to the server's <code>authorized_clients</code> file. The
              app makes its own key and shows its public key ID, a{" "}
              <code>mldsa87-id:…</code> line. That line goes in the file, with
              an optional name after it, and the server reads the file when it
              starts:
            </li>
          </ul>
          <CodeBlock
            title="authorized_clients"
            code={`mldsa87-id:AAAA...  my phone`}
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
            Each release on the <a href={RELEASES}>releases page</a> has{" "}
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
              <code>mldsa87-sec:…</code> secret from another device; a secret
              with a wrong character fails its checksum and is refused.
            </li>
            <li>
              The list shows each key's public key ID, the{" "}
              <code>mldsa87-id:…</code> line that goes on the server and that
              the server's log names the key by. From the key's menu,{" "}
              <Ui>Copy public key ID</Ui> (or <Ui>Share public key ID…</Ui> to
              send it to another app), add the line to the server's{" "}
              <code>authorized_clients</code>, and restart the server.
            </li>
            <li>
              Back on the list, tap <Ui>+</Ui> (<Ui>Add profile</Ui>). Fill in{" "}
              <Ui>Name</Ui>, <Ui>Server node id</Ui>,{" "}
              <Ui>Server key fingerprint</Ui> and <Ui>Auth key</Ui> (the editor
              shows the picked key's public key ID, with copy and share
              buttons), and optionally <Ui>IPv4 routes</Ui> and{" "}
              <Ui>IPv6 routes</Ui> (comma-separated CIDRs, for example{" "}
              <code>10.0.0.0/8</code>; the server's gateway is always routed).
              Use <code>0.0.0.0/0</code> to route all IPv4 traffic through the
              tunnel, <code>::/0</code> all IPv6, or both for a dual-stack full
              tunnel: your own LAN stays off it (whichever subnet the phone is
              on, followed as it changes), and you should add tunnel DNS servers
              too so name lookups go through the tunnel. See{" "}
              <a href="/ezvpn/cli#full-tunnel">Full tunnel (experimental)</a>.
              Tap <Ui>Save</Ui>.
            </li>
            <li>
              Turn on the profile's switch, or open it and tap <Ui>Connect</Ui>.
              The first time, Android asks you to allow ezvpn to set up a VPN
              connection; allow it.
            </li>
          </Steps>
          <SetupMocks
            captions={[
              "Profiles, one connected.",
              "A new profile: name, server node id, server key fingerprint and auth key.",
              "A connected profile with its addresses and routes.",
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
              relays behind a Cloudflare Tunnel or another HTTP-only front. A{" "}
              <Ui>Relay token</Ui> never crosses a network unencrypted: with one
              set, every relay URL must be <code>https://</code> or{" "}
              <code>wss://</code>, or <code>http://</code> or <code>ws://</code>{" "}
              on this device (a loopback address or <code>localhost</code>), or
              the profile won't save. For a relay on the server's own machine,
              give its <code>https://</code> address (see{" "}
              <a href="/ezvpn/server#relay-on-this-machine">
                A relay on the server's machine
              </a>
              ).
            </li>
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
              <strong>
                "Auth keys not read", or a note above the key list.
              </strong>{" "}
              The key list could not be read, or a stored key could not be
              checked; the message says which. Until it is read, keys can't be
              added, renamed or deleted: close and reopen the app. Saved
              profiles keep their own copy of their key. For a list that can't
              be decoded the screen offers <Ui>Reset key list…</Ui>, which
              removes it so that you can add your keys again.
            </li>
            <li>
              <strong>Network changes and local networks.</strong> The tunnel
              stays on through a network change, and stands by on a network its
              routes overlap; see{" "}
              <a href="#network-changes">Network changes and local networks</a>.
            </li>
            <li>
              <strong>Always-on VPN.</strong> Turn it on in{" "}
              <UiPath
                parts={["Settings", "Network & internet", "VPN", "ezvpn"]}
              />
              ; the path varies by phone maker. When the system starts the VPN,
              it connects the last-used profile. Android runs one VPN at a time
              in each user or work profile; to reach further sites meanwhile,{" "}
              <a href="/flextunnel/with-a-vpn">flextunnel runs next to it</a>.
            </li>
          </ul>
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
            that. With split DNS (match domains), a new network whose own DNS
            servers differ also shows <Ui>Reconnecting…</Ui> for a moment, while
            the app picks up those servers for the names outside the match
            domains.
          </p>
          <p>
            <strong>
              Routes that overlap the local network put the tunnel on standby.
            </strong>{" "}
            A route such as <code>192.168.0.0/16</code> while on a{" "}
            <code>192.168.1.0/24</code> Wi-Fi would cut off the LAN. So on such
            a network, whether you turn the tunnel on there or arrive while
            connected, the profile shows <Ui>Standby</Ui> with a yellow dot and
            switch, and the overlapping route and network as the reason. The
            tunnel stays on but routes nothing, so the local network works
            normally. When you leave that network, it routes again on its own,
            without reconnecting. A full tunnel (<code>0.0.0.0/0</code>,{" "}
            <code>::/0</code>) is exempt, unless another, more specific route
            overlaps: then standby withdraws the full tunnel too. To use the
            tunnel on that network too, narrow the route, or use a server
            network that does not clash with the networks you connect from.
          </p>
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
          <SplitDnsMock caption="Further down the profile: an IPv4 route, and split DNS for home.example through 192.168.50.1." />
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
