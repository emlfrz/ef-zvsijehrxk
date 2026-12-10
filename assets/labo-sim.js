/* Labo — simulateur façon Packet Tracer : équipements, câbles, adressage, ping avec routage. */
{
const { $, $$, esc, toast, reduce } = UI;
const { ICONS, sleep, parseIp, toIp, sameNet, store, ANIM } = LAB;
const stage = $("#sStage"), svg = $("#sSvg");
const TYPES = { pc: { p: "PC", max: 1 }, server: { p: "SRV", max: 1 }, switch: { p: "SW", max: 8 }, router: { p: "R", max: 4 } };
let S = { devs: [], links: [], seq: 1 };
let mode = "sel", sel = null, cableFrom = null, drag = null, packets = [], busy = false;

/* ---------- Modèle ---------- */
const dev = id => S.devs.find(d => d.id === id);
const linksOf = id => S.links.filter(l => l.a === id || l.b === id);
const other = (l, id) => l.a === id ? l.b : l.a;
const isHost = d => d.type === "pc" || d.type === "server";
const ifName = (r, l) => "Gi0/" + linksOf(r.id).indexOf(l);
function addDev(type, x = .5, y = .5, cfg = {}) {
  const n = S.devs.filter(d => d.type === type).length + 1;
  let name = TYPES[type].p + n; while (S.devs.some(d => d.name === name)) name += "b";
  const d = { id: "d" + S.seq++, type, name, x, y, ip: "", cidr: 24, gw: "", ifs: {}, routes: "", ...cfg };
  S.devs.push(d); return d;
}
function addLink(a, b, ifA, ifB) {
  const A = dev(a), B = dev(b);
  if (!A || !B || a === b) return null;
  if (S.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) { toast("Ces équipements sont déjà reliés"); return null; }
  for (const D of [A, B]) if (linksOf(D.id).length >= TYPES[D.type].max) { toast(`${D.name} n'a plus de port libre (${TYPES[D.type].max} max)`); return null; }
  const l = { id: "l" + S.seq++, a, b };
  S.links.push(l);
  if (ifA && A.type === "router") A.ifs[l.id] = ifA;
  if (ifB && B.type === "router") B.ifs[l.id] = ifB;
  return l;
}
function remove(what) {
  if (!what) return;
  if (what.kind === "dev") { S.links.filter(l => l.a === what.id || l.b === what.id).forEach(l => remove({ kind: "link", id: l.id })); S.devs = S.devs.filter(d => d.id !== what.id); }
  else { S.links = S.links.filter(l => l.id !== what.id); S.devs.forEach(d => delete d.ifs[what.id]); }
  if (sel && sel.id === what.id) sel = null;
}

/* ---------- Scénarios ---------- */
function preset(k) {
  S = { devs: [], links: [], seq: 1 }; sel = null; cableFrom = null;
  const P = (t, x, y, c) => addDev(t, x, y, c);
  if (k === "lan" || k === "exo") {
    const pc1 = P("pc", .08, .25, { name: "PC1", ip: "192.168.1.10", cidr: 24, gw: k === "exo" ? "" : "192.168.1.1" });
    const pc2 = P("pc", .08, .75, { name: "PC2", ip: "192.168.1.11", cidr: 24, gw: "192.168.1.1" });
    const sw1 = P("switch", .3, .5, { name: "SW1" });
    const r1 = P("router", .52, .5, { name: "R1" });
    const sw2 = P("switch", .74, .5, { name: "SW2" });
    const srv = P("server", .93, .25, { name: "SRV-WEB", ip: "192.168.2.10", cidr: 24, gw: k === "exo" ? "192.168.2.254" : "192.168.2.1" });
    const pc3 = P("pc", .93, .75, { name: "PC3", ip: "192.168.2.20", cidr: 24, gw: "192.168.2.1" });
    addLink(pc1.id, sw1.id); addLink(pc2.id, sw1.id);
    addLink(sw1.id, r1.id, null, { ip: "192.168.1.1", cidr: 24 }); addLink(r1.id, sw2.id, { ip: "192.168.2.1", cidr: 24 });
    addLink(sw2.id, srv.id); addLink(sw2.id, pc3.id);
    S.task = k === "exo" ? "PC1 n'arrive pas à joindre SRV-WEB (192.168.2.10). Trouvez et corrigez les deux erreurs de configuration, puis cliquez « Vérifier »." : null;
  } else if (k === "wan") {
    const pa = P("pc", .06, .5, { name: "PC-A", ip: "192.168.1.10", cidr: 24, gw: "192.168.1.1" });
    const swa = P("switch", .24, .5, { name: "SW-A" });
    const ra = P("router", .42, .5, { name: "R-A", routes: "192.168.2.0/24 via 10.0.0.2" });
    const rb = P("router", .6, .5, { name: "R-B", routes: "192.168.1.0/24 via 10.0.0.1" });
    const swb = P("switch", .78, .5, { name: "SW-B" });
    const sb = P("server", .95, .3, { name: "SRV-B", ip: "192.168.2.10", cidr: 24, gw: "192.168.2.1" });
    const pb = P("pc", .95, .72, { name: "PC-B", ip: "192.168.2.20", cidr: 24, gw: "192.168.2.1" });
    addLink(pa.id, swa.id); addLink(swa.id, ra.id, null, { ip: "192.168.1.1", cidr: 24 });
    addLink(ra.id, rb.id, { ip: "10.0.0.1", cidr: 30 }, { ip: "10.0.0.2", cidr: 30 });
    addLink(rb.id, swb.id, { ip: "192.168.2.1", cidr: 24 }); addLink(swb.id, sb.id); addLink(swb.id, pb.id);
    S.task = null;
  } else S.task = null;
  save(); draw(); panel(); fillSrc();
  $("#sLog").textContent = S.task ? "Exercice chargé : " + S.task : "$ prêt";
  if (k === "exo") { $("#pDst").value = "192.168.2.10"; $("#pSrc").value = S.devs[0].id; }
}
const save = () => store.set("ef-sim", S);

/* ---------- Dessin ---------- */
const portrait = () => stage.clientWidth < 560;
const px = d => { const fx = portrait() ? d.y : d.x, fy = portrait() ? d.x : d.y; return { x: 40 + fx * (stage.clientWidth - 80), y: 44 + fy * (stage.clientHeight - 110) }; };
function draw() {
  if (!stage.clientWidth) return;
  let h = "";
  S.links.forEach(l => {
    const A = dev(l.a), B = dev(l.b), a = px(A), b = px(B), on = sel && sel.id === l.id;
    h += `<g class="slink${on ? " sel" : ""}" data-l="${l.id}"><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="transparent" stroke-width="18"/>
      <line class="v" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#5b6f9f" stroke-opacity=".7" stroke-width="2.2" pointer-events="none"/></g>`;
    [[A, a, b], [B, b, a]].forEach(([D, p, q]) => {
      if (D.type !== "router") return;
      const f = D.ifs[l.id], len = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / len, uy = (q.y - p.y) / len;
      const vert = Math.abs(ux) <= .3, tx = vert ? p.x + 30 : p.x + ux * 30, ty = vert ? p.y + uy * 36 + 4 : p.y + uy * 30 - 10, anc = vert ? "start" : ux > 0 ? "start" : "end";
      h += `<text x="${tx}" y="${ty}" text-anchor="${anc}" font-size="10.5" font-family="JetBrains Mono, monospace" fill="${f && f.ip ? "#7ec8ff" : "#ffb547"}" style="paint-order:stroke;stroke:#05070d;stroke-width:3px" pointer-events="none">${esc(ifName(D, l))}${f && f.ip ? " ." + f.ip.split(".")[3] : " ?"}</text>`;
    });
  });
  h += `<g class="spk"></g>`;
  S.devs.forEach(d => {
    const p = px(d), on = sel && sel.id === d.id, src = cableFrom === d.id;
    const lbl = isHost(d) ? (d.ip ? `${d.ip}/${d.cidr}` : "pas d'IP") : d.type === "router" ? `${linksOf(d.id).length} interface${linksOf(d.id).length > 1 ? "s" : ""}` : "switch";
    h += `<g class="snode${on ? " sel" : ""}${src ? " src" : ""}" data-d="${d.id}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${esc(d.name)}">
      <rect class="b" x="-24" y="-24" width="48" height="48" rx="12" fill="#0a1022" stroke="#22e5ff" stroke-width="1.6"/>
      <path d="${ICONS[d.type]}" transform="translate(-12 -12)" fill="none" stroke="#22e5ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>
      <text y="40" text-anchor="middle" font-size="12.5" font-weight="600" fill="#e6ecff" style="paint-order:stroke;stroke:#05070d;stroke-width:4px" pointer-events="none">${esc(d.name)}</text>
      <text y="55" text-anchor="middle" font-size="10.5" font-family="JetBrains Mono, monospace" fill="${isHost(d) && !d.ip ? "#ffb547" : "#8d98b8"}" style="paint-order:stroke;stroke:#05070d;stroke-width:3px" pointer-events="none">${esc(lbl)}</text></g>`;
  });
  if (!S.devs.length) h += `<text x="50%" y="50%" text-anchor="middle" fill="#5b6585" font-size="15">Plan de travail vide : ajoutez des équipements avec la barre ci-dessus</text>`;
  svg.innerHTML = h;
}
const sRO = new ResizeObserver(draw); sRO.observe(stage);

/* ---------- Interactions sur le plan ---------- */
svg.addEventListener("pointerdown", e => {
  const n = e.target.closest(".snode"), l = e.target.closest(".slink");
  if (n) {
    const d = dev(n.dataset.d), r = stage.getBoundingClientRect();
    drag = { id: d.id, sx: e.clientX, sy: e.clientY, moved: false, r };
    svg.setPointerCapture(e.pointerId); e.preventDefault();
  } else if (l) { clickLink(l.dataset.l); }
  else { if (mode === "cable" && cableFrom) { cableFrom = null; draw(); } else if (sel) { sel = null; draw(); panel(); } }
});
svg.addEventListener("pointermove", e => {
  if (!drag) return;
  if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 4) drag.moved = true;
  if (!drag.moved || mode !== "sel") return;
  const d = dev(drag.id), r = drag.r;
  const fx = Math.min(1, Math.max(0, (e.clientX - r.left - 40) / (r.width - 80))), fy = Math.min(1, Math.max(0, (e.clientY - r.top - 44) / (r.height - 110)));
  if (portrait()) { d.x = fy; d.y = fx; } else { d.x = fx; d.y = fy; }
  draw();
});
svg.addEventListener("pointerup", () => {
  if (!drag) return;
  const { id, moved } = drag; drag = null;
  if (moved && mode === "sel") { save(); return; }
  clickDev(id);
});
svg.addEventListener("keydown", e => { const n = e.target.closest(".snode"); if (n && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); clickDev(n.dataset.d); } });
function clickDev(id) {
  if (mode === "cable") {
    if (!cableFrom) { cableFrom = id; $("#sCap").textContent = `Câble depuis ${dev(id).name} : cliquez le second équipement`; }
    else if (cableFrom === id) { cableFrom = null; }
    else { const l = addLink(cableFrom, id); if (l) { toast(`Câble ${dev(l.a).name} ↔ ${dev(l.b).name} posé`); save(); fillSrc(); } cableFrom = null; $("#sCap").textContent = "Mode câble : cliquez deux équipements à relier"; }
    draw(); return;
  }
  sel = { kind: "dev", id }; draw(); panel();
}
function clickLink(id) { if (mode !== "sel") return; sel = { kind: "link", id }; draw(); panel(); }
function setMode(m) {
  mode = m; cableFrom = null;
  $("#sSel").setAttribute("aria-pressed", m === "sel"); $("#sCable").setAttribute("aria-pressed", m === "cable");
  stage.classList.toggle("cabling", m === "cable");
  $("#sCap").textContent = m === "cable" ? "Mode câble : cliquez deux équipements à relier" : "Mode déplacer : glissez les équipements, cliquez pour les configurer";
  draw();
}
$("#sSel").addEventListener("click", () => setMode("sel"));
$("#sCable").addEventListener("click", () => setMode("cable"));
$("#sDel").addEventListener("click", () => { if (!sel) return toast("Sélectionnez d'abord un équipement ou un câble"); remove(sel); save(); draw(); panel(); fillSrc(); });
$$("[data-add]").forEach(b => b.addEventListener("click", () => {
  const n = S.devs.length, d = addDev(b.dataset.add, .15 + (n * .17) % .7, .2 + ((n * .29) % .6));
  sel = { kind: "dev", id: d.id }; save(); draw(); panel(); fillSrc();
}));
$("#sPreset").addEventListener("change", e => { if (e.target.value) preset(e.target.value); e.target.value = ""; });
document.addEventListener("keydown", e => {
  if ($("#t-sim").hidden || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if ((e.key === "Delete" || e.key === "Backspace") && sel) { e.preventDefault(); remove(sel); save(); draw(); panel(); fillSrc(); }
  if (e.key === "Escape") { cableFrom = null; sel = null; draw(); panel(); }
  if (e.key.toLowerCase() === "c" && !e.ctrlKey) setMode(mode === "cable" ? "sel" : "cable");
});

/* ---------- Panneau de configuration ---------- */
function panel() {
  const box = $("#sCfg");
  if (!sel) {
    box.innerHTML = `<p class="eyebrow">// configuration</p><h3>${S.task ? "Exercice" : "Mode d'emploi"}</h3>
      ${S.task ? `<p style="color:var(--amb);font-size:15px">${esc(S.task)}</p><button class="btn" id="sCheck">Vérifier</button>` : `<p style="color:var(--muted);font-size:14.5px">1. Ajoutez des équipements. 2. Mode <b>Câble</b> (touche C) : cliquez deux équipements. 3. Cliquez un équipement pour régler ses adresses. 4. Lancez un ping.</p>`}
      <div class="k"><span>Équipements</span><b>${S.devs.length}</b></div><div class="k"><span>Câbles</span><b>${S.links.length}</b></div>
      ${dupes().length ? `<p style="color:var(--red);font-size:14px">⚠ Adresse en double : ${dupes().map(esc).join(", ")}</p>` : ""}`;
    $("#sCheck")?.addEventListener("click", check);
    return;
  }
  if (sel.kind === "link") {
    const l = S.links.find(x => x.id === sel.id);
    box.innerHTML = `<p class="eyebrow">// câble</p><h3>${esc(dev(l.a).name)} ↔ ${esc(dev(l.b).name)}</h3><p style="color:var(--muted);font-size:14.5px">Câble Ethernet droit. Appuyez sur Suppr pour le retirer.</p><button class="btn ghost" id="cDel">Supprimer le câble</button>`;
    $("#cDel").addEventListener("click", () => { remove(sel); save(); draw(); panel(); });
    return;
  }
  const d = dev(sel.id);
  let h = `<p class="eyebrow">// ${d.type === "pc" ? "pc" : d.type === "server" ? "serveur" : d.type}</p><div class="cfg">
    <label class="lbl" for="cName">Nom</label><input id="cName" value="${esc(d.name)}" maxlength="16">`;
  if (isHost(d)) h += `<label class="lbl">Adresse IP / préfixe</label><div class="row"><input id="cIp" value="${esc(d.ip)}" placeholder="192.168.1.10" inputmode="decimal"><input id="cCidr" value="/${d.cidr}" inputmode="numeric"></div>
    <label class="lbl" for="cGw">Passerelle par défaut</label><input id="cGw" value="${esc(d.gw)}" placeholder="192.168.1.1" inputmode="decimal">
    <p class="lbl" id="cHint"></p>`;
  if (d.type === "router") {
    const ls = linksOf(d.id);
    h += ls.length ? ls.map(l => { const f = d.ifs[l.id] || { ip: "", cidr: 24 }; return `<div class="ifc"><b>${ifName(d, l)} → ${esc(dev(other(l, d.id)).name)}</b><div class="row"><input data-if="${l.id}" data-f="ip" value="${esc(f.ip)}" placeholder="adresse IP" inputmode="decimal"><input data-if="${l.id}" data-f="cidr" value="/${f.cidr}" inputmode="numeric"></div></div>`; }).join("") : `<p class="lbl">Reliez le routeur pour créer ses interfaces.</p>`;
    h += `<label class="lbl" for="cRoutes">Routes statiques (une par ligne : réseau/préfixe via passerelle)</label><textarea id="cRoutes" placeholder="192.168.2.0/24 via 10.0.0.2&#10;0.0.0.0/0 via 10.0.0.2">${esc(d.routes)}</textarea><p class="lbl" id="cRHint"></p>`;
  }
  if (d.type === "switch") h += `<p class="lbl">Ports utilisés : ${linksOf(d.id).length}/8 — ${linksOf(d.id).map(l => esc(dev(other(l, d.id)).name)).join(", ") || "aucun"}</p><p style="color:var(--muted);font-size:14px">Un switch travaille en couche 2 : il n'a pas besoin d'adresse IP pour relayer les trames.</p>`;
  h += `<button class="btn ghost" id="cDelDev">Supprimer ${esc(d.name)}</button></div>`;
  box.innerHTML = h;
  const v = (el, ok) => el.classList.toggle("bad", !ok);
  $("#cName").addEventListener("input", e => { d.name = e.target.value.trim() || d.name; save(); draw(); fillSrc(); });
  const cid = s => { const n = parseInt(String(s).replace("/", ""), 10); return n >= 0 && n <= 32 ? n : null; };
  if (isHost(d)) {
    const hint = () => { $("#cHint").textContent = d.ip && d.gw && parseIp(d.ip) !== null && parseIp(d.gw) !== null && !sameNet(parseIp(d.ip), parseIp(d.gw), d.cidr) ? "⚠ La passerelle n'est pas dans le même réseau que l'adresse." : ""; };
    $("#cIp").addEventListener("input", e => { const ok = !e.target.value || parseIp(e.target.value) !== null; v(e.target, ok); if (ok) { d.ip = e.target.value.trim(); save(); draw(); hint(); } });
    $("#cCidr").addEventListener("input", e => { const c = cid(e.target.value); v(e.target, c !== null); if (c !== null) { d.cidr = c; save(); draw(); hint(); } });
    $("#cGw").addEventListener("input", e => { const ok = !e.target.value || parseIp(e.target.value) !== null; v(e.target, ok); if (ok) { d.gw = e.target.value.trim(); save(); hint(); } });
    hint();
  }
  if (d.type === "router") {
    $$("[data-if]", box).forEach(inp => inp.addEventListener("input", e => {
      const f = d.ifs[inp.dataset.if] ||= { ip: "", cidr: 24 };
      if (inp.dataset.f === "ip") { const ok = !e.target.value || parseIp(e.target.value) !== null; v(inp, ok); if (ok) f.ip = e.target.value.trim(); }
      else { const c = cid(e.target.value); v(inp, c !== null); if (c !== null) f.cidr = c; }
      save(); draw();
    }));
    const rh = () => { const bad = parseRoutes(d.routes).filter(r => r.err); $("#cRHint").textContent = bad.length ? `⚠ Ligne incomprise : « ${bad[0].raw} »` : ""; };
    $("#cRoutes").addEventListener("input", e => { d.routes = e.target.value; save(); rh(); }); rh();
  }
  $("#cDelDev").addEventListener("click", () => { remove(sel); save(); draw(); panel(); fillSrc(); });
}
function parseRoutes(txt) {
  return String(txt || "").split("\n").map(s => s.trim()).filter(Boolean).map(raw => {
    const m = raw.match(/^(\d+\.\d+\.\d+\.\d+)\s*\/\s*(\d{1,2})\s+(?:via\s+)?(\d+\.\d+\.\d+\.\d+)$/i);
    if (!m || parseIp(m[1]) === null || parseIp(m[3]) === null || +m[2] > 32) return { raw, err: true };
    return { raw, net: parseIp(m[1]), cidr: +m[2], nh: parseIp(m[3]) };
  });
}
function dupes() {
  const seen = {}, d = [];
  S.devs.forEach(x => { const ips = isHost(x) ? [x.ip] : Object.values(x.ifs).map(f => f.ip); ips.filter(Boolean).forEach(ip => { if (seen[ip]) d.push(ip); seen[ip] = 1; }); });
  return [...new Set(d)];
}
function fillSrc() {
  const cur = $("#pSrc").value, hosts = S.devs.filter(isHost);
  $("#pSrc").innerHTML = hosts.map(d => `<option value="${d.id}">${esc(d.name)}${d.ip ? " (" + esc(d.ip) + ")" : ""}</option>`).join("") || `<option value="">aucun PC</option>`;
  if (hosts.some(d => d.id === cur)) $("#pSrc").value = cur;
}

/* ---------- Moteur de routage ---------- */
function ifaces(d) {
  if (isHost(d)) { const l = linksOf(d.id)[0]; return l && d.ip ? [{ dev: d, link: l, ip: parseIp(d.ip), cidr: d.cidr }] : []; }
  if (d.type === "router") return linksOf(d.id).map(l => { const f = d.ifs[l.id]; return f && parseIp(f.ip) !== null ? { dev: d, link: l, ip: parseIp(f.ip), cidr: f.cidr, name: ifName(d, l) } : null; }).filter(Boolean);
  return [];
}
/* Trouve, dans le domaine de diffusion d'une interface, l'équipement qui porte l'IP cherchée (traverse les switchs). */
function arp(fromDev, link, ip) {
  const start = other(link, fromDev.id), prev = { [start]: fromDev.id }, q = [start], seen = new Set([fromDev.id]);
  const done = [];
  while (q.length) {
    const u = q.shift(); if (seen.has(u)) continue; seen.add(u);
    const D = dev(u);
    if (D.type === "switch") linksOf(u).forEach(l => { const o = other(l, u); if (!seen.has(o)) { if (!(o in prev)) prev[o] = u; q.push(o); } });
    else done.push(u);
  }
  for (const id of done) {
    const D = dev(id), f = ifaces(D).find(i => i.ip === ip && (D.type !== "router" || reachVia(D, i.link, fromDev, link)));
    if (f) { const path = []; for (let u = id; u != null; u = u === fromDev.id ? null : prev[u]) path.unshift(u); path.unshift(fromDev.id); return { iface: f, path: [...new Set(path)] }; }
  }
  return null;
}
/* Vérifie que l'interface du routeur est bien du côté du segment exploré. */
function reachVia(R, rLink, fromDev, fromLink) {
  const start = other(rLink, R.id); if (start === fromDev.id) return rLink.id === fromLink.id;
  const seen = new Set([R.id]), q = [start];
  while (q.length) { const u = q.shift(); if (seen.has(u)) continue; seen.add(u); if (u === fromDev.id) return true; if (dev(u).type === "switch") linksOf(u).forEach(l => q.push(other(l, u))); }
  return false;
}
/* Achemine un paquet depuis un équipement vers une IP. Renvoie { ok, path, hops, err, errIp }. */
function route(src, dst) {
  let path = [src.id], hops = 0, cur = src;
  const own = d => ifaces(d).some(i => i.ip === dst);
  if (own(src)) return { ok: true, path, hops };
  if (isHost(src)) {
    const i = ifaces(src)[0];
    if (!linksOf(src.id).length) return { err: `${src.name} n'est relié à rien.` };
    if (!i) return { err: `${src.name} n'a pas d'adresse IP.` };
    if (sameNet(i.ip, dst, i.cidr)) { const r = arp(src, i.link, dst); return r ? { ok: true, path: r.path, hops } : { err: `Hôte ${toIp(dst)} introuvable sur le réseau local (pas de réponse ARP).`, errIp: toIp(i.ip) }; }
    const gw = parseIp(src.gw);
    if (gw === null) return { err: `${src.name} n'a pas de passerelle par défaut pour sortir de son réseau.` };
    if (!sameNet(i.ip, gw, i.cidr)) return { err: `La passerelle ${src.gw} n'est pas dans le réseau de ${src.name}.` };
    const g = arp(src, i.link, gw);
    if (!g || g.iface.dev.type !== "router") return { err: `Passerelle ${src.gw} injoignable depuis ${src.name}.` };
    path = g.path; cur = g.iface.dev;
  }
  for (let n = 0; n < 10; n++) {
    hops++;
    if (own(cur)) return { ok: true, path, hops };
    const conn = ifaces(cur).find(i => sameNet(i.ip, dst, i.cidr));
    if (conn) { const r = arp(cur, conn.link, dst); return r ? { ok: true, path: path.concat(r.path.slice(1)), hops } : { err: `${cur.name} : hôte ${toIp(dst)} absent du réseau connecté.`, errIp: toIp(conn.ip) }; }
    const rt = parseRoutes(cur.routes).filter(r => !r.err && sameNet(r.net, dst, r.cidr)).sort((a, b) => b.cidr - a.cidr)[0];
    if (!rt) return { err: `${cur.name} : aucune route vers ${toIp(dst)}.`, errIp: toIp((ifaces(cur)[0] || {}).ip || 0) };
    const out = ifaces(cur).find(i => sameNet(i.ip, rt.nh, i.cidr));
    if (!out) return { err: `${cur.name} : le prochain saut ${toIp(rt.nh)} n'est sur aucun réseau connecté.` };
    const nh = arp(cur, out.link, rt.nh);
    if (!nh || nh.iface.dev.type !== "router") return { err: `${cur.name} : prochain saut ${toIp(rt.nh)} injoignable.` };
    path = path.concat(nh.path.slice(1)); cur = nh.iface.dev;
  }
  return { err: "Boucle de routage : TTL expiré." };
}

/* ---------- Ping animé ---------- */
const sLog = $("#sLog");
const log = (t, c = "") => { sLog.insertAdjacentHTML("beforeend", `<span class="${c}">${esc(t)}</span>\n`); sLog.scrollTop = sLog.scrollHeight; };
ANIM.push(() => {
  const g = svg.querySelector(".spk"); if (!g) return;
  let h = "";
  packets = packets.filter(p => {
    p.t += p.v;
    if (p.t >= 1) { p.t = 0; p.seg++; if (p.seg >= p.path.length - 1) { p.done(); return false; } }
    const A = dev(p.path[p.seg]), B = dev(p.path[p.seg + 1]); if (!A || !B) { p.done(); return false; }
    const a = px(A), b = px(B);
    h += `<rect x="${a.x + (b.x - a.x) * p.t - 7}" y="${a.y + (b.y - a.y) * p.t - 5}" width="14" height="10" rx="2" fill="${p.col}" style="filter:drop-shadow(0 0 6px ${p.col})"/>`;
    return true;
  });
  g.innerHTML = h;
});
const travel = (path, col, v = .06) => new Promise(res => { if (reduce || path.length < 2) return setTimeout(res, 100); packets.push({ path, seg: 0, t: 0, v, col, done: res }); });
async function ping(srcId, dstTxt, quiet) {
  const src = dev(srcId), dst = parseIp(dstTxt);
  if (!src) { log("Choisissez une source.", "er"); return false; }
  if (dst === null) { $("#pDst").classList.add("bad"); log("Adresse de destination invalide.", "er"); return false; }
  $("#pDst").classList.remove("bad");
  sLog.innerHTML = "";
  log(`${src.name}> ping ${toIp(dst)}`, "cy");
  log(`Envoi d'une requête ping sur ${toIp(dst)} avec 32 octets de données :`);
  const fw = route(src, dst);
  let ok = 0;
  const target = fw.ok ? dev(fw.path[fw.path.length - 1]) : null;
  const back = fw.ok ? route(target, ifaces(src)[0].ip) : null;
  for (let i = 0; i < 4; i++) {
    if (fw.ok && back.ok) {
      if (i === 0 || i === 3) { await travel(fw.path, "#ffb547", i ? .12 : .06); await travel(back.path, "#3cffa0", i ? .12 : .06); } else await sleep(250);
      log(`Réponse de ${toIp(dst)} : octets=32 temps=${1 + Math.round(Math.random() * 3 * (fw.hops + 1))} ms TTL=${128 - fw.hops}`, "ok"); ok++;
    } else {
      if (i === 0 && fw.path) await travel(fw.path, "#ff4d6d");
      else await sleep(350);
      if (!fw.ok && fw.errIp) log(`Réponse de ${fw.errIp} : impossible de joindre l'hôte de destination.`, "er");
      else log("Délai d'attente de la demande dépassé.", "er");
    }
  }
  log(`\nStatistiques : envoyés = 4, reçus = ${ok}, perdus = ${4 - ok} (${(4 - ok) * 25} % de perte)`, ok ? "ok" : "er");
  if (!fw.ok) log("Diagnostic : " + fw.err, "am");
  else if (!back.ok) log("Diagnostic : l'aller passe mais pas le retour. " + back.err, "am");
  else log(`Chemin : ${fw.path.map(id => dev(id).name).join(" → ")}`, "dim");
  return ok === 4;
}
$("#pGo").addEventListener("click", async () => { if (busy) return; busy = true; $("#pGo").disabled = true; await ping($("#pSrc").value, $("#pDst").value); busy = false; $("#pGo").disabled = false; });
$("#pDst").addEventListener("keydown", e => { if (e.key === "Enter") $("#pGo").click(); });
async function check() {
  const pc1 = S.devs.find(d => d.name === "PC1"), srv = S.devs.find(d => d.name === "SRV-WEB");
  if (!pc1 || !srv) return toast("Rechargez l'exercice pour le vérifier");
  $("#pSrc").value = pc1.id; $("#pDst").value = srv.ip;
  busy = true; const ok = await ping(pc1.id, srv.ip); busy = false;
  if (ok) { toast("Bravo, le réseau fonctionne !"); log("✓ Exercice réussi : PC1 joint SRV-WEB dans les deux sens.", "ok"); S.task = null; save(); panel(); }
  else log("✗ Pas encore : relisez le diagnostic ci-dessus.", "am");
}

/* ---------- Démarrage ---------- */
const saved = store.get("ef-sim", null);
if (saved && saved.devs && saved.devs.length) { S = saved; S.seq = Math.max(S.seq || 1, ...S.devs.map(d => +d.id.slice(1) + 1), ...S.links.map(l => +l.id.slice(1) + 1)); draw(); panel(); fillSrc(); }
else preset("lan");
if (!$("#pDst").value) $("#pDst").value = "192.168.2.10";
LAB.onShow.sim = () => { draw(); };
}
