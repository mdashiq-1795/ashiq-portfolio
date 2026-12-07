import { useState } from "react";
import { mediaFallbackImage } from "../data/portfolio.js";

export default function MediaImage({
  src,
  alt = "",
  fallbackAlt = "Media preview unavailable",
  className,
  srcSet,
  sizes,
  ...imageProps
}) {
  const [failedSource, setFailedSource] = useState(null);
  const useFallback = !src || failedSource === src;
  const imageSource = useFallback ? mediaFallbackImage : src;

  return (
    <img
      {...imageProps}
      className={className}
      src={imageSource}
      srcSet={useFallback ? undefined : srcSet}
      sizes={sizes}
      alt={useFallback ? fallbackAlt : alt}
      data-fallback={useFallback ? "true" : "false"}
      onError={() => {
        if (!useFallback) setFailedSource(src);
      }}
    />
  );
}
