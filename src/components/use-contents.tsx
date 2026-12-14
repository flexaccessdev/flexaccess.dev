import { isValidElement, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { GuideText } from "../guides/types";

interface Heading {
  id: string;
  title: ReactNode;
}

interface OutlineSection extends Heading {
  subheadings: Heading[];
}

/** The `<h3>`s written in a section's body, in order. */
function subheadings(node: ReactNode, section: string): Heading[] {
  if (Array.isArray(node)) {
    return node.flatMap((child) => subheadings(child, section));
  }
  if (!isValidElement<{ id?: string; children?: ReactNode }>(node)) {
    return [];
  }
  if (node.type !== "h3") {
    return subheadings(node.props.children, section);
  }
  if (!node.props.id) {
    // Fails the build: a subheading without an anchor would be missing
    // from the contents.
    throw new Error(
      `An <h3> in the section "${section}" has no id: give it one, so that the contents can link to it.`,
    );
  }
  return [{ id: node.props.id, title: node.props.children }];
}

/** A page's sections, each with the subheadings found in its body. */
function outline(text: GuideText): OutlineSection[] {
  const sections = text.sections.map((section) => ({
    id: section.id,
    title: section.title,
    subheadings: subheadings(section.body, section.id),
  }));
  const seen = new Set<string>();
  for (const { id } of sections.flatMap((section) => [
    section,
    ...section.subheadings,
  ])) {
    if (seen.has(id)) {
      throw new Error(`Two headings of one page share the id "${id}".`);
    }
    seen.add(id);
  }
  return sections;
}

/**
 * The "On this page" list of a page's sections and, under each, the
 * subheadings (`<h3 id>`) of its body. It marks the heading being read: the
 * last to have passed the top third of the window, or the last of the page
 * once it is scrolled to the bottom. The mark follows the reading position,
 * not the link last clicked: after a click on a heading, it can sit on the
 * next one when that is close below.
 */
export function useContents(text: GuideText) {
  const sections = useMemo(() => outline(text), [text]);
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    const headings = sections
      .flatMap((section) => [section, ...section.subheadings])
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    const onScroll = () => {
      // At the bottom of the page, the last heading is the one being read,
      // even when what is under it is too short to reach the top third.
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom && headings.length > 0) {
        setCurrent(headings[headings.length - 1].id);
        return;
      }
      const passed = headings.filter(
        (heading) =>
          heading.getBoundingClientRect().top < window.innerHeight / 3,
      );
      setCurrent(passed[passed.length - 1]?.id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  // The sidebar scrolls on its own when it is taller than the window: keep
  // the marked heading inside what it shows.
  useEffect(() => {
    const sidebar = document.querySelector<HTMLElement>(".toc");
    if (!sidebar || sidebar.clientHeight === 0) return;
    const link = sidebar.querySelector<HTMLElement>(
      'a[aria-current="location"]',
    );
    if (!link) {
      // Above the first section: back to the top of the sidebar.
      sidebar.scrollTop = 0;
      return;
    }
    const margin = 48;
    const linkBox = link.getBoundingClientRect();
    const sidebarBox = sidebar.getBoundingClientRect();
    if (linkBox.top < sidebarBox.top + margin) {
      sidebar.scrollTop -= sidebarBox.top + margin - linkBox.top;
    } else if (linkBox.bottom > sidebarBox.bottom - margin) {
      sidebar.scrollTop += linkBox.bottom - (sidebarBox.bottom - margin);
    }
  }, [current]);

  const link = (heading: Heading) => (
    <a
      href={`#${heading.id}`}
      aria-current={heading.id === current ? "location" : undefined}
    >
      {heading.title}
    </a>
  );

  return (
    <ol className="contents">
      {sections.map((section) => (
        <li
          key={section.id}
          // A section whose subheading is the one being read.
          data-open={
            section.subheadings.some((heading) => heading.id === current) ||
            undefined
          }
        >
          {link(section)}
          {section.subheadings.length > 0 && (
            <ol>
              {section.subheadings.map((heading) => (
                <li key={heading.id}>{link(heading)}</li>
              ))}
            </ol>
          )}
        </li>
      ))}
    </ol>
  );
}
