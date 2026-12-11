import React, { useEffect, useState } from 'react';
import { getDriveFallbackUrl, getDrivePrimaryUrl } from '../lib/driveAssets';

interface CanonImageProps {
  overrideSrc?: string;
  driveFileId?: string;
  alt: string;
  className?: string;
  draggable?: boolean;
  fallback?: React.ReactNode;
}

export const CanonImage: React.FC<CanonImageProps> = ({
  overrideSrc,
  driveFileId,
  alt,
  className = 'h-full w-full object-cover',
  draggable = false,
  fallback = null,
}) => {
  const [stage, setStage] = useState<'primary' | 'thumbnail' | 'failed'>('primary');

  useEffect(() => {
    setStage('primary');
  }, [overrideSrc, driveFileId]);

  if (overrideSrc) {
    return (
      <img
        src={overrideSrc}
        alt={alt}
        draggable={draggable}
        referrerPolicy="no-referrer"
        className={className}
      />
    );
  }

  if (!driveFileId || stage === 'failed') {
    return <>{fallback}</>;
  }

  const src =
    stage === 'primary'
      ? getDrivePrimaryUrl(driveFileId)
      : getDriveFallbackUrl(driveFileId);

  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => {
        if (stage === 'primary') {
          setStage('thumbnail');
        } else {
          setStage('failed');
        }
      }}
      className={className}
    />
  );
};
