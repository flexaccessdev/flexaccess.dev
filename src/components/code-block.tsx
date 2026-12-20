import { useEffect, useRef, useState, type ReactNode } from "react";
import { CopyButton } from "./copy-button";

interface CodeBlockProps {
  code: string;
  /** Soft-wrap long single lines instead of scrolling (used for one-line installs). */
  wrap?: boolean;
  /** Optional title bar (file name, platform, shell). The copy button lives there when present. */
  title?: ReactNode;
  /** Hide the copy button, for illustrative output. */
  noCopy?: boolean;
}

/**
 * Whether the element's content is wider than its box, kept current as the
 * box resizes. False until measured, so the server-rendered page has no claim.
 */
function useOverflowing<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [overflowing, setOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // The observer also reports once when it starts observing.
    const observer = new ResizeObserver(() => {
      setOverflowing(element.scrollWidth > element.clientWidth);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, overflowing] as const;
}

export function CodeBlock({
  code,
  wrap = false,
  title,
  noCopy = false,
}: CodeBlockProps) {
  const copy = noCopy ? null : <CopyButton text={code} />;
  // A sample that scrolls sideways is a tab stop, so the arrow keys can scroll
  // it; one that fits is not, which keeps a page of samples quick to tab through.
  const [pre, overflowing] = useOverflowing<HTMLPreElement>();
  return (
    <div className={`code-block${wrap ? " code-block-wrap" : ""}`}>
      {title ? (
        <div className="code-block-title">
          <span>{title}</span>
          {copy}
        </div>
      ) : null}
      <div className="code-block-body">
        <pre ref={pre} tabIndex={overflowing ? 0 : undefined}>
          <code>{code}</code>
        </pre>
        {title ? null : copy}
      </div>
    </div>
  );
}
