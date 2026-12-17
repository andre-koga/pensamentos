'use client';

import Link from 'next/link';
import { Fragment } from 'react';
import { usePathname } from 'next/navigation';
import { formatPoemLabel, poemHref } from '@/lib/poem-labels';
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList,
  BreadcrumbPage, BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function AppBreadcrumbs({ titles }: { titles: Record<string, string> }) {
  const pathname = usePathname();
  const segments = pathname.split('/').filter(Boolean).map(segment => {
    try { return decodeURIComponent(segment); } catch { return segment; }
  });
  const title = pathname === '/words' ? 'Word archive' : titles[poemHref(segments)] ?? formatPoemLabel(segments.at(-1) ?? '');

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem>
          {segments.length ? <BreadcrumbLink asChild><Link href="/">Home</Link></BreadcrumbLink> : <BreadcrumbPage>Home</BreadcrumbPage>}
        </BreadcrumbItem>
        {segments.slice(0, -1).map((folder, index) => (
          <Fragment key={index}>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem className="hidden whitespace-nowrap md:inline-flex">
              <BreadcrumbLink asChild>
                <Link href={poemHref(segments.slice(0, index + 1))}>{formatPoemLabel(folder)}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </Fragment>
        ))}
        {segments.length > 0 && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0"><BreadcrumbPage className="truncate">{title}</BreadcrumbPage></BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
