import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import icon from "astro-icon";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

export default defineConfig({
  integrations: [mdx(), icon({ iconDir: "public/icons" })],
  site: "https://abmummaneni.github.io",
  trailingSlash: "always",
  build: { inlineStylesheets: "never" },
  markdown: {
    processor: unified({
      smartypants: false,
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { trust: false, strict: "error" }]],
    }),
  },
});
