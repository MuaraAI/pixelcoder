import React from 'react';
import { Sprite } from './Sprite';

type HeroProps = {
  hero: string;
  frame: number;
  scale?: number;
  attacking?: boolean;
  flip?: boolean;
  style?: React.CSSProperties;
};

/** Hero sprite with idle1/idle2 swap every 12 frames, attack frame on demand. */
export const HeroSprite: React.FC<HeroProps> = ({
  hero,
  frame,
  scale = 8,
  attacking = false,
  flip = false,
  style,
}) => {
  const file = attacking
    ? 'characters/' + hero + '_attack1.png'
    : 'characters/' + hero + (Math.floor(frame / 12) % 2 === 0 ? '_idle1.png' : '_idle2.png');

  return (
    <Sprite
      file={file}
      scale={scale}
      style={{ transform: flip ? 'scaleX(-1)' : undefined, ...style }}
    />
  );
};

type MonsterProps = {
  monster: string;
  frame: number;
  px?: number;
  scale?: number;
  hit?: boolean;
  style?: React.CSSProperties;
};

export const MonsterSprite: React.FC<MonsterProps> = ({
  monster,
  frame,
  px = 32,
  scale = 8,
  hit = false,
  style,
}) => {
  const file = hit
    ? 'monsters/' + monster + '_hit.png'
    : 'monsters/' + monster + (Math.floor(frame / 12) % 2 === 0 ? '_idle1.png' : '_idle2.png');

  return <Sprite file={file} px={px} scale={scale} style={style} />;
};
