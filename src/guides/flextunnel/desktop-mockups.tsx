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
  MSplit,
  MToggle,
  MValue,
  Mock,
} from "../mockups";

/* The flextunnel desktop app (crates/flextunnel-desktop/src/view.rs). */

const NAS_ID = "2914657e…f8f9372c6c";
const SERVER_ID =
  "f6672e86705b7f70687039ce1f4ea717f2ad75918a8edf77c92d85bb7cbe8446";
const NAS_FP = "SHA384:7Hn2c…4LwQx";
const SERVER_FP =
  "SHA384:q3Yt0hX9aLr2mPz6uWc1Jd8sNfE4kGvR7yTb5QoHi0nM3xZaSl9pUe2DgCw6Vb8K";
const KEY_ID = "mldsa87-id:3fJq…Zm0w";

type Selected = "client" | "nas" | "new" | "server" | "setup" | "keys";

function Sidebar({
  selected,
  server = "running",
  destinations = true,
}: {
  selected: Selected;
  server?: "running" | "none";
  destinations?: boolean;
}) {
  return (
    <>
      <span className="m-label">Client</span>
      <MRow
        dot={destinations ? "ok" : "off"}
        title="Proxy & forwards"
        sub={destinations ? "running · 2 connected" : "needs a destination"}
        selected={selected === "client"}
      />
      <MBar>
        <span className="m-label">Destinations</span>
        <span style={{ marginLeft: "auto" }}>
          <MButton kind="tinted">+</MButton>
        </span>
      </MBar>
      {destinations ? (
        <>
          <MRow
            dot="ok"
            title="nas"
            sub="connected"
            selected={selected === "nas"}
          />
          <MRow dot="ok" title="lab" sub="connected" />
        </>
      ) : (
        <MNote>No destinations yet.</MNote>
      )}
      <span className="m-label">Server</span>
      {server === "running" ? (
        <MRow
          dot="ok"
          title="This computer"
          sub="running · no clients"
          selected={selected === "server"}
        />
      ) : (
        <MRow title="Set up server…" selected={selected === "setup"} />
      )}
      <MRow title="Keys" selected={selected === "keys"} />
      <MRow title="Logs" />
    </>
  );
}

function Window({
  selected,
  server,
  destinations,
  caption,
  children,
}: {
  selected: Selected;
  server?: "running" | "none";
  destinations?: boolean;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <Mock frame="mac" title="flextunnel" caption={caption}>
      <MSplit
        sidebar={
          <Sidebar
            selected={selected}
            server={server}
            destinations={destinations}
          />
        }
      >
        {children}
      </MSplit>
    </Mock>
  );
}

export function ClientMock({ caption }: { caption: ReactNode }) {
  return (
    <Window selected="client" caption={caption}>
      <MHeading
        status={<MPill>running</MPill>}
        side={<MToggle on label="Enabled" />}
      >
        Client
      </MHeading>
      <MSection label="Proxies" action={<MButton kind="link">Edit</MButton>}>
        <MCard>
          <MValue
            label="SOCKS5 proxy"
            value="127.0.0.1:1080"
            mono
            actions={<MButton kind="link">Copy</MButton>}
          />
          <MValue label="HTTP proxy" value="off" mono />
          <MValue
            label="Status page"
            value="http://flextunnel.internal/"
            mono
            actions={<MButton kind="link">Copy</MButton>}
          />
        </MCard>
      </MSection>
      <MSection
        label="Direct paths"
        action={<MButton kind="link">Edit</MButton>}
      >
        <MCard>
          <MValue label="VPN paths" value="kept off" mono />
        </MCard>
      </MSection>
      <MSection
        label="Port forwards · 1"
        action={<MButton kind="tinted">+ Add</MButton>}
      >
        <MCard>
          <MRow
            title={
              <>
                postgres <MPill>listening</MPill>{" "}
                <span className="m-note">via nas</span>
              </>
            }
            sub={<MCode>localhost:5432 → db.home.example:5432</MCode>}
            side={
              <>
                <MButton kind="link">Edit</MButton>
                <MButton kind="danger">Delete…</MButton>
                <MToggle on />
              </>
            }
          />
        </MCard>
      </MSection>
    </Window>
  );
}

export function KeysMock({ caption }: { caption: ReactNode }) {
  return (
    <Window selected="keys" caption={caption}>
      <MSection
        label="Auth keys · 1"
        action={<MButton kind="tinted">+ Add key</MButton>}
      >
        <MCard>
          <MBar>
            <strong>this mac</strong>
            <span style={{ marginLeft: "auto" }} />
            <MButton kind="link">Edit</MButton>
            <MButton kind="link">Export…</MButton>
            <MButton kind="danger">Delete…</MButton>
          </MBar>
          <MValue
            label="Public key ID"
            value={KEY_ID}
            mono
            actions={<MButton kind="link">Copy</MButton>}
          />
          <MNote>Used by: nas, lab</MNote>
        </MCard>
      </MSection>
    </Window>
  );
}

export function DestinationEditorMock({ caption }: { caption: ReactNode }) {
  return (
    <Window selected="new" server="none" destinations={false} caption={caption}>
      <MSection label="New destination">
        <MCard>
          <MField label="Name" value="nas" />
          <MField label="Server node id" value={NAS_ID} mono />
          <MField label="Server key" value={NAS_FP} mono />
          <MField
            label="Auth key"
            control={<MSelect>this mac</MSelect>}
            side={<MButton>Add key…</MButton>}
          />
          <MValue
            label="Public key ID"
            value={KEY_ID}
            mono
            actions={<MButton kind="link">Copy</MButton>}
          />
          <MField label="Routed domains" value="*.home.example" />
          <MField label="Routed CIDRs" value="192.168.1.0/24" focus />
          <MField
            label=""
            control={<MButton>Fetch from server</MButton>}
            hint="Fills the two fields above with what the server routes."
          />
          <MField
            label="Relay URLs"
            placeholder="comma-separated, optional — two or more for failover"
          />
          <MField
            label="Relay auth token"
            placeholder="optional, custom https:// or wss:// relays, or http:// on localhost"
          />
        </MCard>
      </MSection>
      <MBar>
        <MButton kind="primary">Save</MButton>
        <MButton>Cancel</MButton>
      </MBar>
    </Window>
  );
}

export function DestinationMock({ caption }: { caption: ReactNode }) {
  return (
    <Window selected="nas" caption={caption}>
      <MSection
        label="Destination"
        action={
          <MBar>
            <MButton kind="link">Connection path</MButton>
            <MButton kind="link">Edit</MButton>
          </MBar>
        }
      >
        <MCard>
          <MValue label="Name" value="nas" mono />
          <MValue
            label="Server node id"
            value={NAS_ID}
            mono
            actions={<MButton kind="link">Copy</MButton>}
          />
          <MValue
            label="Server key"
            value={NAS_FP}
            mono
            actions={<MButton kind="link">Copy</MButton>}
          />
          <MValue label="Auth key" value="this mac" />
          <MValue label="Relays" value="default" mono />
        </MCard>
      </MSection>
      <MSection label="Routing">
        <MCard>
          <MNote>This server's own loopback, on any port:</MNote>
          <MCode>nas.localhost.flextunnel.internal</MCode>
          <MNote>1 domain(s), 1 CIDR(s) also sent through this server:</MNote>
          <MCode>*.home.example</MCode>
          <MCode>192.168.1.0/24</MCode>
          <MNote>The server's status page, through the client's proxy:</MNote>
          <MCode>http://flextunnel.internal/servers/nas/</MCode>
        </MCard>
      </MSection>
    </Window>
  );
}

export function ForwardEditorMock({ caption }: { caption: ReactNode }) {
  return (
    <Window selected="client" caption={caption}>
      <MSection label="Add forward">
        <MCard>
          <MField label="Label" value="postgres" />
          <MField label="Local port" value="5432" mono />
          <MField label="Remote host" value="db.home.example" mono />
          <MField label="Remote port" value="5432" mono />
          <MField label="Enabled" control={<MToggle on />} />
          <MBar>
            <MButton kind="primary">Save</MButton>
            <MButton>Cancel</MButton>
          </MBar>
        </MCard>
      </MSection>
    </Window>
  );
}

export function ServerIntroMock({ caption }: { caption: ReactNode }) {
  const step = (n: string, title: string, body: string) => (
    <MRow
      title={
        <>
          <MPill tone="accent">{n}</MPill> <strong>{title}</strong>
        </>
      }
      sub={body}
    />
  );
  return (
    <Window selected="setup" server="none" caption={caption}>
      <MHeading>Run a server on this computer</MHeading>
      <MNote>
        Let your other devices — a laptop, a phone — reach this computer, and
        the network it is on, from anywhere. Nothing to open on your router.
      </MNote>
      <MSection label="How it works">
        <MCard>
          {step(
            "1",
            "An identity",
            "This computer gets a permanent endpoint id — the address clients enter when adding a connection.",
          )}
          {step(
            "2",
            "Authorized clients",
            "Only the devices you authorize can connect: each has an auth key, whose public key ID you add here.",
          )}
          {step(
            "3",
            "What clients reach",
            "This computer's localhost (on by default; untick Loopback in the server settings to turn it off). Optionally more — domains or networks reachable from here.",
          )}
        </MCard>
      </MSection>
      <MButton kind="primary">Set up server</MButton>
    </Window>
  );
}

export function ServerMock({ caption }: { caption: ReactNode }) {
  return (
    <Window selected="server" caption={caption}>
      <MHeading
        status={
          <>
            <MPill>running</MPill>
            <span className="m-note">for 10s · no clients connected</span>
          </>
        }
        side={<MToggle on label="Enabled" />}
      >
        Server
      </MHeading>
      <MSection label="Endpoint ID">
        <MCard>
          <MBar>
            <span className="m-input m-mono">{SERVER_ID}</span>
            <MButton kind="tinted">Copy</MButton>
          </MBar>
          <MBar>
            <MButton>Replace identity…</MButton>
            <MButton>Export key…</MButton>
          </MBar>
        </MCard>
      </MSection>
      <MSection label="Key fingerprint">
        <MCard>
          <MBar>
            <span className="m-input m-mono">{SERVER_FP}</span>
            <MButton kind="tinted">Copy</MButton>
          </MBar>
          <MNote>
            Share this with your clients too: they enter it as the server key
            when adding a connection, and connect only to a server that proves
            the key behind it.
          </MNote>
          <MBar>
            <MButton>Replace key…</MButton>
            <MButton>Export key…</MButton>
          </MBar>
        </MCard>
      </MSection>
      <MSection
        label="Authorized clients · 1"
        action={<MButton kind="tinted">+ Authorize client</MButton>}
      >
        <MCard>
          <MRow
            dot="off"
            title={
              <>
                phone <span className="m-note">not connected</span>
              </>
            }
            sub={<MCode>{KEY_ID}</MCode>}
            side={
              <>
                <MButton kind="link">Copy</MButton>
                <MButton kind="danger">Remove…</MButton>
              </>
            }
          />
        </MCard>
      </MSection>
      <MSection
        label="Tunnel set & relays"
        action={<MButton kind="link">Edit</MButton>}
      >
        <MCard>
          <MNote>
            always reachable by clients (&lt;name&gt; is each client's name for
            this server):
          </MNote>
          <MCode>&lt;name&gt;.localhost.flextunnel.internal</MCode>
          <MValue label="Relays" value="default" mono />
          <MValue label="VPN paths" value="kept off" mono />
        </MCard>
      </MSection>
    </Window>
  );
}

export function TrayMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="menu" caption={caption}>
      <MMenu
        items={[
          { label: "Open flextunnel…" },
          "-",
          { label: "Client running · 2 of 2 connected", muted: true },
          { label: "Disable Client" },
          "-",
          { label: "Server running · no clients connected", muted: true },
          { label: "Disable Server" },
          { label: "Copy Endpoint ID" },
          { label: "Copy Key Fingerprint" },
          "-",
          { label: "✓ Open at Login" },
          "-",
          { label: "flextunnel vX.Y.Z (protocol N)", muted: true },
          { label: "Quit flextunnel" },
        ]}
      />
    </Mock>
  );
}
