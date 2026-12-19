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

// Hand-written sitemap endpoint replacing app/sitemap.ts. Output is
// equivalent to the previous Next MetadataRoute.Sitemap: per-URL
// lastmod/changefreq/priority plus hreflang alternates for all locales.

import { loadCharacters } from "@/lib/character-loader";
import { SITE_CONFIG } from "@/lib/constants";
import { loadJsonFileDirect } from "@/lib/data-loader";
import { loadStoryRegistry } from "@/lib/story-loader";
import type { StoryMeta } from "@/types/story";

export const prerender = true;

const LOCALES = ["zh-CN", "en", "ja"] as const;
const DEFAULT_LOCALE = "zh-CN";

interface SitemapEntry {
  url: string;
  lastModified: string;
  changeFrequency: "weekly" | "monthly";
  priority: number;
}

function localizedUrl(urlPath: string, locale: string): string {
  const prefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  return `${SITE_CONFIG.baseUrl}${prefix}${urlPath}`;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildEntry(
  urlPath: string,
  lastModified: string,
  changeFrequency: SitemapEntry["changeFrequency"],
  priority: number
): string {
  const lines = [
    "  <url>",
    `    <loc>${escapeXml(localizedUrl(urlPath, DEFAULT_LOCALE))}</loc>`,
    `    <lastmod>${lastModified}</lastmod>`,
    `    <changefreq>${changeFrequency}</changefreq>`,
    `    <priority>${priority.toFixed(1)}</priority>`,
  ];
  for (const locale of LOCALES) {
    lines.push(
      `    <xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(localizedUrl(urlPath, locale))}"/>`
    );
  }
  lines.push("  </url>");
  return lines.join("\n");
}

export async function GET() {
  const now = new Date().toISOString();
  const entries: string[] = [];

  // Static routes
  entries.push(buildEntry("/", now, "weekly", 1.0));
  entries.push(buildEntry("/stories", now, "weekly", 0.9));
  entries.push(buildEntry("/characters", now, "weekly", 0.85));

  // Character routes
  const characters = await loadCharacters(DEFAULT_LOCALE);
  for (const character of characters) {
    entries.push(
      buildEntry(`/characters/${character.id}`, now, "monthly", 0.75)
    );
  }

  // Story routes
  const registry = await loadStoryRegistry();
  for (const entry of registry) {
    const { slug } = entry;

    const meta = await loadJsonFileDirect<StoryMeta>([
      "data",
      "stories",
      "shared",
      slug,
      "meta.json",
    ]);

    const lastMod = meta?.updatedAt || now;

    entries.push(buildEntry(`/stories/${slug}`, lastMod, "monthly", 0.8));

    if (meta) {
      const chapterIds = new Set<string>(meta.chapterOrder ?? []);

      // Perspective variant chapters
      for (const perspective of meta.perspectives ?? []) {
        for (const variant of perspective.variants) {
          chapterIds.add(variant.chapterId);
        }
      }

      for (const chapterId of chapterIds) {
        entries.push(
          buildEntry(`/stories/${slug}/${chapterId}`, lastMod, "monthly", 0.7)
        );
      }

      // Exploration scenes
      for (const sceneId of meta.explorationScenes ?? []) {
        entries.push(
          buildEntry(
            `/stories/${slug}/explore/${sceneId}`,
            lastMod,
            "monthly",
            0.6
          )
        );
      }
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
