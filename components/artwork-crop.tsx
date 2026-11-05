import type { CSSProperties } from "react";

type ArtworkCropProps = {
  position: string;
  label: string;
  className?: string;
  priority?: boolean;
};

export function ArtworkCrop({ position, label, className = "" }: ArtworkCropProps) {
  return (
    <div
      className={`art-crop ${className}`}
      style={{ "--art-position": position } as CSSProperties}
      role="img"
      aria-label={label}
    />
  );
}
