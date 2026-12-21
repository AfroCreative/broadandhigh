import "./styles.css";
import { startTheme } from "./theme.js";
import { startHours } from "./hours.js";
import { startCatering } from "./catering.js";
import { startSteam } from "./steam.js";

startTheme();
startHours();
startCatering();
startSteam();

// Menu lines and catering pictures appear once, as they come into view
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    seen.unobserve(e.target);
  }), { threshold: 0.15 });
  document.querySelectorAll(".menu ul, .trays").forEach((el) => {
    el.classList.add("waiting");
    seen.observe(el);
  });
}
