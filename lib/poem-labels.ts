const collectionNames: Record<string, string> = {
  'cronicas-perdidas': 'Crônicas Perdidas',
};

export function formatPoemLabel(slug: string) {
  return collectionNames[slug] ?? slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toLocaleUpperCase() + word.slice(1))
    .join(' ');
}

export function poemTitle(title: unknown, slug: string) {
  return typeof title === 'string' && title.trim() && title.trim() !== slug
    ? title.trim()
    : formatPoemLabel(slug);
}

export function poemHref(path: string[]) {
  return '/' + path.map(encodeURIComponent).join('/');
}
