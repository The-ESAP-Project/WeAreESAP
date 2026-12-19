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

import { SearchCommand } from "@/components/search/SearchCommand";
import { SearchProvider } from "@/components/search/SearchProvider";
import { PanguProvider } from "@/components/ui/PanguProvider";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import type { Locale } from "@/i18n";
import { I18nProvider } from "@/i18n/client";
import type { SearchItem } from "@/types/search";
import { Navigation } from "./Navigation";

interface SiteChromeProps {
  locale: Locale;
  /** Full message tree for the current locale (chrome namespaces resolve from it). */
  messages: Record<string, unknown>;
  /** Locale-prefixed path of the current page for every locale. */
  localePaths: Record<Locale, string>;
  /** Current page path without locale prefix (active-link matching). */
  basePath: string;
  /** Build-time search index for the current locale. */
  searchIndex: SearchItem[];
}

/**
 * Global chrome island: navigation, search overlay, theme and pangu.
 * Navigation and SearchCommand share one island because the search
 * open/close state is a React context between them.
 */
export function SiteChrome({
  locale,
  messages,
  localePaths,
  basePath,
  searchIndex,
}: SiteChromeProps) {
  return (
    <ThemeProvider>
      <I18nProvider locale={locale} messages={messages}>
        <SearchProvider searchIndex={searchIndex}>
          <Navigation
            localePaths={localePaths}
            pathname={basePath}
            currentLocale={locale}
          />
          <SearchCommand />
        </SearchProvider>
        <PanguProvider />
      </I18nProvider>
    </ThemeProvider>
  );
}
