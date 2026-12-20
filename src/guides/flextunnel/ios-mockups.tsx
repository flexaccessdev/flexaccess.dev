import type { ReactNode } from "react";
import {
  MBar,
  MButton,
  MCard,
  MCode,
  MDot,
  MField,
  MHeading,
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

/* The flextunnel iOS app (flextunnel-ios: ContentView, DestinationEditSheet,
   PortForward/ProxyOnlyView, Browser/*) and the status pages the flextunnel
   core serves (crates/flextunnel-core/templates). */

const SITE_ID = "84bb65d4…2ffd6986e329";
const PLAIN_ID = "e9fbbc1b…79091f63fcf";
const FP = "SHA384:7Hn2c…4LwQx";
const KEY_ID = "mldsa87-id:7om3X…ZSEy7IiSCg";

/* ---------------------------- Setup screen ---------------------------- */

function Destinations() {
  return (
    <MSection label="Destinations">
      <MCard>
        <MRow
          title="site"
          mono
          sub={
            <>
              <MCode>{SITE_ID}</MCode>
              <br />
              The server itself and 3 routes
            </>
          }
          chevron
        />
        <MRow
          title="plain"
          mono
          sub={
            <>
              <MCode>{PLAIN_ID}</MCode>
              <br />
              The server itself only
            </>
          }
          chevron
        />
        <MButton kind="link">+ Add Destination</MButton>
      </MCard>
      <MNote>
        Each destination is a server, under the name you give it:
        &lt;name&gt;.localhost.flextunnel.internal with a port is the port on
        the server itself, unless it turns its loopback off, and its routes are
        the other hosts sent through it.
      </MNote>
    </MSection>
  );
}

function ThisDevice({ relays }: { relays?: boolean }) {
  return (
    <MSection label="This device">
      <MCard>
        <MField
          stacked
          label={
            <>
              Auth key{" "}
              <span className="m-note">
                public key ID — give it to each server's operator
              </span>
            </>
          }
          control={<MSelect>E2E</MSelect>}
          side={<MButton kind="link">Manage…</MButton>}
          hint={<MCode>{KEY_ID}</MCode>}
        />
        <MField
          stacked
          label={
            <>
              Relay URLs{" "}
              <span className="m-note">comma-separated, optional</span>
            </>
          }
          value={relays ? "https://relay.example.com" : undefined}
          placeholder=""
        />
        <MField
          stacked
          label={
            <>
              Relay auth token{" "}
              <span className="m-note">
                optional, custom https:// or wss:// relays only
              </span>
            </>
          }
          placeholder=""
        />
        {relays && (
          <MBar>
            Relays serve QUIC address discovery
            <span style={{ marginLeft: "auto" }}>
              <MToggle on={false} />
            </span>
          </MBar>
        )}
        <MBar>
          Keep connections off other VPNs
          <span style={{ marginLeft: "auto" }}>
            <MToggle on />
          </span>
        </MBar>
        <MField
          stacked
          label={
            <>
              Excluded networks{" "}
              <span className="m-note">optional, e.g. 10.147.0.0/16</span>
            </>
          }
          placeholder=""
        />
      </MCard>
    </MSection>
  );
}

export function SetupMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <MHeading large>flextunnel</MHeading>
      <Destinations />
    </Mock>
  );
}

export function RelaysMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <ThisDevice relays />
    </Mock>
  );
}

export function DestinationEditorMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <MHeading
        side={<MButton kind="link">Save</MButton>}
        status={<MButton kind="link">Cancel</MButton>}
      >
        Add Destination
      </MHeading>
      <MSection label="Server">
        <MCard>
          <MField stacked label="" placeholder="Name (e.g. nas)" />
          <MField stacked label="" value={SITE_ID} mono />
          <MField stacked label="" value={FP} mono />
        </MCard>
        <MNote>
          The server shows its node id and key fingerprint at startup; this
          device connects only to a server that proves the key behind the
          fingerprint.
        </MNote>
      </MSection>
      <MSection label="Also send through it">
        <MCard>
          <MField
            stacked
            label=""
            placeholder="Domains (e.g. *.corp.example)"
            mono
          />
          <MField stacked label="" value="203.0.113.0/24" mono />
          <MButton kind="link">Fetch from Server</MButton>
          <MNote>Filled in the server's 0 domain(s) and 1 IP range(s).</MNote>
        </MCard>
      </MSection>
    </Mock>
  );
}

/* ------------------------------- Browser ------------------------------ */

function Browser({
  address,
  children,
}: {
  address: string;
  children: ReactNode;
}) {
  return (
    <>
      <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="m-input" style={{ flex: 1, textAlign: "center" }}>
          {address}
        </span>
        <span title="Tunnel status">
          <MDot tone="ok" />
        </span>
      </span>
      <div style={{ minHeight: 300, display: "grid", alignContent: "start" }}>
        {children}
      </div>
      <MBar>
        <span
          className="m-note"
          style={{
            display: "flex",
            justifyContent: "space-around",
            width: "100%",
          }}
        >
          <span>Tabs</span>
          <span>Library</span>
          <span>‹</span>
          <span>›</span>
          <span>Share</span>
          <span>⋯</span>
        </span>
      </MBar>
    </>
  );
}

export function PageMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <Browser address="wiki.corp.example">
        <div style={{ fontFamily: "Georgia, serif", padding: "8px 2px" }}>
          <div style={{ fontSize: "1.3em", fontWeight: 700 }}>Team wiki</div>
          <p>
            <u>Runbooks</u>
          </p>
          <p>
            <u>Download archive</u>
          </p>
        </div>
      </Browser>
    </Mock>
  );
}

export function TunnelSheetMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <MHeading side={<MButton kind="link">Done</MButton>}>Tunnel</MHeading>
      <MSection label="site">
        <MCard>
          <MRow dot="ok" title="Connected" />
          <MRow
            title="site.localhost.flextunnel.internal"
            mono
            sub="with a port: the server itself, if it allows loopback"
          />
          <MRow title="*.corp.example" mono />
          <MRow title="10.20.0.0/16" mono />
          <MBar>
            <MButton kind="link">Connection Path</MButton>
            <MButton kind="link">Server Status Page</MButton>
          </MBar>
        </MCard>
      </MSection>
      <MSection label="plain">
        <MCard>
          <MRow dot="off" title="Idle" />
          <MRow
            title="plain.localhost.flextunnel.internal"
            mono
            sub="with a port: the server itself, if it allows loopback"
          />
          <MButton kind="link">Server Status Page</MButton>
        </MCard>
      </MSection>
    </Mock>
  );
}

/** A status page the flextunnel core serves, as the in-app browser shows it. */
function StatusPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Browser address="flextunnel.internal">
      <MHeading>{title}</MHeading>
      <MNote>flextunnel X.Y.Z (protocol N)</MNote>
      {children}
    </Browser>
  );
}

export function StatusPageMocks({
  captions,
}: {
  captions: [ReactNode, ReactNode];
}) {
  return (
    <MockRow
      items={[
        {
          key: "client",
          caption: captions[0],
          content: (
            <StatusPage title="flextunnel client status">
              <MSection label="This client">
                <MCard>
                  <MValue label="SOCKS5 proxy" value="127.0.0.1:59963" mono />
                  <MValue label="HTTP proxy" value="off" mono />
                  <MValue label="Idle timeout" value="5m 00s" />
                </MCard>
              </MSection>
              <MSection label="Routing">
                <MCard>
                  <MNote>
                    Most specific first: a request goes to the first rule that
                    matches it.
                  </MNote>
                  <MValue
                    label={<MCode>flextunnel.internal</MCode>}
                    value="this client"
                  />
                  <MValue
                    label={<MCode>site.localhost.…</MCode>}
                    value="site · server's loopback"
                  />
                  <MValue label={<MCode>*.corp.example</MCode>} value="site" />
                </MCard>
              </MSection>
            </StatusPage>
          ),
        },
        {
          key: "server",
          caption: captions[1],
          content: (
            <StatusPage title="flextunnel server status">
              <MSection label="Server node id">
                <MCard>
                  <MCode>{SITE_ID}</MCode>
                </MCard>
              </MSection>
              <MSection label="Routed domains">
                <MCard>
                  <MCode>*.corp.example</MCode>
                </MCard>
              </MSection>
              <MSection label="Routed CIDRs">
                <MCard>
                  <MCode>10.20.0.0/16</MCode>
                </MCard>
              </MSection>
              <MSection label="Host aliases">
                <MCard>
                  <MNote>none configured</MNote>
                </MCard>
              </MSection>
            </StatusPage>
          ),
        },
      ]}
    />
  );
}

export function FailureMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <Browser address="wiki.corp.example">
        <div style={{ textAlign: "center", display: "grid", gap: 10 }}>
          <span style={{ fontSize: "2em" }} aria-hidden="true">
            ⚠
          </span>
          <strong>Problem Loading Page</strong>
          <MNote>The page could not be loaded.</MNote>
          <MPill tone="warn">
            This site is reached through site, which isn't connected right now.
          </MPill>
          <MButton kind="primary">Try Again</MButton>
          <MButton>Tunnel Status</MButton>
          <MButton>Go Back</MButton>
        </div>
      </Browser>
    </Mock>
  );
}

/* ---------------------------- Port forwarding ------------------------- */

export function PortForwardingMock({ caption }: { caption: ReactNode }) {
  return (
    <Mock frame="phone" caption={caption}>
      <MHeading side={<MButton kind="link">+</MButton>}>
        Port Forwarding
      </MHeading>
      <MSection label="Port forwards">
        <MCard>
          <MRow
            title="unrouted.example.com:50924"
            sub={
              <>
                <MCode>localhost:50925 → unrouted.example.com:50924</MCode>
                <br />
                <MPill tone="warn">no route</MPill>
              </>
            }
            side={<MToggle />}
          />
          <MRow
            title="plain.localhost.flextunnel.internal:50926"
            sub={
              <>
                <MCode>localhost:50927 → plain.localhost…</MCode>
                <br />
                <MPill>via plain</MPill>{" "}
                <span className="m-note">listening · 1 active</span>
              </>
            }
            side={<MToggle on />}
          />
        </MCard>
        <MNote>
          Forwards listen on localhost (127.0.0.1 and ::1) and are reachable
          from other apps on this device while flextunnel is running.
        </MNote>
      </MSection>
    </Mock>
  );
}
