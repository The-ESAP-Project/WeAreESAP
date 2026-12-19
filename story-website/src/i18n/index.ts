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

import aboutEn from "./messages/en/about.json";
import charactersEn from "./messages/en/characters.json";
import commonEn from "./messages/en/common.json";
import homeEn from "./messages/en/home.json";
import notFoundEn from "./messages/en/notFound.json";
import readerEn from "./messages/en/reader.json";
import rssEn from "./messages/en/rss.json";
import searchEn from "./messages/en/search.json";
import storiesEn from "./messages/en/stories.json";
import aboutJa from "./messages/ja/about.json";
import charactersJa from "./messages/ja/characters.json";
import commonJa from "./messages/ja/common.json";
import homeJa from "./messages/ja/home.json";
import notFoundJa from "./messages/ja/notFound.json";
import readerJa from "./messages/ja/reader.json";
import rssJa from "./messages/ja/rss.json";
import searchJa from "./messages/ja/search.json";
import storiesJa from "./messages/ja/stories.json";
import aboutZh from "./messages/zh-CN/about.json";
import charactersZh from "./messages/zh-CN/characters.json";
import commonZh from "./messages/zh-CN/common.json";
import homeZh from "./messages/zh-CN/home.json";
import notFoundZh from "./messages/zh-CN/notFound.json";
import readerZh from "./messages/zh-CN/reader.json";
import rssZh from "./messages/zh-CN/rss.json";
import searchZh from "./messages/zh-CN/search.json";
import storiesZh from "./messages/zh-CN/stories.json";

export const locales = ["zh-CN", "en", "ja"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh-CN";

const messageTree: Record<Locale, Record<string, unknown>> = {
  "zh-CN": {
    common: commonZh,
    home: homeZh,
    stories: storiesZh,
    reader: readerZh,
    notFound: notFoundZh,
    search: searchZh,
    characters: charactersZh,
    rss: rssZh,
    about: aboutZh,
  },
  en: {
    common: commonEn,
    home: homeEn,
    stories: storiesEn,
    reader: readerEn,
    notFound: notFoundEn,
    search: searchEn,
    characters: charactersEn,
    rss: rssEn,
    about: aboutEn,
  },
  ja: {
    common: commonJa,
    home: homeJa,
    stories: storiesJa,
    reader: readerJa,
    notFound: notFoundJa,
    search: searchJa,
    characters: charactersJa,
    rss: rssJa,
    about: aboutJa,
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
 * during `astro build`, so missing keys fail the build instead of rendering
 * empty text (fail-fast, matching the repo's engineering contract).
 * The namespace may be a dotted path ("about.metadata"), matching the
 * previous next-intl call sites. Supports the message files' `{name}`
 * placeholders via the optional second argument. Returns the `t(key)`
 * function with a `raw(key)` accessor attached.
 */
export function createTranslator(locale: Locale, namespace: string) {
  const tree = resolve(getMessages(locale), namespace);

  const t = (key: string, values?: Record<string, string | number>): string => {
    const value = resolve(tree, key);
    if (typeof value !== "string") {
      throw new Error(`Translation is not a string: ${namespace}.${key}`);
    }
    if (!values) return value;
    return value.replace(/\{(\w+)\}/g, (match, name: string) =>
      name in values ? String(values[name]) : match
    );
  };

  return Object.assign(t, {
    raw: (key: string): unknown => resolve(tree, key),
  });
}

/**
 * Subset of the locale message tree handed to a React island. Islands receive
 * only the namespaces they render, so no unused copy travels into the client
 * bundle. Passed as plain props from the .astro page templates.
 */
export type IslandMessages = Record<string, unknown>;

/** Pick the given namespaces (dotted paths allowed) out of the locale tree. */
export function islandMessages(
  locale: Locale,
  ...namespaces: string[]
): IslandMessages {
  const root = getMessages(locale);
  return Object.fromEntries(namespaces.map((ns) => [ns, resolve(root, ns)]));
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
export function localePaths(path: string): Record<string, string> {
  const base = basePathOf(path);
  return Object.fromEntries(
    locales.map((l) => [l, localePath(l, base)])
  ) as Record<Locale, string>;
}
