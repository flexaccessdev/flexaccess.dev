import type { ReactNode } from "react";
import {
  MBar,
  MButton,
  MCard,
  MCode,
  MField,
  MHeading,
  MMenu,
  MNote,
  MPill,
  MRow,
  MSection,
  MSelect,
  MToggle,
  MValue,
  Mock,
  MockRow,
} from "../mockups";

/* The ezvpn macOS and iOS app (ezvpn-apple: TunnelEditView, TunnelDetailView,
   ConnPathSheet, KeysView, MenuBarView). */

const NODE_ID = "92dda922…d135790f24e";
const FP = "SHA384:7Hn2c…4LwQx";
const KEY_ID = "mldsa87-id:gU6s…dIFc41xUQ";

function Sheet({
  title,
  buttons,
  children,
}: {
  title: string;
  buttons: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <MHeading>{title}</MHeading>
      {children}
      <MBar end>{buttons}</MBar>
    </>
  );
}

const editorButtons = (
  <>
    <MButton>Cancel</MButton>
    <MButton kind="primary">Save</MButton>
  </>
);

export function KeysMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="mac" title="ezvpn" width={480} caption={caption}>
      <Sheet
        title="Auth Keys"
        buttons={
          <>
            <MButton>Done</MButton>
            <MButton>+ Add key ▾</MButton>
          </>
        }
      >
        <MCard>
          <MRow
            title="this mac"
            sub={<MCode>{KEY_ID}</MCode>}
            side={<MButton kind="link">⋯ ▾</MButton>}
          />
        </MCard>
        <MNote>
          A profile authenticates with the key it selects. Deleting a key here
          doesn't disconnect profiles already saved with it — re-save a profile
          to change the key it uses.
        </MNote>
      </Sheet>
    </Mock>
  );
}

export function ProfileEditorMocks({
  captions,
}: {
  captions: [ReactNode, ReactNode];
}) {
  return (
    <MockRow
      frame="mac"
      title="ezvpn"
      items={[
        {
          key: "editor",
          caption: captions[0],
          content: (
            <Sheet title="New Profile" buttons={editorButtons}>
              <MSection label="Profile">
                <MCard>
                  <MField stacked label="Name" value="home" />
                </MCard>
              </MSection>
              <MSection label="Server">
                <MCard>
                  <MField stacked label="Server node id" value={NODE_ID} mono />
                  <MField
                    stacked
                    label={
                      <>
                        Server key fingerprint{" "}
                        <span className="m-note">SHA384:…</span>
                      </>
                    }
                    value={FP}
                    mono
                  />
                  <MField
                    stacked
                    label="Auth key"
                    control={<MSelect>this mac</MSelect>}
                  />
                  <MValue
                    label="Public key ID"
                    value={<MCode>{KEY_ID}</MCode>}
                    actions={<MButton>Copy</MButton>}
                  />
                  <MButton>Manage keys…</MButton>
                </MCard>
              </MSection>
              <MNote>
                The server logs its node id and key fingerprint at startup. This
                device connects only to a server that proves the key behind the
                fingerprint, and sends it neither this device's ML-DSA-87 public
                key and proof nor any VPN traffic until it has.
              </MNote>
            </Sheet>
          ),
        },
        {
          key: "routes",
          caption: captions[1],
          content: (
            <Sheet title="New Profile" buttons={editorButtons}>
              <MSection label="Custom relays">
                <MCard>
                  <MField
                    stacked
                    label={
                      <>
                        Relay URLs{" "}
                        <span className="m-note">
                          comma-separated, optional
                        </span>
                      </>
                    }
                  />
                  <MField
                    stacked
                    label={
                      <>
                        Relay token{" "}
                        <span className="m-note">
                          optional, custom https:// or wss:// relays, or http://
                          on localhost
                        </span>
                      </>
                    }
                  />
                  <MBar>
                    QUIC address discovery
                    <span style={{ marginLeft: "auto" }}>
                      <MToggle on />
                    </span>
                  </MBar>
                </MCard>
              </MSection>
              <MSection label="Tunnel routes (IPv4 CIDRs)">
                <MCard>
                  <MField
                    stacked
                    label="IPv4 routes"
                    value="192.168.1.0/24"
                    focus
                  />
                </MCard>
              </MSection>
              <MNote>
                The server gateway is always routed automatically; add CIDRs
                here to route more. 0.0.0.0/0 and ::/0 route all IPv4 or IPv6
                traffic (full tunnel, experimental), each only if the server
                assigns that address family; the local network stays off the
                tunnel.
              </MNote>
            </Sheet>
          ),
        },
      ]}
    />
  );
}

export function MenuBarMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="menu" width={240} caption={caption}>
      <MMenu
        items={[
          { label: "Open ezvpn" },
          "-",
          { label: "Profiles", muted: true },
          { label: "Disconnect home" },
          "-",
          { label: "Quit ezvpn" },
        ]}
      />
    </Mock>
  );
}

export function StatusMocks({
  captions,
}: {
  captions: [ReactNode, ReactNode];
}) {
  return (
    <MockRow
      frame="mac"
      title="home"
      items={[
        {
          key: "detail",
          caption: captions[0],
          content: (
            <>
              <MSection label="Status">
                <MCard>
                  <MRow dot="ok" title="Connected" side="13 sec" />
                </MCard>
              </MSection>
              <MSection label="Active routes">
                <MCard>
                  <MValue label="Assigned IPv4" value="10.88.5.2" mono />
                  <MValue
                    label="Tunnel routes (IPv4)"
                    value={
                      <>
                        10.88.5.1/32
                        <br />
                        192.168.1.0/24
                      </>
                    }
                    mono
                  />
                  <MValue label="Tunnel routes (IPv6)" value="none" />
                  <MValue label="Bypass routes (IPv4)" value="none" />
                  <MValue label="Bypass routes (IPv6)" value="none" />
                </MCard>
              </MSection>
              <MButton>Connection path…</MButton>
            </>
          ),
        },
        {
          key: "path",
          caption: captions[1],
          content: (
            <Sheet
              title="Connection path"
              buttons={
                <>
                  <MButton>Done</MButton>
                  <MButton kind="primary">Refresh</MButton>
                </>
              }
            >
              <MCard>
                <MRow
                  dot="warn"
                  mono
                  title="Relay https://relay.example.com/ (rtt 48ms)"
                />
                <MRow
                  dot="ok"
                  mono
                  title="Direct 203.0.113.20:48798 (rtt 12ms)"
                  side={<MPill>active</MPill>}
                />
              </MCard>
              <MNote>
                Snapshot taken just now — how this session reaches the server.
                Direct paths are peer-to-peer; relay paths hop through an iroh
                relay.
              </MNote>
            </Sheet>
          ),
        },
      ]}
    />
  );
}
