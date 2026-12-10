/* Page Passions : cartes, textes, et une scène interactive par passion. */
{
const { $, $$, esc, todo, reveal, reduce } = UI;
const byId = Object.fromEntries(PASSIONS.map(p => [p.id, p]));
const ICO = {
  sport: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M12 3v4l-4 3 1.5 5h5L16 10l-4-3M3.5 10 8 10M20.5 10H16M9.5 15 7 19.5M14.5 15l2.5 4.5" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  jeux: '<path d="M6 8h12a4 4 0 0 1 4 4l-1 4a3 3 0 0 1-5 1l-2-2h-4l-2 2a3 3 0 0 1-5-1l-1-4a4 4 0 0 1 4-4zM7 11v4M5 13h4M15.5 12h.01M18 14h.01" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  tech: '<path d="M4 5h16v11H4zM2 19h20M9 9l-2 2 2 2M15 9l2 2-2 2M13 8l-2 6" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  montagne: '<path d="M2 20 9 7l4 6 3-4 6 11z M7.5 10l1.5 1.5L10.5 10" fill="none" stroke="currentColor" stroke-width="1.2"/>'
};
$("#pick").innerHTML = PASSIONS.map((p, i) => `<a class="pc panel tilt reveal" href="#${p.id}" style="--c:${p.col}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[p.id]}</svg><span class="n">0${i + 1} /</span><h3>${esc(p.title)}</h3><small>${esc(p.tag)}</small></a>`).join("");
$$("#pick a").forEach(a => a.addEventListener("click", e => { e.preventDefault(); $(a.getAttribute("href")).scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }));
$$(".txt[data-p]").forEach((el, i) => {
  const p = byId[el.dataset.p], words = p.title.split(" "), last = words.pop();
  el.innerHTML = `<span class="k">0${i + 1} / passion</span><h2>${esc(words.join(" "))} <span>${esc(last)}</span></h2><span class="tag">${esc(p.tag)}</span><p>${esc(p.intro)}</p>
    <div><p class="gl" style="margin-bottom:8px">// ce que ça m'apporte en entreprise</p><ul class="gains">${p.gains.map(g => `<li>${esc(g)}</li>`).join("")}</ul></div>
    ${p.details ? `<p>${esc(p.details)}</p>` : todo(p.id === "sport" ? "mon club, mon poste, depuis combien de temps je joue" : p.id === "jeux" ? "mes jeux préférés et ce que j'y aime" : p.id === "tech" ? "mes projets perso à montrer (liens GitHub)" : "mes sorties ou massifs préférés")}`;
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };

/* ================= Sport : terrain et action collective ================= */
const SP = {
  hand: { label: "Handball", players: [[.12, .5], [.3, .22], [.34, .78], [.55, .38], [.7, .65]], opp: [[.62, .22], [.8, .45], [.78, .78], [.9, .3]] },
  foot: { label: "Football", players: [[.1, .5], [.28, .3], [.32, .72], [.52, .5], [.72, .26]], opp: [[.6, .7], [.78, .5], [.84, .3], [.85, .72]] }
};
const VALUES = [
  ["Placement", "Être au bon endroit au bon moment : en projet, c'est connaître son rôle et celui des autres."],
  ["Communication", "Annoncer, demander le ballon, prévenir d'un danger : un point d'avancement régulier évite bien des erreurs."],
  ["Confiance", "Faire la passe, c'est faire confiance. En équipe projet, c'est savoir déléguer une tâche."],
  ["Réactivité", "S'adapter quand l'adversaire change de tactique, comme quand un besoin client évolue."],
  ["Esprit collectif", "Le but compte pour toute l'équipe. Un livrable réussi aussi."]
];
let sport = "hand", ball = null, spBusy = false, spSel = -1;
$("#spCtl").innerHTML = Object.entries(SP).map(([k, s]) => `<button class="chip" data-s="${k}" aria-pressed="${k === sport}">${s.label}</button>`).join("") + `<button class="btn primary" id="spGo" style="margin-left:auto">▶ Lancer une action</button>`;
$$("#spCtl [data-s]").forEach(b => b.addEventListener("click", () => { if (spBusy) return; sport = b.dataset.s; $$("#spCtl [data-s]").forEach(x => x.setAttribute("aria-pressed", x === b)); spSel = -1; ball = null; drawSport(); }));
const spFig = $("#spFig"), spSvg = $("#spSvg");
function drawSport() {
  const W = spFig.clientWidth, H = spFig.clientHeight; if (!W) return;
  const s = SP[sport], m = 16, fw = W - 2 * m, fh = H - 2 * m, X = x => m + x * fw, Y = y => m + y * fh;
  let h = `<rect x="${m}" y="${m}" width="${fw}" height="${fh}" rx="10" fill="rgba(60,255,160,.05)" stroke="rgba(60,255,160,.45)" stroke-width="1.5"/>
    <line x1="${W / 2}" y1="${m}" x2="${W / 2}" y2="${H - m}" stroke="rgba(60,255,160,.35)"/>`;
  if (sport === "foot") h += `<circle cx="${W / 2}" cy="${H / 2}" r="${fh * .16}" fill="none" stroke="rgba(60,255,160,.35)"/>
    <rect x="${m}" y="${Y(.25)}" width="${fw * .13}" height="${fh * .5}" fill="none" stroke="rgba(60,255,160,.35)"/><rect x="${W - m - fw * .13}" y="${Y(.25)}" width="${fw * .13}" height="${fh * .5}" fill="none" stroke="rgba(60,255,160,.35)"/>`;
  else { const r1 = fh * .36, r2 = fh * .5; h += `<path d="M${W - m} ${H / 2 - r1} A ${r1} ${r1} 0 0 0 ${W - m} ${H / 2 + r1}" fill="rgba(60,255,160,.06)" stroke="rgba(60,255,160,.45)"/><path d="M${W - m} ${H / 2 - r2} A ${r2} ${r2} 0 0 0 ${W - m} ${H / 2 + r2}" fill="none" stroke="rgba(60,255,160,.3)" stroke-dasharray="6 6"/>
    <path d="M${m} ${H / 2 - r1} A ${r1} ${r1} 0 0 1 ${m} ${H / 2 + r1}" fill="none" stroke="rgba(60,255,160,.35)"/>`; }
  h += `<rect x="${W - m - 4}" y="${H / 2 - fh * .1}" width="8" height="${fh * .2}" rx="2" fill="#e6ecff"/>`;
  s.opp.forEach(([x, y]) => { h += `<circle cx="${X(x)}" cy="${Y(y)}" r="11" fill="rgba(255,77,109,.15)" stroke="rgba(255,77,109,.6)"/>`; });
  s.players.forEach(([x, y], i) => {
    const on = i === spSel;
    h += `<g class="hit" data-i="${i}" tabindex="0" role="button" aria-label="${VALUES[i][0]}"><circle cx="${X(x)}" cy="${Y(y)}" r="22" fill="transparent"/><circle cx="${X(x)}" cy="${Y(y)}" r="${on ? 16 : 13}" fill="${on ? "#3cffa0" : "#0a1a14"}" stroke="#3cffa0" stroke-width="2" style="filter:drop-shadow(0 0 ${on ? 12 : 5}px #3cffa0)"/>
      <text x="${X(x)}" y="${Y(y) + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="${on ? "#02150c" : "#3cffa0"}">${i + 1}</text>
      ${W > 420 ? `<text x="${X(x)}" y="${Y(y) + 32}" text-anchor="middle" font-size="12" font-weight="600" fill="#e6ecff" style="paint-order:stroke;stroke:#04070f;stroke-width:3px">${VALUES[i][0]}</text>` : ""}</g>`;
  });
  if (ball) h += `<circle cx="${ball.x}" cy="${ball.y}" r="7" fill="#fff" style="filter:drop-shadow(0 0 8px #fff)"/>`;
  spSvg.innerHTML = h;
  $$(".hit", spSvg).forEach(g => { const f = () => { if (spBusy) return; showVal(+g.dataset.i); }; g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter") f(); }); });
}
function showVal(i) { spSel = i; $("#spOut").innerHTML = `<b>${VALUES[i][0]}.</b> ${esc(VALUES[i][1])}`; drawSport(); }
const spRO = new ResizeObserver(drawSport); spRO.observe(spFig);
async function pass(a, b, dur) {
  const st = performance.now();
  await new Promise(res => { const f = t => { const k = Math.min(1, (t - st) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; ball = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - Math.sin(k * Math.PI) * 18 }; drawSport(); k < 1 ? requestAnimationFrame(f) : res(); }; requestAnimationFrame(f); });
}
$("#spGo").addEventListener("click", async () => {
  if (spBusy) return; spBusy = true; $("#spGo").disabled = true;
  const W = spFig.clientWidth, H = spFig.clientHeight, m = 16, P = SP[sport].players.map(([x, y]) => ({ x: m + x * (W - 2 * m), y: m + y * (H - 2 * m) }));
  const order = [0, 1, 3, 2, 4];
  for (let k = 0; k < order.length; k++) {
    showVal(order[k]);
    if (k < order.length - 1) await pass(P[order[k]], P[order[k + 1]], reduce ? 50 : 650); else { await sleep(reduce ? 50 : 500); await pass(P[order[k]], { x: W - m - 4, y: H / 2 }, reduce ? 50 : 450); }
  }
  $("#spOut").innerHTML = `<b>But !</b> Cinq joueurs, cinq qualités : aucun n'aurait marqué seul.`;
  await sleep(1400); ball = null; spSel = -1; drawSport(); spBusy = false; $("#spGo").disabled = false;
});

/* ================= Jeux vidéo : latence et validation serveur ================= */
const jFig = $("#jFig"), jSvg = $("#jSvg");
let lat = 30, shots = 0, loc = 0, srv = 0, fx = [], jT0 = performance.now();
const tx = t => { const W = jFig.clientWidth; return W / 2 + Math.sin(t / 520) * (W / 2 - 50); };
$("#lat").addEventListener("input", e => { lat = +e.target.value; $("#latV").textContent = lat + " ms"; });
function shoot() {
  const now = performance.now(), W = jFig.clientWidth, H = jFig.clientHeight, cx = W / 2, xl = tx(now), xs = tx(now + lat * 2);
  const hitL = Math.abs(xl - cx) < 24, hitS = Math.abs(xs - cx) < 24;
  shots++; if (hitL) loc++; if (hitS) srv++;
  fx.push({ t: now, xs, hitS, hitL });
  $("#jShots").textContent = shots; $("#jLocal").textContent = loc; $("#jSrv").textContent = srv;
  $("#jOut").innerHTML = hitL && !hitS ? `<b>Touché… à l'écran seulement.</b> Avec ${lat} ms à l'aller et autant au retour, le serveur voyait la cible ${Math.round(Math.abs(xs - xl))} px plus loin : tir refusé.`
    : hitL && hitS ? `<b>Touché, validé par le serveur.</b> À ${lat} ms, le décalage reste dans la marge.`
    : !hitL && hitS ? `<b>Raté à l'écran, mais validé par le serveur.</b> Le décalage a joué en votre faveur cette fois.`
    : `<b>Raté.</b> Attendez que la cible passe dans le viseur.`;
}
$("#shoot").addEventListener("click", shoot);
document.addEventListener("keydown", e => { if (e.code === "Space" && inView(jFig) && !/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); shoot(); } });
jFig.addEventListener("pointerdown", e => { e.preventDefault(); shoot(); });
function jFrame(now) {
  const W = jFig.clientWidth, H = jFig.clientHeight;
  if (W && inView(jFig)) {
    const cy = H / 2, x = reduce ? W / 2 + 60 : tx(now);
    let h = "";
    for (let i = 0; i < 6; i++) h += `<line x1="0" y1="${(i + 1) * H / 7}" x2="${W}" y2="${(i + 1) * H / 7}" stroke="rgba(139,92,246,.08)"/>`;
    h += `<text x="12" y="22" font-size="11" font-family="JetBrains Mono, monospace" fill="#8d98b8">votre écran</text><text x="${W - 12}" y="22" text-anchor="end" font-size="11" font-family="JetBrains Mono, monospace" fill="#8b5cf6">◌ ce que voit le serveur à l'arrivée du tir</text>`;
    h += `<line x1="16" y1="${cy + 46}" x2="${W - 16}" y2="${cy + 46}" stroke="rgba(139,92,246,.3)"/>`;
    const xs = tx(now + lat * 2);
    if (!reduce) h += `<circle cx="${xs}" cy="${cy}" r="20" fill="none" stroke="#8b5cf6" stroke-dasharray="4 4" opacity=".8"/>`;
    h += `<g><circle cx="${x}" cy="${cy}" r="20" fill="rgba(255,77,109,.2)" stroke="#ff4d6d" stroke-width="2"/><circle cx="${x}" cy="${cy}" r="9" fill="none" stroke="#ff4d6d"/><circle cx="${x}" cy="${cy}" r="2.5" fill="#ff4d6d"/></g>`;
    h += `<g stroke="#e6ecff" stroke-width="1.6"><circle cx="${W / 2}" cy="${cy}" r="24" fill="none"/><line x1="${W / 2 - 34}" y1="${cy}" x2="${W / 2 - 14}" y2="${cy}"/><line x1="${W / 2 + 14}" y1="${cy}" x2="${W / 2 + 34}" y2="${cy}"/><line x1="${W / 2}" y1="${cy - 34}" x2="${W / 2}" y2="${cy - 14}"/><line x1="${W / 2}" y1="${cy + 14}" x2="${W / 2}" y2="${cy + 34}"/></g>`;
    fx = fx.filter(f => now - f.t < 900);
    fx.forEach(f => { const k = (now - f.t) / 900; h += `<circle cx="${W / 2}" cy="${cy}" r="${24 + k * 40}" fill="none" stroke="${f.hitS ? "#3cffa0" : f.hitL ? "#ffb547" : "#ff4d6d"}" opacity="${1 - k}" stroke-width="2"/><text x="${W / 2}" y="${cy - 50 - k * 20}" text-anchor="middle" font-size="14" font-weight="700" fill="${f.hitS ? "#3cffa0" : f.hitL ? "#ffb547" : "#ff4d6d"}" opacity="${1 - k}">${f.hitS ? "validé" : f.hitL ? "refusé par le serveur" : "raté"}</text>`; });
    jSvg.innerHTML = h;
  }
  requestAnimationFrame(jFrame);
}
requestAnimationFrame(jFrame);

/* ================= Informatique : chaîne d'automatisation ================= */
const STAGES = [
  ["Sites d'annonces", "Le point de départ : des pages d'annonces publiques que je consultais à la main, tous les jours."],
  ["Script Python", "Un script récupère régulièrement les nouvelles annonces et en extrait les informations utiles. Il est pensé pour tourner en continu sur mon VPS (Linux)."],
  ["Filtres", "Il ne garde que les annonces qui correspondent à mes critères (dates, lieu, profil). Le reste est ignoré."],
  ["Telegram", "Les annonces retenues m'arrivent en notification sur Telegram, avec le lien direct."],
  ["Moi", "Je ne lis que ce qui me concerne. Moins de tâches répétitives, plus de temps pour le reste : c'est tout l'intérêt d'automatiser."]
];
const tFig = $("#tFig"), tSvg = $("#tSvg");
let tSel = -1, flow = [], tLast = 0;
function tPos() {
  const W = tFig.clientWidth, H = tFig.clientHeight, v = W < 520;
  return STAGES.map((_, i) => v ? { x: W / 2, y: 40 + i * (H - 80) / (STAGES.length - 1) } : { x: 60 + i * (W - 120) / (STAGES.length - 1), y: H / 2 });
}
function tStatic() {
  const W = tFig.clientWidth; if (!W) return;
  const P = tPos(), v = W < 520;
  let h = "";
  for (let i = 0; i < P.length - 1; i++) h += `<line x1="${P[i].x}" y1="${P[i].y}" x2="${P[i + 1].x}" y2="${P[i + 1].y}" stroke="rgba(34,229,255,.3)" stroke-width="2" stroke-dasharray="4 6"/>`;
  h += `<g id="tPk"></g>`;
  P.forEach((p, i) => {
    const on = i === tSel;
    h += `<g class="hit" data-i="${i}" tabindex="0" role="button" aria-label="${esc(STAGES[i][0])}"><circle cx="${p.x}" cy="${p.y}" r="${on ? 27 : 24}" fill="${on ? "#22e5ff" : "#06101e"}" stroke="#22e5ff" stroke-width="2" style="filter:drop-shadow(0 0 ${on ? 14 : 6}px #22e5ff)"/>
      <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-size="14" font-weight="700" font-family="JetBrains Mono, monospace" fill="${on ? "#02121a" : "#22e5ff"}" pointer-events="none">${i + 1}</text>
      <text x="${v ? p.x + 36 : p.x}" y="${v ? p.y + 5 : p.y + 46}" text-anchor="${v ? "start" : "middle"}" font-size="12.5" font-weight="600" fill="#e6ecff">${esc(STAGES[i][0])}</text></g>`;
  });
  tSvg.innerHTML = h;
}
function tFrame(now) {
  const g = $("#tPk");
  if (g && inView(tFig)) {
    const P = tPos();
    if (!reduce && now - tLast > 380) { tLast = now; flow.push({ s: 0, t: 0, keep: Math.random() < .3 }); }
    let h = "";
    flow = flow.filter(f => {
      f.t += .018; if (f.t >= 1) { f.t = 0; f.s++; }
      if (f.s === 2 && !f.keep && f.t > .35) return false;
      if (f.s >= P.length - 1) return false;
      const a = P[f.s], b = P[f.s + 1], x = a.x + (b.x - a.x) * f.t, y = a.y + (b.y - a.y) * f.t;
      const col = f.s >= 2 ? (f.keep ? "#3cffa0" : "#ff4d6d") : "#22e5ff";
      h += `<rect x="${x - 6}" y="${y - 4}" width="12" height="8" rx="2" fill="${col}" style="filter:drop-shadow(0 0 5px ${col})"/>`;
      return true;
    });
    g.innerHTML = h;
  }
  requestAnimationFrame(tFrame);
}
tSvg.addEventListener("click", e => { const g = e.target.closest(".hit"); if (g) tPick(+g.dataset.i); });
tSvg.addEventListener("keydown", e => { const g = e.target.closest(".hit"); if (g && e.key === "Enter") { tPick(+g.dataset.i); $(`#tSvg .hit[data-i="${g.dataset.i}"]`).focus(); } });
function tPick(i) { tSel = i; $("#tOut").innerHTML = `<b>${i + 1}. ${esc(STAGES[i][0])}.</b> ${esc(STAGES[i][1])}`; tStatic(); }
const tRO = new ResizeObserver(tStatic); tRO.observe(tFig);
requestAnimationFrame(tFrame);

/* ================= Montagne : profil de randonnée ================= */
const mFig = $("#mFig"), mSvg = $("#mSvg");
const alt = x => 1250 + 900 * Math.max(0, Math.sin(Math.PI * x)) ** 1.4 + 120 * Math.sin(x * 19) * Math.sin(Math.PI * x) + 60 * Math.sin(x * 41 + 1);
const STEPS = [
  [.03, "Préparation", "Itinéraire, météo, matériel, horaires : comme le cadrage d'un projet et l'analyse des risques avant de partir."],
  [.27, "Le rythme", "Un pas régulier plutôt qu'un sprint : planifier sa charge pour tenir sur la durée."],
  [.34, "Le passage délicat", "On ralentit, on s'entraide et on sécurise. Face à un incident, garder son calme et suivre une méthode."],
  [.5, "Le sommet", "L'objectif atteint : on en profite, et on pense déjà à la descente, qui demande autant d'attention."],
  [.96, "Le retour", "Au refuge, on débriefe : ce qui a marché, ce qu'on changera. C'est le retour d'expérience."]
];
let mx = .03, mStep = 0;
const peak = (() => { let b = 0, bx = 0; for (let x = 0; x <= 1; x += .002) if (alt(x) > b) { b = alt(x); bx = x; } return bx; })();
STEPS[3][0] = peak;
function drawM() {
  const W = mFig.clientWidth, H = mFig.clientHeight; if (!W) return;
  const top = 60, bot = H - 36, amin = 1100, amax = 2400, X = x => 20 + x * (W - 40), Y = a => bot - (a - amin) / (amax - amin) * (bot - top);
  let d = "", h = `<defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ff" stop-opacity=".35"/><stop offset="1" stop-color="#cfe8ff" stop-opacity="0"/></linearGradient></defs>`;
  for (let i = 0; i < 40; i++) { const sx = (i * 97.3) % W, sy = (i * 53.7) % (H * .45); h += `<circle cx="${sx}" cy="${sy}" r="${i % 3 ? .8 : 1.3}" fill="#e6ecff" opacity="${.3 + (i % 4) * .12}"/>`; }
  h += `<circle cx="${W * .84}" cy="${H * .16}" r="16" fill="#e6ecff" opacity=".9"/><circle cx="${W * .84 + 6}" cy="${H * .16 - 4}" r="14" fill="#05070d"/>`;
  [[.55, .35, "rgba(139,92,246,.12)"], [.7, .55, "rgba(34,229,255,.08)"]].forEach(([hgt, o, c], k) => {
    let p = `M0 ${H}`; for (let x = 0; x <= 1.0001; x += .02) p += ` L${x * W} ${H - hgt * H * (.5 + .5 * Math.abs(Math.sin(x * (5 + k * 3) + k)))}`; h += `<path d="${p} L${W} ${H}Z" fill="${c}"/>`;
  });
  for (let x = 0; x <= 1.0001; x += .005) d += `${x ? "L" : "M"}${X(x).toFixed(1)} ${Y(alt(x)).toFixed(1)} `;
  h += `<path d="${d} L${X(1)} ${bot} L${X(0)} ${bot}Z" fill="url(#mg)"/><path d="${d}" fill="none" stroke="#cfe8ff" stroke-width="2.2" style="filter:drop-shadow(0 0 6px rgba(207,232,255,.6))"/>`;
  let done = ""; for (let x = 0; x <= mx; x += .005) done += `${x ? "L" : "M"}${X(x).toFixed(1)} ${Y(alt(x)).toFixed(1)} `;
  h += `<path d="${done}" fill="none" stroke="#3cffa0" stroke-width="3"/>`;
  STEPS.forEach(([x, t], i) => { const on = i === mStep; h += `<g><line x1="${X(x)}" y1="${Y(alt(x)) - 8}" x2="${X(x)}" y2="${Y(alt(x)) - 30}" stroke="${on ? "#3cffa0" : "rgba(207,232,255,.5)"}"/><circle cx="${X(x)}" cy="${Y(alt(x)) - 34}" r="${on ? 7 : 5}" fill="${on ? "#3cffa0" : "#05070d"}" stroke="${on ? "#3cffa0" : "#cfe8ff"}" stroke-width="2"/>${W > 480 || on ? `<text x="${Math.min(W - 50, Math.max(50, X(x)))}" y="${Y(alt(x)) - 48 - (i % 2 && W > 480 ? 14 : 0)}" text-anchor="middle" font-size="12" font-weight="600" fill="${on ? "#3cffa0" : "#cfe8ff"}">${t}</text>` : ""}</g>`; });
  const hx = X(mx), hy = Y(alt(mx));
  h += `<line x1="${hx}" y1="${hy}" x2="${hx}" y2="${bot}" stroke="rgba(60,255,160,.4)" stroke-dasharray="3 4"/><circle cx="${hx}" cy="${hy}" r="8" fill="#3cffa0" style="filter:drop-shadow(0 0 10px #3cffa0)"/>`;
  h += `<text x="${Math.min(W - 70, Math.max(70, hx))}" y="${bot + 24}" text-anchor="middle" font-size="12" font-family="JetBrains Mono, monospace" fill="#8d98b8">${(mx * 12).toFixed(1)} km · ${Math.round(alt(mx))} m</text>`;
  mSvg.innerHTML = h;
}
function mSet(x) {
  mx = Math.min(1, Math.max(0, x));
  let best = 0, bd = 9; STEPS.forEach(([sx], i) => { if (sx <= mx + .04 && mx - sx < bd) { bd = mx - sx; best = i; } });
  if (mx < STEPS[0][0]) best = 0;
  if (best !== mStep || !$("#mOut").dataset.set) { mStep = best; $("#mOut").dataset.set = 1; $("#mOut").innerHTML = `<b>${STEPS[best][1]}.</b> ${esc(STEPS[best][2])}`; }
  drawM();
}
const mxFrom = e => { const r = mFig.getBoundingClientRect(); return (e.clientX - r.left - 20) / (r.width - 40); };
mFig.addEventListener("pointermove", e => mSet(mxFrom(e)));
mFig.addEventListener("pointerdown", e => mSet(mxFrom(e)));
mFig.addEventListener("keydown", e => { if (e.key === "ArrowRight") { e.preventDefault(); mSet(mx + .02); } if (e.key === "ArrowLeft") { e.preventDefault(); mSet(mx - .02); } });
const mRO = new ResizeObserver(drawM); mRO.observe(mFig);
mSet(.03);

if (location.hash && byId[location.hash.slice(1)]) setTimeout(() => $(location.hash).scrollIntoView(), 450);
reveal();
}
