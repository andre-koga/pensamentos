import WeatherTime from '@/components/weather-time';
import { getAllContentItems } from '@/lib/content-utils';
import PoemFinder from './poem-finder';

export default function Home() {
  const poems = getAllContentItems().map(({ title, path }) => ({
    title,
    folder: path.slice(0, -1).join(' / '),
    href: '/' + path.map(encodeURIComponent).join('/'),
  }));

  return (
    <main className="mx-auto my-auto w-full max-w-xl py-6 sm:py-12">
      <h1 className="text-muted-foreground text-xs tracking-[0.22em] uppercase">
        Pensamentos · {poems.length} poems
      </h1>
      <section className="my-8 font-serif">
        <h2 className="mb-4 text-5xl italic tracking-tight sm:text-6xl">sonder<span className="text-amber-600">.</span></h2>
        <p className="text-muted-foreground max-w-lg text-xl leading-relaxed text-pretty">
          the feeling one has on realizing that every other individual one sees
          has a life as full and real as one&apos;s own, in which they are the
          central character and others, including oneself, have secondary or
          insignificant roles.
        </p>
      </section>
      <PoemFinder poems={poems} />
      <div className="mt-10 border-t pt-4 text-sm"><WeatherTime /></div>
    </main>
  );
}
