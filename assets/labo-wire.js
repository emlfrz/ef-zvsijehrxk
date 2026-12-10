/* Labo — Wireshark simulé : trames construites octet par octet, arbre des en-têtes, hexadécimal, filtres, diagramme. */
{
const { $, $$, esc, reduce } = UI;
const { parseIp } = LAB;

/* ---------- Constructeur de trames ---------- */
function Writer() {
  const w = { b: [], layers: [] };
  let cur = null;
  w.u8 = v => w.b.push(v & 255);
  w.u16 = v => { w.u8(v >> 8); w.u8(v); };
  w.u32 = v => { w.u16(v >>> 16); w.u16(v & 65535); };
  w.mac = s => s.split(":").forEach(h => w.u8(parseInt(h, 16)));
  w.ip = s => s.split(".").forEach(o => w.u8(+o));
  w.str = s => [...s].forEach(c => w.u8(c.charCodeAt(0)));
  w.layer = (title, fn) => { const l = { title, start: w.b.length, fields: [] }; const prev = cur; cur = l; fn(); l.len = w.b.length - l.start; cur = prev; (prev ? prev.fields : w.layers).push(l); return l; };
  w.f = (label, fn) => { const s = w.b.length; fn(); cur.fields.push({ label, start: s, len: w.b.length - s }); };
  return w;
}
const MAC = { pc: "3c:52:82:1a:4f:07", gw: "00:1e:58:9b:10:01", bc: "ff:ff:ff:ff:ff:ff" };
const IP = { pc: "192.168.10.37", gw: "192.168.10.1", srv: "192.168.20.10" };
const flagNames = f => ["FIN", "SYN", "RST", "PSH", "ACK"].filter((n, i) => f & (1 << i));
function ipCsum(b, s) { let sum = 0; for (let i = 0; i < 20; i += 2) sum += (b[s + i] << 8) + b[s + i + 1]; while (sum >> 16) sum = (sum & 65535) + (sum >> 16); return (~sum) & 65535; }
function eth(w, dst, src, type, body) {
  w.layer(`Ethernet II, Src: ${src}, Dst: ${dst === MAC.bc ? "Broadcast (ff:ff:ff:ff:ff:ff)" : dst}`, () => {
    w.f(`Destination : ${dst}`, () => w.mac(dst)); w.f(`Source : ${src}`, () => w.mac(src)); w.f(`Type : ${type === 0x0806 ? "ARP (0x0806)" : "IPv4 (0x0800)"}`, () => w.u16(type));
  });
  body();
}
function ipv4(w, src, dst, proto, ttl, id, payLen, body) {
  const start = w.b.length;
  const l = w.layer(`Internet Protocol Version 4, Src: ${src}, Dst: ${dst}`, () => {
    w.f("0100 .... = Version : 4 · .... 0101 = Longueur d'en-tête : 20 octets", () => w.u8(0x45));
    w.f("Services différenciés : 0x00 (DSCP CS0)", () => w.u8(0));
    w.f(`Longueur totale : ${20 + payLen}`, () => w.u16(20 + payLen));
    w.f(`Identification : 0x${id.toString(16).padStart(4, "0")} (${id})`, () => w.u16(id));
    w.f("Drapeaux : 0x40, Don't fragment", () => w.u16(0x4000));
    w.f(`Durée de vie (TTL) : ${ttl}`, () => w.u8(ttl));
    w.f(`Protocole : ${proto === 6 ? "TCP (6)" : proto === 17 ? "UDP (17)" : "ICMP (1)"}`, () => w.u8(proto));
    w.f("Somme de contrôle de l'en-tête [validée]", () => w.u16(0));
    w.f(`Adresse source : ${src}`, () => w.ip(src)); w.f(`Adresse destination : ${dst}`, () => w.ip(dst));
  });
  const c = ipCsum(w.b, start); w.b[start + 10] = c >> 8; w.b[start + 11] = c & 255;
  l.fields[7].label = `Somme de contrôle de l'en-tête : 0x${c.toString(16).padStart(4, "0")} [validée]`;
  body();
}
function udp(w, sp, dp, len, body) {
  w.layer(`User Datagram Protocol, Src Port: ${sp}, Dst Port: ${dp}`, () => {
    w.f(`Port source : ${sp}`, () => w.u16(sp)); w.f(`Port destination : ${dp}${dp === 53 || sp === 53 ? " (domain)" : ""}`, () => w.u16(dp));
    w.f(`Longueur : ${8 + len}`, () => w.u16(8 + len)); w.f("Somme de contrôle : 0x9f3a [non vérifiée]", () => w.u16(0x9f3a));
  });
  body();
}
function tcp(w, sp, dp, seq, ack, flags, win, body) {
  w.layer(`Transmission Control Protocol, Src Port: ${sp}, Dst Port: ${dp}, Seq: ${seq}${flags & 16 ? ", Ack: " + ack : ""}`, () => {
    w.f(`Port source : ${sp}`, () => w.u16(sp)); w.f(`Port destination : ${dp}${dp === 80 || sp === 80 ? " (http)" : ""}`, () => w.u16(dp));
    w.f(`Numéro de séquence (relatif) : ${seq}`, () => w.u32(seq + 0x1a2b3c00)); w.f(`Numéro d'acquittement (relatif) : ${ack}`, () => w.u32(flags & 16 ? ack + 0x5e6f7000 : 0));
    w.f("Longueur d'en-tête : 20 octets", () => w.u8(0x50));
    w.f(`Drapeaux : 0x${flags.toString(16).padStart(3, "0")} (${flagNames(flags).join(", ")})`, () => w.u8(flags));
    w.f(`Fenêtre : ${win}`, () => w.u16(win)); w.f("Somme de contrôle : 0x4c1d [non vérifiée]", () => w.u16(0x4c1d)); w.f("Pointeur urgent : 0", () => w.u16(0));
  });
  if (body) body();
}
const P = [];
let T = 0;
function pkt(dt, o, build) {
  T += dt; const w = Writer(); build(w);
  P.push({ n: P.length + 1, t: T, ...o, bytes: w.b, layers: w.layers, len: w.b.length });
}
/* 1–2 : ARP */
pkt(0, { src: "3c:52:82:1a:4f:07", dst: "Broadcast", proto: "ARP", info: `Who has ${IP.gw}? Tell ${IP.pc}`, a: { protos: ["eth", "arp"], from: IP.pc, to: "Broadcast" } }, w => eth(w, MAC.bc, MAC.pc, 0x0806, () => w.layer("Address Resolution Protocol (request)", () => {
  w.f("Type de matériel : Ethernet (1)", () => w.u16(1)); w.f("Type de protocole : IPv4 (0x0800)", () => w.u16(0x800)); w.f("Taille adresse matérielle : 6", () => w.u8(6)); w.f("Taille adresse protocole : 4", () => w.u8(4));
  w.f("Opcode : request (1)", () => w.u16(1)); w.f(`MAC émetteur : ${MAC.pc}`, () => w.mac(MAC.pc)); w.f(`IP émetteur : ${IP.pc}`, () => w.ip(IP.pc));
  w.f("MAC cible : 00:00:00:00:00:00", () => w.mac("00:00:00:00:00:00")); w.f(`IP cible : ${IP.gw}`, () => w.ip(IP.gw));
})));
pkt(.000412, { src: "00:1e:58:9b:10:01", dst: "3c:52:82:1a:4f:07", proto: "ARP", info: `${IP.gw} is at ${MAC.gw}`, a: { protos: ["eth", "arp"], from: IP.gw, to: IP.pc } }, w => eth(w, MAC.pc, MAC.gw, 0x0806, () => w.layer("Address Resolution Protocol (reply)", () => {
  w.f("Type de matériel : Ethernet (1)", () => w.u16(1)); w.f("Type de protocole : IPv4 (0x0800)", () => w.u16(0x800)); w.f("Taille adresse matérielle : 6", () => w.u8(6)); w.f("Taille adresse protocole : 4", () => w.u8(4));
  w.f("Opcode : reply (2)", () => w.u16(2)); w.f(`MAC émetteur : ${MAC.gw}`, () => w.mac(MAC.gw)); w.f(`IP émetteur : ${IP.gw}`, () => w.ip(IP.gw));
  w.f(`MAC cible : ${MAC.pc}`, () => w.mac(MAC.pc)); w.f(`IP cible : ${IP.pc}`, () => w.ip(IP.pc));
})));
/* 3–4 : DNS */
const QN = "portfolio.local";
const qname = w => w.f(`Nom : ${QN}`, () => { QN.split(".").forEach(p => { w.u8(p.length); w.str(p); }); w.u8(0); });
pkt(.0021, { src: IP.pc, dst: IP.gw, proto: "DNS", info: `Standard query 0x7c21 A ${QN}`, a: { protos: ["eth", "ip", "udp", "dns"], sport: 52814, dport: 53 } }, w => eth(w, MAC.gw, MAC.pc, 0x800, () => ipv4(w, IP.pc, IP.gw, 17, 128, 0x3f21, 8 + 33, () => udp(w, 52814, 53, 33, () => w.layer("Domain Name System (query)", () => {
  w.f("Identifiant de transaction : 0x7c21", () => w.u16(0x7c21)); w.f("Drapeaux : 0x0100 Requête standard, récursion souhaitée", () => w.u16(0x0100));
  w.f("Questions : 1", () => w.u16(1)); w.f("Réponses : 0", () => w.u16(0)); w.f("Autorité : 0 · Additionnels : 0", () => { w.u16(0); w.u16(0); });
  w.layer(`Requête : ${QN} type A, classe IN`, () => { qname(w); w.f("Type : A (adresse IPv4)", () => w.u16(1)); w.f("Classe : IN", () => w.u16(1)); });
})))));
pkt(.0187, { src: IP.gw, dst: IP.pc, proto: "DNS", info: `Standard query response 0x7c21 A ${QN} A ${IP.srv}`, a: { protos: ["eth", "ip", "udp", "dns"], sport: 53, dport: 52814 } }, w => eth(w, MAC.pc, MAC.gw, 0x800, () => ipv4(w, IP.gw, IP.pc, 17, 64, 0x91aa, 8 + 49, () => udp(w, 53, 52814, 49, () => w.layer("Domain Name System (response)", () => {
  w.f("Identifiant de transaction : 0x7c21", () => w.u16(0x7c21)); w.f("Drapeaux : 0x8180 Réponse standard, sans erreur", () => w.u16(0x8180));
  w.f("Questions : 1", () => w.u16(1)); w.f("Réponses : 1", () => w.u16(1)); w.f("Autorité : 0 · Additionnels : 0", () => { w.u16(0); w.u16(0); });
  w.layer(`Requête : ${QN} type A, classe IN`, () => { qname(w); w.f("Type : A", () => w.u16(1)); w.f("Classe : IN", () => w.u16(1)); });
  w.layer(`Réponse : ${QN} type A, classe IN, adresse ${IP.srv}`, () => { w.f("Nom : pointeur vers la requête (0xc00c)", () => w.u16(0xc00c)); w.f("Type : A", () => w.u16(1)); w.f("Classe : IN", () => w.u16(1)); w.f("Durée de vie : 300 s", () => w.u32(300)); w.f("Longueur des données : 4", () => w.u16(4)); w.f(`Adresse : ${IP.srv}`, () => w.ip(IP.srv)); });
})))));
/* 5–14 : TCP + HTTP */
const CP = 50432, GET = `GET / HTTP/1.1\r\nHost: ${QN}\r\nUser-Agent: Mozilla/5.0\r\nAccept: text/html\r\n\r\n`;
const RESP = "HTTP/1.1 200 OK\r\nServer: nginx\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: 46\r\n\r\n<!DOCTYPE html><title>Portfolio</title><h1>Hi";
const T1 = (dt, fromPc, seq, ack, flags, info, payload, isHttp) => pkt(dt, {
  src: fromPc ? IP.pc : IP.srv, dst: fromPc ? IP.srv : IP.pc, proto: isHttp ? "HTTP" : "TCP", info,
  a: { protos: ["eth", "ip", "tcp"].concat(isHttp ? ["http"] : []), sport: fromPc ? CP : 80, dport: fromPc ? 80 : CP, flags }
}, w => eth(w, fromPc ? MAC.gw : MAC.pc, fromPc ? MAC.pc : MAC.gw, 0x800, () => ipv4(w, fromPc ? IP.pc : IP.srv, fromPc ? IP.srv : IP.pc, 6, fromPc ? 128 : 63, 0x4000 + P.length, 20 + (payload ? payload.length : 0), () => tcp(w, fromPc ? CP : 80, fromPc ? 80 : CP, seq, ack, flags, fromPc ? 64240 : 65160, payload ? () => w.layer(`Hypertext Transfer Protocol`, () => {
  payload.split("\r\n").forEach((ln, i, arr) => { if (i === arr.length - 1 && !ln) return; w.f(ln ? ln.slice(0, 70) + "\\r\\n" : "\\r\\n (fin des en-têtes)", () => w.str(ln + (i < arr.length - 1 ? "\r\n" : ""))); });
}) : null))));
T1(.0009, 1, 0, 0, 0x02, `${CP} → 80 [SYN] Seq=0 Win=64240 Len=0 MSS=1460`);
T1(.0011, 0, 0, 1, 0x12, `80 → ${CP} [SYN, ACK] Seq=0 Ack=1 Win=65160 Len=0`);
T1(.0002, 1, 1, 1, 0x10, `${CP} → 80 [ACK] Seq=1 Ack=1 Win=64240 Len=0`);
T1(.0004, 1, 1, 1, 0x18, "GET / HTTP/1.1", GET, true);
T1(.0013, 0, 1, 1 + GET.length, 0x10, `80 → ${CP} [ACK] Seq=1 Ack=${1 + GET.length} Len=0`);
T1(.0035, 0, 1, 1 + GET.length, 0x18, "HTTP/1.1 200 OK (text/html)", RESP, true);
T1(.0003, 1, 1 + GET.length, 1 + RESP.length, 0x10, `${CP} → 80 [ACK] Seq=${1 + GET.length} Ack=${1 + RESP.length} Len=0`);
T1(.0512, 1, 1 + GET.length, 1 + RESP.length, 0x11, `${CP} → 80 [FIN, ACK]`);
T1(.0008, 0, 1 + RESP.length, 2 + GET.length, 0x11, `80 → ${CP} [FIN, ACK]`);
T1(.0002, 1, 2 + GET.length, 2 + RESP.length, 0x10, `${CP} → 80 [ACK]`);
/* 15–16 : ICMP */
const icmp = (dt, req) => pkt(dt, { src: req ? IP.pc : IP.srv, dst: req ? IP.srv : IP.pc, proto: "ICMP", info: `Echo (ping) ${req ? "request" : "reply"}  id=0x0001, seq=1/256, ttl=${req ? 128 : 63}`, a: { protos: ["eth", "ip", "icmp"] } },
  w => eth(w, req ? MAC.gw : MAC.pc, req ? MAC.pc : MAC.gw, 0x800, () => ipv4(w, req ? IP.pc : IP.srv, req ? IP.srv : IP.pc, 1, req ? 128 : 63, 0x5100 + (req ? 0 : 9), 40, () => w.layer("Internet Control Message Protocol", () => {
    w.f(`Type : ${req ? "8 (Echo request)" : "0 (Echo reply)"}`, () => w.u8(req ? 8 : 0)); w.f("Code : 0", () => w.u8(0)); w.f("Somme de contrôle : 0x4d5a [correcte]", () => w.u16(0x4d5a));
    w.f("Identifiant : 1 (0x0001)", () => w.u16(1)); w.f("Numéro de séquence : 1", () => w.u16(1)); w.f("Données : 32 octets (abcdefghijklmnopqrstuvwabcdefghi)", () => w.str("abcdefghijklmnopqrstuvwabcdefghi"));
  }))));
icmp(1.204, true); icmp(.0021, false);
P.forEach(p => { p.a.src = p.src; p.a.dst = p.dst; p.a.from ||= p.src; p.a.to ||= p.dst; });

/* ---------- Filtres d'affichage ---------- */
function term(t, a) {
  t = t.trim(); let neg = false;
  if (/^(!|not\s+)/i.test(t)) { neg = true; t = t.replace(/^(!|not\s+)/i, "").trim(); }
  let r;
  const m = t.match(/^(ip\.addr|ip\.src|ip\.dst|tcp\.port|udp\.port|tcp\.flags\.syn|tcp\.flags\.fin)\s*(==|eq)\s*(\S+)$/i);
  if (["eth", "arp", "ip", "udp", "tcp", "dns", "http", "icmp"].includes(t.toLowerCase())) r = a.protos.includes(t.toLowerCase());
  else if (m) {
    const [, k, , v] = m, key = k.toLowerCase();
    if (key.startsWith("ip.")) { if (parseIp(v) === null) return undefined; r = a.protos.includes("ip") && (key === "ip.addr" ? a.src === v || a.dst === v : key === "ip.src" ? a.src === v : a.dst === v); }
    else if (key.endsWith(".port")) { if (!/^\d+$/.test(v)) return undefined; const pr = key.split(".")[0]; r = a.protos.includes(pr) && (a.sport === +v || a.dport === +v); }
    else { if (!/^[01]$/.test(v)) return undefined; const bit = key.endsWith("syn") ? 2 : 1; r = a.protos.includes("tcp") && (((a.flags || 0) & bit) ? 1 : 0) === +v; }
  } else return undefined;
  return neg ? !r : r;
}
function evalFilter(f, a) {
  if (!f.trim()) return true;
  const ors = f.split(/\|\||\s+or\s+/i);
  let res = false;
  for (const o of ors) { let all = true; for (const t of o.split(/&&|\s+and\s+/i)) { const v = term(t, a); if (v === undefined) throw 0; all = all && v; } res = res || all; }
  return res;
}

/* ---------- Affichage ---------- */
const tbody = $("#wTable tbody"), fin = $("#wFilter");
let shown = 0, selN = null, timer = null, filtered = P;
const cls = p => "p-" + p.proto.toLowerCase();
function renderRows(animateLast) {
  let f = fin.value, ok = true;
  try { filtered = P.slice(0, shown).filter(p => evalFilter(f, p.a)); } catch (e) { ok = false; filtered = P.slice(0, shown); }
  $(".wfilter").classList.toggle("bad", !ok); $(".wfilter").classList.toggle("ok", ok && !!f.trim());
  tbody.innerHTML = filtered.map((p, i) => `<tr class="pk ${cls(p)}${p.n === selN ? " sel" : ""}${animateLast && i === filtered.length - 1 ? " new" : ""}" data-n="${p.n}" tabindex="0"><td>${p.n}</td><td>${p.t.toFixed(6)}</td><td>${esc(p.src)}</td><td>${esc(p.dst)}</td><td>${p.proto}</td><td>${p.len}</td><td>${esc(p.info)}</td></tr>`).join("")
    || `<tr><td colspan="7" class="empty">${shown ? "Aucune trame ne correspond au filtre." : "Capture arrêtée. Cliquez « Lancer la capture »."}</td></tr>`;
  drawFlow();
}
tbody.addEventListener("click", e => { const tr = e.target.closest("tr.pk"); if (tr) select(+tr.dataset.n); });
tbody.addEventListener("keydown", e => {
  const tr = e.target.closest("tr.pk"); if (!tr) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const sib = e.key === "ArrowDown" ? tr.nextElementSibling : tr.previousElementSibling; if (sib && sib.dataset.n) { select(+sib.dataset.n); $(`tr[data-n="${sib.dataset.n}"]`).focus(); } }
});
function select(n) {
  selN = n; const p = P[n - 1];
  $$("#wTable tr.pk").forEach(tr => tr.classList.toggle("sel", +tr.dataset.n === n));
  const tree = (ls, depth) => ls.map((l, i) => l.fields ? `<details${depth === 0 && i === ls.length - 1 ? " open" : depth > 0 ? " open" : ""}><summary data-s="${l.start}" data-l="${l.len}">${esc(l.title)}</summary>${tree(l.fields, depth + 1)}</details>` : `<span class="fld" data-s="${l.start}" data-l="${l.len}" tabindex="0">${esc(l.label)}</span>`).join("");
  $("#wTree").innerHTML = `<details open><summary data-s="0" data-l="${p.len}">Trame ${n} : ${p.len} octets sur le câble (${p.len * 8} bits)</summary><span class="fld" data-s="0" data-l="0">Heure relative : ${p.t.toFixed(6)} s</span><span class="fld" data-s="0" data-l="0">Protocoles : ${p.a.protos.join(":")}</span></details>` + tree(p.layers, 0);
  hex(p, -1, 0, false);
  $$("#wTree summary, #wTree .fld").forEach(el => {
    const go = () => { $$("#wTree .on").forEach(x => x.classList.remove("on")); el.classList.add("on"); hex(p, +el.dataset.s, +el.dataset.l, el.classList.contains("fld")); };
    el.addEventListener("click", go); el.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  });
}
function hex(p, s, l, field) {
  const b = p.bytes; let h = "";
  for (let o = 0; o < b.length; o += 16) {
    const row = b.slice(o, o + 16), hit = i => i >= s && i < s + l ? (field ? " class=\"hf\"" : " class=\"h\"") : "";
    h += `<div class="hx"><span class="off">${o.toString(16).padStart(4, "0")}</span><span class="bytes">${row.map((x, i) => `<span${hit(o + i)}>${x.toString(16).padStart(2, "0")}</span>`).join(" ")}</span><span class="asc">${row.map((x, i) => `<span${hit(o + i)}>${x >= 32 && x < 127 ? esc(String.fromCharCode(x)) : "."}</span>`).join("")}</span></div>`;
  }
  $("#wHex").innerHTML = h;
  $("#wHex .h, #wHex .hf")?.scrollIntoView({ block: "nearest" });
}
function drawFlow() {
  const fig = $("#wFlowFig"), svg = $("#wFlow"), W = fig.clientWidth; if (!W) return;
  const list = filtered.filter(p => p.n <= shown);
  const lanes = []; list.forEach(p => [p.a.from, p.a.to].forEach(x => { if (!lanes.includes(x)) lanes.push(x); }));
  if (!list.length) { svg.setAttribute("height", 60); svg.innerHTML = `<text x="12" y="30" fill="#5b6585" font-size="14">Aucune trame à afficher.</text>`; return; }
  const H = 56 + list.length * 30, narrow = W < 600, left = narrow ? 30 : 70, X = i => left + i * (W - left * 2) / Math.max(1, lanes.length - 1);
  svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  let h = lanes.map((ln, i) => `<text x="${X(i)}" y="18" text-anchor="middle" font-size="${narrow ? 10 : 12}" font-family="JetBrains Mono, monospace" fill="#22e5ff">${esc(ln)}</text><line x1="${X(i)}" y1="28" x2="${X(i)}" y2="${H - 6}" stroke="rgba(120,160,255,.25)" stroke-dasharray="3 4"/>`).join("");
  const COL = { ARP: "#f5d76e", DNS: "#7ec8ff", TCP: "#b9a2ff", HTTP: "#3cffa0", ICMP: "#ff9ad5" };
  list.forEach((p, k) => {
    const y = 46 + k * 30, a = X(lanes.indexOf(p.a.from)), b = X(lanes.indexOf(p.a.to)), c = COL[p.proto], dir = b > a ? 1 : -1, on = p.n === selN;
    const lbl = p.proto === "TCP" ? (p.info.match(/\[(.*?)\]/) || [, "TCP"])[1] : p.proto === "HTTP" ? p.info.split(" (")[0] : p.proto === "DNS" ? (p.info.includes("response") ? "DNS réponse" : "DNS requête") : p.proto === "ARP" ? (p.info.startsWith("Who") ? "ARP qui a… ?" : "ARP réponse") : p.info.includes("request") ? "Echo request" : "Echo reply";
    h += `<g class="hot" data-n="${p.n}" style="cursor:pointer"><rect x="0" y="${y - 16}" width="${W}" height="28" fill="${on ? "rgba(34,229,255,.08)" : "transparent"}"/>
      <line x1="${a}" y1="${y}" x2="${b - dir * 6}" y2="${y}" stroke="${c}" stroke-width="${on ? 2.5 : 1.6}"/><path d="M${b} ${y} l${-dir * 9} -5 v10 z" fill="${c}"/>
      <text x="${(a + b) / 2}" y="${y - 5}" text-anchor="middle" font-size="11.5" fill="#e6ecff" style="paint-order:stroke;stroke:#05070d;stroke-width:3px">${esc(lbl)}</text>
      <text x="4" y="${y + 4}" font-size="10" fill="#5b6585" font-family="JetBrains Mono, monospace">${p.n}</text></g>`;
  });
  svg.innerHTML = h;
  $$("g[data-n]", svg).forEach(g => g.addEventListener("click", () => { select(+g.dataset.n); drawFlow(); $(`#wTable tr[data-n="${g.dataset.n}"]`)?.scrollIntoView({ block: "nearest" }); }));
}
const flowRO = new ResizeObserver(drawFlow); flowRO.observe($("#wFlowFig"));
fin.addEventListener("input", () => renderRows(false));
fin.addEventListener("keydown", e => { if (e.key === "Enter") renderRows(false); });
const QUICK = ["dns", "tcp.flags.syn==1", "http", "arp", "icmp", "ip.addr==192.168.20.10", "tcp.port==80 && !http"];
$("#wQuick").innerHTML = QUICK.map(q => `<button data-q="${esc(q)}">${esc(q)}</button>`).join("") + `<button data-q="">effacer</button>`;
$$("#wQuick button").forEach(b => b.addEventListener("click", () => { fin.value = b.dataset.q; $$("#wQuick button").forEach(x => x.classList.toggle("on", x === b && !!b.dataset.q)); renderRows(false); }));
function capture() {
  clearInterval(timer); shown = 0; selN = null; $("#wTree").innerHTML = `<p class="empty">Sélectionnez une trame.</p>`; $("#wHex").innerHTML = "";
  $("#wCap").textContent = "■ Capture en cours…"; $("#wCap").disabled = true;
  const step = () => { shown++; renderRows(true); if (shown >= P.length) { clearInterval(timer); $("#wCap").textContent = "↺ Relancer la capture"; $("#wCap").disabled = false; select(8); drawFlow(); } };
  if (reduce) { shown = P.length - 1; step(); } else timer = setInterval(step, 170);
}
$("#wCap").addEventListener("click", capture);
let started = false;
renderRows(false);
$("#wTree").innerHTML = `<p class="empty">Lancez la capture puis sélectionnez une trame.</p>`;
LAB.onShow.wire = () => { if (!started) { started = true; capture(); } else drawFlow(); };
}
