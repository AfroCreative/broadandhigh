import "./styles.css";
import { startTheme } from "./theme.js";
import { startHours } from "./hours.js";
import { startMenu } from "./menu-scroll.js";

startTheme();

function hasWebGL() {
  try { return Boolean(document.createElement("canvas").getContext("webgl2")); } catch { return false; }
}

let truck, food;
if (hasWebGL()) {
  try {
    const { startTruck } = await import("./truck.js");
    truck = startTruck();
    document.documentElement.classList.add("gl");
    const { startFood } = await import("./food-stage.js");
    food = startFood();
  } catch (error) {
    console.error("3D scenes unavailable, showing the flat version", error);
  }
}
if (food) startMenu(food);
startHours((open) => truck?.setOpen(open));
