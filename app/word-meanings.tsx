'use client';

import { Shuffle } from 'lucide-react';
import { useState } from 'react';

export type Word = {
  name: string;
  lang: string;
  label: string;
  meaning: string;
  reading?: string;
};

export default function WordMeanings({ words, initialIndex }: { words: Word[]; initialIndex: number }) {
  const [index, setIndex] = useState(initialIndex);
  const word = words[index];

  function shuffle() {
    const offset = 1 + Math.floor(Math.random() * (words.length - 1));
    setIndex(previous => (previous + offset) % words.length);
  }

  return (
    <section aria-label="Word meanings" className="my-8">
      <div aria-live="polite" aria-atomic="true">
        <p className="text-muted-foreground mb-3 text-xs tracking-widest uppercase">{word.label}</p>
        <h2 className="mb-4 font-serif text-5xl leading-tight tracking-tight sm:text-6xl">
          {word.reading ? (
            <ruby lang={word.lang} className="word-ruby">
              {word.name}<rp> (</rp><rt>{word.reading}</rt><rp>)</rp>
            </ruby>
          ) : (
            <span lang={word.lang} className="italic">{word.name}</span>
          )}
          <span aria-hidden="true" className="text-amber-600">.</span>
        </h2>
        <p className="text-muted-foreground max-w-lg font-serif text-xl leading-relaxed text-pretty">
          {word.meaning}
        </p>
      </div>
      <button
        type="button"
        onClick={shuffle}
        className="text-muted-foreground hover:text-foreground focus-visible:ring-ring mt-4 inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm focus-visible:ring-2 focus-visible:outline-none"
      >
        <Shuffle size={15} aria-hidden="true" /> Another word
      </button>
    </section>
  );
}
