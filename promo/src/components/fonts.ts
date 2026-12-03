import { loadFont as loadPressStart } from '@remotion/google-fonts/PressStart2P';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';
import { loadFont as loadGrotesk } from '@remotion/google-fonts/SpaceGrotesk';

const pressStart = loadPressStart('normal', { weights: ['400'], subsets: ['latin'] });
const jetbrains = loadMono('normal', { weights: ['400', '700'], subsets: ['latin'] });
const grotesk = loadGrotesk('normal', { weights: ['400', '500', '700'], subsets: ['latin'] });

export const FONT = {
  pixel: pressStart.fontFamily,
  mono: jetbrains.fontFamily,
  sans: grotesk.fontFamily,
};
