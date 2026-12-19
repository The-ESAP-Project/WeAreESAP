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

import {
  CharacterAbilities,
  CharacterDailyLife,
  CharacterHero,
  CharacterInfo,
  CharacterPhilosophy,
  CharacterSpecialMoments,
  CharacterSpeechStyle,
  CharacterStory,
  PullToReveal,
} from "@/components/character/detail";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import type { Locale } from "@/i18n";
import { I18nProvider } from "@/i18n/client";
import type { Character } from "@/types/character";

interface CharacterDetailIslandProps {
  locale: Locale;
  /** Full message tree for the current locale. */
  messages: Record<string, unknown>;
  character: Character;
}

export function CharacterDetailIsland({
  locale,
  messages,
  character,
}: CharacterDetailIslandProps) {
  return (
    <I18nProvider locale={locale} messages={messages}>
      {/* PullToReveal reads the theme (useTheme); React context does not
          cross island boundaries, so this island carries its own provider. */}
      <ThemeProvider>
        <PullToReveal
          hiddenProfile={character.hiddenProfile}
          characterColor={character.color.primary}
          characterName={character.name}
        >
          <main className="min-h-screen">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 space-y-6">
              <CharacterHero character={character} />
              <CharacterInfo character={character} />
              <CharacterStory character={character} />
              <CharacterSpeechStyle character={character} />
              <CharacterAbilities character={character} />
              <CharacterDailyLife character={character} />
              <CharacterSpecialMoments character={character} />
              <CharacterPhilosophy character={character} />
            </div>
          </main>
        </PullToReveal>
      </ThemeProvider>
    </I18nProvider>
  );
}
