(() => {
  const W = window.WEDDING;
  const $ = s => document.querySelector(s);
  const target = new Date(W.date);
  const values = {
    ...W,
    initials: `${W.bride[0]} & ${W.groom[0]}`,
    dateText: target.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }),
    venueName: W.venue.name,
    venueAddress: W.venue.address
  };
  document.querySelectorAll("[data-f]").forEach(el => el.textContent = values[el.dataset.f]);
  document.title = `${W.bride} & ${W.groom} · Wedding Invitation`;

  const make = (tag, text, cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  W.events.forEach(e => {
    const li = document.createElement("li");
    li.append(make("div", e.icon, "icon"), make("h3", e.name), make("p", e.when), make("p", e.where), make("small", `Dress code: ${e.dress}`));
    $("#events").append(li);
  });

  if (W.photos.length) {
    $("#gallery").hidden = false;
    W.photos.forEach((src, i) => {
      const img = new Image();
      img.src = src; img.alt = `${W.bride} and ${W.groom}, photo ${i + 1}`; img.loading = "lazy";
      $("#photos").append(img);
    });
  }

  const q = encodeURIComponent(W.venue.mapQuery);
  $("#map").src = `https://www.google.com/maps?q=${q}&output=embed`;
  $("#directions").href = `https://www.google.com/maps/search/?api=1&query=${q}`;

  const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const esc = s => s.replace(/[\\,;]/g, "\\$&");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//wedding-invitation//EN", "BEGIN:VEVENT",
    `UID:${stamp(target)}@wedding-invitation`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(target)}`, `DTEND:${stamp(new Date(+target + 4 * 36e5))}`,
    `SUMMARY:${esc(`${W.bride} & ${W.groom} Wedding`)}`,
    `LOCATION:${esc(`${W.venue.name}, ${W.venue.address}`)}`,
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  $("#calendar").href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);

  function tick() {
    const left = target - Date.now();
    if (left <= 0) { $("#count").hidden = true; $("#married").hidden = false; return; }
    const s = Math.floor(left / 1000);
    $("#d").textContent = Math.floor(s / 86400);
    $("#h").textContent = Math.floor(s / 3600) % 24;
    $("#m").textContent = Math.floor(s / 60) % 60;
    $("#s").textContent = s % 60;
  }
  tick(); setInterval(tick, 1000);

  const audio = W.music ? new Audio(W.music) : null;
  if (audio) {
    audio.loop = true;
    audio.onplay = () => $("#music").textContent = "❚❚";
    audio.onpause = () => $("#music").textContent = "♫";
    $("#music").onclick = () => audio.paused ? audio.play() : audio.pause();
  }

  $("#open").onclick = () => {
    $("#doors").classList.add("opening");
    document.body.classList.remove("locked");
    setTimeout(() => $("#doors").remove(), 1700);
    if (audio) { $("#music").hidden = false; audio.play().catch(() => {}); }
    const colours = ["#e8703a", "#f4b223", "#c8334f", "#f08ca0"];
    for (let i = 0; i < 22; i++) {
      const p = document.createElement("i");
      p.style.cssText = `left:${Math.random() * 100}%;background:${colours[i % 4]};animation-duration:${7 + Math.random() * 8}s;animation-delay:${Math.random() * 8}s`;
      $("#petals").append(p);
    }
  };

  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  $("#rsvp").onsubmit = ev => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const text = `RSVP for ${W.bride} & ${W.groom}'s wedding\nName: ${f.get("name")}\nGuests: ${f.get("guests")}\n${f.get("attending")}\n${f.get("note")}`.trim();
    window.open(`https://wa.me/${W.rsvpWhatsApp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };
})();
