const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Wide screens step through the dishes as the page scrolls. Phones get a row to swipe.
const roomy = matchMedia("(min-width: 52.01rem) and (min-height: 34.01rem) and (prefers-reduced-motion: no-preference)");
const swipe = matchMedia("(max-width: 52rem), (max-height: 34rem)");

// Picks the active dish by scroll or tap
export function startMenu(show) {
  const section = document.getElementById("menu");
  const items = [...section.querySelectorAll(".dish")];
  const list = section.querySelector("ul");
  let active = -1;
  const pin = () => { section.classList.toggle("pinned", roomy.matches); onScroll(); };

  function setActive(i) {
    if (i === active) return;
    active = i;
    section.dataset.dish = i;
    items.forEach((el, n) => {
      el.classList.toggle("active", n === i);
      el.querySelector("button").setAttribute("aria-expanded", n === i);
    });
    show?.(i);
  }
  function onSwipe() {
    if (!swipe.matches) return;
    const range = list.scrollWidth - list.clientWidth;
    if (range > 0) setActive(Math.round((list.scrollLeft / range) * (items.length - 1)));
  }
  function onScroll() {
    if (!section.classList.contains("pinned")) return;
    const box = section.getBoundingClientRect(), range = box.height - innerHeight;
    setActive(Math.min(items.length - 1, Math.max(0, Math.floor((-box.top / range) * items.length))));
  }
  items.forEach((el, i) => el.querySelector("button").addEventListener("click", () => {
    if (swipe.matches) {
      const range = list.scrollWidth - list.clientWidth;
      return list.scrollTo({ left: (i / (items.length - 1)) * range, behavior: reduced.matches ? "auto" : "smooth" });
    }
    if (!section.classList.contains("pinned")) return setActive(i);
    const range = section.offsetHeight - innerHeight;
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + ((i + 0.5) / items.length) * range, behavior: "smooth" });
  }));
  addEventListener("scroll", onScroll, { passive: true });
  list.addEventListener("scroll", onSwipe, { passive: true });
  addEventListener("resize", () => { onScroll(); onSwipe(); });
  roomy.addEventListener("change", pin);
  section.classList.add("live");
  setActive(0);
  pin();
}

