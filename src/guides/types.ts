import type { ReactNode } from "react";

export type ProductSlug = "ezvpn" | "flextunnel";

export interface GuideSection {
  /** Anchor of the section; other pages and the product repos link to it. */
  id: string;
  title: ReactNode;
  body: ReactNode;
}

/** The text of one guide: an intro under the title, then its sections. */
export interface GuideText {
  intro: ReactNode;
  sections: GuideSection[];
}
