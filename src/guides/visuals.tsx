import type { CSSProperties, ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Screenshots: only for the operating system's own UI a reader must   */
/* recognise, such as a permission dialog. The apps' own screens are   */
/* mockups (mockups.tsx). Each is a WebP file in public/images/, listed */
/* here with its pixel size and capture scale so the page reserves its */
/* space.                                                               */
/* ------------------------------------------------------------------ */

const STILLS = {
  // macOS system dialogs, captured at 1x and cropped to the dialog.
  "ezvpn-mac-vpn-prompt": [300, 290, 1],
  "ezvpn-mac-extension": [300, 350, 1],
} as const satisfies Record<string, readonly [number, number, number?]>;
// Entries are `name: [width, height]` or `name: [width, height, scale]`; scale is the
// capture's device-pixel ratio (default 2) and caps the image at its natural size.

export type StillName = keyof typeof STILLS;

function StillImage({ name }: { name: StillName }) {
  const [width, height, scale = 2] = STILLS[name] as readonly [
    number,
    number,
    number?,
  ];
  const src = `/images/${name}.webp`;
  return (
    <img
      src={src}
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
      <StillImage name={name} />
      <figcaption>{caption}</figcaption>
    </figure>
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
