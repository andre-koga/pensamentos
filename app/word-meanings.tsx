import type { Word } from './daily-words';

export function WordTitle({ word }: { word: Word }) {
  return word.reading ? (
    <ruby lang={word.lang} className={word.lang === 'ja' ? 'word-ruby' : ''}>
      {word.name}<rp> (</rp><rt>{word.reading}</rt><rp>)</rp>
    </ruby>
  ) : (
    <span lang={word.lang} dir="auto" className="italic">{word.name}</span>
  );
}

export function WordSource({ word }: { word: Word }) {
  if (!word.source) return null;
  return (
    <a href={word.source.href} className="text-muted-foreground hover:text-foreground text-xs underline decoration-current/40 underline-offset-4">
      {word.source.label} <span aria-hidden="true">↗</span>
    </a>
  );
}
