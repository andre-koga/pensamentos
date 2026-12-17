import { Noto_Serif_JP } from 'next/font/google';

export const japanese = Noto_Serif_JP({
  weight: '500',
  preload: false,
  display: 'swap',
  variable: '--word-japanese',
});
