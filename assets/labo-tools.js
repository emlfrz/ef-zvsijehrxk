/* Labo — modèle OSI, calculatrice de sous-réseaux, découpage VLSM, démarrage des onglets. */
{
const { $, $$, esc, toast, reduce, reveal } = UI;
const { sleep, parseIp, toIp, maskOf, netOf, store } = LAB;

/* ================= Modèle OSI ================= */
const OSI = [
  { n: 7, t: "Application", pdu: "Données", role: "Les services utilisés par les applications.", proto: "HTTP, DNS, SMTP, SNMP", mine: "Serveur web HQWEBSRV (SAÉ 501), DPI en PHP/MariaDB et supervision Zabbix (SAÉ 502)." },
  { n: 6, t: "Présentation", pdu: "Données", role: "Format, chiffrement et compression des données.", proto: "TLS, encodages, JPEG", mine: "Sensibilisation au chiffrement et aux bonnes pratiques (MOOC ANSSI)." },
  { n: 5, t: "Session", pdu: "Données", role: "Ouverture, maintien et fermeture des dialogues.", proto: "Sessions applicatives, RPC", mine: "Comptes locaux et sessions utilisateurs sur le serveur DPI." },
  { n: 4, t: "Transport", pdu: "Segment", role: "Communication de bout en bout, ports, fiabilité.", proto: "TCP, UDP", mine: "Analyse de flux TCP/UDP avec Wireshark pendant mon stage." },
  { n: 3, t: "Réseau", pdu: "Paquet", role: "Adressage IP et routage entre réseaux.", proto: "IPv4, IPv6, ICMP, OSPF", mine: "Routage Cisco (CCNA, Packet Tracer, GNS3), diagnostic avec ping et tracert." },
  { n: 2, t: "Liaison", pdu: "Trame", role: "Transfert sur un même réseau local, adresses MAC.", proto: "Ethernet, VLAN 802.1Q, STP", mine: "Configuration de switchs Cisco, maintenance de l'infrastructure à la Métropole de Lyon." },
  { n: 1, t: "Physique", pdu: "Bits", role: "Transmission du signal sur le support.", proto: "Cuivre, fibre, radio", mine: "Fibre FTTH / FTTO, cuivre, ADSL / VDSL et génie civil télécom." }
];
let sending = false;
const lyHTML = side => OSI.map(l => `<button class="ly" data-n="${l.n}" data-side="${side}"><i>${l.n}</i>${l.t}</button>`).join("");
$("#stkA").insertAdjacentHTML("beforeend", lyHTML("a")); $("#stkB").insertAdjacentHTML("beforeend", lyHTML("b"));
function osiShow(n) {
  const l = OSI.find(x => x.n === n);
  $$(".ly").forEach(b => b.classList.toggle("on", +b.dataset.n === n));
  $("#osiInfo").innerHTML = `<p class="eyebrow">// couche ${l.n}</p><h3>${l.t}</h3><p style="color:var(--muted)">${esc(l.role)}</p>
    <div class="k"><span>Unité (PDU)</span><b>${l.pdu}</b></div><div class="k"><span>Protocoles</span><b>${esc(l.proto)}</b></div>
    <div class="k"><span>Ma pratique</span><span style="color:var(--ink)">${esc(l.mine)}</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="btn primary" id="send">Envoyer un message ↯</button></div>`;
  $("#send").addEventListener("click", sendOsi); UI.fx($("#osiInfo"));
}
$$(".ly").forEach(b => b.addEventListener("click", () => osiShow(+b.dataset.n)));
async function sendOsi() {
  if (sending) return; sending = true; $("#send").disabled = true;
  const pdu = $("#pdu"), box = $("#stacks").getBoundingClientRect();
  const place = el => { const r = el.getBoundingClientRect(); pdu.style.left = (r.left - box.left + r.width / 2 - pdu.offsetWidth / 2) + "px"; pdu.style.top = (r.top - box.top + r.height / 2 - 12) + "px"; };
  const seq = [...OSI.map(l => ["a", l]), ...[...OSI].reverse().map(l => ["b", l])];
  pdu.style.opacity = 1;
  for (const [s, l] of seq) {
    const el = $(`.ly[data-side="${s}"][data-n="${l.n}"]`);
    pdu.textContent = (s === "a" ? "+ " : "− ") + l.pdu; place(el); el.classList.add("pulse");
    await sleep(reduce ? 60 : 480); el.classList.remove("pulse");
    if (s === "a" && l.n === 1) { pdu.textContent = "0101 1100…"; place($("#wire")); await sleep(reduce ? 60 : 600); }
  }
  pdu.style.opacity = 0; toast("Message reçu et désencapsulé"); sending = false; $("#send").disabled = false;
}
osiShow(3);

/* ================= Sous-réseaux ================= */
const ipIn = $("#ip"), cidrIn = $("#cidr");
const PRE = [["192.168.10.37", 24], ["10.0.42.7", 8], ["172.16.5.130", 26], ["192.168.1.200", 30], ["10.10.10.10", 21]];
$("#presets").innerHTML = PRE.map(([ip, c]) => `<button data-ip="${ip}" data-c="${c}">${ip}/${c}</button>`).join("");
$$("#presets button").forEach(b => b.addEventListener("click", () => { ipIn.value = b.dataset.ip; cidrIn.value = b.dataset.c; calc(); }));
function calc() {
  const c = +cidrIn.value; $("#cidrOut").textContent = "/" + c;
  const ip = parseIp(ipIn.value); ipIn.classList.toggle("bad", ip === null);
  if (ip === null) { $("#rows").innerHTML = `<div><span>Adresse invalide</span><b style="color:var(--red)">ex. 192.168.1.10</b></div>`; return; }
  const mask = maskOf(c), nw = netOf(ip, c), bc = (nw | (~mask >>> 0)) >>> 0;
  const hosts = c >= 31 ? (c === 31 ? 2 : 1) : 2 ** (32 - c) - 2, first = c >= 31 ? nw : nw + 1, last = c >= 31 ? bc : bc - 1, o1 = ip >>> 24, o2 = (ip >>> 16) & 255;
  const cls = o1 < 128 ? "A" : o1 < 192 ? "B" : o1 < 224 ? "C" : o1 < 240 ? "D (multicast)" : "E";
  const priv = o1 === 10 || (o1 === 172 && o2 >= 16 && o2 <= 31) || (o1 === 192 && o2 === 168);
  const bits = ip.toString(2).padStart(32, "0");
  $("#bits").innerHTML = [0, 1, 2, 3].map(o => `<div class="oct">${[...bits.slice(o * 8, o * 8 + 8)].map((b, i) => `<span class="bit${o * 8 + i < c ? " n" : ""}">${b}</span>`).join("")}</div>`).join("");
  $("#rows").innerHTML = [["Adresse réseau", `${toIp(nw)}/${c}`], ["Masque", toIp(mask)], ["Masque inverse (wildcard)", toIp(~mask >>> 0)], ["Première adresse", toIp(first)], ["Dernière adresse", toIp(last)], ["Broadcast", toIp(bc)], ["Hôtes utilisables", hosts.toLocaleString("fr-FR")], ["Classe · portée", `${cls} · ${priv ? "privée" : "publique"}`]]
    .map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join("");
}
ipIn.addEventListener("input", calc); cidrIn.addEventListener("input", calc); calc();

/* ================= VLSM ================= */
let NEEDS = store.get("ef-vlsm", [["Production", 100], ["Administration", 50], ["RH", 20], ["Lien WAN", 2]]);
const COLS = ["#22e5ff", "#8b5cf6", "#3cffa0", "#ffb547", "#ff9ad5", "#7ec8ff", "#f5d76e", "#b9a2ff"];
function needsUI() {
  $("#vNeeds").innerHTML = NEEDS.map(([n, h], i) => `<div class="vn"><input data-i="${i}" data-f="n" value="${esc(n)}" aria-label="Nom du service"><input data-i="${i}" data-f="h" value="${h}" inputmode="numeric" aria-label="Nombre d'hôtes"><button data-del="${i}" aria-label="Retirer">✕</button></div>`).join("");
  $$("#vNeeds input").forEach(inp => inp.addEventListener("input", () => { const i = +inp.dataset.i; if (inp.dataset.f === "n") NEEDS[i][0] = inp.value; else { const v = parseInt(inp.value, 10); inp.classList.toggle("bad", !(v > 0)); if (v > 0) NEEDS[i][1] = v; } vlsm(); }));
  $$("#vNeeds [data-del]").forEach(b => b.addEventListener("click", () => { NEEDS.splice(+b.dataset.del, 1); needsUI(); vlsm(); }));
}
$("#vAdd").addEventListener("click", () => { if (NEEDS.length >= 8) return toast("8 besoins maximum"); NEEDS.push(["Service " + (NEEDS.length + 1), 10]); needsUI(); vlsm(); });
$("#vBase").addEventListener("input", vlsm);
function vlsm() {
  store.set("ef-vlsm", NEEDS);
  const m = $("#vBase").value.trim().match(/^(\S+)\/(\d{1,2})$/), base = m && parseIp(m[1]), bc = m && +m[2];
  $("#vBase").classList.toggle("bad", !(m && base !== null && bc <= 30));
  if (!(m && base !== null && bc <= 30)) { $("#vTab").innerHTML = `<tr><td class="err">Bloc invalide. Exemple : 192.168.0.0/24</td></tr>`; $("#vBar").innerHTML = ""; return; }
  const start = netOf(base, bc), total = 2 ** (32 - bc);
  let cur = start; const rows = [];
  NEEDS.map((n, i) => ({ n: n[0], h: n[1], i })).sort((a, b) => b.h - a.h).forEach(x => {
    let size = 4; while (size - 2 < x.h) size *= 2;
    const c = 32 - Math.log2(size), aligned = Math.ceil((cur - start) / size) * size + start;
    if (aligned + size > start + total) rows.push({ ...x, err: true, size });
    else { rows.push({ ...x, net: aligned, c, size }); cur = aligned + size; }
  });
  $("#vTab").innerHTML = `<thead><tr><th>Service</th><th>Besoin</th><th>Réseau</th><th>Masque</th><th>Plage utilisable</th><th>Broadcast</th><th>Utilisation</th></tr></thead><tbody>${rows.map(r => r.err
    ? `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${COLS[r.i % 8]};margin-right:8px"></i>${esc(r.n)}</td><td>${r.h}</td><td class="err" colspan="5">Pas assez de place dans le bloc (il faudrait ${r.size} adresses)</td></tr>`
    : `<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${COLS[r.i % 8]};margin-right:8px"></i>${esc(r.n)}</td><td>${r.h}</td><td class="m">${toIp(r.net)}/${r.c}</td><td class="m">${toIp(maskOf(r.c))}</td><td class="m">${toIp(r.net + 1)} – ${toIp(r.net + r.size - 2)}</td><td class="m">${toIp(r.net + r.size - 1)}</td><td>${Math.round(r.h / (r.size - 2) * 100)} %</td></tr>`).join("")}</tbody>`;
  const used = rows.filter(r => !r.err).sort((a, b) => a.net - b.net);
  let bar = "", pos = start;
  used.forEach(r => { if (r.net > pos) bar += `<span class="free" style="flex:${r.net - pos}">libre</span>`; bar += `<span style="flex:${r.size};background:${COLS[r.i % 8]}" title="${esc(r.n)} : ${toIp(r.net)}/${r.c}">${r.size >= total / 12 ? esc(r.n) : ""}</span>`; pos = r.net + r.size; });
  if (pos < start + total) bar += `<span class="free" style="flex:${start + total - pos}">${start + total - pos >= total / 10 ? `libre : ${start + total - pos}` : ""}</span>`;
  $("#vBar").innerHTML = bar;
}
needsUI(); vlsm();

/* ================= Démarrage ================= */
LAB.show(location.hash.slice(1) || "infras", false);
reveal();
}
