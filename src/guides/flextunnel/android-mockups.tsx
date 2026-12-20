import type { ReactNode } from "react";
import {
  MBar,
  MButton,
  MCard,
  MCode,
  MField,
  MHeading,
  MNote,
  MRow,
  MSection,
  MSelect,
  MToggle,
  MockRow,
} from "../mockups";

/* The flextunnel Android app (flextunnel-android: ui/HomeScreen.kt,
   EditScreens.kt, SettingsScreen.kt). */

const NODE_ID = "42268974…7e059cf5a1";
const FP = "SHA384:7Hn2c…4LwQx";

function HomeScreen() {
  return (
    <>
      <MHeading
        large
        side={
          <>
            <MButton kind="link">?</MButton>
            <MButton kind="link">Settings</MButton>
          </>
        }
      >
        Flextunnel
      </MHeading>
      <MCard>
        <MRow
          dot="off"
          title="Off"
          side={<MButton kind="primary">Start</MButton>}
        />
        <MRow
          title="SOCKS5 proxy"
          sub={<MCode>127.0.0.1:1080</MCode>}
          side={<MButton kind="link">Copy</MButton>}
        />
        <MButton kind="link">How to use it: remote DNS, other apps</MButton>
      </MCard>
      <MSection label="Destinations" action={<MButton kind="link">+</MButton>}>
        <MRow dot="off" title="nas" sub="nas.localhost.flextunnel.internal" />
      </MSection>
      <MSection label="Port forwards" action={<MButton kind="link">+</MButton>}>
        <MRow
          title="NAS web UI"
          sub={
            <MCode>127.0.0.1:8080 → nas.localhost.flextunnel.internal:80</MCode>
          }
          side={<MToggle on />}
        />
      </MSection>
      <MNote>Flextunnel X.Y.Z · core X.Y.Z · protocol N · alpha</MNote>
    </>
  );
}

function DestinationScreen() {
  return (
    <>
      <MHeading side={<MButton kind="link">Save</MButton>}>
        ← Add destination
      </MHeading>
      <MField stacked label="Name (one DNS label, e.g. machine1)" value="nas" />
      <MNote>
        Reach the server's own ports as nas.localhost.flextunnel.internal,
        unless the server turns its loopback off.
      </MNote>
      <MField stacked label="Server node id" value={NODE_ID} mono />
      <MField
        stacked
        label="Server key fingerprint (SHA384:…)"
        value={FP}
        mono
      />
      <MNote>
        The server shows its node id and key fingerprint at startup. This phone
        connects only to a server that proves the key behind the fingerprint.
      </MNote>
      <MSection label="Routes (optional)">
        <MField
          stacked
          label="Domains: name, *.suffix or *"
          value="*.home.example"
          mono
        />
        <MField
          stacked
          label="IP ranges: 10.0.0.0/8, one address"
          value="192.168.50.0/24"
          mono
          focus
        />
        <MButton>Fetch from server</MButton>
        <MNote>
          Fills the routes with the server's own lists, using the auth key and
          relays from Settings.
        </MNote>
      </MSection>
    </>
  );
}

function SettingsScreen() {
  return (
    <>
      <MHeading side={<MButton kind="link">Save</MButton>}>← Settings</MHeading>
      <MSection label="Auth key">
        <MField
          stacked
          label=""
          control={<MSelect>phone</MSelect>}
          side={<MButton kind="link">Manage</MButton>}
        />
        <MNote>
          Every destination's server must list this key's public key ID in its
          authorized_clients file.
        </MNote>
      </MSection>
      <MSection label="SOCKS5 proxy">
        <MBar>
          On
          <span style={{ marginLeft: "auto" }}>
            <MToggle on />
          </span>
        </MBar>
        <MField stacked label="Port on 127.0.0.1" value="1080" mono />
      </MSection>
      <MSection label="Relays">
        <MField
          stacked
          label=""
          placeholder="Custom relay URLs, one per line (empty: defaults)"
        />
        <MField
          stacked
          label=""
          placeholder="Relay auth token (https:// relays only)"
        />
        <MBar>
          QUIC address discovery
          <span style={{ marginLeft: "auto" }}>
            <MToggle on />
          </span>
        </MBar>
        <MNote>Custom relays only; the default relays keep their own.</MNote>
      </MSection>
      <MSection label="Other VPNs">
        <MBar>
          Keep connections off other VPNs
          <span style={{ marginLeft: "auto" }}>
            <MToggle on />
          </span>
        </MBar>
        <MField
          stacked
          label=""
          placeholder="Excluded networks, one per line"
        />
      </MSection>
    </>
  );
}

export function AndroidMocks({
  captions,
}: {
  captions: [ReactNode, ReactNode, ReactNode];
}) {
  return (
    <MockRow
      items={[
        { key: "home", caption: captions[0], content: <HomeScreen /> },
        {
          key: "destination",
          caption: captions[1],
          content: <DestinationScreen />,
        },
        { key: "settings", caption: captions[2], content: <SettingsScreen /> },
      ]}
    />
  );
}
