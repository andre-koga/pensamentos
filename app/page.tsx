import { formatPoemLabel, poemHref } from '@/lib/poem-labels';
import { getAllContentItems } from '@/lib/content-utils';
import PoemFinder from './poem-finder';

import { connection } from 'next/server';
import Link from 'next/link';
import { WordTitle, WordSource } from './word-meanings';
import { currentWord, formatWordDate, wordDate } from './daily-words';
import { japanese } from './word-font';

export default async function Home() {
  await connection();
  const date = wordDate();
  const word = currentWord(date);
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
      <section aria-label="Word of the day" className="my-8">
        {word ? (
          <>
            <p className="text-muted-foreground mb-3 text-xs tracking-widest uppercase">{word.label}</p>
            <h2 className="mb-4 font-serif text-5xl leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-6xl">
              <WordTitle word={word} />
            </h2>
            <p className="text-muted-foreground max-w-lg font-serif text-xl leading-relaxed text-pretty" lang="en">
              {word.meaning}
            </p>
          </>
        ) : (
          <p className="font-serif text-xl">Today’s word is on its way. The archive is open in the meantime.</p>
        )}
        <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <time className="text-muted-foreground text-xs" dateTime={date}>{formatWordDate(date)}</time>
          {word && <WordSource word={word} />}
          <Link href="/words" className="rounded-sm text-sm underline-offset-4 hover:underline focus-visible:outline-2">Word archive →</Link>
        </div>
      </section>
      <PoemFinder poems={poems} />
    </main>
  );
}
