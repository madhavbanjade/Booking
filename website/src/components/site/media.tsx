import Image from "next/image";

type MediaProps = {
  src: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
};

export function SiteImage({ src, alt, sizes, eager = false }: MediaProps) {
  const local = src?.startsWith("/") && !src.startsWith("//");
  if (!src || (!local && !/^https?:\/\//i.test(src))) return null;

  return (
    <Image
      alt={alt}
      src={src}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      unoptimized={!local}
      className="site-image"
    />
  );
}
