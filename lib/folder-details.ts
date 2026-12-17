import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentTreeItem } from '@/lib/content-utils';

export function findFolder(tree: ContentTreeItem[], path: string[]) {
  if (!path.length) return undefined;

  let children = tree;
  for (const segment of path) {
    const folder = children.find(item => typeof item !== 'string' && item[0] === segment);
    if (!folder || typeof folder === 'string') return undefined;
    const [, ...entries] = folder;
    children = entries;
  }
  return children;
}

export function getFolderDetails(path: string[]) {
  const filename = join(process.cwd(), 'content', ...path, '_folder.json');

  try {
    const data = JSON.parse(readFileSync(filename, 'utf8'));
    return {
      description: typeof data?.description === 'string' ? data.description.trim() : '',
      cover: typeof data?.cover === 'string' &&
        /^\/covers\/(?:[\w-]+\/)*[\w-]+\.(?:avif|gif|jpe?g|png|webp)$/i.test(data.cover)
        ? data.cover
        : undefined,
      coverAlt: typeof data?.coverAlt === 'string' ? data.coverAlt.trim() : '',
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.error('Error reading folder details:', filename, error);
    }
    return undefined;
  }
}

export function getPoemCover(path: string[]) {
  for (let length = path.length - 1; length > 0; length--) {
    const cover = getFolderDetails(path.slice(0, length))?.cover;
    if (cover) return cover;
  }
}
