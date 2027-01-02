/* Booking page only: the request form and the availability calendar.
   To receive requests automatically, paste a form service URL into BOOKING_ENDPOINT
   below (for example Formspree, Web3Forms, Basin, or your own serverless function).
   The service must accept a JSON POST. Keep it empty and the form shows an honest
   email fallback instead of pretending the request was sent.
   Booked days come from bookings.json in this folder. Add a booking there when you
   confirm a date and the day is blocked for everyone. */
const BOOKING_ENDPOINT = "";
(() => {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const pretty = d => {
    const t = new Date(d + "T00:00:00");
    return isNaN(t) ? d : t.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const now = new Date();
  const todayISO = iso(now);
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const cal = document.getElementById("cal");
  const calMonth = document.getElementById("calMonth");
  const dateField = document.getElementById("bk-date");
  const done = document.getElementById("bk-done");
  const formErr = document.getElementById("bk-form-err");
  const submitBtn = form.querySelector('button[type="submit"]');
  const field = n => form.querySelector(`[name="${n}"]`);

  let shared = [];          /* dates booked in bookings.json */
  let booked = new Set();   /* every date that is taken */
  let view = new Date(now.getFullYear(), now.getMonth(), 1);
  let selected = "";

  const setErr = (name, msg) => {
    const p = document.getElementById(`bk-${name}-err`), input = field(name);
    if (p) p.textContent = msg;
    if (input) msg ? input.setAttribute("aria-invalid", "true") : input.removeAttribute("aria-invalid");
  };

  const render = () => {
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
    let html = DAY_NAMES.map(d => `<div class="wd" aria-hidden="true">${d}</div>`).join("");
    for (let i = 0; i < first; i++) html += `<div class="pad" aria-hidden="true"></div>`;
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, m, d), key = iso(dt);
      const past = key < todayISO, taken = booked.has(key);
      const cls = ["d", past ? "past" : "", taken ? "booked" : "", key === todayISO ? "today" : "", key === selected ? "sel" : ""].filter(Boolean).join(" ");
      const label = `${MONTHS[m]} ${d}, ${y}: ${taken ? "booked" : past ? "past" : "open"}`;
      html += `<button type="button" class="${cls}" data-date="${key}"${past || taken ? " disabled" : ""} aria-label="${esc(label)}"${key === selected ? ' aria-pressed="true"' : ""}>${d}</button>`;
    }
    cal.innerHTML = html;
    calMonth.textContent = `${MONTHS[m]} ${y}`;
  };

  const mailtoFor = b => {
    const lines = [
      `Date: ${pretty(b.date)}`,
      `Shoot: ${b.type}`,
      `Name: ${b.name}`,
      `Email: ${b.email}`,
      b.phone ? `Phone: ${b.phone}` : "",
      b.location ? `Location: ${b.location}` : "",
      b.notes ? `Details: ${b.notes}` : ""
    ].filter(Boolean).join("\n");
    return `mailto:${SITE.email}?subject=${encodeURIComponent("Booking request: " + pretty(b.date))}&body=${encodeURIComponent(lines)}`;
  };

  /* Honest end states. Nothing says "sent" unless a real submission succeeded. */
  const notice = (b, kind) => {
    const mail = mailtoFor(b);
    const copy = {
      sent: {
        title: "Request sent",
        text: `Thank you, ${esc(b.name)}. Your request for ${esc(pretty(b.date))} was sent. I reply by email to confirm the details.`
      },
      configured: {
        title: "Booking request not sent yet",
        text: "Online booking is being configured. Please email or message directly. Your date and details are ready in the email below. Nothing has been sent yet."
      },
      error: {
        title: "Request not sent",
        text: "Something went wrong while sending your request. Nothing was sent. Please email or message directly."
      }
    }[kind];
    done.hidden = false;
    done.innerHTML = `<div class="done">
      <h2 tabindex="-1">${copy.title}</h2>
      <p>${copy.text}</p>
      <div class="btns">${kind === "sent" ? "" : `<a class="btn" href="${esc(mail)}">Email this request</a><a class="btn alt" href="${esc(SITE.instagram.url)}" target="_blank" rel="noopener">Message on Instagram</a>`}<button class="btn ghost" type="button" id="bk-again">${kind === "sent" ? "Book another date" : "Start over"}</button></div>
    </div>`;
    done.querySelector("h2").focus({ preventScroll: true });
    done.scrollIntoView({ block: "center", behavior: reduceMotion.matches ? "auto" : "smooth" });
  };

  /* Pick a day on the calendar */
  cal.addEventListener("click", e => {
    const b = e.target.closest("button[data-date]");
    if (!b || b.disabled) return;
    selected = b.dataset.date;
    dateField.value = selected;
    setErr("date", "");
    render();
  });

  document.getElementById("calPrev").addEventListener("click", () => {
    const p = new Date(view.getFullYear(), view.getMonth() - 1, 1);
    view = p < thisMonth ? thisMonth : p;
    render();
  });
  document.getElementById("calNext").addEventListener("click", () => {
    view = new Date(view.getFullYear(), view.getMonth() + 1, 1);
    render();
  });

  /* Typing a date in the form moves the calendar to that month */
  dateField.min = todayISO;
  dateField.addEventListener("change", () => {
    const v = dateField.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    selected = v;
    const t = new Date(Number(v.slice(0, 4)), Number(v.slice(5, 7)) - 1, 1);
    if (t >= thisMonth) view = t;
    render();
  });

  done.addEventListener("click", e => {
    if (!e.target.closest("#bk-again")) return;
    e.preventDefault();
    form.reset();
    selected = "";
    setErr("name", ""); setErr("email", ""); setErr("date", "");
    formErr.textContent = "";
    done.hidden = true; done.innerHTML = "";
    render();
    field("name").focus();
  });

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (form.getAttribute("aria-busy") === "true") return;
    formErr.textContent = "";
    ["name", "email", "date"].forEach(n => setErr(n, ""));
    done.hidden = true; done.innerHTML = "";
    const val = n => String(field(n).value || "").trim();
    const data = { name: val("name"), email: val("email"), phone: val("phone"), date: val("date"), type: val("type") || "Debut or pre-debut portrait", location: val("location"), notes: val("notes") };

    if (!data.name) setErr("name", "Please add your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) setErr("email", "Please add an email I can reply to.");
    if (!data.date) setErr("date", "Pick a date for the shoot.");
    else if (data.date < todayISO) setErr("date", "That date has already passed.");
    else if (booked.has(data.date)) setErr("date", "That day is already taken. Please pick another.");

    const bad = form.querySelector('[aria-invalid="true"]');
    if (bad) { formErr.textContent = "Please fix the fields marked in red."; bad.focus(); return; }

    const booking = { id: "bk-" + Date.now().toString(36), created: new Date().toISOString(), status: "requested", ...data };

    /* No endpoint yet: never fake a success. Show the email fallback with the details. */
    if (!BOOKING_ENDPOINT) {
      notice(booking, "configured");
      return;
    }

    const label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending request...";
    form.setAttribute("aria-busy", "true");
    let sent = false;
    try {
      const res = await fetch(BOOKING_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(booking)
      });
      sent = res.ok;
    } catch { sent = false; }
    submitBtn.disabled = false;
    submitBtn.textContent = label;
    form.removeAttribute("aria-busy");

    if (sent) {
      notice(booking, "sent");
      if (window.sfx) window.sfx.chime();
    } else {
      formErr.textContent = "The request could not be sent. Nothing was sent. Please use the email link below.";
      notice(booking, "error");
    }
  });

  fetch("bookings.json", { cache: "no-store" })
    .then(r => r.ok ? r.json() : [])
    .then(list => {
      shared = (Array.isArray(list) ? list : []).filter(b => b && b.date && b.status !== "cancelled").map(b => b.date);
      booked = new Set(shared);
      render();
    })
    .catch(() => { /* no file yet: everything shows as open */ });

  render();
})();
