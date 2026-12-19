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
import commonEn from "./messages/en/common.json";
import contactEn from "./messages/en/contact.json";
import homeEn from "./messages/en/home.json";
import notFoundEn from "./messages/en/notFound.json";
import productsEn from "./messages/en/products.json";
import aboutZh from "./messages/zh-CN/about.json";
import commonZh from "./messages/zh-CN/common.json";
import contactZh from "./messages/zh-CN/contact.json";
import homeZh from "./messages/zh-CN/home.json";
import notFoundZh from "./messages/zh-CN/notFound.json";
import productsZh from "./messages/zh-CN/products.json";

export const locales = ["zh-CN", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh-CN";

const messageTree: Record<Locale, Record<string, unknown>> = {
  "zh-CN": {
    common: commonZh,
    home: homeZh,
    about: aboutZh,
    products: productsZh,
    contact: contactZh,
    notFound: notFoundZh,
  },
  en: {
    common: commonEn,
    home: homeEn,
    about: aboutEn,
    products: productsEn,
    contact: contactEn,
    notFound: notFoundEn,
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
 * Returns the `t(key)` function with a `raw(key)` accessor attached.
 */
export function createTranslator(locale: Locale, namespace: string) {
  const tree = getMessages(locale)[namespace];
  if (tree === undefined) {
    throw new Error(`Missing translation namespace: ${namespace}`);
  }

  const t = (key: string): string => {
    const value = resolve(tree, key);
    if (typeof value !== "string") {
      throw new Error(`Translation is not a string: ${namespace}.${key}`);
    }
    return value;
  };

  return Object.assign(t, {
    raw: (key: string): unknown => resolve(tree, key),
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
export function localePaths(path: string): Record<string, string> {
  const base = basePathOf(path);
  return Object.fromEntries(
    locales.map((l) => [l, localePath(l, base)])
  ) as Record<Locale, string>;
}
