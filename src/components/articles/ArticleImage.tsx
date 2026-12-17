import Image from "next/image";
import { resolveArticleImageSrc } from "@/lib/validations/articles";

interface ArticleImageProps {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
}

export function ArticleImage({
  src,
  alt,
  sizes,
  fill = false,
  width = 1200,
  height = 675,
  priority = false,
  className = "",
}: ArticleImageProps) {
  const resolved = resolveArticleImageSrc(src);
  if (!resolved) return null;

  if (fill) {
    return (
      <Image
        src={resolved.src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={resolved.unoptimized}
        className={className}
      />
    );
  }

  return (
    <Image
      src={resolved.src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      unoptimized={resolved.unoptimized}
      className={className}
    />
  );
}
