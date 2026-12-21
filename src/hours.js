// Opening hours in Columbus time, as minutes after midnight. Index 0 is Sunday.
// If these change, also update the table (text and --from/--to) and the JSON-LD block in index.html.
const HOURS = [null, [540, 1020], [600, 900], [600, 900], [600, 900], [600, 900], null];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function columbusNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23",
    }).formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  return { day: DAYS.indexOf(parts.weekday), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

const clock = (m) => `${m / 60 > 12 ? m / 60 - 12 : m / 60} ${m < 720 ? "am" : "pm"}`;

let wasOpen;
function update(onOpenChange) {
  const { day, minutes } = columbusNow();
  const today = HOURS[day];
  const open = Boolean(today && minutes >= today[0] && minutes < today[1]);

  let text;
  if (open) {
    text = `Open now until ${clock(today[1])}`;
  } else if (today && minutes < today[0]) {
    text = `Opens today at ${clock(today[0])}`;
  } else {
    let ahead = 1;
    while (!HOURS[(day + ahead) % 7]) ahead++;
    const next = (day + ahead) % 7;
    text = `Closed now. Opens ${ahead === 1 ? "tomorrow" : DAYS[next]} at ${clock(HOURS[next][0])}`;
  }

  const status = document.getElementById("status");
  if (status.textContent !== text) status.textContent = text;
  document.getElementById("truck").classList.toggle("open", open);
  if (open !== wasOpen) onOpenChange((wasOpen = open));
  document.querySelectorAll("[data-day]").forEach((row) =>
    row.classList.toggle("today", Number(row.dataset.day) === day));
  const table = document.getElementById("week");
  table.style.setProperty("--now", minutes / 60);
  table.classList.toggle("daytime", minutes >= 540 && minutes <= 1020);
}

export function startHours(onOpenChange) {
  update(onOpenChange);
  setInterval(() => update(onOpenChange), 60000);
}
