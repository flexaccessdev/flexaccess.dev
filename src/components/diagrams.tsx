import { Laptop, Lock, Radio, Server, type LucideIcon } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Home and connection heroes: how a client reaches a server that has  */
/* no open port.                                                       */
/* ------------------------------------------------------------------ */

export function DialDiagram() {
  return (
    <svg
      className="dial"
      viewBox="0 0 480 284"
      role="img"
      aria-labelledby="dial-title"
    >
      <title id="dial-title">
        A client behind NAT reaches a server with no open port: the relay
        carries signalling and encrypted fallback traffic, and a hole-punched
        direct path carries the rest.
      </title>

      {/* relay paths */}
      <path className="dial-relay-path" d="M 70 118 C 70 58, 136 46, 200 46" />
      <path
        className="dial-relay-path"
        d="M 410 118 C 410 58, 344 46, 280 46"
      />

      {/* relay pill */}
      <g className="dial-relay">
        <rect x="196" y="24" width="88" height="44" rx="22" />
        <Radio x="212" y="36" width="20" height="20" />
        <text x="240" y="51">
          relay
        </text>
      </g>
      <text className="dial-caption" x="240" y="94" textAnchor="middle">
        signalling · encrypted fallback
      </text>

      {/* NAT wall with a punched hole */}
      <g className="dial-wall">
        <rect x="150" y="104" width="12" height="46" rx="6" />
        <rect x="150" y="188" width="12" height="46" rx="6" />
      </g>
      <text className="dial-caption" x="156" y="258" textAnchor="middle">
        NAT / firewall
      </text>

      {/* direct path */}
      <line className="dial-direct" x1="124" y1="169" x2="356" y2="169" />
      <text
        className="dial-caption dial-accent"
        x="262"
        y="156"
        textAnchor="middle"
      >
        direct · hole-punched
      </text>
      <g className="dial-lock">
        <Lock x="210" y="180" width="13" height="13" />
        <text x="228" y="191">
          QUIC · TLS 1.3
        </text>
      </g>

      {/* client node */}
      <g className="dial-node">
        <rect x="16" y="118" width="108" height="100" rx="12" />
        <Laptop x="58" y="130" width="24" height="24" />
        <text className="dial-name" x="70" y="178" textAnchor="middle">
          your device
        </text>
        <text className="dial-sub" x="70" y="198" textAnchor="middle">
          behind NAT
        </text>
      </g>

      {/* server node */}
      <g className="dial-node">
        <rect x="356" y="118" width="108" height="100" rx="12" />
        <Server x="398" y="130" width="24" height="24" />
        <text className="dial-name" x="410" y="178" textAnchor="middle">
          your server
        </text>
        <text className="dial-sub" x="410" y="198" textAnchor="middle">
          no public IP
        </text>
        <text className="dial-sub" x="410" y="212" textAnchor="middle">
          no open port
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Connection page: the hero diagram's three parties, one step at a    */
/* time. Each step lights the part of the picture it is about.         */
/* ------------------------------------------------------------------ */

export type ConnectionStage = "server" | "dial" | "path" | "encrypted" | "keys";

const DEVICE_ARC = "M 44 62 C 44 30, 78 23, 106 23";
const SERVER_ARC = "M 256 62 C 256 30, 222 23, 194 23";

/** How each stage draws the two relay legs and the direct line. */
const STAGES: Record<
  ConnectionStage,
  { device: string; server: string; direct: string }
> = {
  server: { device: "off", server: "live", direct: "off" },
  dial: { device: "live", server: "held", direct: "off" },
  path: { device: "quiet", server: "quiet", direct: "live" },
  encrypted: { device: "held", server: "held", direct: "held" },
  keys: { device: "quiet", server: "quiet", direct: "off" },
};

export function StageDiagram({
  stage,
  label,
}: {
  stage: ConnectionStage;
  /** What the picture shows, for a reader who can't see it. */
  label: string;
}) {
  const { device, server, direct } = STAGES[stage];
  return (
    <svg
      className={`stage stage-${stage}`}
      viewBox="0 0 300 130"
      role="img"
      aria-label={label}
    >
      {/* relay legs, each drawn from its endpoint out to the relay */}
      {device !== "off" ? (
        <path className={`stage-leg stage-${device}`} d={DEVICE_ARC} />
      ) : null}
      {server !== "off" ? (
        <path className={`stage-leg stage-${server}`} d={SERVER_ARC} />
      ) : null}
      {device === "live" ? (
        <path className="stage-head" d="M 112 23 L 104 18.5 L 104 27.5 Z" />
      ) : null}
      {server === "live" ? (
        <path className="stage-head" d="M 188 23 L 196 18.5 L 196 27.5 Z" />
      ) : null}

      {/* direct path */}
      {direct !== "off" ? (
        <line
          className={`stage-leg stage-${direct}`}
          x1="82"
          y1="91"
          x2="218"
          y2="91"
        />
      ) : null}

      {stage === "server" ? (
        <text
          className="stage-note stage-accent"
          x="150"
          y="56"
          textAnchor="middle"
        >
          outbound only
        </text>
      ) : null}

      {stage === "dial" ? (
        <text
          className="stage-note stage-accent"
          x="150"
          y="56"
          textAnchor="middle"
        >
          by endpoint ID
        </text>
      ) : null}

      {stage === "path" ? (
        <>
          <g className="stage-wall">
            <rect x="98" y="68" width="8" height="15" rx="4" />
            <rect x="98" y="99" width="8" height="15" rx="4" />
            <rect x="194" y="68" width="8" height="15" rx="4" />
            <rect x="194" y="99" width="8" height="15" rx="4" />
          </g>
          <text
            className="stage-note stage-accent"
            x="150"
            y="82"
            textAnchor="middle"
          >
            direct
          </text>
          <text className="stage-note" x="150" y="56" textAnchor="middle">
            or relayed
          </text>
        </>
      ) : null}

      {stage === "encrypted" ? (
        <>
          <g className="stage-badge">
            <circle cx="66" cy="34" r="9" />
            <Lock x="60.5" y="28.5" width="11" height="11" />
            <circle cx="234" cy="34" r="9" />
            <Lock x="228.5" y="28.5" width="11" height="11" />
            <circle cx="150" cy="91" r="11" />
            <Lock x="143.5" y="84.5" width="13" height="13" />
          </g>
          <text className="stage-note" x="150" y="118" textAnchor="middle">
            TLS 1.3 · ML-KEM
          </text>
        </>
      ) : null}

      {stage === "keys" ? (
        <>
          <line className="stage-proof" x1="214" y1="82" x2="92" y2="82" />
          <path className="stage-head" d="M 86 82 L 94 77.5 L 94 86.5 Z" />
          <text
            className="stage-note stage-accent"
            x="150"
            y="75"
            textAnchor="middle"
          >
            1 · server key
          </text>
          <line className="stage-proof" x1="86" y1="102" x2="208" y2="102" />
          <path className="stage-head" d="M 214 102 L 206 97.5 L 206 106.5 Z" />
          <text
            className="stage-note stage-accent"
            x="150"
            y="118"
            textAnchor="middle"
          >
            2 · client key
          </text>
        </>
      ) : null}

      {/* relay pill */}
      <g className="stage-relay">
        <rect x="114" y="8" width="72" height="30" rx="15" />
        <text x="150" y="27" textAnchor="middle">
          relay
        </text>
      </g>

      {/* the two ends */}
      <g className={`stage-node${stage === "server" ? " stage-idle" : ""}`}>
        <rect x="6" y="62" width="76" height="58" rx="10" />
        <Laptop x="35" y="71" width="18" height="18" />
        <text x="44" y="108" textAnchor="middle">
          device
        </text>
      </g>
      <g className="stage-node">
        <rect x="218" y="62" width="76" height="58" rx="10" />
        <Server x="247" y="71" width="18" height="18" />
        <text x="256" y="108" textAnchor="middle">
          server
        </text>
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Product pages: a linear flow that stacks vertically on phones.      */
/* ------------------------------------------------------------------ */

export type FlowItem =
  | {
      kind: "node";
      icon: LucideIcon;
      title: string;
      sub?: string;
      accent?: boolean;
    }
  | { kind: "link"; label?: string; sub?: string; style?: "tunnel" | "plain" };

export function FlowDiagram({
  items,
  footnote,
  label,
}: {
  items: FlowItem[];
  footnote?: string;
  label: string;
}) {
  return (
    <figure className="flow">
      <div className="flow-track" role="img" aria-label={label}>
        {items.map((item, index) =>
          item.kind === "node" ? (
            <div
              key={index}
              className={`flow-node${item.accent ? " flow-node-accent" : ""}`}
            >
              <item.icon className="flow-icon" aria-hidden="true" />
              <span className="flow-title">{item.title}</span>
              {item.sub ? <span className="flow-sub">{item.sub}</span> : null}
            </div>
          ) : (
            <div
              key={index}
              className={`flow-link${item.style === "tunnel" ? " flow-link-tunnel" : ""}`}
            >
              {item.label ? (
                <span className="flow-link-label">{item.label}</span>
              ) : null}
              <span className="flow-line" />
              {item.sub ? (
                <span className="flow-link-sub">{item.sub}</span>
              ) : null}
            </div>
          ),
        )}
      </div>
      {footnote ? (
        <figcaption className="flow-footnote">{footnote}</figcaption>
      ) : null}
    </figure>
  );
}
