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

import type { Chapter } from "@/types/chapter";
import type { ExplorationScene } from "@/types/exploration";
import type {
  Collection,
  CollectionInfo,
  CollectionRegistryEntry,
  Story,
  StoryInfo,
  StoryMeta,
  StoryRegistryEntry,
} from "@/types/story";
import { loadJsonFile, loadJsonFileDirect } from "./data-loader";
import { logger } from "./logger";

function getFallbackLocale(locale: string): string {
  return locale === "ja" ? "en" : "zh-CN";
}

/**
 * In-memory memo for the build-time data loaders. The whole site is rendered
 * once per `astro build`, so a single-process map replaces the previous
 * per-request caches (next/cache unstable_cache / react cache) with the same
 * effective behavior: each JSON file is read at most once per build.
 */
const memo = new Map<string, Promise<unknown>>();

function memoize<T>(key: string, load: () => Promise<T>): Promise<T> {
  const existing = memo.get(key);
  if (existing) return existing as Promise<T>;
  const promise = load();
  memo.set(key, promise);
  return promise;
}

/** Load the story registry (all stories list) */
export function loadStoryRegistry(): Promise<StoryRegistryEntry[]> {
  return memoize("registry", async () => {
    const data = await loadJsonFileDirect<StoryRegistryEntry[]>([
      "data",
      "stories",
      "shared",
      "index.json",
    ]);
    return data ?? [];
  });
}

/** Load a single story (registry + meta + locale info merged) */
export async function loadStory(
  slug: string,
  locale: string
): Promise<Story | null> {
  return memoize(`story:${locale}:${slug}`, async () => {
    const registry = await loadStoryRegistry();
    const entry = registry.find((s) => s.slug === slug);
    if (!entry) {
      logger.warn(`Story not found in registry: ${slug}`);
      return null;
    }

    const [meta, info] = await Promise.all([
      loadJsonFileDirect<StoryMeta>([
        "data",
        "stories",
        "shared",
        slug,
        "meta.json",
      ]),
      loadJsonFile<StoryInfo>(
        ["data", "stories"],
        `${slug}/info.json`,
        locale,
        getFallbackLocale(locale)
      ),
    ]);

    if (!meta) {
      logger.warn(`Story meta not found: ${slug}`);
      return null;
    }
    if (!info) {
      logger.warn(`Story info not found: ${slug} (${locale})`);
      return null;
    }

    return { ...entry, ...meta, ...info };
  });
}

/** Load a chapter */
export function loadChapter(
  slug: string,
  chapterId: string,
  locale: string
): Promise<Chapter | null> {
  return memoize(`chapter:${locale}:${slug}:${chapterId}`, () =>
    loadJsonFile<Chapter>(
      ["data", "stories"],
      `${slug}/${chapterId}.json`,
      locale,
      getFallbackLocale(locale)
    )
  );
}

/** Load an exploration scene */
export function loadExplorationScene(
  slug: string,
  sceneId: string,
  locale: string
): Promise<ExplorationScene | null> {
  return memoize(`scene:${locale}:${slug}:${sceneId}`, () =>
    loadJsonFile<ExplorationScene>(
      ["data", "stories"],
      `${slug}/${sceneId}.json`,
      locale,
      getFallbackLocale(locale)
    )
  );
}

/** Load the collection registry */
export function loadCollectionRegistry(): Promise<CollectionRegistryEntry[]> {
  return memoize("collections", async () => {
    const data = await loadJsonFileDirect<CollectionRegistryEntry[]>([
      "data",
      "stories",
      "shared",
      "collections",
      "index.json",
    ]);
    return data ?? [];
  });
}

/** Load a single collection (registry + locale info merged) */
export async function loadCollection(
  slug: string,
  locale: string
): Promise<Collection | null> {
  return memoize(`collection:${locale}:${slug}`, async () => {
    const registry = await loadCollectionRegistry();
    const entry = registry.find((c) => c.slug === slug);
    if (!entry) {
      logger.warn(`Collection not found in registry: ${slug}`);
      return null;
    }

    const info = await loadJsonFile<CollectionInfo>(
      ["data", "stories"],
      `collections/${slug}.json`,
      locale,
      getFallbackLocale(locale)
    );

    if (!info) {
      logger.warn(`Collection info not found: ${slug} (${locale})`);
      return null;
    }

    return { ...entry, ...info };
  });
}

/** Load all collections with locale info */
export async function loadCollections(locale: string): Promise<Collection[]> {
  const registry = await loadCollectionRegistry();
  const collections = await Promise.all(
    registry
      .sort((a, b) => a.order - b.order)
      .map((entry) => loadCollection(entry.slug, locale))
  );
  return collections.filter((c): c is Collection => c !== null);
}
