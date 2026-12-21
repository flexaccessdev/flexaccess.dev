import { Container, Database, Server, Waypoints } from "lucide-react";
import { CodeBlock } from "../../components/code-block";
import { FlowDiagram } from "../../components/diagrams";
import type { GuideText } from "../types";
import { Callout, Steps, Table } from "../visuals";

const REPO = "https://github.com/flexaccessdev/flextunnel";
const MODAL_EXAMPLE =
  "https://github.com/flexaccessdev/flextunnel-modal-example";

const text: GuideText = {
  intro: (
    <>
      A container is often the one place a VPN cannot go. It has no TUN device
      and no <code>NET_ADMIN</code> capability to make one, and on a serverless,
      GPU or CI platform you can ask for neither. flextunnel needs neither: its
      client is one ordinary process that opens a proxy on the container's own
      loopback and dials out. So a job running in someone else's cloud can read
      from a database, an API or a file server that exists only on your home or
      office network. This guide adds the client to an image, gives it a key,
      and starts it beside your job: inside the job's own container, or as a{" "}
      <a href="#sidecar">sidecar</a> where the platform runs one, as Kubernetes
      and Amazon ECS do. It assumes a flextunnel server at the private site:{" "}
      <a href="/flextunnel/server">on Linux</a>, or{" "}
      <a href="/flextunnel/desktop#server">the desktop app</a> on macOS and
      Windows.
    </>
  ),
  sections: [
    {
      id: "requirements",
      title: "What the container needs",
      body: (
        <>
          <Table
            head={["What", "What the client needs"]}
            rows={[
              [
                "Privileges",
                <>
                  None. It runs with every capability dropped, as root or as any
                  other user, with no <code>/dev/net/tun</code>.
                </>,
              ],
              [
                "Network",
                <>
                  Outbound only: HTTPS to a relay, and UDP for a direct path to
                  the server. Where outbound UDP is blocked, the relay carries
                  the connection, still encrypted end to end.
                </>,
              ],
              [
                "Image",
                <>
                  Linux on amd64 or arm64 with glibc 2.28 or newer: Debian,
                  Ubuntu, the RHEL family and the images built on them. The
                  binary is linked against glibc, so it does not run on Alpine's
                  musl.
                </>,
              ],
              [
                "Files",
                <>
                  The binary, a config, the client's key, and a writable{" "}
                  <code>$HOME</code>: the client keeps a lock and a control
                  socket in <code>$HOME/.config/flextunnel</code>.
                </>,
              ],
            ]}
          />
          <FlowDiagram
            label="Inside the container, your job sends requests to the flextunnel client's proxy on 127.0.0.1. The client carries the routed ones over QUIC, outbound, to the flextunnel server at the private site, which connects to the private service."
            items={[
              {
                kind: "node",
                icon: Container,
                title: "your job",
                sub: "http_proxy",
              },
              { kind: "link", label: "TCP" },
              {
                kind: "node",
                icon: Waypoints,
                title: "flextunnel client",
                sub: "same container",
                accent: true,
              },
              { kind: "link", label: "QUIC", style: "tunnel" },
              {
                kind: "node",
                icon: Server,
                title: "flextunnel server",
                sub: "home or office",
              },
              { kind: "link", label: "TCP" },
              {
                kind: "node",
                icon: Database,
                title: "private service",
                sub: "no public address",
              },
            ]}
          />
        </>
      ),
    },
    {
      id: "image",
      title: "Add the client to your image",
      body: (
        <>
          <p>
            The published image carries the binary at{" "}
            <code>/usr/local/bin/flextunnel</code>. Copy it into your own image:
          </p>
          <CodeBlock
            title="Dockerfile"
            code={`FROM debian:stable-slim

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \\
    && rm -rf /var/lib/apt/lists/*

COPY --from=ghcr.io/flexaccessdev/flextunnel:vX.Y.Z /usr/local/bin/flextunnel /usr/local/bin/flextunnel`}
          />
          <p>
            Replace <code>vX.Y.Z</code> with a release tag. A client and a
            server connect when they speak the same protocol version, so pin the
            tag and move it when you upgrade the server (see{" "}
            <a href="/flextunnel/server#upgrades">Upgrade both ends together</a>
            ). Where a build cannot copy from another image, download{" "}
            <code>flextunnel-linux-amd64.gz</code> or{" "}
            <code>flextunnel-linux-arm64.gz</code> from the{" "}
            <a href={`${REPO}/releases`}>releases page</a> and unpack it with{" "}
            <code>gunzip</code>. <code>curl</code> is there only for the start
            script below.
          </p>
        </>
      ),
    },
    {
      id: "key",
      title: "Give the container a key",
      body: (
        <>
          <p>
            The container authenticates like any other client: with a key file
            of its own, whose public key ID the server lists. Make the key on
            your machine with <a href="/keys">flexaccess-keys</a>:
          </p>
          <CodeBlock
            code={`flexaccess-keys generate-client-key -o client.key
flexaccess-keys show-client-key --private-key-file client.key
#   → mldsa87-id:…`}
          />
          <Steps>
            <li>
              Add the <code>mldsa87-id:…</code> line to the server's{" "}
              <code>authorized_clients</code>, with a comment naming the
              workload, and restart the server.
            </li>
            <li>
              Hand <code>client.key</code> to the container as a secret file: a
              read-only mount, a Kubernetes Secret, or your platform's secret
              store. Do not build it into the image.
            </li>
          </Steps>
          <p>
            Give each workload its own key, so that removing one line on the
            server shuts out that workload alone. Copies of one workload can
            share a key: a client is known by its key, and each start gets a
            fresh endpoint ID, so any number of containers run with the same key
            at once.
          </p>
          <p>
            Where a platform offers secrets only as environment variables, store
            the key file's <code>mldsa87-sec:…</code> line and pass it with{" "}
            <code>--auth-key "$FLEXTUNNEL_CLIENT_KEY"</code> in place of{" "}
            <code>auth_key_file</code>.
          </p>
        </>
      ),
    },
    {
      id: "config",
      title: "Write the client config",
      body: (
        <>
          <p>
            Turn on the HTTP proxy, name the server as a destination, and route
            only what the job needs from the private site:
          </p>
          <CodeBlock
            title="client.toml"
            code={`http_port     = 8081
auth_key_file = "/run/secrets/flextunnel-client.key"

[[destinations]]
name               = "office"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["files.corp.example"]`}
          />
          <ul>
            <li>
              The server prints its endpoint ID and key fingerprint at startup.
              The config holds no secret, so it can be built into the image; the
              key stays in its own file.
            </li>
            <li>
              The server must allow the same names in its own{" "}
              <code>routed_domains</code>, or it answers "connection not
              allowed" (see <a href="/flextunnel/config#routing">Routing</a>).
            </li>
            <li>
              Only routed names go through the tunnel. Everything else the job
              asks the proxy for, such as package indexes and model downloads,
              connects directly from the container.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "start",
      title: "Start it beside your job",
      body: (
        <>
          <p>
            This way works everywhere, including platforms that run a single
            container. Where yours runs several per task or pod, the client can
            stay out of your image as a <a href="#sidecar">sidecar</a> instead.
          </p>
          <p>
            The client is a foreground process, so start it in the background,
            wait until its proxy answers, then run the job. The status page it
            is asked for is served by the client itself and connects nowhere:
          </p>
          <CodeBlock
            title="with-flextunnel"
            code={`#!/bin/sh
# Start a flextunnel client, wait for its proxy, then run the job.
set -eu
proxy=http://127.0.0.1:8081

flextunnel client start -c /etc/flextunnel/client.toml &
until curl -fsS -o /dev/null -x "$proxy" http://flextunnel.internal/status.txt 2>/dev/null; do
  kill -0 $! 2>/dev/null || { echo "flextunnel client exited" >&2; exit 1; }
  sleep 0.2
done

export http_proxy="$proxy" https_proxy="$proxy" HTTP_PROXY="$proxy" HTTPS_PROXY="$proxy"
exec "$@"`}
          />
          <CodeBlock
            title="Dockerfile (continued)"
            code={`COPY client.toml /etc/flextunnel/client.toml
COPY --chmod=755 with-flextunnel /usr/local/bin/with-flextunnel
ENTRYPOINT ["with-flextunnel"]`}
          />
          <p>
            Run it with the key mounted, and nothing else: no{" "}
            <code>--privileged</code>, no <code>--cap-add</code>, no device.
          </p>
          <CodeBlock
            code={`docker build -t my-job .

docker run --rm --cap-drop=ALL \\
  -v "$PWD/client.key:/run/secrets/flextunnel-client.key:ro" \\
  my-job curl -sS http://files.corp.example/report.csv`}
          />
          <p>
            Starting the client connects nothing. The first request for a routed
            name dials the server and waits for it, up to 45 seconds; later
            requests reuse the connection, which closes after five idle minutes
            and reopens on the next request (see{" "}
            <a href="/flextunnel/config#connection-lifecycle">
              Connection lifecycle
            </a>
            ).
          </p>
          <Callout title="Running as another user">
            <p>
              A container user with no home directory, or a read-only root
              filesystem, stops the client with{" "}
              <code>Failed to create the lock directory</code>. Set{" "}
              <code>HOME</code> to a directory that user can write, such as{" "}
              <code>-e HOME=/tmp</code>, and make sure it can read the key file.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "use",
      title: "Point the job at the proxy",
      body: (
        <>
          <p>
            Most HTTP clients read the proxy variables the script exports: curl,
            wget, Python's requests and httpx, ffmpeg, git over HTTPS. The proxy
            always receives the hostname, so private names resolve on the server
            and need not resolve in the container. Tools with their own settings
            are in <a href="/flextunnel/proxy">Use the proxy from your apps</a>.
          </p>
          <p>
            For a database driver or anything else that speaks no proxy, add a
            forward. The job then connects to a port on its own loopback:
          </p>
          <CodeBlock
            title="client.toml"
            code={`[[destinations]]
name               = "office"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["files.corp.example", "db.corp.example"]

[[forwards]]
local_port  = 5432
remote_host = "db.corp.example"
remote_port = 5432`}
          />
          <CodeBlock code="DATABASE_URL=postgres://app@127.0.0.1:5432/app" />
          <p>
            With forwards alone, <code>http_port</code> can be left out; wait
            for the forwarded port instead of the status page.
          </p>
        </>
      ),
    },
    {
      id: "sidecar",
      title: "As a sidecar",
      body: (
        <>
          <p>
            Where containers can share a network namespace, as in a Kubernetes
            pod, an Amazon ECS task or a Compose project, the client can run
            from the published image beside an unmodified job. Its listeners
            bind <code>127.0.0.1</code> only, so the job has to share its
            loopback.
          </p>
          <p>
            The client is small enough to sit beside every copy of a job. In a
            quick measurement it held about 10 MB of memory idle and about 22 MB
            with a destination connected, and it uses no CPU to speak of while
            nothing is sent.
          </p>
          <Callout title="These are examples to adapt">
            <p>
              The snippets below show where the client goes and how the job
              finds it. They are not complete deployments: start-up order,
              health checks and what should happen if the client stops are left
              to your platform. In particular, a worker can start before the
              proxy is listening. One that needs a private service in its first
              moments should retry, or wait for the proxy port as the{" "}
              <a href="#start">start script</a> does.
            </p>
          </Callout>
          <h3 id="kubernetes">Kubernetes</h3>
          <p>
            The containers of a pod share one loopback. Put the config in a
            ConfigMap and the key in a Secret (
            <code>
              kubectl create secret generic flextunnel-client-key
              --from-file=client.key
            </code>
            ), with <code>auth_key_file = "/keys/client.key"</code> in the
            config:
          </p>
          <CodeBlock
            title="Deployment (pod spec excerpt)"
            code={`    spec:
      containers:
        - name: worker
          image: registry.example/worker
          env:
            - name: http_proxy
              value: http://127.0.0.1:8081
            - name: https_proxy
              value: http://127.0.0.1:8081
        - name: flextunnel
          image: ghcr.io/flexaccessdev/flextunnel:vX.Y.Z
          args: ["client", "start", "--config", "/etc/flextunnel/client.toml"]
          volumeMounts:
            - name: flextunnel-config
              mountPath: /etc/flextunnel
              readOnly: true
            - name: flextunnel-key
              mountPath: /keys
              readOnly: true
      volumes:
        - name: flextunnel-config
          configMap:
            name: flextunnel-client
        - name: flextunnel-key
          secret:
            secretName: flextunnel-client-key`}
          />
          <p>
            The client asks for nothing in the pod's{" "}
            <code>securityContext</code>. It also runs as a non-root user with
            every capability dropped, as the restricted pod security standard
            requires, once <code>HOME</code> points at a volume that user can
            write, such as an <code>emptyDir</code>. In a Job, a second
            container that never exits keeps the pod from completing: start the
            client from the job's own entrypoint as above, or declare it as a
            native sidecar, an init container with{" "}
            <code>restartPolicy: Always</code>.
          </p>
          <h3 id="ecs">Amazon ECS</h3>
          <p>
            In the <code>awsvpc</code> network mode, which Fargate always uses,
            the containers of a task share one loopback. ECS hands a secret to a
            container as an environment variable, not a file, so keep the key
            file's <code>mldsa87-sec:…</code> line in Secrets Manager and pass
            it with <code>--auth-key</code>. The config has no{" "}
            <code>auth_key_file</code> then, and goes into a two-line image of
            your own:
          </p>
          <CodeBlock
            title="Dockerfile"
            code={`FROM ghcr.io/flexaccessdev/flextunnel:vX.Y.Z
COPY client.toml /etc/flextunnel/client.toml`}
          />
          <CodeBlock
            title="Task definition (containerDefinitions excerpt)"
            code={`{
  "name": "flextunnel",
  "image": "ACCOUNT.dkr.ecr.REGION.amazonaws.com/flextunnel-client:vX.Y.Z",
  "entryPoint": ["sh", "-c"],
  "command": [
    "exec flextunnel client start -c /etc/flextunnel/client.toml --auth-key \\"$FLEXTUNNEL_CLIENT_KEY\\""
  ],
  "secrets": [
    { "name": "FLEXTUNNEL_CLIENT_KEY", "valueFrom": "arn:aws:secretsmanager:REGION:ACCOUNT:secret:flextunnel-client-key" }
  ]
},
{
  "name": "worker",
  "image": "ACCOUNT.dkr.ecr.REGION.amazonaws.com/worker:latest",
  "environment": [
    { "name": "http_proxy", "value": "http://127.0.0.1:8081" },
    { "name": "https_proxy", "value": "http://127.0.0.1:8081" }
  ]
}`}
          />
          <p>
            Both containers are essential, which is the default, so the task
            stops when either one does: a worker does not run on without its
            tunnel, and a run-to-completion task ends when the worker exits. The
            task's execution role needs permission to read the secret.
          </p>
          <h3 id="compose">Compose</h3>
          <p>
            <code>network_mode: "service:…"</code> puts a service in another
            one's network namespace:
          </p>
          <CodeBlock
            title="compose.yaml"
            code={`services:
  flextunnel:
    image: ghcr.io/flexaccessdev/flextunnel:vX.Y.Z
    command: ["client", "start", "--config", "/etc/flextunnel/client.toml"]
    volumes:
      - ./client.toml:/etc/flextunnel/client.toml:ro
      - ./client.key:/run/secrets/flextunnel-client.key:ro

  worker:
    image: registry.example/worker
    network_mode: "service:flextunnel"
    environment:
      http_proxy: http://127.0.0.1:8081
      https_proxy: http://127.0.0.1:8081`}
          />
        </>
      ),
    },
    {
      id: "serverless",
      title: "Example: a serverless function on Modal",
      body: (
        <>
          <p>
            Serverless and GPU platforms run your code in a sandboxed container
            you do not configure, which is where this fits best. The same four
            pieces apply: the binary in the image, the key in the platform's
            storage, a client started inside the function, and the proxy handed
            to whatever does the fetching. On{" "}
            <a href="https://modal.com/">Modal</a>, put the key in a Volume
            once:
          </p>
          <CodeBlock
            code={`modal volume create flextunnel-client
modal volume put flextunnel-client client.key /client.key`}
          />
          <CodeBlock
            title="fetch_private.py"
            code={`import os, socket, subprocess, time
from contextlib import contextmanager

import modal

FLEXTUNNEL = "ghcr.io/flexaccessdev/flextunnel:vX.Y.Z"
PORT = 8081
CONFIG = f"""
http_port     = {PORT}
auth_key_file = "/flextunnel/client.key"

[[destinations]]
name               = "home"
server_node_id     = "SERVER_ENDPOINT_ID"
server_fingerprint = "SERVER_KEY_FINGERPRINT"
routed_domains     = ["media.home.example"]
"""

image = (
    modal.Image.debian_slim()
    .apt_install("ffmpeg")
    .dockerfile_commands(
        f"COPY --from={FLEXTUNNEL} /usr/local/bin/flextunnel /usr/local/bin/flextunnel"
    )
)
app = modal.App("fetch-private", image=image)
key = modal.Volume.from_name("flextunnel-client")


@contextmanager
def flextunnel_proxy():
    """Run a flextunnel client; yield the URL of its HTTP proxy."""
    with open("/tmp/client.toml", "w") as f:
        f.write(CONFIG)
    client = subprocess.Popen(["flextunnel", "client", "start", "-c", "/tmp/client.toml"])
    try:
        deadline = time.monotonic() + 30
        while True:
            if client.poll() is not None:
                raise RuntimeError("flextunnel client exited")
            try:
                socket.create_connection(("127.0.0.1", PORT), timeout=1).close()
                break
            except OSError:
                if time.monotonic() > deadline:
                    raise
                time.sleep(0.2)
        yield f"http://127.0.0.1:{PORT}"
    finally:
        client.terminate()
        client.wait()


@app.function(volumes={"/flextunnel": key})
def duration(url: str) -> str:
    """Probe a recording that only the home network serves."""
    with flextunnel_proxy() as proxy:
        env = {**os.environ, "http_proxy": proxy, "https_proxy": proxy}
        probe = ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", url]
        return subprocess.run(probe, env=env, check=True, capture_output=True, text=True).stdout`}
          />
          <CodeBlock
            code="modal run fetch_private.py::duration --url https://media.home.example/shows/episode.m3u8"
            wrap
          />
          <p>
            The function runs in Modal's cloud and reads its input from a host
            that has no public address, and only <code>media.home.example</code>{" "}
            goes through the tunnel. Other platforms differ in how an image is
            built and where a secret is kept, not in what the client needs.
          </p>
          <p>
            <a href={MODAL_EXAMPLE}>flextunnel-modal-example</a> is this
            function grown into a complete sample you can run: a GPU function
            that transcribes audio served only at home and writes the transcript
            to an S3 store there. It makes the client's key inside Modal, checks
            that the server is reachable before it fetches anything or loads the
            model, and logs how long each stage of a run took. Run its check
            function first: it times the same fetch on a container with no GPU.
            Its README lists what a run needs, including{" "}
            <a href="#upload-speed">enough upload speed at the site</a>.
          </p>
        </>
      ),
    },
    {
      id: "keep-in-mind",
      title: "Keep in mind",
      body: (
        <>
          <ul>
            <li>
              <strong>The proxy has no password.</strong> Anything that shares
              the client's loopback can use it: every process in the container,
              and every container in the pod. Keep the routes to what the job
              needs.
            </li>
            <li>
              <strong>The key is the credential.</strong> Whoever reads the key
              file reaches what the server allows. Keep it in a secret, not in
              an image layer or a repository, and remove its line from{" "}
              <code>authorized_clients</code> to revoke it.
            </li>
            <li id="upload-speed">
              <strong>
                The site's upload speed is the job's download speed.
              </strong>{" "}
              What the job reads leaves the private site through its uplink,
              which on many home connections is a fraction of the download
              speed. A platform that bills by the second bills the wait as well:
              a GPU that spends ten minutes receiving a file is paid for those
              ten minutes. So size what crosses the tunnel to the uplink, and
              time the fetch on a container with no GPU first. Check that the
              connection is direct too: the public relays limit the rate of what
              they carry, so a connection that stays relayed is slow whatever
              the uplink is (see{" "}
              <a href="/flextunnel/cli#control-panel">
                <code>client status</code>
              </a>{" "}
              for the path in use, and <a href="/relays">Relays</a>).
            </li>
            <li>
              <strong>TCP only.</strong> The client carries TCP connections
              through a proxy or a forwarded port. It does not give the
              container an address on the private network.
            </li>
            <li>
              <strong>The other direction.</strong> To reach services that run
              in containers from your own devices, see{" "}
              <a href="/flextunnel/containers">
                Reach services in Docker and Kubernetes
              </a>
              .
            </li>
          </ul>
        </>
      ),
    },
  ],
};

export default text;
