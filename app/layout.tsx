import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { cn } from '@/lib/utils';
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/app-sidebar';
import { AppBreadcrumbs } from '@/components/app-breadcrumbs';
import { Separator } from '@/components/ui/separator';
import { getContentTree, getAllContentItems } from '@/lib/content-utils';
import { poemHref } from '@/lib/poem-labels';
import { getSortPreferenceFromCookies } from '@/lib/cookie-utils';

export const metadata: Metadata = {
  title: "Pensamentos | Andre Koga",
  description: 'A MD-based poetry archive',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sortPreference = await getSortPreferenceFromCookies();
  const contentTree = getContentTree(sortPreference);
  const poems = getAllContentItems();
  const recentlyCreated = [...poems].sort((a, b) => b.created.getTime() - a.created.getTime()).slice(0, 3);
  const titles = Object.fromEntries(poems.map(poem => [poemHref(poem.path), poem.title]));

  return (
    <html
      lang="en"
      className={cn(GeistSans.className, GeistMono.className)}
      suppressHydrationWarning
    >
      <head />
      <body className="font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SidebarProvider>
            <AppSidebar
              contentTree={contentTree}
              recentlyCreated={recentlyCreated}
              titles={titles}
            />
            <SidebarInset>
              <header className="flex h-16 shrink-0 items-center gap-2 overflow-hidden border-b px-4">
                <SidebarTrigger aria-label="Browse poems" className="-ml-1 size-10 md:size-8" />
                <img src="/koga-icon.png" alt="" width={28} height={28} className="md:hidden" />
                <Separator
                  orientation="vertical"
                  className="mr-2 data-[orientation=vertical]:h-4"
                />
                <AppBreadcrumbs titles={titles} />
              </header>
              <div className="flex flex-1 flex-col gap-4 p-4 pt-8">
                {children}
              </div>
              <footer className="koga-footer">
                <a className="koga-home" href="https://andrekoga.com/" target="_blank" rel="noopener noreferrer">
                  <img src="/koga-avatar.png" alt="" width="24" height="24" />
                  Andre Koga’s homepage <span aria-hidden="true">↗</span>
                </a>
              </footer>
            </SidebarInset>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
