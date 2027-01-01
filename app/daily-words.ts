import 'server-only';
import editions from './word-editions.json';
import { words as formerShuffleWords } from './word-list';

export type Word = {
  name: string;
  lang: string;
  label: string;
  meaning: string;
  reading?: string;
  source?: { label: string; href: string };
};

const calendar = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' });
const dateLabel = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

export function wordDate(now = new Date()) {
  const parts = calendar.formatToParts(now);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-');
}

export function formatWordDate(date: string) {
  return dateLabel.format(new Date(date + 'T00:00:00Z'));
}

function wordKey(name: string) {
  return name.normalize('NFKC').toLowerCase()
    .normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFC').replace(/[\p{P}\p{Z}\s]+/gu, '');
}

const formerShuffleKeys = new Set(formerShuffleWords.map(word => wordKey(word.name)));
// A reader-selected edition may revisit an undated shuffle word. Dated repeats are still invalid.
const requestedFormerWords = new Map([['2027-01-02', wordKey('平和')]]);
const seen = new Set<string>();
const dailyWords: Record<string, Word> = editions;
for (const [date, word] of Object.entries(dailyWords)) {
  const parsed = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(+parsed) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`Invalid word edition date: ${date}`);
  }
  const key = wordKey(word.name);
  if (!key || seen.has(key) || (formerShuffleKeys.has(key) && requestedFormerWords.get(date) !== key)) {
    throw new Error(`Repeated daily word: ${word.name}`);
  }
  if (!word.label.trim() || !word.meaning.trim() || !/^[a-z]{2,8}(?:-[a-z0-9]{2,8})*$/i.test(word.lang) ||
      !word.source?.label.trim() || new URL(word.source.href).protocol !== 'https:') {
    throw new Error(`Invalid word edition: ${date}`);
  }
  seen.add(key);
}

export function currentWord(date: string): Word | undefined {
  return dailyWords[date];
}

export function wordArchive(asOf: string) {
  return Object.entries(dailyWords)
    .filter(([date]) => date <= asOf)
    .sort(([left], [right]) => right.localeCompare(left));
}
