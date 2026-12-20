import { Database, Laptop, Server, Waypoints } from "lucide-react";
import { CodeBlock } from "../../components/code-block";
import { FlowDiagram } from "../../components/diagrams";
import type { GuideText } from "../types";
import { Table, Ui } from "../visuals";

const text: GuideText = {
  intro: (
    <>
      The flextunnel client can run a SOCKS5 listener (<code>socks_port</code>)
      and an HTTP proxy listener (<code>http_port</code>), both on{" "}
      <code>127.0.0.1</code> and routed the same way. Which one a tool uses
      depends on what it can speak. The examples assume SOCKS5 on port 1080 and
      the HTTP proxy on port 8081.
    </>
  ),
  sections: [
    {
      id: "resolve-on-the-server",
      title: "The one rule: let the server resolve names",
      body: (
        <>
          <p>
            A <strong>routed</strong> name is resolved and connected on the{" "}
            <strong>server's</strong> network, and usually does not resolve on
            the client at all. The name must be on the destination's{" "}
            <code>routed_domains</code> <strong>and</strong> the server's (see{" "}
            <a href="/flextunnel/config#routing">Routing</a>). The examples on
            this page assume:
          </p>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080
http_port     = 8081
auth_key_file = "~/.config/flextunnel/client.key"

[[destinations]]
name               = "office"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["*.corp.example"]`}
          />
          <p>
            So your tool must send the <strong>hostname</strong> to the proxy,
            not an IP it resolved itself. The HTTP proxy always gets the
            hostname. With SOCKS5, use remote DNS: in curl that is{" "}
            <code>socks5h://</code>, not <code>socks5://</code>.
          </p>
        </>
      ),
    },
    {
      id: "which-listener",
      title: "Which listener to use",
      body: (
        <>
          <Table
            head={["Your tool…", "Use"]}
            rows={[
              [
                <>
                  speaks SOCKS5 with remote DNS:{" "}
                  <a href="#browsers">browsers</a>, and curl and apt with{" "}
                  <code>socks5h://</code>
                </>,
                <>
                  <strong>SOCKS5</strong> <code>127.0.0.1:1080</code>
                </>,
              ],
              [
                <>
                  only speaks an HTTP proxy: <code>wget</code>, Docker pulls
                </>,
                <>
                  <strong>HTTP proxy</strong> <code>127.0.0.1:8081</code>
                </>,
              ],
              [
                <>
                  speaks SOCKS5 but looks names up on the{" "}
                  <strong>client</strong> first: the JVM's{" "}
                  <code>socksProxyHost</code>
                </>,
                <>
                  <strong>HTTP proxy</strong>, if the tool has an HTTP proxy
                  setting, so a name that also resolves on the client is still
                  sent as a name
                </>,
              ],
              [
                "needs raw TCP and has no proxy support: databases, RDP, native JDBC",
                <>
                  a built-in <a href="#port-forwards">port forward</a>
                </>,
              ],
            ]}
          />
          <p>
            In the CLI neither listener is on by default. Set them in the
            config, or pass both flags:
          </p>
          <CodeBlock code="flextunnel client start -c client.toml --socks-port 1080 --http-port 8081" />
        </>
      ),
    },
    {
      id: "curl",
      title: "curl",
      body: (
        <>
          <CodeBlock
            code={`# A routed target: DNS and the connection happen on the server (note socks5h)
curl -x socks5h://127.0.0.1:1080 https://wiki.corp.example/

# The server machine itself (port 8000 on its loopback), while the server keeps
# allow_implicit_loopback at its default, on
curl -sS -x socks5h://127.0.0.1:1080 http://office.localhost.flextunnel.internal:8000/

# This client's status
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.txt

# The same through the HTTP proxy
curl -sS -x http://127.0.0.1:8081 http://flextunnel.internal/status.json

# Or for a whole shell session
export ALL_PROXY=socks5h://127.0.0.1:1080`}
          />
          <p>
            <code>flextunnel.internal</code> is answered by the client itself;
            see <a href="/flextunnel/cli#status-pages">Status pages</a>.
          </p>
        </>
      ),
    },
    {
      id: "git",
      title: "git",
      body: (
        <>
          <p>
            HTTPS remotes honor <code>ALL_PROXY</code> or{" "}
            <code>http.proxy</code>:
          </p>
          <CodeBlock
            code={`ALL_PROXY=socks5h://127.0.0.1:1080 git clone https://git.corp.example/repo.git

# or permanently, for that host
git config --global http.https://git.corp.example/.proxy socks5h://127.0.0.1:1080`}
          />
          <p>
            ssh remotes ignore <code>ALL_PROXY</code>; route them through{" "}
            <code>client nc</code>, or permanently with the{" "}
            <a href="#ssh">ssh config</a> below:
          </p>
          <CodeBlock
            code={`GIT_SSH_COMMAND='ssh -o "ProxyCommand=flextunnel client nc %h %p"' \\
  git clone ssh://git.corp.example/repo.git`}
          />
        </>
      ),
    },
    {
      id: "kubectl",
      title: "kubectl",
      body: (
        <>
          <p>
            Set <code>proxy-url</code> on the cluster in your kubeconfig. The{" "}
            <code>server:</code> host must be routed on the destination and
            allowed by the server:
          </p>
          <CodeBlock
            title="kubeconfig (excerpt)"
            code={`clusters:
- cluster:
    server: https://k8s.corp.example:6443
    proxy-url: socks5://127.0.0.1:1080   # flextunnel receives and resolves the hostname
    certificate-authority-data: LS0tLS1C…  # shortened
  name: internal`}
          />
          <p>
            kubeconfig accepts <code>socks5://</code>, not{" "}
            <code>socks5h://</code>, and sends the hostname to the proxy either
            way. <code>proxy-url: http://127.0.0.1:8081</code> works too, and is
            the fallback if <code>exec</code>, <code>attach</code> or port
            forwarding fail over SOCKS5, as <code>exec</code> does with kubectl
            older than 1.24. For an API server on the flextunnel server itself,
            use <code>https://office.localhost.flextunnel.internal:6443</code>{" "}
            with a <code>tls-server-name</code> that matches the API server's
            certificate. With a flextunnel server running inside the cluster,
            the API server needs no address outside it; see{" "}
            <a href="/flextunnel/containers#kubectl">
              kubectl without exposing the API server
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "browsers",
      title: "Browsers",
      body: (
        <>
          <p>
            Point the browser's SOCKS proxy at <code>127.0.0.1:1080</code>{" "}
            <strong>with remote DNS</strong>:
          </p>
          <ul>
            <li>
              <strong>Firefox</strong>: in its network settings, set a manual
              SOCKS v5 proxy of <code>127.0.0.1:1080</code> and keep proxying
              DNS through SOCKS v5 on (
              <code>network.proxy.socks5_remote_dns = true</code>, the default).
            </li>
            <li>
              <strong>Chrome / Chromium</strong>: set a SOCKS5 proxy of{" "}
              <code>127.0.0.1:1080</code>; it always sends the hostname.
            </li>
          </ul>
          <p>
            If Firefox's DNS over HTTPS is on, exempt your internal suffixes
            from it, or routed names fail.
          </p>
          <h3 id="foxyproxy">FoxyProxy: only some sites</h3>
          <p>
            The FoxyProxy extension sends only the domains you list through
            flextunnel. Add a proxy entry with <Ui>Type</Ui> <code>SOCKS5</code>
            , <Ui>Hostname / Port</Ui> <code>127.0.0.1</code> /{" "}
            <code>1080</code>, and <Ui>Proxy DNS</Ui> <strong>on</strong>, then
            one Include pattern per routed name:
          </p>
          <Table
            head={["Include", "Type", "Pattern"]}
            rows={[
              ["Include", "Wildcard", <code>*.corp.example</code>],
              ["Include", "Wildcard", <code>*.flextunnel.internal</code>],
              ["Include", "Wildcard", <code>flextunnel.internal</code>],
            ]}
          />
          <p>
            Finally, click the FoxyProxy toolbar icon and choose{" "}
            <strong>Proxy by Patterns</strong>; until then the patterns are not
            used.
          </p>
          <h3 id="phones">Phones</h3>
          <p>
            On Android, the flextunnel app runs the SOCKS5 proxy for other apps;
            its guide covers{" "}
            <a href="/flextunnel/android#firefox-foxyproxy">
              Firefox with FoxyProxy
            </a>
            , <a href="/flextunnel/android#chrome">Chrome</a> and{" "}
            <a href="/flextunnel/android#other-apps">other apps</a>. On iOS, the
            flextunnel app browses through its own in-app browser (
            <a href="/flextunnel/ios#routing">routing</a>) and offers other apps
            localhost{" "}
            <a href="/flextunnel/ios#port-forwarding">port forwards</a> rather
            than a SOCKS5 proxy.
          </p>
        </>
      ),
    },
    {
      id: "http-only-tools",
      title: "Tools that need the HTTP proxy",
      body: (
        <>
          <p>
            For tools with no SOCKS5 support, or whose SOCKS5 support resolves
            DNS locally, use the HTTP proxy. Most honor the standard variables:
          </p>
          <CodeBlock
            code={`export https_proxy=http://127.0.0.1:8081
export http_proxy=http://127.0.0.1:8081
wget http://wiki.corp.example/file`}
          />
          <ul>
            <li>
              <strong>The JVM</strong> with <code>-DsocksProxyHost</code> looks
              each name up locally first and sends the proxy an IP whenever that
              succeeds. Its HTTP proxy properties always send the name:{" "}
              <code>
                -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=8081
                -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=8081
              </code>
              .
            </li>
            <li>
              <strong>Docker Engine</strong> can use{" "}
              <code>HTTPS_PROXY=http://127.0.0.1:8081</code> for image pulls
              when the daemon shares the flextunnel client's loopback interface.
              Set it in the daemon's environment and restart the daemon;{" "}
              <code>~/.docker/config.json</code> only affects containers and
              build steps. Docker Desktop has its own proxy settings.
            </li>
            <li>
              <strong>npm / yarn</strong>:{" "}
              <code>npm config set proxy http://127.0.0.1:8081</code>, and{" "}
              <code>https-proxy</code> likewise.
            </li>
          </ul>
          <h3 id="other-tools">More tools</h3>
          <p>
            A few more that work with the SOCKS5 listener (
            <code>127.0.0.1:1080</code> here):
          </p>
          <ul>
            <li>
              <strong>
                <code>nc</code>
              </strong>{" "}
              (OpenBSD netcat): <code>nc -X 5 -x 127.0.0.1:1080 host port</code>{" "}
              dials through SOCKS5. For SSH, the built-in{" "}
              <code>flextunnel client nc</code> needs neither netcat nor a SOCKS
              port; see <a href="#ssh">ssh through the tunnel</a>.
            </li>
            <li>
              <strong>
                <code>proxychains-ng</code>
              </strong>{" "}
              wraps programs that have no proxy option of their own by hooking
              libc. Point it at <code>127.0.0.1:1080</code>. It can miss
              statically linked or Go binaries, where a{" "}
              <a href="#port-forwards">port forward</a> is more reliable. Not
              tested here.
            </li>
            <li>
              <strong>Package managers and language toolchains</strong> (
              <code>pip</code>, <code>npm</code>, <code>cargo</code>) generally
              honor the <code>ALL_PROXY</code> and <code>https_proxy</code>{" "}
              environment variables; if SOCKS needs an extra plugin, the HTTP
              proxy is simpler. Not tested here: see each tool's proxy
              documentation.
            </li>
            <li>
              <strong>
                <code>apt</code>
              </strong>{" "}
              ignores <code>ALL_PROXY</code>. Give it the SOCKS5 listener in its
              own settings, which take <code>socks5h://</code>: one for{" "}
              <code>http://</code> sources and one for <code>https://</code>{" "}
              sources.
              <CodeBlock
                code={`sudo apt-get \\
  -o Acquire::http::Proxy=socks5h://127.0.0.1:1080 \\
  -o Acquire::https::Proxy=socks5h://127.0.0.1:1080 \\
  update`}
              />
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "ssh",
      title: "ssh through the tunnel",
      body: (
        <>
          <p>
            Use <code>flextunnel client nc</code> as ssh's{" "}
            <code>ProxyCommand</code>. It needs no SOCKS or HTTP port and no
            external netcat.
          </p>
          <CodeBlock
            code="ssh -o ProxyCommand='flextunnel client nc %h %p' user@office.localhost.flextunnel.internal"
            wrap
          />
          <p>
            A destination's loopback name reaches that server machine's own sshd
            with no routing config. Any other host must be routed by a
            destination and allowed by its server. To make it permanent, list
            one <code>Host</code> name per destination; here a second
            destination named <code>nas</code> is assumed:
          </p>
          <CodeBlock
            title="~/.ssh/config"
            code={`Host office nas
    HostName %h.localhost.flextunnel.internal
    User user
    ProxyCommand flextunnel client nc %h %p

Host workstation
    HostName workstation.corp.example
    User user
    ProxyCommand flextunnel client nc %h %p`}
          />
          <p>
            Now <code>ssh office</code> and <code>git@workstation:…</code>{" "}
            remotes go through the tunnel. To reach the desktop app's client,
            which has no <code>client nc</code>, use its SOCKS port with OpenBSD
            netcat: <code>ProxyCommand nc -X 5 -x 127.0.0.1:1080 %h %p</code>.
          </p>
          <h3 id="ssh-forwards">ssh's own forwards</h3>
          <p>
            Once ssh rides the tunnel, its forwards reach further from the ssh
            host's network:
          </p>
          <CodeBlock
            code={`# Local forward: localhost:5432 → db.corp.example:5432, as seen from the workstation
ssh -o ProxyCommand='flextunnel client nc %h %p' \\
    -L 127.0.0.1:5432:db.corp.example:5432 user@workstation.corp.example

# Dynamic forward: a second SOCKS5 proxy on the ssh host's network
ssh -o ProxyCommand='flextunnel client nc %h %p' \\
    -D 127.0.0.1:1081 user@workstation.corp.example`}
          />
        </>
      ),
    },
    {
      id: "port-forwards",
      title: "Apps that speak no proxy",
      body: (
        <>
          <p>
            For database clients, RDP and other apps without proxy support, add
            a forward to <code>client.toml</code>:
          </p>
          <CodeBlock
            title="client.toml"
            code={`[[forwards]]
local_port  = 15432
remote_host = "db.corp.example"
remote_port = 5432`}
          />
          <FlowDiagram
            label="A port forward: the app connects to localhost:15432, the flextunnel client carries it over QUIC to the office server, which checks its allowlist, resolves db.corp.example and connects to port 5432."
            items={[
              {
                kind: "node",
                icon: Laptop,
                title: "your app",
                sub: "localhost:15432",
              },
              { kind: "link", label: "TCP" },
              {
                kind: "node",
                icon: Waypoints,
                title: "flextunnel client",
                sub: "[[forwards]]",
                accent: true,
              },
              { kind: "link", label: "QUIC", style: "tunnel" },
              {
                kind: "node",
                icon: Server,
                title: "office server",
                sub: "allowlist · DNS",
              },
              { kind: "link", label: "TCP" },
              {
                kind: "node",
                icon: Database,
                title: "db.corp.example",
                sub: "port 5432",
              },
            ]}
          />
          <p>
            Connect the app to <code>localhost:15432</code>. The target must be
            routed by a destination and allowed by its server. See{" "}
            <a href="/flextunnel/config#port-forwards">Port forwards</a> for the
            details.
          </p>
          <h3 id="socat">A socat adapter</h3>
          <p>
            For a temporary forward without editing the config,{" "}
            <code>socat</code> can dial through the SOCKS5 listener and send the
            target as a name:
          </p>
          <CodeBlock
            code={`# the server-side wiki.corp.example:80 as a local http://localhost:8080/
socat TCP-LISTEN:8080,bind=127.0.0.1,reuseaddr,fork \\
      SOCKS5-CONNECT:127.0.0.1:1080:wiki.corp.example:80`}
          />
          <p>
            A web server that serves several sites by name may not match{" "}
            <code>Host: localhost:8080</code>; send the header yourself (
            <code>
              curl -H 'Host: wiki.corp.example' http://localhost:8080/
            </code>
            ) or use the proxy directly.
          </p>
        </>
      ),
    },
    {
      id: "custom-bind-addresses",
      title: "Custom bind addresses",
      body: (
        <>
          <p>
            Forwards bind <code>127.0.0.1</code> and <code>::1</code>. To give
            two remote databases the same local port, or share a service with
            another machine, put an external TCP adapter in front of built-in
            forwards:
          </p>
          <CodeBlock
            title="client.toml"
            code={`[[forwards]]
local_port  = 15432
remote_host = "db-a.corp.example"
remote_port = 5432

[[forwards]]
local_port  = 25432
remote_host = "db-b.corp.example"
remote_port = 5432`}
          />
          <h3 id="bind-linux-macos">Linux and macOS</h3>
          <p>
            On Linux, further <code>127.x.y.z</code> addresses can be bound
            directly. On macOS, add them to <code>lo0</code> first (they do not
            survive a reboot):
          </p>
          <CodeBlock
            title="macOS"
            code={`sudo ifconfig lo0 alias 127.0.0.2 255.255.255.255
sudo ifconfig lo0 alias 127.0.0.3 255.255.255.255`}
          />
          <p>Then run one adapter per service:</p>
          <CodeBlock
            code={`socat TCP-LISTEN:5432,bind=127.0.0.2,reuseaddr,fork TCP:127.0.0.1:15432
socat TCP-LISTEN:5432,bind=127.0.0.3,reuseaddr,fork TCP:127.0.0.1:25432`}
          />
          <p>
            Apps can now use <code>127.0.0.2:5432</code> and{" "}
            <code>127.0.0.3:5432</code>.
          </p>
          <h3 id="bind-windows">Windows</h3>
          <p>
            <code>netsh interface portproxy</code> can expose a forward on
            another address while the IP Helper service (<code>iphlpsvc</code>)
            runs. In an elevated Command Prompt (replace{" "}
            <code>192.168.1.10</code>):
          </p>
          <CodeBlock
            title="Command Prompt (elevated)"
            code={`netsh interface portproxy add v4tov4 ^
  listenaddress=192.168.1.10 listenport=15432 ^
  connectaddress=127.0.0.1 connectport=15432

netsh interface portproxy show all`}
          />
          <p>
            Remote access also needs a Windows Firewall rule. When you are done,
            remove the portproxy entry, and the firewall rule if you added one:
          </p>
          <CodeBlock code="netsh interface portproxy delete v4tov4 listenaddress=192.168.1.10 listenport=15432" />
          <p>
            Binding a LAN address exposes the tunnel to anyone who can reach it:
            the adapter adds no authentication.
          </p>
        </>
      ),
    },
  ],
};

export default text;
