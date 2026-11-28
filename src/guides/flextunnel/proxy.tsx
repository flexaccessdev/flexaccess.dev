import { Database, Laptop, Server, Waypoints } from "lucide-react";
import { CodeBlock } from "../../components/code-block";
import { FlowDiagram } from "../../components/diagrams";
import type { GuideText } from "../types";
import { Callout, Table, Ui } from "../visuals";

const text: GuideText = {
  intro: (
    <>
      The flextunnel client can run a SOCKS5 listener (<code>socks_port</code> / <code>--socks-port</code>) and an
      HTTP proxy listener (<code>http_port</code> / <code>--http-port</code>), both on <code>127.0.0.1</code> and
      both routed the same way. Which one a tool uses depends only on what the tool can speak. This page covers the
      one rule that makes routed names work, then recipes for common tools, ssh, and apps that speak no proxy at
      all. The examples assume SOCKS5 on port 1080 and the HTTP proxy on port 8081.
    </>
  ),
  sections: [
    {
      id: "resolve-on-the-server",
      title: "The one rule: let the server resolve names",
      body: (
        <>
          <p>
            For a <strong>routed</strong> target, DNS and the outbound connection happen on the{" "}
            <strong>server's</strong> network. The client sends a target to a server when it is on that destination's{" "}
            <code>routed_domains</code> / <code>routed_cidrs</code>, or is the destination's{" "}
            <code>&lt;name&gt;.localhost.flextunnel.internal</code>; the server accepts it when it is on its own lists,
            and may rewrite it with a <a href="/flextunnel/config#host-aliases">host alias</a>. Those names usually do
            not resolve on the client at all.
          </p>
          <p>
            The two sides' lists are configured separately. Anything on no destination's list connects directly from
            the client, so add every internal name you mean to route to that destination's{" "}
            <code>routed_domains</code> <strong>and</strong> to the server's, and add IPs to <code>routed_cidrs</code>{" "}
            on both sides only when you want those IPs tunneled. A destination's loopback name and the status pages at{" "}
            <code>flextunnel.internal</code> work whatever the lists hold. The examples on this page assume:
          </p>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080
http_port     = 8081
auth_key_file = "~/.config/flextunnel/client.key"

[[destinations]]
name           = "office"
server_node_id = "SERVER_ENDPOINT_ID"
routed_domains = ["*.corp.example"]`}
          />
          <p>
            with the server allowing the same names and resolving them through its own system resolver. So whatever
            you use must send the <strong>hostname</strong> to the proxy and let flextunnel resolve it:
          </p>
          <ul>
            <li>
              <strong>The HTTP proxy</strong> always receives the hostname (<code>CONNECT host:port</code>, or an
              absolute-URI <code>GET http://host/…</code>), so routed names resolve on the server with no extra
              settings.
            </li>
            <li>
              <strong>SOCKS5</strong> can resolve either on the client or at the proxy, and many tools default to the
              wrong one. You want the <code>socks5h</code> behavior (the <code>h</code> means "resolve the host at the
              proxy"). Never resolve the name to an IP on the client first: a pre-resolved name arrives as a bare IP,
              which no <code>routed_domains</code> entry, and no destination's loopback name, can match.
            </li>
          </ul>
          <p>
            For curl and tools built on libcurl, <code>socks5h://</code> resolves at the proxy and{" "}
            <code>socks5://</code> resolves locally. Other tools differ: Go's HTTP transport treats both schemes alike,
            as described under <a href="#kubectl">kubectl</a>.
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
                  speaks SOCKS5 with remote DNS (<code>socks5h</code>): curl, ssh, browsers, apt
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
                  speaks SOCKS5 but only with <strong>client-side</strong> DNS: the JVM's <code>socksProxyHost</code>
                </>,
                <>
                  <strong>HTTP proxy</strong>, since client DNS cannot resolve routed names
                </>,
              ],
              [
                "needs raw TCP and has no proxy support: databases, RDP, native JDBC",
                <>
                  a built-in <a href="#port-forwards">port forward</a>, or an adapter
                </>,
              ],
            ]}
          />
          <p>
            The HTTP proxy carries any TCP protocol through <code>CONNECT</code>, as long as the tool or an adapter
            does that handshake; plain HTTP also works by absolute-URI forwarding. Neither listener is on by default.
            Set <code>socks_port</code> and <code>http_port</code> in the config, or pass both flags:
          </p>
          <CodeBlock code="flextunnel client start -c client.toml --socks-port 1080 --http-port 8081" />
          <p>
            With neither listener, the client runs in port-forward-only mode. Whichever listener you use, a routed
            target reaches its server as the same request.
          </p>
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

# The server machine itself (port 8000 on its loopback), no server config needed
curl -sS -x socks5h://127.0.0.1:1080 http://office.localhost.flextunnel.internal:8000/

# This client's status, as plain text and as JSON
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.txt
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.json

# The office server's own status
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/servers/office/status.json

# The same status through the HTTP proxy
curl -sS -x http://127.0.0.1:8081 http://flextunnel.internal/status.json`}
          />
          <p>To set it for a whole shell session, use the standard variable, which most libcurl-based tools honor:</p>
          <CodeBlock
            code={`export ALL_PROXY=socks5h://127.0.0.1:1080
curl https://wiki.corp.example/`}
          />
          <p>
            <code>flextunnel.internal</code> is answered by the client itself and never leaves it; what its pages show
            is under <a href="/flextunnel/cli#status-pages">Status pages</a>. The bare name <code>office</code> is no
            host of flextunnel's: it is routed like any other name.
          </p>
        </>
      ),
    },
    {
      id: "git",
      title: "git",
      body: (
        <>
          <p>git routes differently depending on the remote's transport:</p>
          <Table
            head={["Remote", "How to route it through flextunnel"]}
            rows={[
              [
                <>
                  <code>http://</code> / <code>https://</code>
                </>,
                <>
                  <code>ALL_PROXY</code>, or <code>http.proxy</code>: git's libcurl transport honors them
                </>,
              ],
              [
                <>
                  <code>ssh://</code> / <code>git@host:…</code>
                </>,
                <>
                  ssh's <code>ProxyCommand</code>. <strong><code>ALL_PROXY</code> is ignored.</strong>
                </>,
              ],
            ]}
          />
          <CodeBlock
            title="HTTP(S) remotes"
            code={`ALL_PROXY=socks5h://127.0.0.1:1080 git clone https://git.corp.example/repo.git

# or permanently, for that host
git config --global http.https://git.corp.example/.proxy socks5h://127.0.0.1:1080`}
          />
          <p>
            For ssh remotes git runs <code>ssh</code>, which does its own DNS and fails with{" "}
            <code>Could not resolve hostname</code>. Route it through <code>client nc</code> instead:
          </p>
          <CodeBlock
            title="ssh remotes"
            code={`GIT_SSH_COMMAND='ssh -o "ProxyCommand=flextunnel client nc %h %p"' \\
  git clone ssh://git.corp.example/repo.git`}
          />
          <p>
            Or make it permanent in <code>~/.ssh/config</code> (see <a href="#ssh">ssh through the tunnel</a>), so a
            plain <code>git clone ssh://git.corp.example/repo.git</code> works:
          </p>
          <CodeBlock
            title="~/.ssh/config"
            code={`Host git.corp.example
    ProxyCommand flextunnel client nc %h %p`}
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
            Set <code>proxy-url</code> under <code>clusters[].cluster</code> in the kubeconfig to send that cluster's
            API traffic through flextunnel. That scopes the proxy to the cluster, rather than to everything{" "}
            <code>HTTPS_PROXY</code> affects; see the{" "}
            <a href="https://kubernetes.io/docs/tasks/extend-kubernetes/socks5-proxy-access-api/">
              Kubernetes SOCKS5 guide
            </a>
            . The <code>server:</code> host must be a name the flextunnel <strong>server</strong> can resolve and reach,
            on the destination's <code>routed_domains</code> and the server's (a server host alias needs listing on
            both too):
          </p>
          <CodeBlock
            title="kubeconfig"
            code={`apiVersion: v1
kind: Config
clusters:
- cluster:
    server: https://k8s.corp.example:6443
    proxy-url: socks5h://127.0.0.1:1080   # flextunnel resolves k8s.corp.example
    certificate-authority-data: LS0tLS1C…  # shortened
  name: internal
contexts:
- context:
    cluster: internal
    user: internal
  name: internal
current-context: internal
users:
- name: internal
  user:
    client-certificate-data: LS0tLS1C…    # shortened
    client-key-data: LS0tLS1C…            # shortened`}
          />
          <ul>
            <li>
              <code>proxy-url</code> also takes the HTTP proxy (<code>proxy-url: http://127.0.0.1:8081</code>). Both
              send routed names to flextunnel to resolve on the server.
            </li>
            <li>
              Unlike curl, Go's HTTP transport treats <code>socks5</code> and <code>socks5h</code> the same: the
              missing <code>h</code> does not mean local DNS here (see{" "}
              <a href="https://go.dev/src/net/http/transport.go">Go's transport</a>).
            </li>
            <li>
              SOCKS5 <code>proxy-url</code> support is stable since Kubernetes 1.24, which also made{" "}
              <code>kubectl exec</code> work through it. The{" "}
              <a href="https://kubernetes.io/docs/reference/config-api/kubeconfig.v1/">kubeconfig reference</a> still
              notes a SOCKS5 limitation for SPDY <code>exec</code>, <code>attach</code> and port forwarding; if an older
              or non-kubectl client hits it, use the HTTP proxy.
            </li>
          </ul>
          <Callout title="An API server on the flextunnel server itself">
            <p>
              With <code>socks5h://</code>, a <code>server:</code> of <code>https://localhost:6443</code> reaches the
              server's localhost only if <code>localhost</code> is routed, on the destination and on its server. Use
              the destination's loopback name instead (
              <code>https://office.localhost.flextunnel.internal:6443</code>), with a TLS certificate or{" "}
              <code>tls-server-name</code> that matches the API server.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "browsers",
      title: "Browsers",
      body: (
        <>
          <p>
            Point the browser's SOCKS proxy at <code>127.0.0.1:1080</code> <strong>with remote DNS</strong>, so routed
            names reach flextunnel as names and resolve on the server:
          </p>
          <ul>
            <li>
              <strong>Firefox</strong>: in its network settings, set a manual SOCKS v5 proxy of{" "}
              <code>127.0.0.1:1080</code> and turn on proxying DNS through SOCKS v5 (
              <code>network.proxy.socks_remote_dns = true</code>).
            </li>
            <li>
              <strong>Chrome / Chromium</strong>: set a SOCKS5 proxy of <code>127.0.0.1:1080</code>. Chrome always sends
              the hostname to a SOCKS5 proxy.
            </li>
          </ul>
          <p>
            A browser can use the HTTP proxy on <code>127.0.0.1:8081</code> instead; it sends the hostname either way.
            Verify the exact settings in your browser's version.
          </p>
          <h3>FoxyProxy: only some sites</h3>
          <p>
            The FoxyProxy extension (Firefox and Chrome) sends only the domains you list through flextunnel and leaves
            everything else on your normal connection. Add a proxy entry:
          </p>
          <ul>
            <li>
              <Ui>Type</Ui>: <code>SOCKS5</code>
            </li>
            <li>
              <Ui>Hostname / Port</Ui>: <code>127.0.0.1</code> / <code>1080</code> (or your{" "}
              <code>socks_port</code>)
            </li>
            <li>
              <Ui>Proxy DNS</Ui>: <strong>on</strong>. This is the <code>socks5h</code> equivalent; without it
              the browser resolves routed names locally and fails. It applies only to requests matched to this entry.
              In Chrome the toggle is greyed out, because Chrome always sends the hostname to a SOCKS5 proxy.
            </li>
            <li>
              <Ui>Username / Password</Ui>: leave empty; the listener is unauthenticated.
            </li>
          </ul>
          <p>Then add one Include pattern per routed name:</p>
          <Table
            head={["Include", "Type", "Pattern"]}
            rows={[
              ["Include", "Wildcard", <code>*.corp.example</code>],
              ["Include", "Wildcard", <code>*.flextunnel.internal</code>],
              ["Include", "Wildcard", <code>flextunnel.internal</code>],
            ]}
          />
          <p>
            Finally, <strong>turn on pattern mode</strong>: click the FoxyProxy toolbar icon and choose{" "}
            <strong>Proxy by Patterns</strong>. The extension starts out disabled, and while it is set to Disable (or
            pinned to one proxy) the patterns are not consulted at all.
          </p>
          <ul>
            <li>
              <code>*.corp.example</code> matches the subdomains; add a bare <code>corp.example</code> pattern if you
              also browse that name.
            </li>
            <li>
              <code>*.flextunnel.internal</code> covers every destination's loopback name (
              <code>office.localhost.flextunnel.internal</code>), and <code>flextunnel.internal</code> keeps the status
              pages reachable.
            </li>
            <li>
              Requests that match no pattern skip the proxy entirely, before flextunnel's own routing.
            </li>
            <li>
              An HTTP entry (<code>Type: HTTP</code>, <code>127.0.0.1:8081</code>) works with the same patterns, with no
              Proxy DNS toggle needed.
            </li>
          </ul>
          <Callout kind="warn" title="Firefox and DNS over HTTPS">
            <p>
              With DNS over HTTPS on, Firefox may resolve names through DoH even when Proxy DNS is on; routed internal
              names then fail, since they are not in public DNS. Exempt the internal suffixes from DoH, or lower its
              protection level.
            </p>
          </Callout>
          <h3>Phones</h3>
          <p>
            On Android, the flextunnel app runs the SOCKS5 proxy for other apps; its guide covers{" "}
            <a href="/flextunnel/android#firefox-foxyproxy">Firefox with FoxyProxy</a>,{" "}
            <a href="/flextunnel/android#chrome">Chrome</a> and{" "}
            <a href="/flextunnel/android#other-apps">other apps</a>. On iOS, the flextunnel app browses through its
            own in-app browser (<a href="/flextunnel/ios#routing">routing</a>) and offers other apps localhost{" "}
            <a href="/flextunnel/ios#port-forwarding">port forwards</a> rather than a SOCKS5 proxy.
          </p>
        </>
      ),
    },
    {
      id: "other-tools",
      title: "Other SOCKS5 tools",
      body: (
        <ul>
          <li>
            <strong>OpenBSD <code>nc</code></strong>: <code>nc -X 5 -x 127.0.0.1:1080 host port</code> dials through
            SOCKS5. For ssh, the built-in <code>flextunnel client nc</code> needs neither netcat nor a SOCKS port.
          </li>
          <li>
            <strong><code>proxychains-ng</code></strong> wraps programs with no proxy option of their own by hooking
            libc; point it at <code>127.0.0.1:1080</code>. It can miss statically linked or Go binaries, where a{" "}
            <a href="#port-forwards">port forward</a> is more reliable.
          </li>
          <li>
            <strong>Package managers and toolchains</strong> (<code>pip</code>, <code>npm</code>, <code>cargo</code>,{" "}
            <code>apt</code>) generally honor <code>ALL_PROXY</code> / <code>https_proxy</code>. <code>apt</code>{" "}
            understands <code>socks5h://</code> directly; for the others, where SOCKS needs an extra plugin, the HTTP
            proxy is simpler. Check each tool's proxy docs.
          </li>
        </ul>
      ),
    },
    {
      id: "http-only-tools",
      title: "Tools that need the HTTP proxy",
      body: (
        <>
          <p>
            These are the cases SOCKS5 alone cannot serve: the tool has no SOCKS5 support, or its SOCKS5 support
            resolves DNS on the client, which cannot resolve routed names. Run the client with an HTTP port and point
            the tool at <code>http://127.0.0.1:8081</code>. The generic way is the standard variables, which a great
            many tools honor:
          </p>
          <CodeBlock
            code={`export https_proxy=http://127.0.0.1:8081
export http_proxy=http://127.0.0.1:8081
curl https://wiki.corp.example/   # HTTPS: a CONNECT tunnel
curl http://wiki.corp.example/    # plain HTTP: absolute-URI forwarding`}
          />
          <h3>wget</h3>
          <p>
            GNU <code>wget</code> cannot use a SOCKS5 proxy: its <code>*_proxy</code> variables accept only HTTP and
            HTTPS proxies, so the SOCKS listener fails at once.
          </p>
          <CodeBlock
            noCopy
            code={`$ https_proxy=socks5h://127.0.0.1:1080 wget http://wiki.corp.example/
Error parsing proxy URL socks5h://127.0.0.1:1080: Unsupported scheme.`}
          />
          <p>The HTTP proxy is exactly what it wants:</p>
          <CodeBlock
            code={`https_proxy=http://127.0.0.1:8081 http_proxy=http://127.0.0.1:8081 \\
  wget http://wiki.corp.example/file`}
          />
          <h3>The JVM: Gradle, HTTP clients, anything using socksProxyHost</h3>
          <p>
            The JVM does support SOCKS5, but with <code>-DsocksProxyHost</code> it resolves the hostname on the{" "}
            <strong>client</strong>, so a routed name fails to resolve. Use its HTTP proxy properties against the HTTP
            listener instead:
          </p>
          <CodeBlock
            code={`java -Dhttp.proxyHost=127.0.0.1  -Dhttp.proxyPort=8081 \\
     -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=8081 \\
     -jar app.jar`}
          />
          <p>
            A JDBC <em>native</em> wire protocol is not HTTP and cannot use the JVM's HTTP proxy; give it a{" "}
            <a href="#port-forwards">port forward</a>.
          </p>
          <h3>Docker, npm and yarn, Python</h3>
          <ul>
            <li>
              <strong>Docker</strong>: the daemon and <code>docker build</code>'s base-image pulls speak only HTTP and
              HTTPS proxies. Set <code>HTTPS_PROXY=http://127.0.0.1:8081</code> in the daemon's environment or its
              daemon configuration. <code>~/.docker/config.json</code> instead passes proxy variables into new
              containers and build steps; it does not configure the daemon's pulls.
            </li>
            <li>
              <strong>npm / yarn</strong>: <code>npm config set proxy http://127.0.0.1:8081</code>, and{" "}
              <code>https-proxy</code> likewise, or the <code>https_proxy</code> variable.
            </li>
            <li>
              <strong>Python <code>requests</code> / <code>pip</code></strong>: the HTTP proxy works out of the box (
              <code>https_proxy=http://127.0.0.1:8081</code>). SOCKS5 needs the extra <code>requests[socks]</code> /
              PySocks install.
            </li>
          </ul>
          <Callout title="One request per upstream connection">
            <p>
              Plain-HTTP forwarding opens a fresh tunnel per request and forces <code>Connection: close</code>, so
              keep-alive reuse does not happen: a client that tries to reuse the socket sees a clean close and retries
              on a new connection. Well-behaved clients don't notice, but it shows as extra connections at high
              plain-HTTP request rates. HTTPS is unaffected: <code>https://</code> URLs always go over{" "}
              <code>CONNECT</code>, as one long-lived stream.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "ssh",
      title: "ssh through the tunnel",
      body: (
        <>
          <p>
            Use <code>flextunnel client nc</code> as ssh's <code>ProxyCommand</code>. It opens one tunnel through the
            running client and relays it to ssh's stdin and stdout, so it needs no SOCKS or HTTP port and no external
            netcat (which Windows' OpenSSH lacks).
          </p>
          <CodeBlock code="ssh -o ProxyCommand='flextunnel client nc %h %p' user@office.localhost.flextunnel.internal" wrap />
          <p>
            <code>%h</code> and <code>%p</code> expand to the target host and port. The host is routed like a port
            forward: a destination's loopback name is that server machine itself, so this reaches its sshd with no
            routing config on either side. Any other host must be routed by a destination and allowed by its server,
            which resolves it. If the destination is not connected, <code>nc</code> waits while the client connects.
            It finds the running client by name: with no flags, the <code>name</code> in{" "}
            <code>~/.config/flextunnel/client.toml</code> (or <code>default</code>); <code>-c FILE</code> reads the
            name from another config, and <code>-n NAME</code> gives it directly.
          </p>
          <p>
            Make it permanent in <code>~/.ssh/config</code>. One block covers every destination (<code>%h</code> in{" "}
            <code>HostName</code> is the name you typed, so <code>ssh office</code> dials the office loopback name),
            and a host behind a server gets a short alias of its own, so <code>git@workstation:…</code> remotes go
            through the tunnel too:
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
            A client with a SOCKS port can also be reached with OpenBSD netcat (
            <code>ProxyCommand nc -X 5 -x 127.0.0.1:1080 %h %p</code>), which is also the way to reach the desktop
            app's client. That path follows normal proxy routing, so a target no destination routes connects directly
            instead of being refused.
          </p>
          <h3>ssh's own forwards</h3>
          <p>
            Once the ssh session rides the tunnel, ssh's forwarding gives you a second hop, from the ssh host's
            network:
          </p>
          <CodeBlock
            code={`# Local forward: localhost:5432 → db.corp.example:5432, as seen from the workstation
ssh -o ProxyCommand='flextunnel client nc %h %p' \\
    -L 127.0.0.1:5432:db.corp.example:5432 user@workstation.corp.example

# Dynamic forward: a second SOCKS5 proxy on the ssh host's network
ssh -o ProxyCommand='flextunnel client nc %h %p' \\
    -D 127.0.0.1:1081 user@workstation.corp.example`}
          />
          <p>
            Here <code>db.corp.example</code> is resolved by the workstation, not by flextunnel: useful for hosts the
            flextunnel server cannot see but the ssh host can.
          </p>
        </>
      ),
    },
    {
      id: "port-forwards",
      title: "Apps that speak no proxy",
      body: (
        <>
          <p>
            For database clients, RDP and other apps without proxy support, start with a built-in forward in{" "}
            <code>client.toml</code>:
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
              { kind: "node", icon: Laptop, title: "your app", sub: "localhost:15432" },
              { kind: "link", label: "TCP" },
              { kind: "node", icon: Waypoints, title: "flextunnel client", sub: "[[forwards]]", accent: true },
              { kind: "link", label: "QUIC", style: "tunnel" },
              { kind: "node", icon: Server, title: "office server", sub: "allowlist · DNS" },
              { kind: "link", label: "TCP" },
              { kind: "node", icon: Database, title: "db.corp.example", sub: "port 5432" },
            ]}
          />
          <p>
            Connect the app to <code>localhost:15432</code>. The target must be routed by a destination (here,{" "}
            <code>db.corp.example</code> under its <code>routed_domains</code>) and allowed by that server. A forward
            never connects directly, so a target no destination routes is a startup error. Use a destination's{" "}
            <code>&lt;name&gt;.localhost.flextunnel.internal</code> as <code>remote_host</code> to reach a service on
            the server machine itself. All forward settings are in the{" "}
            <a href="/flextunnel/config#port-forwards">configuration reference</a>.
          </p>
          <h3>A socat adapter</h3>
          <p>
            An external adapter such as <code>socat</code> suits a temporary forward. Its SOCKS5 path follows normal
            proxy routing, including direct connections for targets no destination routes. <code>socat</code> 1.8 and
            later has a <code>SOCKS5-CONNECT</code> address that dials a target through a SOCKS5 proxy and sends the
            target as a <strong>name</strong>, so flextunnel resolves it on the server:
          </p>
          <CodeBlock noCopy code="SOCKS5-CONNECT:<socks-host>:<socks-port>:<target-host>:<target-port>" />
          <CodeBlock
            code={`# the server-side wiki.corp.example:80 as a local http://localhost:8080/
socat TCP-LISTEN:8080,bind=127.0.0.1,reuseaddr,fork \\
      SOCKS5-CONNECT:127.0.0.1:1080:wiki.corp.example:80

# a Postgres on the nas machine itself as a local port
socat TCP-LISTEN:5432,bind=127.0.0.1,reuseaddr,fork \\
      SOCKS5-CONNECT:127.0.0.1:1080:nas.localhost.flextunnel.internal:5432
# then: psql -h 127.0.0.1 -p 5432 …`}
          />
          <ul>
            <li>
              <code>fork</code> serves each incoming connection in its own child. Without it <code>socat</code> handles
              one connection and exits, and browsers and most clients open several at once.
            </li>
            <li>
              <code>reuseaddr</code> lets you restart it at once, without "address already in use".
            </li>
            <li>
              <code>bind=127.0.0.1</code> keeps it loopback-only. Drop it only if you mean other machines on your LAN
              to reach it.
            </li>
            <li>
              <code>SOCKS5</code> is an alias for <code>SOCKS5-CONNECT</code>. Add <code>-d -d</code> for verbose logs
              while debugging; <code>-T5</code> sets an idle timeout so stuck streams drop.
            </li>
          </ul>
          <h3>The HTTP Host header</h3>
          <p>
            When you browse to <code>http://localhost:8080/</code>, the browser sends <code>Host: localhost:8080</code>
            , which a server that serves several sites by name may not match. Send the header yourself, or skip the
            adapter and use a proxy path, which keeps the real hostname:
          </p>
          <CodeBlock
            code={`curl -H 'Host: wiki.corp.example' http://localhost:8080/

# SOCKS5 keeps the name
curl -x socks5h://127.0.0.1:1080 http://wiki.corp.example/

# the HTTP proxy regenerates Host from the URL
curl -x http://127.0.0.1:8081 http://wiki.corp.example/`}
          />
          <h3>socat or ssh</h3>
          <ul>
            <li>
              <strong><code>socat</code></strong> needs no account on the target, only the flextunnel proxy: best for
              exposing one service port (a database, a web app, RDP) to a local app.
            </li>
            <li>
              <strong><code>ssh</code></strong> needs an ssh account on a reachable host, but gives you a shell, any{" "}
              <code>-L</code> / <code>-D</code> forwards, and an extra network hop.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "custom-bind-addresses",
      title: "Custom bind addresses",
      body: (
        <>
          <p>
            flextunnel binds its proxies to <code>127.0.0.1</code> and its forwards to <code>127.0.0.1</code> and{" "}
            <code>::1</code>. An external TCP adapter can expose a forward on another local address, for example to
            give two remote databases the same local port, or to share one service with another machine. The adapters
            below connect to built-in forwards; they do no SOCKS5 handshake and do not change how the forwards are
            routed.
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
          <p>
            Both targets must be on a destination's routes and allowed by its server. A forward to a destination's
            loopback name, say <code>nas.localhost.flextunnel.internal:5432</code>, needs nothing more: it works with
            empty lists on both sides.
          </p>
          <h3>More loopback addresses on Linux and macOS</h3>
          <p>
            On Linux, further <code>127.x.y.z</code> addresses can be bound directly. On macOS, add them to{" "}
            <code>lo0</code> first:
          </p>
          <CodeBlock
            title="macOS"
            code={`sudo ifconfig lo0 alias 127.0.0.2 255.255.255.255
sudo ifconfig lo0 alias 127.0.0.3 255.255.255.255`}
          />
          <p>Run one adapter per service, each in its own terminal:</p>
          <CodeBlock
            code={`socat TCP-LISTEN:5432,bind=127.0.0.2,reuseaddr,fork TCP:127.0.0.1:15432
socat TCP-LISTEN:5432,bind=127.0.0.3,reuseaddr,fork TCP:127.0.0.1:25432`}
          />
          <p>
            Apps can now use <code>127.0.0.2:5432</code> and <code>127.0.0.3:5432</code>; <code>/etc/hosts</code>{" "}
            entries can give them memorable names. The macOS aliases do not survive a reboot (re-add them from a
            LaunchDaemon if needed); remove them with:
          </p>
          <CodeBlock
            title="macOS"
            code={`sudo ifconfig lo0 -alias 127.0.0.2
sudo ifconfig lo0 -alias 127.0.0.3`}
          />
          <h3>Windows</h3>
          <p>
            <code>netsh interface portproxy</code> forwards TCP between addresses and ports (see{" "}
            <a href="https://learn.microsoft.com/en-us/windows-server/networking/technologies/netsh/netsh-interface-portproxy">
              Microsoft's reference
            </a>
            ). It cannot do a SOCKS5 handshake, but it can connect to a built-in forward. Its rules only take effect
            while the IP Helper service (<code>iphlpsvc</code>) is running. In an elevated Command Prompt, expose the
            first database on an address this machine already has (replace <code>192.168.1.10</code>):
          </p>
          <CodeBlock
            title="Command Prompt (elevated)"
            code={`netsh interface portproxy add v4tov4 ^
  listenaddress=192.168.1.10 listenport=15432 ^
  connectaddress=127.0.0.1 connectport=15432

netsh interface portproxy show all`}
          />
          <p>
            For extra host-local addresses, add the Microsoft KM-TEST Loopback Adapter (Device Manager ›{" "}
            <em>Add legacy hardware</em> › <em>Network adapters</em> › <em>Microsoft</em> ›{" "}
            <em>KM-TEST Loopback Adapter</em>) and give it addresses, using the adapter's name from{" "}
            <code>netsh interface show interface</code>:
          </p>
          <CodeBlock code={`netsh interface ipv4 add address "Ethernet 2" 169.254.10.10 255.255.0.0`} />
          <p>Remote access also needs a Windows Firewall rule. Remove the rule when you are done:</p>
          <CodeBlock code="netsh interface portproxy delete v4tov4 listenaddress=192.168.1.10 listenport=15432" />
          <h3>Addresses, ports and access</h3>
          <ul>
            <li>
              The adapter's listen address must be usable on this machine. A private or link-local address does not by
              itself mean host-only access: interface, routing and firewall settings decide who can reach it.
            </li>
            <li>
              Binding a LAN address or <code>0.0.0.0</code> exposes the service beyond loopback. The adapter adds no
              authentication; anyone who reaches it uses the running client's tunnel.
            </li>
            <li>
              An existing wildcard listener can prevent binding a specific address on the same port;{" "}
              <code>reuseaddr</code> and portproxy don't guarantee they coexist. Remapping a high port to{" "}
              <code>445</code>, for instance, still needs portproxy to bind <code>445</code>, and does not get past an
              SMB listener already there.
            </li>
            <li>
              Low-port permissions depend on the OS. On Linux, binding below 1024 needs root,{" "}
              <code>setcap cap_net_bind_service=+ep</code> on the adapter binary, or a lower{" "}
              <code>net.ipv4.ip_unprivileged_port_start</code>. Prefer free high ports when the app lets you choose.
            </li>
          </ul>
          <p>
            For apps that speak a proxy, using SOCKS5 or the HTTP proxy directly avoids the adapter. For a temporary
            adapter that does its own SOCKS5 handshake, see <a href="#port-forwards">A socat adapter</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
