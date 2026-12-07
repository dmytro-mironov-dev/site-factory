(() => {
  const S = window.SITE || { hours: {}, labels: {} };
  const L = S.labels;

  // Mobile menu
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (toggle && nav) toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  // "Open today" line on the home page (default hours only; real hours are listed on the page)
  const today = document.querySelector("[data-today]");
  if (today && S.hours.open && !S.hours.indicative) today.textContent = `${L.open_today} ${S.hours.open}–${S.hours.close}`;

  // Menu tabs: highlight the section in view
  const tabs = [...document.querySelectorAll(".menu-tabs a")];
  if (tabs.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) tabs.forEach((t) => t.classList.toggle("active", t.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".menu-group").forEach((g) => io.observe(g));
  }

  // Booking widget (demo: nothing is sent)
  const form = document.querySelector("[data-booking]");
  if (!form) return;
  const lang = document.documentElement.lang || "en";
  const state = { date: null, time: null, guests: 2 };
  const datesEl = form.querySelector("[data-dates]");
  const slotsEl = form.querySelector("[data-slots]");
  const guestsEl = form.querySelector("[data-guests]");
  const summary = form.querySelector("[data-summary]");
  const toMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

  const pick = (container, btn) => {
    container.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", "false"));
    btn.setAttribute("aria-checked", "true");
  };
  const renderSummary = () => {
    const d = state.date ? state.date.toLocaleDateString(lang, { weekday: "long", day: "numeric", month: "long" }) : "";
    summary.textContent = state.date && state.time ? `${d} · ${state.time} · ${state.guests} ${L.guests.toLowerCase()}` : "";
  };
  const renderSlots = () => {
    slotsEl.innerHTML = "";
    const open = toMin(S.hours.open || "12:00"), close = toMin(S.hours.close || "22:00");
    const last = (close <= open ? close + 24 * 60 : close) - 30;
    const now = new Date();
    for (let m = open; m <= last; m += 15) {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.textContent = fmt(m % (24 * 60));
      if (state.date && state.date.toDateString() === now.toDateString() && m <= now.getHours() * 60 + now.getMinutes()) b.disabled = true;
      b.addEventListener("click", () => { state.time = b.textContent; pick(slotsEl, b); renderSummary(); });
      slotsEl.appendChild(b);
    }
  };
  for (let i = 0; i < 14; i++) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i);
    const b = document.createElement("button");
    b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
    b.innerHTML = `<small>${d.toLocaleDateString(lang, { weekday: "short" })}</small>${d.getDate()} <small>${d.toLocaleDateString(lang, { month: "short" })}</small>`;
    b.addEventListener("click", () => { state.date = d; state.time = null; pick(datesEl, b); renderSlots(); renderSummary(); });
    datesEl.appendChild(b);
    if (i === 0) { state.date = d; b.setAttribute("aria-checked", "true"); }
  }
  renderSlots();
  form.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => {
    state.guests = Math.min(12, Math.max(1, state.guests + Number(b.dataset.step)));
    guestsEl.textContent = state.guests; renderSummary();
  }));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.time || !form.elements["name"].value.trim() || !form.elements["phone"].value.trim()) {
      summary.textContent = `${L.date} · ${L.time} · ${L.name} · ${L.phone}`;
      return;
    }
    form.querySelector("[data-done]").hidden = false;
    form.querySelector("button[type=submit]").disabled = true;
  });
})();
