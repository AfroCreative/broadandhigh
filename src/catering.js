// The request goes out as a text message from the visitor's own phone, so nothing is stored here.
const TRUCK = "+16145981723"; // catering line

export function startCatering() {
  const form = document.getElementById("request");
  const ready = document.getElementById("ready");
  const dishError = document.getElementById("dish-error");
  const dishes = [...form.querySelectorAll('[name="dish"]')];
  const today = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  form.date.min = today();

  const checks = {
    date: (v) => v >= today(),
    guests: (v) => Number.isInteger(Number(v)) && v >= 1 && v <= 5000,
    // form.name is the form's own attribute, so fields are read through elements
    name: (v) => v.trim() !== "",
    phone: (v) => v.replace(/\D/g, "").length >= 10,
  };
  const field = (id) => form.elements.namedItem(id);

  function check(id) {
    const input = field(id), ok = checks[id](input.value), error = input.parentElement.querySelector(".error");
    error.hidden = ok;
    error.id = `${id}-error`;
    input.setAttribute("aria-invalid", String(!ok));
    ok ? input.removeAttribute("aria-describedby") : input.setAttribute("aria-describedby", error.id);
    return ok;
  }
  function checkDishes() {
    const ok = dishes.some((d) => d.checked);
    dishError.hidden = ok;
    return ok;
  }
  // Errors show on submit, then clear as each field is fixed
  Object.keys(checks).forEach((id) => field(id).addEventListener("input", () => {
    if (field(id).getAttribute("aria-invalid") === "true") check(id);
  }));
  dishes.forEach((d) => d.addEventListener("change", () => dishError.hidden || checkDishes()));

  function write() {
    const [y, m, d] = field("date").value.split("-").map(Number);
    const date = new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
    const lines = [
      "Hi, I'd like to request catering.",
      `Packages: ${dishes.filter((x) => x.checked).map((x) => x.value).join(", ")}`,
      `Date: ${date}`,
      `Guests: ${Number(field("guests").value)}`,
    ];
    if (field("place").value.trim()) lines.push(`Location: ${field("place").value.trim()}`);
    if (field("notes").value.trim()) lines.push(`Notes: ${field("notes").value.trim()}`);
    lines.push(`Name: ${field("name").value.trim()}`, `Phone: ${field("phone").value.trim()}`);
    return lines.join("\n");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const okDishes = checkDishes();
    const wrong = Object.keys(checks).filter((id) => !check(id));
    if (!okDishes) return dishes[0].focus();
    if (wrong.length) return field(wrong[0]).focus();
    const text = write();
    document.getElementById("message").textContent = text;
    // "?&body=" is the form that both iPhone and Android accept
    document.getElementById("text").href = `sms:${TRUCK}?&body=${encodeURIComponent(text)}`;
    form.hidden = true;
    ready.hidden = false;
    ready.focus({ preventScroll: true });
    ready.scrollIntoView({ block: "center" });
  });

  document.getElementById("edit").addEventListener("click", () => {
    ready.hidden = true;
    form.hidden = false;
    field("date").focus();
  });
  const copy = document.getElementById("copy");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("message").textContent);
      copy.textContent = "Message copied";
    } catch {
      getSelection().selectAllChildren(document.getElementById("message"));
      copy.textContent = "Selected, now copy it";
    }
    setTimeout(() => (copy.textContent = "Copy message"), 3000);
  });
}
