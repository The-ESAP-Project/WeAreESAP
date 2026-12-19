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

import { ThemeProvider } from "next-themes";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { SearchCommand, SearchProvider } from "@/components/search";
import { PanguProvider } from "@/components/ui/PanguProvider";
import { I18nProvider, type IslandMessages, type Locale } from "@/i18n/client";
import type { SearchItem } from "@/types/search";
import { Navigation } from "./Navigation";

interface SiteChromeProps {
  locale: Locale;
  /** Current page path under the default locale, e.g. "/stories". */
  pathname: string;
  /** Per-locale path of the current page, for switching language. */
  localePaths: Record<string, string>;
  /** Build-time Fuse.js index over the story catalog. */
  searchIndex: SearchItem[];
  /** Namespaces rendered by the chrome: "common" (nav/footer labels) + "search". */
  messages: IslandMessages;
}

/**
 * Single hydration root for everything that shares client state: the search
 * context (navigation button + command palette), the theme provider and the
 * pangu spacing observer. Keeping them in one island is what allows the
 * React contexts to flow between navigation and the search dialog.
 */
export function SiteChrome({
  locale,
  pathname,
  localePaths,
  searchIndex,
  messages,
}: SiteChromeProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
    >
      <I18nProvider locale={locale} messages={messages}>
        <SearchProvider searchIndex={searchIndex}>
          <PanguProvider />
          <Navigation pathname={pathname} localePaths={localePaths} />
          <SearchCommand />
          <ScrollToTop />
        </SearchProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
