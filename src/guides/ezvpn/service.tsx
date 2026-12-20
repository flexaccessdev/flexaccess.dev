import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Steps, Table } from "../visuals";

const PLIST_HEAD = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>`;

const text: GuideText = {
  intro: (
    <>
      <code>ezvpn server start</code> and <code>ezvpn client start</code> are
      foreground processes: they log to the terminal and run until stopped. To
      keep a server or an unattended client running, let the platform's service
      manager start it at boot, restart it after a crash, and capture its logs —
      systemd on Linux, launchd on macOS, a service wrapper on Windows.
    </>
  ),
  sections: [
    {
      id: "foreground-or-daemon",
      title: "Foreground, daemon, or service",
      body: (
        <>
          <p>
            Every setup below runs ezvpn in the foreground and leaves
            backgrounding to the service manager, which must run it as root, or
            LocalSystem on Windows.
          </p>
          <p>
            For a quick background client without a service manager,{" "}
            <code>client start --daemon</code> (Linux and macOS only) forks into
            the background. Stop it with the <strong>same</strong>{" "}
            <code>--instance</code> it was started with:
          </p>
          <CodeBlock
            code={`sudo ezvpn client start --daemon -c /etc/ezvpn/work.toml --instance work
sudo ezvpn client stop --instance work    # leave out --instance for the default instance`}
          />
          <p>
            A daemon logs to{" "}
            <code>/var/log/ezvpn/ezvpn-client-&lt;instance&gt;.log</code>. For
            anything unattended a service manager is still better, since it
            restarts a crashed client; under one, leave out{" "}
            <code>--daemon</code>.
          </p>
          <p>
            The server has no <code>--instance</code>, <code>--daemon</code>, or{" "}
            <code>server stop</code>: a host runs one server, and the service
            manager stops it.
          </p>
        </>
      ),
    },
    {
      id: "runtime-directory",
      title: "The runtime directory",
      body: (
        <>
          <p>
            ezvpn keeps each instance's lock file and control endpoint in a
            fixed, machine-wide runtime directory, so <code>status</code>,{" "}
            <code>list</code>, and <code>client stop</code> find an instance
            however it was started.
          </p>
          <Table
            head={["Platform", "Runtime directory", "Control endpoint"]}
            rows={[
              [
                "Linux",
                <code>/run/ezvpn</code>,
                "A Unix socket in the runtime directory",
              ],
              [
                "macOS",
                <code>/var/run/ezvpn</code>,
                "A Unix socket in the runtime directory",
              ],
              [
                "Windows",
                <code>%ProgramData%\ezvpn</code>,
                <>
                  A global named pipe, such as{" "}
                  <code>\\.\pipe\ezvpn-client-work</code>
                </>,
              ],
            ]}
          />
          <p>
            <code>status</code> and <code>list</code> work without{" "}
            <code>sudo</code> or elevation; <code>client stop</code> needs{" "}
            <code>sudo</code>, or an elevated prompt on Windows. To use another
            location, set <code>EZVPN_RUNTIME_DIR</code> (an absolute path)
            identically for the service and for the commands you type by hand.
          </p>
        </>
      ),
    },
    {
      id: "systemd",
      title: "Linux: systemd",
      body: (
        <>
          <h3 id="systemd-client">A client</h3>
          <p>
            A template unit maps onto <code>--instance</code>: instance{" "}
            <code>work</code> reads <code>/etc/ezvpn/work.toml</code>.
          </p>
          <CodeBlock
            title="/etc/systemd/system/ezvpn-client@.service"
            code={`[Unit]
Description=ezvpn client (%i)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=/usr/local/bin/ezvpn client start -c /etc/ezvpn/%i.toml --instance %i
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target`}
          />
          <CodeBlock
            code={`sudo systemctl daemon-reload
sudo systemctl enable --now ezvpn-client@work     # start now and at boot
sudo systemctl status      ezvpn-client@work
sudo journalctl -u ezvpn-client@work -f           # follow the logs
sudo systemctl restart     ezvpn-client@work

sudo systemctl enable --now ezvpn-client@home     # a second instance, /etc/ezvpn/home.toml
ezvpn client status --instance work               # no sudo needed
ezvpn client list                                 # both instances`}
          />
          <p>To stop an instance and remove it from boot:</p>
          <CodeBlock code={`sudo systemctl disable --now ezvpn-client@work`} />
          <h3 id="systemd-server">The server</h3>
          <p>
            Keep the config, both server keys, and{" "}
            <code>authorized_clients</code> in <code>/etc/ezvpn</code>, and use
            absolute paths inside <code>vpn_server.toml</code>, since a systemd
            service starts in <code>/</code>.
          </p>
          <CodeBlock
            title="/etc/systemd/system/ezvpn-server.service"
            code={`[Unit]
Description=ezvpn server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=/usr/local/bin/ezvpn server start -c /etc/ezvpn/vpn_server.toml
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target`}
          />
          <CodeBlock
            code={`sudo systemctl daemon-reload
sudo systemctl enable --now ezvpn-server
sudo journalctl -u ezvpn-server -f
ezvpn server status    # the endpoint ID clients dial; the key fingerprint they pin is in the startup log`}
          />
        </>
      ),
    },
    {
      id: "launchd",
      title: "macOS: launchd",
      body: (
        <>
          <h3 id="launchd-client">A client</h3>
          <p>
            launchd has no template units, so each instance gets a plist of its
            own: copy the file and change the <code>Label</code>, the config
            path, <code>--instance</code>, and the log path.
          </p>
          <CodeBlock
            title="/Library/LaunchDaemons/com.ezvpn.client.work.plist"
            code={`${PLIST_HEAD}
    <key>Label</key>
    <string>com.ezvpn.client.work</string>

    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/ezvpn</string>
        <string>client</string>
        <string>start</string>
        <string>-c</string>
        <string>/usr/local/etc/ezvpn/work.toml</string>
        <string>--instance</string>
        <string>work</string>
    </array>

    <key>RunAtLoad</key><true/>

    <!-- restart on crash, but not after a clean exit -->
    <key>KeepAlive</key>
    <dict><key>SuccessfulExit</key><false/></dict>

    <!-- launchd has no journald; capture logs to files -->
    <key>StandardOutPath</key><string>/var/log/ezvpn-work.log</string>
    <key>StandardErrorPath</key><string>/var/log/ezvpn-work.log</string>
</dict>
</plist>`}
          />
          <p>
            launchd rejects a plist not owned by root or writable by others, so
            set its owner and mode first:
          </p>
          <CodeBlock
            code={`sudo chown root:wheel /Library/LaunchDaemons/com.ezvpn.client.work.plist
sudo chmod 644        /Library/LaunchDaemons/com.ezvpn.client.work.plist

sudo launchctl bootstrap system /Library/LaunchDaemons/com.ezvpn.client.work.plist
sudo launchctl print     system/com.ezvpn.client.work     # inspect: state = running`}
          />
          <p>To restart the client:</p>
          <CodeBlock
            code={`sudo launchctl kickstart -k system/com.ezvpn.client.work`}
          />
          <p>
            To stop it and unload the job, which stays unloaded until the next
            boot or <code>bootstrap</code> (delete the plist as well to remove
            it for good):
          </p>
          <CodeBlock
            code={`sudo launchctl bootout system/com.ezvpn.client.work`}
          />
          <p>
            For a single client, leave the two <code>--instance</code> strings
            out of the plist: that is the <code>default</code> instance.
          </p>

          <h3 id="launchd-server">The server</h3>
          <p>
            Keep the config, the identity and authentication keys, and the{" "}
            <code>authorized_clients</code> file together in the system config
            directory, readable by root only:
          </p>
          <CodeBlock
            code={`sudo install -d -m 700 /usr/local/etc/ezvpn
sudo ezvpn generate-server-key --output /usr/local/etc/ezvpn/vpn-server.key
sudo "$(command -v flexaccess-keys)" generate-server-key \\
  -o /usr/local/etc/ezvpn/vpn-server-auth.key
# then put vpn_server.toml and authorized_clients in the same directory`}
          />
          <p>
            Use absolute paths inside <code>vpn_server.toml</code>, since
            launchd starts the job in <code>/</code>:
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`role = "vpnserver"

[network]
network = "10.0.0.0/24"

[auth]
auth_key_file = "/usr/local/etc/ezvpn/vpn-server-auth.key"
authorized_clients_file = "/usr/local/etc/ezvpn/authorized_clients"

[iroh]
secret_file = "/usr/local/etc/ezvpn/vpn-server.key"`}
          />
          <CodeBlock
            title="/Library/LaunchDaemons/com.ezvpn.server.plist"
            code={`${PLIST_HEAD}
    <key>Label</key>
    <string>com.ezvpn.server</string>

    <key>ProgramArguments</key>
    <array>
        <string>/bin/bash</string>
        <string>-c</string>
        <!-- exec: launchd's job (and its SIGTERM) is ezvpn itself; its output
             goes through sed | logger into unified logging, prefixed -->
        <string>exec /usr/local/bin/ezvpn server start -c /usr/local/etc/ezvpn/vpn_server.toml &gt; &gt;(/usr/bin/sed -l 's/^/ezvpn-server: /' | /usr/bin/logger) 2&gt;&amp;1</string>
    </array>

    <key>RunAtLoad</key><true/>

    <!-- a server stays up: restart it whenever it exits -->
    <key>KeepAlive</key><true/>
</dict>
</plist>`}
          />
          <p>
            The shell sends the server's output into macOS unified logging (see{" "}
            <a href="#logs">Logs</a>), and <code>exec</code> keeps ezvpn itself
            as the job, so launchd's <code>SIGTERM</code> lets it close client
            connections cleanly. Keep <code>/bin/bash</code>:{" "}
            <code>/bin/sh</code> has no process substitution.
          </p>
          <CodeBlock
            code={`sudo chown root:wheel /Library/LaunchDaemons/com.ezvpn.server.plist
sudo chmod 644        /Library/LaunchDaemons/com.ezvpn.server.plist

sudo launchctl bootstrap system /Library/LaunchDaemons/com.ezvpn.server.plist
sudo launchctl print     system/com.ezvpn.server     # inspect: state = running

ezvpn server status   # the endpoint ID clients dial; the key fingerprint they pin is in the startup log
ezvpn server list`}
          />
          <p>To restart the server:</p>
          <CodeBlock
            code={`sudo launchctl kickstart -k system/com.ezvpn.server`}
          />
          <p>
            To stop it and unload the job, which stays unloaded until the next
            boot or <code>bootstrap</code> (delete the plist as well to remove
            it for good):
          </p>
          <CodeBlock code={`sudo launchctl bootout system/com.ezvpn.server`} />
          <p>
            To upgrade, move the new binary into place at{" "}
            <code>/usr/local/bin/ezvpn</code> — do not copy over the running one
            — and restart the job with <code>kickstart -k</code>.
          </p>
        </>
      ),
    },
    {
      id: "windows",
      title: "Windows: a service wrapper",
      body: (
        <>
          <p>
            <code>ezvpn.exe</code> is a console program, not a native service,
            so a service made with <code>sc.exe create</code> pointed at it
            fails to start. Use a wrapper such as{" "}
            <a href="https://nssm.cc/">NSSM</a> (
            <code>winget install --id NSSM.NSSM</code>), shown here;{" "}
            <a href="https://github.com/winsw/winsw">WinSW</a> works too.{" "}
            <code>wintun.dll</code> must be next to <code>ezvpn.exe</code> or on
            the system <code>PATH</code> (see{" "}
            <a href="/ezvpn/server#install">Install ezvpn</a>).
          </p>
          <h3 id="windows-client">A client</h3>
          <p>One service per instance, from an elevated PowerShell:</p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={String.raw`$exe = "$env:ProgramData\ezvpn\ezvpn.exe"

nssm install ezvpn-work $exe client start -c "C:\ProgramData\ezvpn\work.toml" --instance work

# Logs (NSSM redirects the console output). NSSM does not create the
# directory, and the service will not start without it.
New-Item -ItemType Directory -Force C:\ProgramData\ezvpn\logs | Out-Null
nssm set ezvpn-work AppStdout C:\ProgramData\ezvpn\logs\work.log
nssm set ezvpn-work AppStderr C:\ProgramData\ezvpn\logs\work.log
nssm set ezvpn-work Start SERVICE_AUTO_START

nssm start  ezvpn-work
nssm status ezvpn-work    # SERVICE_RUNNING`}
          />
          <p>
            <code>ezvpn client status --instance work</code> and{" "}
            <code>ezvpn client list</code> need no elevation. For a single
            client, leave out <code>--instance</code> when creating the service
            and when querying it.
          </p>
          <p>
            Stop a client service with <code>nssm stop</code>, not{" "}
            <code>ezvpn client stop</code>: NSSM restarts an app that exits, so
            the client would come straight back.
          </p>
          <p>To restart the service:</p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`nssm restart ezvpn-work`}
          />
          <p>To stop the service and uninstall it:</p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`nssm stop   ezvpn-work
nssm remove ezvpn-work confirm`}
          />
        </>
      ),
    },
    {
      id: "windows-server",
      title: "Windows: the server",
      body: (
        <>
          <p>
            This assumes the installer put <code>ezvpn.exe</code> in{" "}
            <code>%ProgramData%\ezvpn</code> with <code>wintun.dll</code> beside
            it, and that NSSM is installed. Run everything from an elevated
            PowerShell.
          </p>
          <Steps>
            <li>
              <p>
                <strong>Files.</strong> Keep the config and{" "}
                <code>authorized_clients</code> in{" "}
                <code>%ProgramData%\ezvpn</code>, which other local users can
                read. Put both server keys in a <code>keys</code> directory that
                only SYSTEM and Administrators can open, restricted before any
                key is written to it, since neither key tool sets a key file's
                permissions on Windows. Then create the log directory, which
                NSSM does not:
              </p>
              <CodeBlock
                code={String.raw`$dir = "$env:ProgramData\ezvpn"
$keys = "$dir\keys"
New-Item -ItemType Directory -Force $keys | Out-Null
# S-1-5-18 = SYSTEM, S-1-5-32-544 = Administrators (SIDs, so this also
# works on a non-English Windows); files created inside inherit this
icacls $keys /inheritance:r /grant:r "*S-1-5-18:(OI)(CI)F" "*S-1-5-32-544:(OI)(CI)F"
ezvpn generate-server-key --output "$keys\vpn-server.key"
flexaccess-keys generate-server-key -o "$keys\vpn-server-auth.key"
# then put vpn_server.toml and authorized_clients in $dir
New-Item -ItemType Directory -Force "$dir\logs" | Out-Null`}
              />
              <p>
                Use absolute paths inside <code>vpn_server.toml</code>, in
                single quotes so that TOML does not read the backslashes as
                escapes:
              </p>
              <CodeBlock
                title="vpn_server.toml"
                code={String.raw`role = "vpnserver"

[network]
network = "10.0.0.0/24"

[auth]
auth_key_file = 'C:\ProgramData\ezvpn\keys\vpn-server-auth.key'
authorized_clients_file = 'C:\ProgramData\ezvpn\authorized_clients'

[iroh]
secret_file = 'C:\ProgramData\ezvpn\keys\vpn-server.key'`}
              />
            </li>
            <li>
              <p>
                <strong>Service.</strong>
              </p>
              <CodeBlock
                code={String.raw`nssm install ezvpn-server "$dir\ezvpn.exe" server start -c "$dir\vpn_server.toml"
nssm set ezvpn-server Start SERVICE_AUTO_START

# Logs: ezvpn logs to stderr
nssm set ezvpn-server AppStderr "$dir\logs\server.log"
nssm set ezvpn-server AppRotateFiles 1
nssm set ezvpn-server AppRotateOnline 1
nssm set ezvpn-server AppRotateBytes 10485760

nssm start  ezvpn-server
nssm status ezvpn-server    # SERVICE_RUNNING`}
              />
            </li>
          </Steps>
          <p>
            NSSM restarts the server if it exits, and the service starts at
            boot. The log rotates once it reaches 10 MiB, while the service runs
            or at its next start; nothing deletes the old files. Redirect{" "}
            <code>AppStderr</code> only: adding <code>AppStdout</code> with
            online rotation can leave the service stuck in "stop pending".
          </p>
          <p>To restart the service:</p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`nssm restart ezvpn-server`}
          />
          <p>To stop the service and uninstall it:</p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`nssm stop   ezvpn-server
nssm remove ezvpn-server confirm`}
          />
          <p>
            <strong>Upgrading:</strong> stop the service with{" "}
            <code>nssm stop ezvpn-server</code>, run the installer again, and
            start it with <code>nssm start ezvpn-server</code>.
          </p>
        </>
      ),
    },
    {
      id: "windows-firewall",
      title: "Windows Firewall",
      body: (
        <>
          <p>
            The tunnel adapter comes up in the Public profile, so Windows
            Firewall drops what clients send to the server's VPN address. Allow
            the VPN prefix (the server config's <code>network</code>):
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`# everything from VPN clients
New-NetFirewallRule -DisplayName "ezvpn clients" -Direction Inbound -Action Allow -RemoteAddress 10.0.0.0/24

# or one service only, e.g. Remote Desktop
New-NetFirewallRule -DisplayName "ezvpn clients RDP" -Direction Inbound -Action Allow -RemoteAddress 10.0.0.0/24 -Protocol TCP -LocalPort 3389`}
          />
          <p>
            This covers the Windows host itself; using it as a gateway to its
            network is not documented yet.
          </p>
        </>
      ),
    },
    {
      id: "logs",
      title: "Logs",
      body: (
        <>
          <Table
            head={["Run as", "Where the output goes"]}
            rows={[
              [
                "systemd",
                <>
                  The journal: <code>journalctl -u &lt;unit&gt;</code>.
                </>,
              ],
              [
                "launchd, server",
                <>
                  Unified logging, through the plist's <code>logger</code> pipe.
                </>,
              ],
              [
                "launchd, client",
                <>
                  The plist's <code>StandardOutPath</code> file, for example{" "}
                  <code>/var/log/ezvpn-work.log</code>.
                </>,
              ],
              [
                "NSSM",
                <>
                  The <code>AppStdout</code> / <code>AppStderr</code> file.
                </>,
              ],
              [
                <code>--daemon</code>,
                <>
                  <code>/var/log/ezvpn/ezvpn-client-&lt;instance&gt;.log</code>,
                  rotated at 10 MiB to one <code>.log.1</code> backup.
                </>,
              ],
            ]}
          />
          <p>
            To read the macOS server's lines from unified logging (use{" "}
            <code>/usr/bin/log</code> in zsh, where <code>log</code> is a
            builtin):
          </p>
          <CodeBlock
            code={`P='process == "logger" AND eventMessage BEGINSWITH "ezvpn-server: "'
/usr/bin/log show --last 1h --predicate "$P" --style compact   # recent
/usr/bin/log stream --predicate "$P" --style compact           # follow`}
          />
          <p>
            launchd never rotates the client's log file, but it grows slowly and
            can be emptied in place:{" "}
            <code>sudo sh -c ': &gt; /var/log/ezvpn-work.log'</code>.
          </p>
          <h3 id="log-level">How much is logged</h3>
          <p>
            By default ezvpn logs its startup summary, clients connecting and
            disconnecting, and warnings. <code>RUST_LOG=warn</code> keeps only
            warnings and errors; <code>RUST_LOG=warn,ezvpn=debug</code> adds
            ezvpn's step-by-step detail. Leave <code>RUST_LOG</code> out of a
            service unless you are debugging: a plain <code>RUST_LOG=info</code>{" "}
            also turns on iroh's per-packet logging, which can grow a log by
            gigabytes.
          </p>
        </>
      ),
    },
    {
      id: "multiple-instances",
      title: "Multiple instances",
      body: (
        <>
          <p>
            Each client is identified by <code>--instance &lt;NAME&gt;</code>{" "}
            (default <code>default</code>), so run one service per instance as
            above; <code>ezvpn client list</code> shows them together. A stopped
            instance stays listed as <code>not responding (stale lock)</code>{" "}
            until it is started again: its lock file is kept, and on Linux and
            macOS a reboot clears it. More in{" "}
            <a href="/ezvpn/cli#instances">Several clients on one host</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
