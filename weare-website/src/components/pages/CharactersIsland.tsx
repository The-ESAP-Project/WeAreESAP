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

import { CharactersClient } from "@/components/characters/CharactersClient";
import { CharactersHero } from "@/components/characters/CharactersHero";
import type { Locale } from "@/i18n";
import { I18nProvider } from "@/i18n/client";
import type { CharacterCardData } from "@/types/character";

interface CharactersIslandProps {
  locale: Locale;
  /** Full message tree for the current locale. */
  messages: Record<string, unknown>;
  accordionCharacters: CharacterCardData[];
  otherCharacters: CharacterCardData[];
}

export function CharactersIsland({
  locale,
  messages,
  accordionCharacters,
  otherCharacters,
}: CharactersIslandProps) {
  return (
    <I18nProvider locale={locale} messages={messages}>
      <main className="min-h-screen">
        {/* 页面标题 - 带动画 */}
        <CharactersHero />

        {/* 角色展示（响应式） */}
        <CharactersClient
          accordionCharacters={accordionCharacters}
          otherCharacters={otherCharacters}
        />

        {/* 底部间距 */}
        <div className="h-20" />
      </main>
    </I18nProvider>
  );
}
