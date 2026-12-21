const roomy = matchMedia("(min-height: 34rem) and (prefers-reduced-motion: no-preference)");

// Picks the active dish by scroll or tap
export function startMenu(show) {
  const section = document.getElementById("menu");
  const items = [...section.querySelectorAll(".dish")];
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
  function onScroll() {
    if (!section.classList.contains("pinned")) return;
    const box = section.getBoundingClientRect(), range = box.height - innerHeight;
    setActive(Math.min(items.length - 1, Math.max(0, Math.floor((-box.top / range) * items.length))));
  }
  items.forEach((el, i) => el.querySelector("button").addEventListener("click", () => {
    if (!section.classList.contains("pinned")) return setActive(i);
    const range = section.offsetHeight - innerHeight;
    scrollTo({ top: section.getBoundingClientRect().top + scrollY + ((i + 0.5) / items.length) * range, behavior: "smooth" });
  }));
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  roomy.addEventListener("change", pin);
  section.classList.add("live");
  setActive(0);
  pin();
}

