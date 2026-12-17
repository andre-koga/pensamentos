import { ArrowUpRight } from 'lucide-react';
import { formatPoemLabel, poemHref } from '@/lib/poem-labels';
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
    folder: path.slice(0, -1).map(formatPoemLabel).join(' / '),
    href: poemHref(path),
  }));

  return (
    <main className={`mx-auto my-auto w-full max-w-xl py-6 sm:py-12 ${japanese.variable}`}>
      <h1 className="text-muted-foreground text-xs tracking-[0.22em] uppercase">
        Pensamentos · {poems.length} poems
      </h1>
      <WordMeanings words={words} initialIndex={initialIndex} />
      <PoemFinder poems={poems} />
      <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-sm">
        <p className="text-muted-foreground">More from Andre Koga</p>
        <a href="https://andrekoga.com" className="inline-flex min-h-10 items-center gap-1.5 rounded-sm underline-offset-4 hover:underline focus-visible:outline-2">
          andrekoga.com <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </footer>
    </main>
  );
}
