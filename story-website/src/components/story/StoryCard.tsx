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

import { FormatBadge, StatusBadge } from "@/components/story/StoryBadge";
import { Link, useTranslations } from "@/i18n/client";
import type { Story } from "@/types/story";

interface StoryCardProps {
  story: Story;
  readCount?: number;
}

export function StoryCard({ story, readCount }: StoryCardProps) {
  const t = useTranslations("stories");

  return (
    <Link href={`/stories/${story.slug}`} className="block group h-full">
      <article className="rounded-xl border border-border overflow-hidden hover:border-esap-blue/50 transition-colors h-full flex flex-col">
        {story.coverImage && (
          <div className="relative h-40 md:h-48 bg-muted flex-shrink-0">
            <img
              src={story.coverImage}
              alt={story.title}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-3">
            <FormatBadge label={t(`filter.${story.format}`)} />
            <StatusBadge label={t(`status.${story.status}`)} />
            <span className="text-xs text-muted-foreground ml-auto">
              {readCount != null && readCount > 0
                ? t("card.progress", {
                    read: readCount,
                    total: story.chapterOrder.length,
                  })
                : `${story.chapterOrder.length} ${t("card.chapters")}`}
            </span>
          </div>
          <h3 className="text-lg font-bold text-foreground group-hover:text-esap-blue transition-colors mb-1">
            {story.title}
          </h3>
          {story.subtitle && (
            <p className="text-sm text-muted-foreground italic mb-2 line-clamp-1">
              {story.subtitle}
            </p>
          )}
          <p className="text-sm text-muted-foreground line-clamp-2">
            {story.description}
          </p>
          <p className="text-sm text-esap-blue mt-3">{t("card.start")} →</p>
        </div>
      </article>
    </Link>
  );
}
