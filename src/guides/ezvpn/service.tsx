import { CodeBlock } from "../../components/code-block";
import type { GuideText } from "../types";
import { Callout, Steps, Table, Ui } from "../visuals";

const PLIST_HEAD = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>`;

const text: GuideText = {
  intro: (
    <>
      <code>ezvpn server start</code> and <code>ezvpn client start</code> are foreground processes: they log to
      the terminal and run until stopped. To keep a server or an unattended client running, let the platform's
      service manager start it at boot, restart it after a crash, and capture its logs — systemd on Linux,
      launchd on macOS, a service wrapper on Windows.
    </>
  ),
  sections: [
    {
      id: "foreground-or-daemon",
      title: "Foreground, daemon, or service",
      body: (
        <>
          <p>
            Every setup below runs ezvpn in the foreground and leaves backgrounding to the service manager. The
            service must run with administrative rights — root, or LocalSystem on Windows — because the tunnel
            creates a TUN device and edits the routing table.
          </p>
          <p>
            For a quick background client without a service manager, <code>client start --daemon</code> (Linux
            and macOS only) forks into the background. It checks the config and paths first, so startup errors
            still show in the terminal. Stop it with the <strong>same</strong> <code>--instance</code> it was
            started with:
          </p>
          <CodeBlock
            code={`sudo ezvpn client start --daemon -c /etc/ezvpn/work.toml --instance work
sudo ezvpn client stop --instance work    # leave out --instance for the default instance`}
          />
          <p>
            A daemon logs to <code>/var/log/ezvpn/ezvpn-client-&lt;instance&gt;.log</code>; see{" "}
            <a href="#logs">Logs</a>. A service manager is still the better choice for anything unattended, since
            it restarts a crashed client and starts it at boot. Do not combine the two: under a service manager,
            leave out <code>--daemon</code>.
          </p>
          <p>
            The server has no <code>--instance</code> and no <code>--daemon</code>: a host runs one server, and{" "}
            <code>server status</code> and <code>server list</code> find it as the <code>default</code> instance.
            There is no <code>server stop</code> either; the service manager stops it.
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
            ezvpn keeps each instance's lock file in a fixed, machine-wide runtime directory, so{" "}
            <code>status</code>, <code>list</code>, and <code>client stop</code> find the same instance however it
            was started — by hand, as a daemon, or by a service manager.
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
                  A global named pipe, such as <code>\\.\pipe\ezvpn-client-work</code>
                </>,
              ],
            ]}
          />
          <p>
            The directory is created on first run. It holds runtime state only: on Linux <code>/run</code> is a
            tmpfs, cleared at every boot. On Linux and macOS it is world-traversable and the control sockets are
            read-only and open to every user, and on Windows the pipe is opened read-only, which its default
            access list grants to everyone — so <code>status</code> and <code>list</code> work without{" "}
            <code>sudo</code> or elevation. <code>client stop</code> still needs <code>sudo</code>, because it
            signals the root-owned tunnel process. A daemon started by an older ezvpn keeps its stricter
            permissions until it is restarted; query it with <code>sudo</code> meanwhile.
          </p>
          <p>
            Set <code>EZVPN_RUNTIME_DIR</code> (an absolute path) only if you need another location, in a
            container or a rootless deployment for example — and then set it identically for the service and for
            the commands you type by hand.
          </p>
        </>
      ),
    },
    {
      id: "systemd",
      title: "Linux: systemd",
      body: (
        <>
          <h3>A client</h3>
          <p>
            A systemd template unit maps onto <code>--instance</code>: <code>%i</code> is the instance name, so one
            unit file serves every instance, and instance <code>work</code> reads{" "}
            <code>/etc/ezvpn/work.toml</code>.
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
sudo systemctl disable --now ezvpn-client@work    # stop and remove from boot`}
          />
          <p>A second instance is another copy of the same template:</p>
          <CodeBlock code="sudo systemctl enable --now ezvpn-client@home     # reads /etc/ezvpn/home.toml" />
          <p>The app-level views need no sudo:</p>
          <CodeBlock
            code={`ezvpn client status --instance work
ezvpn client list`}
          />
          <h3 id="systemd-server">The server</h3>
          <p>
            The server follows the same pattern with <code>server start</code>, in a plain unit with no instance.
            Keep its config, identity key, and <code>authorized_keys</code> in <code>/etc/ezvpn</code>, and use
            absolute paths inside <code>vpn_server.toml</code>: relative paths are resolved against the working
            directory, which for a systemd service is <code>/</code>.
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
ezvpn server status    # includes the endpoint ID clients connect to`}
          />
          <p>
            <code>systemctl stop</code> sends the server a <code>SIGTERM</code>, which it answers by closing every
            client connection before it exits, so clients notice at once and start reconnecting.
          </p>
        </>
      ),
    },
    {
      id: "launchd",
      title: "macOS: launchd",
      body: (
        <>
          <h3>A client</h3>
          <p>
            launchd has no template units, so each instance gets a plist of its own: copy the file and change the{" "}
            <code>Label</code>, the config path, <code>--instance</code>, and the log path.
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
            launchd rejects a plist that is not owned by root or that others can write, so set its owner and mode
            before loading it:
          </p>
          <CodeBlock
            code={`sudo chown root:wheel /Library/LaunchDaemons/com.ezvpn.client.work.plist
sudo chmod 644        /Library/LaunchDaemons/com.ezvpn.client.work.plist

sudo launchctl bootstrap system /Library/LaunchDaemons/com.ezvpn.client.work.plist
sudo launchctl print     system/com.ezvpn.client.work     # inspect
sudo launchctl kickstart -k system/com.ezvpn.client.work  # restart
sudo launchctl bootout   system/com.ezvpn.client.work     # stop and unload`}
          />
          <p>
            Then <code>ezvpn client status --instance work</code> and <code>ezvpn client list</code>, without sudo.
          </p>
          <p>
            For a single client, use the <code>default</code> instance: leave <code>--instance</code> out of the
            arguments (leaving it out <em>is</em> <code>default</code>) and out of <code>client status</code>. The
            plist is then, say, <code>com.ezvpn.client.plist</code>:
          </p>
          <CodeBlock
            title="/Library/LaunchDaemons/com.ezvpn.client.plist"
            code={`${PLIST_HEAD}
    <key>Label</key>
    <string>com.ezvpn.client</string>

    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/ezvpn</string>
        <string>client</string>
        <string>start</string>
        <string>-c</string>
        <string>/usr/local/etc/ezvpn/vpn_client.toml</string>
        <!-- no --instance: this is the "default" instance -->
    </array>

    <key>RunAtLoad</key><true/>

    <!-- restart on crash, but not after a clean exit -->
    <key>KeepAlive</key>
    <dict><key>SuccessfulExit</key><false/></dict>

    <!-- launchd has no journald; capture logs to files -->
    <key>StandardOutPath</key><string>/var/log/ezvpn.log</string>
    <key>StandardErrorPath</key><string>/var/log/ezvpn.log</string>
</dict>
</plist>`}
          />
          <p>
            It is installed and managed with the same <code>chown</code>, <code>chmod</code>, and{" "}
            <code>launchctl</code> commands, with the label <code>com.ezvpn.client</code>.
          </p>

          <h3 id="launchd-server">The server</h3>
          <p>
            A host runs one server, so there is one plist and no <code>--instance</code>. Keep the config, the
            identity key, and the <code>authorized_keys</code> file together in the system config directory,
            readable by root only:
          </p>
          <CodeBlock
            code={`sudo install -d -m 700 /usr/local/etc/ezvpn
sudo ezvpn generate-server-key --output /usr/local/etc/ezvpn/vpn-server.key
# then put vpn_server.toml and authorized_keys in the same directory`}
          />
          <p>
            Use absolute paths inside <code>vpn_server.toml</code>. launchd starts the job with <code>/</code> as
            its working directory, and a relative <code>secret_file</code> or <code>authorized_keys_file</code> is
            resolved against the working directory, not against the config file:
          </p>
          <CodeBlock
            title="vpn_server.toml"
            code={`[auth]
authorized_keys_file = "/usr/local/etc/ezvpn/authorized_keys"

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
            The shell sends the server's output into macOS unified logging rather than to a file nothing rotates
            (see <a href="#logs">Logs</a>), but it <code>exec</code>s ezvpn instead of running it in a pipeline: the
            logging pipe is a bash process substitution, so the job's process is ezvpn itself. That matters for{" "}
            <code>launchctl bootout</code> and <code>kickstart -k</code>: launchd's <code>SIGTERM</code> reaches
            ezvpn, which closes every client connection before exiting, so clients reconnect at once instead of
            waiting out their timeout. In a plain <code>ezvpn … | sed | logger</code> pipeline the signal would go
            to the shell and ezvpn would be killed without telling anyone. It needs <code>/bin/bash</code>;{" "}
            <code>/bin/sh</code> has no process substitution.
          </p>
          <CodeBlock
            code={`sudo chown root:wheel /Library/LaunchDaemons/com.ezvpn.server.plist
sudo chmod 644        /Library/LaunchDaemons/com.ezvpn.server.plist

sudo launchctl bootstrap system /Library/LaunchDaemons/com.ezvpn.server.plist
sudo launchctl print     system/com.ezvpn.server     # inspect
sudo launchctl kickstart -k system/com.ezvpn.server  # restart
sudo launchctl bootout   system/com.ezvpn.server     # stop and unload

ezvpn server status   # includes the endpoint ID clients connect to
ezvpn server list`}
          />
          <p>
            Stop the server with <code>launchctl bootout</code>. To upgrade, move the new binary into place at{" "}
            <code>/usr/local/bin/ezvpn</code> — do not copy over the running one, which can get the process killed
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
            <code>ezvpn.exe</code> is an ordinary console program that does not implement the Service Control
            Protocol, so <code>sc.exe create</code> pointed straight at it fails to start: the service manager
            times out waiting for it to report running. Use a wrapper that runs a console program as a service.
            The two common ones are <a href="https://nssm.cc/">NSSM</a> and{" "}
            <a href="https://github.com/winsw/winsw">WinSW</a>; NSSM is shown here (<code>winget install NSSM.NSSM</code>
            ).
          </p>
          <p>
            <code>wintun.dll</code> must be next to <code>ezvpn.exe</code> or on the system <code>PATH</code> (see{" "}
            <a href="/ezvpn/server#install">Install ezvpn</a>). The service runs as LocalSystem, which can create
            the tunnel adapter.
          </p>
          <h3>A client</h3>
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

nssm start   ezvpn-work
nssm restart ezvpn-work
nssm stop    ezvpn-work
nssm remove  ezvpn-work confirm   # uninstall`}
          />
          <p>
            <code>ezvpn client status --instance work</code> talks to the global pipe{" "}
            <code>\\.\pipe\ezvpn-client-work</code>, and <code>ezvpn client list</code> scans the lock files in{" "}
            <code>%ProgramData%\ezvpn</code>; neither needs elevation.
          </p>
          <p>
            For a single client, use the <code>default</code> instance: leave out <code>--instance</code> when
            creating the service and when querying it.
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={String.raw`$exe = "$env:ProgramData\ezvpn\ezvpn.exe"

# no --instance: this is the "default" instance
nssm install ezvpn $exe client start -c "C:\ProgramData\ezvpn\vpn_client.toml"

New-Item -ItemType Directory -Force C:\ProgramData\ezvpn\logs | Out-Null
nssm set ezvpn AppStdout C:\ProgramData\ezvpn\logs\client.log
nssm set ezvpn AppStderr C:\ProgramData\ezvpn\logs\client.log
nssm set ezvpn Start SERVICE_AUTO_START

nssm start ezvpn
ezvpn client status     # the default instance, \\.\pipe\ezvpn-client-default`}
          />
          <p>
            A lighter alternative to a wrapper is Task Scheduler: a task that runs{" "}
            <code>ezvpn.exe client start …</code> <Ui>At startup</Ui>, with{" "}
            <Ui>Run whether user is logged on or not</Ui> and <Ui>Run with highest privileges</Ui>. You lose the
            automatic restart after a crash and clean log capture, so a service wrapper is the better choice.
          </p>
        </>
      ),
    },
    {
      id: "windows-server",
      title: "Windows: the server",
      body: (
        <>
          <p>
            A host runs one server, so there is one service and no <code>--instance</code>. This assumes the
            installer put <code>ezvpn.exe</code> in <code>%ProgramData%\ezvpn</code> with <code>wintun.dll</code>{" "}
            beside it, and that NSSM is installed. Run everything from an elevated PowerShell.
          </p>
          <Steps>
            <li>
              <p>
                <strong>Files.</strong> Keep the config, the identity key, and <code>authorized_keys</code> in{" "}
                <code>%ProgramData%\ezvpn</code>, and create the log directory, which NSSM does not:
              </p>
              <CodeBlock
                code={String.raw`$dir = "$env:ProgramData\ezvpn"
ezvpn generate-server-key --output "$dir\vpn-server.key"
# then put vpn_server.toml and authorized_keys in $dir
New-Item -ItemType Directory -Force "$dir\logs" | Out-Null`}
              />
              <p>
                Use absolute paths inside <code>vpn_server.toml</code>, in single quotes so that TOML does not
                read the backslashes as escapes:
              </p>
              <CodeBlock
                title="vpn_server.toml"
                code={String.raw`[auth]
authorized_keys_file = 'C:\ProgramData\ezvpn\authorized_keys'

[iroh]
secret_file = 'C:\ProgramData\ezvpn\vpn-server.key'`}
              />
            </li>
            <li>
              <p>
                <strong>Permissions.</strong> The installer leaves <code>%ProgramData%\ezvpn</code> writable by
                SYSTEM and Administrators only. Other local users can still read it, which is what lets{" "}
                <code>ezvpn server status</code> and <code>ezvpn server list</code> run without elevation. The
                identity key should not be readable by them, so take it out of that:
              </p>
              <CodeBlock
                code={String.raw`# S-1-5-18 = SYSTEM, S-1-5-32-544 = Administrators
# (SIDs, so the command also works on a non-English Windows)
icacls "$dir\vpn-server.key" /inheritance:r /grant:r "*S-1-5-18:F" "*S-1-5-32-544:F"`}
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

nssm start   ezvpn-server
nssm restart ezvpn-server
nssm stop    ezvpn-server
nssm remove  ezvpn-server confirm   # uninstall`}
              />
            </li>
          </Steps>
          <p>
            Stop the server with <code>nssm stop</code>. NSSM restarts the server if it exits, and the service
            starts at boot, before anyone logs in. <code>ezvpn server status</code> (which includes the endpoint
            ID clients connect to) and <code>ezvpn server list</code> need no elevation.
          </p>
          <p>
            With those log settings NSSM starts a fresh <code>server.log</code> each time the service starts and
            keeps the previous one as <code>server-&lt;timestamp&gt;.log</code>. While the service runs it rotates
            the same way once the file passes <code>AppRotateBytes</code> (10 MiB here). Nothing deletes the old
            files.
          </p>
          <Callout kind="warn">
            <p>
              Redirect <code>AppStderr</code> only. With <code>AppStdout</code> pointed at the same file together
              with <code>AppRotateOnline</code>, the service was seen stuck in "stop pending" on{" "}
              <code>nssm stop</code>.
            </p>
          </Callout>
          <p>
            <strong>Upgrading:</strong> stop the service, run the installer again, and start the service.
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
            ezvpn itself needs no inbound rule. Traffic from clients to the server host is another matter: the
            tunnel adapter comes up in the Public profile, so Windows Firewall drops what clients send to the
            server's VPN address, pings and services alike. The adapter is created anew on every start, so write
            the rule against the VPN prefix (the server config's <code>network</code>), not against the adapter:
          </p>
          <CodeBlock
            title="PowerShell (Administrator)"
            code={`# everything from VPN clients
New-NetFirewallRule -DisplayName "ezvpn clients" -Direction Inbound -Action Allow -RemoteAddress 10.0.0.0/24

# or one service only, e.g. Remote Desktop
New-NetFirewallRule -DisplayName "ezvpn clients RDP" -Direction Inbound -Action Allow -RemoteAddress 10.0.0.0/24 -Protocol TCP -LocalPort 3389`}
          />
          <p>
            This covers reaching the Windows host itself at its VPN address. Making it a gateway to the rest of
            its network is not documented yet; <a href="/ezvpn/site-gateway">Reach the whole site LAN</a> has
            that setup for Linux.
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
              ["systemd", <>The journal: <code>journalctl -u &lt;unit&gt;</code>.</>],
              [
                "launchd, server",
                <>Unified logging, through the plist's <code>logger</code> pipe.</>,
              ],
              [
                "launchd, client",
                <>
                  The plist's <code>StandardOutPath</code> file, for example <code>/var/log/ezvpn-work.log</code>.
                </>,
              ],
              ["NSSM", <>The <code>AppStdout</code> / <code>AppStderr</code> file.</>],
              [
                <code>--daemon</code>,
                <>
                  <code>/var/log/ezvpn/ezvpn-client-&lt;instance&gt;.log</code>, size-capped.
                </>,
              ],
            ]}
          />
          <h3>Unified logging on macOS</h3>
          <p>
            launchd has no journal: it can only append a job's output to its <code>StandardOutPath</code> file,
            and never rotates that file. The server plist avoids the file by piping its output through{" "}
            <code>/usr/bin/logger</code> into unified logging, which caps and rotates its own store. Each line is
            prefixed with <code>ezvpn-server: </code> on the way, because a tag given with <code>logger -t</code>{" "}
            does not show in unified logging. Read them with <code>log</code> — <code>/usr/bin/log</code> in zsh,
            where <code>log</code> is a builtin:
          </p>
          <CodeBlock
            code={`P='process == "logger" AND eventMessage BEGINSWITH "ezvpn-server: "'
/usr/bin/log show --last 1h --predicate "$P" --style compact   # recent
/usr/bin/log stream --predicate "$P" --style compact           # follow`}
          />
          <p>
            The client plists write to a file instead: the client is launched directly so that{" "}
            <code>launchctl bootout</code> delivers its <code>SIGTERM</code> to ezvpn, which then takes the tunnel
            down cleanly. With the default log level the file grows slowly — startup, connects and disconnects,
            warnings. It is opened in append mode, so it can be emptied in place without restarting the job:
          </p>
          <CodeBlock code="sudo sh -c ': > /var/log/ezvpn-work.log'" />
          <h3>The daemon's log file</h3>
          <p>
            A <code>--daemon</code> client logs to <code>ezvpn-client-&lt;instance&gt;.log</code> in the log
            directory, <code>/var/log/ezvpn</code> on Linux and macOS, created owner-only on first run. At 10 MiB
            it rotates to a single <code>.log.1</code> backup, replacing any previous one, so it stays at about
            20 MiB per instance. <code>EZVPN_LOG_DIR</code> moves the directory (an absolute path) and{" "}
            <code>EZVPN_LOG_MAX_BYTES</code> changes the cap, in bytes.
          </p>
          <h3>How much is logged</h3>
          <p>
            <code>RUST_LOG</code> sets the level. Unset, ezvpn logs its own lifecycle — the startup summary,
            clients connecting and disconnecting — plus warnings, with the iroh transport held at warnings (the
            filter is <code>info,iroh=warn,tracing=warn</code>).
          </p>
          <ul>
            <li>
              <code>RUST_LOG=warn</code> keeps only warnings and errors.
            </li>
            <li>
              <code>RUST_LOG=warn,ezvpn=debug</code> adds ezvpn's step-by-step detail. Once anything is at{" "}
              <code>debug</code>, every line is prefixed with the module it came from.
            </li>
          </ul>
          <Callout kind="warn" title="Leave RUST_LOG out of a service unless you are debugging">
            <p>
              A plain <code>RUST_LOG=info</code> replaces the whole default filter and lifts iroh to{" "}
              <code>info</code> as well, and iroh logs individual packets at that level: a mostly idle server
              left that way wrote about 1.6 GB to its log file in under three weeks.
            </p>
          </Callout>
        </>
      ),
    },
    {
      id: "multiple-instances",
      title: "Multiple instances",
      body: (
        <>
          <p>
            On every platform, each running client is identified by <code>--instance &lt;NAME&gt;</code> (default{" "}
            <code>default</code>) and gets its own lock file and control endpoint. Names may contain ASCII
            letters, digits, and underscores. Because all instances share the one runtime directory,{" "}
            <code>ezvpn client list</code> shows them together.
          </p>
          <p>
            Lock files are left behind on exit, so a stopped instance may show as{" "}
            <code>not responding (stale lock)</code> for a while, until its lock is reused or removed. More on
            running several clients in <a href="/ezvpn/cli#instances">Connect with the CLI</a>.
          </p>
        </>
      ),
    },
  ],
};

export default text;
