# ![Pensamentos](.github/pensamentos.png)

# Pensamentos - My Newest Blog

Welcome to **Pensamentos**, my newest blog where I share my thoughts, ideas, and experiences.

## About

Pensamentos (Portuguese for "thoughts") is my personal blog where I write about various topics that interest me. It's designed to be fast, accessible, and easy to read.

## Getting Started

To run this blog locally:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the blog.

## Publish or remove a poem

Open [`content/` on GitHub](https://github.com/andre-koga/pensamentos/tree/main/content)
and choose a folder. To publish a new poem, use **Add file → Create new file**.
Give it a name such as `my-poem.mdx`. To start a new folder, enter
`folder-name/my-poem.mdx` as the filename from `content/`. Use a folder slug
distinct from any poem slug at the same level.

```mdx
---
title: "My poem"
created: '2026-12-17'
---

# My poem

First line.  
Second line.

A new stanza.
```

End each line with two spaces where you want a line break inside a stanza.
The path sets the public URL. For example, `content/obsidian/my-poem.mdx`
becomes `/obsidian/my-poem`.

To remove a poem from the site, open its `.mdx` file and choose **Delete file**
from the file menu. Keep a copy somewhere private if you want to retain it.
GitHub keeps previous versions in the public repository history.

A commit to `main` publishes the changes after Vercel finishes deploying.
You can also open a pull request and merge it when ready.

## Add a folder cover and description

1. Upload a cover image to `public/covers/`, for example
   `public/covers/recollections.jpg`. Use letters, numbers, hyphens or
   underscores in filenames. JPG, PNG, WebP, AVIF and GIF are supported.
2. Create `_folder.json` alongside the poems in that folder, for example
   `content/recollections/_folder.json`:

   ```json
   {
     "description": "Poems about the things we remember.",
     "cover": "/covers/recollections.jpg",
     "coverAlt": "Light falling across an empty room"
   }
   ```

The folder name in the sidebar opens its collection page. The arrow expands
its poems inline. All three metadata fields are optional. The cover also
provides the colors behind the poems. Poems in a nested folder use the
closest ancestor's cover when their own folder has none.
