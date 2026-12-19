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

"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";
import { type Locale, parseRichSegments } from "@/i18n";

export { localePath } from "@/i18n";

interface I18nContextValue {
  locale: Locale;
  namespaces: Record<string, unknown>;
}

const I18nContext = createContext<I18nContextValue | null>(null);

interface I18nProviderProps {
  locale: Locale;
  /** Message trees for the namespaces this island needs. */
  messages: Record<string, unknown>;
  children: ReactNode;
}

/**
 * Islands-only i18n provider. Each island receives its message trees as
 * serializable props from the Astro page shell; the same trees were already
 * consumed at build time by the shell, so lookup failures here indicate a
 * build-time miss too and are thrown instead of silently rendering nothing.
 */
export function I18nProvider({
  locale,
  messages,
  children,
}: I18nProviderProps) {
  const value = useMemo(
    () => ({ locale, namespaces: messages }),
    [locale, messages]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useLocale(): Locale {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useLocale must be used within I18nProvider");
  }
  return context.locale;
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

export interface Translator {
  (key: string): string;
  raw: (key: string) => unknown;
  rich: (
    key: string,
    handlers: Record<string, (chunks: string) => ReactNode>
  ) => ReactNode[];
}

/**
 * Drop-in replacement for next-intl's useTranslations: same call shapes
 * (t(key), t.raw(key), t.rich(key, handlers)) over provider-supplied trees.
 */
export function useT(namespace: string): Translator {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useT must be used within I18nProvider");
  }
  const { namespaces } = context;

  return useMemo(() => {
    // Namespaces may be nested paths like "common.navigation"; resolve them
    // against the provided trees, mirroring next-intl's useTranslations.
    const tree = resolve(namespaces, namespace);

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
        handlers: Record<string, (chunks: string) => ReactNode>
      ): ReactNode[] => {
        const value = t(key);
        return parseRichSegments(value).map((segment) => {
          if (segment.tag && handlers[segment.tag]) {
            return handlers[segment.tag](segment.text);
          }
          return segment.text;
        });
      },
    });
  }, [namespaces, namespace]);
}
