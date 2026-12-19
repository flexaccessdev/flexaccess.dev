import type { ReactNode } from "react";
import {
  MBar,
  MButton,
  MCode,
  MField,
  MHeading,
  MNote,
  MRow,
  MSection,
  MSelect,
  MToggle,
  MValue,
  Mock,
  MockRow,
} from "../mockups";

/* The ezvpn Android app (ezvpn-android: ui/TunnelListScreen.kt,
   TunnelEditScreen.kt, TunnelDetailScreen.kt). */

const NODE_ID = "9fc1d0a9…391a86d71";
const FP = "SHA384:7Hn2c…4LwQx";
const KEY_ID = "mldsa87-id:SuOB…d0ujI3oHtCA";

/** The key icon of the list's Auth keys button. */
function KeyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-label="Auth keys"
      style={{ verticalAlign: "-2px" }}
    >
      <circle
        cx="7"
        cy="12"
        r="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M11 12h10M17 12v4M21 12v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
      />
    </svg>
  );
}

function ListScreen() {
  return (
    <>
      <MHeading
        large
        side={
          <MButton kind="link">
            <KeyIcon /> +
          </MButton>
        }
      >
        ezvpn
      </MHeading>
      <MRow dot="off" title="locked" sub="Disconnected" side={<MToggle />} />
      <MRow dot="ok" title="site" sub="Connected" side={<MToggle on />} />
      <MRow
        dot="off"
        title="site split DNS"
        sub="Disconnected"
        side={<MToggle />}
      />
    </>
  );
}

function EditorScreen() {
  return (
    <>
      <MHeading side={<MButton kind="link">Save</MButton>}>
        ✕ New profile
      </MHeading>
      <MSection label="Profile">
        <MField stacked label="Name" value="home" />
      </MSection>
      <MSection label="Server">
        <MField stacked label="Server node id" value={NODE_ID} mono />
        <MField stacked label="Server key fingerprint" value={FP} mono focus />
        <MNote>
          The fingerprint of the server's key. On every connection this device
          checks that the server proves that key before it sends its own public
          key and authentication proof.
        </MNote>
        <MField
          stacked
          label=""
          control={<MSelect>Auth key: this phone</MSelect>}
        />
        <MNote>
          Add this key's public key ID to the server's authorized_clients file.
        </MNote>
        <MValue label="Public key ID" value={<MCode>{KEY_ID}</MCode>} />
        <MBar>
          <MButton kind="link">Copy public key ID</MButton>
          <MButton kind="link">Share…</MButton>
        </MBar>
        <MButton kind="link">Manage keys…</MButton>
      </MSection>
    </>
  );
}

function DetailScreen() {
  return (
    <>
      <MHeading>← site</MHeading>
      <MSection label="Status">
        <MRow dot="ok" title="Connected" side="13s" />
      </MSection>
      <MSection label="Active routes">
        <MValue label="Assigned IPv4" value="10.231.1.2" mono />
        <MValue label="Assigned IPv6" value="fd7a:e2e:1::2" mono />
        <MValue label="Tunnel routes (IPv4)" value="10.231.1.1/32" mono />
        <MValue label="Tunnel routes (IPv6)" value="fd7a:e2e:1::1/128" mono />
        <MValue label="Bypass routes (IPv4)" value="none" />
      </MSection>
      <MButton>Connection path…</MButton>
      <MButton>Disconnect</MButton>
      <MButton kind="danger">Delete profile</MButton>
    </>
  );
}

export function SetupMocks({
  captions,
}: {
  captions: [ReactNode, ReactNode, ReactNode];
}) {
  return (
    <MockRow
      items={[
        { key: "list", caption: captions[0], content: <ListScreen /> },
        { key: "editor", caption: captions[1], content: <EditorScreen /> },
        { key: "detail", caption: captions[2], content: <DetailScreen /> },
      ]}
    />
  );
}

export function SplitDnsMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <MHeading side={<MButton kind="link">Save</MButton>}>
        ✕ New profile
      </MHeading>
      <MSection label="Split tunnel">
        <MField stacked label="IPv4 routes" value="192.168.50.0/24" mono />
        <MField
          stacked
          label="IPv6 routes"
          placeholder="comma-separated CIDRs, optional"
        />
        <MNote>
          The server gateway is always routed automatically; add CIDRs here to
          route more. 0.0.0.0/0 and ::/0 route all IPv4 or IPv6 traffic (full
          tunnel, experimental), each only if the server assigns that address
          family; the local network stays off the tunnel.
        </MNote>
      </MSection>
      <MSection label="Split DNS (conditional forwarding)">
        <MField stacked label="DNS servers" value="192.168.50.1" mono />
        <MField stacked label="Match domains" value="home.example" mono />
        <MNote>
          Names under the match domains resolve via these DNS servers through
          the tunnel; everything else keeps the network's normal DNS.
        </MNote>
      </MSection>
    </Mock>
  );
}
