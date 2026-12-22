(async () => {
  const $ = s => document.querySelector(s);
  let W;
  try {
    const res = await fetch("details.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    W = await res.json();
  } catch (err) {
    $("#open small").textContent = "Error";
    console.error("Could not load details.json:", err);
    return;
  }

  // A photo appears only if a file with its name exists in photos/.
  const extensions = ["jpg", "jpeg", "png", "webp"];
  function loadPhoto(img, name, onFound, i = 0) {
    if (i === extensions.length) return;
    const src = `photos/${name}.${extensions[i]}`;
    const probe = new Image();
    probe.onload = () => { img.src = src; img.hidden = false; if (onFound) onFound(); };
    probe.onerror = () => loadPhoto(img, name, onFound, i + 1);
    probe.src = src;
  }
  document.querySelectorAll("[data-photo]").forEach(img => loadPhoto(img, img.dataset.photo));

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
    const pic = make("img", "", "event-photo");
    pic.alt = e.name; pic.hidden = true;
    loadPhoto(pic, e.id);
    li.append(pic, make("div", e.icon, "icon"), make("h3", e.name), make("p", e.when), make("p", e.where), make("small", `Dress code: ${e.dress}`));
    $("#events").append(li);
  });

  // Gallery slots are created up front so that photos keep their number order.
  for (let i = 1; i <= 20; i++) {
    const n = String(i).padStart(2, "0");
    const img = document.createElement("img");
    img.alt = `${W.bride} and ${W.groom}, photo ${i}`; img.hidden = true;
    $("#photos").append(img);
    loadPhoto(img, `gallery-${n}`, () => $("#gallery").hidden = false);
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

  let hasSong = true, opened = false;
  const audio = new Audio();
  audio.loop = true;
  audio.onerror = () => { hasSong = false; $("#music").hidden = true; };
  audio.onloadedmetadata = () => { if (opened) $("#music").hidden = false; };
  audio.onplay = () => $("#music").textContent = "❚❚";
  audio.onpause = () => $("#music").textContent = "♫";
  audio.src = "mp3/song.mp3";
  $("#music").onclick = () => audio.paused ? audio.play() : audio.pause();

  $("#open").onclick = () => {
    $("#doors").classList.add("opening");
    document.body.classList.remove("locked");
    setTimeout(() => $("#doors").remove(), 1700);
    opened = true;
    if (hasSong) { $("#music").hidden = audio.readyState === 0; audio.play().catch(() => {}); }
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
