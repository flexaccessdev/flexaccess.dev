import type { CSSProperties, ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Mockups: the apps' screens drawn in HTML instead of screenshots, so */
/* they follow the site's theme and are updated with the guide's text. */
/* Each draws what the guide talks about — labels as the app's source  */
/* has them — not a pixel copy. Keep values short and fake: truncated  */
/* ids and keys, private addresses, example.com names.                 */
/* ------------------------------------------------------------------ */

type Frame = "mac" | "windows" | "phone" | "menu";

const frameWidth: Record<Frame, number> = {
  mac: 760,
  windows: 760,
  phone: 340,
  menu: 300,
};

function Chrome({ frame, title }: { frame: Frame; title?: string }) {
  if (frame === "mac") {
    return (
      <div className="mock-titlebar mock-titlebar-mac" aria-hidden="true">
        <span className="mock-lights">
          <i />
          <i />
          <i />
        </span>
        {title ? <span className="mock-title">{title}</span> : null}
      </div>
    );
  }
  if (frame === "windows") {
    return (
      <div className="mock-titlebar mock-titlebar-win" aria-hidden="true">
        {title ? <span className="mock-title">{title}</span> : null}
        <span className="mock-win-buttons">
          <i>&#x2013;</i>
          <i>&#x25A1;</i>
          <i>&#x2715;</i>
        </span>
      </div>
    );
  }
  if (frame === "phone") {
    return (
      <div className="mock-statusbar" aria-hidden="true">
        <span>9:41</span>
        <span className="mock-statusbar-icons">
          <i />
          <i />
        </span>
      </div>
    );
  }
  return null;
}

function MockScreen({
  frame,
  title,
  width,
  children,
}: {
  frame: Frame;
  title?: string;
  width?: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`mock mock-${frame}`}
      style={
        { "--mock-width": `${width ?? frameWidth[frame]}px` } as CSSProperties
      }
    >
      <Chrome frame={frame} title={title} />
      <div className="mock-body">{children}</div>
    </div>
  );
}

/** One mockup with a caption, in place of a screenshot. */
export function Mock({
  frame,
  title,
  width,
  caption,
  children,
}: {
  frame: Frame;
  /** Window title (mac, windows). */
  title?: string;
  /** Design width in px; the mockup never grows past it. */
  width?: number;
  caption: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="still mock-figure">
      <MockScreen frame={frame} title={title} width={width}>
        {children}
      </MockScreen>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

/** Two to four mockups side by side (phone screens by default), each with its caption. */
export function MockRow({
  frame = "phone",
  title,
  items,
}: {
  frame?: Frame;
  title?: string;
  items: { key: string; caption: ReactNode; content: ReactNode }[];
}) {
  return (
    <div
      className="still-row mock-row"
      style={{ "--count": items.length } as CSSProperties}
    >
      {items.map((item) => (
        <figure className="still mock-figure" key={item.key}>
          <MockScreen frame={frame} title={title}>
            {item.content}
          </MockScreen>
          <figcaption>{item.caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Layout.                                                              */
/* ------------------------------------------------------------------ */

/** A window with a sidebar on the left; the sidebar folds away when narrow. */
export function MSplit({
  sidebar,
  children,
}: {
  sidebar: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="m-split">
      <div className="m-sidebar">{sidebar}</div>
      <div className="m-main">{children}</div>
    </div>
  );
}

/** A small-caps heading over a group, with an optional action on its right. */
export function MSection({
  label,
  action,
  children,
}: {
  label: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="m-section">
      <div className="m-section-head">
        <span className="m-label">{label}</span>
        {action ? <span className="m-section-action">{action}</span> : null}
      </div>
      {children}
    </div>
  );
}

/** A rounded group of rows or content. */
export function MCard({ children }: { children: ReactNode }) {
  return <div className="m-card">{children}</div>;
}

/** A page or screen title, with optional status and controls beside it. */
export function MHeading({
  children,
  status,
  side,
  large,
}: {
  children: ReactNode;
  status?: ReactNode;
  side?: ReactNode;
  /** The large title of an iOS or Android screen. */
  large?: boolean;
}) {
  return (
    <div className={`m-heading${large ? " m-heading-large" : ""}`}>
      <span className="m-heading-title">{children}</span>
      {status}
      {side ? <span className="m-heading-side">{side}</span> : null}
    </div>
  );
}

/** Small faint text: a hint, an explanation under a field or a group. */
export function MNote({ children }: { children: ReactNode }) {
  return <p className="m-note">{children}</p>;
}

/** A horizontal row of controls. */
export function MBar({
  children,
  end,
}: {
  children: ReactNode;
  /** Push the row to the right edge. */
  end?: boolean;
}) {
  return <div className={`m-bar${end ? " m-bar-end" : ""}`}>{children}</div>;
}

/* ------------------------------------------------------------------ */
/* Controls.                                                            */
/* ------------------------------------------------------------------ */

/** A labelled input. `value` is what is typed; `placeholder` shows greyed. */
export function MField({
  label,
  value,
  placeholder,
  mono,
  focus,
  hint,
  side,
  stacked,
  control,
}: {
  label: ReactNode;
  value?: ReactNode;
  placeholder?: ReactNode;
  mono?: boolean;
  focus?: boolean;
  hint?: ReactNode;
  /** A control beside the input, such as a button. */
  side?: ReactNode;
  /** Label above the input rather than beside it (Windows, phones). */
  stacked?: boolean;
  /** Something other than a text input: a picker, a switch, buttons. */
  control?: ReactNode;
}) {
  return (
    <div className={`m-field${stacked ? " m-field-stacked" : ""}`}>
      <span className="m-field-label">{label}</span>
      <span className="m-field-control">
        <span className="m-input-row">
          {control ?? (
            <span
              className={`m-input${mono ? " m-mono" : ""}${focus ? " m-focus" : ""}${
                value ? "" : " m-placeholder"
              }`}
            >
              {value ?? placeholder ?? " "}
            </span>
          )}
          {side}
        </span>
        {hint ? <span className="m-hint">{hint}</span> : null}
      </span>
    </div>
  );
}

/** A dropdown or picker showing its current choice. */
export function MSelect({ children }: { children: ReactNode }) {
  return (
    <span className="m-input m-select">
      {children}
      <span className="m-caret" aria-hidden="true">
        &#x25BE;
      </span>
    </span>
  );
}

/** A read-only setting: label, value, and optional actions. */
export function MValue({
  label,
  value,
  mono,
  actions,
}: {
  label: ReactNode;
  value: ReactNode;
  mono?: boolean;
  actions?: ReactNode;
}) {
  return (
    <div className="m-value">
      <span className="m-value-label">{label}</span>
      <span className={`m-value-value${mono ? " m-mono" : ""}`}>{value}</span>
      {actions ? <span className="m-value-actions">{actions}</span> : null}
    </div>
  );
}

export function MButton({
  children,
  kind = "plain",
}: {
  children: ReactNode;
  kind?: "primary" | "plain" | "tinted" | "link" | "danger";
}) {
  return <span className={`m-button m-button-${kind}`}>{children}</span>;
}

/** A switch, with an optional label after it. */
export function MToggle({ on, label }: { on?: boolean; label?: ReactNode }) {
  return (
    <span className="m-toggle-wrap">
      <span className={`m-toggle${on ? " m-on" : ""}`} aria-hidden="true" />
      {label}
    </span>
  );
}

/** A two- or three-way segmented control. */
export function MSegmented({
  options,
  selected,
}: {
  options: string[];
  selected: number;
}) {
  return (
    <span className="m-segmented">
      {options.map((option, i) => (
        <span key={option} className={i === selected ? "m-selected" : ""}>
          {option}
        </span>
      ))}
    </span>
  );
}

type Tone = "ok" | "off" | "warn" | "error" | "accent";

/** A coloured dot, for a state. */
export function MDot({ tone }: { tone: Tone }) {
  return <span className={`m-dot m-tone-${tone}`} aria-hidden="true" />;
}

/** A small rounded status label. */
export function MPill({
  tone = "ok",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <span className={`m-pill m-tone-${tone}`}>
      <span>{children}</span>
    </span>
  );
}

/** A list row: title, lines under it, and what sits at its right. */
export function MRow({
  title,
  sub,
  side,
  dot,
  selected,
  chevron,
  mono,
}: {
  title: ReactNode;
  sub?: ReactNode;
  side?: ReactNode;
  dot?: Tone;
  selected?: boolean;
  chevron?: boolean;
  mono?: boolean;
}) {
  return (
    <div className={`m-row${selected ? " m-selected" : ""}`}>
      {dot ? <MDot tone={dot} /> : null}
      <span className="m-row-text">
        <span className={`m-row-title${mono ? " m-mono" : ""}`}>{title}</span>
        {sub ? <span className="m-row-sub">{sub}</span> : null}
      </span>
      {side ? <span className="m-row-side">{side}</span> : null}
      {chevron ? (
        <span className="m-chevron" aria-hidden="true">
          &#x203A;
        </span>
      ) : null}
    </div>
  );
}

/** A dropdown menu, such as a menu-bar or tray menu. */
export function MMenu({
  items,
}: {
  /** "-" is a separator; `muted` items are status lines, not commands. */
  items: ("-" | { label: ReactNode; muted?: boolean })[];
}) {
  return (
    <div className="m-menu">
      {items.map((item, i) =>
        item === "-" ? (
          <hr key={i} />
        ) : (
          <div key={i} className={item.muted ? "m-muted" : undefined}>
            {item.label}
          </div>
        ),
      )}
    </div>
  );
}

/** Monospace text inside a mockup, e.g. an address in a sentence. */
export function MCode({ children }: { children: ReactNode }) {
  return <span className="m-mono">{children}</span>;
}
