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

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { StoryImageBlock } from "@/types/chapter";

export const ImageBlock = memo(function ImageBlock({
  data,
}: {
  data: StoryImageBlock;
}) {
  return (
    <figure className={cn("my-6", data.layout === "full" && "-mx-4 md:-mx-8")}>
      <div className="relative w-full aspect-video overflow-hidden rounded-lg">
        <img
          src={data.src}
          alt={data.alt}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
      {data.caption && (
        <figcaption className="text-center text-xs text-muted-foreground mt-2">
          {data.caption}
        </figcaption>
      )}
    </figure>
  );
});
