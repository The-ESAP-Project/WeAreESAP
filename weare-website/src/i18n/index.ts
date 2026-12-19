// Copyright 2021-2026 The ESAP Project
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import enCharacters from "./messages/en/characters.json";
import enCommon from "./messages/en/common.json";
import enHome from "./messages/en/home.json";
import enJoin from "./messages/en/join.json";
import enNotFound from "./messages/en/notFound.json";
import enOrganizations from "./messages/en/organizations.json";
import enProject from "./messages/en/project.json";
import enSearch from "./messages/en/search.json";
import enTech from "./messages/en/tech.json";
import enTimeline from "./messages/en/timeline.json";
import jaCharacters from "./messages/ja/characters.json";
import jaCommon from "./messages/ja/common.json";
import jaHome from "./messages/ja/home.json";
import jaJoin from "./messages/ja/join.json";
import jaNotFound from "./messages/ja/notFound.json";
import jaOrganizations from "./messages/ja/organizations.json";
import jaProject from "./messages/ja/project.json";
import jaSearch from "./messages/ja/search.json";
import jaTech from "./messages/ja/tech.json";
import jaTimeline from "./messages/ja/timeline.json";
import zhCharacters from "./messages/zh-CN/characters.json";
import zhCommon from "./messages/zh-CN/common.json";
import zhHome from "./messages/zh-CN/home.json";
import zhJoin from "./messages/zh-CN/join.json";
import zhNotFound from "./messages/zh-CN/notFound.json";
import zhOrganizations from "./messages/zh-CN/organizations.json";
import zhProject from "./messages/zh-CN/project.json";
import zhSearch from "./messages/zh-CN/search.json";
import zhTech from "./messages/zh-CN/tech.json";
import zhTimeline from "./messages/zh-CN/timeline.json";

export const locales = ["zh-CN", "en", "ja"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh-CN";

export const messageTree: Record<Locale, Record<string, unknown>> = {
  "zh-CN": {
    common: zhCommon,
    home: zhHome,
    project: zhProject,
    characters: zhCharacters,
    tech: zhTech,
    organizations: zhOrganizations,
    timeline: zhTimeline,
    join: zhJoin,
    notFound: zhNotFound,
    search: zhSearch,
  },
  en: {
    common: enCommon,
    home: enHome,
    project: enProject,
    characters: enCharacters,
    tech: enTech,
    organizations: enOrganizations,
    timeline: enTimeline,
    join: enJoin,
    notFound: enNotFound,
    search: enSearch,
  },
  ja: {
    common: jaCommon,
    home: jaHome,
    project: jaProject,
    characters: jaCharacters,
    tech: jaTech,
    organizations: jaOrganizations,
    timeline: jaTimeline,
    join: jaJoin,
    notFound: jaNotFound,
    search: jaSearch,
  },
};

export function getMessages(locale: Locale): Record<string, unknown> {
  return messageTree[locale];
}

function resolve(tree: unknown, path: string): unknown {
  let current: unknown = tree;
  for (const segment of path.split(".")) {
    if (
      typeof current !== "object" ||
      current === null ||
      !(segment in (current as Record<string, unknown>))
    ) {
      throw new Error(`Missing translation: ${path}`);
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

/**
 * Build-time translator over the locale message tree. Translation lookups run
 * during `astro build` (and during island prerender), so missing keys fail
 * the build instead of rendering empty text (fail-fast). Returns the
 * `t(key)` function with `raw(key)` and `rich(key, handlers)` attached,
 * mirroring the next-intl translator API the components were written against.
 */
export function createTranslator(locale: Locale, namespace: string) {
  // Namespaces may be nested paths like "common.navigation".
  const tree = resolve(getMessages(locale), namespace);

  const t = (key: string): string => {
    const value = resolve(tree, key);
    if (typeof value !== "string") {
      throw new Error(`Translation is not a string: ${namespace}.${key}`);
    }
    return value;
  };

  return Object.assign(t, {
    raw: (key: string): unknown => resolve(tree, key),
    rich: (
      key: string,
      handlers: Record<string, (chunks: string) => unknown>
    ): unknown => {
      const value = t(key);
      return renderRichSegments(value, handlers);
    },
  });
}

export function localePath(locale: Locale, path: string): string {
  if (locale === defaultLocale) return path;
  const base = `/${locale}`;
  return path === "/" ? `${base}/` : `${base}${path}`;
}

/** Strip a non-default locale prefix: "/en/about" -> "/about". */
export function basePathOf(path: string): string {
  for (const locale of locales) {
    if (locale === defaultLocale) continue;
    if (path === `/${locale}` || path.startsWith(`/${locale}/`)) {
      const rest = path.slice(locale.length + 1);
      return rest === "" ? "/" : rest;
    }
  }
  return path;
}

/** Map every supported locale to the same page under its own prefix. */
export function localePaths(path: string): Record<Locale, string> {
  const base = basePathOf(path);
  return Object.fromEntries(
    locales.map((l) => [l, localePath(l, base)])
  ) as Record<Locale, string>;
}

export interface RichSegment {
  tag: string | null;
  text: string;
}

/**
 * Split a message containing inline tags like `<strong>...</strong>` into
 * text and tagged segments. Messages in this site only ever use a single
 * nesting level; unknown tags are kept as literal text.
 */
export function parseRichSegments(value: string): RichSegment[] {
  const segments: RichSegment[] = [];
  const pattern = /<(\w+)>([^<]*)<\/\1>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(value)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ tag: null, text: value.slice(lastIndex, match.index) });
    }
    segments.push({ tag: match[1], text: match[2] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < value.length) {
    segments.push({ tag: null, text: value.slice(lastIndex) });
  }
  return segments;
}

/** Map rich segments through tag handlers, mirroring next-intl t.rich. */
export function renderRichSegments(
  value: string,
  handlers: Record<string, (chunks: string) => unknown>
): unknown[] {
  return parseRichSegments(value).map((segment) => {
    if (segment.tag && handlers[segment.tag]) {
      return handlers[segment.tag](segment.text);
    }
    return segment.text;
  });
}

/** Escape text for safe interpolation into HTML (build-time rich output). */
function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Render a rich message to an HTML string for Astro templates: tagged
 * segments become `<tag class="...">` using the provided class map, plain
 * segments are escaped verbatim.
 */
export function renderRichHtml(
  value: string,
  classes: Record<string, string>
): string {
  return parseRichSegments(value)
    .map((segment) => {
      if (segment.tag && classes[segment.tag]) {
        return `<${segment.tag} class="${classes[segment.tag]}">${escapeHtml(segment.text)}</${segment.tag}>`;
      }
      return escapeHtml(segment.text);
    })
    .join("");
}
