import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, File, Folder } from 'lucide-react';
import { flattenContentTree, getContentTree } from '@/lib/content-utils';
import { getSortPreferenceFromCookies } from '@/lib/cookie-utils';
import type { ContentTreeItem } from '@/lib/content-utils';
import { findFolder, getFolderDetails, getPoemCover } from '@/lib/folder-details';
import { formatPoemLabel, poemHref, poemTitle } from '@/lib/poem-labels';
import { notFound } from 'next/navigation';
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';
import matter from 'gray-matter';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';

interface PoemPageProps {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

interface ContentFile {
  path: string[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  frontmatter: any;
  content: string;
  filePath: string;
  created: Date;
  modified: Date;
}

// Function to recursively scan content directory and build URL mappings
function getAllContent(): ContentFile[] {
  const contentDir = join(process.cwd(), 'content');
  const files: ContentFile[] = [];

  function scanDirectory(dir: string, relativePath: string[] = []) {
    try {
      const items = readdirSync(dir);

      for (const item of items) {
        const fullPath = join(dir, item);
        const stat = statSync(fullPath);

        if (stat.isDirectory()) {
          // Recursively scan subdirectories
          scanDirectory(fullPath, [...relativePath, item]);
        } else if (item.endsWith('.mdx')) {
          try {
            const fileContent = readFileSync(fullPath, 'utf8');
            const { data, content } = matter(fileContent);

            // Create URL path from file structure
            const fileName = item.replace('.mdx', '');
            const urlPath = [...relativePath, fileName];

            // Get file system dates
            const stats = statSync(fullPath);
            const created = data.created
              ? new Date(data.created)
              : stats.birthtime;
            const modified = data.modified
              ? new Date(data.modified)
              : stats.mtime;

            files.push({
              path: urlPath,
              frontmatter: { ...data, created, modified },
              content,
              filePath: fullPath,
              created,
              modified,
            });
          } catch (error) {
            console.error('Error parsing file:', fullPath, error);
          }
        }
      }
    } catch (error) {
      console.error('Error reading directory:', dir, error);
    }
  }

  scanDirectory(contentDir);
  return files;
}

// Function to get content by URL path
function getContentByPath(slugPath: string[]): ContentFile | undefined {
  const allContent = getAllContent();
  return allContent.find((content) => {
    return (
      content.path.length === slugPath.length &&
      content.path.every((segment, index) => segment === slugPath[index])
    );
  });
}

// Format date in "Jan 15, 2024" format, forcing UTC to avoid timezone shifts for date-only strings
function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export async function generateStaticParams() {
  const allContent = getAllContent();
  return allContent.map((content) => ({
    slug: content.path,
  }));
}

export async function generateMetadata({ params }: PoemPageProps) {
  const { slug } = await params;
  const content = getContentByPath(slug);

  if (!content) {
    if (findFolder(getContentTree(), slug)) {
      const title = formatPoemLabel(slug.at(-1) ?? '');
      return {
        title: `${title} | Pensamentos`,
        description: getFolderDetails(slug)?.description || `Poems in ${title}`,
      };
    }

    return {
      title: 'Poem Not Found',
      description: 'The requested poem could not be found.',
    };
  }

  const { frontmatter } = content;
  const title = poemTitle(frontmatter.title, slug.at(-1) ?? '');

  return {
    title: `${title} | Pensamentos`,
    description: frontmatter.description || `A poem titled "${title}"`,
    openGraph: {
      title,
      description: frontmatter.description || `A poem titled "${title}"`,
      type: 'article',
      publishedTime: content.created.toISOString(),
      modifiedTime: content.modified.toISOString(),
    },
  };
}

export default async function PoemPage({ params }: PoemPageProps) {
  const { slug } = await params;
  const allPoems = getAllContent();
  const byHref = new Map(allPoems.map(poem => [poemHref(poem.path), poem]));
  const href = poemHref(slug);
  const content = byHref.get(href);
  const tree = getContentTree(await getSortPreferenceFromCookies());

  if (!content) {
    const folder = findFolder(tree, slug);
    if (!folder) notFound();
    return <FolderPage path={slug} items={folder} poems={byHref} />;
  }

  const cover = getPoemCover(content.path);
  const ordered = flattenContentTree(tree)
    .map(poemHref)
    .filter(path => byHref.has(path));
  const position = ordered.indexOf(href);
  const previous = position > 0 ? byHref.get(ordered[position - 1]) : undefined;
  const next = position >= 0 ? byHref.get(ordered[position + 1]) : undefined;

  return (
    <main className={cover ? 'relative isolate -mx-4 -mt-8 px-4 pt-8' : undefined}>
      {cover && (
        <div aria-hidden="true" className="poem-cover">
          <Image src={cover} alt="" fill sizes="320px" className="object-cover" />
        </div>
      )}
      <div className="mx-auto mb-14 w-full min-w-0 max-w-[55ch]">
        <PoemNavigation previous={previous} next={next} compact />
        <article className="prose prose-neutral dark:prose-invert mt-6 max-w-none wrap-break-word">
          <p className="text-muted-foreground text-sm">{formatDate(content.created)}</p>
          <MDXRemote
            source={content.content}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          />
        </article>
        <PoemNavigation previous={previous} next={next} />
      </div>
    </main>
  );
}

function FolderPage({ path, items, poems }: {
  path: string[];
  items: ContentTreeItem[];
  poems: Map<string, ContentFile>;
}) {
  const title = formatPoemLabel(path.at(-1) ?? '');
  const details = getFolderDetails(path);

  return (
    <main className="mx-auto mb-14 w-full max-w-2xl">
      <header className="mb-8">
        {details?.cover && (
          <div className="relative mb-6 aspect-[2/1] overflow-hidden rounded-xl">
            <Image
              src={details.cover}
              alt={details.coverAlt}
              fill
              sizes="(max-width: 767px) 100vw, 672px"
              className="object-cover"
            />
          </div>
        )}
        <h1 className="font-serif text-4xl leading-tight sm:text-5xl">{title}</h1>
        {details?.description && (
          <p className="mt-3 max-w-prose text-lg leading-relaxed text-foreground/80">
            {details.description}
          </p>
        )}
      </header>
      <ul className="divide-y border-y">
        {items.map(item => {
          const isPoem = typeof item === 'string';
          const name = isPoem ? item : item[0];
          const href = poemHref([...path, name]);
          const Icon = isPoem ? File : Folder;
          const label = isPoem ? poemTitle(poems.get(href)?.frontmatter.title, name) : formatPoemLabel(name);
          return (
            <li key={href}>
              <Link href={href} className="hover:bg-muted/40 focus-visible:ring-ring flex min-h-12 items-center gap-3 px-3 py-2 text-lg focus-visible:ring-2 focus-visible:ring-inset">
                <Icon aria-hidden="true" size={16} className="shrink-0" />
                <span className="font-serif wrap-break-word">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function PoemNavigation({ previous, next, compact = false }: {
  previous?: ContentFile;
  next?: ContentFile;
  compact?: boolean;
}) {
  if (!previous && !next) return null;

  return (
    <nav aria-label={compact ? 'Quick poem navigation' : 'Continue reading'}
      className={compact ? 'grid grid-cols-2 gap-2 border-b pb-2' : 'mt-10 grid grid-cols-2 gap-2 border-t pt-5'}>
      {([['Previous', previous, ArrowLeft], ['Next', next, ArrowRight]] as const).map(([label, poem, Icon]) => {
        if (!poem) return <div key={label} />;
        const title = poemTitle(poem.frontmatter.title, poem.path.at(-1) ?? '');
        return (
          <Link
            key={label}
            href={poemHref(poem.path)}
            rel={label === 'Previous' ? 'prev' : 'next'}
            aria-label={`${label} poem: ${title}`}
            className={`hover:bg-muted focus-visible:ring-ring flex min-h-11 min-w-0 items-start gap-2 rounded-lg px-2 py-2 focus-visible:ring-2 focus-visible:outline-none ${label === 'Next' ? 'flex-row-reverse text-right' : ''} ${compact ? '' : 'border sm:px-3'}`}
          >
            <Icon size={15} className="mt-1 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="text-muted-foreground block text-sm">{label}</span>
              {!compact && <span className="block font-serif leading-snug wrap-break-word">{title}</span>}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
