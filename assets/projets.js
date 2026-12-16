/* Page SAÉ & projets : filtres, cartes, fiche d'analyse, cycle réflexif. Lien direct : projets.html#sae502 */
{
const { $, $$, esc, todo, reveal, fx } = UI;
const cById = Object.fromEntries(COMPETENCES.map(c => [c.id, c]));
const sById = Object.fromEntries(SAE.map(s => [s.id, s]));

/* ---- Filtres + cartes ---- */
let filt = "all";
$("#filters").innerHTML = [["all", "Toutes"], ...COMPETENCES.map(c => [c.id, `${c.code} · ${c.short}`])].map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filt}">${esc(l)}</button>`).join("");
$$("#filters .chip").forEach(b => b.addEventListener("click", () => {
  filt = b.dataset.f;
  $$("#filters .chip").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$("#grid .card").forEach(c => c.classList.toggle("dim", filt !== "all" && !sById[c.dataset.s].comps.includes(filt)));
}));
$("#grid").innerHTML = SAE.map((s, i) => `
  <button class="card panel tilt reveal" data-s="${s.id}" style="transition-delay:${i * 60}ms">
    <span class="big" aria-hidden="true">${esc(s.code.replace(/\D/g, "") || "◆")}</span>
    <div class="meta"><b>${esc(s.code)}</b><span>${esc(s.date)}</span></div>
    <span class="status">✓ Livré</span>
    <h3>${esc(s.title)}</h3><p>${esc(s.pitch)}</p>
    <div class="tags">${s.tags.map(t => `<span>${esc(t)}</span>`).join("")}</div>
    <div class="meta"><span class="cs">${s.comps.map(c => `<i>${cById[c].code}</i>`).join("")}</span><span class="more">Ouvrir la fiche →</span></div>
  </button>`).join("");
$$("#grid .card").forEach(c => c.addEventListener("click", () => openSae(c.dataset.s)));

/* ---- Fiche détaillée ---- */
const STEPS = [["depart", "Situation de départ"], ["actions", "Ce que j'ai fait"], ["difficulte", "Difficulté rencontrée"], ["solution", "Solution retenue"], ["retiens", "Ce que j'en retiens"]];
const modal = $("#modal"), sheet = $("#sheet");
let lastFocus;
function openSae(id) {
  const s = sById[id]; if (!s) return;
  if (!modal.classList.contains("open")) lastFocus = document.activeElement;
  const k = SAE.indexOf(s), prev = SAE[(k - 1 + SAE.length) % SAE.length], next = SAE[(k + 1) % SAE.length];
  sheet.innerHTML = `
    <header><div><p class="eyebrow">${esc(s.code)} · ${esc(s.date)}</p><h3 id="mTitle">${esc(s.title)}</h3></div>
      <button class="x-btn" id="mClose" aria-label="Fermer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
    <p class="lead">${esc(s.pitch)}</p>
    <div class="steps">
      <div class="step"><b>// équipe</b><p>${esc(s.team)}</p></div>
      <div class="step"><b>// mon rôle</b>${s.role ? `<p>${esc(s.role)}</p>` : todo("mon rôle précis dans le groupe")}</div>
      ${STEPS.map(([f, l]) => `<div class="step"><b>// ${l.toLowerCase()}</b>${s.analyse[f] ? `<p>${esc(s.analyse[f])}</p>` : todo(l.toLowerCase())}</div>`).join("")}
      <div class="step"><b>// compétences</b><div class="pchips">${s.comps.map(c => `<a href="competences.html#${c}">${cById[c].code} · ${esc(cById[c].short)}</a>`).join("")}</div></div>
      <div class="step"><b>// preuves</b>${s.preuves.length ? `<div class="proofs">${s.preuves.map(p => `<button type="button" class="proof" data-img="${esc(p.href)}" data-cap="${esc(p.label)}"><img src="${esc(p.href)}" alt="${esc(p.label)}" loading="lazy"><span>${esc(p.label)}</span></button>`).join("")}</div>` : todo("captures, schémas, extraits de configuration, livrables ou vidéo de démo")}</div>
    </div>
    <div class="nav-sae"><button class="btn ghost" data-go="${prev.id}">← ${esc(prev.code)}</button><button class="btn ghost" data-go="${next.id}">${esc(next.code)} →</button></div>`;
  modal.classList.add("open"); document.body.style.overflow = "hidden";
  history.replaceState(null, "", "#" + id);
  $("#mClose").addEventListener("click", closeSae);
  $$("[data-go]", sheet).forEach(b => b.addEventListener("click", () => { openSae(b.dataset.go); sheet.scrollTop = 0; }));
  $$(".proof", sheet).forEach(b => b.addEventListener("click", () => openProof(b.dataset.img, b.dataset.cap)));
  fx(sheet);
  $("#mClose").focus();
}
function closeSae() {
  modal.classList.remove("open"); document.body.style.overflow = "";
  history.replaceState(null, "", location.pathname.split("/").pop());
  lastFocus?.focus?.({ preventScroll: true });
}
modal.addEventListener("click", e => { if (e.target === modal) closeSae(); });
/* ---- Visionneuse des preuves (reste dans la page) ---- */
document.body.insertAdjacentHTML("beforeend", `<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Preuve"><figure><img id="lbImg" alt=""><figcaption id="lbCap"></figcaption></figure><button class="x-btn" id="lbClose" aria-label="Fermer la preuve"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`);
const lb = $("#lb");
function openProof(src, cap) { $("#lbImg").src = src; $("#lbImg").alt = cap; $("#lbCap").textContent = cap; lb.classList.add("open"); $("#lbClose").focus(); }
function closeProof() { lb.classList.remove("open"); }
$("#lbClose").addEventListener("click", closeProof);
lb.addEventListener("click", e => { if (e.target === lb) closeProof(); });
document.addEventListener("keydown", e => {
  if (lb.classList.contains("open")) { if (e.key === "Escape") { e.stopImmediatePropagation(); closeProof(); } return; }
  if (!modal.classList.contains("open")) return;
  if (e.key === "Escape") closeSae();
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const k = SAE.findIndex(s => location.hash === "#" + s.id); if (k >= 0) openSae(SAE[(k + (e.key === "ArrowRight" ? 1 : -1) + SAE.length) % SAE.length].id); }
});
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (sById[h]) openSae(h); });
if (sById[location.hash.slice(1)]) setTimeout(() => openSae(location.hash.slice(1)), 350);

/* ---- Cycle d'analyse réflexive ---- */
const CYCLE = [
  { t: "Poser les faits", q: "Quel était le problème, la situation de départ ?", h: "Décrire le contexte sans jugement : le besoin, les contraintes, mon rôle dans l'équipe." },
  { t: "Agir", q: "Qu'ai-je fait concrètement ?", h: "Les choix techniques, les outils, l'organisation. Ce qui est vérifiable par quelqu'un d'extérieur." },
  { t: "Analyser", q: "Qu'est-ce qui a résisté, et pourquoi ?", h: "La difficulté principale, les options envisagées, la solution retenue et sa justification." },
  { t: "Conclure", q: "Ai-je répondu au problème de départ ?", h: "Un retour sur la problématique et les résultats obtenus, avec leurs limites." },
  { t: "Transférer", q: "Que ferai-je autrement la prochaine fois ?", h: "Ce que j'en retiens pour un futur projet ou en entreprise : une ouverture." }
];
let cs = 0;
function drawCycle() {
  const cx = 200, cy = 200, R = 135;
  let h = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(26,34,48,.18)" stroke-width="2"/>
  <path id="arc" d="M ${cx} ${cy - R} A ${R} ${R} 0 1 1 ${cx - .1} ${cy - R}" fill="none"/>`;
  if (!UI.reduce) h += `<circle r="5" fill="#6d4fd1" style=""><animateMotion dur="8s" repeatCount="indefinite"><mpath href="#arc"/></animateMotion></circle>`;
  h += `<text x="${cx}" y="${cy - 6}" text-anchor="middle" font-family="Inter, Inter, sans-serif" font-size="20" font-weight="600" fill="#1a2230">Démarche</text>
  <text x="${cx}" y="${cy + 18}" text-anchor="middle" font-size="13" fill="#556072">réflexive</text>`;
  CYCLE.forEach((c, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / CYCLE.length, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    const lx = cx + (R + 46) * Math.cos(a), ly = cy + (R + 46) * Math.sin(a);
    h += `<g class="cn${i === cs ? " on" : ""}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(c.t)}">
      <circle cx="${x}" cy="${y}" r="24" fill="#ffffff" stroke="#2457d6" stroke-width="2"/>
      <text class="l" x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#2457d6">${i + 1}</text>
      <text x="${lx}" y="${ly + 5}" text-anchor="middle" font-size="13" font-weight="600" fill="#1a2230">${esc(c.t)}</text></g>`;
  });
  $("#cyc").innerHTML = h;
  $$(".cn").forEach(g => {
    g.addEventListener("click", () => { cs = +g.dataset.i; drawCycle(); });
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cs = +g.dataset.i; drawCycle(); $(`.cn[data-i="${cs}"]`).focus(); } });
  });
  const c = CYCLE[cs];
  $("#mtext").innerHTML = `<p class="eyebrow">// étape ${cs + 1} sur 5 — la méthode de chaque fiche</p><h3>${esc(c.t)}</h3><p class="q">${esc(c.q)}</p><p class="h">${esc(c.h)}</p>
    <div style="display:flex;gap:8px;margin-top:6px"><button class="btn ghost" id="cPrev">← Précédente</button><button class="btn" id="cNext">Suivante →</button></div>`;
  $("#cPrev").addEventListener("click", () => { cs = (cs + 4) % 5; drawCycle(); });
  $("#cNext").addEventListener("click", () => { cs = (cs + 1) % 5; drawCycle(); });
  fx($("#mtext"));
}
drawCycle();
reveal();
}
