// Original artwork for the invitation, drawn as SVG so no image files are needed.
window.Art = (() => {
  // Seeded random numbers: the artwork looks the same on every visit.
  let seed = 7;
  const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
  const f = n => Math.round(n * 10) / 10;
  const svg = (box, body, extra = "") => `<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${extra}>${body}</svg>`;

  const flower = (x, y, r, petal, centre = "#e9a93a") => {
    let p = "";
    const turn = rnd(72);
    for (let i = 0; i < 5; i++) p += `<ellipse cx="0" cy="${f(-r * .55)}" rx="${f(r * .42)}" ry="${f(r * .55)}" fill="${petal}" stroke="#0001" transform="rotate(${f(turn + i * 72)})"/>`;
    return `<g transform="translate(${f(x)} ${f(y)})">${p}<circle r="${f(r * .25)}" fill="${centre}"/></g>`;
  };
  const leaf = (x, y, len, angle, fill) =>
    `<path transform="translate(${f(x)} ${f(y)}) rotate(${f(angle)})" d="M0 0Q${f(len * .45)} ${f(-len * .32)} ${f(len)} 0Q${f(len * .45)} ${f(len * .32)} 0 0Z" fill="${fill}"/>`;
  const greens = ["#4f6b3a", "#6d8548", "#3f5a30", "#87985a"];
  const blooms = ["#fff6ee", "#f7b6b2", "#f08f95", "#fbd9c4", "#ffffff"];
  const pick = list => list[Math.floor(rnd(list.length))];

  // Flowers and leaves scattered along a line of points.
  function vine(points, size = 1, spread = 14) {
    let leaves = "", heads = "";
    points.forEach(([x, y]) => {
      for (let i = 0; i < 4; i++) leaves += leaf(x + rnd(spread, -spread), y + rnd(spread, -spread), rnd(24, 14) * size, rnd(360), pick(greens));
      heads += flower(x + rnd(spread * .7, -spread * .7), y + rnd(spread * .7, -spread * .7), rnd(12, 7) * size, pick(blooms));
    });
    return leaves + heads;
  }
  const line = (x1, y1, x2, y2, n) => Array.from({ length: n }, (_, i) => [x1 + (x2 - x1) * i / (n - 1), y1 + (y2 - y1) * i / (n - 1)]);
  const strand = (x, y, len, colour = "#fff6ee") => {
    let s = `<path d="M${x} ${y}v${len}" stroke="#6d8548" stroke-width="1"/>`;
    for (let d = 6; d < len; d += 9) s += `<circle cx="${x}" cy="${y + d}" r="3.6" fill="${(d / 9 | 0) % 4 ? colour : "#e9677a"}"/>`;
    return s + leaf(x, y + len, 14, 90, "#6d8548");
  };

  const lantern = () => svg("0 0 60 130", `
    <path d="M30 0v34" stroke="#8a6420" stroke-width="2" stroke-dasharray="5 2"/>
    <circle cx="30" cy="78" r="30" fill="#ffd76a" opacity=".35"/>
    <path d="M30 32l14 14H16Z" fill="#a87c26"/><rect x="14" y="45" width="32" height="6" rx="2" fill="#c99a3d"/>
    <path d="M18 51h24l4 40H14Z" fill="#ffe9a6" stroke="#8a6420" stroke-width="3"/>
    <path d="M24 51l-2 40M36 51l2 40M30 51v40" stroke="#a87c26" stroke-width="2"/>
    <ellipse cx="30" cy="74" rx="6" ry="11" fill="#fff8d8"/>
    <rect x="12" y="91" width="36" height="7" rx="2" fill="#c99a3d"/><path d="M20 98h20l-10 16Z" fill="#a87c26"/><circle cx="30" cy="120" r="4" fill="#c99a3d"/>`);

  // Hanging floral corner with a lantern. Mirrored with CSS for the right side.
  const corner = () => svg("0 0 200 260", vine(line(4, 14, 185, 10, 11)) + vine(line(12, 20, 8, 205, 10), .85, 10) +
    [34, 58, 84, 118].map((x, i) => strand(x, 18, [115, 70, 95, 40][i])).join("") +
    vine(line(8, 8, 60, 40, 5), 1.15));

  const dove = () => svg("0 0 100 80", `
    <g class="wing back"><path d="M52 40Q40 8 14 4Q22 16 18 18Q26 24 22 28Q32 32 30 36Q40 44 52 44Z" fill="#e8e2da"/></g>
    <path d="M18 56L40 44Q52 36 68 40Q70 28 80 28Q88 29 88 36L96 39L87 41Q84 56 62 58Q44 60 34 54L16 66Z" fill="#fff" stroke="#d9cfc4"/>
    <circle cx="81" cy="35" r="1.6" fill="#4a3a30"/><path d="M88 36l8 3-9 2Z" fill="#e39a5c"/>
    <g class="wing front"><path d="M58 44Q56 10 32 0Q37 14 32 16Q40 24 34 27Q43 32 40 37Q46 48 58 48Z" fill="#fff" stroke="#d9cfc4"/></g>`);

  // ---- The couple ----
  const eyes = `<path d="M-13 -2q4-5 8 0M5 -2q4-5 8 0" stroke="#3a2416" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="-9" cy="0" r="2.6" fill="#3a2416"/><circle cx="9" cy="0" r="2.6" fill="#3a2416"/>
    <ellipse cx="-16" cy="8" rx="5" ry="3" fill="#f08a80" opacity=".55"/><ellipse cx="16" cy="8" rx="5" ry="3" fill="#f08a80" opacity=".55"/>
    <path d="M-6 11q6 6 12 0" stroke="#a8453f" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  const garland = (a, b) => {
    let s = "";
    for (let t = 0; t <= 1; t += .07) {
      const x = -24 + 48 * t, y = 46 + Math.sin(Math.PI * t) * 46;
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="5.2" fill="${Math.round(t * 14) % 2 ? a : b}"/>`;
    }
    return s;
  };

  function groom(c) {
    return `<path d="M-52 190Q-50 70 -20 46Q0 38 20 46Q50 70 52 190Z" fill="${c.kurta}"/>
      <path d="M0 48V190" stroke="#b8893a" stroke-width="2"/><g fill="#b8893a">${[64, 82, 100, 118].map(y => `<circle cx="5" cy="${y}" r="2.4"/>`).join("")}</g>
      <path d="M-34 62Q-52 110 -10 128M34 62Q52 110 10 128" stroke="${c.kurta}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M-34 62Q-52 110 -10 128M34 62Q52 110 10 128" stroke="#0000001a" stroke-width="2" fill="none"/>
      <circle cx="-9" cy="128" r="8" fill="#e8ae85"/><circle cx="9" cy="128" r="8" fill="#e8ae85"/>
      ${garland(c.g1, c.g2)}
      <rect x="-9" y="28" width="18" height="18" fill="#dc9f78"/>
      <ellipse rx="30" ry="33" fill="#efb990"/><circle cx="-30" cy="4" r="6" fill="#efb990"/><circle cx="30" cy="4" r="6" fill="#efb990"/>
      <path d="M-31 -6Q-34 -36 0 -36Q34 -36 31 -6Q22 -22 4 -22Q-18 -20 -31 -6Z" fill="#33211a"/>
      ${c.turban ? `<path d="M-34 -16Q-36 -52 0 -54Q36 -52 34 -16Q0 -32 -34 -16Z" fill="${c.turban}"/>
        <path d="M-30 -26Q0 -48 30 -34M-22 -42Q6 -50 24 -46" stroke="#b8893a" stroke-width="2" fill="none"/>
        <circle cy="-30" r="5" fill="#b3203c" stroke="#e7c15a" stroke-width="2"/><path d="M0 -35Q-4 -62 14 -66Q4 -54 3 -35Z" fill="#fff8ea" stroke="#b8893a"/>` : ""}
      ${eyes}`;
  }

  function bride(c) {
    return `<path d="M-36 -10Q-48 60 -40 90L40 90Q48 60 36 -10Z" fill="#33211a"/>
      <path d="M-70 190Q-42 100 -18 62Q0 54 18 62Q42 100 70 190Z" fill="${c.lehenga}"/>
      <path d="M-68 180Q0 166 68 180" stroke="#e7c15a" stroke-width="6" fill="none"/>
      <g fill="#e7c15a">${[[-36, 150], [-12, 142], [14, 154], [40, 146], [-20, 172], [22, 130], [-8, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join("")}</g>
      <path d="M-23 56Q0 46 23 56L18 96H-18Z" fill="${c.blouse}"/>
      <path d="M-26 62Q-44 108 -8 122M26 62Q44 108 8 122" stroke="#efb990" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M-30 98l12 8M30 98l-12 8" stroke="#e7c15a" stroke-width="8"/>
      <circle cx="-7" cy="123" r="7" fill="#efb990"/><circle cx="7" cy="123" r="7" fill="#efb990"/>
      ${garland(c.g2, c.g1)}
      <rect x="-8" y="28" width="16" height="20" fill="#dc9f78"/>
      <ellipse rx="29" ry="32" fill="#f4c29a"/>
      <path d="M-30 2Q-34 -34 0 -34Q34 -34 30 2Q20 -24 0 -27Q-20 -24 -30 2Z" fill="#33211a"/>
      <path d="M-34 -4Q-44 -52 0 -48Q44 -52 34 -4Q48 50 62 96Q46 92 40 100Q34 40 28 -2Q18 -34 0 -34Q-18 -34 -28 -2Q-32 40 -40 80Q-52 76 -58 84Q-44 40 -34 -4Z" fill="${c.dupatta}" stroke="#e7c15a" stroke-width="2.5"/>
      <path d="M0 -34v14" stroke="#e7c15a" stroke-width="2"/><circle cy="-18" r="4.5" fill="#b3203c" stroke="#e7c15a" stroke-width="2"/><circle cy="-8" r="2" fill="#b3203c"/>
      <circle cx="-29" cy="14" r="4.5" fill="#e7c15a"/><circle cx="29" cy="14" r="4.5" fill="#e7c15a"/>
      <path d="M-14 38Q0 52 14 38" stroke="#e7c15a" stroke-width="3" fill="none"/>
      ${eyes}`;
  }

  const palettes = {
    wedding:    { kurta: "#f5e6c4", turban: "#f1dcae", lehenga: "#b31f35", blouse: "#8f1529", dupatta: "#c8283f", g1: "#d93e52", g2: "#fff6ee", bg: "#fde6cf" },
    mehendi:    { kurta: "#8fa861", lehenga: "#3f7a48", blouse: "#2f5e37", dupatta: "#a8c46a", g1: "#fff6ee", g2: "#f08f95", bg: "#e8f0d4" },
    haldi:      { kurta: "#f6c73b", lehenga: "#f2a91f", blouse: "#d98e10", dupatta: "#ffd95a", g1: "#fff6ee", g2: "#f08a1f", bg: "#fdf0c2" },
    engagement: { kurta: "#2c3a63", lehenga: "#d8909c", blouse: "#bd6d7c", dupatta: "#efbcc2", g1: "#fff6ee", g2: "#f7b6b2", bg: "#f8e3e4" },
    sagan:      { kurta: "#4a1f3d", lehenga: "#6b2a72", blouse: "#4f1c55", dupatta: "#9b4f9f", g1: "#e7c15a", g2: "#fff6ee", bg: "#eadcf0" }
  };

  const couplePair = c => `<g transform="translate(92 100)">${groom(c)}</g><g transform="translate(214 108)">${bride(c)}</g>`;

  const props = {
    haldi: [66, 236].map(x => `<ellipse cx="${x}" cy="276" rx="34" ry="12" fill="#b8792a"/><ellipse cx="${x}" cy="272" rx="28" ry="8" fill="#f2b705"/>`).join(""),
    engagement: `<g fill="none" stroke="#c99a3d" stroke-width="5"><circle cx="140" cy="270" r="17"/><circle cx="162" cy="270" r="17"/></g><path d="M140 244l7 8-7 7-7-7Z" fill="#fff" stroke="#9bb8d3"/>`,
    sagan: `<g stroke="#c99a3d" stroke-width="3" fill="#ffe9a6"><path d="M130 248h20l-10 18Z M140 266v18 M130 284h20"/><path d="M158 244h20l-10 18Z M168 262v22 M158 284h20"/></g>`,
    mehendi: `<path d="M150 292c-30-4-34-36-18-44 0 14 8 16 8 6 0-14-2-26 10-28s8 18 8 28c4 6 8-12 16-8s-2 42-24 46Z" fill="#efb990"/><g fill="none" stroke="#7a3b1d" stroke-width="2"><circle cx="148" cy="270" r="8"/><circle cx="148" cy="270" r="2"/><path d="M134 280q14 10 28-2"/></g>`
  };

  // Square illustrated scene for one event (or the couple on their own).
  function eventArt(id) {
    const c = palettes[id] || palettes.wedding;
    let bunting = "";
    for (let x = 8; x < 300; x += 16) bunting += flower(x, 14 + Math.sin(x / 30) * 8, 9, x % 32 === 8 ? "#f4a31f" : c.dupatta, "#fff3c4");
    return svg("0 0 300 300", `<rect width="300" height="300" fill="${c.bg}"/>
      <path d="M40 300V120Q40 30 150 24Q260 30 260 120V300Z" fill="#fff9ee" opacity=".75" stroke="#c99a3d" stroke-width="2"/>
      ${bunting}${[18, 282].map(x => strand(x, 16, 150, "#f4a31f")).join("")}
      ${couplePair(c)}${vine(line(10, 292, 290, 292, 13), 1.1, 8)}${props[id] || ""}`, 'preserveAspectRatio="xMidYMid slice"');
  }

  const portrait = who => svg("-90 -80 180 250", `<rect x="-90" y="-80" width="180" height="250" fill="#fbe9d8"/>
    <path d="M-66 170V0Q-66 -68 0 -72Q66 -68 66 0V170Z" fill="#fff6e8" stroke="#d2a851" stroke-width="2"/>
    ${who === "bride" ? bride(palettes.wedding) : groom(palettes.wedding)}`, 'preserveAspectRatio="xMidYMid slice"');

  // ---- Hero scene ----
  function mandap() {
    const drape = (d) => `<path d="${d}" fill="#fff6e6" opacity=".93" stroke="#e8d3ae"/>`;
    const pillar = x => `<rect x="${x}" y="70" width="14" height="390" fill="#8a5a30"/>` + vine(line(x + 7, 80, x + 7, 440, 17), .85, 9);
    return svg("0 0 420 480", `
      ${drape("M48 70H190Q120 120 108 230Q100 300 62 330Q84 390 70 460H34Z")}
      ${drape("M372 70H230Q300 120 312 230Q320 300 358 330Q336 390 350 460H386Z")}
      <path d="M140 75Q100 150 92 270M280 75Q320 150 328 270M62 334Q52 390 52 455M358 334Q368 390 368 455" stroke="#e3cba1" fill="none" stroke-width="2"/>
      ${pillar(36)}${pillar(370)}
      <rect x="30" y="52" width="360" height="18" fill="#8a5a30"/>
      ${vine(line(34, 58, 386, 58, 24), 1.2)}
      ${[118, 138, 282, 302].map((x, i) => strand(x, 66, i % 3 ? 85 : 120)).join("")}
      ${[104, 280].map(x => `<svg x="${x + 16}" y="58" width="44" height="96" viewBox="0 0 60 130">${lantern().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`).join("")}
      <g transform="translate(60 170)">${couplePair(palettes.wedding)}</g>
      <rect x="20" y="452" width="380" height="28" rx="6" fill="#c99a6a"/>
      ${vine(line(24, 456, 396, 456, 18), 1.1, 9)}`);
  }

  function landscape() {
    let trees = "", rails = "", town = "";
    [[60, 1], [130, .75], [1340, .8], [1400, 1.05]].forEach(([x, s]) =>
      trees += `<path transform="translate(${x} 640) scale(${s})" d="M0 0C-38 -60 -24 -200 0 -260C24 -200 38 -60 0 0Z" fill="#5a6b4a"/>`);
    for (let x = 0; x <= 1440; x += 28) rails += `<path d="M${x} 640q-10 24 0 40q8 14 -2 30h16q-10-16-2-30q10-16 0-40Z" fill="#fbf1e2"/>`;
    for (let i = 0; i < 40; i++) town += `<rect x="${f(rnd(1260, 1080))}" y="${f(rnd(560, 520))}" width="${f(rnd(14, 7))}" height="${f(rnd(16, 9))}" fill="#fff0dc" opacity=".8"/>`;
    const urn = x => `<g transform="translate(${x} 640)"><path d="M-30 0h60l-10-14h-6q34-20 30-44h-88q-4 24 30 44h-6Z" fill="#e8d5b5"/>${vine([[-30, -70], [0, -90], [30, -70], [-14, -66], [16, -68], [0, -66]], 1.3, 16)}</g>`;
    return svg("0 0 1440 760", `
      <circle cx="1010" cy="420" r="90" fill="#fff3c9" opacity=".5"/><circle cx="1010" cy="420" r="34" fill="#fffbe8"/>
      <path d="M0 470L140 360L260 430L390 330L560 480L720 450L880 500L1080 390L1210 440L1330 340L1440 400V640H0Z" fill="#c59a9c" opacity=".55"/>
      <path d="M0 540L120 440L280 520L430 470L600 560L880 560L1040 500L1180 540L1320 450L1440 500V640H0Z" fill="#a9818a" opacity=".65"/>
      <rect y="548" width="1440" height="100" fill="#dcb7a6"/>
      <path d="M950 562h120M975 576h80M940 592h150M990 610h60" stroke="#fff3d6" stroke-width="3" stroke-linecap="round"/>
      ${town}${trees}
      <rect y="632" width="1440" height="14" fill="#fff6e8"/>${rails}<rect y="708" width="1440" height="52" fill="#efe0c8"/>
      ${urn(290)}${urn(1150)}`, 'preserveAspectRatio="xMidYMax slice"');
  }

  // ---- Ganesha (line art) ----
  const ganesha = (colour = "currentColor") => svg("0 0 120 140", `
    <g fill="none" stroke="${colour}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M48 24Q60 2 72 24M42 34Q60 20 78 34M38 45Q60 33 82 45"/>
      <path d="M40 52C14 38 2 66 14 84Q24 97 42 86"/><path d="M80 52C106 38 118 66 106 84Q96 97 78 86"/>
      <path d="M42 52Q40 76 52 84C64 96 58 112 46 114C34 116 30 102 40 100"/>
      <path d="M78 52Q80 74 70 84C82 100 70 128 46 128Q24 128 20 112"/>
      <path d="M48 62q5-5 10 0M66 62q4-4 9 0" stroke-width="3"/>
      <path d="M72 86q10 4 16-4" stroke-width="3.4"/>
    </g>
    <circle cx="60" cy="10" r="4" fill="${colour}"/><path d="M60 40q7 9 0 17q-7-8 0-17Z" fill="${colour}"/>`);

  function sealEdge(r = 92) {
    let d = "";
    for (let i = 0; i <= 120; i++) {
      const a = i / 120 * Math.PI * 2, k = r + Math.sin(a * 11) * 4 + Math.sin(a * 3) * 2;
      d += `${i ? "L" : "M"}${f(100 + Math.cos(a) * k)} ${f(100 + Math.sin(a) * k)}`;
    }
    return d + "Z";
  }
  const seal = inner => svg("0 0 200 200", `
    <defs><radialGradient id="wax" cx=".35" cy=".3"><stop offset="0" stop-color="#b0293a"/><stop offset=".65" stop-color="#7d0f20"/><stop offset="1" stop-color="#4d0612"/></radialGradient></defs>
    <path d="${sealEdge()}" fill="url(#wax)"/>
    <circle cx="100" cy="100" r="66" fill="none" stroke="#3e0410" stroke-width="7"/><circle cx="100" cy="100" r="61" fill="none" stroke="#e3bd72" stroke-width="2"/>
    ${inner}`);

  // ---- Jewelled portrait frame ----
  function frame() {
    let s = "";
    const ringOf = (n, fn) => { for (let i = 0; i < n; i++) s += `<g transform="rotate(${i * 360 / n} 150 150)">${fn(i)}</g>`; };
    ringOf(16, () => `<path d="M150 4C160 16 176 20 172 36C166 50 156 40 150 30C144 40 134 50 128 36C124 20 140 16 150 4Z" fill="#f3d588" stroke="#b08326" stroke-width="1.5"/>
      <path d="M150 17l6 8-6 9-6-9Z" fill="#fff" stroke="#9fb6c9"/>`);
    s += `<circle cx="150" cy="150" r="115" fill="none" stroke="#c99a3d" stroke-width="13"/><circle cx="150" cy="150" r="115" fill="none" stroke="#ffedb5" stroke-width="5"/>`;
    ringOf(48, () => `<circle cx="150" cy="27" r="4" fill="#fffaf0" stroke="#c99a3d"/>`);
    s += `<circle cx="150" cy="150" r="106" fill="none" stroke="#b08326" stroke-width="2"/>`;
    return svg("0 0 300 300", s);
  }

  // ---- Envelope flap edges ----
  const folds = () => svg("0 0 100 100", `
    <g fill="none" vector-effect="non-scaling-stroke">
      <path d="M0 0L50 45L100 0M0 100L50 45L100 100" stroke="#b9a988" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
      <path d="M0 0L50 45L100 0M0 100L50 45L100 100" stroke="#fff" stroke-width="1" transform="translate(0 -.3)" vector-effect="non-scaling-stroke"/>
    </g>`, 'preserveAspectRatio="none"');

  // ---- Embossed envelope decoration ----
  function rose(x, y, s) {
    let p = "";
    for (let ring = 0; ring < 3; ring++) {
      const n = 7 - ring, r = 34 - ring * 10;
      for (let i = 0; i < n; i++) p += `<path transform="rotate(${i * 360 / n + ring * 28})" d="M0 0C${-r * .8} ${-r * .3} ${-r * .7} ${-r * 1.1} 0 ${-r}C${r * .7} ${-r * 1.1} ${r * .8} ${-r * .3} 0 0Z"/>`;
    }
    return `<g transform="translate(${x} ${y}) scale(${s})">${p}<path d="M-6 0a6 6 0 1 1 8 6a10 10 0 0 1-12-10" fill="none"/></g>`;
  }
  function floralPanel() {
    let s = `<path d="M30 640C70 520 20 440 50 340S100 180 50 20M45 420C80 390 90 350 130 330M48 250C90 230 100 190 135 170" fill="none" stroke-width="4"/>`;
    [[45, 560], [32, 500], [40, 440], [38, 380], [55, 310], [70, 240], [76, 170], [66, 100], [52, 40], [92, 372], [122, 334], [96, 208], [126, 176]].forEach(([x, y]) => {
      s += leaf(x, y, rnd(42, 30), rnd(-15, -55), "") + leaf(x, y + 10, rnd(36, 24), rnd(215, 180), "");
      s += `<path d="M${x} ${y}q14 -26 30 -30" fill="none" stroke-width="2"/><circle cx="${x + 30}" cy="${y - 30}" r="6"/><circle cx="${x + 18}" cy="${y - 33}" r="4.5"/>`;
    });
    s += rose(78, 300, 1.25) + rose(52, 620, 1.5) + rose(58, 110, .75);
    return svg("0 0 170 660", `<g class="emboss">${s.replace(/fill=""/g, "")}</g>`, 'preserveAspectRatio="xMinYMid slice"');
  }

  return { frame, folds, corner, lantern, dove, mandap, landscape, ganesha, seal, floralPanel, eventArt, portrait };
})();
