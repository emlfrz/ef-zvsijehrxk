/* Labo — console Cisco IOS simulée (routeur + switch) avec missions vérifiées en direct. */
{
const { $, $$, esc, toast } = UI;
const { parseIp, toIp, cidrOfMask, maskOf, netOf, store } = LAB;

const fresh = () => ({
  dev: "r",
  r: { host: "Router", mode: "user", cur: null, secret: false, saved: false, banner: "",
    ifs: { "GigabitEthernet0/0": { ip: "", mask: "", shut: true, desc: "" }, "GigabitEthernet0/1": { ip: "", mask: "", shut: true, desc: "" }, "Serial0/0/0": { ip: "", mask: "", shut: true, desc: "" } },
    routes: [], seenConf: false },
  s: { host: "Switch", mode: "user", cur: null, saved: false, banner: "",
    vlans: { 1: "default" }, ports: Object.fromEntries(Array.from({ length: 8 }, (_, i) => ["FastEthernet0/" + (i + 1), { mode: "dynamic", vlan: 1, shut: false, desc: "" }])), seenConf: false }
});
let C = store.get("ef-cli", null) || fresh();
const D = () => C[C.dev];
const out = $("#iosOut"), box = $("#ios"), inp = $("#iosIn");
const print = (t, c = "") => { out.insertAdjacentHTML("beforeend", `<div class="line ${c}">${esc(t)}</div>`); box.scrollTop = box.scrollHeight; };
const prompt = () => { const d = D(), m = { user: ">", priv: "#", conf: "(config)#", if: "(config-if)#", vlan: "(config-vlan)#" }[d.mode]; return d.host + m; };
const setPrompt = () => { $("#iosPrompt").textContent = prompt(); };
const save = () => store.set("ef-cli", C);

/* ---------- Interfaces ---------- */
function normIf(t) {
  const m = String(t).match(/^(g|gi|gig|giga|gigabit|gigabitethernet|f|fa|fas|fast|fastethernet|s|se|ser|serial)\s*(\d+\/\d+(?:\/\d+)?)$/i);
  if (!m) return null;
  const k = m[1][0].toLowerCase(), name = (k === "g" ? "GigabitEthernet" : k === "f" ? "FastEthernet" : "Serial") + m[2];
  const d = D(), set = C.dev === "r" ? d.ifs : d.ports;
  return set[name] ? name : null;
}
const short = n => n.replace("GigabitEthernet", "Gi").replace("FastEthernet", "Fa").replace("Serial", "Se");

/* ---------- Grammaire ---------- */
/* Chaque commande : modes, mots (littéraux ou <ip> <mask> <num> <word> <if> <rest>), aide, action. */
const R = "r", W = "s";
const CMDS = [
  { m: ["user", "priv"], w: ["enable"], h: "Passer en mode privilégié", f: d => { d.mode = "priv"; } },
  { m: ["priv"], w: ["disable"], h: "Revenir en mode utilisateur", f: d => { d.mode = "user"; } },
  { m: ["priv"], w: ["configure", "terminal"], h: "Entrer en configuration", f: d => { d.mode = "conf"; d.seenConf = true; print("Enter configuration commands, one per line.  End with CNTL/Z."); } },
  { m: ["user", "priv"], w: ["show", "version"], h: "Version du système", f: d => print(`Cisco IOS Software, ${C.dev === "r" ? "C2900" : "C2960"} (simulation portfolio)\n${d.host} uptime is 2 hours, 14 minutes`) },
  { m: ["priv"], w: ["show", "running-config"], h: "Configuration en cours", f: () => print(runConf()) },
  { m: ["priv"], w: ["show", "ip", "interface", "brief"], h: "Résumé des interfaces", dev: R, f: () => print(ipBrief()) },
  { m: ["priv"], w: ["show", "ip", "route"], h: "Table de routage", dev: R, f: () => print(ipRoute()) },
  { m: ["priv"], w: ["show", "vlan", "brief"], h: "Résumé des VLAN", dev: W, f: () => print(vlanBrief()) },
  { m: ["priv"], w: ["show", "interfaces", "status"], h: "État des ports", dev: W, f: () => print(ifStatus()) },
  { m: ["priv"], w: ["copy", "running-config", "startup-config"], h: "Sauvegarder la configuration", f: d => { d.saved = true; print("Destination filename [startup-config]?\nBuilding configuration...\n[OK]", "ok"); } },
  { m: ["priv"], w: ["write"], h: "Sauvegarder la configuration", f: d => { d.saved = true; print("Building configuration...\n[OK]", "ok"); } },
  { m: ["priv"], w: ["write", "memory"], h: "Sauvegarder la configuration", f: d => { d.saved = true; print("Building configuration...\n[OK]", "ok"); } },
  { m: ["user", "priv"], w: ["ping", "<ip>"], h: "Tester la connectivité", f: (d, a) => pingCmd(a[0]) },
  { m: ["conf"], w: ["hostname", "<word>"], h: "Nommer l'équipement", f: (d, a) => { d.host = a[0].slice(0, 20); } },
  { m: ["conf"], w: ["interface", "<if>"], h: "Configurer une interface", f: (d, a) => { d.cur = a[0]; d.mode = "if"; } },
  { m: ["conf"], w: ["enable", "secret", "<word>"], h: "Mot de passe du mode privilégié", dev: R, f: d => { d.secret = true; } },
  { m: ["conf"], w: ["banner", "motd", "<rest>"], h: "Message d'accueil", f: (d, a) => { d.banner = a[0].replace(/^#|#$/g, ""); } },
  { m: ["conf"], w: ["ip", "route", "<ip>", "<mask>", "<ip>"], h: "Ajouter une route statique", dev: R, f: (d, a) => addRoute(d, a) },
  { m: ["conf"], w: ["no", "ip", "route", "<ip>", "<mask>", "<ip>"], h: "Supprimer une route", dev: R, f: (d, a) => { d.routes = d.routes.filter(r => !(r.net === a[0] && r.mask === a[1] && r.nh === a[2])); } },
  { m: ["conf"], w: ["vlan", "<num>"], h: "Créer / configurer un VLAN", dev: W, f: (d, a) => { const n = +a[0]; if (n < 1 || n > 4094) return print("% Bad VLAN list", "er"); if (!d.vlans[n]) d.vlans[n] = "VLAN" + String(n).padStart(4, "0"); d.cur = n; d.mode = "vlan"; } },
  { m: ["conf"], w: ["no", "vlan", "<num>"], h: "Supprimer un VLAN", dev: W, f: (d, a) => { if (+a[0] === 1) return print("%Default VLAN 1 may not be deleted.", "er"); delete d.vlans[+a[0]]; } },
  { m: ["vlan"], w: ["name", "<word>"], h: "Nommer le VLAN", f: (d, a) => { d.vlans[d.cur] = a[0].slice(0, 32); } },
  { m: ["if"], w: ["ip", "address", "<ip>", "<mask>"], h: "Adresse IP de l'interface", dev: R, f: (d, a) => setIp(d, a) },
  { m: ["if"], w: ["no", "ip", "address"], h: "Retirer l'adresse IP", dev: R, f: d => { Object.assign(d.ifs[d.cur], { ip: "", mask: "" }); } },
  { m: ["if"], w: ["shutdown"], h: "Désactiver l'interface", f: d => setShut(d, true) },
  { m: ["if"], w: ["no", "shutdown"], h: "Activer l'interface", f: d => setShut(d, false) },
  { m: ["if"], w: ["description", "<rest>"], h: "Décrire l'interface", f: (d, a) => { ifObj(d).desc = a[0]; } },
  { m: ["if"], w: ["switchport", "mode", "access"], h: "Port d'accès", dev: W, f: d => { ifObj(d).mode = "access"; } },
  { m: ["if"], w: ["switchport", "mode", "trunk"], h: "Port trunk (802.1Q)", dev: W, f: d => { ifObj(d).mode = "trunk"; print(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${d.cur}, changed state to up`, "dim"); } },
  { m: ["if"], w: ["switchport", "access", "vlan", "<num>"], h: "VLAN du port d'accès", dev: W, f: (d, a) => { const n = +a[0]; if (!d.vlans[n]) { d.vlans[n] = "VLAN" + String(n).padStart(4, "0"); print(`% Access VLAN does not exist. Creating vlan ${n}`, "am"); } ifObj(d).vlan = n; } },
  { m: ["conf", "if", "vlan"], w: ["exit"], h: "Remonter d'un niveau", f: d => { d.mode = d.mode === "conf" ? "priv" : "conf"; d.cur = null; } },
  { m: ["user", "priv"], w: ["exit"], h: "Quitter la session", f: d => { d.mode = "user"; print("\n" + d.host + " con0 is now available\n\nPress RETURN to get started.", "dim"); } },
  { m: ["conf", "if", "vlan"], w: ["end"], h: "Revenir au mode privilégié", f: d => { d.mode = "priv"; d.cur = null; print(`%SYS-5-CONFIG_I: Configured from console by console`, "dim"); } },
  { m: ["conf", "if", "vlan"], w: ["do", "<rest>"], h: "Lancer une commande du mode privilégié", f: (d, a) => { const save = d.mode; d.mode = "priv"; exec(a[0], true); if (d.mode === "priv") d.mode = save; } }
];
const ifObj = d => C.dev === "r" ? d.ifs[d.cur] : d.ports[d.cur];
function setShut(d, v) {
  const o = ifObj(d); if (o.shut === v) return; o.shut = v;
  const st = v ? "administratively down" : "up";
  print(`%LINK-5-CHANGED: Interface ${d.cur}, changed state to ${st}`, "dim");
  if (!v) print(`%LINEPROTO-5-UPDOWN: Line protocol on Interface ${d.cur}, changed state to up`, "dim");
}
function setIp(d, a) {
  const c = cidrOfMask(a[1]); if (c === null || c === 0) return print("% Bad mask " + a[1], "er");
  const ip = parseIp(a[0]), n = netOf(ip, c);
  if (ip === n || ip === (n | (~maskOf(c) >>> 0)) >>> 0) return print("% Bad mask /" + c + " for address " + a[0], "er");
  for (const [k, f] of Object.entries(d.ifs)) if (k !== d.cur && f.ip) { const c2 = cidrOfMask(f.mask), m = Math.min(c, c2); if (netOf(parseIp(f.ip), m) === netOf(ip, m)) return print(`% ${toIp(netOf(ip, c))} overlaps with ${k}`, "er"); }
  Object.assign(d.ifs[d.cur], { ip: a[0], mask: a[1] });
}
function addRoute(d, a) {
  const c = cidrOfMask(a[1]); if (c === null) return print("% Inconsistent address and mask", "er");
  if (netOf(parseIp(a[0]), c) !== parseIp(a[0])) return print("%Inconsistent address and mask", "er");
  if (!d.routes.some(r => r.net === a[0] && r.mask === a[1] && r.nh === a[2])) d.routes.push({ net: a[0], mask: a[1], nh: a[2] });
}
function pingCmd(ip) {
  const d = D(), t = parseIp(ip);
  print("Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to " + ip + ", timeout is 2 seconds:");
  const up = C.dev === "r" ? Object.values(d.ifs).filter(f => f.ip && !f.shut) : [];
  const local = up.find(f => netOf(parseIp(f.ip), cidrOfMask(f.mask)) === netOf(t, cidrOfMask(f.mask)));
  if (local && local.ip === ip) return print("!!!!!\nSuccess rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms", "ok");
  if (local) return print(".!!!!\nSuccess rate is 80 percent (4/5), round-trip min/avg/max = 1/2/4 ms  (simulation : voisin supposé présent)", "ok");
  print(".....\nSuccess rate is 0 percent (0/5)", "er");
  if (C.dev === "s") print("Astuce : un switch de couche 2 a besoin d'une interface VLAN avec une IP pour pinger.", "am");
  else print("Astuce : aucune interface active n'est dans le réseau de " + ip + ".", "am");
}

/* ---------- Affichages ---------- */
function runConf() {
  const d = D(), L = ["Building configuration...", "", "Current configuration : 1024 bytes", "!", "version 15.1", "hostname " + d.host, "!"];
  if (d.secret) L.push("enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0", "!");
  if (C.dev === "s") Object.entries(d.vlans).filter(([n]) => n != 1).forEach(([n, nm]) => L.push("vlan " + n, " name " + nm, "!"));
  const set = C.dev === "r" ? d.ifs : d.ports;
  for (const [k, f] of Object.entries(set)) {
    L.push("interface " + k);
    if (f.desc) L.push(" description " + f.desc);
    if (C.dev === "r") L.push(f.ip ? ` ip address ${f.ip} ${f.mask}` : " no ip address");
    else { if (f.mode === "access") L.push(" switchport mode access"); if (f.mode === "trunk") L.push(" switchport mode trunk"); if (f.vlan !== 1) L.push(" switchport access vlan " + f.vlan); }
    if (f.shut) L.push(" shutdown");
    L.push("!");
  }
  if (C.dev === "r") d.routes.forEach(r => L.push(`ip route ${r.net} ${r.mask} ${r.nh}`));
  if (d.banner) L.push("banner motd ^C" + d.banner + "^C");
  L.push("!", "line con 0", "!", "end");
  return L.join("\n");
}
function ipBrief() {
  const d = D(), pad = (s, n) => String(s).padEnd(n);
  return pad("Interface", 23) + pad("IP-Address", 16) + pad("OK?", 4) + pad("Method", 7) + pad("Status", 22) + "Protocol\n" +
    Object.entries(d.ifs).map(([k, f]) => pad(k, 23) + pad(f.ip || "unassigned", 16) + pad("YES", 4) + pad(f.ip ? "manual" : "unset", 7) + pad(f.shut ? "administratively down" : "up", 22) + (f.shut ? "down" : "up")).join("\n");
}
function ipRoute() {
  const d = D(), L = ["Codes: L - local, C - connected, S - static", "", d.routes.some(r => r.net === "0.0.0.0" && r.mask === "0.0.0.0") ? `Gateway of last resort is ${d.routes.find(r => r.net === "0.0.0.0").nh} to network 0.0.0.0` : "Gateway of last resort is not set", ""];
  Object.entries(d.ifs).filter(([, f]) => f.ip && !f.shut).forEach(([k, f]) => { const c = cidrOfMask(f.mask); L.push(`C    ${toIp(netOf(parseIp(f.ip), c))}/${c} is directly connected, ${k}`, `L    ${f.ip}/32 is directly connected, ${k}`); });
  d.routes.forEach(r => L.push(`S${r.net === "0.0.0.0" ? "*" : " "}   ${r.net}/${cidrOfMask(r.mask)} [1/0] via ${r.nh}`));
  return L.join("\n");
}
function vlanBrief() {
  const d = D(), pad = (s, n) => String(s).padEnd(n);
  return pad("VLAN", 5) + pad("Name", 33) + pad("Status", 10) + "Ports\n" + "---- " + "-".repeat(32) + " --------- " + "-".repeat(30) + "\n" +
    Object.entries(d.vlans).map(([n, nm]) => pad(n, 5) + pad(nm, 33) + pad("active", 10) + Object.entries(d.ports).filter(([, p]) => p.mode !== "trunk" && p.vlan == n).map(([k]) => short(k)).join(", ")).join("\n");
}
function ifStatus() {
  const d = D(), pad = (s, n) => String(s).padEnd(n);
  return pad("Port", 10) + pad("Name", 16) + pad("Status", 12) + pad("Vlan", 8) + "Type\n" + Object.entries(d.ports).map(([k, p]) => pad(short(k), 10) + pad(p.desc.slice(0, 15), 16) + pad(p.shut ? "disabled" : "connected", 12) + pad(p.mode === "trunk" ? "trunk" : p.vlan, 8) + "10/100BaseTX").join("\n");
}

/* ---------- Analyse d'une ligne ---------- */
function candidates() { const d = D(); return CMDS.filter(c => c.m.includes(d.mode) && (!c.dev || c.dev === C.dev)); }
function matchTok(tok, w, rest) {
  if (w === "<ip>" || w === "<mask>") return parseIp(tok) !== null;
  if (w === "<num>") return /^\d+$/.test(tok);
  if (w === "<word>") return tok.length > 0;
  if (w === "<if>") return !!normIf(tok);
  if (w === "<rest>") return true;
  return w.startsWith(tok.toLowerCase());
}
function exec(line, nested) {
  let toks = line.trim().split(/\s+/).filter(Boolean);
  if (!toks.length) return;
  // « interface gigabitEthernet 0/0 » → un seul jeton
  toks = toks.reduce((a, t) => { const p = a[a.length - 1]; if (p && /^[a-z]+$/i.test(p) && /^\d+\/\d+/.test(t) && normIf(p + t)) a[a.length - 1] = p + t; else a.push(t); return a; }, []);
  const cands = candidates();
  const prefixOk = (c, n) => { for (let k = 0; k < n; k++) { const w = c.w[k]; if (!w || w === "<rest>" || !matchTok(toks[k], w)) return false; } return true; };
  for (let i = 0; i < toks.length; i++) {
    const lits = new Set();
    cands.forEach(c => { const w = c.w[i]; if (w && !w.startsWith("<") && prefixOk(c, i) && w.startsWith(toks[i].toLowerCase())) lits.add(w); });
    if (lits.size > 1 && !lits.has(toks[i].toLowerCase())) return print(`% Ambiguous command:  "${line.trim()}"`, "er");
  }
  let best = null, partial = false, failAt = 0;
  for (const c of cands) {
    let i = 0, args = [], ok = true;
    for (; i < c.w.length; i++) {
      const w = c.w[i];
      if (i >= toks.length) { ok = false; partial = true; break; }
      if (w === "<rest>") { args.push(toks.slice(i).join(" ")); i = c.w.length; break; }
      if (!matchTok(toks[i], w)) { ok = false; failAt = Math.max(failAt, i); break; }
      if (w.startsWith("<")) args.push(w === "<if>" ? normIf(toks[i]) : toks[i]);
    }
    if (ok && (c.w[c.w.length - 1] === "<rest>" || toks.length === c.w.length)) { if (!best || c.w.length > best.c.w.length) best = { c, args }; }
  }
  if (best) { best.c.f(D(), best.args); afterCmd(); return; }
  if (partial) return print("% Incomplete command.", "er");
  const col = prompt().length + toks.slice(0, failAt).join(" ").length + (failAt ? 1 : 0);
  print(" ".repeat(nested ? 0 : col) + "^\n% Invalid input detected at '^' marker.", "er");
  if (D().mode === "user" && /^(conf|sh(ow)? run)/i.test(line)) print("Astuce : tapez d'abord « enable ».", "am");
}
function help(line) {
  const toks = line.replace(/\?$/, "").trim().split(/\s+/).filter(Boolean), endsSpace = /\s\?$/.test(line) || line.trim() === "?";
  const pos = endsSpace ? toks.length : toks.length - 1, part = endsSpace ? "" : toks[toks.length - 1] || "";
  const opts = new Map();
  candidates().forEach(c => {
    for (let i = 0; i < pos; i++) if (!c.w[i] || !matchTok(toks[i], c.w[i])) return;
    const w = c.w[pos]; if (!w) { opts.set("<cr>", ""); return; }
    if (w.startsWith("<") ? true : w.startsWith(part.toLowerCase())) opts.set(w === "<ip>" ? "A.B.C.D" : w === "<mask>" ? "A.B.C.D" : w === "<if>" ? "GigabitEthernet / FastEthernet" : w === "<rest>" ? "LINE" : w === "<num>" ? "<1-4094>" : w === "<word>" ? "WORD" : w, pos === c.w.length - 1 ? c.h : opts.get(w) || "");
  });
  print([...opts].map(([k, h]) => "  " + k.padEnd(26) + h).join("\n") || "% Unrecognized command", opts.size ? "dim" : "er");
}
function complete() {
  const v = inp.value, toks = v.split(/\s+/), last = toks[toks.length - 1].toLowerCase(), pos = toks.length - 1;
  const words = new Set();
  candidates().forEach(c => { for (let i = 0; i < pos; i++) if (!c.w[i] || !matchTok(toks[i], c.w[i])) return; const w = c.w[pos]; if (w && !w.startsWith("<") && w.startsWith(last)) words.add(w); });
  if (words.size === 1) { toks[pos] = [...words][0]; inp.value = toks.join(" ") + " "; }
  else if (words.size > 1) print([...words].join("  "), "dim");
}

/* ---------- Missions ---------- */
const MISSIONS = [
  { d: "r", t: "Passez en mode privilégié puis en configuration : <code>enable</code>, <code>conf t</code>", ok: () => C.r.seenConf },
  { d: "r", t: "Renommez le routeur en <code>R1-SIEGE</code>", ok: () => C.r.host === "R1-SIEGE" },
  { d: "r", t: "Gi0/0 : <code>192.168.10.1 255.255.255.0</code>, interface activée", ok: () => { const f = C.r.ifs["GigabitEthernet0/0"]; return f.ip === "192.168.10.1" && f.mask === "255.255.255.0" && !f.shut; } },
  { d: "r", t: "Gi0/1 : <code>10.0.0.1/30</code>, description <code>Lien WAN</code>, activée", ok: () => { const f = C.r.ifs["GigabitEthernet0/1"]; return f.ip === "10.0.0.1" && f.mask === "255.255.255.252" && !f.shut && /lien wan/i.test(f.desc); } },
  { d: "r", t: "Route par défaut vers <code>10.0.0.2</code>", ok: () => C.r.routes.some(r => r.net === "0.0.0.0" && r.mask === "0.0.0.0" && r.nh === "10.0.0.2") },
  { d: "r", t: "Sauvegardez : <code>copy run start</code> ou <code>wr</code>", ok: () => C.r.saved },
  { d: "s", t: "Sur le switch : créez le VLAN 20 nommé <code>RH</code>", ok: () => C.s.vlans[20] === "RH" },
  { d: "s", t: "Fa0/5 en mode access dans le VLAN 20", ok: () => { const p = C.s.ports["FastEthernet0/5"]; return p.mode === "access" && p.vlan === 20; } },
  { d: "s", t: "Fa0/1 en mode trunk vers le routeur", ok: () => C.s.ports["FastEthernet0/1"].mode === "trunk" }
];
let doneBefore = new Set(MISSIONS.map((m, i) => m.ok() ? i : -1).filter(i => i >= 0));
function renderMissions() {
  const done = MISSIONS.map(m => m.ok());
  $("#mList").innerHTML = MISSIONS.map((m, i) => `<li class="${done[i] ? "done" : ""}${m.d !== C.dev ? " dev" : ""}">${m.d === "s" && i === 6 ? "" : ""}${m.t}</li>`).join("");
  const n = done.filter(Boolean).length;
  $("#mProg").textContent = `${n}/${MISSIONS.length}`; $("#mBar").style.width = (n / MISSIONS.length * 100) + "%";
  done.forEach((ok, i) => { if (ok && !doneBefore.has(i)) { doneBefore.add(i); toast(n === MISSIONS.length ? "Toutes les missions sont réussies !" : `Mission ${i + 1} réussie`); } });
}
function afterCmd() { setPrompt(); save(); renderMissions(); devBar(); }

/* ---------- Saisie ---------- */
const hist = []; let hi = 0;
inp.addEventListener("keydown", e => {
  if (e.key === "Enter") {
    const v = inp.value; inp.value = "";
    print(prompt() + v, "p");
    if (/\?$/.test(v.trim())) { help(v); inp.value = v.replace(/\?$/, "").trimEnd() + (v.trim() === "?" ? "" : " "); }
    else if (v.trim()) { hist.push(v); hi = hist.length; exec(v); }
    setPrompt();
  } else if (e.key === "?") { e.preventDefault(); print(prompt() + inp.value + "?", "p"); help(inp.value + "?"); }
  else if (e.key === "Tab") { e.preventDefault(); complete(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) inp.value = hist[--hi]; }
  else if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ""; }
  else if (e.key === "z" && e.ctrlKey) { e.preventDefault(); if (!["user", "priv"].includes(D().mode)) { D().mode = "priv"; D().cur = null; print("^Z", "dim"); afterCmd(); } }
});
box.addEventListener("click", () => { if (!getSelection().toString()) inp.focus({ preventScroll: true }); });
function devBar() {
  $("#cliDev").innerHTML = [["r", "Routeur · " + C.r.host], ["s", "Switch · " + C.s.host]].map(([k, l]) => `<button class="chip" data-d="${k}" aria-pressed="${C.dev === k}">${esc(l)}</button>`).join("") + `<button class="chip" id="cliHelp">Aide : commandes utiles</button>`;
  $$("#cliDev [data-d]").forEach(b => b.addEventListener("click", () => { C.dev = b.dataset.d; out.innerHTML = ""; banner(); devBar(); afterCmd(); inp.focus({ preventScroll: true }); }));
  $("#cliHelp").addEventListener("click", () => { print(C.dev === "r" ? "enable · conf t · hostname NOM · int g0/0 · ip address IP MASQUE · no shut · description TEXTE · exit · ip route 0.0.0.0 0.0.0.0 IP · end · sh ip int br · sh ip route · sh run · wr" : "enable · conf t · vlan 20 · name RH · int fa0/5 · switchport mode access · switchport access vlan 20 · switchport mode trunk · end · sh vlan br · sh int status", "am"); inp.focus({ preventScroll: true }); });
}
function banner() { print(`${C.dev === "r" ? "Routeur Cisco 2901" : "Switch Cisco 2960"} — console simulée. Tapez ? pour l'aide.${D().banner ? "\n" + D().banner : ""}\n`, "dim"); }
$("#cliReset").addEventListener("click", () => { C = fresh(); doneBefore = new Set(); out.innerHTML = ""; banner(); devBar(); afterCmd(); toast("Console réinitialisée"); });
banner(); devBar(); setPrompt(); renderMissions();
LAB.onShow.cli = () => { if (innerWidth > 980) inp.focus({ preventScroll: true }); };
}
