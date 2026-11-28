import type { ReactNode } from "react";

export function SectionHeading({
  title,
  lede,
  as: Heading = "h2",
}: {
  title: ReactNode;
  lede?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="section-heading">
      <Heading className="section-title">{title}</Heading>
      {lede ? <p className="section-lede">{lede}</p> : null}
    </div>
  );
}
