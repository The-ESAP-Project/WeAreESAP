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

import { TimelineClient } from "@/components/timeline/TimelineClient";
import { TimelineHero } from "@/components/timeline/TimelineHero";
import { AnimatedSection } from "@/components/ui";
import type { Locale } from "@/i18n";
import { I18nProvider, useT } from "@/i18n/client";
import type { TimelineYear } from "@/types/timeline";

interface TimelineIslandProps {
  locale: Locale;
  /** Full message tree for the current locale. */
  messages: Record<string, unknown>;
  years: TimelineYear[];
}

export function TimelineIsland({
  locale,
  messages,
  years,
}: TimelineIslandProps) {
  return (
    <I18nProvider locale={locale} messages={messages}>
      <TimelineContent_ years={years} />
    </I18nProvider>
  );
}

function TimelineContent_({ years }: { years: TimelineYear[] }) {
  const t = useT("timeline");

  return (
    <main className="relative min-h-screen bg-background">
      {/* Hero 区域 - 带动画 */}
      <TimelineHero />

      {/* 时间线内容 */}
      {years.length > 0 ? (
        <TimelineClient years={years} />
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <p className="text-muted-foreground">{t("empty")}</p>
        </div>
      )}

      {/* 结尾引用 */}
      <section className="py-12 md:py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-2xl mx-auto text-center">
          <AnimatedSection>
            <p className="text-lg md:text-xl text-foreground/80 italic mb-4">
              "{t("ending.quote")}"
            </p>
            <p className="text-xl md:text-2xl font-bold text-foreground">
              {t("ending.conclusion")}
            </p>
          </AnimatedSection>
        </div>
      </section>
    </main>
  );
}
