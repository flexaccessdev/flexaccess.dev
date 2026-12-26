import type { ReactNode } from "react";
import {
  MBar,
  MButton,
  MCard,
  MCode,
  MDot,
  MField,
  MHeading,
  MMenu,
  MNote,
  MPill,
  MRow,
  MSection,
  MSegmented,
  MSelect,
  MSplit,
  MToggle,
  MValue,
  Mock,
} from "../mockups";

/* The ezvpn Windows app (ezvpn-windows: MainWindow.xaml, Views/*.xaml,
   Services/TrayIcon.cs). */

const NODE_ID = "98d38e81…a839fc93344a";
const FP = "SHA384:7Hn2c…4LwQx";
const KEY_ID = "mldsa87-id:5qiW…KPXEDaCw";

function Sidebar({ profile }: { profile?: boolean }) {
  return (
    <div style={{ display: "grid", gap: 6, height: "100%" }}>
      <div>
        <MHeading>ezvpn</MHeading>
        <MNote>vX.Y.Z · core vX.Y.Z · protocol N</MNote>
      </div>
      {profile ? (
        <MRow dot="ok" title="work" sub="Connected · 10.77.0.2" selected />
      ) : null}
      <div style={{ alignSelf: "end", display: "grid", gap: 6 }}>
        <MButton>+ Add profile</MButton>
        <MButton>Auth keys</MButton>
      </div>
    </div>
  );
}

function Window({
  profile,
  caption,
  children,
}: {
  profile?: boolean;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <Mock frame="windows" title="ezvpn" caption={caption}>
      <MSplit sidebar={<Sidebar profile={profile} />}>{children}</MSplit>
    </Mock>
  );
}

/** A ContentDialog over the window. */
function Dialog({
  title,
  buttons,
  children,
}: {
  title: string;
  buttons: ReactNode;
  children: ReactNode;
}) {
  return (
    <MCard>
      <MHeading>{title}</MHeading>
      {children}
      <MBar end>{buttons}</MBar>
    </MCard>
  );
}

export function WelcomeMock({ caption }: { caption: ReactNode }) {
  return (
    <Window caption={caption}>
      <div style={{ textAlign: "center", padding: "56px 16px" }}>
        <MHeading>
          <span style={{ margin: "0 auto" }}>Welcome to ezvpn</span>
        </MHeading>
        <MNote>
          Setting up takes two steps. First create an auth key and add its
          public key ID to the server's authorized_clients file. Then add a
          profile with the server's node id.
        </MNote>
        <div style={{ marginTop: 12 }}>
          <MBar>
            <span style={{ margin: "0 auto", display: "inline-flex", gap: 8 }}>
              <MButton kind="primary">Create an auth key</MButton>
              <MButton>Add profile</MButton>
            </span>
          </MBar>
        </div>
      </div>
    </Window>
  );
}

export function KeysMock({ caption }: { caption: ReactNode }) {
  return (
    <Window caption={caption}>
      <Dialog title="Auth keys" buttons={<MButton>Done</MButton>}>
        <MNote>
          Each profile signs in with one of these keys. The server accepts a key
          once its public key ID is in the server's authorized_clients file.
        </MNote>
        <MRow title="this pc" sub={<MCode>{KEY_ID}</MCode>} />
        <MBar>
          <MButton>Copy public key ID</MButton>
          <MButton>Rename</MButton>
          <MButton>Copy secret key</MButton>
          <MButton>Delete</MButton>
        </MBar>
        <strong>Add a key</strong>
        <MField stacked label="Name" placeholder="e.g. this pc" />
        <MBar>
          <MSegmented
            options={["Generate a new key", "Enter an existing key"]}
            selected={0}
          />
        </MBar>
        <MButton kind="primary">Generate key</MButton>
      </Dialog>
    </Window>
  );
}

export function ProfileEditorMock({ caption }: { caption: ReactNode }) {
  return (
    <Window caption={caption}>
      <Dialog
        title="Add profile"
        buttons={
          <>
            <MButton kind="primary">Save</MButton>
            <MButton>Cancel</MButton>
          </>
        }
      >
        <MField stacked label="Name" value="work" />
        <MField
          stacked
          label="Server node id"
          value={NODE_ID}
          mono
          hint="Printed by the server when it starts."
        />
        <MField
          stacked
          label="Server key fingerprint"
          value={FP}
          mono
          hint="Logged by the server at startup."
        />
        <MField
          stacked
          label="Auth key"
          control={<MSelect>this pc</MSelect>}
          side={<MButton>Manage keys…</MButton>}
          hint={
            <>
              Public key ID — must be in the server's authorized_clients:{" "}
              <MCode>{KEY_ID}</MCode>
            </>
          }
        />
        <MField
          stacked
          label="IPv4 routes"
          value="10.0.0.0/8"
          focus
          hint="CIDRs sent through the tunnel, comma-separated. The server's gateway is always reachable."
        />
        <MField stacked label="IPv6 routes" placeholder="fd00::/8" />
      </Dialog>
    </Window>
  );
}

export function ProfileAdvancedMock({ caption }: { caption: ReactNode }) {
  return (
    <Window caption={caption}>
      <Dialog
        title="Edit profile"
        buttons={
          <>
            <MButton kind="primary">Save</MButton>
            <MButton>Cancel</MButton>
          </>
        }
      >
        <MSection label="Advanced">
          <MField
            stacked
            label="Custom relay URLs"
            placeholder="https://relay.example.com"
            hint="Comma-separated. Leave blank to use the default iroh relays; otherwise list every relay the server is configured with."
          />
          <MField
            stacked
            label="Relay token"
            placeholder="Only with custom https:// or wss:// relays, or http:// on localhost"
          />
          <MToggle on label="QUIC address discovery" />
          <MToggle
            on
            label="Reconnect automatically when the connection drops"
          />
          <MField
            stacked
            label="Give up after this many attempts"
            placeholder="No limit"
          />
        </MSection>
      </Dialog>
    </Window>
  );
}

function Detail() {
  return (
    <>
      <MHeading
        side={
          <>
            <MButton>Edit</MButton>
            <MButton>Delete</MButton>
          </>
        }
      >
        work
      </MHeading>
      <MCard>
        <MRow
          dot="ok"
          title={<strong>Connected</strong>}
          sub="Up 00:00:09 · 10.77.0.2"
          side={<MButton>Disconnect</MButton>}
        />
      </MCard>
      <MSection
        label="Connection"
        action={<MButton kind="link">Connection path…</MButton>}
      >
        <MCard>
          <MValue label="Assigned IP" value="10.77.0.2" />
          <MValue label="Gateway" value="10.77.0.1" />
          <MValue label="Mode" value="ipv4" />
          <MValue label="Routes" value="192.168.50.0/24" />
          <MValue label="Bypass" value="—" />
        </MCard>
      </MSection>
      <MSection
        label="Profile"
        action={<span className="m-note">Disconnect to edit</span>}
      >
        <MCard>
          <MValue
            label="Server node id"
            value={NODE_ID}
            mono
            actions={<MButton>Copy</MButton>}
          />
          <MValue
            label="Server key fingerprint"
            value={FP}
            mono
            actions={<MButton>Copy</MButton>}
          />
          <MValue label="Auth key" value="this pc" />
          <MValue label="Relays" value="Default iroh relays" />
          <MValue label="Routes" value="192.168.50.0/24" />
          <MValue label="Reconnect" value="Automatic, no attempt limit" />
        </MCard>
      </MSection>
    </>
  );
}

export function DetailMock({ caption }: { caption: ReactNode }) {
  return (
    <Window profile caption={caption}>
      <Detail />
    </Window>
  );
}

export function ConnectionPathMock({ caption }: { caption: ReactNode }) {
  return (
    <Window profile caption={caption}>
      <Dialog
        title="Connection path"
        buttons={
          <>
            <MButton>Refresh</MButton>
            <MButton kind="primary">Done</MButton>
          </>
        }
      >
        <MBar>
          <MDot tone="warn" />
          <MCode>Relay https://relay.example.com/ (rtt 36ms)</MCode>
        </MBar>
        <MBar>
          <MDot tone="ok" />
          <MCode>Direct 192.168.1.20:58328 (rtt 3ms)</MCode>
          <MPill>active</MPill>
        </MBar>
        <MNote>
          Snapshot taken just now — how this session reaches the server. Direct
          paths are peer-to-peer; relay paths hop through an iroh relay.
        </MNote>
      </Dialog>
    </Window>
  );
}

export function TrayMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="menu" width={260} caption={caption}>
      <MMenu
        items={[
          { label: "ezvpn vX.Y.Z", muted: true },
          "-",
          { label: "Show ezvpn" },
          "-",
          {
            label: (
              <span style={{ display: "flex", gap: 12 }}>
                ✓ work
                <span className="m-note" style={{ marginLeft: "auto" }}>
                  Connected
                </span>
              </span>
            ),
          },
          "-",
          { label: "Disconnect" },
          "-",
          { label: "Quit ezvpn" },
        ]}
      />
    </Mock>
  );
}
