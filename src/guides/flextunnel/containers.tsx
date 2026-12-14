import { Boxes, Container, Laptop, Waypoints } from "lucide-react";
import { CodeBlock } from "../../components/code-block";
import { FlowDiagram } from "../../components/diagrams";
import type { GuideText } from "../types";
import { Callout, Table } from "../visuals";

const TUNNEL_RS = "https://github.com/flexaccessdev/tunnel-rs";

const text: GuideText = {
  intro: (
    <>
      Services in a Compose project or a Kubernetes cluster usually publish
      nothing outside it. A flextunnel server placed inside that network reaches
      them by the names the containers use among themselves, and your client
      reaches the server by its endpoint ID: no published port, no ingress, and
      no cluster credentials on the client. This guide runs a server in a Docker
      network and in a cluster. Its keys, config and authorized clients are the
      ones in <a href="/flextunnel/server">Set up a server on Linux</a>; this
      page covers what differs in a container. For the other direction, a job in
      a container that needs a private service elsewhere, see{" "}
      <a href="/flextunnel/from-containers">
        Reach private services from a container
      </a>
      .
    </>
  ),
  sections: [
    {
      id: "where",
      title: "Where the server goes",
      body: (
        <>
          <p>
            A flextunnel server resolves names and opens TCP connections from
            wherever it runs. So put it where the services are already
            reachable:
          </p>
          <Table
            head={["To reach…", "Run the server…", "Clients ask for…"]}
            rows={[
              [
                <>
                  ports published on the Docker host's loopback (
                  <code>-p 127.0.0.1:8080:80</code>)
                </>,
                <>
                  on the host itself, or in a container with{" "}
                  <code>--network host</code>
                </>,
                <code>NAME.localhost.flextunnel.internal:8080</code>,
              ],
              [
                "the services of a Compose project, published or not",
                <>
                  as one more service in that project (
                  <a href="#docker">Docker and Compose</a>)
                </>,
                <>
                  the service names: <code>web</code>, <code>db</code>
                </>,
              ],
              [
                "Services and pods in a Kubernetes cluster",
                <>
                  as a pod in the cluster (<a href="#kubernetes">Kubernetes</a>)
                </>,
                <code>SERVICE.NAMESPACE.svc.cluster.local</code>,
              ],
            ]}
          />
          <FlowDiagram
            label="Your app asks the flextunnel client for a service by its cluster name. The client carries the request over QUIC to the flextunnel server, a pod in the cluster, which checks its allowlist, resolves the name with the cluster's DNS and connects to the service."
            items={[
              {
                kind: "node",
                icon: Laptop,
                title: "your app",
                sub: "proxy or forward",
              },
              { kind: "link", label: "TCP" },
              {
                kind: "node",
                icon: Waypoints,
                title: "flextunnel client",
                sub: "your device",
                accent: true,
              },
              { kind: "link", label: "QUIC", style: "tunnel" },
              {
                kind: "node",
                icon: Container,
                title: "flextunnel server",
                sub: "a pod · cluster DNS",
              },
              { kind: "link", label: "TCP" },
              {
                kind: "node",
                icon: Boxes,
                title: "a Service",
                sub: "no port published",
              },
            ]}
          />
          <p>
            <code>NAME</code> is the name the client gives this server as a
            destination. The server only dials out, so nothing has to be opened
            for it: no published port, no Service, no Ingress. The connection to
            a client goes direct when a path through the NATs between them can
            be found, and through a relay when it can't (see{" "}
            <a href="/flextunnel/server#relays">Relays and address lookup</a>).
          </p>
        </>
      ),
    },
    {
      id: "keys",
      title: "Make the server's files",
      body: (
        <>
          <p>
            A containerized server needs the same four files as any other: its
            identity key, its authentication key, the authorized clients and the
            config. Make them on your own machine and hand them to the
            container. The image holds <code>flextunnel</code> but not{" "}
            <a href="/keys">flexaccess-keys</a>, so install both there first (
            <a href="/flextunnel/server#install">Install</a>).
          </p>
          <CodeBlock
            code={`mkdir flextunnel && cd flextunnel

flextunnel generate-iroh-key -o server.key            # prints the endpoint ID
flexaccess-keys generate-server-key -o server-auth.key
flexaccess-keys show-server-key --private-key-file server-auth.key
#   → SHA384:…  the fingerprint clients pin`}
          />
          <p>
            Then list each client's public key ID in{" "}
            <code>authorized_clients</code>, one <code>mldsa87-id:…</code> line
            per client (<a href="/flextunnel/server#authorize-clients">how</a>).
            A server reads its config and that file only at startup, so restart
            the container or the pod after changing either.
          </p>
        </>
      ),
    },
    {
      id: "docker",
      title: "Docker and Compose",
      body: (
        <>
          <p>
            Add the server to the project whose services it should reach. It
            joins the project's network, where Docker's DNS answers for the
            service names. Mount the directory you just made at{" "}
            <code>/root/.config/flextunnel</code>, the config directory of the
            image's user. The project here is a small example, with a web server
            and a database that publish no ports:
          </p>
          <CodeBlock
            title="compose.yaml"
            code={`services:
  web:
    image: nginx
  db:
    image: postgres
    environment:
      POSTGRES_PASSWORD: demo-only   # for this example only; use a secret of your own

  flextunnel:
    image: ghcr.io/flexaccessdev/flextunnel:vX.Y.Z
    command: ["server", "start", "--default-config"]
    volumes:
      - ./flextunnel:/root/.config/flextunnel
    restart: unless-stopped`}
          />
          <p>
            List the service names clients may reach. A name with no dot is fine
            as an exact entry:
          </p>
          <CodeBlock
            title="flextunnel/server.toml"
            code={`secret_file             = "~/.config/flextunnel/server.key"
auth_key_file           = "~/.config/flextunnel/server-auth.key"
authorized_clients_file = "~/.config/flextunnel/authorized_clients"
routed_domains          = ["web", "db"]`}
          />
          <CodeBlock
            code={`docker compose up -d
docker compose logs flextunnel     # the endpoint ID and fingerprint, to give to clients`}
          />
          <Callout kind="warn" title="One container per identity key">
            <p>
              Two servers must never run with one identity key. Run exactly one
              container with these files: don't scale the service with{" "}
              <code>docker compose up --scale flextunnel=2</code> or{" "}
              <code>deploy.replicas</code>, and don't copy the directory to a
              second project or host and start it there too. To reach the
              services of several projects, attach this one server to each
              project's network (
              <a href="#docker-networks">Other projects and the host</a>). For a
              second server, make new keys for it.
            </p>
          </Callout>
          <h3 id="docker-client">Connect to the project from a client</h3>
          <p>
            On the client, send the same two names to this server, and forward a
            local port to the database, since <code>psql</code> speaks no proxy:
          </p>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080
auth_key_file = "~/.config/flextunnel/client.key"

[[destinations]]
name               = "shop"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["web", "db"]

[[forwards]]
local_port  = 15432
remote_host = "db"
remote_port = 5432`}
          />
          <CodeBlock
            code={`flextunnel client start -c client.toml

curl -x socks5h://127.0.0.1:1080 http://web/
PGPASSWORD=demo-only psql -h localhost -p 15432 -U postgres -c 'select version()'`}
          />
          <p>
            The password is the one the example gave the database. flextunnel
            carries the connection and leaves the database's own login as it is.
          </p>
          <p>
            Replace <code>vX.Y.Z</code> with a release tag. The image is built
            for amd64 and arm64, and a pinned tag keeps the server on the
            protocol version your clients speak (see{" "}
            <a href="/flextunnel/server#upgrades">Upgrade both ends together</a>
            ).
          </p>
          <h3 id="docker-names">Names of your own</h3>
          <p>
            Bare names like <code>db</code> are easy to collide with: a client
            gives each rule to one destination only. A{" "}
            <a href="/flextunnel/config#host-aliases">host alias</a> gives a
            service a longer name that exists only on this server, and its
            target can be the service name:
          </p>
          <CodeBlock
            title="flextunnel/server.toml"
            code={`routed_domains = ["*.shop.internal"]

[host_aliases]
"web.shop.internal" = "web"
"db.shop.internal"  = "db"`}
          />
          <h3 id="docker-networks">Other projects and the host</h3>
          <ul>
            <li>
              <strong>Several projects.</strong> Attach the server's service to
              each project's network, declared under <code>networks:</code> with{" "}
              <code>external: true</code>, and it resolves the services of all
              of them.
            </li>
            <li>
              <strong>The host's own loopback.</strong> With{" "}
              <code>network_mode: host</code> the server shares the host's
              network: ports the host or other containers bind to{" "}
              <code>127.0.0.1</code> are reached at{" "}
              <code>NAME.localhost.flextunnel.internal</code> with no routing
              config, but Compose service names no longer resolve.
            </li>
            <li>
              <strong>By address.</strong> To allow container IPs, list the
              network's subnet in <code>routed_cidrs</code>;{" "}
              <code>docker network inspect</code> shows it.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "kubernetes",
      title: "Kubernetes",
      body: (
        <>
          <p>
            In a cluster the two keys go in a Secret, and the config and the
            authorized clients in a ConfigMap. Create the Secret from the files
            you made:
          </p>
          <CodeBlock
            code={`kubectl create secret generic flextunnel-keys \\
  --from-file=server.key --from-file=server-auth.key`}
          />
          <CodeBlock
            title="flextunnel.yaml"
            code={`apiVersion: v1
kind: ConfigMap
metadata:
  name: flextunnel
data:
  server.toml: |
    secret_file             = "/keys/server.key"
    auth_key_file           = "/keys/server-auth.key"
    authorized_clients_file = "/etc/flextunnel/authorized_clients"
    routed_domains          = ["*.svc.cluster.local"]
  authorized_clients: |
    mldsa87-id:AAAA...  alice laptop
    mldsa87-id:BBBB...  alice phone
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: flextunnel
spec:
  replicas: 1          # never more: one server per identity key
  strategy:
    type: Recreate     # stop the old pod before starting the new one
  selector:
    matchLabels:
      app: flextunnel
  template:
    metadata:
      labels:
        app: flextunnel
    spec:
      containers:
        - name: flextunnel
          image: ghcr.io/flexaccessdev/flextunnel:vX.Y.Z
          args: ["server", "start", "--config", "/etc/flextunnel/server.toml"]
          volumeMounts:
            - name: config
              mountPath: /etc/flextunnel
              readOnly: true
            - name: keys
              mountPath: /keys
              readOnly: true
      volumes:
        - name: config
          configMap:
            name: flextunnel
        - name: keys
          secret:
            secretName: flextunnel-keys`}
          />
          <CodeBlock
            code={`kubectl apply -f flextunnel.yaml
kubectl logs deploy/flextunnel                # the endpoint ID and fingerprint
kubectl rollout restart deploy/flextunnel     # after editing the ConfigMap`}
          />
          <Callout kind="warn" title="One pod per identity key">
            <p>
              Two servers must never run with one identity key. The endpoint ID
              would then name two servers, and a client could reach either one.
              When a client notices this, the server stops and will not start
              again until you clear the conflict (see{" "}
              <a href="/flextunnel/server#reconnects">
                Restarts and duplicate IDs
              </a>
              ). In a cluster, each of these runs a second server with the same
              key:
            </p>
            <ul>
              <li>
                <code>replicas: 2</code> or more, a{" "}
                <code>kubectl scale deploy/flextunnel --replicas=2</code>, or a
                HorizontalPodAutoscaler on the Deployment.
              </li>
              <li>
                The default <code>RollingUpdate</code> strategy, which starts
                the new pod before it stops the old one. <code>Recreate</code>{" "}
                stops the old one first, and clients redial on their next
                request.
              </li>
              <li>A DaemonSet, which runs a pod on every node.</li>
              <li>
                The same <code>flextunnel-keys</code> Secret used by a second
                Deployment, or created in another namespace or cluster.
              </li>
            </ul>
            <p>
              To run more servers, such as one per namespace or per group of
              clients, make new keys for each one and give it its own Secret and
              Deployment. To check that only one pod is running:
            </p>
            <CodeBlock
              code={`kubectl get deploy flextunnel -o jsonpath='{.spec.replicas} {.spec.strategy.type}{"\\n"}'
#   → 1 Recreate
kubectl get pods -l app=flextunnel    # one pod`}
            />
          </Callout>
          <ul>
            <li>
              <strong>Names.</strong> The server resolves with the cluster's
              DNS, so clients ask for a Service by its full name, such as{" "}
              <code>grafana.monitoring.svc.cluster.local</code>, and the pods of
              a headless Service by theirs. <code>*.svc.cluster.local</code>{" "}
              allows every Service in every namespace; to allow one namespace,
              list <code>*.monitoring.svc.cluster.local</code> instead. If your
              cluster's DNS domain is not <code>cluster.local</code>, use yours.
            </li>
            <li>
              <strong>Addresses.</strong> To allow ClusterIPs or pod IPs as
              well, add the cluster's Service or pod range to{" "}
              <code>routed_cidrs</code>.
            </li>
            <li>
              <strong>The node's loopback.</strong> A pod has its own loopback,
              with nothing on it. To reach ports bound to a node's{" "}
              <code>127.0.0.1</code>, run the pod with{" "}
              <code>hostNetwork: true</code> and{" "}
              <code>dnsPolicy: ClusterFirstWithHostNet</code>, which keeps
              cluster names resolving, and pin it to that node.
            </li>
            <li>
              <strong>NetworkPolicy.</strong> The server connects from its own
              pod, so policies that select that pod decide where it can go. That
              is the place to limit it beyond its routed lists.
            </li>
            <li>
              <strong>A read-only root filesystem.</strong> The server keeps a
              lock and its duplicate-ID blocklist in{" "}
              <code>$HOME/.config/flextunnel</code>. If the container's
              filesystem is read-only, point <code>HOME</code> at a writable
              volume.
            </li>
          </ul>
          <h3 id="kubernetes-client">Connect to the cluster from a client</h3>
          <p>
            On the client, the server in the cluster is a destination like any
            other. Send it the same names the server allows. Grafana and
            Postgres stand in for your own Services here:
          </p>
          <CodeBlock
            title="client.toml"
            code={`socks_port    = 1080
auth_key_file = "~/.config/flextunnel/client.key"

[[destinations]]
name               = "cluster"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["*.svc.cluster.local"]

# A database client with no proxy support connects to localhost:15432.
[[forwards]]
local_port  = 15432
remote_host = "postgres.db.svc.cluster.local"
remote_port = 5432`}
          />
          <CodeBlock
            code={`flextunnel client start -c client.toml

curl -x socks5h://127.0.0.1:1080 http://grafana.monitoring.svc.cluster.local:3000/
psql -h localhost -p 15432 -U app`}
          />
          <h3 id="kubectl">kubectl without exposing the API server</h3>
          <p>
            Inside a cluster the API server answers at{" "}
            <code>kubernetes.default.svc.cluster.local</code>, which the routes
            above already cover. Point a kubeconfig at that name through the
            client's proxy, and the API server needs no address outside the
            cluster:
          </p>
          <CodeBlock
            title="kubeconfig (excerpt)"
            code={`clusters:
- cluster:
    server: https://kubernetes.default.svc.cluster.local
    proxy-url: socks5://127.0.0.1:1080
    certificate-authority-data: LS0tLS1C…  # shortened
  name: cluster`}
          />
          <p>
            The API server's certificate normally lists that name. If yours does
            not, set <code>tls-server-name</code> to one it does. More in the{" "}
            <a href="/flextunnel/proxy#kubectl">kubectl recipe</a>.
          </p>
        </>
      ),
    },
    {
      id: "apps",
      title: "From the apps and other tools",
      body: (
        <>
          <p>
            The client examples above use the command line. The{" "}
            <a href="/flextunnel/desktop">desktop</a>,{" "}
            <a href="/flextunnel/ios">iOS</a> and{" "}
            <a href="/flextunnel/android">Android</a> apps take the same
            destination, for a Compose project or a cluster alike, and can fill
            its routes from the server. Recipes for browsers, git and other
            tools are in{" "}
            <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
          </p>
        </>
      ),
    },
    {
      id: "udp",
      title: "UDP services",
      body: (
        <>
          <p>
            flextunnel carries TCP only, and <code>kubectl port-forward</code>{" "}
            forwards no UDP either. So a UDP service in the cluster or the
            Compose network, such as a DNS server, a game server or WireGuard,
            needs another tool.
          </p>
          <Callout title="Forwarding a UDP port: tunnel-rs">
            <p>
              <a href={TUNNEL_RS}>tunnel-rs</a> forwards single UDP and TCP
              ports over the same QUIC transport, with the same{" "}
              <a href="/keys">flexaccess-keys</a> authentication and no root on
              either end. Its server runs in a Compose network or a cluster the
              way this one does, and its{" "}
              <a href={`${TUNNEL_RS}/tree/main/container-deploy`}>
                container-deploy
              </a>{" "}
              folder has a Compose file and a Kubernetes manifest. The two
              servers can run side by side.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "trust",
      title: "What an authorized client can reach",
      body: (
        <>
          <p>
            Every authorized client reaches everything on the server's lists;
            there are no per-client permissions. In a cluster that makes the
            lists worth keeping short:
          </p>
          <ul>
            <li>
              Allow the namespaces people need rather than{" "}
              <code>*.svc.cluster.local</code>, which includes the API server
              and every system Service.
            </li>
            <li>
              For groups with different reach, run one server per group, each
              with its own keys, config and Deployment name.
            </li>
            <li>
              The server checks the requested name, not the address it resolves
              to. A NetworkPolicy on the server's pod, or the Docker network it
              is attached to, bounds where it can connect at all.
            </li>
          </ul>
          <p>
            More in{" "}
            <a href="/flextunnel/server#trust">
              What an authorized client can do
            </a>
            .
          </p>
        </>
      ),
    },
    {
      id: "troubleshooting",
      title: "If a request fails",
      body: (
        <>
          <p>
            Ask the client what it sees. Its status page lists every route and
            whether the server allows it, and the server's own page lists what
            that server accepts:
          </p>
          <CodeBlock
            code={`curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/status.txt
curl -sS -x socks5h://127.0.0.1:1080 http://flextunnel.internal/servers/cluster/status.txt`}
          />
          <Table
            head={["What you see", "What to check"]}
            rows={[
              [
                "“connection not allowed”",
                <>
                  The name is not on the server's <code>routed_domains</code>.
                  The server logs{" "}
                  <code>Tunnel request rejected by routed-set whitelist</code>;
                  add the name and restart the server.
                </>,
              ],
              [
                "The request goes out from your own machine",
                <>
                  The name is not on the destination's routes in the client's
                  config, so the client connected it directly.
                </>,
              ],
              [
                "The name does not resolve",
                <>
                  Use the full name. A short one such as{" "}
                  <code>grafana.monitoring</code> matches no{" "}
                  <code>*.svc.cluster.local</code> rule, so the client tries it
                  directly. A Compose name resolves only on a network the server
                  is attached to.
                </>,
              ],
              [
                "The client never connects",
                <>
                  Read the server's log with <code>kubectl logs</code> or{" "}
                  <code>docker compose logs</code>: a client whose key is not in{" "}
                  <code>authorized_clients</code> is turned away there, and a
                  server that failed to start says why.
                </>,
              ],
              [
                <>
                  The server stops with{" "}
                  <code>this server id was detected as a duplicate</code>
                </>,
                <>
                  Another server runs with the same identity key: a second pod
                  or container, or a copy of the keys somewhere else. Stop it,
                  then clear the conflict as{" "}
                  <a href="/flextunnel/server#reconnects">
                    Restarts and duplicate IDs
                  </a>{" "}
                  describes.
                </>,
              ],
            ]}
          />
        </>
      ),
    },
  ],
};

export default text;
