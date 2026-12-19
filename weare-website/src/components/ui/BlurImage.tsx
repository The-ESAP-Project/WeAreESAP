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

import type { CSSProperties, SyntheticEvent } from "react";
import { useState } from "react";
import { getBlurDataURL } from "@/lib/blur-placeholder";

interface BlurImageProps {
  src: string;
  alt: string;
  /** Fill the nearest positioned ancestor (next/image parity). */
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
  loading?: "eager" | "lazy";
  draggable?: boolean;
  /** Accepted for next/image parity; a static site serves one size per image. */
  sizes?: string;
}

/**
 * Drop-in replacement for the next/image usages in this site. Images live in
 * public/ and are served as-is (no runtime optimization in a static build);
 * the plaiceholder blur placeholder is rendered as the img background and
 * removed once the image has loaded.
 */
export function BlurImage({
  src,
  alt,
  fill = false,
  width,
  height,
  className,
  style,
  priority = false,
  loading,
  draggable,
  sizes: _sizes,
}: BlurImageProps) {
  const blur = getBlurDataURL(src);
  const [loaded, setLoaded] = useState(false);

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    if (event.currentTarget.src) {
      setLoaded(true);
    }
  };

  const resolvedStyle: CSSProperties = fill
    ? {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        ...style,
      }
    : { ...style };

  if (blur && !loaded) {
    resolvedStyle.backgroundImage = `url(${blur})`;
    resolvedStyle.backgroundSize = "cover";
    resolvedStyle.backgroundPosition = "center";
  }

  return (
    <img
      src={src}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      className={className}
      style={resolvedStyle}
      loading={priority ? "eager" : (loading ?? "lazy")}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      draggable={draggable}
      onLoad={blur ? handleLoad : undefined}
    />
  );
}
