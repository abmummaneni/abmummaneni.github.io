

[abmummaneni.github.io](https://abmummaneni.github.io/) is a my personal website. It's a static Astro site with Markdown content, KaTeX maths and interactive MDX figures.

## Local development

Use Node.js 24 (see `.nvmrc`) and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the URL printed by Astro. Changes appear as you save.

## Editing

| Change                                                         | File                                             |
| -------------------------------------------------------------- | ------------------------------------------------ |
| Name, bio, contact details, optional Substack URL and metadata | `src/content/bio.md`                             |
| Project order, repository, image and description               | `src/content/projects/*.md`                      |
| Writing                                                        | `src/content/writing/*.md` or `*.mdx`            |
| CV and project images                                          | `public/Abhi-Mummaneni.pdf` and `public/images/` |
| Shared navigation and metadata                                 | `src/layouts/Layout.astro`                       |
| Page structure and reusable UI                                 | `src/pages/` and `src/components/`               |
| Styles and browser behaviour                                   | `src/styles/site.css` and `src/scripts/`         |
| Collection schemas, sorting and menu limits                    | `src/content.config.ts` and `src/lib/content.ts` |

Copy an existing project to add another. Lower `order` values appear first in the gallery. An optional `date` moves recent work to the top of the Projects menu. Both menus show up to three entries.

### Writing

Create a file such as `src/content/writing/another-post.md` for `/writing/another-post/`.

```markdown
---
title: Another post
date: 2026-12-15
description: A short summary.
draft: true
---

Inline maths uses $x^2$. Display maths goes between double dollar signs.

$$
\int_0^1 x^2\,dx = \frac{1}{3}
$$
```

Remove `draft: true` to publish. Dates determine order. Drafts are excluded from the build but are still public if committed to GitHub. Keep private notes and personal data out of the repository.

For interactive figures, use MDX and follow `hello-world.mdx`. Only add trusted MDX because it can run code. Setting `substack` in the bio adds subscription links. Posts and emails stay separate.

## Checks and deployment

```sh
npm run format
npm run check
npm run preview
```

The check verifies formatting, runs Astro diagnostics, builds `dist/` and tests the output. After a build, `npm run offline` optionally creates a standalone copy in `preview/index.html`.

[GitHub Actions](https://github.com/abmummaneni/abmummaneni.github.io/actions/workflows/pages.yml) checks pull requests. Each push to `main` builds the site and deploys the checked `dist/` artifact to GitHub Pages. To redeploy manually, run the **GitHub Pages** workflow on `main`. Keep the Pages source set to **GitHub Actions**.

Commit the lockfile with dependency changes. Run `npm audit` and review the KaTeX and css-what overrides when upgrading.
