import WeatherTime from '@/components/weather-time';
import { getAllContentItems } from '@/lib/content-utils';
import PoemFinder from './poem-finder';

import { connection } from 'next/server';
import { Noto_Serif_JP } from 'next/font/google';
import WordMeanings from './word-meanings';
import { words } from './word-list';

const japanese = Noto_Serif_JP({ weight: '500', preload: false, display: 'swap', variable: '--word-japanese' });

export default async function Home() {
  await connection();
  const initialIndex = Math.floor(Math.random() * words.length);
  const poems = getAllContentItems().map(({ title, path }) => ({
    title,
    folder: path.slice(0, -1).join(' / '),
    href: '/' + path.map(encodeURIComponent).join('/'),
  }));

  return (
    <main className={`mx-auto my-auto w-full max-w-xl py-6 sm:py-12 ${japanese.variable}`}>
      <h1 className="text-muted-foreground text-xs tracking-[0.22em] uppercase">
        Pensamentos · {poems.length} poems
      </h1>
      <WordMeanings words={words} initialIndex={initialIndex} />
      <PoemFinder poems={poems} />
      <div className="mt-10 border-t pt-4 text-sm"><WeatherTime /></div>
    </main>
  );
}
