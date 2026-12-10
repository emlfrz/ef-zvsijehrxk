/* Page Parcours : frise en barres (2021–2027), timeline filtrable, outils. */
{
const { $, $$, esc, reveal } = UI;
const TYPES = { formation: "Formation", experience: "Expérience", certif: "Certification" };

/* Barres de la frise : dates approximatives en années décimales, liées aux entrées de PARCOURS (index). */
const BARS = [
  { row: 0, from: 2021.7, to: 2024.5, label: "Bac STI2D SIN", col: "#8b5cf6", ev: 5 },
  { row: 0, from: 2024.7, to: 2027.5, label: "BUT R&T", col: "#8b5cf6", ev: 1 },
  { row: 1, from: 2026.25, to: 2026.42, label: "Stage Métropole de Lyon", col: "#22e5ff", ev: 3 },
  { row: 1, from: 2026.42, to: 2026.58, label: "CDD Baie Plast", col: "#22e5ff", ev: 2 },
  { row: 2, from: 2027.2, to: 2027.5, label: "Stage de fin de BUT", col: "#3cffa0", ev: 0 }
];
const ROWS = ["Formation", "Expériences", "À venir"];
const fig = $("#gFig"), gsvg = $("#gSvg");
let gOn = null;
function drawGantt() {
  const W = fig.clientWidth, H = fig.clientHeight, narrow = W < 560, left = narrow ? 8 : 110, right = 16, top = 30, rowH = (H - top - 30) / ROWS.length;
  const x = y => left + (y - 2021.5) / (2027.6 - 2021.5) * (W - left - right);
  let h = "";
  for (let y = 2022; y <= 2027; y++) h += `<line x1="${x(y)}" y1="${top - 8}" x2="${x(y)}" y2="${H - 24}" stroke="rgba(120,160,255,.12)"/><text x="${x(y)}" y="${H - 6}" text-anchor="middle" font-size="12" fill="#8d98b8" font-family="JetBrains Mono, monospace">${narrow ? "'" + String(y).slice(2) : y}</text>`;
  ROWS.forEach((r, i) => { if (!narrow) h += `<text x="0" y="${top + i * rowH + rowH / 2 + 4}" font-size="13" fill="#8d98b8">${r}</text>`; });
  const now = new Date(), yNow = now.getFullYear() + now.getMonth() / 12;
  h += `<line x1="${x(yNow)}" y1="${top - 14}" x2="${x(yNow)}" y2="${H - 24}" stroke="#ffb547" stroke-dasharray="3 4"/><text x="${x(yNow)}" y="${top - 18}" text-anchor="middle" font-size="11" fill="#ffb547" font-family="JetBrains Mono, monospace">aujourd'hui</text>`;
  BARS.forEach((b, i) => {
    const bx = x(b.from), bw = Math.max(8, x(b.to) - bx), by = top + b.row * rowH + rowH * .22, bh = rowH * .56;
    const fits = bw > b.label.length * 7 + 16;
    h += `<g class="gb${gOn === i ? " on" : ""}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(b.label)}" style="color:${b.col}">
      <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" fill="${b.col}" fill-opacity="${gOn === i ? .45 : .22}" stroke="${b.col}" stroke-width="1.5"/>
      ${fits ? `<text x="${bx + 10}" y="${by + bh / 2 + 4}" font-size="13" font-weight="600" fill="#e6ecff">${esc(b.label)}</text>` : ""}</g>`;
  });
  gsvg.innerHTML = h;
  $$(".gb", gsvg).forEach(g => {
    const i = +g.dataset.i;
    g.addEventListener("pointerenter", () => tipFor(i)); g.addEventListener("focus", () => tipFor(i));
    g.addEventListener("click", () => jump(i)); g.addEventListener("keydown", e => { if (e.key === "Enter") jump(i); });
  });
}
function tipFor(i) {
  const e = PARCOURS[BARS[i].ev];
  $("#gTip").innerHTML = `<b>${esc(e.title)}</b> — ${esc(e.when)} · ${esc(e.where)}`;
  if (gOn !== i) { gOn = i; drawGantt(); }
}
function jump(i) {
  tipFor(i);
  const el = $(`.ev[data-i="${BARS[i].ev}"]`); if (!el) return;
  $$("#filters .chip")[0].click();
  el.scrollIntoView({ behavior: UI.reduce ? "auto" : "smooth", block: "center" });
  el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600);
}
const gRO = new ResizeObserver(drawGantt); gRO.observe(fig);

/* Timeline */
$("#filters").innerHTML = [["all", "Tout"], ["formation", "Formation"], ["experience", "Expériences"], ["certif", "Certifications"]].map(([k, l], i) => `<button class="chip" data-t="${k}" aria-pressed="${i === 0}">${l}</button>`).join("");
$("#tl").insertAdjacentHTML("beforeend", PARCOURS.map((e, i) => `
  <article class="ev panel reveal${e.next ? " next" : ""}" data-t="${e.type}" data-i="${i}">
    <span class="type">${TYPES[e.type]}</span>
    <span class="when">${esc(e.when)}</span><h3>${esc(e.title)}</h3><span class="where">${esc(e.where)}</span>
    ${e.items ? `<ul>${e.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  </article>`).join(""));
$$("#filters .chip").forEach(b => b.addEventListener("click", () => {
  $$("#filters .chip").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$("#tl .ev").forEach(ev => ev.classList.toggle("hide", b.dataset.t !== "all" && ev.dataset.t !== b.dataset.t));
  onScroll();
}));
$("#skills").innerHTML = SKILLS.map(g => `<div class="sk panel tilt"><h3>${esc(g.t)}</h3><div class="tags">${g.s.map(s => `<span>${esc(s)}</span>`).join("")}</div></div>`).join("");
function onScroll() {
  const r = $("#tl").getBoundingClientRect();
  const f = Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height));
  $("#fill").style.height = (f * (r.height - 16)) + "px";
}
addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll);
onScroll(); reveal();
}
