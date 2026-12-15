// Build a portable preview from exactly the routes that Astro published.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { parseHTML } from "linkedom";

const file = (path) => readFileSync("dist" + path);
const text = (path) => file(path).toString("utf8");
const data = (path, type) => "data:" + type + ";base64," + file(path).toString("base64");
const readPage = (route) => parseHTML(text(route + "index.html")).document;
const doc = readPage("/");
const main = doc.querySelector("main");
const routes = [
  "/",
  ...readdirSync("dist", { recursive: true })
    .filter((f) => f.endsWith("/index.html"))
    .map((f) => "/" + f.slice(0, -10)),
];
const styles = new Set(),
  scripts = new Set();
main.replaceChildren();

for (const route of routes) {
  const page = readPage(route);
  const section = doc.createElement("div");
  section.dataset.route = route;
  section.dataset.title = page.title;
  section.hidden = route !== "/";
  for (const el of page.querySelectorAll("link[rel=stylesheet]"))
    styles.add(el.getAttribute("href"));
  for (const el of page.querySelectorAll("script[type=module]")) {
    scripts.add(el.hasAttribute("src") ? text(el.getAttribute("src")) : el.textContent);
    el.remove();
  }
  section.innerHTML = page.querySelector("main").innerHTML;
  main.append(section);
}
for (const el of doc.querySelectorAll(
  "link[rel=stylesheet], link[rel=preload], script[type=module]",
))
  el.remove();
doc.querySelector("link[rel=icon]").href = data("/images/mark.svg", "image/svg+xml");
for (const path of styles) {
  // Keep one modern format per font instead of three copies of the same font.
  const css = text(path)
    .replace(/,url\([^)]+\.(?:woff|ttf)\)format\([^)]+\)/g, "")
    .replace(
      /url\(["']?(\/[^"')]+\.woff2)["']?\)/g,
      (_, src) => 'url("' + data(src, "font/woff2") + '")',
    );
  const style = doc.createElement("style");
  style.textContent = css;
  doc.head.append(style);
}
for (const img of doc.querySelectorAll('img[src^="/"]')) {
  const path = img.getAttribute("src");
  const types = {
    svg: "image/svg+xml",
    png: "image/png",
    webp: "image/webp",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
  };
  const type = types[path.split(".").at(-1).toLowerCase()];
  if (!type) throw new Error("Unsupported preview image: " + path);
  img.src = data(path, type);
}
for (const a of doc.querySelectorAll('a[href^="/"]')) {
  const href = a.getAttribute("href");
  if (href.endsWith(".pdf")) {
    a.href = "#cv";
    continue;
  }
  a.href = href.startsWith("/#") ? href.slice(1) : "#" + href;
}
const licenses = ["/fonts/OFL.txt", "/fonts/KaTeX-LICENSE.txt", "/icons/Bootstrap-LICENSE.txt"]
  .map(text)
  .join("\n");
doc.body.append(doc.createComment(licenses.replaceAll("--", "- -")));
const script = doc.createElement("script");
script.textContent = [
  'const pdfBytes=Uint8Array.from(atob("' +
    file("/Abhi-Mummaneni.pdf").toString("base64") +
    '"),ch=>ch.charCodeAt(0));',
  readFileSync("scripts/preview-router.js", "utf8"),
].join("\n");
doc.body.append(script);
for (const code of scripts) {
  const module = doc.createElement("script");
  module.type = "module";
  module.textContent = code;
  doc.body.append(module);
}
mkdirSync("preview", { recursive: true });
writeFileSync("preview/index.html", doc.toString());
