// Native <details> handles Enter and Space even when scripts are disabled.
const menus = document.querySelectorAll(".nav-menu");

function dismiss(event) {
  const clickedLink = event.type === "click" && event.target.closest("a");
  for (const menu of menus) {
    if (!menu.contains(event.target) || clickedLink) menu.open = false;
  }
}

document.addEventListener("click", dismiss);
document.addEventListener("focusin", dismiss);
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const open = document.querySelector(".nav-menu[open]");
  if (open) {
    open.open = false;
    open.querySelector("summary").focus();
  }
});
window.addEventListener("pageshow", () => {
  for (const menu of menus) menu.open = false;
});
