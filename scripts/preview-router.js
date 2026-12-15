// Only the local preview uses hash navigation. The published site uses real URLs.
const pdfURL = URL.createObjectURL(new Blob([pdfBytes], { type: "application/pdf" }));
document.querySelectorAll('a[href="#cv"]').forEach((link) => (link.href = pdfURL));
const pages = [...document.querySelectorAll("[data-route]")];
function navigate() {
  const key = location.hash.slice(1);
  if (key === "main") {
    document.querySelector("main").focus();
    return;
  }
  const current = pages.find((page) => page.dataset.route === key) || pages[0];
  for (const page of pages) page.hidden = page !== current;
  document.title = current.dataset.title;
  const section = ["writing", "projects"].includes(key) ? document.getElementById(key) : null;
  if (section) {
    section.focus();
    section.scrollIntoView();
    return;
  }
  window.scrollTo(0, 0);
  if (key) {
    const title = current.querySelector("h1");
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
}
window.addEventListener("hashchange", navigate);
navigate();
