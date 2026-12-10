/* Accueil : texte animé, carte des compétences, salles, terminal. */
{
const { $, $$, esc, go, reduce, reveal, copy, openPal } = UI;
const compById = Object.fromEntries(COMPETENCES.map(c => [c.id, c]));
$("#openPal").addEventListener("click", openPal);

/* ---- Texte qui s'écrit ---- */
const ROLES = ["pilote des projets réseau", "administre des infrastructures", "supervise avec Zabbix", "diagnostique des incidents", "virtualise sous Proxmox", "documente ce que je fais"];
const typed = $("#typed");
if (!reduce) (async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  for (let k = 0; ; k = (k + 1) % ROLES.length) {
    const w = ROLES[k];
    for (let n = 0; n <= w.length; n++) { typed.textContent = w.slice(0, n); await sleep(45); }
    await sleep(1800);
    for (let n = w.length; n >= 0; n--) { typed.textContent = w.slice(0, n); await sleep(22); }
    await sleep(250);
  }
})();

/* ---- Carte des compétences ---- */
const svg = $("#heroSvg"), tip = $("#tip"), cx = 210, cy = 210, R = 145;
const pts = COMPETENCES.map((c, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / COMPETENCES.length; return { c, x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) }; });
let h = `<defs><radialGradient id="core"><stop offset="0" stop-color="#22e5ff" stop-opacity=".55"/><stop offset="1" stop-color="#22e5ff" stop-opacity="0"/></radialGradient>
<filter id="gl"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<circle cx="${cx}" cy="${cy}" r="${R + 40}" fill="none" stroke="rgba(120,160,255,.12)"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(34,229,255,.18)" stroke-dasharray="2 7">${reduce ? "" : `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="60s" repeatCount="indefinite"/>`}</circle>
<circle cx="${cx}" cy="${cy}" r="110" fill="url(#core)"/>`;
pts.forEach((p, i) => {
  const q = pts[(i + 2) % pts.length];
  h += `<line x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="rgba(139,92,246,.25)" stroke-width="1"/>`;
  h += `<path id="hp${i}" d="M${cx} ${cy}L${p.x} ${p.y}" stroke="rgba(34,229,255,.4)" stroke-width="1.5" fill="none"/>`;
  if (!reduce) h += `<circle r="3.5" fill="#22e5ff" filter="url(#gl)"><animateMotion dur="${1.8 + i * .4}s" repeatCount="indefinite" keyPoints="${i % 2 ? "1;0" : "0;1"}" keyTimes="0;1" calcMode="linear"><mpath href="#hp${i}"/></animateMotion></circle>`;
});
pts.forEach(p => {
  const below = p.y > cy + 10;
  h += `<g class="hn" data-c="${p.c.id}" tabindex="0" role="button" aria-label="${esc(p.c.name)}">
    <circle cx="${p.x}" cy="${p.y}" r="38" fill="transparent"/>
    <circle class="ring" cx="${p.x}" cy="${p.y}" r="28" fill="#0a1022" stroke="#22e5ff" stroke-width="1.5"/>
    <text x="${p.x}" y="${p.y + 5}" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-weight="600" font-size="15" fill="#22e5ff">${p.c.code}</text>
    <text x="${p.x}" y="${below ? p.y + 50 : p.y - 40}" text-anchor="middle" font-size="14" font-weight="600" fill="#e6ecff">${esc(p.c.short)}</text></g>`;
});
h += `<circle cx="${cx}" cy="${cy}" r="46" fill="#05070d" stroke="#22e5ff" stroke-width="2" filter="url(#gl)"/>
<text x="${cx}" y="${cy + 8}" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-weight="600" font-size="24" fill="#22e5ff">EF</text>`;
svg.innerHTML = h;
$$(".hn", svg).forEach(g => {
  const c = compById[g.dataset.c], n = SAE.filter(s => s.comps.includes(c.id)).length;
  const show = () => {
    const m = $("#map").getBoundingClientRect(), r = g.getBoundingClientRect();
    tip.innerHTML = `<b>${c.code} · ${n} preuve${n > 1 ? "s" : ""}</b>${esc(c.name)}`;
    let x = r.left - m.left + r.width / 2 - 120, y = r.top - m.top + r.height + 6;
    if (y > m.height - 90) y = r.top - m.top - 86;
    tip.style.left = Math.max(0, Math.min(m.width - 240, x)) + "px"; tip.style.top = y + "px";
    tip.classList.add("on");
  };
  g.addEventListener("pointerenter", show); g.addEventListener("focus", show);
  g.addEventListener("pointerleave", () => tip.classList.remove("on")); g.addEventListener("blur", () => tip.classList.remove("on"));
  const open = () => go("competences.html#" + c.id);
  g.addEventListener("click", open);
  g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
});

/* ---- Les salles ---- */
const ICO = {
  competences: '<path d="M12 2 3 7v10l9 5 9-5V7z M12 22V12 M3 7l9 5 9-5" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  projets: '<path d="M3 6h7l2 2h9v12H3z M3 10h18" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  labo: '<circle cx="5" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="19" cy="5" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="19" cy="19" r="2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M7 11l10-5M7 13l10 5M19 7v10" stroke="currentColor" stroke-width="1.2"/>',
  parcours: '<path d="M4 20V4 M4 6h12l-2 3 2 3H4" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  contact: '<path d="M3 6h18v12H3z M3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  passions: '<path d="M2 20 9 8l4 6 3-4 6 10z M15 6a2 2 0 1 0 0-.1" fill="none" stroke="currentColor" stroke-width="1.2"/>'
};
const DESC = {
  competences: "Les 5 compétences du BUT, leurs critères qualité et les SAÉ qui les prouvent.",
  projets: "SAÉ 501, 502, 503 et mon stage : l'analyse de ma pratique, fiche par fiche.",
  labo: "Simulateur réseau, console Cisco, Wireshark simulé, défis, modèle OSI et sous-réseaux.",
  passions: "Sport collectif, jeux vidéo, informatique et montagne : ce qui me fait avancer.",
  parcours: "Du bac STI2D au BUT R&T : formations, expériences et outils.",
  contact: "M'écrire, télécharger mon CV, préparer un message en un clic."
};
$("#rooms").innerHTML = UI.PAGES.filter(p => p.id !== "accueil").map(p => `
  <a class="room panel tilt reveal" href="${p.href}"><span class="n">${p.k} /</span><h3>${p.label}</h3><p>${DESC[p.id]}</p><svg viewBox="0 0 24 24" aria-hidden="true">${ICO[p.id]}</svg></a>`).join("");

/* ---- Terminal ---- */
const out = $("#out"), cmd = $("#cmd"), screen = $("#screen");
const hist = []; let hi = 0;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PAGE_ALIASES = { accueil: "index.html", home: "index.html", competences: "competences.html", projets: "projets.html", sae: "projets.html", labo: "labo.html", infra: "labo.html", jeu: "labo.html#defis", passions: "passions.html", sim: "labo.html#sim", cli: "labo.html#cli", wireshark: "labo.html#wire", parcours: "parcours.html", contact: "contact.html" };
const FILES = { "about.md": "about", "competences.txt": "competences", "contact.txt": "contact", "parcours.log": "parcours", "cv.pdf": null };
const print = (html, cls = "") => { out.insertAdjacentHTML("beforeend", `<div class="line ${cls}">${html}</div>`); screen.scrollTop = screen.scrollHeight; };
const CMDS = {
  help: () => print([
    ["whoami", "qui suis-je"], ["about", "ma présentation"], ["competences [c1..c5]", "les 5 compétences du BUT"], ["sae [501|502|503|stage]", "mes SAÉ et expériences"],
    ["parcours", "ma frise"], ["skills", "mes outils"], ["contact", "me joindre"], ["cv", "ouvrir mon CV"], ["ping &lt;hôte&gt;", "tester la connexion"],
    ["traceroute &lt;hôte&gt;", "suivre la route"], ["neofetch", "fiche système"], ["ls · cat &lt;fichier&gt;", "fichiers"],
    ["goto &lt;page&gt;", "changer de page"], ["game", "lancer le mini-jeu"], ["history · clear", ""]
  ].map(([c, d]) => `  <span class="ok">${c.padEnd(26)}</span><span class="dim">${d}</span>`).join("\n")),
  whoami: () => print("Emile Frezza — étudiant en 3ᵉ année de BUT Réseaux &amp; Télécommunications, parcours Pilotage de projets de réseaux, IUT de Montbéliard."),
  about: () => print("Je conçois, administre et documente des infrastructures réseau, et je pilote les projets qui les mettent en place.\nJe cherche un stage du <span class=\"ok\">15 mars au 2 juillet 2027</span>, de préférence dans la région lyonnaise."),
  competences: a => {
    const c = a[0] && compById[a[0].toLowerCase()];
    if (c) return print(`<span class="ok">${c.code} · ${esc(c.name)}</span>\n${c.ce.map(x => "  ✓ " + esc(x)).join("\n")}\n<span class="dim">Démontrée dans : ${SAE.filter(s => s.comps.includes(c.id)).map(s => esc(s.code)).join(", ")} — goto competences</span>`);
    print(COMPETENCES.map(c => `  <span class="ok">${c.code}</span>  ${esc(c.name)}`).join("\n") + `\n<span class="dim">Détail : competences c1</span>`);
  },
  sae: a => {
    const k = (a[0] || "").toLowerCase(), s = SAE.find(x => x.id === "sae" + k || x.id === k || (k === "stage" && x.id === "stage-lyon"));
    if (s) return print(`<span class="ok">${esc(s.code)} · ${esc(s.title)}</span>\n${esc(s.pitch)}\n<span class="dim">Rôle :</span> ${esc(s.role || "à compléter")}\n<span class="dim">Compétences :</span> ${s.comps.map(c => compById[c].code).join(" ")}`);
    print(SAE.map(s => `  <span class="ok">${esc(s.code).padEnd(9)}</span>${esc(s.title)}`).join("\n") + `\n<span class="dim">Détail : sae 502</span>`);
  },
  parcours: () => print(PARCOURS.map(e => `  <span class="ok">${esc(e.when).padEnd(26)}</span>${esc(e.title)}`).join("\n")),
  skills: () => print(SKILLS.map(g => `<span class="vi">${esc(g.t)}</span>\n  ${g.s.map(esc).join(" · ")}`).join("\n")),
  contact: () => print(`E-mail : <a href="mailto:emile.frezza1@gmail.com">emile.frezza1@gmail.com</a>  (copy-mail pour copier)\nGitHub : <a href="https://github.com/emlfrz" target="_blank" rel="noopener">github.com/emlfrz</a>`),
  "copy-mail": () => { copy("emile.frezza1@gmail.com", "Adresse copiée"); print("Adresse copiée dans le presse-papiers.", "ok"); },
  cv: () => print(`Ouvrir le CV : <a href="assets/Emile_FREZZA_CV.pdf" target="_blank" rel="noopener">Emile_FREZZA_CV.pdf</a>`),
  github: () => CMDS.contact(),
  ls: () => print(Object.keys(FILES).map(f => `<span class="${f.endsWith(".pdf") ? "vi" : "ok"}">${f}</span>`).join("   ")),
  cat: a => {
    const f = a[0];
    if (!f) return print("cat : fichier manquant", "er");
    if (f === "cv.pdf") return print("Fichier binaire. Utilisez la commande <span class=\"ok\">cv</span>.");
    if (FILES[f]) return CMDS[FILES[f]]([]);
    print(`cat : ${esc(f)} : aucun fichier de ce type`, "er");
  },
  neofetch: () => print(`<span class="p">   ███████╗███████╗</span>   <span class="ok">emile</span>@<span class="ok">portfolio</span>
<span class="p">   ██╔════╝██╔════╝</span>   ------------------
<span class="p">   █████╗  █████╗  </span>   <span class="vi">Formation</span> : BUT R&amp;T, 3ᵉ année
<span class="p">   ██╔══╝  ██╔══╝  </span>   <span class="vi">Parcours</span>  : Pilotage de projets de réseaux
<span class="p">   ███████╗██║     </span>   <span class="vi">Certifs</span>   : CCNA · MOOC ANSSI · Pix
<span class="p">   ╚══════╝╚═╝     </span>   <span class="vi">Langues</span>   : FR · EN B2 · IT B1
                       <span class="vi">Stack</span>     : Cisco · Debian · Proxmox · Zabbix · Python
                       <span class="vi">Statut</span>    : recherche un stage (mars → juillet 2027)`),
  ping: async a => {
    const host = (a[0] || "").replace(/[^\w.-]/g, "");
    if (!host) return print("ping : hôte manquant (essayez ping dpi)", "er");
    let hsh = 0; for (const ch of host) hsh = (hsh * 31 + ch.charCodeAt(0)) % 200;
    const ip = `10.0.${hsh % 8}.${20 + hsh % 200}`;
    print(`PING ${host} (${ip}) 56 octets de données <span class="dim">(simulation)</span>`);
    let sum = 0;
    for (let i = 1; i <= 4; i++) { await sleep(420); const t = .4 + Math.random() * 1.6; sum += t; print(`64 octets de ${ip} : icmp_seq=${i} ttl=64 temps=${t.toFixed(2)} ms`); }
    print(`<span class="ok">4 paquets transmis, 4 reçus, 0 % de perte — rtt moy ${(sum / 4).toFixed(2)} ms</span>`);
  },
  traceroute: async a => {
    const host = (a[0] || "github.com").replace(/[^\w.-]/g, "");
    print(`traceroute vers ${host}, 30 sauts max <span class="dim">(simulation)</span>`);
    const hops = ["passerelle (192.168.1.1)", "box-operateur (10.10.0.1)", "noeud-collecte (80.10.2.14)", "coeur-reseau (193.251.4.2)", "ix-paris (195.42.144.9)", host];
    let t = 1;
    for (let i = 0; i < hops.length; i++) { await sleep(380); t += Math.random() * 4 + 1; print(`${String(i + 1).padStart(2)}  ${hops[i].padEnd(32)} ${t.toFixed(2)} ms`); }
    print("Destination atteinte.", "ok");
  },
  goto: a => {
    const t = PAGE_ALIASES[(a[0] || "").toLowerCase()];
    if (!t) return print(`goto : pages disponibles → ${Object.keys(PAGE_ALIASES).join(", ")}`, "er");
    print(`→ ${t}`, "dim"); setTimeout(() => go(t), 300);
  },
  cd: a => CMDS.goto(a),
  game: () => { print("Chargement du mini-jeu…", "dim"); setTimeout(() => go("labo.html#defis"), 300); },
  date: () => print(new Date().toLocaleString("fr-FR", { dateStyle: "full", timeStyle: "short" })),
  history: () => print(hist.map((x, i) => `  ${String(i + 1).padStart(3)}  ${esc(x)}`).join("\n") || "(vide)"),
  echo: a => print(esc(a.join(" "))),
  clear: () => { out.innerHTML = ""; },
  sudo: () => print("Permission refusée. Mais l'initiative est notée.", "er"),
  exit: () => print("Impossible de quitter : il reste un stage à décrocher.", "dim")
};
const NAMES = Object.keys(CMDS);
async function run(line) {
  const raw = line.trim();
  print(`<span class="p">emile@portfolio:~$</span> ${esc(raw)}`);
  if (!raw) return;
  hist.push(raw); hi = hist.length;
  const [c, ...a] = raw.split(/\s+/);
  const f = CMDS[c.toLowerCase()];
  if (!f) return print(`${esc(c)} : commande introuvable. Tapez <span class="ok">help</span>.`, "er");
  cmd.disabled = true;
  try { await f(a); } finally { cmd.disabled = false; cmd.focus({ preventScroll: true }); }
}
cmd.addEventListener("keydown", e => {
  if (e.key === "Enter") { const v = cmd.value; cmd.value = ""; run(v); }
  else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) cmd.value = hist[--hi]; }
  else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); cmd.value = hist[hi] || ""; }
  else if (e.key === "Tab") {
    e.preventDefault();
    const m = NAMES.filter(n => n.startsWith(cmd.value.toLowerCase()));
    if (m.length === 1) cmd.value = m[0] + " "; else if (m.length > 1) print(m.join("   "), "dim");
  } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); CMDS.clear(); }
});
screen.addEventListener("click", () => { if (!getSelection().toString()) cmd.focus({ preventScroll: true }); });
$("#quick").innerHTML = ["help", "whoami", "neofetch", "sae 502", "ping dpi", "traceroute github.com", "game", "clear"].map(q => `<button data-q="${q}">${q}</button>`).join("");
$$("#quick button").forEach(b => b.addEventListener("click", () => run(b.dataset.q)));
print(`Bienvenue sur le portfolio d'<span class="ok">Emile Frezza</span>. Tapez <span class="ok">help</span> pour commencer.`, "dim");
if (location.hash === "#terminal") setTimeout(() => { $("#terminal").scrollIntoView(); cmd.focus({ preventScroll: true }); }, 450);
reveal();
}
