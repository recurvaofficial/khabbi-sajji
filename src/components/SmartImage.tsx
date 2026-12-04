import { useState } from "react";

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  eager?: boolean;
  onHide?: () => void;
}

/**
 * Renders a real photograph with object-cover and optional lazy loading.
 * If no src is provided or the image fails to load, collapses completely (returns null)
 * so cards and sections stay clean and text-only with zero drawings or placeholder text.
 */
export function SmartImage({
  src,
  alt,
  className = "",
  wrapperClassName = "",
  eager = false,
  onHide,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return null;
  }

  return (
    <div className={`overflow-hidden bg-[#1C1714] ${wrapperClassName}`}>
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        referrerPolicy="no-referrer"
        onError={() => {
          setFailed(true);
          onHide?.();
        }}
        className={`h-full w-full object-cover ${className}`}
      />
    </div>
  );
}
