import React from 'react';
import { Img, staticFile } from 'remotion';

type Props = {
  file: string;
  px?: number;
  scale: number;
  style?: React.CSSProperties;
};

/** Pixel-perfect sprite: integer scale, no smoothing. */
export const Sprite: React.FC<Props> = ({ file, px = 32, scale, style }) => {
  return (
    <Img
      src={staticFile('assets/' + file)}
      style={{
        width: px * scale,
        height: px * scale,
        imageRendering: 'pixelated',
        display: 'block',
        ...style,
      }}
    />
  );
};
