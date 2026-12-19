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

import { createContext, type ReactNode, useContext, useMemo } from "react";
import { type IslandMessages, type Locale, localePath } from "@/i18n";

export type { IslandMessages, Locale };

interface I18nContextValue {
  locale: Locale;
  messages: IslandMessages;
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  locale: Locale;
  /** Namespace -> message tree subset this island renders. */
  messages: IslandMessages;
  children: ReactNode;
}

/**
 * Client-side counterpart of the build-time translator. The .astro page
 * template passes the serialized namespace subset as props; lookups inside
 * the island fail loudly on missing keys, same as the build-time path.
 */
export function I18nProvider({
  locale,
  messages,
  children,
}: I18nProviderProps) {
  const value = useMemo(() => ({ locale, messages }), [locale, messages]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("i18n hooks must be used within I18nProvider");
  }
  return context;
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
 * Same signature as the previous next-intl hook: t(namespace) -> t(key).
 * The namespace may be a dotted path ("common.navigation"), resolved
 * against the message subset this island received as props.
 */
export function useTranslations(namespace: string) {
  const { messages } = useI18n();
  return useMemo(() => {
    const tree = resolve(messages, namespace);

    const t = (
      key: string,
      values?: Record<string, string | number>
    ): string => {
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
  }, [messages, namespace]);
}

export function useLocale(): Locale {
  return useI18n().locale;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Locale-independent site path, e.g. "/stories" — the prefix is added. */
  href: string;
  ref?: React.Ref<HTMLAnchorElement>;
}

/**
 * Drop-in replacement for the previous next-intl Link: renders an anchor
 * with the current locale prefix prepended to the given site path.
 */
export function Link({ href, children, ref, ...rest }: LinkProps) {
  const { locale } = useI18n();
  return (
    <a ref={ref} href={localePath(locale, href)} {...rest}>
      {children}
    </a>
  );
}
