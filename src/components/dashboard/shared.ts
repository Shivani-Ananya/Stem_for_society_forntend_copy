import type { LucideIcon } from "lucide-react";

export type ShellLink = {
  label: string;
  url: string;
  icon: LucideIcon;
};

export type ShellGroup = {
  /** Plain words for what the links below have in common. */
  label?: string;
  links: ShellLink[];
};

/** The link a path belongs to: exact for the home link, by prefix for the rest. */
export function activeLink(
  groups: ShellGroup[],
  path: string,
  homeUrl: string,
): ShellLink | undefined {
  const links = groups.flatMap((g) => g.links);
  return (
    links.find((l) => l.url === path) ??
    links
      .filter((l) => l.url !== homeUrl && path.startsWith(l.url + "/"))
      .sort((a, b) => b.url.length - a.url.length)[0] ??
    links.find((l) => l.url !== homeUrl && path.startsWith(l.url))
  );
}

/**
 * Table styling for lists inside a Panel: no outer border (the panel has
 * one), left-aligned plain-case headings and a soft row highlight.
 */
export const LIST_TABLE_CLASSES = {
  // A floor width so columns scroll sideways on a phone instead of squashing.
  root: "min-w-[52rem] border-0 rounded-none bg-white text-sm [&_.mantine-Badge-root]:min-w-max [&_.mantine-Button-root]:min-w-max",
  header: "bg-gray-50 text-xs text-gray-600 [&_th]:py-2.5 [&_th]:font-medium",
  body: "divide-y divide-gray-100 [&_td]:py-3",
  row: "border-b-0 transition-colors duration-150 hover:bg-surface/60",
};
