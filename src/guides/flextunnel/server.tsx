import { CodeBlock } from "../../components/code-block";
import { TerminalDemo } from "../../components/terminal-demo";
import { flextunnel } from "../../data";
import type { GuideText } from "../types";
import { ConnectionSecurity } from "../security";
import { Callout, Steps, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/flextunnel";
const KEYS = "https://github.com/flexaccessdev/flexaccess-keys";

const demo = {
  ...flextunnel.demos[0],
  caption:
    "Real output from both hosts, nothing edited; pauses longer than two seconds are shortened on playback. The server's config is the three-line one above.",
};

const text: GuideText = {
  intro: (
    <>
      A flextunnel server runs on a machine at a site — a home LAN, an office, a
      cloud VPC — and clients dial it by its endpoint ID, so it needs no public
      IP, no open inbound port, and no root. This guide sets one up on Linux,
      directly or in a container: it installs the CLI, gives the server its
      identity and its authentication key, authorizes client keys, chooses what
      clients may reach through it, starts it, and keeps it running. On macOS
      and Windows, run the server from{" "}
      <a href="/flextunnel/desktop#server">the desktop app</a>. To set up the
      client side too, see{" "}
      <a href="/flextunnel/cli">Get started with the CLI</a>.
    </>
  ),
  sections: [
    {
      id: "install",
      title: "Install flextunnel and flexaccess-keys",
      body: (
        <>
          <p>
            The same <code>flextunnel</code> binary is the server and the CLI
            client. It makes no TUN device and touches no routes or firewall, so
            the server runs as an ordinary user.
          </p>
          <CodeBlock
            code="curl -sSL https://flexaccessdev.github.io/flextunnel/install.sh | bash"
            wrap
          />
          <p>
            It goes to <code>~/.local/bin</code>. Pinning a release, installing
            a prerelease, and downloading without installing are in{" "}
            <a href="/flextunnel/cli#install">the CLI guide</a>. A container
            image is published too; see <a href="#container">In a container</a>.
          </p>
          <p>
            The server's authentication key is made with the separate{" "}
            <a href={KEYS}>
              <code>flexaccess-keys</code>
            </a>{" "}
            command, so install it on the server too:
          </p>
          <CodeBlock
            code="curl -sSL https://flexaccessdev.github.io/flexaccess-keys/install.sh | bash"
            wrap
          />
        </>
      ),
    },
    {
      id: "server-keys",
      title: "Give the server its keys",
      body: (
        <>
          <p>The server has two secret key files, with different jobs.</p>
          <p>
            The <strong>identity key</strong> says where the server is. Its
            public half is the server's <strong>endpoint ID</strong>, the stable
            address clients dial instead of an IP and port. Making the key
            prints the endpoint ID, and <code>show-iroh-id</code> prints it
            again later:
          </p>
          <CodeBlock
            code={`flextunnel generate-iroh-key -o server.key
flextunnel show-iroh-id --secret-file server.key`}
          />
          <p>
            The <strong>authentication key</strong> proves the server is the one
            clients expect. It is an ML-DSA-87 key, the same kind clients use.
            Every client pins the key's <strong>fingerprint</strong> (
            <code>SHA384:…</code>), and on every connection the server has to
            prove the key before a client sends it its own key or any traffic:
          </p>
          <CodeBlock
            code={`flexaccess-keys generate-server-key -o server-auth.key
flexaccess-keys show-server-key --private-key-file server-auth.key
#   → SHA384:…`}
          />
          <p>
            Both tools write the files readable by your user only. Keep both
            keys safe. A new identity key means a new endpoint ID, and a new
            authentication key a new fingerprint; either way every client has to
            be given the new value.
          </p>
        </>
      ),
    },
    {
      id: "authorize-clients",
      title: "Authorize client keys",
      body: (
        <>
          <p>
            Each client makes its own key, keeps the key file, and sends you
            only the key's <strong>public key ID</strong>: a line like{" "}
            <code>mldsa87-id:…</code>, which is the SHA-384 of its public key
            with a checksum, and not a secret. CLI clients print it with{" "}
            <code>flexaccess-keys show-client-key</code> (see{" "}
            <a href="/flextunnel/cli#make-keys">Make your key</a>); the{" "}
            <a href="/flextunnel/desktop">desktop</a>,{" "}
            <a href="/flextunnel/ios">iOS</a> and{" "}
            <a href="/flextunnel/android">Android</a> apps generate keys
            themselves and show the public key ID to copy.
          </p>
          <p>
            On the server, collect the public key IDs in an{" "}
            <code>authorized_clients</code> file, one per line. Lines starting
            with <code>#</code> and blank lines are ignored, and the text after
            a public key ID is a comment, which is where you name the client.
          </p>
          <CodeBlock
            title="authorized_clients"
            code={`# who may connect
mldsa87-id:AAAA...  alice laptop
mldsa87-id:BBBB...  build server`}
          />
          <p>
            Only <code>mldsa87-id:</code> lines belong here. The server refuses
            to start on a file that holds a server fingerprint (
            <code>SHA384:…</code>), a whole public key (
            <code>mldsa87-pub:…</code>) or a secret key, and on a public key ID
            that was mistyped: the checksum catches it, and the error names the
            line. It reads the file at startup; a file named in the config must
            exist. With no client in it the server still starts and refuses
            every client, as does a server whose config names neither this file
            nor the <a href="#expiring-clients">database of the next section</a>
            .{" "}
            <strong>
              Restart the server after adding a client to the file or removing
              one.
            </strong>
          </p>
        </>
      ),
    },
    {
      id: "expiring-clients",
      title: "Or give every client an end date (beta)",
      body: (
        <>
          <p>
            A server can instead admit each client only until a date, which you
            move ahead for as long as the client should keep its access. The
            server keeps the clients and their dates in a database of its own,
            which its config names with <code>expiring_clients_db</code> in
            place of <code>authorized_clients_file</code>. The server creates
            the file when it first starts:
          </p>
          <CodeBlock
            title="server.toml"
            code={`secret_file             = "./server.key"
auth_key_file           = "./server-auth.key"
expiring_clients_db     = "./clients.db"`}
          />
          <Callout kind="warn" title="Beta">
            <p>
              Expiring clients are in beta. The mode works, but its commands and
              its database may still change from one release to the next.
            </p>
          </Callout>
          <p>
            The <code>flextunnel server clients</code> commands manage the
            clients by asking the running server, so nothing here needs a
            restart. Each names the server with <code>--server</code> and its
            endpoint ID, which the server logs when it starts (
            <code>server_node_id</code>) and{" "}
            <code>flextunnel show-iroh-id</code> prints:
          </p>
          <CodeBlock
            code={`# authorize a client for 21 days
flextunnel server clients add mldsa87-id:AAAA... --name laptop --for 21d --server <ENDPOINT_ID>

# who is authorized, and until when
flextunnel server clients list --server <ENDPOINT_ID>

# move its date 7 days later; also brings back a client that has expired
flextunnel server clients set-expiry laptop --by +7d --server <ENDPOINT_ID>

# 12 hours earlier, or to a date and time
flextunnel server clients set-expiry laptop --by -12h --server <ENDPOINT_ID>
flextunnel server clients set-expiry laptop --until 2027-01-31T17:00:00Z --server <ENDPOINT_ID>

# expire a client now and keep it listed, with a date that has passed
flextunnel server clients set-expiry laptop --by -30d --server <ENDPOINT_ID>

# take a client off
flextunnel server clients remove laptop --server <ENDPOINT_ID>`}
          />
          <p>
            Run them on the server's machine, as the user the server runs as (in
            a container, with <code>docker exec</code>): they reach the server
            over a local socket that only that user can open, and no command
            opens the database itself. With the server stopped there is nothing
            to ask, and a command says so.
          </p>
          <p>
            <code>--for</code> takes a number and a unit, <code>m</code>,{" "}
            <code>h</code>, <code>d</code> or <code>w</code> (<code>12h</code>,{" "}
            <code>30d</code>, <code>2w</code>), and <code>--until</code> takes
            the date itself (<code>2027-01-31T17:00:00Z</code>).{" "}
            <code>set-expiry</code> changes the date a client already has:{" "}
            <code>--by</code> takes a sign and the same kind of duration, and
            moves the date later (<code>+7d</code>) or earlier (
            <code>-12h</code>), and <code>--until</code> sets the date itself.
            For a client that has expired, <code>+7d</code> counts from now, so
            it gets its 7 days.{" "}
            <strong>
              No date can be set more than 30 days ahead, whichever way it is
              given
            </strong>
            , so a mistyped duration or year cannot authorize a client for long.
            <code>set-expiry</code> also takes a date that has passed, with{" "}
            <code>--by</code> or <code>--until</code> and however far back: the
            client is expired and stays listed, so you can give it a date again
            later, where <code>remove</code> forgets it. <code>set-expiry</code>{" "}
            and <code>remove</code> name a client by its name or its public key
            ID. <code>list</code> shows 100 clients at a time, the soonest to
            expire first, and only the expired ones with <code>--expired</code>{" "}
            or only the others with <code>--not-expired</code>:{" "}
            <code>--limit N</code> changes that, up to 1000, and{" "}
            <code>--offset N</code> passes over the clients of the pages before,
            as the last line of a page says. <code>--json</code> prints the page
            with its offset and the total. A name is optional, and is letters,
            digits and hyphens, 63 at most, kept in lowercase: the same rule as
            a destination's name. <code>--server</code> goes after the command's
            name.
          </p>
          <p>
            A server is in one mode or the other: it refuses to start with both
            settings, and in this mode no client is admitted without a date. A
            new server admits no one until you add its first client.
          </p>
          <p>
            The two lists are separate as well. A server on a database never
            reads an authorized-clients file, and one on a file has no dates.
            flextunnel does not move clients from one to the other: to switch a
            server over, change the setting yourself and enter its clients again
            on the new side, each with <code>clients add</code> and a date, or
            as a line of the file.
          </p>
          <p>
            A client that is connected when its date passes is disconnected
            then, and refused when it reconnects; its status shows{" "}
            <code>client authorization expired</code>. Once you give it a date
            ahead, it connects again on its own. A later date set before the
            date passes keeps the client connected, and a client that is
            removed, or whose date is set in the past, is disconnected within a
            minute of it. Dates are compared with the server's clock.
          </p>
          <p>
            Clients need nothing for this: the CLI and the desktop, iOS and
            Android apps connect to such a server as to any other. The mode
            itself is the CLI server's; a server run from the desktop app has
            the authorized-clients list only.
          </p>
        </>
      ),
    },
    {
      id: "config",
      title: "Write the server config",
      body: (
        <>
          <p>
            The smallest config that admits a client names the three files. With
            nothing else, an authorized client reaches the server machine
            itself: its own <code>localhost</code>, on any port (
            <code>allow_implicit_loopback = false</code> turns that off).
          </p>
          <CodeBlock
            title="server.toml"
            code={`secret_file             = "./server.key"
auth_key_file           = "./server-auth.key"
authorized_clients_file = "./authorized_clients"`}
          />
          <p>
            To let clients reach more — other hosts on the server's network, or
            names that only resolve there — list them. The server rejects any
            target that is not on its lists:
          </p>
          <CodeBlock
            title="server.toml"
            code={`secret_file             = "./server.key"
auth_key_file           = "./server-auth.key"
authorized_clients_file = "./authorized_clients"

# Top-level keys must come before any [table] such as [host_aliases].
routed_domains = ["*.corp.example"]
routed_cidrs   = ["10.0.0.0/8", "192.168.1.0/24"]

# Optional: names of your choosing for hosts on the server's network.
[host_aliases]
"printer.corp.example" = "192.168.1.50"`}
          />
          <Table
            head={["Setting", "What it does"]}
            rows={[
              [
                <code>secret_file</code>,
                <>The server's identity key. Required.</>,
              ],
              [
                <code>auth_key_file</code>,
                <>
                  The server's authentication key, whose fingerprint clients
                  pin. Required.
                </>,
              ],
              [
                <code>authorized_clients_file</code>,
                <>
                  The authorized-clients file described above. Optional: with
                  neither it nor <code>expiring_clients_db</code>, the server
                  starts and refuses every client.
                </>,
              ],
              [
                <code>expiring_clients_db</code>,
                <>
                  In place of <code>authorized_clients_file</code>: the database
                  of clients that each have an end date (see{" "}
                  <a href="#expiring-clients">
                    Or give every client an end date (beta)
                  </a>
                  ). Never set together with it.
                </>,
              ],
              [
                <code>routed_domains</code>,
                <>
                  Names clients may reach through this server: exact (
                  <code>wiki.corp.example</code>), wildcard (
                  <code>*.corp.example</code>, subdomains only), or{" "}
                  <code>*</code> for every name. The server resolves them.
                </>,
              ],
              [
                <code>routed_cidrs</code>,
                <>
                  Networks or single IPs clients may reach;{" "}
                  <code>0.0.0.0/0</code> and <code>::/0</code> for every
                  address. Names never match these, nor IPs{" "}
                  <code>routed_domains</code>.
                </>,
              ],
              [
                <code>[host_aliases]</code>,
                <>
                  Rewrite a name to an address on the server's network, keeping
                  the port. List the alias name in <code>routed_domains</code>{" "}
                  too. See{" "}
                  <a href="/flextunnel/config#host-aliases">Host aliases</a>.
                </>,
              ],
              [
                <>
                  <code>relay_urls</code>, <code>relay_auth_token</code>,{" "}
                  <code>relay_quic_addr_discovery</code>
                </>,
                <>
                  Custom relays; see <a href="#relays">Relays</a>.
                </>,
              ],
              [
                <>
                  <code>exclude_vpn_paths</code>,{" "}
                  <code>exclude_direct_paths</code>
                </>,
                <>
                  The direct paths connections are kept off: by default, the
                  ones through another VPN this machine is on. See{" "}
                  <a href="/flextunnel/config#other-vpns">Other VPNs</a>.
                </>,
              ],
            ]}
          />
          <p>
            A route works only when it is on both sides: a client sends a server
            only what its destination for that server routes, and the server
            accepts only what is on its own lists (see{" "}
            <a href="/flextunnel/config#routing">Routing</a>). To leave the
            choice to the clients, allow everything:
          </p>
          <CodeBlock
            code={`routed_domains = ["*"]
routed_cidrs   = ["0.0.0.0/0", "::/0"]`}
          />
          <p>
            Unknown settings are an error at startup. Paths take <code>~</code>,
            and relative paths are resolved against the directory the server is
            started from, not the config file's, so under a service manager use{" "}
            <code>~/</code> or absolute paths. The annotated{" "}
            <a href={`${REPO}/blob/main/server.toml.example`}>
              <code>server.toml.example</code>
            </a>{" "}
            has every setting.
          </p>
        </>
      ),
    },
    {
      id: "start",
      title: "Start the server",
      body: (
        <>
          <CodeBlock code="flextunnel server start -c server.toml" />
          <p>
            Or keep the config at <code>~/.config/flextunnel/server.toml</code>{" "}
            and start with <code>--default-config</code>. Command-line flags
            such as <code>--authorized-clients-file</code> override the file.
          </p>
          <p>
            On startup the server logs its endpoint ID and key fingerprint, then
            a destination table a client can paste into its config, filling in
            the name:
          </p>
          <CodeBlock
            code={`flextunnel server Node ID: SERVER_ENDPOINT_ID
flextunnel server key fingerprint: SHA384:…
Clients reach this server with a destination in their config:
    [[destinations]]
    name = "<a name for this machine: one DNS label, e.g. machine1>"
    server_node_id = "SERVER_ENDPOINT_ID"
    server_fingerprint = "SHA384:…"`}
            noCopy
          />
          <p>
            Give the endpoint ID and the fingerprint to each client over a
            channel you trust: a client checks the server against the
            fingerprint it was given, never against one the connection offers.
            The client picks the <code>name</code>, and adds{" "}
            <code>routed_domains</code> and <code>routed_cidrs</code> of its own
            for what it wants sent here (see{" "}
            <a href="/flextunnel/cli#start-client">Start a client</a>). The
            recording shows the whole exchange between two Linux hosts.
          </p>
          <TerminalDemo demo={demo} />
          <p>
            The server runs in the foreground until <kbd>Ctrl</kbd>+<kbd>C</kbd>{" "}
            or <code>SIGTERM</code>. One server runs per identity key and user:
            servers with different keys can run side by side, while a second
            start of the same key is refused with{" "}
            <code>
              Another flextunnel server with this identity (…) is already
              running
            </code>
            . To keep it running across reboots, see{" "}
            <a href="#service">Run it as a service</a>.
          </p>
        </>
      ),
    },
    {
      id: "check",
      title: "Check on the server",
      body: (
        <>
          <p>
            The server's log says who connects. Each client shows up by its
            endpoint ID, and a client whose key is not authorized is turned
            away:
          </p>
          <CodeBlock
            code={`New connection from CLIENT_ENDPOINT_ID
Client CLIENT_ENDPOINT_ID authenticated

Rejecting CLIENT_ENDPOINT_ID: public-key authentication failed`}
            noCopy
          />
          <p>
            A request for a target off the server's lists is logged as{" "}
            <code>Tunnel request rejected by routed-set whitelist</code>, and
            the client gets a "connection not allowed" error. Set{" "}
            <code>RUST_LOG=flextunnel=debug</code> for more detail.
          </p>
          <p>
            From any authorized client, the server's own status page shows its
            release and protocol, its routed lists, its host aliases and its
            duplicate-ID blocklist. Fetching it connects to the server:
          </p>
          <CodeBlock
            code="curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/servers/office/status.txt"
            wrap
          />
          <p>
            Here <code>office</code> is the client's name for this server, and{" "}
            <code>status.json</code> gives the same for scripts. The client's
            own page, <code>http://flextunnel.internal/</code>, flags any of its
            routes the server does not allow (see{" "}
            <a href="/flextunnel/cli#status-pages">Status pages</a>).
          </p>
        </>
      ),
    },
    {
      id: "service",
      title: "Run it as a service",
      body: (
        <>
          <p>
            Keep the config and the three files together in{" "}
            <code>~/.config/flextunnel</code> and refer to them with{" "}
            <code>~/</code> paths, so one config works from any directory, under
            any service manager, and in the container:
          </p>
          <CodeBlock
            title="~/.config/flextunnel/server.toml"
            code={`secret_file             = "~/.config/flextunnel/server.key"
auth_key_file           = "~/.config/flextunnel/server-auth.key"
authorized_clients_file = "~/.config/flextunnel/authorized_clients"
routed_domains          = ["*.corp.example"]`}
          />
          <h3 id="systemd">systemd</h3>
          <p>
            A user unit runs the server as you, with no root. Adjust the path to{" "}
            <code>flextunnel</code> if yours differs:
          </p>
          <CodeBlock
            title="~/.config/systemd/user/flextunnel-server.service"
            code={`[Unit]
Description=flextunnel server

[Service]
ExecStart=%h/.local/bin/flextunnel server start --default-config
Restart=on-failure
RestartSec=5

[Install]
WantedBy=default.target`}
          />
          <p>
            Enable it, and let it start at boot and keep running after you log
            out:
          </p>
          <CodeBlock
            code={`systemctl --user daemon-reload
systemctl --user enable --now flextunnel-server
loginctl enable-linger "$USER"

systemctl --user restart flextunnel-server       # after editing the config or authorized_clients
journalctl --user -u flextunnel-server -f        # follow its log`}
          />
          <p>
            To run it under a dedicated account instead, give that account the{" "}
            <code>~/.config/flextunnel</code> directory and the binary, and set
            up the same unit while logged in as it.
          </p>
          <h3 id="container">In a container</h3>
          <p>
            The image at <code>ghcr.io/flexaccessdev/flextunnel</code> has{" "}
            <code>flextunnel</code> as its entrypoint and runs as root, whose
            home is <code>/root</code>. Mount the directory holding{" "}
            <code>server.toml</code> and its files at{" "}
            <code>/root/.config/flextunnel</code>, and the <code>~/</code> paths
            above work unchanged:
          </p>
          <CodeBlock
            code={`docker run -d --name flextunnel-server --restart unless-stopped \\
  -v "$HOME/.config/flextunnel:/root/.config/flextunnel" \\
  ghcr.io/flexaccessdev/flextunnel server start --default-config

docker logs -f flextunnel-server`}
          />
          <p>
            The mount also keeps the duplicate-ID blocklist across container
            restarts. Hosts the server reaches for clients are reached from the
            container's network, so a target on the host's own loopback needs{" "}
            <code>--network host</code>. To reach the services of a Compose
            project or a Kubernetes cluster by their own names, see{" "}
            <a href="/flextunnel/containers">
              Reach services in Docker and Kubernetes
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "relays",
      title: "Relays",
      body: (
        <>
          <p>
            A client finds the server by endpoint ID, then iroh hole-punches a
            direct path when it can and falls back to a relay when it cannot.
            Traffic stays end-to-end encrypted, so a relay cannot read it. With
            no relay settings, both ends use the public iroh relays. How relays
            work, for both tools, is in <a href="/relays">Relays</a>.
          </p>
          <h3 id="custom-relays">Relays of your own</h3>
          <p>
            Set <code>relay_urls</code> and the server uses only those relays,
            with public address lookup off: its clients find it through the
            relays instead. One is enough; with two or more, a server that loses
            its relay for a minute moves to another in place.{" "}
            <strong>Configure every client with the same relays</strong>, for
            this server's destination or for the whole client (see{" "}
            <a href="/flextunnel/config#relays">Relays</a>). To run one, see{" "}
            <a href="/relays/self-hosting">Self-host a relay</a>.
          </p>
          <CodeBlock
            title="server.toml"
            code={`relay_urls = ["https://relay.example.com"]
# relay_auth_token = "your-shared-relay-token"
# relay_quic_addr_discovery = false`}
          />
          <ul>
            <li>
              <code>relay_auth_token</code>: a{" "}
              <a href="/relays#relay-token">shared relay token</a>, the same on
              the server, its clients and the relays. With a token set, every
              relay URL must be <code>https://</code> or <code>wss://</code>, or{" "}
              <code>http://</code> or <code>ws://</code> on this machine, or the
              server refuses to start.
            </li>
            <li>
              <code>relay_quic_addr_discovery = false</code> for relays behind a
              Cloudflare Tunnel or another HTTP-only front (see{" "}
              <a href="/relays#quic-address-discovery">
                QUIC address discovery
              </a>
              ). It is local to the server and need not match the clients'.
            </li>
            <li>
              An HTTPS relay needs{" "}
              <a href="/relays#relay-tls">post-quantum TLS</a>.
            </li>
          </ul>
          <h3 id="relay-on-this-machine">A relay on the server's machine</h3>
          <p>
            Where a relay is the only path and no machine on a public address
            can host one, run the relay on the server's own machine behind a{" "}
            <a href="/relays/self-hosting#cloudflare-tunnel">
              Cloudflare Tunnel
            </a>
            . The server dials it at <code>localhost</code>, clients at the
            tunnel's <code>https://</code> address, and both send the same token
            (see{" "}
            <a href="/relays#relay-on-this-machine">
              A relay on the server's machine
            </a>
            ).
          </p>
          <CodeBlock
            title="server.toml"
            code={`relay_urls                = ["http://localhost:3340"]
relay_auth_token          = "shared-relay-secret"
relay_quic_addr_discovery = false`}
          />
          <CodeBlock
            title="client.toml"
            code={`relay_urls                = ["https://relay.example.com"]
relay_auth_token          = "shared-relay-secret"
relay_quic_addr_discovery = false`}
          />
          <p>
            On macOS or Windows, the desktop app's server settings take the same
            values (see <a href="/flextunnel/desktop">the desktop guide</a>).
          </p>
        </>
      ),
    },
    {
      id: "udp-buffers",
      title: "Faster on Linux",
      body: (
        <>
          <p>
            Linux's default UDP buffer limit is too small for fast transfers.
            Raise it on the server and on Linux clients, then restart
            flextunnel:
          </p>
          <CodeBlock
            code={`sudo sysctl -w net.core.rmem_max=7500000 net.core.wmem_max=7500000

# keep it across reboots
printf 'net.core.rmem_max=7500000\\nnet.core.wmem_max=7500000\\n' | sudo tee /etc/sysctl.d/90-udp-buffers.conf`}
          />
        </>
      ),
    },
    {
      id: "security",
      title: "What protects the connection",
      body: (
        <ConnectionSecurity
          authorizedClients={
            <>
              its <code>authorized_clients_file</code>, or its{" "}
              <code>expiring_clients_db</code> on a server whose clients each
              have an end date
            </>
          }
        />
      ),
    },
    {
      id: "trust",
      title: "What an authorized client can do",
      body: (
        <>
          <p>
            flextunnel is for trusted clients. Every authorized client can reach
            every target on the server's lists and, unless{" "}
            <code>allow_implicit_loopback = false</code>, the server machine's{" "}
            <code>localhost</code> on any port; there are no per-client
            permissions. For different sets of clients with different reach, run
            a server per set, each with its own identity key and config.
          </p>
          <p>
            That setting turns off only the built-in{" "}
            <code>&lt;name&gt;.localhost.flextunnel.internal</code> route.
            Loopback that the lists name themselves, as{" "}
            <code>routed_cidrs</code> with <code>127.0.0.0/8</code> or a host
            alias to <code>localhost</code> do, stays reachable.
          </p>
          <p>
            The server checks the requested name against its lists, then
            resolves it and connects from its own network. It does not filter
            the addresses a name resolves to, so an allowed name that points
            somewhere unexpected is still reached; use the host's firewall to
            limit where the server itself can connect.
          </p>
        </>
      ),
    },
    {
      id: "reconnects",
      title: "Restarts and duplicate IDs",
      body: (
        <>
          <p>
            Clients connect on demand and reconnect on their own, so the server
            can be restarted, upgraded, or started after its clients: a client
            redials on its next request (see{" "}
            <a href="/flextunnel/config#connection-lifecycle">
              Connection lifecycle
            </a>
            ). Restart the server after any change to its config or{" "}
            <code>authorized_clients</code>; neither is reloaded while it runs.
            The <a href="#expiring-clients">expiring-clients database</a> is
            read at every check instead, so its changes need no restart.
          </p>
          <p>
            Two servers must never share an identity key, nor two clients one
            endpoint ID. A server that detects a duplicate records it in{" "}
            <code>~/.config/flextunnel/blocklist.json</code>, and will not start
            while its own ID is listed. Stop the other copy, then delete the
            entry.
          </p>
          <Callout title="Moving a server">
            <p>
              To move a server to another machine without touching its clients,
              copy the config, both key files and{" "}
              <code>authorized_clients</code> to the new machine and check the
              paths in the config. Then stop the old server for good before
              starting the new one: two running copies of one identity trip the
              duplicate-ID check. Clients keep the same endpoint ID and
              fingerprint.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "upgrades",
      title: "Upgrade both ends together",
      body: (
        <>
          <p>
            A client and a server connect when they speak the same protocol
            version, even when their release numbers differ. To see which
            protocol each end speaks, run <code>flextunnel --version</code> on
            the server and on any CLI client. It prints the release and the
            protocol, as in <code>flextunnel X.Y.Z (protocol N)</code>; the
            server's status page shows the same. The desktop app shows it in its
            footer, and the iOS and Android apps after the core version, as in{" "}
            <code>core X.Y.Z · protocol N</code>.
          </p>
          <p>When an upgrade changes the protocol version:</p>
          <Steps>
            <li>Upgrade the server and every client.</li>
            <li>
              Compare your configs with the current{" "}
              <a href={`${REPO}/blob/main/server.toml.example`}>server</a> and{" "}
              <a href={`${REPO}/blob/main/client.toml.example`}>client</a>{" "}
              examples, since unknown or removed settings are rejected at
              startup.
            </li>
            <li>
              Keep the server's identity and authentication keys, so clients
              keep the same endpoint ID and fingerprint.
            </li>
          </Steps>
        </>
      ),
    },
    {
      id: "reference",
      title: "Command reference",
      body: (
        <>
          <Table
            head={["Command", "What it does"]}
            rows={[
              [
                <code>flextunnel server start</code>,
                <>
                  Start the server from <code>-c, --config FILE</code>, or from{" "}
                  <code>~/.config/flextunnel/server.toml</code> with{" "}
                  <code>--default-config</code>. Flags override the file; all of
                  them are in{" "}
                  <a href="/flextunnel/config#server-start">server start</a>.
                </>,
              ],
              [
                <code>flextunnel server start --quick</code>,
                <>
                  A throwaway server for one client, with keys made for the
                  session. See{" "}
                  <a href="/flextunnel/cli#quick">A quick throwaway tunnel</a>.
                </>,
              ],
              [
                <code>flextunnel server clients</code>,
                <>
                  <code>add</code>, <code>set-expiry</code>, <code>list</code>{" "}
                  and <code>remove</code> the clients of a running server whose
                  clients expire (beta), named with{" "}
                  <code>--server ENDPOINT_ID</code>. See{" "}
                  <a href="#expiring-clients">
                    Or give every client an end date (beta)
                  </a>
                  .
                </>,
              ],
              [
                <code>flextunnel generate-iroh-key</code>,
                <>
                  <code>-o FILE</code> writes a new identity key and prints its
                  endpoint ID. <code>--force</code> overwrites an existing file;{" "}
                  <code>--json</code>.
                </>,
              ],
              [
                <code>flextunnel show-iroh-id</code>,
                <>
                  <code>--secret-file FILE</code>, or <code>-c FILE</code> /{" "}
                  <code>--default-config</code> to read a server config's{" "}
                  <code>secret_file</code>, prints the endpoint ID.{" "}
                  <code>--json</code>.
                </>,
              ],
              [
                <code>flexaccess-keys generate-server-key</code>,
                <>
                  <code>-o FILE</code> writes a new authentication key for the
                  server. <code>--force</code> overwrites an existing file;{" "}
                  <code>--json</code>.
                </>,
              ],
              [
                <code>flexaccess-keys show-server-key</code>,
                <>
                  <code>--private-key-file FILE</code> prints the fingerprint
                  clients pin, which the server also logs at startup.{" "}
                  <code>--json</code>.
                </>,
              ],
              [
                <code>flexaccess-keys show-client-key</code>,
                <>
                  <code>--private-key-file FILE</code>, run on a client, prints
                  its key's <code>mldsa87-id:…</code> public key ID, for{" "}
                  <code>authorized_clients</code>. <code>--json</code>.
                </>,
              ],
            ]}
          />
          <h3 id="files">Files</h3>
          <Table
            head={["Path", "What it is"]}
            rows={[
              [
                <code>~/.config/flextunnel/server.toml</code>,
                <>
                  The config <code>--default-config</code> loads.
                </>,
              ],
              [
                <code>~/.config/flextunnel/blocklist.json</code>,
                <>The duplicate-ID blocklist. Fixed; not configurable.</>,
              ],
              [
                <code>~/.config/flextunnel/server-&lt;id&gt;.lock</code>,
                <>
                  Held while a server with that identity runs; released when it
                  exits, so a leftover file is harmless.
                </>,
              ],
            ]}
          />
          <p>
            Logs go to stderr at <code>info</code>; set <code>RUST_LOG</code> to
            change that, as in <code>RUST_LOG=flextunnel=debug</code>. The
            design is in the{" "}
            <a href={`${REPO}/blob/main/docs/architecture.md`}>
              architecture notes
            </a>
            .
          </p>
        </>
      ),
    },
  ],
};

export default text;
