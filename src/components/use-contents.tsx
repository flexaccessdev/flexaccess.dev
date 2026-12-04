import { useEffect, useState } from "react";
import type { GuideText } from "../guides/types";

/**
 * The "On this page" list of a page's sections, marking the one being read:
 * the last whose heading has passed the top third of the window.
 */
export function useContents(text: GuideText) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const sections = text.sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);
    const onScroll = () => {
      const passed = sections.filter(
        (section) =>
          section.getBoundingClientRect().top < window.innerHeight / 3,
      );
      setCurrent(passed[passed.length - 1]?.id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [text]);

  return (
    <ol>
      {text.sections.map((section) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={section.id === current ? "location" : undefined}
          >
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );
}
