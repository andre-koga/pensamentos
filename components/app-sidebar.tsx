'use client';

import * as React from 'react';
import {
  ChevronRight,
  File,
  Folder,
  Shuffle,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import Image from 'next/image';
import { ContentItem, ContentTreeItem } from '@/lib/content-utils';
import { Button } from '@/components/ui/button';
import { ModeToggle } from './mode-toggle';
import { SortToggle } from './sort-toggle';
import { formatPoemLabel, poemHref } from '@/lib/poem-labels';
import { formatTimeAgo } from '@/lib/utils';

// Track current path for building URLs in nested structures
interface TreeProps {
  item: ContentTreeItem;
  basePath?: string[];
  titles: Record<string, string>;
  activePath: string;
  closeMobile: () => void;
}

interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  contentTree: ContentTreeItem[];
  recentlyCreated: ContentItem[];
  titles: Record<string, string>;
}

export function AppSidebar({
  contentTree,
  recentlyCreated,
  titles,
  ...props
}: AppSidebarProps) {
  const router = useRouter();
  const activePath = usePathname();
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);
  const [shuffling, setShuffling] = React.useState(false);
  const [shuffleError, setShuffleError] = React.useState(false);

  const handleShuffleClick = async () => {
    setShuffling(true);
    setShuffleError(false);
    try {
      const response = await fetch('/api/random-poem');
      if (!response.ok) throw new Error('Random poem unavailable');
      const { available } = await response.json() as { available: string[] };
      const choices = available.filter(path => path !== activePath);
      const next = choices[Math.floor(Math.random() * choices.length)];
      if (!next) throw new Error('No other poems available');
      closeMobile();
      router.push(next);
    } catch {
      setShuffleError(true);
    } finally {
      setShuffling(false);
    }
  };

  return (
    <Sidebar {...props}>
      <SidebarHeader className="pr-14 md:pr-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/" onNavigate={closeMobile}>
                <div className="flex aspect-square size-8 items-center justify-center overflow-hidden rounded-lg">
                  <Image
                    src="/logo.png"
                    alt="The Thought Compiler"
                    width={32}
                    height={32}
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Pensamentos</span>
                  <span className="truncate text-xs opacity-70">
                    by Andre H. Koga
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="py-0.5">
          <SidebarGroupContent>
            <div className="flex flex-wrap items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                onClick={handleShuffleClick}
                disabled={shuffling}
                className="min-h-11 cursor-pointer px-2 md:min-h-9"
              >
                <Shuffle aria-hidden="true" />
                {shuffling ? 'Opening…' : 'Random Poem'}
              </Button>
              <SortToggle />
              <ModeToggle />
            </div>
            {shuffleError && <p role="status" className="text-muted-foreground px-2 text-xs">Couldn’t open a poem. Try again.</p>}
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup className="pt-0">
          <SidebarGroupLabel>Recently Created</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {recentlyCreated.map((item) => (
                <SidebarMenuItem key={poemHref(item.path)}>
                  <SidebarMenuButton asChild className="min-h-11" isActive={activePath === poemHref(item.path)}>
                    <Link href={poemHref(item.path)} onNavigate={closeMobile}>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate">
                          {item.title}
                        </span>
                        <span className="truncate text-xs opacity-60">
                          {formatTimeAgo(item.created)}
                        </span>
                      </div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>All Poems</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {contentTree.map((item) => (
                <Tree key={typeof item === 'string' ? item : item[0]} item={item} titles={titles} activePath={activePath} closeMobile={closeMobile} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

function Tree({ item, basePath = [], titles, activePath, closeMobile }: TreeProps) {
  if (typeof item === 'string') {
    const href = poemHref([...basePath, item]);
    return (
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={activePath === href} className="min-h-11 md:min-h-8">
          <Link href={href} onNavigate={closeMobile} aria-current={activePath === href ? 'page' : undefined}>
            <File aria-hidden="true" />
            <span className="truncate">{titles[href] ?? formatPoemLabel(item)}</span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  const [name, ...items] = item;
  const currentPath = [...basePath, name];
  const inCurrentCollection = activePath.startsWith(poemHref(currentPath) + '/');
  return (
    <SidebarMenuItem>
      <Collapsible key={String(inCurrentCollection)} defaultOpen={inCurrentCollection} className="group/collapsible [&[data-state=open]>button>svg:first-child]:rotate-90">
        <CollapsibleTrigger asChild>
          <SidebarMenuButton className="min-h-11 md:min-h-8">
            <ChevronRight className="transition-transform" aria-hidden="true" />
            <Folder aria-hidden="true" />
            <span className="truncate">{formatPoemLabel(name)}</span>
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="mr-0 pr-0">
            {items.map(child => (
              <Tree key={typeof child === 'string' ? child : child[0]} item={child} basePath={currentPath} titles={titles} activePath={activePath} closeMobile={closeMobile} />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Collapsible>
    </SidebarMenuItem>
  );
}
