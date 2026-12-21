// The first theme is set by the inline script in index.html, before the page paints.
const root = document.documentElement;
const button = document.getElementById("theme");
const system = matchMedia("(prefers-color-scheme: dark)");
const saved = () => { try { return localStorage.getItem("theme"); } catch { return null; } };

function apply(theme) {
  root.dataset.theme = theme;
  button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#17143a" : "#006a43";
  dispatchEvent(new Event("themechange"));
}

export function startTheme() {
  apply(root.dataset.theme);
  button.addEventListener("click", () => {
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", theme); } catch {}
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply(theme);
    const b = button.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => apply(theme)).ready.then(() =>
      root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  });
  system.addEventListener("change", (e) => saved() || apply(e.matches ? "dark" : "light"));
}
