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

import { HomeCharacters } from "@/components/home/HomeCharacters";
import { HomeHero } from "@/components/home/HomeHero";
import { StorySection } from "@/components/home/StorySection";
import { AnimatedSection } from "@/components/ui";
import type { Locale } from "@/i18n";
import { I18nProvider, useT } from "@/i18n/client";
import type { CharacterCardData } from "@/types/character";

interface HomeIslandProps {
  locale: Locale;
  /** Full message tree for the current locale. */
  messages: Record<string, unknown>;
  characters: CharacterCardData[];
}

export function HomeIsland({ locale, messages, characters }: HomeIslandProps) {
  return (
    <I18nProvider locale={locale} messages={messages}>
      <HomeContent characters={characters} />
    </I18nProvider>
  );
}

function HomeContent({ characters }: { characters: CharacterCardData[] }) {
  const t = useT("home");

  return (
    <main className="relative min-h-screen">
      {/* Hero 区域 - 带动画 */}
      <HomeHero />

      {/* 核心成员区域 - 响应式展示 */}
      <section className="w-full py-8">
        <AnimatedSection className="mb-8 text-center px-4">
          <h2 className="text-3xl font-bold text-foreground">
            {t("members.title")}
          </h2>
        </AnimatedSection>

        <HomeCharacters characters={characters} />
      </section>

      {/* 故事区域 - 客户端组件 */}
      <StorySection />
    </main>
  );
}
