import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { formatWordDate, wordArchive, wordDate } from '../daily-words';
import { WordSource, WordTitle } from '../word-meanings';
import { japanese } from '../word-font';

export const metadata: Metadata = { title: 'Word archive | Pensamentos' };

export default async function WordsPage() {
  await connection();
  const entries = wordArchive(wordDate());

  return (
    <main className={`mx-auto mb-16 w-full max-w-xl py-4 sm:py-8 ${japanese.variable}`}>
      <Link href="/" className="text-muted-foreground hover:text-foreground text-sm">← Pensamentos</Link>
      <h1 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">Word archive</h1>
      <ol className="mt-6 divide-y border-y">
        {entries.map(([date, word]) => (
          <li key={date} id={date} className="scroll-mt-4 py-6">
            <div className="text-muted-foreground flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <span className="tracking-widest uppercase">{word.label}</span>
              <Link href={`/words#${date}`} className="underline-offset-4 hover:underline">
                <time dateTime={date}>{formatWordDate(date)}</time>
              </Link>
            </div>
            <h2 className="mt-2 font-serif text-3xl leading-tight [overflow-wrap:anywhere]"><WordTitle word={word} /></h2>
            <p lang="en" className="text-muted-foreground mt-2 font-serif text-lg leading-relaxed text-pretty">{word.meaning}</p>
            <div className="mt-3"><WordSource word={word} /></div>
          </li>
        ))}
      </ol>
    </main>
  );
}
