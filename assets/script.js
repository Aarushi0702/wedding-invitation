(async () => {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  $$("[data-art]").forEach(el => el.innerHTML = Art[el.dataset.art]());

  let W;
  try {
    const res = await fetch("details.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    W = await res.json();
  } catch (err) {
    $(".tap").textContent = "details.json could not be read";
    console.error("Could not load details.json:", err);
    return;
  }

  // A photo appears only if a file with its name exists in photos/.
  const extensions = ["jpg", "jpeg", "png", "webp", "gif"];
  const findPhoto = (name, i = 0) => new Promise(done => {
    if (i === extensions.length) return done(null);
    const src = `photos/${name}.${extensions[i]}`;
    const probe = new Image();
    probe.onload = () => done(src);
    probe.onerror = () => done(findPhoto(name, i + 1));
    probe.src = src;
  });
  const image = (src, alt) => { const img = new Image(); img.src = src; img.alt = alt; return img; };

  // All wording comes from "text" in details.json; the HTML holds the fallback.
  const words = key => key.split(".").reduce((o, k) => o?.[k], W.text);
  $$("[data-t]").forEach(el => { const v = words(el.dataset.t); if (v !== undefined) el.textContent = v; });
  const say = (key, fallback) => words(`functions.${key}`) ?? fallback;

  const target = new Date(W.date);
  const inIndia = opts => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...opts }).format(target);
  const values = {
    ...W,
    names: `${W.groom} & ${W.bride}`,
    dateText: inIndia({ weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    shortDate: inIndia({ weekday: "short", day: "numeric", month: "short", year: "numeric" }),
    time: inIndia({ hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase(),
    venueName: W.venue.name,
    venueAddress: W.venue.address,
    venueLine: `${W.venue.name}, ${W.city}`
  };
  $$("[data-f]").forEach(el => el.textContent = values[el.dataset.f]);
  document.title = `${values.names} · Wedding Invitation`;
  $("#open").innerHTML = Art.seal(`<svg x="56" y="46" width="88" height="106" viewBox="0 0 120 140">${Art.ganesha("#ecd29a").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`);
  $("#monogram").innerHTML = Art.seal(`<text x="100" y="115" text-anchor="middle" fill="#fdf0d8" font-family="Cormorant Garamond,serif" font-size="42" font-weight="600"></text>`);
  $("#monogram text").textContent = `${W.groom[0]} & ${W.bride[0]}`;

  // Portraits and the optional replacement for the drawn hero scene.
  $$("[data-portrait]").forEach(async box => {
    const who = box.dataset.portrait;
    box.innerHTML = Art.portrait(who);
    const src = await findPhoto(who);
    if (src) box.replaceChildren(image(src, W[who]));
  });
  findPhoto("scene").then(src => {
    if (!src) return;
    $("#mandap").hidden = true;
    const img = $(".custom");
    img.src = src; img.alt = values.names; img.hidden = false;
  });

  // ---- Doves and falling petals ----
  for (let i = 0; i < 6; i++) {
    const d = make("div", "dove");
    d.innerHTML = Art.dove();
    d.style.cssText = `top:${5 + (i * 37) % 34}%;width:${44 + (i * 13) % 34}px;animation-duration:${16 + (i * 5) % 11}s;animation-delay:-${i * 3.7}s`;
    $("#doves").append(d);
  }
  function startPetals() {
    for (let i = 0; i < 22; i++) {
      const p = make("i");
      p.style.cssText = `left:${Math.random() * 100}%;--size:${8 + Math.random() * 9}px;animation-duration:${9 + Math.random() * 10}s;animation-delay:-${Math.random() * 15}s`;
      $("#petals").append(p);
    }
  }

  // ---- Burst of petals and confetti from the four corners ----
  const canvas = $("#burst"), ctx = canvas.getContext("2d");
  function burst() {
    if (calm) return;
    const w = canvas.width = innerWidth, h = canvas.height = innerHeight;
    const colours = ["#e8536a", "#f7a8b2", "#c8102e", "#f4b223", "#fff1d6", "#f08a1f"];
    const bits = [];
    [[0, 0], [w, 0], [0, h], [w, h]].forEach(([x, y]) => {
      for (let i = 0; i < 60; i++) {
        const bottom = y > 0;
        bits.push({ x, y,
          vx: (x ? -1 : 1) * (1 + Math.random() * w / 70),
          vy: bottom ? -(6 + Math.random() * h / 42) : Math.random() * 9 - 2,
          a: Math.random() * 7, spin: Math.random() * .3 - .15, size: 5 + Math.random() * 8,
          c: colours[i % colours.length], petal: i % 3 > 0 });
      }
    });
    let frame = 0;
    (function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = Math.max(0, Math.min(1, (190 - frame) / 50));
      bits.forEach(b => {
        b.vx *= .975; b.vy = b.vy * .975 + .24; b.x += b.vx; b.y += b.vy; b.a += b.spin;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c;
        if (b.petal) { ctx.beginPath(); ctx.ellipse(0, 0, b.size, b.size * .6 * Math.abs(Math.cos(b.a * 2)) + 1, 0, 0, 7); ctx.fill(); }
        else ctx.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2);
        ctx.restore();
      });
      if (++frame < 190) requestAnimationFrame(draw); else ctx.clearRect(0, 0, w, h);
    })();
  }

  // ---- Music ----
  let hasSong = true, opened = false;
  const audio = new Audio();
  audio.loop = true;
  audio.onerror = () => { hasSong = false; $("#music").hidden = true; };
  audio.onloadedmetadata = () => { if (opened) $("#music").hidden = false; };
  audio.onplay = () => $("#music").classList.add("playing");
  audio.onpause = () => $("#music").classList.remove("playing");
  audio.src = "mp3/song.mp3";
  $("#music").onclick = () => audio.paused ? audio.play() : audio.pause();

  // ---- Envelope ----
  $("#envelope").onclick = () => {
    if (opened) return;
    opened = true;
    $("#envelope").classList.add("opening");
    document.body.classList.remove("locked");
    scrollTo(0, 0);
    if (hasSong) { $("#music").hidden = audio.readyState === 0; audio.play().catch(() => {}); }
    setTimeout(() => { $("#envelope").remove(); document.body.classList.add("arrived"); startPetals(); }, calm ? 0 : 2100);
  };

  // ---- Save the date: tap or pull ----
  const pull = $("#pull");
  let startY = null;
  const uncover = () => {
    if ($("#vault").classList.contains("done")) return;
    $("#vault").classList.add("done");
    $(".shut").hidden = true; $(".open").hidden = false;
    burst();
  };
  pull.onclick = uncover;
  pull.onpointerdown = e => { startY = e.clientY; pull.setPointerCapture(e.pointerId); };
  pull.onpointermove = e => {
    if (startY === null) return;
    const dy = Math.max(0, Math.min(90, e.clientY - startY));
    pull.style.translate = `0 ${dy}px`;
    if (dy >= 70) uncover();
  };
  pull.onpointerup = pull.onpointercancel = () => { startY = null; pull.style.translate = ""; };

  const calendarLink = (() => {
    const stamp = d => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
    const esc = s => s.replace(/[\\,;]/g, "\\$&");
    return (title, start, place) => "data:text/calendar;charset=utf-8," + encodeURIComponent(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//wedding-invitation//EN", "BEGIN:VEVENT",
      `UID:${stamp(start)}@wedding-invitation`, `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(+start + 4 * 36e5))}`,
      `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n"));
  })();
  $("#calendar").href = calendarLink(`${values.names} Wedding`, target, `${W.venue.name}, ${W.venue.address}`);

  const mapSearch = q => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  $("#map").src = `https://www.google.com/maps?q=${encodeURIComponent(W.venue.mapQuery)}&output=embed`;
  $("#directions").href = mapSearch(W.venue.mapQuery);

  function tick() {
    const left = target - Date.now();
    if (left <= 0) { $("#count").hidden = true; $("#married").hidden = false; return; }
    const s = Math.floor(left / 1000);
    const two = n => String(n).padStart(2, "0");
    $("#d").textContent = two(Math.floor(s / 86400));
    $("#h").textContent = two(Math.floor(s / 3600) % 24);
    $("#m").textContent = two(Math.floor(s / 60) % 60);
    $("#s").textContent = two(s % 60);
  }
  tick(); setInterval(tick, 1000);

  // ---- Photo stack ----
  (async () => {
    const slots = Array.from({ length: 20 }, (_, i) => findPhoto(`gallery-${String(i + 1).padStart(2, "0")}`));
    let photos = (await Promise.all(slots)).filter(Boolean).map((src, i) => () => image(src, `${values.names}, photo ${i + 1}`));
    // Until real photos are added, show the drawn scenes so the stack can be tried.
    if (!photos.length) photos = ["wedding", "engagement", "haldi", "mehendi"].map(id => () => {
      const box = make("div", "drawn"); box.innerHTML = Art.eventArt(id); return box;
    });
    const stack = $("#stack");
    let shown = 0;
    const drop = () => {
      if (shown === photos.length) shown = 0; // start again, on top of the pile
      while (stack.children.length > 7) stack.firstChild.remove();
      const card = make("figure");
      card.style.setProperty("--tilt", `${[-3, 4, -5, 2, 6, -2][shown % 6]}deg`);
      card.append(photos[shown]());
      stack.append(card);
      $("#counter").textContent = `${String(++shown).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
    };
    drop();
    stack.onclick = $("#photo-next").onclick = drop;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { stack.classList.add("seen"); seen.disconnect(); }
    }, { threshold: 0.35 });
    seen.observe(stack);
  })();

  // ---- Book of functions ----
  const when = (iso, opts) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", ...opts }).format(new Date(iso));
  W.events.forEach(e => {
    e.date ??= when(e.start, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
    e.time ??= `${when(e.start, { hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase()} ${say("onwards", "onwards")}`;
    const row = make("span", "row");
    row.append(make("span", "", e.name), make("i"), make("span", "", e.date));
    $("#index").append(row);
  });
  const art = W.events.map(async e => {
    const src = await findPhoto(e.id);
    if (src) return image(src, e.name);
    const box = make("div", "drawn"); box.innerHTML = Art.eventArt(e.id); return box;
  });
  let current = -1; // -1 is the closed cover
  let turning = false;
  const book = $("#book"), cover = $("#cover"), spread = $("#spread");

  async function pagesFor(index) {
    const e = W.events[index];
    const picture = await art[index];
    const left = make("div", "leaf-page left");
    const photo = make("div", "photo"); photo.append(picture);
    left.append(make("p", "caps", `${say("event", "Event")} · ${String(index + 1).padStart(2, "0")}`), photo, make("p", "italic", e.blurb));
    const right = make("div", "leaf-page right");
    const directions = make("a", "btn", say("directions", "Get Directions ›"));
    directions.href = mapSearch(e.mapQuery || W.venue.mapQuery); directions.target = "_blank"; directions.rel = "noopener";
    const add = make("a", "btn ghost", say("calendar", "Add to Calendar ›"));
    add.href = calendarLink(`${values.names}: ${e.name}`, new Date(e.start), e.where); add.download = `${e.id}.ics`;
    const close = make("button", "turn", say("close", "‹ Close")); close.type = "button"; close.onclick = () => show(-1);
    right.append(make("h3", "", e.name), make("p", "when", e.date), make("p", "", `🕒 ${e.time}`), make("p", "", `📍 ${e.where}`));
    if (e.dress) right.append(make("p", "italic", `${say("dressCode", "Dress code")}: ${e.dress}`));
    right.append(directions, add, close);
    return [left, right];
  }

  // A still copy of an element, laid exactly over where it is now.
  function copyOf(el) {
    const copy = el.cloneNode(true);
    copy.classList.add("ghost-page");
    Object.assign(copy.style, { left: `${el.offsetLeft}px`, top: `${el.offsetTop}px`, width: `${el.offsetWidth}px`, height: `${el.offsetHeight}px`, minHeight: "0" });
    return copy;
  }
  const timing = { duration: 1400, easing: "cubic-bezier(.45,.05,.35,1)", fill: "both" };

  // The whole cover or page swings on the left-hand spine.
  async function swing(from, to, forward) {
    const moving = forward ? from : to, still = forward ? to : from;
    still.style.zIndex = 1;
    moving.style.zIndex = 2;
    moving.style.transformOrigin = "left center";
    const flat = { transform: "rotateY(0deg)", filter: "brightness(1)", opacity: 1 };
    const lifted = { transform: "rotateY(-105deg)", filter: "brightness(.75)", opacity: 0 };
    const middle = { opacity: 1, offset: forward ? .7 : .3 };
    const anim = moving.animate(forward ? [flat, middle, lifted] : [lifted, middle, flat], timing);
    await anim.finished;
    anim.cancel();
    moving.style.zIndex = still.style.zIndex = moving.style.transformOrigin = "";
  }

  // Two-page view: one sheet turns over the centre spine, like a real book.
  async function flip(oldLeft, oldRight, forward) {
    const [newLeft, newRight] = spread.children;
    const front = forward ? oldRight : oldLeft;
    const back = copyOf(forward ? newLeft : newRight);
    const hold = forward ? oldLeft : oldRight; // stays until the sheet lands on it
    const sheet = make("div", "sheet");
    Object.assign(sheet.style, { left: front.style.left, top: front.style.top, width: front.style.width, height: front.style.height,
      transformOrigin: forward ? "left center" : "right center" });
    [front, back].forEach(page => { page.classList.remove("ghost-page"); page.removeAttribute("style"); });
    back.classList.add("back-face");
    sheet.append(front, back);
    hold.style.zIndex = 2;
    book.append(hold, sheet);
    await sheet.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${forward ? -180 : 180}deg)` }], timing).finished;
    sheet.remove();
    hold.remove();
  }

  async function show(n) {
    const target = Math.max(-1, Math.min(W.events.length - 1, n));
    if (turning || target === current) return;
    turning = true;
    const forward = target > current, wasOpen = current >= 0, open = target >= 0;
    const pages = open ? await pagesFor(target) : null;
    const wide = matchMedia("(min-width: 760px)").matches;
    const realFlip = wasOpen && open && wide;
    const oldFace = wasOpen ? spread : cover;
    const before = realFlip ? [...spread.children].map(copyOf) : copyOf(oldFace);

    current = target;
    cover.hidden = open; spread.hidden = !open;
    book.classList.toggle("is-open", open);
    if (open) spread.replaceChildren(...pages);
    $("#prev").disabled = !open;
    $("#next").disabled = current === W.events.length - 1;
    $("#page").textContent = open ? `${String(current + 1).padStart(2, "0")} / ${String(W.events.length).padStart(2, "0")}` : "";

    try {
      if (calm) return;
      if (realFlip) await flip(before[0], before[1], forward);
      else {
        book.append(before);
        await swing(before, open ? spread : cover, forward);
        before.remove();
      }
    } finally {
      turning = false;
    }
  }
  $("#cover").onclick = () => show(0);
  $("#prev").onclick = () => show(current - 1);
  $("#next").onclick = () => show(current + 1);
  $("#prev").disabled = true;

  // ---- Reveal on scroll ----
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach(el => io.observe(el));
  // ---- The royal scroll unrolls as the page is scrolled ----
  const royal = $(".royal"), paper = $(".paper");
  let queued = false;
  function unroll() {
    queued = false;
    const height = paper.offsetHeight;
    // The rolled edge stays about three quarters of the way down the screen.
    const shown = calm ? height : Math.max(30, Math.min(height, innerHeight * .74 - paper.getBoundingClientRect().top));
    royal.style.setProperty("--rolled", `${height - shown}px`);
    royal.style.setProperty("--roll", 1 + (height - shown) / height);
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(unroll); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  new ResizeObserver(queue).observe(paper);
})();
