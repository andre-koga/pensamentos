'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';
import { useState } from 'react';

function normalize(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

type Poem = { title: string; href: string; folder: string };

export default function PoemFinder({ poems }: { poems: Poem[] }) {
  const [query, setQuery] = useState('');
  const term = normalize(query.trim());
  const matches = term
    ? poems.filter(({ title, folder }) => normalize(title + ' ' + folder).includes(term))
    : [];

  return (
    <section aria-label="Poem search">
      <label className="focus-within:ring-ring flex items-center gap-3 rounded-xl border px-4 py-3 focus-within:ring-2">
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label="Search by title or collection"
          placeholder="Search by title or collection"
          className="min-w-0 flex-1 bg-transparent outline-none"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <p role="status" className="text-muted-foreground mt-3 text-sm">
        {term && (matches.length ? `${matches.length} found` : 'No poems found. Try a different title.')}
      </p>
      <ul className="max-h-72 divide-y overflow-y-auto">
        {matches.map(({ title, folder, href }) => (
          <li key={href}>
            <Link href={href} prefetch={false} className="hover:bg-muted block rounded px-3 py-2 focus-visible:outline-offset-[-2px]">
              <span className="font-serif text-xl">{title}</span>
              <span className="text-muted-foreground block text-xs">{folder}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
