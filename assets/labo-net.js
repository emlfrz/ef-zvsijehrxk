/* Labo — socle : utilitaires IP, moteur de schéma, onglets, « Mes infras ». */
window.LAB = (() => {
const { $, $$, esc, todo, reduce } = UI;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Utilitaires IPv4 ---------- */
const parseIp = s => { const m = String(s || "").trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/); if (!m) return null; const o = m.slice(1).map(Number); if (o.some(x => x > 255)) return null; return ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0; };
const toIp = n => [24, 16, 8, 0].map(s => (n >>> s) & 255).join(".");
const maskOf = c => c <= 0 ? 0 : (0xFFFFFFFF << (32 - c)) >>> 0;
const netOf = (ip, c) => (ip & maskOf(c)) >>> 0;
const sameNet = (a, b, c) => netOf(a, c) === netOf(b, c);
const cidrOfMask = m => { const n = parseIp(m); if (n === null) return null; const c = n.toString(2).padStart(32, "0"); return /^1*0*$/.test(c) ? c.indexOf("0") === -1 ? 32 : c.indexOf("0") : null; };

/* ---------- Moteur de schéma réseau ---------- */
const ICONS = {
  cloud: "M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z",
  router: "M12 4v6m0 4v6M4 12h6m4 0h6M9.5 6.5 12 4l2.5 2.5M9.5 17.5 12 20l2.5-2.5",
  switch: "M4 9h13l-3-3M20 15H7l3 3",
  pc: "M4 5h16v10H4zM9 19h6M12 15v4",
  server: "M5 4h14v6H5zM5 14h14v6H5zM8 7h.01M8 17h.01",
  vm: "M4 6h16v12H4zM4 10h16M7 8h.01M10 8h.01"
};
const NETS = [];
function Net(stage, svg, o = {}) {
  const net = { nodes: [], links: [], P: {}, packets: [], status: {}, linkState: {}, sel: null, inView: false };
  const key = (a, b) => [a, b].sort().join("|");
  net.set = (nodes, links) => { net.nodes = nodes; net.links = links; net.packets = []; net.status = {}; net.linkState = {}; net.sel = null; net.draw(); };
  net.node = id => net.nodes.find(n => n.id === id);
  net.layout = () => {
    const W = stage.clientWidth, H = stage.clientHeight, portrait = W < 560, px = 56, pt = 54, pb = 60;
    net.P = {};
    net.nodes.forEach(n => {
      const fx = portrait ? n.y : n.x, fy = portrait ? n.x : n.y;
      net.P[n.id] = { x: px + fx * (W - 2 * px), y: pt + fy * (H - pt - pb), side: portrait && fx > .3 && fx < .6 && fy < .8 };
    });
  };
  net.draw = () => {
    if (!net.nodes.length || !stage.clientWidth) return;
    net.layout();
    const P = net.P;
    let h = "<g class='links'>";
    net.links.forEach(([a, b, mon]) => {
      const k = key(a, b), st = net.linkState[k];
      const col = st === "ok" ? "#3cffa0" : st === "bad" ? "#ff4d6d" : mon ? "#3cffa0" : "#5b6f9f";
      if (o.linkClick) h += `<line class="lh" data-k="${k}" x1="${P[a].x}" y1="${P[a].y}" x2="${P[b].x}" y2="${P[b].y}" stroke="transparent" stroke-width="22"/>`;
      h += `<line class="lk" x1="${P[a].x}" y1="${P[a].y}" x2="${P[b].x}" y2="${P[b].y}" stroke="${col}" stroke-opacity="${st ? 1 : mon ? .6 : .55}" stroke-width="${st ? 3 : 2}" ${mon && !st ? 'stroke-dasharray="5 6"' : ""} style="pointer-events:none${st ? ";filter:drop-shadow(0 0 6px " + col + ")" : ""}"/>`;
    });
    h += "</g><g class='pk'></g>";
    net.nodes.forEach(n => {
      const p = P[n.id], st = net.status[n.id], ring = st === "ok" ? "#3cffa0" : st === "bad" ? "#ff4d6d" : "#22e5ff";
      h += `<g class="nd${net.sel === n.id ? " sel" : ""}" data-n="${n.id}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${esc(n.name)}">
        <rect class="b" x="-24" y="-24" width="48" height="48" rx="12" fill="${n.mine ? "#22e5ff" : "#0a1022"}" stroke="${ring}" stroke-width="${st ? 2.5 : 1.5}" ${n.mine || st ? `style="filter:drop-shadow(0 0 8px ${ring})"` : ""}/>
        <path d="${ICONS[n.k]}" transform="translate(-12 -12)" fill="none" stroke="${n.mine ? "#02121a" : "#22e5ff"}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <text ${p.side ? 'x="-32" y="5" text-anchor="end"' : 'y="42" text-anchor="middle"'} font-size="12.5" font-weight="600" fill="#e6ecff" style="paint-order:stroke;stroke:#05070d;stroke-width:4px">${esc(n.name)}</text></g>`;
    });
    svg.innerHTML = h;
    $$(".nd", svg).forEach(g => {
      g.addEventListener("click", () => o.onNode && o.onNode(g.dataset.n));
      g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); o.onNode && o.onNode(g.dataset.n); } });
    });
    if (o.linkClick) $$(".lh", svg).forEach(l => l.addEventListener("click", () => o.onLink && o.onLink(l.dataset.k)));
  };
  net.travel = (path, col, v = .05) => new Promise(res => {
    if (reduce || path.length < 2) return setTimeout(res, 120);
    net.packets.push({ path, seg: 0, t: 0, v, col, r: 6, done: res });
  });
  net.spawn = () => {
    if (!o.ambient || !net.ambientOn || !net.inView || document.hidden || reduce) return;
    const l = net.links[Math.floor(Math.random() * net.links.length)];
    net.packets.push({ path: Math.random() < .5 ? [l[0], l[1]] : [l[1], l[0]], seg: 0, t: 0, v: .012 + Math.random() * .01, col: l[2] ? "#3cffa0" : "#22e5ff", r: 3.5 });
  };
  net.frame = () => {
    const g = svg.querySelector(".pk"); if (!g) return;
    let h = "";
    net.packets = net.packets.filter(p => {
      p.t += p.v;
      if (p.t >= 1) { p.t = 0; p.seg++; if (p.seg >= p.path.length - 1) { p.done && p.done(); return false; } }
      const a = net.P[p.path[p.seg]], b = net.P[p.path[p.seg + 1]];
      if (!a || !b) { p.done && p.done(); return false; }
      h += `<circle cx="${a.x + (b.x - a.x) * p.t}" cy="${a.y + (b.y - a.y) * p.t}" r="${p.r}" fill="${p.col}" style="filter:drop-shadow(0 0 6px ${p.col})"/>`;
      return true;
    });
    g.innerHTML = h;
  };
  net.path = (from, to) => {
    const adj = {}; net.links.forEach(([a, b]) => { (adj[a] ||= []).push(b); (adj[b] ||= []).push(a); });
    const prev = { [from]: null }, q = [from];
    while (q.length) { const u = q.shift(); if (u === to) break; for (const v of adj[u] || []) if (!(v in prev)) { prev[v] = u; q.push(v); } }
    if (!(to in prev)) return null;
    const p = []; for (let u = to; u != null; u = prev[u]) p.unshift(u); return p;
  };
  net.key = key;
  const ro = new ResizeObserver(() => net.draw()); ro.observe(stage);
  const io = new IntersectionObserver(es => { net.inView = es[0].isIntersecting; }, { threshold: .05 }); io.observe(stage);
  NETS.push(net);
  return net;
}
const ANIM = [];
(function loop() { NETS.forEach(n => n.frame()); ANIM.forEach(f => f()); requestAnimationFrame(loop); })();
setInterval(() => NETS.forEach(n => n.spawn()), 420);

/* ---------- Onglets ---------- */
const TABS = [
  { id: "infras", i: "⌁", t: "Mes infras", s: "Schémas des SAÉ" },
  { id: "sim", i: "◫", t: "Simulateur", s: "Façon Packet Tracer" },
  { id: "cli", i: "#", t: "Console Cisco", s: "IOS et missions" },
  { id: "wire", i: "≋", t: "Wireshark", s: "Analyse de trames" },
  { id: "defis", i: "▶", t: "Défis", s: "Panne, tickets, quiz" },
  { id: "osi", i: "7", t: "Modèle OSI", s: "Encapsulation" },
  { id: "subnet", i: "/", t: "Sous-réseaux", s: "Calcul et VLSM" }
];
const ALIAS = { jeu: "defis", topo: "infras" };
const onShow = {};
let curTab = null;
$("#rail").innerHTML = TABS.map(t => `<button class="rt" role="tab" id="rt-${t.id}" data-t="${t.id}" aria-controls="t-${t.id}"><i>${t.i}</i><span><b>${t.t}</b><small>${t.s}</small></span></button>`).join("");
function show(id, push) {
  id = ALIAS[id] || id; if (!TABS.find(t => t.id === id)) id = "infras";
  if (id === curTab) return;
  curTab = id;
  $$(".rt").forEach(b => { const on = b.dataset.t === id; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on) b.scrollIntoView({ block: "nearest", inline: "nearest" }); });
  $$(".tool").forEach(p => { p.hidden = p.id !== "t-" + id; });
  if (push) history.replaceState(null, "", "#" + id);
  requestAnimationFrame(() => { NETS.forEach(n => n.draw()); onShow[id] && onShow[id](); UI.fx($("#t-" + id)); });
}
$$(".rt").forEach(b => b.addEventListener("click", () => { show(b.dataset.t, true); if (innerWidth < 980) $(".deck").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }));
$("#rail").addEventListener("keydown", e => {
  if (!/Arrow(Up|Down|Left|Right)/.test(e.key)) return; e.preventDefault();
  const i = TABS.findIndex(t => t.id === curTab), n = TABS[(i + (/Down|Right/.test(e.key) ? 1 : -1) + TABS.length) % TABS.length].id;
  show(n, true); $("#rt-" + n).focus();
});
addEventListener("hashchange", () => show(location.hash.slice(1), false));

/* ---------- Mes infras ---------- */
let T = TOPOS[Object.keys(TOPOS)[0]], pinging = false;
const tNet = Net($("#tStage"), $("#tSvg"), { ambient: true, onNode: id => showNode(id) });
tNet.ambientOn = !reduce;
function showNode(id) {
  tNet.sel = id; tNet.draw();
  const n = tNet.node(id);
  $("#tInfo").innerHTML = n ? `<p class="eyebrow">${n.mine ? "// ma partie" : "// élément du réseau"}</p><h3>${esc(n.name)}</h3>
    ${n.role ? `<p style="color:var(--muted);font-size:15px">${esc(n.role)}</p>` : todo("le rôle de cette machine")}
    ${n.os ? `<div class="k"><span>Système</span><b>${esc(n.os)}</b></div>` : ""}
    <div class="k"><span>Liaisons</span><b>${T.links.filter(l => l[0] === id || l[1] === id).length}</b></div>`
    : `<p class="eyebrow">// ${esc(T.label)}</p><h3>Cliquez une machine</h3><p style="color:var(--muted);font-size:15px">Son rôle s'affiche ici. Les liens verts en pointillés représentent la supervision.</p>`;
}
function setTopo(k) {
  T = TOPOS[k];
  $$("#scen .chip").forEach(x => x.setAttribute("aria-pressed", x.dataset.k === k));
  $("#tCap").textContent = T.cap; $("#tLog").textContent = "$ en attente…";
  tNet.set(T.nodes, T.links); showNode(null);
}
$("#scen").innerHTML = Object.entries(TOPOS).map(([k, t]) => `<button class="chip" data-k="${k}">${esc(t.label)}</button>`).join("");
$$("#scen .chip").forEach(b => b.addEventListener("click", () => { if (!pinging) setTopo(b.dataset.k); }));
setTopo(Object.keys(TOPOS)[0]);
const ipOf = id => "10.0.0." + (10 + T.nodes.findIndex(n => n.id === id));
$("#pingBtn").addEventListener("click", async () => {
  if (pinging) return; pinging = true; $("#pingBtn").disabled = true;
  const path = T.ping, src = tNet.node(path[0]), dst = tNet.node(path[path.length - 1]), log = $("#tLog");
  log.textContent = `$ ping -c 3 ${dst.name}   (simulation)\nPING ${dst.name} (${ipOf(dst.id)}) depuis ${src.name}\n`;
  showNode(dst.id);
  const times = [];
  for (let i = 1; i <= 3; i++) {
    await tNet.travel(path, "#ffb547"); await tNet.travel([...path].reverse(), "#3cffa0");
    const ms = (.3 + Math.random() * 1.2).toFixed(2); times.push(+ms);
    log.textContent += `64 octets de ${ipOf(dst.id)} : icmp_seq=${i} ttl=64 temps=${ms} ms\n`; log.scrollTop = log.scrollHeight;
    await sleep(200);
  }
  log.textContent += `--- statistiques ---\n3 transmis, 3 reçus, 0 % de perte · rtt moy ${(times.reduce((a, b) => a + b) / 3).toFixed(2)} ms\nchemin : ${path.map(id => tNet.node(id).name).join(" → ")}`;
  log.scrollTop = log.scrollHeight; pinging = false; $("#pingBtn").disabled = false;
});
$("#trafBtn").addEventListener("click", e => {
  tNet.ambientOn = !tNet.ambientOn;
  e.currentTarget.textContent = tNet.ambientOn ? "Pause trafic" : "Reprendre le trafic";
  e.currentTarget.setAttribute("aria-pressed", tNet.ambientOn);
});
if (reduce) $("#trafBtn").textContent = "Reprendre le trafic";

const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
return { Net, ICONS, sleep, parseIp, toIp, maskOf, netOf, sameNet, cidrOfMask, show, onShow, ANIM, store, TABS };
})();
