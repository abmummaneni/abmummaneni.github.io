import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { parseHTML } from "linkedom";
import { runInNewContext } from "node:vm";

const text = (path) => readFileSync("dist/" + path, "utf8");
const page = (path) => parseHTML(text(path)).document;
const home = page("index.html");
const postLinks = Array.from(page("writing/index.html").querySelectorAll(".writing-list li a"));
const posts = postLinks.map((link) => page(link.href.slice(1) + "index.html"));
const demo = posts.find((post) => post.querySelector(".circle-demo"));
test("All routes have metadata, singular headings and local destinations", () => {
  for (const path of readdirSync("dist", { recursive: true }).filter((p) => p.endsWith(".html"))) {
    const doc = page(path);
    assert(doc.title);
    const brand = doc.querySelector("header.top .brand");
    assert.equal(brand.href, "/");
    assert(brand.querySelector(".role").textContent.trim());
    assert(doc.querySelector("meta[name=description]").content);
    assert.equal(doc.querySelectorAll("h1").length, 1);
    assert.equal(doc.querySelectorAll("main").length, 1);
    for (const el of doc.querySelectorAll("[href],[src]")) {
      const url = el.getAttribute("href") || el.getAttribute("src");
      if (url.startsWith("https://") || url.startsWith("mailto:")) continue;
      const [route, id] = url.split("#");
      const target = route ? route.slice(1) + (route.endsWith("/") ? "index.html" : "") : path;
      assert(existsSync("dist/" + target), path + " → " + url);
      if (id) assert(page(target).getElementById(id), url);
    }
    assert(!doc.querySelector(".katex-error"));
  }
});
test("Published pages have canonical URLs and the 404 is excluded from indexing", () => {
  for (const route of ["/", "/writing/", ...postLinks.map((link) => link.href)]) {
    const doc = page(route.slice(1) + "index.html");
    const canonical = new URL(route, "https://abmummaneni.github.io").href;
    assert.equal(doc.querySelector('link[rel="canonical"]').href, canonical);
    assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical);
  }
  assert.equal(page("404.html").querySelector('meta[name="robots"]').content, "noindex");
});

test("Homepage links and assets", () => {
  assert.equal(home.querySelector("h1").textContent.trim(), home.title);
  const identity = home.querySelector(".identity");
  const info = identity.querySelector(".location");
  assert.deepEqual(
    [...info.querySelectorAll("svg")].map((icon) => icon.getAttribute("data-icon")),
    ["bi:geo-alt", "bi:bank"],
  );
  const row = identity.querySelector(".social-links");
  assert.equal(info.nextElementSibling, row);
  const links = [...row.querySelectorAll("a")];
  assert.deepEqual(
    links.map((a) => new URL(a.href).hostname.replace(/^www\./, "")),
    ["x.com", "github.com", "linkedin.com"],
  );
  assert.equal(links[1].href, home.querySelector('nav > a[href^="https://github.com/"]').href);
  const line = home.querySelector(".bio p.email-line");
  assert(line);
  const envelope = line.querySelector('.email-label a[href^="mailto:"]');
  assert(envelope);
  for (const link of [...links, envelope]) {
    assert(link.querySelector('svg[aria-hidden="true"]'));
    assert(link.getAttribute("aria-label")?.trim());
    assert.equal(link.textContent.trim(), "");
  }
  assert.equal(line.querySelector(".email-label").textContent.trim(), ":");
  const address = envelope.href.slice("mailto:".length);
  assert.match(address, /^[^@\s]+@[^@\s]+$/);
  assert.equal(
    line.querySelector(".email").textContent.trim(),
    address.replaceAll(".", " [dot] ").replace("@", " [at] "),
  );
  assert.equal(line.querySelectorAll("a").length, 1);
  assert(!existsSync("dist/about/index.html"));
  const cards = home.querySelectorAll(".project");
  assert(cards.length > 0);
  for (const card of cards) {
    assert.match(card.querySelector(".project-link").href, /^https:\/\/github\.com\/[^/]+\/[^/]+/);
    assert(card.querySelector("h3").textContent.trim());
    assert(card.querySelector("img").alt);
    assert(card.querySelector("p").textContent.trim());
  }
  assert.deepEqual(
    readFileSync("dist/Abhi-Mummaneni.pdf"),
    readFileSync("public/Abhi-Mummaneni.pdf"),
  );
  const styles = [...home.querySelectorAll('link[rel="stylesheet"]')];
  assert(styles.some((link) => text(link.href.slice(1)).includes("JetBrainsMono.woff2")));
  for (const file of (existsSync("dist/_astro") ? readdirSync("dist/_astro") : []).filter((p) =>
    p.endsWith(".css"),
  )) {
    for (const [, url] of text("_astro/" + file).matchAll(/url\((\/[^)]+)\)/g))
      assert(existsSync("dist" + url), url);
  }
});
test("Writing lists published posts newest first and renders accessible maths", () => {
  const dates = posts.map((post) =>
    Date.parse(post.querySelector(".opening time").getAttribute("datetime")),
  );
  assert.deepEqual(
    dates,
    [...dates].sort((a, b) => b - a),
  );
  for (const [i, post] of posts.entries()) {
    assert.equal(post.querySelector("h1").textContent, postLinks[i].textContent.trim());
    for (const formula of post.querySelectorAll(".katex")) {
      assert(formula.querySelector("math annotation").textContent.trim());
      assert(formula.querySelector(".katex-html"));
    }
  }
});
test("The diagram follows all four quadrants, playback, and reset", { skip: !demo }, () => {
  const doc = demo;
  assert(doc.querySelector(".circle-demo svg[role=img]"));
  assert(doc.querySelector(".circle-demo .controls").hidden);
  const slider = doc.querySelector(".circle-demo input");
  for (const input of doc.querySelectorAll(".circle-demo input")) input.defaultValue = input.value;
  let frame = null;
  const context = {
    document: doc,
    window: doc.defaultView,
    requestAnimationFrame: (f) => {
      frame = f;
      return 1;
    },
    cancelAnimationFrame: () => {
      frame = null;
    },
  };
  runInNewContext(readFileSync("src/scripts/unit-circle.js", "utf8"), context);
  assert.equal(frame, null);
  const point = doc.querySelector("[data-point]");
  for (const [angle, x, y] of [
    [0, 100, 0],
    [90, 0, -100],
    [180, -100, 0],
    [270, 0, 100],
    [360, 100, 0],
  ]) {
    slider.value = String(angle);
    slider.dispatchEvent(new doc.defaultView.Event("input"));
    assert(Math.abs(+point.getAttribute("cx") - x) < 1e-6);
    assert(Math.abs(+point.getAttribute("cy") - y) < 1e-6);
  }
  const toggle = doc.querySelector("[data-play]");
  toggle.click();
  frame(0);
  frame(1000);
  assert.equal(slider.value, "30");
  toggle.click();
  assert.equal(frame, null);
  doc.querySelector("[data-reset]").click();
  assert.equal(slider.value, "60");
});

test("Navigation links up to three recent entries and the full lists on each page", () => {
  const latest = postLinks.slice(0, 3).map((link) => link.href);
  const landing = [...home.querySelectorAll("#writing li a")].map((a) => a.href);
  assert.deepEqual(landing, latest);
  for (const doc of [home, page("writing/index.html"), ...posts]) {
    const [projects, writing] = doc.querySelectorAll("nav details");
    assert.equal(projects.querySelector("summary").textContent.trim(), "Projects");
    assert.equal(writing.querySelector("summary").textContent.trim(), "Writing");
    assert.equal(projects.querySelector(".menu-all").href, "/#projects");
    assert.equal(writing.querySelector(".menu-all").href, "/writing/");
    const links = (menu) =>
      Array.from(menu.querySelectorAll("a:not(.menu-all)"), (link) => link.href);
    assert.deepEqual(links(writing), latest);
    const repos = [...home.querySelectorAll(".project-link")].map((a) => a.href);
    assert.equal(links(projects).length, Math.min(3, repos.length));
    assert(links(projects).every((url) => repos.includes(url)));
  }
});
