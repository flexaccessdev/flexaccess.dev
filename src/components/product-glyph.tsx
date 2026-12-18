import type { ProductSlug } from "../guides/types";

/**
 * A product's icon as line art in the current text colour, without its
 * coloured tile: for filled buttons, where the tile (ezvpn's teal on the
 * accent teal) would not stand out. The shapes are those of public/ezvpn.svg
 * and public/flextunnel.svg; keep them in step.
 */
export function ProductGlyph({ product }: { product: ProductSlug }) {
  if (product === "ezvpn") {
    return (
      <svg viewBox="200 190 624 640" aria-hidden="true">
        <path
          d="M512 215.04q146.432 0 266.24 40.96v256q0 204.8-266.24 296.96Q245.76 716.8 245.76 512V256Q365.568 215.04 512 215.04Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="64"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="512" cy="460.8" r="66.56" fill="currentColor" />
        <path
          d="M483.328 465.92h57.344l24.576 148.48H458.752Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg
      viewBox="150 150 724 724"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      <g strokeWidth="44">
        <path d="M512 174.08v675.84M174.08 512h675.84" />
        <ellipse cx="512" cy="512" rx="168.96" ry="337.92" />
        <ellipse cx="512" cy="512" rx="337.92" ry="168.96" />
      </g>
      <circle cx="512" cy="512" r="337.92" strokeWidth="64" />
    </svg>
  );
}
