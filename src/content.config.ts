import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const text = z.string().trim().min(1);
const github = z.url({ protocol: /^https$/, hostname: /^github\.com$/ });

const profile = defineCollection({
  loader: glob({ pattern: "bio.md", base: "./src/content" }),
  schema: z.object({
    firstName: text,
    lastName: text,
    location: text,
    role: text,
    affiliation: text,
    xProfile: z.url({ protocol: /^https$/, hostname: /^x\.com$/ }),
    linkedin: z.url({ protocol: /^https$/, hostname: /^(www\.)?linkedin\.com$/ }),
    email: text,
    github,
    substack: z.url({ protocol: /^https$/ }).optional(),
    description: text,
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: text,
    image: z.string().regex(/^\/images\/[\w.-]+\.(svg|png|webp|jpe?g)$/i),
    alt: text,
    github,
    order: z.number().int(),
    date: z.coerce.date().optional(),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./src/content/writing" }),
  schema: z.object({
    title: text,
    date: z.coerce.date(),
    description: text,
    draft: z.boolean().default(false),
  }),
});

export const collections = { profile, projects, posts };
