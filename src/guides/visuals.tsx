import type { CSSProperties, ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Screenshots: WebP files in public/images/, captured from the real   */
/* apps (see README.md, "Guide screenshots"). Each is listed here with */
/* its pixel size so the page reserves its space; an image wider than  */
/* 1600 px also has a `<name>-1600.webp` copy for narrow screens.      */
/* ------------------------------------------------------------------ */

const STILLS = {
  // flextunnel iOS: frames from the app's XCUITest run (BrowserE2ETests), at 2x.
  "ios-setup-destinations": [804, 1748, 2.6],
  "ios-destination-editor-fetched": [804, 1748, 2.6],
  "ios-forward-serving": [804, 1748, 2.6],
  "ios-page": [804, 1748, 2.6],
  "ios-tunnel-status-destinations": [804, 1748, 2.6],
  "ios-setup-relay-quic-addr-discovery-off": [804, 1748, 2.6],
  "ios-client-status-page": [804, 1748, 2.6],
  "ios-server-status-page": [804, 1748, 2.6],
  "ios-failure-outage": [804, 1748, 2.6],
  // ezvpn Windows app: window captures at 100% scale.
  "ezvpn-win-welcome": [946, 673, 1],
  "ezvpn-win-keys": [946, 673, 1],
  "ezvpn-win-profile-editor": [946, 673, 1],
  "ezvpn-win-profile-editor-advanced": [946, 673, 1],
  "ezvpn-win-detail": [946, 673, 1],
  "ezvpn-win-connection-path": [946, 673, 1],
  "ezvpn-win-tray": [226, 152, 1],
  // macOS captures at 1x: the ezvpn Mac app and the flextunnel desktop app.
  "desktop-client": [860, 672, 1],
  "desktop-destination-editor": [860, 672, 1],
  "desktop-destination": [860, 672, 1],
  "desktop-forward-editor": [860, 672, 1],
  "desktop-server": [860, 672, 1],
  "desktop-keys": [860, 672, 1],
  "desktop-tray": [320, 306, 1],
  "desktop-server-intro": [860, 672, 1],
  "ezvpn-mac-vpn-prompt": [496, 700, 1],
  "ezvpn-mac-detail-connected": [480, 600, 1],
  "ezvpn-mac-connection-path": [480, 600, 1],
  "ezvpn-mac-menubar-connected": [350, 168, 1],
  "ezvpn-mac-extension": [520, 640, 1],
  "ezvpn-mac-keys": [480, 600, 1],
  "ezvpn-mac-profile-editor": [480, 685, 1],
  "ezvpn-mac-profile-editor-routes": [480, 685, 1],
  // Android: emulator captures (Pixel 9 profile), at 2x.
  "ezvpn-android-list": [720, 1616, 2.4],
  "ezvpn-android-profile-editor": [720, 1616, 2.4],
  "ezvpn-android-profile-editor-routes": [720, 1616, 2.4],
  "ezvpn-android-detail": [720, 1616, 2.4],
  "flextunnel-android-home": [720, 1616, 2.4],
  "flextunnel-android-destination": [720, 1616, 2.4],
  "flextunnel-android-settings": [720, 1616, 2.4],
} as const satisfies Record<string, readonly [number, number, number?]>;
// Entries are `name: [width, height]` or `name: [width, height, scale]`; scale is the
// capture's device-pixel ratio (default 2) and caps the image at its natural size.

export type StillName = keyof typeof STILLS;

function StillImage({ name, sizes }: { name: StillName; sizes: string }) {
  const [width, height, scale = 2] = STILLS[name] as readonly [
    number,
    number,
    number?,
  ];
  const src = `/images/${name}.webp`;
  return (
    <img
      src={src}
      srcSet={
        width > 1600
          ? `/images/${name}-1600.webp 1600w, ${src} ${width}w`
          : undefined
      }
      sizes={width > 1600 ? sizes : undefined}
      alt=""
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      style={
        {
          "--ratio": width / height,
          maxWidth: `min(100%, ${width / scale}px)`,
        } as CSSProperties
      }
    />
  );
}

/** One screenshot with a caption. */
export function Still({
  name,
  caption,
}: {
  name: StillName;
  caption: ReactNode;
}) {
  return (
    <figure className="still">
      <StillImage name={name} sizes="(max-width: 960px) 100vw, 760px" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Two to four screenshots side by side (phone screens), each with its caption. */
export function StillRow({
  items,
}: {
  items: { name: StillName; caption: ReactNode }[];
}) {
  return (
    <div
      className="still-row"
      style={{ "--count": items.length } as CSSProperties}
    >
      {items.map((item) => (
        <figure className="still" key={item.name}>
          <StillImage
            name={item.name}
            sizes="(max-width: 600px) 100vw, 360px"
          />
          <figcaption>{item.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Text helpers.                                                        */
/* ------------------------------------------------------------------ */

/** Numbered steps, each number in a disc on a line down the side. Children are <li>s. */
export function Steps({ children }: { children: ReactNode }) {
  return <ol className="steps">{children}</ol>;
}

/** A path through an app's UI, e.g. <UiPath parts={["Settings", "Network", "VPN"]} />. */
export function UiPath({ parts }: { parts: string[] }) {
  return (
    <span className="ui-path">
      {parts.map((part, index) => (
        <span key={part}>
          {index > 0 ? (
            <span className="ui-path-sep" aria-hidden="true">
              {" "}
              ›{" "}
            </span>
          ) : null}
          <span className="ui-label">{part}</span>
        </span>
      ))}
    </span>
  );
}

/** A label as it appears on screen: a button, a field, a menu item. */
export function Ui({ children }: { children: ReactNode }) {
  return <span className="ui-label">{children}</span>;
}

/** A remark set apart from the text: `note` for a tip, `warn` for something that bites. */
export function Callout({
  kind = "note",
  title,
  children,
}: {
  kind?: "note" | "warn";
  title?: ReactNode;
  children: ReactNode;
}) {
  return (
    <aside className={`callout callout-${kind}`}>
      {title ? <p className="callout-title">{title}</p> : null}
      {children}
    </aside>
  );
}

/** A table that scrolls sideways on a narrow screen. The first row is the header. */
export function Table({
  head,
  rows,
}: {
  head: ReactNode[];
  rows: ReactNode[][];
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {head.map((cell, index) => (
              <th key={index} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={index}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
