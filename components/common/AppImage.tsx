import Image from 'next/image';
import type { ComponentProps, FC } from 'react';

type AppImageProps = Omit<ComponentProps<typeof Image>, 'src' | 'alt' | 'width' | 'height'> & {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};

export const AppImage: FC<AppImageProps> = ({
  src,
  alt,
  width = 800,
  height = 600,
  unoptimized = true,
  ...props
}) => (
  <Image
    src={src}
    alt={alt}
    width={width}
    height={height}
    unoptimized={unoptimized}
    {...props}
  />
);
