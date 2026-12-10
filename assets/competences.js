/* Page Compétences : onglets, panneau, radar, matrice. Lien direct : competences.html#c3 */
{
const { $, $$, esc, todo, reveal } = UI;
const byId = Object.fromEntries(COMPETENCES.map(c => [c.id, c]));
const LEVELS = [["renforcer", "À renforcer"], ["en cours", "En cours"], ["acquis", "Acquis"]];
let cur = byId[location.hash.slice(1)] ? location.hash.slice(1) : "c1";

$("#tabs").innerHTML = COMPETENCES.map(c => `<button class="tab" role="tab" id="tab-${c.id}" data-c="${c.id}" aria-controls="cpanel"><b>${c.code}</b><span>${esc(c.short)}<small>${esc(c.name)}</small></span></button>`).join("");
$$("#tabs .tab").forEach(t => t.addEventListener("click", () => select(t.dataset.c, true)));
$("#tabs").addEventListener("keydown", e => {
  if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  const i = COMPETENCES.findIndex(c => c.id === cur), d = /Down|Right/.test(e.key) ? 1 : -1;
  const n = COMPETENCES[(i + d + COMPETENCES.length) % COMPETENCES.length].id;
  select(n, true); $("#tab-" + n).focus();
});

function select(id, push) {
  cur = id;
  const c = byId[id], proofs = SAE.filter(s => s.comps.includes(id));
  $$("#tabs .tab").forEach(t => { const on = t.dataset.c === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
  const p = $("#cpanel");
  p.style.animation = "none"; void p.offsetWidth; p.style.animation = "";
  p.setAttribute("aria-labelledby", "tab-" + id);
  p.innerHTML = `
    <div><p class="eyebrow">Compétence ${c.code}</p><h2 style="margin-top:8px">${esc(c.name)}</h2><p class="act">${esc(c.act)}</p></div>
    <div><div class="sub">// composantes essentielles (critères qualité)</div><ul class="ce">${c.ce.map((x, i) => `<li><i>${String(i + 1).padStart(2, "0")}</i>${esc(x)}</li>`).join("")}</ul></div>
    <div><div class="sub">// démontrée dans</div>${proofs.length ? `<div class="proofs">${proofs.map(s => `<a href="projets.html#${s.id}">◆ ${esc(s.code)} · ${esc(s.title)}</a>`).join("")}</div>` : todo("aucune SAÉ reliée pour l'instant")}</div>
    <div><div class="sub">// mon auto-positionnement</div><div class="levels">${LEVELS.map(([k, l]) => `<span class="${c.auto === k ? "on" : ""}">${l}</span>`).join("")}</div>${c.auto ? "" : todo("mon niveau sur cette compétence et sa justification")}</div>`;
  $$("#matrix [data-col]").forEach(td => td.classList.toggle("hl", td.dataset.col === id));
  drawRadar();
  if (push) history.replaceState(null, "", "#" + id);
}
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (byId[h]) select(h); });

$("#matrix").innerHTML = `<thead><tr><th scope="col">SAÉ / expérience</th>${COMPETENCES.map(c => `<th scope="col" data-col="${c.id}" title="${esc(c.name)}">${c.code}</th>`).join("")}</tr></thead>
<tbody>${SAE.map(s => `<tr><td><a href="projets.html#${s.id}"><b>${esc(s.code)}</b> · ${esc(s.title)}</a></td>${COMPETENCES.map(c => `<td data-col="${c.id}"><span class="dot${s.comps.includes(c.id) ? "" : " off"}" aria-label="${s.comps.includes(c.id) ? "mobilisée" : "non mobilisée"}"></span></td>`).join("")}</tr>`).join("")}</tbody>`;

/* ---- Radar dessiné à la taille réelle ---- */
const rsvg = $("#radar"), fig = $("#radarFig");
function drawRadar() {
  const W = fig.clientWidth, H = fig.clientHeight, cx = W / 2, cy = H / 2 + 6, R = Math.min(W, H) / 2 - 46;
  const n = COMPETENCES.length, max = Math.max(...COMPETENCES.map(c => SAE.filter(s => s.comps.includes(c.id)).length), 1);
  const pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  let h = "";
  for (let k = 1; k <= max; k++) h += `<polygon points="${COMPETENCES.map((_, i) => pt(i, R * k / max).join(",")).join(" ")}" fill="none" stroke="rgba(120,160,255,.14)"/>`;
  const vals = COMPETENCES.map((c, i) => pt(i, R * SAE.filter(s => s.comps.includes(c.id)).length / max));
  h += `<polygon points="${vals.map(p => p.join(",")).join(" ")}" fill="rgba(34,229,255,.15)" stroke="#22e5ff" stroke-width="2" style="filter:drop-shadow(0 0 8px rgba(34,229,255,.6))"/>`;
  COMPETENCES.forEach((c, i) => {
    const [x, y] = pt(i, R), [lx, ly] = pt(i, R + 26), cnt = SAE.filter(s => s.comps.includes(c.id)).length, on = c.id === cur;
    h += `<g class="ax" data-c="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)} : ${cnt} preuves"><line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(120,160,255,.2)"/>
      <circle cx="${vals[i][0]}" cy="${vals[i][1]}" r="${on ? 7 : 5}" fill="${on ? "#22e5ff" : "#0a1022"}" stroke="#22e5ff" stroke-width="2"/>
      <circle cx="${lx}" cy="${ly}" r="24" fill="transparent"/>
      <text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="13" font-weight="600" fill="${on ? "#22e5ff" : "#e6ecff"}">${c.code} · ${cnt}</text></g>`;
  });
  rsvg.innerHTML = h;
  $$(".ax", rsvg).forEach(g => {
    g.addEventListener("click", () => select(g.dataset.c, true));
    g.addEventListener("keydown", e => { if (e.key === "Enter") select(g.dataset.c, true); });
  });
}
const radarRO = new ResizeObserver(drawRadar);
radarRO.observe(fig);


/* ---- Détail compétence par compétence ---- */
$("#dnav").innerHTML = COMPETENCES.map(c => `<a href="#d-${c.id}" data-c="${c.id}"><b>${c.code}</b>${esc(c.short)}</a>`).join("");
$$("#dnav a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); $("#d-" + a.dataset.c).scrollIntoView({ behavior: UI.reduce ? "auto" : "smooth" }); }));
const sel = {};
function gauge(n, max) {
  const R = 34, C = 2 * Math.PI * R, gap = 6, seg = C / max - gap;
  let h = `<svg viewBox="0 0 84 84" aria-hidden="true"><g transform="rotate(-90 42 42)">`;
  for (let k = 0; k < max; k++) h += `<circle cx="42" cy="42" r="${R}" fill="none" stroke="${k < n ? "#22e5ff" : "rgba(120,160,255,.18)"}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${seg} ${C - seg}" stroke-dashoffset="${-k * (seg + gap)}" ${k < n ? 'style="filter:drop-shadow(0 0 5px #22e5ff)"' : ""}/>`;
  return h + `</g><text x="42" y="48" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-size="20" font-weight="600" fill="#e6ecff">N${n}</text></svg>`;
}
function detail(c) {
  const d = COMP_DETAIL[c.id]; if (!d) return "";
  const k = sel[c.id] ?? d.cible - 1, first = d.niveaux.length === 3 ? 1 : 2;
  return `<article class="cd panel reveal" id="d-${c.id}">
    <div class="cd-head"><span class="cd-code">${c.code}</span>
      <div><h3>${esc(c.name)}</h3><p class="ref"><b>Intitulé du référentiel :</b> ${esc(d.ref)}</p></div>
      <div class="gauge">${gauge(d.cible, d.niveaux.length)}<span>niveau visé<br>en fin de BUT 3</span></div></div>
    <div class="cd-body">
      <div>
        <div class="sub">// les niveaux — cliquez pour voir les apprentissages critiques</div>
        <div class="ladder" role="group" aria-label="Niveaux de ${esc(c.code)}">${d.niveaux.map((n, i) => `<button class="rung" data-c="${c.id}" data-k="${i}" aria-pressed="${i === k}"><i>N${i + 1}</i><span><b>${esc(n.t)}</b><small>${n.ac.length} apprentissages critiques</small></span><em class="${i + 1 === d.cible ? "t" : "p"}">${i + 1 === d.cible ? "visé en BUT 3" : "BUT " + (first + i)}</em></button>`).join("")}</div>
        <ul class="acs" id="acs-${c.id}" aria-live="polite">${d.niveaux[k].ac.map((a, j) => `<li style="animation-delay:${j * 40}ms"><span>AC${j + 1}</span>${esc(a)}</li>`).join("")}</ul>
      </div>
      <div style="display:grid;gap:18px;align-content:start">
        <div><div class="sub">// situations professionnelles</div><div class="sits">${d.situations.map(x => `<span>${esc(x)}</span>`).join("")}</div></div>
        <div><div class="sub">// mes preuves</div><div class="prv">${d.preuves.map(p => p.sae ? `<a class="pv" href="projets.html#${p.sae}"><b>${esc(p.t)}</b><span>${esc(p.d)}</span><small>Voir la fiche ${esc((SAE.find(s => s.id === p.sae) || {}).code || "")} →</small></a>` : `<div class="pv"><b>${esc(p.t)}</b><span>${esc(p.d)}</span></div>`).join("")}</div></div>
        <div><div class="sub">// mon bilan</div>${d.bilan ? `<p>${esc(d.bilan)}</p>` : todo("ce qui est acquis et ce qu'il me reste à démontrer sur cette compétence")}</div>
      </div>
    </div>
  </article>`;
}
$("#details").innerHTML = COMPETENCES.map(detail).join("");
$("#details").addEventListener("click", e => {
  const b = e.target.closest(".rung"); if (!b) return;
  const id = b.dataset.c, k = +b.dataset.k; sel[id] = k;
  $$(`.rung[data-c="${id}"]`).forEach(x => x.setAttribute("aria-pressed", x === b));
  $("#acs-" + id).innerHTML = COMP_DETAIL[id].niveaux[k].ac.map((a, j) => `<li style="animation-delay:${j * 40}ms"><span>AC${j + 1}</span>${esc(a)}</li>`).join("");
});
const dObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$("#dnav a").forEach(a => a.classList.toggle("on", "d-" + a.dataset.c === e.target.id)); }), { rootMargin: "-35% 0px -55% 0px" });
$$(".cd").forEach(el => dObs.observe(el));

select(cur);
if (location.hash) setTimeout(() => $("#tabs").scrollIntoView({ block: "start" }), 450);
reveal();
}
