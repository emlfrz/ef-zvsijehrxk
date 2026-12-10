/* Socle commun à toutes les pages : nav, fond animé, curseur, transitions, palette Ctrl+K. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todo = t => `<p class="todo">${esc(t)}</p>`;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const PAGES = [
  { id: "accueil", href: "index.html", label: "Accueil", k: "01" },
  { id: "competences", href: "competences.html", label: "Compétences", k: "02" },
  { id: "projets", href: "projets.html", label: "SAÉ & projets", k: "03" },
  { id: "labo", href: "labo.html", label: "Labo réseau", k: "04" },
  { id: "parcours", href: "parcours.html", label: "Parcours", k: "05" },
  { id: "passions", href: "passions.html", label: "Passions", k: "06" },
  { id: "contact", href: "contact.html", label: "Contact", k: "07" }
];
const cur = document.body.dataset.page;

const DESCS = { accueil: "Présentation et terminal", competences: "Référentiel et preuves", projets: "Analyse des SAÉ", labo: "Simulateur, Cisco, Wireshark", parcours: "Formations et expériences", passions: "Ce qui me fait avancer", contact: "M'écrire, mon CV" };
/* ---- Navigation + pied de page ---- */
document.body.insertAdjacentHTML("afterbegin", `
<canvas id="bg" aria-hidden="true"></canvas>
<div class="wipe" id="wipe" aria-hidden="true"><span>connexion…</span></div>
<header class="nav" id="nav"><div class="in">
  <a class="brand" href="index.html" aria-label="Emile Frezza, accueil"><b>EF</b><span><strong>Emile Frezza</strong><small><i></i>BUT R&amp;T · stage 2027</small></span></a>
  <nav class="links" aria-label="Pages"><span class="ind" id="ind" aria-hidden="true"></span>${PAGES.filter(p => p.id !== "accueil").map(p => `<a href="${p.href}"${p.id === cur ? ' aria-current="page"' : ""}>${p.label}</a>`).join("")}</nav>
  <div class="acts">
    <button class="kbtn" id="palBtn" aria-label="Rechercher (Ctrl+K)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><kbd>Ctrl K</kbd></button>
    <a class="cvbtn" href="assets/Emile_FREZZA_CV.pdf" target="_blank" rel="noopener"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14"/></svg>CV</a>
    <button id="menuBtn" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="drawer"><span></span><span></span><span></span></button>
  </div>
</div><div class="progress" id="navProg"></div></header>
<div class="drawer" id="drawer" aria-hidden="true"><nav aria-label="Pages">${PAGES.map(p => `<a href="${p.href}"${p.id === cur ? ' aria-current="page"' : ""}><i>${p.k}</i><span>${p.label}<small>${DESCS[p.id] || ""}</small></span></a>`).join("")}</nav>
  <div class="dr-foot"><a class="btn primary" href="assets/Emile_FREZZA_CV.pdf" target="_blank" rel="noopener">↓ Mon CV</a><button class="btn ghost" id="drPal">Rechercher</button></div></div>`);
const i = PAGES.findIndex(p => p.id === cur), nx = PAGES[(i + 1) % PAGES.length];
const main = $("main");
if (main) main.insertAdjacentHTML("beforeend", `<div class="wrap" style="padding:0 max(5vw,18px)"><a class="next-page panel" href="${nx.href}"><div><span>Page suivante · ${nx.k}</span><br><strong>${nx.label}</strong></div><i>→</i></a></div>`);
document.body.insertAdjacentHTML("beforeend", `
<footer><div class="in"><span>© ${new Date().getFullYear()} Emile Frezza · BUT R&amp;T, IUT de Montbéliard</span>
<span>${PAGES.map(p => `<a href="${p.href}">${p.label}</a>`).join(" · ")}</span></div></footer>
<div class="pal" id="pal" role="dialog" aria-modal="true" aria-label="Recherche rapide"><div class="pal-box">
  <div class="pal-in"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--cy)"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="palIn" placeholder="Aller à une page, une SAÉ, une compétence…" autocomplete="off" aria-label="Recherche"><kbd>Échap</kbd></div>
  <div class="pal-list" id="palList" role="listbox"></div></div></div>
<div class="toast" id="toast" role="status"></div>`);

const menuBtn = $("#menuBtn"), drawer = $("#drawer"), nav = $("#nav");
function menu(open) { drawer.classList.toggle("open", open); drawer.setAttribute("aria-hidden", !open); menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu"); nav.classList.toggle("menu-open", open); document.body.style.overflow = open ? "hidden" : ""; if (open) drawer.querySelector("a").focus({ preventScroll: true }); }
menuBtn.addEventListener("click", () => menu(!drawer.classList.contains("open")));
drawer.addEventListener("click", e => { if (e.target === drawer) menu(false); });
addEventListener("keydown", e => { if (e.key === "Escape" && drawer.classList.contains("open")) { menu(false); menuBtn.focus(); } });
$("#drPal").addEventListener("click", () => { menu(false); openPal(); });
/* indicateur glissant sous le lien survolé ou actif */
const ind = $("#ind"), lk = $(".links");
function moveInd(a) { if (!a) { ind.style.opacity = 0; return; } ind.style.opacity = 1; ind.style.width = a.offsetWidth + "px"; ind.style.transform = `translateX(${a.offsetLeft}px)`; ind.classList.toggle("cur", a.getAttribute("aria-current") === "page"); }
const curA = () => $(".links a[aria-current=page]");
$$(".links a").forEach(a => a.addEventListener("pointerenter", () => moveInd(a)));
lk.addEventListener("pointerleave", () => moveInd(curA()));
addEventListener("resize", () => moveInd(curA()));
document.fonts && document.fonts.ready.then(() => moveInd(curA()));
requestAnimationFrame(() => moveInd(curA()));
/* barre condensée au défilement + progression de lecture */
function navScroll() { const d = document.documentElement; nav.classList.toggle("scrolled", scrollY > 8); $("#navProg").style.transform = `scaleX(${scrollY / Math.max(1, d.scrollHeight - innerHeight)})`; }
addEventListener("scroll", navScroll, { passive: true }); navScroll();

/* ---- Toast ---- */
let tt;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); }
async function copy(text, msg = "Copié") { try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { toast(text); } }

/* ---- Transitions entre pages ---- */
const wipe = $("#wipe");
requestAnimationFrame(() => requestAnimationFrame(() => wipe.classList.add("out")));
addEventListener("pageshow", e => { if (e.persisted) { wipe.classList.remove("go"); wipe.classList.add("out"); } });
function go(href) {
  const [file, hash] = href.split("#"), here = location.pathname.split("/").pop() || "index.html";
  if (file === here && hash) { history.replaceState(null, "", "#" + hash); dispatchEvent(new HashChangeEvent("hashchange")); return; }
  if (reduce) { location.href = href; return; }
  const p = PAGES.find(x => href.startsWith(x.href));
  wipe.querySelector("span").textContent = `connexion → ${p ? p.label.toLowerCase() : href}`;
  wipe.classList.remove("out"); wipe.classList.add("go");
  setTimeout(() => { location.href = href; }, 420);
}
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const h = a.getAttribute("href");
  if (!/^[\w-]+\.html(#[\w-]+)?$/.test(h)) return;
  const [file, hash] = h.split("#"), here = location.pathname.split("/").pop() || "index.html";
  if (file === here) { if (hash) { e.preventDefault(); history.replaceState(null, "", "#" + hash); dispatchEvent(new HashChangeEvent("hashchange")); } return; }
  e.preventDefault(); go(h);
});

/* ---- Fond : réseau de particules qui réagit au curseur ---- */
const cv = $("#bg"), ctx = cv.getContext("2d");
let W, H, pts = [], mouse = { x: -999, y: -999 };
function sizeBg() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(90, W * H / 16000));
  pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3 }));
  if (reduce) drawBg();
}
function drawBg() {
  ctx.clearRect(0, 0, W, H);
  for (const p of pts) {
    if (!reduce) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
      if (d < 160) { p.x -= dx / d * .6; p.y -= dy / d * .6; }
    }
  }
  for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
    const d = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
    if (d < 130) { ctx.strokeStyle = `rgba(34,229,255,${(1 - d / 130) * .16})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); ctx.stroke(); }
  }
  for (const p of pts) {
    const d = Math.hypot(mouse.x - p.x, mouse.y - p.y);
    ctx.fillStyle = d < 180 ? "rgba(34,229,255,.9)" : "rgba(139,160,255,.45)";
    ctx.beginPath(); ctx.arc(p.x, p.y, d < 180 ? 2 : 1.4, 0, 7); ctx.fill();
  }
}
function loopBg() { if (!document.hidden) drawBg(); requestAnimationFrame(loopBg); }
sizeBg(); addEventListener("resize", sizeBg);
if (!reduce) requestAnimationFrame(loopBg);
addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

/* ---- Curseur personnalisé ---- */
if (fine && !reduce) {
  document.body.classList.add("has-cur");
  document.body.insertAdjacentHTML("beforeend", '<div class="cur" aria-hidden="true"></div><div class="cur-ring" aria-hidden="true"></div>');
  const dot = $(".cur"), ring = $(".cur-ring");
  let rx = 0, ry = 0, tx = 0, ty = 0;
  addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; dot.style.transform = `translate(${tx}px,${ty}px) translate(-50%,-50%)`; ring.classList.toggle("hov", !!e.target.closest("a,button,[role=button],.tilt,input,select,textarea,.hot")); });
  addEventListener("pointerdown", () => ring.classList.add("down")); addEventListener("pointerup", () => ring.classList.remove("down"));
  (function f() { rx += (tx - rx) * .18; ry += (ty - ry) * .18; ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(f); })();
  document.addEventListener("mouseleave", () => { dot.style.opacity = ring.style.opacity = 0; });
  document.addEventListener("mouseenter", () => { dot.style.opacity = ring.style.opacity = 1; });
}

/* ---- Cartes qui s'inclinent + boutons magnétiques ---- */
function fx(root = document) {
  if (!fine || reduce) return;
  $$(".tilt:not([data-fx])", root).forEach(el => {
    el.dataset.fx = 1;
    if (!el.querySelector(".shine")) el.insertAdjacentHTML("beforeend", '<span class="shine" aria-hidden="true"></span>');
    el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 8}deg) rotateY(${(x - .5) * 10}deg) translateY(-3px)`;
      el.style.setProperty("--mx", x * 100 + "%"); el.style.setProperty("--my", y * 100 + "%");
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
  $$(".btn:not([data-fx])", root).forEach(el => {
    el.dataset.fx = 1;
    el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .25}px)`; });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
}

/* ---- Apparition au défilement ---- */
const revObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revObs.unobserve(e.target); } }), { threshold: .1 });
function reveal(root = document) { $$(".reveal:not(.in)", root).forEach(el => revObs.observe(el)); fx(root); }

/* ---- Palette de commandes Ctrl+K ---- */
const pal = $("#pal"), palIn = $("#palIn"), palList = $("#palList");
const ITEMS = [
  ...PAGES.map(p => ({ g: "Pages", i: p.k, t: p.label, act: () => go(p.href) })),
  ...(typeof SAE !== "undefined" ? SAE : []).map(s => ({ g: "SAÉ et expériences", i: "◆", t: `${s.code} · ${s.title}`, act: () => go("projets.html#" + s.id) })),
  ...(typeof COMPETENCES !== "undefined" ? COMPETENCES : []).map(c => ({ g: "Compétences", i: c.code, t: c.name, act: () => go("competences.html#" + c.id) })),
  { g: "Actions", i: "↓", t: "Ouvrir mon CV (PDF)", act: () => { const a = document.createElement("a"); a.href = "assets/Emile_FREZZA_CV.pdf"; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); } },
  { g: "Actions", i: "@", t: "Copier mon adresse e-mail", s: "emile.frezza1@gmail.com", act: () => copy("emile.frezza1@gmail.com", "Adresse copiée") },
  { g: "Actions", i: ">_", t: "Ouvrir le terminal", act: () => go("index.html#terminal") },
  { g: "Labo réseau", i: "◫", t: "Simulateur réseau (type Packet Tracer)", act: () => go("labo.html#sim") },
  { g: "Labo réseau", i: "#", t: "Console Cisco IOS et missions", act: () => go("labo.html#cli") },
  { g: "Labo réseau", i: "≋", t: "Wireshark simulé : analyser une capture", act: () => go("labo.html#wire") },
  { g: "Labo réseau", i: "▶", t: "Défis : panne, tickets helpdesk, quiz", act: () => go("labo.html#defis") },
  { g: "Labo réseau", i: "7", t: "Modèle OSI animé", act: () => go("labo.html#osi") },
  { g: "Labo réseau", i: "/", t: "Calculer un sous-réseau", act: () => go("labo.html#subnet") },
  { g: "Labo réseau", i: "⌁", t: "Mes infrastructures de SAÉ", act: () => go("labo.html#infras") }
];
let palSel = 0, palRes = [];
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
function palRender() {
  const q = norm(palIn.value.trim());
  palRes = ITEMS.filter(it => !q || q.split(/\s+/).every(w => norm(it.t + " " + it.g + " " + (it.s || "")).includes(w)));
  palSel = Math.min(palSel, Math.max(0, palRes.length - 1));
  let g = "", h = "";
  palRes.forEach((it, k) => {
    if (it.g !== g) { g = it.g; h += `<div class="pal-group">${esc(g)}</div>`; }
    h += `<button class="pal-item${k === palSel ? " sel" : ""}" role="option" aria-selected="${k === palSel}" data-k="${k}"><i>${esc(it.i)}</i>${esc(it.t)}${it.s ? `<small>${esc(it.s)}</small>` : ""}</button>`;
  });
  palList.innerHTML = h || `<div class="pal-empty">Aucun résultat pour « ${esc(palIn.value)} »</div>`;
  $$(".pal-item", palList).forEach(b => {
    b.addEventListener("click", () => run(+b.dataset.k));
    b.addEventListener("pointermove", () => { if (palSel !== +b.dataset.k) { palSel = +b.dataset.k; $$(".pal-item", palList).forEach(x => x.classList.toggle("sel", x === b)); } });
  });
  $(".pal-item.sel", palList)?.scrollIntoView({ block: "nearest" });
}
function run(k) { const it = palRes[k]; if (!it) return; closePal(); it.act(); }
let palFrom;
function openPal() { palFrom = document.activeElement; pal.classList.add("open"); palIn.value = ""; palSel = 0; palRender(); palIn.focus(); }
function closePal() { pal.classList.remove("open"); palFrom?.focus?.({ preventScroll: true }); }
$("#palBtn").addEventListener("click", openPal);
pal.addEventListener("click", e => { if (e.target === pal) closePal(); });
palIn.addEventListener("input", () => { palSel = 0; palRender(); });
palIn.addEventListener("keydown", e => {
  if (e.key === "ArrowDown") { e.preventDefault(); palSel = Math.min(palRes.length - 1, palSel + 1); palRender(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); palSel = Math.max(0, palSel - 1); palRender(); }
  else if (e.key === "Enter") { e.preventDefault(); run(palSel); }
});
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.classList.contains("open") ? closePal() : openPal(); }
  else if (e.key === "Escape" && pal.classList.contains("open")) closePal();
  else if (e.key === "/" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !pal.classList.contains("open")) { e.preventDefault(); openPal(); }
});

window.UI = { $, $$, esc, todo, toast, copy, go, reveal, fx, reduce, fine, PAGES, openPal };
addEventListener("DOMContentLoaded", () => reveal());
}
